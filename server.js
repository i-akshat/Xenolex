// Xenolex server: serves the app and proxies translations so your Claude key stays private.
// Run:  ANTHROPIC_API_KEY=sk-ant-... node server.js   (Node 18+)
const http=require('http'),fs=require('fs'),path=require('path'),KEY=process.env.ANTHROPIC_API_KEY;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
http.createServer(async(q,s)=>{try{
 if(q.method=='POST'&&q.url=='/api/translate'){if(!KEY){s.statusCode=501;return s.end()}let b='';for await(const c of q)b+=c;const{text,from}=JSON.parse(b);
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:1200,messages:[{role:'user',content:'Detect the language'+(from?' (hint: '+from+')':'')+' and translate into English. Reply ONLY with JSON: {"language":"","translation":"","pronunciation":"romanized reading if non-Latin script else empty","explanation":"2-3 sentences on meaning, tone, idioms, cultural context"}\n\nText:\n'+String(text).slice(0,4000)}]})});
  const j=await r.json();s.setHeader('content-type','application/json');return s.end(JSON.stringify(JSON.parse(j.content[0].text.match(/\{[\s\S]*\}/)[0])))}
 const f=path.join(__dirname,q.url=='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(__dirname)){s.statusCode=403;return s.end()}
 fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');s.end(d)})
}catch(e){s.statusCode=500;s.end()}}).listen(process.env.PORT||3000,()=>console.log('Xenolex → http://localhost:'+(process.env.PORT||3000)));
