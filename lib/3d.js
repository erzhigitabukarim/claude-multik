// 3D көмекшілер: тері-жүн, тігіссіз дене, тірі көз, тоқыма бөрік, шөп, көлеңке. Видеокартасыз да (телефон, облако) жұмыс істейді.
// Толық мысал: мысал/3d-бота.html
import * as T from 'three';import {W,H,clamp,lerp,ease} from './mult.js';
export {T};export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),col=h=>new T.Color(h),mixc=(a,b,k)=>a.clone().lerp(b,clamp(k));
const f3=x=>(+x||0).toFixed(4);
/* --- қозғалыс: key = кілт кадрлар [[уақыт,мән],…], pulse = бір сәттік, spring = серпіліп тоқтау --- */
export const mkRnd=(seed=11)=>(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)};
export const key=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
export const pulse=(t,c,w)=>Math.max(0,1-Math.abs(t-c)/w),spring=(t,t0,f=16,d=5)=>t<t0?0:Math.sin((t-t0)*f)*Math.exp(-(t-t0)*d);
/* --- сахна: рендерер, күн, жиек жарық. Сапасы: render.mjs --q 0.6 (сурет үлгісі), --q 1 (облако), 1.5 (әдепкі) --- */
export function stage({fov=33,fog=[0xf0a690,11,46],sky=0xd9c4ff,ground=0xb98a6a,hemi=1.75,sun=0xffc48a,sunPos=[5,5.2,4.2],sunI=2.6,rim=0xff7a45,rimPos=[3.5,3,-5],rimI=2.4,fill=0xb9a6ff,fillI=.55,area=4.2}={}){
 const q=+new URLSearchParams(location.search).get('q')||1.5,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(q);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(R.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(fov,W/H,.1,120);if(fog)scene.fog=new T.Fog(...fog);scene.add(new T.HemisphereLight(sky,ground,hemi));
 const s=new T.DirectionalLight(sun,sunI);s.position.set(...sunPos);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-area,right:area,top:area,bottom:-area*.75,near:1,far:18});s.shadow.bias=-.0006;s.shadow.normalBias=.03;s.shadow.radius=5;scene.add(s);
 const r=new T.DirectionalLight(rim,rimI);r.position.set(...rimPos);scene.add(r);const f=new T.DirectionalLight(fill,fillI);f.position.set(-5,3,5);scene.add(f);
 return{R,scene,cam,sun:s,rim:r,fill:f}}
/* --- ұсақ көмекшілер --- */
export function tex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export const dot=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
export const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
export const mesh=(g,m,p,x=0,y=0,z=0,s=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=s;o.receiveShadow=true;p.add(o);return o};
export const SG=new T.SphereGeometry(1,40,28),ball=(p,m,r,x,y,z,s=true)=>{const o=mesh(SG,m,p,x,y,z,s);o.scale.set(...(r.length?r:[r,r,r]));return o};
export const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
// заттың астындағы жұмсақ көлеңке: онсыз зат ауада ілініп тұрғандай көрінеді
export const ao=(p,x,y,z,s,o=.55)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:dot,color:0x1a0508,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(s,s*.8,1);p.add(m);return m};
/* --- тігіссіз дене: пішіндерді жұмсақ біріктіреді. ell = эллипсоид, cap = таяқша, U(a,b,k) = қосу, S(a,b,k) = ою.
   sdf(p=>қашықтық, [төменгі бұрыш], [жоғарғы бұрыш], қадам) -> fur() не solid() береді --- */
