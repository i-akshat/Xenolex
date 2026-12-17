'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const splitText=require('../lib/text-chunks');
const {createTranslationClient}=require('../lib/translation-client');

function response(body,status=200){return{ok:status>=200&&status<300,status,headers:{get:()=>null},json:async()=>body}}
function client(fetchImpl,extra={}){return createTranslationClient({fetchImpl,splitText,joinTranslated:splitText.joinTranslated,wait:async()=>{},...extra})}

test('recovers each failed Google chunk through MyMemory and assembles the complete passage',async()=>{
 let googleCalls=0,memoryCalls=0;
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com')){googleCalls++;return googleCalls===1?response([[['First half complete translation with every word '.repeat(14)]],null,'es']):response({message:'rate limited'},429)}
  if(url.includes('mymemory.translated.net')){memoryCalls++;return response({responseStatus:200,responseData:{translatedText:' second half',detectedLanguage:'es'}})}
  throw Error('unexpected provider');
 });
 const result=await translate.translate('hola '.repeat(100),{source:'es',sourceName:'Spanish'});
 assert.match(result.translation,/First half/);assert.match(result.translation,/second half/);
 assert.equal(googleCalls,3);assert.equal(memoryCalls,1);
});

test('retries a temporary Google failure before falling back to another provider',async()=>{
 let calls=0;
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com')){calls++;return calls===1?response({message:'temporarily unavailable'},503):response([[['Hello there']],null,'es'])}
  throw Error('Google retry should have completed');
 });
 const result=await translate.translate('hola',{source:'es'});
 assert.equal(result.translation,'Hello there');assert.equal(calls,2);
});

test('replaces an obviously truncated long Google chunk with a complete fallback',async()=>{
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com'))return response([[['Hi']],null,'es']);
  if(url.includes('mymemory.translated.net'))return response({responseStatus:200,responseData:{translatedText:'Hello friend, this is the complete translated phrase.'}});
  throw Error('unexpected provider');
 });
 const result=await translate.translate('hola '.repeat(46),{source:'es'});
 assert.equal(result.translation,'Hello friend, this is the complete translated phrase.');
 assert.match(result.explanation,/MyMemory/);
});

test('decodes escaped punctuation returned by the fallback provider',async()=>{
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com'))return response({message:'blocked'},503);
  if(url.includes('mymemory.translated.net'))return response({responseStatus:200,responseData:{translatedText:'Hello &amp; welcome &#8212; friend'}});
  throw Error('unexpected provider');
 });
 const result=await translate.translate('hola',{source:'es'});
 assert.equal(result.translation,'Hello & welcome — friend');
});

test('checks an unchanged Google echo against MyMemory before accepting it',async()=>{
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com'))return response([[['bonjour tout le monde']],null,'en']);
  if(url.includes('mymemory.translated.net'))return response({responseStatus:200,responseData:{translatedText:'Hello',detectedLanguage:'fr'}});
  throw Error('unexpected provider');
 });
 const result=await translate.translate('bonjour tout le monde',{source:'fr'});
 assert.equal(result.translation,'Hello');assert.match(result.explanation,/Google, MyMemory/);
});

test('does not report an untranslated multiword chunk as a successful translation',async()=>{
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com'))return response([[['bonjour tout le monde']],null,'fr']);
  if(url.includes('mymemory.translated.net'))return response({responseStatus:200,responseData:{translatedText:'bonjour tout le monde',detectedLanguage:'fr'}});
  if(url.endsWith('/listPairs'))return response({responseData:[{sourceLanguage:'spa',targetLanguage:'eng'}]});
  if(url.includes('/translate?'))return response({responseStatus:200,responseData:{translatedText:'bonjour tout le monde'}});
  throw Error('unexpected provider');
 });
 await assert.rejects(translate.translate('bonjour tout le monde',{source:'es'}),/busy or unavailable|supports this language/);
});

test('does not mistake MyMemory quota warnings for translated words and falls back to Apertium',async()=>{
 const seen=[];
 const translate=client(async url=>{
  seen.push(url);
  if(url.includes('translate.googleapis.com'))return response({blocked:true},429);
  if(url.includes('mymemory.translated.net'))return response({responseStatus:200,responseDetails:'quota reached',responseData:{translatedText:'MYMEMORY WARNING: quota reached'}});
  if(url.endsWith('/listPairs'))return response({responseData:[{sourceLanguage:'spa',targetLanguage:'eng'}]});
  if(url.includes('/translate?'))return response({responseStatus:200,responseData:{translatedText:'hello'}});
  throw Error('unexpected provider URL: '+url);
 });
 const result=await translate.translate('hola',{source:'es',sourceName:'Spanish'});
 assert.equal(result.translation,'hello');assert.match(result.explanation,/Apertium/);
 assert.ok(seen.some(url=>url.endsWith('/listPairs')));
});

test('caches a complete result for repeat translation within the same session',async()=>{
 let calls=0;const translate=client(async url=>{calls++;if(url.includes('translate.googleapis.com'))return response([[['hello']],null,'fr']);throw Error('Google should have completed');});
 const first=await translate.translate('bonjour',{source:'fr'}),afterFirst=calls,second=await translate.translate('bonjour',{source:'fr'});
 assert.equal(first.translation,'hello');assert.equal(second.translation,'hello');assert.equal(second.cached,true);assert.equal(calls,afterFirst);
});

test('never returns a blank or partial response when all providers fail',async()=>{
 const translate=client(async url=>{
  if(url.includes('translate.googleapis.com'))return response({},503);
  if(url.includes('mymemory.translated.net'))return response({responseStatus:429,responseDetails:'quota exceeded',responseData:{translatedText:'MYMEMORY WARNING: quota'}});
  if(url.endsWith('/listPairs'))return response({responseData:[]});
  if(url.includes('/identifyLang'))return response({});
  throw Error('unexpected provider URL');
 });
 await assert.rejects(translate.translate('bonjour',{source:'fr'}),/busy or unavailable|supports this language/);
});
