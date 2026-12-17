(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.XenolexChunkText=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function splitText(value,limit){
  const source=String(value??''),size=Math.max(1,Math.floor(Number(limit)||800));
  if(!source.trim())return[];
  const segmenter=typeof Intl!=='undefined'&&typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  const fallbackBoundaries=()=>{const out=[];let offset=0,previous='',regional=0;for(const ch of source){const cp=ch.codePointAt(0),ri=cp>=0x1F1E6&&cp<=0x1F1FF,extend=/\p{M}/u.test(ch)||(cp>=0x1F3FB&&cp<=0x1F3FF)||(cp>=0xE0020&&cp<=0xE007F),join=out.length>0&&(extend||ch==='\u200D'||previous==='\u200D'||(ri&&regional%2===1));offset+=ch.length;if(join)out[out.length-1]=offset;else out.push(offset);regional=ri?regional+1:0;previous=ch}return out};
  const boundaries=segmenter?Array.from(segmenter.segment(source),part=>part.index+part.segment.length):fallbackBoundaries();
  const parts=[];let start=0;
  while(start<source.length){
   const hardEnd=Math.min(start+size,source.length);
   if(hardEnd===source.length){parts.push({text:source.slice(start),separator:''});break}
   let end=-1;const sample=source.slice(start,Math.min(source.length,hardEnd+1));
   const sentenceEnd=/[.!?。！？…।॥]+[”’"'»)]*(?=\s|$|[^\s\p{P}])/gu;let match;
   while((match=sentenceEnd.exec(sample))!==null){const candidate=start+match.index+match[0].length;if(candidate-start>size)break;if(candidate-start>=Math.floor(size*.4))end=candidate}
   if(end<0){const lower=start+Math.floor(size*.55);for(let i=hardEnd;i>lower;i--){if(/\s/u.test(source[i-1])){end=i-1;break}}}
   if(end<0){
    let lo=0,hi=boundaries.length;while(lo<hi){const mid=(lo+hi)>>>1;if(boundaries[mid]<=hardEnd)lo=mid+1;else hi=mid}const prior=lo?boundaries[lo-1]:0;end=prior>start?prior:(boundaries.find(point=>point>start)||hardEnd)
   }
   if(end<=start)end=hardEnd;
   const separator=/^\s*/u.exec(source.slice(end))[0];parts.push({text:source.slice(start,end),separator});start=end+separator.length;
  }
  return parts;
 }
 function joinTranslated(parts,translations,options={}){
  if(!Array.isArray(translations)||translations.length!==parts.length)throw new Error('A translation chunk is missing.');
  return parts.map((part,index)=>{
   const translated=String(translations[index]??'').trim();
   if(!translated)throw new Error('A translation chunk is empty.');
   if(index===parts.length-1)return translated;
   const next=String(translations[index+1]??'').trim();
   // Scripts without whitespace still need word boundaries after English translation.
   const separator=part.separator||(options.preserveSource?'':(/\S$/u.test(translated)&&/^[\p{L}\p{N}]/u.test(next)?' ':''));
   return translated+separator;
  }).join('').trim();
 }
 return Object.assign(splitText,{joinTranslated});
});