export const ell=(p,cx,cy,cz,rx,ry,rz)=>{const x=p[0]-cx,y=p[1]-cy,z=p[2]-cz,a=Math.hypot(x/rx,y/ry,z/rz),b=Math.hypot(x/rx/rx,y/ry/ry,z/rz/rz);return b<1e-6?-Math.min(rx,ry,rz):a*(a-1)/b};
export const cap=(p,a,b,ra,rb)=>{const d=[0,1,2].map(i=>b[i]-a[i]),q=[0,1,2].map(i=>p[i]-a[i]);const h=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return Math.hypot(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lerp(ra,rb,h)};
export const U=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},S=(a,b,k)=>-U(-a,b,k);
export function sdf(f,lo,hi,st){const [a,b,c]=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/st)+1),g=new Float32Array(a*b*c),id=(i,j,k)=>i+a*(j+b*k),P=[],N=[],I=[],vi=new Int32Array(a*b*c).fill(-1);
 for(let k=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)g[id(i,j,k)]=f([lo[0]+i*st,lo[1]+j*st,lo[2]+k*st]);
 for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){const v=[];let m=0;for(let d=0;d<8;d++){v[d]=g[id(i+(d&1),j+(d>>1&1),k+(d>>2))];if(v[d]<0)m++}if(!m||m==8)continue;let s=[0,0,0],n=0;
  for(let d=0;d<8;d++)for(let e=0;e<3;e++)if(!(d>>e&1)){const p=v[d],q=v[d|1<<e];if(p<0!==q<0){const o=[d&1,d>>1&1,d>>2];o[e]+=p/(p-q);s=s.map((x,i)=>x+o[i]);n++}}
  vi[id(i,j,k)]=P.length/3;const w=[lo[0]+(i+s[0]/n)*st,lo[1]+(j+s[1]/n)*st,lo[2]+(k+s[2]/n)*st],e=.004;P.push(...w);const G=V(...[0,1,2].map(q=>{const x=[...w],y=[...w];x[q]+=e;y[q]-=e;return f(x)-f(y)})).normalize();N.push(G.x,G.y,G.z)}
 const Q=(p,q,r,s,o)=>o?I.push(p,q,r,p,r,s):I.push(p,r,q,p,s,r);
 for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const o=g[id(i,j,k)]<0;
  if(o!==g[id(i+1,j,k)]<0)Q(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],o);
  if(o!==g[id(i,j+1,k)]<0)Q(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],o);
  if(o!==g[id(i,j,k+1)]<0)Q(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],o)}
 return{P,N,I}}
export function solid(parent,{P,N,I},m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return mesh(g,m,parent)}
/* --- жұмсақ жүн. paint([x,y,z]) -> [түс, ұзындық]; ұзындық 0 = жүнсіз жер (ауыз іші, мұрын). Әр кадрда соңында updateFur() шақыр.
   cheek:[x,y,z] = ұрт орны, үрлеу: r.u.uCheek.value.set(сол,оң) --- */
export const furs=[];
export function fur(parent,{P,N,I},paint,{n=14,dens=80,down=.45,comb=V(),cheek=null,rimWarm=[1.5,.75,.4],rimCool=[.35,.3,.55]}={}){ // paint(p)->[Color,length]
 const g=new T.InstancedBufferGeometry(),C=[],L=[];for(let i=0;i<P.length;i+=3){const[c,l]=paint([P[i],P[i+1],P[i+2]]);C.push(c.r,c.g,c.b);L.push(l)}
 const F=(a,k)=>new T.Float32BufferAttribute(a,k);g.setAttribute('position',F(P,3));g.setAttribute('normal',F(N,3));g.setAttribute('color',F(C,3));g.setAttribute('aLen',F(L,1));g.setAttribute('aRest',F([...P],3));g.setIndex(I);g.instanceCount=n;
 const u={uDown:{value:V(0,-1,0)},uCheek:{value:new T.Vector2()}},m=new T.MeshLambertMaterial({vertexColors:true,alphaToCoverage:true});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='attribute float aLen;attribute vec3 aRest;varying vec3 vR;varying float vH,vL;uniform vec3 uDown;uniform vec2 uCheek;\n'+s.vertexShader.replace('#include <begin_vertex>',`float h=float(gl_InstanceID)/${(n-1).toFixed(1)};vH=h;vR=aRest;vL=aLen;
   vec3 transformed=position;${cheek?`vec3 cd=aRest-vec3(${f3(cheek?.[0])}*sign(aRest.x),${f3(cheek?.[1])},${f3(cheek?.[2])});transformed+=normal*exp(-dot(cd,cd)*28.)*.13*smoothstep(${f3(cheek?.[1]-.2)},${f3(cheek?.[1]-.06)},aRest.y)*(aRest.x<0.?uCheek.x:uCheek.y);`:''}
   transformed+=(normal*h+(uDown*${down}+vec3(${comb.x.toFixed(2)},${comb.y.toFixed(2)},${comb.z.toFixed(2)}))*h*h)*aLen;`);
  s.fragmentShader='varying vec3 vR;varying float vH,vL;vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=vR*${dens.toFixed(1)},c=floor(q),r=h33(c);float d=length(fract(q)-.5-(r-.5)*.5),e=.66*(1.-vH/(.45+.55*r.x));float fa=vH<.01?1.:smoothstep(0.,.16,e-d);if(vL<.004&&vH>.01)discard;if(fa<.04)discard;diffuseColor.a=fa;
   vec3 lo=h33(floor(vR*7.));diffuseColor.rgb*=mix(vL<.004?1.:.62,1.12,vH)*(.88+.22*r.y);`)
   .replace('#include <opaque_fragment>',`float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);outgoingLight+=diffuseColor.rgb*rm*(vec3(${rimWarm.map(f3)})*smoothstep(-.1,.8,normal.x)+vec3(${rimCool.map(f3)})*smoothstep(.1,-.8,normal.x))*(.3+.7*vH);\n#include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>n+'|'+dens+'|'+down+comb.toArray()+cheek+rimWarm+rimCool;
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;parent.add(o);
 const sg=new T.BufferGeometry();sg.setAttribute('position',g.attributes.position);sg.setAttribute('normal',g.attributes.normal);sg.setIndex(I);const sh=new T.Mesh(sg,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sh.castShadow=true;sh.frustumCulled=false;parent.add(sh);
 const r={o,g,u};furs.push(r);return r}
