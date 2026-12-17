(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.XenolexTranslation=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const ApertiumCodes={af:'afr',ar:'ara',be:'bel',br:'bre',bg:'bul',ca:'cat',cs:'ces',da:'dan',de:'deu',el:'ell',en:'eng',es:'spa',eu:'eus',fa:'pes',fi:'fin',fr:'fra',gl:'glg',he:'heb',hi:'hin',hr:'hrv',hu:'hun',id:'ind',is:'isl',it:'ita',ja:'jpn',ko:'kor',lt:'lit',lv:'lav',mk:'mkd',ms:'zlm',nb:'nob',nl:'nld',nn:'nno',no:'nob',oc:'oci',pl:'pol',pt:'por',ro:'ron',ru:'rus',sk:'slk',sl:'slv',sq:'sqi',sr:'srp',sv:'swe',sw:'swh',ta:'tam',th:'tha',tr:'tur',uk:'ukr',ur:'urd',vi:'vie',zh:'cmn','zh-cn':'cmn','zh-tw':'cmn'};
 const display=code=>{if(!code)return'';try{return new Intl.DisplayNames(['en'],{type:'language'}).of(code)||code}catch(_){return code}};
 function createTranslationClient({fetchImpl=globalThis.fetch,splitText,joinTranslated,wait=(ms)=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
  if(typeof fetchImpl!=='function'||typeof splitText!=='function'||typeof joinTranslated!=='function')throw new Error('Translation client is not configured.');
  const memory=new Map(),pairsCache={value:null,promise:null};
  async function json(url,{timeout=14000,...options}={}){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
   try{const response=await fetchImpl(url,{...options,signal:controller.signal});if(!response.ok)throw Object.assign(new Error('HTTP '+response.status),{status:response.status,retryAfter:response.headers?.get?.('retry-after')});return await response.json()}
   finally{clearTimeout(timer)}
  }
  async function retryTransient(request){
   for(let attempt=0;;attempt++)try{return await request()}catch(error){
    const status=Number(error?.status)||0,transient=!status||status===408||status===429||status>=500;
    if(!transient||attempt>=1)throw error;
    const retryAfter=Number(error?.retryAfter),delay=Number.isFinite(retryAfter)&&retryAfter>0?Math.min(retryAfter*1000,1200):350;
    await wait(delay);
   }
  }
  function decodeEntities(value){return String(value??'').replace(/&(?:amp|lt|gt|quot|apos|#39|#x[\da-f]+|#\d+);/gi,entity=>{
   const key=entity.slice(1,-1).toLowerCase(),named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'"};
   if(named[key])return named[key];const hex=key.startsWith('#x'),number=parseInt(key.slice(hex?2:1),hex?16:10);
   try{return Number.isFinite(number)?String.fromCodePoint(number):entity}catch(_){return '\uFFFD'}
  })}
  function validate(value,engine){const text=String(value??'').trim();if(!text||/^(MYMEMORY WARNING|ERROR:|QUOTA|RATE LIMIT)/i.test(text))throw new Error(engine+' returned no translation.');return text}
  const sameText=(a,b)=>String(a??'').trim().normalize('NFKC').toLocaleLowerCase()===String(b??'').trim().normalize('NFKC').toLocaleLowerCase();
  function incomplete(source,translation){
   const sourceWords=(String(source).match(/[\p{L}\p{N}]+/gu)||[]).length,targetWords=(String(translation).match(/[\p{L}\p{N}]+/gu)||[]).length;
   if(sourceWords>=12&&targetWords<Math.max(2,Math.ceil(sourceWords*.12)))return true;
   const sourceChars=Array.from(String(source).replace(/[\s\p{P}]/gu,'' )).length,targetChars=Array.from(String(translation).replace(/[\s\p{P}]/gu,'')).length;
   return sourceChars>=150&&targetChars<Math.max(18,Math.ceil(sourceChars*.08));
  }
  function oneLatinWord(text){return(String(text).match(/[\p{L}\p{N}]+/gu)||[]).length===1&&!/[^\p{Script=Latin}\p{M}\p{N}\p{P}\p{White_Space}]/u.test(text)}
  function untranslated(source,translation,sourceCode,detected=''){
   if(!sameText(source,translation)||['en','eng'].includes(String(sourceCode||'').toLowerCase()))return false;
   if(!sourceCode&&oneLatinWord(source)&&String(detected).toLowerCase().startsWith('en'))return false;
   return true;
  }
  async function google(text,source){
   const url='https://translate.googleapis.com/translate_a/single?client=gtx&sl='+encodeURIComponent(source||'auto')+'&tl=en&dt=t&dt=rm&q='+encodeURIComponent(text),data=await retryTransient(()=>json(url)),segments=Array.isArray(data?.[0])?data[0]:[],translation=segments.filter(s=>Array.isArray(s)&&typeof s[0]==='string').map(s=>s[0]).join('');
   if(incomplete(text,translation))throw new Error('Google returned an incomplete translation chunk.');
   return{translation:validate(translation,'Google'),language:data?.[2]||''};
  }
  async function myMemory(text,source){
   const language=source||'Autodetect',url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(text)+'&langpair='+encodeURIComponent(language+'|en'),data=await retryTransient(()=>json(url,{timeout:18000}));
   if(Number(data?.responseStatus)!==200||data?.quotaFinished)throw new Error(data?.responseDetails||'MyMemory quota or service limit reached.');
   return{translation:validate(decodeEntities(data?.responseData?.translatedText),'MyMemory'),language:data?.responseData?.detectedLanguage||''};
  }
  async function apertiumPairs(){
   if(pairsCache.value)return pairsCache.value;
   if(!pairsCache.promise)pairsCache.promise=retryTransient(()=>json('https://apertium.org/apy/listPairs',{timeout:10000})).then(data=>{pairsCache.value=Array.isArray(data?.responseData)?data.responseData:[];return pairsCache.value}).catch(()=>{pairsCache.promise=null;return[]});
   return pairsCache.promise;
  }
  async function apertiumLanguage(text,source,pairs){
   const selected=String(source||'').toLowerCase(),code=ApertiumCodes[selected];if(selected&&selected!=='auto')return code&&pairs.some(pair=>pair.sourceLanguage===code&&pair.targetLanguage==='eng')?code:'';
   const scores=await retryTransient(()=>json('https://apertium.org/apy/identifyLang?q='+encodeURIComponent(text.slice(0,1200)),{timeout:10000}));
   return Object.entries(scores||{}).filter(([lang,score])=>Number(score)>0&&pairs.some(pair=>pair.sourceLanguage===lang&&pair.targetLanguage==='eng')).sort((a,b)=>Number(b[1])-Number(a[1]))[0]?.[0]||'';
  }
  async function apertium(text,lang){
   const url='https://apertium.org/apy/translate?q='+encodeURIComponent(text)+'&langpair='+encodeURIComponent(lang+'|eng'),data=await retryTransient(()=>json(url,{timeout:18000}));
   if(Number(data?.responseStatus)!==200)throw new Error(data?.responseDetails||'Apertium does not support this language pair.');
   return{translation:validate(data?.responseData?.translatedText,'Apertium'),language:display(lang)};
  }
  async function translate(text,{source='',sourceName='',onProgress=()=>{}}={}){
   const original=String(text??'').trim();if(!original)throw new Error('Enter text to translate.');
   const cacheKey=(source||'auto')+'\u0000'+original,cached=memory.get(cacheKey);if(cached){onProgress({stage:'cache',provider:'saved translation'});return{...cached,cached:true}}
   const parts=splitText(original,450);if(!parts.length)throw new Error('Enter text to translate.');
   const translations=[],engines=new Set();let language=sourceName||display(source),apertiumCode='',apertiumReady=false;
   for(let index=0;index<parts.length;index++){
    const part=parts[index],failures=[];let result=null;
    onProgress({stage:'translating',completed:index,total:parts.length,provider:'Google Translate'});
    let memoryTried=false;
    try{
     result=await google(part.text,source);engines.add('Google');
     if(sameText(result.translation,part.text)&&!['en','eng'].includes(String(source||'').toLowerCase())){
      const googleEcho=result;onProgress({stage:'translating',completed:index,total:parts.length,provider:'MyMemory'});memoryTried=true;
      try{const candidate=await myMemory(part.text,source);if(incomplete(part.text,candidate.translation))throw new Error('MyMemory returned an incomplete translation chunk.');if(untranslated(part.text,candidate.translation,source,candidate.language)){failures.push(new Error('MyMemory returned the source text without translating it.'));result=null}else{result=candidate;engines.add('MyMemory')}}
      catch(error){failures.push(error);if(untranslated(part.text,googleEcho.translation,source,googleEcho.language))result=null}
     }
     if(result&&untranslated(part.text,result.translation,source,result.language)){failures.push(new Error('Google returned the source text without translating it.'));result=null}
    }catch(error){failures.push(error);result=null}
    if(!result&&!memoryTried){onProgress({stage:'translating',completed:index,total:parts.length,provider:'MyMemory'});memoryTried=true;try{const candidate=await myMemory(part.text,source);if(incomplete(part.text,candidate.translation))throw new Error('MyMemory returned an incomplete translation chunk.');if(untranslated(part.text,candidate.translation,source,candidate.language))throw new Error('MyMemory returned the source text without translating it.');result=candidate;engines.add('MyMemory')}catch(error){failures.push(error)}}
    if(!result){
     if(!apertiumReady){onProgress({stage:'translating',completed:index,total:parts.length,provider:'Apertium'});apertiumReady=true;const pairs=await apertiumPairs();try{apertiumCode=await apertiumLanguage(original,source,pairs)}catch(_){apertiumCode=''}}
     if(apertiumCode){try{const candidate=await apertium(part.text,apertiumCode);if(incomplete(part.text,candidate.translation))throw new Error('Apertium returned an incomplete translation chunk.');if(untranslated(part.text,candidate.translation,source,candidate.language)&&!oneLatinWord(part.text))throw new Error('Apertium returned the source text without translating it.');result=candidate;engines.add('Apertium')}catch(error){failures.push(error)}}
    }
    if(!result)throw new Error(failures.length?'Translation services are busy or unavailable. Your text is still here—please retry shortly.':'No translation service supports this language right now.');
    translations.push(result.translation);if(result.language)language=display(result.language)||result.language;
    onProgress({stage:'translating',completed:index+1,total:parts.length,provider:[...engines].join(' + ')});
   }
   const translation=joinTranslated(parts,translations);if(!translation)throw new Error('The translation came back empty. Please retry.');
   const result={language:language||'Auto-detected',translation,pronunciation:'',explanation:'Translation assembled from '+[...engines].join(', ')+'.'};
   memory.set(cacheKey,result);while(memory.size>24)memory.delete(memory.keys().next().value);
   return result;
  }
  return{translate};
 }
 return{createTranslationClient};
});
