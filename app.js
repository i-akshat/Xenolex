gsap.registerPlugin(ScrollTrigger);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl={rig:{intro:16,dz:0,dx:0,dy:0},sc:{rot:0,rx:0,fy:0}};
/* ---------- Loader ---------- */
const hellos=["Hello","नमस्ते","こんにちは","Bonjour","مرحبا","Привет","你好","Hola","Γειά σου","안녕하세요","Merhaba","Jambo","שלום","Ciao","สวัสดี","Hej"];
let hi=0;const iv=setInterval(()=>$('#hw').textContent=hellos[hi++%hellos.length],130);
const P={v:0};
const lt=gsap.to(P,{v:100,duration:3.4,ease:'power2.inOut',onUpdate(){$('#pct').textContent=String(Math.round(P.v)).padStart(3,'0');$('#bar').style.width=P.v+'%'},onComplete:reveal});
function reveal(){clearInterval(iv);
 gsap.timeline().to('#loader',{clipPath:'inset(0 0 100% 0)',duration:1.2,ease:'expo.inOut'})
 .from('#title .ch',{yPercent:120,rotate:8,opacity:0,stagger:.025,duration:1,ease:'expo.out'},'-=.5')
 .from('.eyebrow,.sub,.hero .btn,nav',{y:30,opacity:0,stagger:.12,duration:.9,ease:'power3.out'},'-=.8')
 .to(gl.rig,{intro:7,duration:2.8,ease:'expo.out'},.6).set('#loader',{display:'none'}).add(()=>{lenis.start();ScrollTrigger.refresh()});}
$('#loader').style.clipPath='inset(0)';$('#skip').onclick=()=>lt.timeScale(10);if(matchMedia('(prefers-reduced-motion:reduce)').matches)lt.timeScale(10);
(function split(n){[...n.childNodes].forEach(c=>{if(c.nodeType==3){const f=document.createDocumentFragment();[...c.textContent].forEach(ch=>{const s=document.createElement('span');s.className='ch';s.innerHTML=ch==' '?'&nbsp;':ch;f.append(s)});c.replaceWith(f)}else if(c.nodeType==1&&c.tagName!='BR')split(c)})})($('#title'));
$$('#title em .ch').forEach((c,i,l)=>c.style.color=gsap.utils.interpolate(['#00e5ff','#7c5cff','#ff4fa3'],i/(l.length-1)));
/* ---------- Lenis + ScrollTrigger ---------- */
const lenis=new Lenis({lerp:.075,smoothWheel:true});lenis.stop();
const scrollWarp={skew:0};let nh=false;
const easeScrollWarp=gsap.quickTo(scrollWarp,'skew',{duration:.45,ease:'power3.out',onUpdate:()=>gsap.set('.hcard,.marq',{skewX:scrollWarp.skew})});
lenis.on('scroll',e=>{ScrollTrigger.update();navHide(e);easeScrollWarp(gsap.utils.clamp(-7,7,e.velocity*-.35))});
gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();lenis.scrollTo(a.getAttribute('href'),{duration:1.8})});
addEventListener('load',()=>ScrollTrigger.refresh());
/* ---------- Three.js: shader galaxy-globe ---------- */
const cc=c=>{const k=new THREE.Color(c);return{r:k.r,g:k.g,b:k.b}};
const PAL=[['#00e5ff','#ff4fa3'],['#ffc23d','#8a5cff'],['#27ffa0','#3b6bff']];
try{(function(){
const R=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true}),PR=Math.min(devicePixelRatio,2);R.setPixelRatio(PR);const BC=$('#bloom'),bx=BC.getContext('2d');let bf=0;
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,.1,200),G=new THREE.Group(),portal=new THREE.Group();S.add(G);S.add(portal);
const LITE=/lite/.test(location.search),k=innerWidth<800?0:1,U={uT:{value:0},uM:{value:0},uV:{value:0},uPulse:{value:0},uPR:{value:PR},uFade:{value:1},uA:{value:new THREE.Color(PAL[0][0])},uB:{value:new THREE.Color(PAL[0][1])}};
const N=LITE?3500:k?45000:18000,P0=new Float32Array(N*3),P1=new Float32Array(N*3),P2=new Float32Array(N*3),AR=new Float32Array(N);
for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),t=i*2.399963,s=2+Math.random()*.04;P0.set([Math.cos(t)*r*s,y*s,Math.sin(t)*r*s],i*3);
 const rr=Math.pow(Math.random(),.6)*6.5,an=rr*1.1+(i%3)*2.094+(Math.random()-.5)*.5;P1.set([Math.cos(an)*rr,(Math.random()-.5)*.4,Math.sin(an)*rr],i*3);
 const u=Math.random()*6.2832,v=Math.random()*6.2832,tr=.8+Math.random()*.25;P2.set([(3+tr*Math.cos(v))*Math.cos(u),tr*Math.sin(v),(3+tr*Math.cos(v))*Math.sin(u)],i*3);AR[i]=Math.random()}