const _q=new T.Quaternion(),_w=V();
export function updateFur(){for(const f of furs){f.o.getWorldQuaternion(_q);f.u.uDown.value.copy(_w.set(0,-1,0).applyQuaternion(_q.invert()))}}
/* --- иілетін түтік: мойын, құйрық, тұмсық. bend(q0,q1,q2,q3,r0,r1) әр кадрда --- */
export function tube(scene,paint,{NR=22,NS=26,...o}={}){const P=[],N=[],I=[];for(let i=0;i<=NR;i++)for(let j=0;j<=NS;j++){const a=j/NS*6.2832;P.push(Math.sin(a)*.24,i/NR*1.1,Math.cos(a)*.24);N.push(Math.sin(a),0,Math.cos(a));if(i<NR&&j<NS){const q=i*(NS+1)+j;I.push(q,q+1,q+NS+1,q+1,q+NS+2,q+NS+1)}}
 const f=fur(scene,{P,N,I},paint,o),pt=V(),tg=V(),sx=V(),sz=V();f.bend=(q0,q1,q2,q3,r0,r1)=>{const p=f.g.attributes.position,n=f.g.attributes.normal,c=new T.CubicBezierCurve3(q0,q1,q2,q3);
 for(let i=0;i<=NR;i++){const u=i/NR;c.getPoint(u,pt);c.getTangent(u,tg);sx.set(1,0,0).addScaledVector(tg,-tg.x).normalize();sz.crossVectors(sx,tg);const r=lerp(r0,r1,ease(u*1.3));for(let j=0;j<=NS;j++){const a=j/NS*6.2832,k=i*(NS+1)+j,s=Math.sin(a),o=Math.cos(a),nx=sx.x*s+sz.x*o,ny=sx.y*s+sz.y*o,nz=sx.z*s+sz.z*o;p.setXYZ(k,pt.x+nx*r,pt.y+ny*r,pt.z+nz*r);n.setXYZ(k,nx,ny,nz)}}p.needsUpdate=n.needsUpdate=true};return f}
/* --- тірі көз: нұрлы қабық, екі қабақ, кірпік, жылт, қас.
   makeEyes(head,{x,y,z,r,colors,lid}); әр кадрда lookEyes(eyes,қайда қарайды,{lid:0..1 жұму,wow:0..1 таңдану,sad:0..1 мұң,angry:0..1}) --- */
