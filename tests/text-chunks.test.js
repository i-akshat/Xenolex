'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const splitText=require('../lib/text-chunks');

test('preserves complete input and source separators across long chunks',()=>{
 const source='First sentence ends here.  Second sentence follows after a gap.\nA final sentence.';
 const chunks=splitText(source,38);
 assert.ok(chunks.length>1);
 assert.equal(splitText.joinTranslated(chunks,chunks.map(chunk=>chunk.text),{preserveSource:true}),source);
});

test('prefers sentence boundaries and then whole words',()=>{
 const source='First sentence ends here. Second sentence follows after a gap.';
 const chunks=splitText(source,34);
 assert.equal(chunks[0].text,'First sentence ends here.');
 const words=splitText('alpha beta gamma delta epsilon zeta eta theta',18);
 assert.ok(words.every(part=>part.text.length<=18));
 assert.ok(words.every((part,index)=>index===words.length-1||!/[A-Za-z]$/.test(part.text)||/^\s/.test(part.separator)));
});

test('keeps grapheme clusters intact when a limit crosses an emoji',()=>{
 const source='A👩🏽‍🚀B';
 const chunks=splitText(source,3);
 assert.equal(splitText.joinTranslated(chunks,chunks.map(chunk=>chunk.text),{preserveSource:true}),source);
 assert.ok(chunks.some(part=>part.text.includes('👩🏽‍🚀')));
});

test('keeps CJK sentence punctuation with its sentence',()=>{
 const chunks=splitText('你好世界。これは翻訳です。最後です。',9);
 assert.ok(chunks[0].text.endsWith('。'));
});

test('returns no requests for empty input and one part for short text',()=>{
 assert.deepEqual(splitText('  ',450),[]);
 assert.deepEqual(splitText('Short, complete text.',450),[{text:'Short, complete text.',separator:''}]);
});

test('adds readable word boundaries when translated chunks came from scripts without spaces',()=>{
 const parts=splitText('你好世界。これは翻訳です。最後です。',9);
 assert.equal(splitText.joinTranslated(parts,['The meaning is clear.','This is a translation.','That is all.']),'The meaning is clear. This is a translation. That is all.');
});

test('rejects missing or empty translated chunks rather than returning partial output',()=>{
 const parts=splitText('一二三四五六七八九十',4);
 assert.throws(()=>splitText.joinTranslated(parts,parts.map((_,i)=>i===1?'':'complete')),/empty/);
 assert.throws(()=>splitText.joinTranslated(parts,['one']),/missing/);
});
