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
  function validate(value,engine){const text=String(value??'').trim();if(!text||/^(MYMEMORY WARNING|ERROR:|QUOTA|RATE LIMIT)/i.test(text))throw new Error(engine+' returned no translation.');return text}
  const sameText=(a,b)=>String(a??'').trim().normalize('NFKC').toLocaleLowerCase()===String(b??'').trim().normalize('NFKC').toLocaleLowerCase();
  async function google(text,source){
   const url='https://translate.googleapis.com/translate_a/single?client=gtx&sl='+encodeURIComponent(source||'auto')+'&tl=en&dt=t&dt=rm&q='+encodeURIComponent(text),data=await json(url),segments=Array.isArray(data?.[0])?data[0]:[],translation=segments.filter(s=>Array.isArray(s)&&typeof s[0]==='string').map(s=>s[0]).join('');
   return{translation:validate(translation,'Google'),language:data?.[2]||''};
  }
  async function myMemory(text,source){
   const language=source||'Autodetect',url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(text)+'&langpair='+encodeURIComponent(language+'|en'),data=await json(url,{timeout:18000});
   if(Number(data?.responseStatus)!==200||data?.quotaFinished)throw new Error(data?.responseDetails||'MyMemory quota or service limit reached.');
   return{translation:validate(data?.responseData?.translatedText,'MyMemory'),language:data?.responseData?.detectedLanguage||''};
  }
  async function apertiumPairs(){
   if(pairsCache.value)return pairsCache.value;
   if(!pairsCache.promise)pairsCache.promise=json('https://apertium.org/apy/listPairs',{timeout:10000}).then(data=>{pairsCache.value=Array.isArray(data?.responseData)?data.responseData:[];return pairsCache.value}).catch(()=>{pairsCache.promise=null;return[]});
   return pairsCache.promise;
  }
  async function apertiumLanguage(text,source,pairs){
   const selected=String(source||'').toLowerCase(),code=ApertiumCodes[selected];if(selected&&selected!=='auto')return code&&pairs.some(pair=>pair.sourceLanguage===code&&pair.targetLanguage==='eng')?code:'';
   const scores=await json('https://apertium.org/apy/identifyLang?q='+encodeURIComponent(text.slice(0,1200)),{timeout:10000});
   return Object.entries(scores||{}).filter(([lang,score])=>Number(score)>0&&pairs.some(pair=>pair.sourceLanguage===lang&&pair.targetLanguage==='eng')).sort((a,b)=>Number(b[1])-Number(a[1]))[0]?.[0]||'';
  }
  async function apertium(text,lang){
   const url='https://apertium.org/apy/translate?q='+encodeURIComponent(text)+'&langpair='+encodeURIComponent(lang+'|eng'),data=await json(url,{timeout:18000});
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
    try{result=await google(part.text,source);engines.add('Google');if(sameText(result.translation,part.text)&&!['en','eng'].includes(String(source||'').toLowerCase())){try{const confirm=await myMemory(part.text,source);if(!sameText(confirm.translation,part.text)){result=confirm;engines.add('MyMemory')}}catch(_){}}}catch(error){failures.push(error)}
    if(!result){onProgress({stage:'translating',completed:index,total:parts.length,provider:'MyMemory'});try{result=await myMemory(part.text,source);engines.add('MyMemory')}catch(error){failures.push(error)}}
    if(!result){
     if(!apertiumReady){onProgress({stage:'translating',completed:index,total:parts.length,provider:'Apertium'});apertiumReady=true;const pairs=await apertiumPairs();try{apertiumCode=await apertiumLanguage(original,source,pairs)}catch(_){apertiumCode=''}}
     if(apertiumCode){try{result=await apertium(part.text,apertiumCode);engines.add('Apertium')}catch(error){failures.push(error)}}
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