export function makeEyes(head,{x=.205,y=.1,z=.31,r=.158,colors=['#3a1608','#8a4312','#c9771f','#4a1d0a'],spark='255,190,90',lid=0xe0a869,lash=0x2e140c,brow=0x8a4f28,browY=.23*r/.158,browZ=.12*r/.158}={}){const rnd=mkRnd(7),K=r/.158;
 const iris=tex(1024,512,g=>{g.fillStyle='#fffaf2';g.fillRect(0,0,1024,512);const x=256,y=256,r=g.createRadialGradient(x,y,20,x,y,148);[0,.55,.85,.95].forEach((s,i)=>r.addColorStop(s,colors[i]));r.addColorStop(1,'rgba(40,20,10,0)');g.fillStyle=r;g.beginPath();g.arc(x,y,148,0,7);g.fill();for(let i=0;i<70;i++){const a=i/70*6.283;g.strokeStyle=`rgba(${spark},${.1+.25*rnd()})`;g.lineWidth=3;g.beginPath();g.moveTo(x+Math.cos(a)*84,y+Math.sin(a)*84);g.lineTo(x+Math.cos(a)*130,y+Math.sin(a)*130);g.stroke()}g.fillStyle='#120604';g.beginPath();g.arc(x,y,82,0,7);g.fill()});
 const eyeM=new T.MeshStandardMaterial({map:iris,roughness:.12}),lidM=mat(lid,{roughness:.95,side:2}),lashM=mat(lash),shine=new T.MeshBasicMaterial({color:0xffffff}),lidG=new T.SphereGeometry(r*1.07,32,16,0,Math.PI*2,0,Math.PI/2),lashG=new T.ConeGeometry(.009*K,.082*K,6);lashG.translate(0,.041*K,0);
 return[-1,1].map(s=>{const g=group(head,s*x,y,z);g.rotation.y=s*.16;const e=mesh(SG,eyeM,g,0,0,0,false);e.scale.setScalar(r);const up=group(g),lo=group(g);mesh(lidG,lidM,up,0,0,0,false);mesh(lidG,lidM,lo,0,0,0,false).rotation.x=Math.PI;
 for(let i=-3;i<=3;i++){const b=group(up);b.rotation.y=i*.27;const c=mesh(lashG,lashM,b,0,.004,r*1.05,false);c.rotation.x=1.05;c.scale.setScalar(1-.09*Math.abs(i));c.scale.y*=.85+.12*(i*s>0?i*s:0)}
 const h1=ball(g,shine,[.036*K,.04*K,.006],.045*K,.058*K,.14*K,false),h2=ball(g,shine,[.014*K,.014*K,.005],-.045*K,-.05*K,.145*K,false),b=ball(head,mat(brow,{roughness:1}),[.085*K,.022*K,.025*K],s*(x+.005),y+browY,z+browZ,false);return{s,g,e,up,lo,h1,h2,brow:b,by:y+browY-.015*K,bz:z+browZ,K}})}
export function lookEyes(eyes,target,{lid=0,wow=0,sad=0,angry=0}={}){for(const e of eyes){e.g.updateMatrixWorld(true);const l=e.g.worldToLocal(target.clone()),yaw=clamp(Math.atan2(l.x,l.z),-.42,.42),pit=clamp(Math.atan2(-l.y,Math.hypot(l.x,l.z)),-.35,.38);e.e.rotation.set(pit,yaw,0,'YXZ');
 e.up.rotation.x=lerp(-.58-wow*.3+Math.max(0,pit)*.18,.42,lid);e.up.rotation.z=-e.s*(sad*.3-.06-angry*.25);e.lo.rotation.x=lerp(.86+wow*.12,.4,lid);e.h1.visible=e.h2.visible=lid<.5;
 e.brow.position.y=e.by+(wow*.05-lid*.02-angry*.03)*e.K;e.brow.position.z=e.bz-wow*.02*e.K;e.brow.rotation.z=e.s*(-.12-sad*.45+angry*.45)}}