const g=new THREE.BufferGeometry();[['position',P0],['aP1',P1],['aP2',P2]].forEach(([n,a])=>g.setAttribute(n,new THREE.BufferAttribute(a,3)));g.setAttribute('aR',new THREE.BufferAttribute(AR,1));
const add={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false};
G.add(new THREE.Points(g,new THREE.ShaderMaterial({...add,uniforms:{...U,uSize:{value:2.2}},
vertexShader:`attribute vec3 aP1;attribute vec3 aP2;attribute float aR;uniform float uT,uM,uV,uPulse,uPR,uSize;uniform vec3 uA,uB;varying vec3 vC;varying float vA;
void main(){vec3 p=mix(position,aP1,smoothstep(0.,1.,clamp(uM,0.,1.)));p=mix(p,aP2,smoothstep(0.,1.,clamp(uM-1.,0.,1.)));vec3 n=normalize(p+.001);
p+=vec3(sin(p.y*1.3+uT*.6),sin(p.z*1.3+uT*.5),sin(p.x*1.3+uT*.4))*.05*(.25+uM);p+=n*sin(uT*.8+aR*40.+p.y*2.)*.04*(1.+uV*8.)+n*uPulse*sin(length(p)*6.-uT*6.)*.14;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float tw=.55+.45*sin(uT*2.+aR*30.);
gl_PointSize=uSize*uPR*(1.+aR*1.4)*tw*(1.+uV*2.5)*(9./-mv.z);vC=mix(uA,uB,clamp(p.y*.2+.5+aR*.25,0.,1.));vA=tw;}`,
fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vC*(1.+a),a*a*vA);}`})));
/* hotspots + travelling-light arcs */
const LL=[[28,77],[35,139],[39,116],[-23,-46],[40,-74],[51,0],[30,31],[-1,36],[55,37],[19,-99],[-33,151],[1,103],[37,127],[41,29],[-26,28],[6,3],[48,2],[52,13],[25,55],[14,121],[-12,-77],[60,10],[-34,-58],[23,90]];
const H=LL.map(([a,b])=>{a*=Math.PI/180;b*=Math.PI/180;return new THREE.Vector3(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b)).multiplyScalar(2.04)});
const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(H.flatMap(v=>v.toArray())),3));hg.setAttribute('aR',new THREE.BufferAttribute(new Float32Array(H.map(()=>Math.random())),1));
G.add(new THREE.Points(hg,new THREE.ShaderMaterial({...add,uniforms:U,vertexShader:`attribute float aR;uniform float uT,uPR;varying float vP;void main(){vP=fract(uT*.4+aR);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=44.*uPR*(7./-mv.z);}`,
fragmentShader:`uniform vec3 uA,uB;uniform float uFade;varying float vP;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(smoothstep(.14,0.,abs(d-vP))*(1.-vP)+smoothstep(.16,0.,d))*uFade;gl_FragColor=vec4(mix(uB,uA,vP)*1.5,a);}`})));
const AP=[],AT=[],AO=[];for(let n=0;n<44;n++){const a=H[Math.random()*24|0],b=H[Math.random()*24|0];if(a==b)continue;const m=a.clone().add(b).multiplyScalar(.5).setLength(2.6+a.distanceTo(b)*.35),q=new THREE.QuadraticBezierCurve3(a,m,b).getPoints(40),o=Math.random();
 for(let j=0;j<40;j++)[q[j],q[j+1]].forEach((p,e)=>{AP.push(p.x,p.y,p.z);AT.push((j+e)/40);AO.push(o)})}
const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.BufferAttribute(new Float32Array(AP),3));ag.setAttribute('aT',new THREE.BufferAttribute(new Float32Array(AT),1));ag.setAttribute('aO',new THREE.BufferAttribute(new Float32Array(AO),1));
G.add(new THREE.LineSegments(ag,new THREE.ShaderMaterial({...add,uniforms:U,vertexShader:`attribute float aT;attribute float aO;varying float vT;varying float vO;void main(){vT=aT;vO=aO;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float uT,uFade;uniform vec3 uA,uB;varying float vT;varying float vO;void main(){float x=fract(vT-uT*.35-vO);float a=(smoothstep(.3,0.,x)*.95+.05)*uFade;gl_FragColor=vec4(mix(uA,uB,vT)*1.5,a);}`})));
/* Scroll-revealed in-between corridor: retain the known rectangular portal and
   add depth ribbons, aperture light, and advancing signal dust. */
const portalFx={level:0,travel:0},portalRings=[],portalPositions=[],portalColors=[],portalPhases=[];
const portalCount=LITE?5:k?10:7,portalBaseW=innerWidth<800?1.55:2.05,portalBaseH=innerWidth<800?1.3:1.6;
const portalColorA=new THREE.Color('#00e5ff'),portalColorB=new THREE.Color('#ff4fa3');
function portalLine(a,b,color,phase){portalPositions.push(a.x,a.y,a.z,b.x,b.y,b.z);for(let q=0;q<2;q++){portalColors.push(color.r,color.g,color.b);portalPhases.push(phase)}}
for(let i=0;i<portalCount;i++){
 const scale=1-i*.065,hw=portalBaseW*scale,hh=portalBaseH*scale,cut=.16*scale,z=1.55-i*1.15;
 const ring=[[-hw+cut,-hh],[hw-cut,-hh],[hw,-hh+cut],[hw,hh-cut],[hw-cut,hh],[-hw+cut,hh],[-hw,hh-cut],[-hw,-hh+cut]].map(([x,y])=>new THREE.Vector3(x,y,z));
 portalRings.push(ring);const color=portalColorA.clone().lerp(portalColorB,i/Math.max(1,portalCount-1));
 for(let j=0;j<8;j++)portalLine(ring[j],ring[(j+1)%8],color,(i/portalCount+j/8)%1);
}
for(let i=0;i<portalRings.length-1;i++){const color=portalColorA.clone().lerp(portalColorB,(i+.5)/portalCount);for(let j=0;j<8;j+=2)portalLine(portalRings[i][j],portalRings[i+1][j],color,(i/portalCount+j/8)%1)}
const portalRim=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(portalRings[0],true),112,.018,7,true),new THREE.MeshBasicMaterial({color:0x9cf7ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));portal.add(portalRim);
const portalGeo=new THREE.BufferGeometry();portalGeo.setAttribute('position',new THREE.Float32BufferAttribute(portalPositions,3));portalGeo.setAttribute('aColor',new THREE.Float32BufferAttribute(portalColors,3));portalGeo.setAttribute('aPhase',new THREE.Float32BufferAttribute(portalPhases,1));
const portalLines=new THREE.LineSegments(portalGeo,new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uT:{value:0},uGate:{value:0}},vertexShader:`attribute vec3 aColor;attribute float aPhase;uniform float uT;varying vec3 vColor;varying float vPulse;void main(){vColor=aColor;float p=fract(aPhase-uT*.12);vPulse=pow(max(0.,1.-abs(p-.5)*2.),8.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uGate;varying vec3 vColor;varying float vPulse;void main(){gl_FragColor=vec4(vColor*(.7+vPulse*2.),uGate*(.12+vPulse*.78));}`}));portalLines.frustumCulled=false;portal.add(portalLines);
const ribbonCount=LITE?2:3,ribbons=[];
for(let i=0;i<ribbonCount;i++){
 const phase=i*Math.PI*2/ribbonCount,points=[];for(let j=0;j<=140;j++){const q=j/140,z=1.25-q*7.2,a=q*Math.PI*3.1+phase;points.push(new THREE.Vector3(Math.cos(a)*(.72+q*.18),Math.sin(a)*(.52+q*.12),z))}
 const curve=new THREE.CatmullRomCurve3(points),geo=new THREE.TubeGeometry(curve,180,.014+i*.002,5,false),color=portalColorA.clone().lerp(portalColorB,i/Math.max(1,ribbonCount-1));
 const material=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uT:{value:0},uGate:{value:0},uColor:{value:color}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT,uGate;uniform vec3 uColor;varying vec2 vUv;void main(){float strand=pow(max(0.,sin(vUv.y*6.28318)),2.);float pulse=pow(max(0.,1.-abs(fract(vUv.x-uT*.16)-.5)*2.),10.);float alpha=uGate*(.12+strand*.22+pulse*.8);gl_FragColor=vec4(uColor*(.8+pulse*2.2),alpha);}`});
 const ribbon=new THREE.Mesh(geo,material);ribbon.frustumCulled=false;portal.add(ribbon);ribbons.push(ribbon);
}
const aperture=new THREE.Mesh(new THREE.PlaneGeometry(portalBaseW*1.74,portalBaseH*1.68),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uGate:{value:0},uA:{value:new THREE.Color('#00d9ff')},uB:{value:new THREE.Color('#ff4fa3')}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT,uGate;uniform vec3 uA,uB;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float edge=max(abs(p.x),abs(p.y));float mask=1.-smoothstep(.72,.99,edge);float wave=.5+.5*sin(p.y*8.-p.x*5.+uT*1.4+sin(p.x*5.+uT)*.8);float core=exp(-dot(p,p)*2.8);vec3 c=mix(uA,uB,clamp(.5+.5*sin(p.x*2.4-p.y*1.8+uT*.55),0.,1.));float alpha=(.055+wave*.09+core*.12)*mask*uGate;gl_FragColor=vec4(c*(.75+wave*.6),alpha);}`}));aperture.position.z=-.82;portal.add(aperture);
const dustN=LITE?100:k?440:220,dustPos=new Float32Array(dustN*3),dustRand=new Float32Array(dustN);
for(let i=0;i<dustN;i++){const fi=Math.random()*portalRings.length|0,ring=portalRings[fi],side=Math.random()*8|0,t=Math.random(),a=ring[side],b=ring[(side+1)%8];dustPos.set([a.x+(b.x-a.x)*t+(Math.random()-.5)*.24,a.y+(b.y-a.y)*t+(Math.random()-.5)*.24,a.z+(Math.random()-.5)*.18],i*3);dustRand[i]=Math.random()}
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));dustGeo.setAttribute('aRand',new THREE.BufferAttribute(dustRand,1));
const portalDust=new THREE.Points(dustGeo,new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uT:{value:0},uGate:{value:0},uPR:{value:PR}},vertexShader:`attribute float aRand;uniform float uT,uPR;varying float vA;void main(){vec3 p=position;p.z=mod(p.z+uT*.8+12.,12.)-12.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.4+aRand*2.)*uPR*(8./-mv.z);vA=.25+.75*abs(sin(uT*1.7+aRand*24.));}`,fragmentShader:`uniform float uGate;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,0.,d);gl_FragColor=vec4(mix(vec3(.0,.9,1.),vec3(1.,.3,.64),gl_PointCoord.y)*1.5,a*vA*uGate*.9);}`}));portalDust.frustumCulled=false;portal.add(portalDust);
/* A second 3D chapter: meaning crystallizes into a rotating wire constellation. */
const semanticFx={level:0,spin:0},semantic=new THREE.Group();semantic.visible=false;S.add(semantic);
const semanticGeo=new THREE.IcosahedronGeometry(1.18,2),semanticWire=new THREE.LineSegments(new THREE.WireframeGeometry(semanticGeo),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uT:{value:0},uLevel:{value:0},uA:{value:new THREE.Color('#00e5ff')},uB:{value:new THREE.Color('#ff4fa3')}},vertexShader:`uniform float uT;varying float vWave;void main(){vWave=.5+.5*sin(position.x*4.2+position.y*5.1+position.z*3.7+uT*.8);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uLevel;uniform vec3 uA,uB;varying float vWave;void main(){vec3 c=mix(uA,uB,vWave);gl_FragColor=vec4(c*(.7+vWave*1.5),uLevel*(.12+vWave*.33));}`}));semantic.add(semanticWire);
const semanticNodes=new THREE.Points(semanticGeo,new THREE.PointsMaterial({color:'#d5edff',size:.045,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));semantic.add(semanticNodes);
const semanticOrbits=[];for(let i=0;i<3;i++){const orbit=new THREE.Mesh(new THREE.TorusGeometry(1.55+i*.17,.006+i*.002,5,144),new THREE.MeshBasicMaterial({color:[0x00e5ff,0x7c5cff,0xff4fa3][i],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));orbit.rotation.set(.45+i*.52,.25+i*.8,.2+i*.55);semantic.add(orbit);semanticOrbits.push(orbit)}semantic.position.set(0,.05,-.4);
/* Translator response scene: a shader crystal and orbiting signal lines wake
   during translation, pairing the visual state with the real app state. */
const signalFx={level:0,charge:0,spin:0},signalPresence={level:0},signalScene=new THREE.Group();signalScene.visible=false;signalScene.position.set(innerWidth<800?0:4.3,innerWidth<800?.9:.3,.15);signalScene.scale.setScalar(innerWidth<800?.68:1);S.add(signalScene);
const signalCrystal=new THREE.Mesh(new THREE.OctahedronGeometry(.72,1),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uT:{value:0},uLevel:{value:0},uCharge:{value:0},uA:{value:new THREE.Color('#00e5ff')},uB:{value:new THREE.Color('#7c5cff')},uC:{value:new THREE.Color('#ff4fa3')}},vertexShader:`varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT,uLevel,uCharge;uniform vec3 uA,uB,uC;varying vec3 vP;varying vec3 vN;void main(){float band=.5+.5*sin(vP.y*5.+vP.x*3.-uT*.75+sin(vP.z*4.+uT*.4));vec3 c=mix(mix(uA,uB,smoothstep(.05,.95,band)),uC,smoothstep(.58,.98,band));float facet=.38+.62*abs(dot(normalize(vN),normalize(vec3(.3,.7,1.))));float alpha=uLevel*(.14+band*.2+uCharge*.22)*facet;gl_FragColor=vec4(c*(1.1+uCharge*.55),alpha);}`}));signalScene.add(signalCrystal);
const signalWire=new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.OctahedronGeometry(.79,1)),new THREE.LineBasicMaterial({color:0x9cecff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));signalScene.add(signalWire);
const signalOrbits=[];for(let i=0;i<3;i++){const orbit=new THREE.Mesh(new THREE.TorusGeometry(1.08+i*.16,.009,5,120),new THREE.MeshBasicMaterial({color:[0x00e5ff,0x7c5cff,0xff4fa3][i],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));orbit.rotation.set(.55+i*.56,.3+i*.72,.2+i*.48);signalScene.add(orbit);signalOrbits.push(orbit)}
const signalNodes=[];for(let i=0;i<6;i++){const a=i*Math.PI/3,r=1.38+(i%2)*.1,node=new THREE.Mesh(new THREE.IcosahedronGeometry(.055,1),new THREE.MeshBasicMaterial({color:[0x00e5ff,0x7c5cff,0xff4fa3][i%3],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));node.position.set(Math.cos(a)*r,Math.sin(a)*r*.62,Math.sin(a*2)*.24);signalScene.add(node);signalNodes.push(node)}
/* floating script glyphs */
const GG=new THREE.Group();S.add(GG);
"अ 字 あ ع 한 Ж Ω ת ก த ሀ Ա ქ ñ ß ᚠ ঋ ກ".split(' ').forEach((ch,i)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='92px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(ch,64,68);
 for(let n=0;n<3;n++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,color:[0x00e5ff,0xff4fa3,0x8a5cff][n]}));
 const r=8+Math.random()*10,th=Math.random()*6.28,ph=Math.acos(2*Math.random()-1);s.position.set(r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th));s.userData={y:s.position.y,p:Math.random()*6};s.scale.setScalar(1.2+Math.random());GG.add(s)}});
const mp={x:-999,y:-999},m={x:0,y:0},sm={x:0,y:0},clk=new THREE.Clock(),sc=gl.sc,rig=gl.rig;let vel=0,PRc=PR,fr=0,t0=performance.now();G.position.x=2.2*k;G.position.y=1.5*(1-k);
addEventListener('pointermove',e=>{mp.x=e.clientX;mp.y=e.clientY;m.x=e.clientX/innerWidth-.5;m.y=e.clientY/innerHeight-.5;gsap.to('#glow',{x:e.clientX,y:e.clientY,duration:.8})});
function rs(){BC.width=innerWidth>>2;BC.height=innerHeight>>2;R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();signalScene.position.set(innerWidth<800?0:4.3,innerWidth<800?.9:.3,.15);signalScene.scale.setScalar(innerWidth<800?.68:1)}rs();addEventListener('resize',rs);
gl.focus=name=>{const n=String(name||'').toLowerCase(),M={hindi:0,japan:1,chin:2,mandarin:2,portu:3,english:4,arab:6,swahili:7,russ:8,spanish:9,korea:12,turk:13,afrikaans:14,yoruba:15,igbo:15,french:16,german:17,filipino:19,tagalog:19,bengali:23,bangla:23,tamil:0,thai:11,hebrew:13,greek:13};let i=-1;for(const q in M)if(n.includes(q)){i=M[q];break}if(i<0){i=0;for(const c of n)i=(i*31+c.charCodeAt(0))%24}
 const v=H[i],base=clk.getElapsedTime()*.06+sc.rot+sm.x*.5;let d=Math.atan2(v.x,v.z)-base-sc.fy;d=Math.atan2(Math.sin(d),Math.cos(d));gsap.to(sc,{fy:sc.fy+d,duration:1.8,ease:'expo.out'})};
gl.pulse=()=>gsap.fromTo(U.uPulse,{value:1},{value:0,duration:2.2,ease:'power2.out'});
gl.signal=state=>{if(reducedMotion){signalFx.level=state==='working'?.32:0;signalFx.charge=0;return}gsap.killTweensOf(signalFx);const active=state==='working';gsap.to(signalFx,{level:active?.92:.68,charge:active?1:.52,spin:signalFx.spin+(active?Math.PI*.7:Math.PI*.3),duration:.48,ease:'power3.out',onComplete(){if(!active)gsap.to(signalFx,{level:0,charge:0,duration:1.4,delay:1.2,ease:'power2.in'})}})};
/* scroll choreography */
const gateSequence=gsap.timeline({scrollTrigger:{trigger:'#gateway',start:'top bottom',end:'bottom top',scrub:1}});
gateSequence.to(portalFx,{level:1,travel:.2,duration:.22,ease:'none'}).to(portalFx,{travel:1.6,duration:.56,ease:'none'}).to(portalFx,{level:0,duration:.22,ease:'none'});
gsap.fromTo('.gateway-copy',{y:54,opacity:0},{y:0,opacity:1,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'#gateway',start:'top 68%'}});
const semanticFlight=gsap.timeline({scrollTrigger:{trigger:'.hgal',start:'top top',end:()=>'+='+$('#track').scrollWidth,scrub:1,invalidateOnRefresh:true}});
semanticFlight.to(semanticFx,{level:1,spin:Math.PI*.75,duration:.42,ease:'none'},0).fromTo('.scene-readout',{opacity:0,y:12},{opacity:.85,y:0,duration:.2,ease:'none'},.16).to(semanticFx,{level:0,spin:Math.PI*1.8,duration:.58,ease:'none'},.42).to('.scene-readout',{opacity:0,y:-8,duration:.2,ease:'none'},.8);
gsap.fromTo('.translator-signal',{opacity:0,y:8},{opacity:1,y:0,duration:.65,ease:'power3.out',scrollTrigger:{trigger:'#translate',start:'top 76%',toggleActions:'play none none reverse'}});
gsap.to(signalPresence,{level:.24,duration:.8,ease:'power2.out',scrollTrigger:{trigger:'#translate',start:'top 76%',toggleActions:'play none none reverse'}});
gsap.to(sc,{rot:Math.PI*6,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:1.2}});
gsap.fromTo(G.position,{x:2.2*k,y:1.5*(1-k)},{x:-2.5*k,y:0,ease:'none',immediateRender:false,scrollTrigger:{trigger:'#translate',start:'top bottom',end:'top top',scrub:1}});
const st=gsap.timeline({scrollTrigger:{trigger:'.story',start:'top top',end:'+=320%',pin:true,scrub:1},onUpdate:()=>{const t=st.time(),i=t<1.4?0:t<2.4?1:2;$$('.dots i').forEach((d,n)=>d.classList.toggle('on',n==i))}}),to=(t,v,at)=>st.to(t,{...v,ease:'power2.inOut'},at);
st.fromTo(G.position,{x:-2.5*k},{x:0,duration:.6,ease:'none',immediateRender:false},.02)
 .to('.c1',{opacity:0,y:-60,duration:.3},.85).from('.c2',{opacity:0,y:60,duration:.4},1.05).to('.c2',{opacity:0,y:-60,duration:.3},1.85).from('.c3',{opacity:0,y:60,duration:.4},2.05);
to(U.uM,{value:1,duration:.7},.8);to(rig,{dz:7,duration:.7},.8);to(sc,{rx:1,duration:.7},.8);to(U.uA.value,{...cc(PAL[1][0]),duration:.7},.8);to(U.uB.value,{...cc(PAL[1][1]),duration:.7},.8);
to(U.uM,{value:2,duration:.7},1.8);to(rig,{dz:3,duration:.7},1.8);to(sc,{rx:.5,duration:.7},1.8);to(U.uA.value,{...cc(PAL[2][0]),duration:.7},1.8);to(U.uB.value,{...cc(PAL[2][1]),duration:.7},1.8);
st.to({},{duration:.4},3);
const bk=gsap.timeline({scrollTrigger:{trigger:'.hgal',start:'top bottom',end:'top top',scrub:true}}),ft=(t,f,v)=>bk.fromTo(t,f,{...v,ease:'none',immediateRender:false},0);
ft(U.uM,{value:2},{value:0});ft(rig,{dz:3},{dz:0});ft(sc,{rx:.5},{rx:0});ft(U.uA.value,cc(PAL[2][0]),cc(PAL[0][0]));ft(U.uB.value,cc(PAL[2][1]),cc(PAL[0][1]));
const WU={uForm:{value:0},uAl:{value:0}};let WP=null;
gl.word=txt=>{txt=String(txt).trim();if(!txt||txt.length>22)return;
 const c=document.createElement('canvas');c.width=900;c.height=220;const x=c.getContext('2d');x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let fs=170;x.font='800 '+fs+'px Inter,Arial,sans-serif';while(x.measureText(txt).width>860&&fs>28){fs-=6;x.font='800 '+fs+'px Inter,Arial,sans-serif'}x.fillText(txt,450,112);
 const d=x.getImageData(0,0,900,220).data,pts=[];for(let y=0;y<220;y+=2)for(let q=0;q<900;q+=2)if(d[(y*900+q)*4+3]>128)pts.push([q,y]);if(!pts.length)return;
 const n=k?5000:2500,W=Math.min(7,4.6*C.aspect),sx=W/900,T=new Float32Array(n*3),F=new Float32Array(n*3),RR=new Float32Array(n);
 for(let i=0;i<n;i++){const[px,py]=pts[Math.random()*pts.length|0],u=Math.random()*6.283,v=Math.acos(2*Math.random()-1);T.set([(px-450)*sx,(112-py)*sx+.6,2],i*3);F.set([G.position.x+2.2*Math.sin(v)*Math.cos(u),G.position.y+2.2*Math.cos(v),2.2*Math.sin(v)*Math.sin(u)],i*3);RR[i]=Math.random()}
 if(WP){S.remove(WP);WP.geometry.dispose()}
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(T,3));g2.setAttribute('aFrom',new THREE.BufferAttribute(F,3));g2.setAttribute('aR',new THREE.BufferAttribute(RR,1));
 WP=new THREE.Points(g2,new THREE.ShaderMaterial({...add,depthTest:false,uniforms:{...U,...WU,uSize:{value:2.4}},
 vertexShader:`attribute vec3 aFrom;attribute float aR;uniform float uT,uPR,uSize,uForm;uniform vec3 uA,uB;varying vec3 vC;void main(){float f=smoothstep(0.,1.,uForm);vec3 p=mix(aFrom,position,f);p+=vec3(sin(uT*2.+aR*20.),cos(uT*2.3+aR*17.),sin(uT*1.7+aR*9.))*.04*(1.-f*.8)+vec3(0.,0.,sin(f*3.14159)*1.6*aR);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uSize*uPR*(9./-mv.z)*(1.+aR);vC=mix(uA,uB,aR);}`,
 fragmentShader:`uniform float uAl;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vC*(1.4+a),a*uAl);}`}));
 WP.frustumCulled=false;WP.renderOrder=9;S.add(WP);WU.uForm.value=0;WU.uAl.value=0;
 gsap.timeline().to('.panel',{opacity:.18,duration:.35},0).to(WU.uAl,{value:1,duration:.3},0).to(WU.uForm,{value:1,duration:1.5,ease:'expo.inOut'},.1).to(WU.uForm,{value:0,duration:1.1,ease:'expo.in'},2.4).to('.panel',{opacity:1,duration:.6},2.5).to(WU.uAl,{value:0,duration:.4},3.1)};
const HN=[["India","नमस्ते"],["Japan","こんにちは"],["China","你好"],["Brazil","Olá, tudo bem?"],["Navajo Nation","Yá'át'ééh"],["Wales","Bore da"],["Egypt","ازيك يا صاحبي"],["Kenya","Habari yako"],["Russia","Как дела?"],["Mexico","¿Qué onda, güey?"],["Australia","G'day mate"],["Singapore","Can or not, lah?"],["Korea","안녕하세요"],["Türkiye","Merhaba, nasılsın?"],["South Africa","Sawubona"],["Nigeria","Bawo ni"],["France","Ça roule ?"],["Germany","Ich verstehe nur Bahnhof"],["UAE","كيف الحال"],["Philippines","Kumusta ka na"],["Peru","Allillanchu"],["Norway","Hvordan har du det"],["Argentina","¿Che, todo bien?"],["Bangladesh","কেমন আছেন"]];
const tip=$('#tip'),vv=new THREE.Vector3(),cd=new THREE.Vector3();gl.hov=-1;
gl.hover=()=>{G.updateMatrixWorld();let best=-1,bd=34,bx2=0,by2=0;if(U.uFade.value>.6)for(let i=0;i<24;i++){vv.copy(H[i]).applyMatrix4(G.matrixWorld);cd.copy(C.position).sub(vv);if(vv.clone().sub(G.position).dot(cd)<=0)continue;vv.project(C);const x=(vv.x+1)/2*innerWidth,y=(1-vv.y)/2*innerHeight,d=Math.hypot(x-mp.x,y-mp.y);if(d<bd){bd=d;best=i;bx2=x;by2=y}}
 if(best!=gl.hov){gl.hov=best;document.body.classList.toggle('hot',best>=0);tip.classList.toggle('on',best>=0);if(best>=0){gl.hovT=HN[best][1];tip.innerHTML='<small>'+HN[best][0]+'</small><b>'+HN[best][1]+'</b>'}}
 if(best>=0)tip.style.transform='translate('+(bx2+18)+'px,'+(by2-20)+'px)'};
(function loop(){if(document.hidden)return requestAnimationFrame(loop);const t=clk.getElapsedTime();fr++;if(performance.now()-t0>2500){if(fr<80&&PRc>1){PRc=1;R.setPixelRatio(1);U.uPR.value=1}fr=0;t0=performance.now()}vel+=(Math.min(Math.abs(lenis.velocity||0)/40,1)-vel)*.08;U.uT.value=t;U.uV.value=vel;U.uFade.value=Math.max(0,1-U.uM.value);
 sm.x+=(m.x-sm.x)*.05;sm.y+=(m.y-sm.y)*.05;G.rotation.y=t*.06+sc.rot+sm.x*.5+sc.fy;G.rotation.x=sc.rx+sm.y*.3;
 GG.rotation.y=-t*.01+sc.rot*.15;GG.children.forEach(s=>s.position.y=s.userData.y+Math.sin(t*.5+s.userData.p)*.5);
 const sceneTime=reducedMotion?0:t;portal.position.z=portalFx.travel;portal.position.x=innerWidth<800?0:-1.55;portal.rotation.y=reducedMotion?0:Math.sin(sceneTime*.16)*.035;portal.rotation.x=reducedMotion?0:Math.cos(sceneTime*.13)*.018;portalRim.material.opacity=portalFx.level*.78;portalLines.material.uniforms.uT.value=sceneTime;portalLines.material.uniforms.uGate.value=portalFx.level*(reducedMotion?.8:.62+.38*Math.sin(sceneTime*2));ribbons.forEach((r,i)=>{r.material.uniforms.uT.value=sceneTime+i*.13;r.material.uniforms.uGate.value=portalFx.level});aperture.material.uniforms.uT.value=sceneTime;aperture.material.uniforms.uGate.value=portalFx.level;portalDust.material.uniforms.uT.value=sceneTime;portalDust.material.uniforms.uGate.value=portalFx.level;portalDust.material.uniforms.uPR.value=PRc;
 semantic.visible=semanticFx.level>.004;semantic.rotation.y=semanticFx.spin+(reducedMotion?0:sceneTime*.035);semantic.rotation.x=reducedMotion?.08:Math.sin(sceneTime*.13)*.12;semanticWire.material.uniforms.uT.value=sceneTime;semanticWire.material.uniforms.uLevel.value=semanticFx.level;semanticNodes.material.opacity=semanticFx.level*.78;semanticOrbits.forEach((orbit,i)=>{orbit.material.opacity=semanticFx.level*(.16+i*.035);if(!reducedMotion)orbit.rotation.z+=.0015*(i%2?1:-1)});
 const signalLevel=Math.max(signalFx.level,signalPresence.level);signalScene.visible=signalLevel>.004;signalScene.rotation.y=signalFx.spin+(reducedMotion?0:sceneTime*.1);signalScene.rotation.x=reducedMotion?.12:Math.sin(sceneTime*.3)*.12;signalCrystal.material.uniforms.uT.value=sceneTime;signalCrystal.material.uniforms.uLevel.value=signalLevel;signalCrystal.material.uniforms.uCharge.value=signalFx.charge;signalWire.material.opacity=signalLevel*.58;signalOrbits.forEach((orbit,i)=>{orbit.material.opacity=signalLevel*(.28+i*.08);if(!reducedMotion)orbit.rotation.z+=.002*(i%2?1:-1)});signalNodes.forEach((node,i)=>{node.material.opacity=signalLevel*(.45+.35*Math.sin(sceneTime*2+i));if(!reducedMotion)node.position.z=Math.sin(sceneTime*.85+i*1.1)*.24});
 C.position.set(sm.x*1.2,-sm.y*.8,rig.intro+rig.dz);C.lookAt(0,0,0);R.render(S,C);if((bf++&1)==0)bx.drawImage(R.domElement,0,0,BC.width,BC.height);if(bf%3==0)gl.hover();requestAnimationFrame(loop)})();
})()}catch(e){$('#gl').style.display='none';$('#bloom').style.display='none'}
/* ---------- Reveals, gallery, marquee ---------- */
$$('[data-split]').forEach(el=>{el.innerHTML=el.textContent.split(' ').map(x=>`<span class="wm"><span class="w">${x}</span></span>`).join(' ');gsap.from(el.querySelectorAll('.w'),{yPercent:115,rotate:6,stagger:.07,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 85%'}})});
const LG=[["नमस्ते","Hindi","namaste"],["こんにちは","Japanese","konnichiwa"],["مرحبا","Arabic","marhaba"],["안녕하세요","Korean","annyeonghaseyo"],["Привет","Russian","privet"],["你好","Mandarin","nǐ hǎo"],["Jambo","Swahili","jambo"],["Γειά σου","Greek","yassou"],["வணக்கம்","Tamil","vaṇakkam"],["שלום","Hebrew","shalom"],["สวัสดี","Thai","sawasdee"],["Merhaba","Turkish","merhaba"],["Aloha","Hawaiian","aloha"],["Ahoj","Czech","ahoy"]];
LG.forEach(([g,n,r])=>{const d=document.createElement('div');d.className='hcard';d.innerHTML=`<small>${n}</small><b>${g}</b><small>${r}</small>`;d.onclick=()=>{lenis.scrollTo('#translate',{duration:1.6});setTimeout(()=>load(g),1500)};$('#track').append(d)});
const trk=$('#track');gsap.to(trk,{x:()=>-(trk.scrollWidth-innerWidth+innerWidth*.08),ease:'none',scrollTrigger:{trigger:'.hgal',start:'top top',end:()=>'+='+trk.scrollWidth,pin:true,scrub:1,invalidateOnRefresh:true}});
$$('.stats b').forEach(b=>{const o={v:0};gsap.to(o,{v:+b.dataset.n,duration:2.2,ease:'power3.out',scrollTrigger:{trigger:b,start:'top 85%'},onUpdate:()=>b.textContent=Math.round(o.v).toLocaleString()+(b.dataset.n>100?'+':'')})});
$$('.stats .rv').forEach(e=>gsap.from(e,{y:90,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:e,start:'top 85%'}}));
gsap.from('.panel',{scale:.85,opacity:0,y:100,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'#translate',start:'top 60%'}});
const mq=$('#mq');mq.textContent=("हिन्दी · 日本語 · العربية · Español · Русский · 한국어 · Kiswahili · ελληνικά · தமிழ் · Türkçe · עברית · 中文 · Português · ไทย · ").repeat(2);
gsap.to(mq,{xPercent:-50,ease:'none',scrollTrigger:{trigger:'.marq',start:'top bottom',end:'bottom top',scrub:true}});
$$('.tilt').forEach(e=>{e.onpointermove=ev=>{const r=e.getBoundingClientRect();gsap.to(e,{rotateY:((ev.clientX-r.left)/r.width-.5)*10,rotateX:-((ev.clientY-r.top)/r.height-.5)*10,transformPerspective:900,duration:.4})};e.onpointerleave=()=>gsap.to(e,{rotateX:0,rotateY:0,duration:.8,ease:'elastic.out(1,.5)'})});
$$('.mag').forEach(e=>{e.onpointermove=ev=>{const r=e.getBoundingClientRect();gsap.to(e,{x:(ev.clientX-r.left-r.width/2)*.3,y:(ev.clientY-r.top-r.height/2)*.4,duration:.3})};e.onpointerleave=()=>gsap.to(e,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)'})});
/* ---------- Translator ---------- */
const nm=c=>{try{return new Intl.DisplayNames(['en'],{type:'language'}).of(c)||c}catch(_){return c}};
const tmo=(u,o={},ms=12000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(u,{...o,signal:c.signal}).finally(()=>clearTimeout(t))};
const QUICK='Translation fallback: the text is translated without an AI-generated cultural explanation.';
async function viaGoogle(text){const sl=$('#from').value||'auto';let tr='',pr='',lg;
 for(const c of text.match(/[\s\S]{1,800}/g)){const r=await tmo('https://translate.googleapis.com/translate_a/single?client=gtx&sl='+sl+'&tl=en&dt=t&dt=rm&q='+encodeURIComponent(c));if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json(),seg=j[0]||[];
  tr+=seg.filter(s=>s&&s[0]).map(s=>s[0]).join('');const l=seg[seg.length-1];pr+=(l&&l[0]==null&&l[3])||'';lg=lg||j[2]}
 return{language:nm(lg||sl),translation:tr.trim(),pronunciation:pr,explanation:lg=='en'?'This already looks like English.':QUICK}}
async function viaMM(text){let o='',det;for(const c of text.match(/[\s\S]{1,450}/g)){const r=await tmo('https://api.mymemory.translated.net/get?q='+encodeURIComponent(c)+'&langpair='+($('#from').value||'Autodetect')+'|en');if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();o+=(j.responseData?.translatedText||'')+' ';det=det||j.responseData?.detectedLanguage}
 return{language:det?(det.length<=5?nm(det):det):'Auto-detected',translation:o.trim(),pronunciation:'',explanation:QUICK}}
async function run0(text){const errs=[];
 for(const[n,f]of[['google',()=>viaGoogle(text)],['mymemory',()=>viaMM(text)]]){try{const d=await f();if(d&&String(d.translation||'').trim())return d;errs.push(n+': empty result')}catch(e){errs.push(n+': '+(e.name=='AbortError'?'timeout':e.message))}}
 throw Error(navigator.onLine?'every translation engine failed ('+errs.join('; ')+')':'you appear to be offline')}
const signalState=(state,label)=>{$('#signal').dataset.state=state;$('#signal').lastChild.textContent=label;gl.signal&&gl.signal(state)};
$('#in').addEventListener('input',()=>{if(!$('#go').disabled)signalState('ready','READY TO DECODE')});
$('#go').onclick=async()=>{const t=$('#in').value.trim();if(!t)return;const b=$('#go');b.disabled=true;b.textContent='Listening to the world…';signalState('working','READING THE SIGNAL');
 gsap.to('.out',{opacity:.4,scale:.98,duration:.3});
 try{const d=await run(t);$('#lang').textContent=d.language;$('#pr').textContent=d.pronunciation?'🔊 '+d.pronunciation:'';$('#ex').textContent=d.explanation;
  scramble($('#tr'),d.translation);
  gl.pulse&&gl.pulse();gl.word&&gl.word(d.translation);gl.focus&&gl.focus(d.language);signalState('complete','MEANING FOUND');beep();save(t);gsap.fromTo('#pr,#ex,#lang',{y:20,opacity:0},{y:0,opacity:1,stagger:.15,duration:.8,delay:.3});
 }catch(e){$('#tr').textContent='Could not translate — '+e.message;$('#ex').textContent='';$('#pr').textContent='';$('#lang').textContent='error';signalState('error','SIGNAL INTERRUPTED')}
 gsap.to('.out',{opacity:1,scale:1,duration:.5,ease:'back.out(2)'});b.textContent='Translate → English';b.disabled=false};

/* ---------- v2: examples, history, speech, copy, progress ---------- */
const ex=[["नमस्ते, आप कैसे हैं?","Hindi"],["Ce n'est pas mon cirque, pas mes singes.","French idiom"],["猿も木から落ちる","Japanese"],["Ujamaa ni msingi wa jamii","Swahili"],["الصبر مفتاح الفرج","Arabic"],["Ich verstehe nur Bahnhof","German"],["Не имей сто рублей, а имей сто друзей","Russian"],["Hasta la vista, compadre","Spanish"]];
function chips(box,list,fn){box.innerHTML='';list.forEach(([t,l])=>{const b=document.createElement('button');b.textContent=l;b.title=t;b.onclick=()=>fn(t);box.append(b)})}
const load=t=>{$('#in').value=t;$('#go').click()};
chips($('#chips'),ex,load);
function save(t){let h=JSON.parse(localStorage.getItem('ln_h')||'[]').filter(x=>x[0]!=t);h.unshift([t,t.slice(0,18)+(t.length>18?'…':'')]);h=h.slice(0,8);localStorage.setItem('ln_h',JSON.stringify(h));drawH()}
function drawH(){const h=JSON.parse(localStorage.getItem('ln_h')||'[]');$('#hist').style.display=h.length?'flex':'none';chips($('#hist'),h,load)}drawH();
$('#spk').onclick=()=>{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance($('#tr').textContent);u.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(u)};
$('#cp').onclick=async e=>{try{await navigator.clipboard.writeText($('#tr').textContent);e.target.textContent='✓ Copied';setTimeout(()=>e.target.textContent='⧉ Copy',1400)}catch(_){}};
$('#in').addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.ctrlKey||e.metaKey))$('#go').click()});
gsap.to('#sp',{scaleX:1,ease:'none',scrollTrigger:{scrub:true,start:0,end:'max'}});

/* ---------- v4: proxy, sound, cursor, voice, share, PWA ---------- */
async function run(text){const o=$('#from').selectedOptions[0];
 if(location.protocol.startsWith('http')){try{const r=await fetch('/api/translate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text,from:$('#from').value?o.text:''})});if(r.ok)return await r.json()}catch(_){}}
 return run0(text)}
let AC,drone,on=false;const ac=()=>AC||(AC=new(window.AudioContext||window.webkitAudioContext)());
$('#snd').onclick=()=>{on=!on;$('#snd').textContent=on?'♪ Sound on':'♪ Sound off';const a=ac();a.resume();
 if(!drone){const g=a.createGain(),f=a.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=420;window.sndO=[];[55,55.4,82.5,110.3].forEach(fr=>{const s=a.createOscillator();s.type='sawtooth';sndO.push(s);s.frequency.value=fr;s.connect(f);s.start()});f.connect(g);g.connect(a.destination);drone=g;gsap.to(f.frequency,{value:900,duration:8,yoyo:true,repeat:-1,ease:'sine.inOut'})}
 gsap.to(drone.gain,{value:on?.06:0,duration:1.2})};
function beep(){if(!on)return;const a=ac();[523,659,784,1047].forEach((fr,i)=>{const s=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.09;s.type='sine';s.frequency.value=fr;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.5);s.connect(g);g.connect(a.destination);s.start(t);s.stop(t+.55)})}
const cur=$('#cur');addEventListener('pointermove',e=>gsap.to(cur,{x:e.clientX,y:e.clientY,duration:.15}));document.addEventListener('pointerover',e=>cur.classList.toggle('big',!!e.target.closest('a,button,.hcard,textarea,select')));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR)$('#mic').style.display='none';else $('#mic').onclick=()=>{const r=new SR();r.lang=$('#from').value||navigator.language;r.onresult=e=>{$('#in').value=e.results[0][0].transcript;$('#go').click()};r.onstart=()=>$('#mic').textContent='● Listening…';r.onend=()=>$('#mic').textContent='🎙 Speak';r.start()};
$('#sh').onclick=async()=>{const s=$('#in').value+'\n→ '+$('#tr').textContent+'\n— via Xenolex';try{navigator.share?await navigator.share({text:s}):await navigator.clipboard.writeText(s)}catch(_){}};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');

/* ---------- Installable app ---------- */
(()=>{
 const button=$('#install'),guide=$('#install-guide'),copy=$('#install-copy');let promptEvent=null;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 if(standalone())button.hidden=true;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});
 addEventListener('appinstalled',()=>{promptEvent=null;button.hidden=true});
 button.addEventListener('click',async()=>{
  if(promptEvent){const event=promptEvent;promptEvent=null;try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')button.hidden=true;return}catch(_){}}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  copy.textContent=ios?'Tap Share, then choose “Add to Home Screen” to install Xenolex.':'Open your browser’s menu and choose “Install app” or “Add to Home Screen”.';
  guide.showModal();
 });
 $('#install-close').addEventListener('click',()=>guide.close());
 guide.addEventListener('click',e=>{if(e.target===guide)guide.close()});
})();

/* ---------- v5: design layer ---------- */
function scramble(el,s){const ch='ABCDEFGHJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>अあ字ع한ЖΩ',o={p:0};gsap.to(o,{p:1,duration:Math.min(2.2,.5+s.length*.025),ease:'power2.out',onUpdate(){const n=Math.floor(o.p*s.length);el.textContent=s.slice(0,n)+[...s.slice(n)].map(c=>c==' '?' ':ch[Math.random()*ch.length|0]).join('')}})}
addEventListener('click',e=>{if(gl.hov>=0&&!e.target.closest('a,button,textarea,select,input,.panel,.hcard')){const t=gl.hovT;lenis.scrollTo('#translate',{duration:1.6});setTimeout(()=>load(t),1500)}});
const HD=["नमस्ते → hello","こんにちは → hello","¿Qué tal? → how are you?","Ça va ? → how's it going?","Kumusta → how are you?","Sawubona → I see you","Привет → hi"];let hdi=0;
setInterval(()=>gsap.to('#hud b',{opacity:0,y:-8,duration:.25,onComplete(){$('#hud b').textContent=HD[++hdi%HD.length];gsap.fromTo('#hud b',{opacity:0,y:8},{opacity:1,y:0,duration:.35})}}),2600);
gsap.fromTo('.mega',{yPercent:45,opacity:.2},{yPercent:0,opacity:1,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
gsap.fromTo('.marq',{clipPath:'inset(0 50% 0 50%)'},{clipPath:'inset(0 0% 0 0%)',ease:'none',scrollTrigger:{trigger:'.marq',start:'top 98%',end:'top 55%',scrub:true}});
gsap.from('.hh',{x:-80,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.hgal',start:'top 60%'}});

gsap.fromTo(':root',{'--dim':1},{'--dim':.28,ease:'none',immediateRender:false,scrollTrigger:{trigger:'.marq',start:'top bottom',end:'top 35%',scrub:true}});

function navHide(e){const h=e.direction==1&&e.scroll>260;if(h!==nh){nh=h;gsap.to('nav',{yPercent:h?-120:0,duration:.5,ease:'power3.out',overwrite:'auto'})}
 if(window.sndO)sndO.forEach((o,i)=>o.detune.value=Math.min(Math.abs(e.velocity),40)*(i%2?9:-6));
 const c=Math.min(Math.abs(e.velocity)/30,1);if(Math.abs(c-(navHide.c||0))>.04){navHide.c=c;document.documentElement.style.setProperty('--ca',c.toFixed(2))}}