export const blink=(t,times,w=.09)=>Math.max(0,...times.map(a=>pulse(t,a,w)));
/* --- тоқыма бөрік: әр ілмек салынған. base/light = түстер, pattern(бағана,қатар) -> true болса ашық ілмек --- */
export function knitHat(head,{y=.385,z=-.07,tilt=-.24,scale=1,base='#d3202c',dark='#a5131f',deep='#6e0a14',hi='#ea3340',light='#ffe9c9',lightDark='#dcb98f',pom=0xfff0d8,pattern=(c,r)=>{const d=Math.abs(c%8-4);return r==4||r==12||(r>4&&r<12&&(d+Math.abs(r-8)==3||d+Math.abs(r-8)==0))}}={}){
const hat=group(head,0,y,z);hat.rotation.x=tilt;hat.scale.setScalar(scale);
{const CO=56,RO=20,cw=2048/CO,rh=1024/RO,pat=(c,r)=>pattern(c,r)?light:base;
const knit=b=>(g,w,h)=>{g.fillStyle=b?'#000':deep;g.fillRect(0,0,w,h);for(let r=-1;r<=RO;r++)for(let c=0;c<CO;c++)for(const s of[-1,1]){g.save();g.translate((c+.5)*cw+s*cw*.24,h-(r+.5)*rh);g.rotate(s*.42);const q=g.createRadialGradient(0,0,1,0,0,rh*.72);if(b){q.addColorStop(0,'#fff');q.addColorStop(1,'#444')}else{q.addColorStop(0,pat(c,r));q.addColorStop(1,pat(c,r)==base?dark:lightDark)}g.fillStyle=q;g.beginPath();g.ellipse(0,0,cw*.25,rh*.68,0,0,7);g.fill();g.restore()}};
const pts=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI/2;pts.push(new T.Vector2(Math.max(.001,.455*Math.cos(a)**.8),.52*Math.sin(a)))}
mesh(new T.LatheGeometry(pts,72),mat(0xffffff,{map:tex(2048,1024,knit(0)),bumpMap:tex(2048,1024,knit(1),false),bumpScale:5,roughness:.95}),hat);
const rib=b=>(g,w,h)=>{g.fillStyle=b?'#222':deep;g.fillRect(0,0,w,h);for(let c=0;c<48;c++){const x=(c+.5)*w/48,q=g.createLinearGradient(x-18,0,x+18,0);const m=b?['#222','#fff']:[dark,hi];q.addColorStop(0,m[0]);q.addColorStop(.5,m[1]);q.addColorStop(1,m[0]);g.fillStyle=q;g.fillRect(x-18,0,36,h)}};
const bp=[[.44,-.07],[.485,-.09],[.525,-.05],[.535,.02],[.52,.09],[.48,.12],[.44,.1]].map(p=>new T.Vector2(...p));
mesh(new T.LatheGeometry(bp,96),mat(0xffffff,{map:tex(2048,64,rib(0)),bumpMap:tex(2048,64,rib(1),false),bumpScale:6,roughness:.95,side:2}),hat)}
{const l=new T.Mesh(new T.CircleGeometry(.5,48),new T.MeshBasicMaterial({color:deep,side:2}));l.rotation.x=-Math.PI/2;l.position.y=-.05;hat.add(l)}
const p=group(hat,0,.55,0);{const g=new T.SphereGeometry(.12,28,20);fur(p,{P:[...g.attributes.position.array],N:[...g.attributes.normal.array],I:[...g.index.array]},()=>[col(pom),.075],{n:20,dens:64,down:.3})}
return{hat,pom:p}}
/* --- желмен тербелетін шөп: wind.value=t әр кадрда --- */
export const wind={value:0};
export function grass(scene,n,geo,m,place){const o=new T.InstancedMesh(geo,m,n),d=new T.Object3D(),c=col();m.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float ph=instanceMatrix[3].x*1.3+instanceMatrix[3].z*.7;transformed.x+=position.y*position.y*(sin(uT*1.9+ph)*.16+.18);')};for(let i=0;i<n;i++){place(d,c,i);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,c)}o.receiveShadow=true;o.frustumCulled=false;scene.add(o)}
/* --- қазақ оюы (қошқар мүйіз) canvas-қа --- */
export function orn(g,x,y,s,c){g.strokeStyle=c;g.lineWidth=s*.16;g.lineCap='round';for(const k of[-1,1]){g.beginPath();g.moveTo(x,y+s*.5);g.lineTo(x,y);g.bezierCurveTo(x,y-s*.7,x+k*s*.75,y-s*.6,x+k*s*.62,y-s*.05);g.bezierCurveTo(x+k*s*.55,y+s*.25,x+k*s*.2,y+s*.12,x+k*s*.33,y-s*.1);g.stroke()}} // ram-horn ornament
