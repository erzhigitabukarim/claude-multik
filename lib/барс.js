// Жүнді 3D барс: жүн, жарық, көлеңке, фокус, бәрі кодпен. Видеокарта керек (ноутбук).
import * as T from 'three';
const W=1080,H=1920,NS=+(new URLSearchParams(location.search).get('sapa')||24),FPS=30,DUR=6.8;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let seed=7;const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hsh=(x,y,z)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,2147483647-91);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z);const h=(a,b,c)=>hsh(X+a,Y+b,Z+c);
 return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)};
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+1.3;a*=.5}return s};
// keyframes: [t,v,...] с плавным ходом
const K=(t,k)=>{if(t<=k[0])return k[1];for(let i=2;i<k.length;i+=2)if(t<k[i]){const u=(t-k[i-2])/(k[i]-k[i-2]);return mix(k[i-1],k[i+1],u*u*(3-2*u))}return k[k.length-1]};
/* ---------- SDF -> сетка ---------- */
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{x-=cx;y-=cy;z-=cz;const a=Math.hypot(x/rx,y/ry,z/rz),b=Math.hypot(x/rx/rx,y/ry/ry,z/rz/rz);return b<1e-6?-Math.min(rx,ry,rz):a*(a-1)/b};
const cap=(x,y,z,a,b,ra,rb)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const h=cl(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz));return Math.hypot(x-a[0]-dx*h,y-a[1]-dy*h,z-a[2]-dz*h)-mix(ra,rb,h)};
const su=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},sd=(a,b,k)=>-su(-a,b,k);
const grad=(f,p,e=.004)=>V(f(p.x+e,p.y,p.z)-f(p.x-e,p.y,p.z),f(p.x,p.y+e,p.z)-f(p.x,p.y-e,p.z),f(p.x,p.y,p.z+e)-f(p.x,p.y,p.z-e)).normalize();
function meshSDF(f,lo,hi,step){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/step)+1),[a,b,c]=n,g=new Float32Array(a*b*c),id=(i,j,k)=>i+a*(j+b*k);
 for(let k=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)g[id(i,j,k)]=f(lo[0]+i*step,lo[1]+j*step,lo[2]+k*step);
 const vi=new Int32Array(a*b*c).fill(-1),P=[],I=[];
 for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){let m=0,x=0,y=0,z=0,q=0;const v=[];for(let d=0;d<8;d++){const e=g[id(i+(d&1),j+(d>>1&1),k+(d>>2))];v.push(e);if(e<0)m++}if(!m||m==8)continue;
  for(let d=0;d<8;d++)for(const s of[1,2,4])if(!(d&s)){const p=v[d],r=v[d|s];if(p<0!==r<0){const h=p/(p-r);x+=(d&1)+(s==1?h:0);y+=(d>>1&1)+(s==2?h:0);z+=(d>>2)+(s==4?h:0);q++}}
  vi[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/q)*step,lo[1]+(j+y/q)*step,lo[2]+(k+z/q)*step)}
 const quad=(p,q,r,s,fl)=>{if(fl)I.push(p,q,r,p,r,s);else I.push(p,r,q,p,s,r)};
 for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const o=g[id(i,j,k)]<0;
  if(o!==g[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],o);
  if(o!==g[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],o);
  if(o!==g[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],o)}
 const N=[];for(let i=0;i<P.length;i+=3){const v=grad(f,V(P[i],P[i+1],P[i+2]));N.push(v.x,v.y,v.z)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setIndex(I);return G}
function sampler(G){const p=G.attributes.position.array,ix=G.index.array,A=[];let s=0;const a=V(),b=V(),c=V(),e=V();for(let i=0;i<ix.length;i+=3){a.fromArray(p,ix[i]*3);b.fromArray(p,ix[i+1]*3);c.fromArray(p,ix[i+2]*3);s+=e.copy(b).sub(a).cross(c.clone().sub(a)).length();A.push(s)}
 return()=>{const r=R()*s;let l=0,h=A.length-1;while(l<h){const m=l+h>>1;A[m]<r?l=m+1:h=m}l*=3;let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}a.fromArray(p,ix[l]*3);b.fromArray(p,ix[l+1]*3);c.fromArray(p,ix[l+2]*3);return a.clone().addScaledVector(b.clone().sub(a),u).addScaledVector(c.clone().sub(a),v)}}
/* ---------- материалы ---------- */
const U={time:{value:0},open:{value:0},force:{value:V()},wind:{value:1},puff:{value:1},hinv:{value:new T.Matrix4()},tail:{value:Array.from({length:17},()=>new T.Matrix4())}};
const RE=(wrap,trans,spec)=>`
#include <lights_lambert_pars_fragment>
void RE_My(const in IncidentLight L,const in vec3 gp,const in vec3 N,const in vec3 E,const in vec3 cn,const in LambertMaterial m,inout ReflectedLight o){
 float d=dot(N,L.direction);float w=max(0.,(d+${wrap})/(1.+${wrap}));
 float back=pow(max(0.,dot(-L.direction,E)),4.)*${trans};
 vec3 T3=normalize(vTan);float th=dot(T3,normalize(L.direction+E));float sp=pow(sqrt(max(0.,1.-th*th)),40.)*${spec}*smoothstep(-.2,.4,d);
 o.directDiffuse+=L.color*(BRDF_Lambert(m.diffuseColor)*(w+back)+sp*vec3(.05));}
#undef RE_Direct
#define RE_Direct RE_My`;
const furHead=`attribute vec3 iPos,iNor,iDir,iClump,iCol;attribute vec4 iP;varying vec3 vTan,vCol2;varying float vT;uniform float time,open,wind,puff;uniform vec3 force;uniform mat4 hinv;
bool inM(vec3 p){vec3 q=((hinv*vec4(p,1.)).xyz-vec3(0.,-.45,.50))/vec3(.27,.23,.36);return dot(q,q)<1.;}
#ifdef TAIL
uniform mat4 tail[17];mat4 TM(float s){float f=clamp(s,0.,1.)*16.;int i=int(min(floor(f),15.));float u=f-float(i);return tail[i]*(1.-u)+tail[i+1]*u;}
#endif
vec3 jaw(vec3 p){
#ifdef HEAD
 p.y-=open*.17*smoothstep(-.27,-.42,p.y)*smoothstep(.25,.6,p.z)*smoothstep(.5,.2,abs(p.x));
#endif
return p;}
vec3 gN;vec3 gD;
vec3 strand(){float t=position.y,L=iP.x*puff;vec3 w=vec3(sin(time*2.1+iPos.x*3.+iPos.y*2.),sin(time*3.3+iPos.y*4.)*.4,cos(time*1.7+iPos.z*3.))*.16*wind;
 vec3 b=iClump+(force+w)*L;vec3 c=jaw(iPos)+iDir*L*t+b*t*t;gD=iDir*L+2.*t*b;gN=normalize(iNor+iDir*.5);
#ifdef HEAD
 vec2 q=(iPos.xy-vec2(0.,-.40))/vec2(.17*open+.001,.13*open+.001);if(open>.03&&dot(q,q)<1.&&iPos.z>.3)c=vec3(0.,0.,0.);
#endif
#ifdef BODY
 if(inM(iPos)||inM(iPos+iDir*L+b))c=vec3(0.,.6,0.);
#endif
#ifdef TAIL
 mat4 m=TM(iP.w);c=(m*vec4(c.xy,0.,1.)).xyz+mat3(m)*vec3(0.,0.,c.z);gD=mat3(m)*gD;gN=normalize(mat3(m)*gN);
#endif
 return c;}
`;
const sideV=`#include <project_vertex>
{vec3 d=mat3(modelViewMatrix)*gD;vec2 s=normalize(vec2(-d.y,d.x)+1e-5);mvPosition.xy+=s*position.x*iP.y*(1.-.85*position.y*position.y);gl_Position=projectionMatrix*mvPosition;}`;
function furMat(def,o={}){const patch=(sh,depth)=>{Object.assign(sh.uniforms,U);sh.vertexShader='#define '+def+'\n'+furHead+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=strand();').replace('#include <project_vertex>',sideV);
  if(!depth){sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','strand();vec3 objectNormal=gN;').replace('#include <fog_vertex>','#include <fog_vertex>\nvT=position.y;vCol2=iCol;vTan=mat3(modelViewMatrix)*gD;');
  sh.fragmentShader='varying vec3 vTan,vCol2;varying float vT;\n'+sh.fragmentShader.replace('#include <lights_lambert_pars_fragment>',RE((o.wrap??.35).toFixed(2),(o.trans??.9).toFixed(2),(o.spec??1.).toFixed(2))).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <color_fragment>','diffuseColor.rgb=vCol2*mix('+(o.root??.45).toFixed(2)+',1.08,vT);')}};
 const m=new T.MeshLambertMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>patch(s);m.customProgramCacheKey=()=>def+JSON.stringify(o);
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});d.onBeforeCompile=s=>patch(s,1);d.customProgramCacheKey=()=>def+'d';return[m,d]}
// S: {p,n,dir,len,w,col,s}
function fur(S,def,o={}){const seg=o.seg??4,G=new T.InstancedBufferGeometry(),P=[],I=[];for(let i=0;i<=seg;i++){P.push(-1,i/seg,0,1,i/seg,0);if(i<seg){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
 G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);const n=S.length;const cs=o.clump??.09,cells=new Map(),key=(a,b,c)=>a+','+b+','+c;
 if(cs)for(const s of S)if(R()<(o.clumpP??.035)){const k=key(...['x','y','z'].map(q=>Math.floor(s.p[q]/cs)));(cells.get(k)||cells.set(k,[]).get(k)).push(s)}
 const A={iPos:3,iNor:3,iDir:3,iClump:3,iCol:3,iP:4},B={};for(const k in A)B[k]=new Float32Array(n*A[k]);
 S.forEach((s,i)=>{s.p.toArray(B.iPos,i*3);s.n.toArray(B.iNor,i*3);s.dir.toArray(B.iDir,i*3);s.col.toArray(B.iCol,i*3);B.iP.set([s.len,s.w,R(),s.s??0],i*4);
  if(cs){const [a,b,c]=['x','y','z'].map(q=>Math.floor(s.p[q]/cs));let bd=cs*cs,be=null;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const q of cells.get(key(a+x,b+y,c+z))||[]){const d=q.p.distanceToSquared(s.p);if(d<bd){bd=d;be=q}}
   if(be){const tip=be.p.clone().addScaledVector(be.dir,be.len).sub(s.p.clone().addScaledVector(s.dir,s.len));tip.multiplyScalar((o.clumpK??.6)*(.6+.4*R())).toArray(B.iClump,i*3)}}});
 for(const k in A)G.setAttribute(k,new T.InstancedBufferAttribute(B[k],A[k]));G.instanceCount=n;const[m,d]=furMat(def,o);const M=new T.Mesh(G,m);M.customDepthMaterial=d;M.frustumCulled=false;M.castShadow=M.receiveShadow=true;return M}
function skin(G,col,def){const m=new T.MeshLambertMaterial({color:col});const p=(s)=>{Object.assign(s.uniforms,U);s.vertexShader='#define '+def+'\nattribute float aS;varying vec3 vO;\n'+furHead.replace(/attribute[^;]*;attribute vec4 iP;/,'').replace(/vec3 strand[\s\S]*$/,'')+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=jaw(position);vO=position;
#ifdef TAIL
 {mat4 m=TM(aS);transformed=(m*vec4(position.xy,0.,1.)).xyz;}
#endif`);
  s.fragmentShader='uniform float open;uniform mat4 hinv;varying vec3 vO;\n'+s.fragmentShader.replace('void main() {',`void main() {
  ${def=='HEAD'?'vec2 q=(vO.xy-vec2(0.,-.40))/vec2(.17*open+.001,.13*open+.001);if(open>.03&&dot(q,q)<1.&&vO.z>.3)discard;':def=='BODY'?'vec3 q=((hinv*vec4(vO,1.)).xyz-vec3(0.,-.45,.50))/vec3(.27,.23,.36);if(dot(q,q)<1.)discard;':''}`)};
 m.onBeforeCompile=p;m.customProgramCacheKey=()=>'skin'+def;const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=p;d.customProgramCacheKey=()=>'skind'+def;
 const M=new T.Mesh(G,m);M.customDepthMaterial=d;M.castShadow=M.receiveShadow=true;M.frustumCulled=false;return M}
const nGLSL=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.25+n3(p*4.3)*.125+n3(p*8.7)*.0625;}\n`;
function snowMat(k=1){const m=new T.MeshLambertMaterial({color:new T.Color(.86,.9,.97)});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW,vTan;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvW=position;vTan=vec3(0,1,0);');
 s.fragmentShader='varying vec3 vW,vTan;\n'+nGLSL+s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',RE('.30','.25','.0')).replace('#include <normal_fragment_maps>',`{vec3 p=vW*${(26*k).toFixed(1)};float e=.35;float a=fb(p);normal=normalize(normal-.42*mat3(viewMatrix)*vec3(fb(p+vec3(e,0,0))-a,0.,fb(p+vec3(0,0,e))-a)/e);}`)
 .replace('#include <opaque_fragment>',`{vec3 c=floor(vW*90.);float r=h3(c);vec3 rn=normalize(vec3(h3(c+3.),h3(c+7.),h3(c+11.))-.5);float g=pow(max(0.,dot(rn,normalize(vViewPosition))),30.)*step(.965,r);outgoingLight+=g*2.2*vec3(1.,.93,.85)*(reflectedLight.directDiffuse);}
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'snow'+k;return m}
/* ---------- сцена ---------- */
const rd=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setSize(W,H,false);rd.shadowMap.enabled=true;rd.shadowMap.type=T.BasicShadowMap;rd.toneMapping=T.NoToneMapping;rd.autoClear=true;rd.info.autoReset=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,W/H,.5,400);
const sunDir=V(-.62,.36,-.70).normalize(),keyDir=V(.62,.55,.75).normalize();
const skyGL=`vec3 sky(vec3 d){float y=d.y;vec3 c=mix(vec3(1.05,.50,.28),vec3(.86,.36,.42),smoothstep(-.02,.11,y));c=mix(c,vec3(.36,.29,.62),smoothstep(.06,.27,y));c=mix(c,vec3(.09,.15,.46),smoothstep(.2,.75,y));
 float s=max(0.,dot(d,normalize(vec3(-.62,.20,-.76))));c+=vec3(1.,.55,.22)*pow(s,7.)*.75+vec3(1.,.8,.5)*pow(s,90.)*1.6;return c;}`;
const skyM=new T.Mesh(new T.SphereGeometry(300,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:U.time},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform float time;'+nGLSL+skyGL+`void main(){vec3 e=normalize(d);vec3 c=sky(e);vec2 q=e.xz/(e.y+.22);float f=fb(vec3(q.x*1.6+time*.02,q.y*3.2,3.))+.5*fb(vec3(q*6.,9.))*.5;float m=smoothstep(.50,.78,f)*smoothstep(.02,.2,e.y);c=mix(c,vec3(1.25,.78,.72),m*.65);gl_FragColor=vec4(c,1.);}`}));sc.add(skyM);
// отражения (глаза, нос, снежинка)
{const es=new T.Scene();es.add(new T.Mesh(skyM.geometry,skyM.material));const box=(p,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.copy(p);m.lookAt(0,0,0);es.add(m)};box(V(5,7,9),6.5,6.5,new T.Color(14,12.5,11));box(V(-9,3,6),2,6,new T.Color(2.2,2.4,3.2));
 const f=new T.Mesh(new T.CircleGeometry(60,32),new T.MeshBasicMaterial({color:new T.Color(.5,.5,.68)}));f.rotation.x=-Math.PI/2;f.position.y=-3;es.add(f);sc.environment=new T.PMREMGenerator(rd).fromScene(es,.0,.1,500).texture;sc.environmentIntensity=.9}
const mkL=(size,res)=>{const l=new T.DirectionalLight(0xffffff,1);l.castShadow=true;l.shadow.mapSize.set(res,res);const c=l.shadow.camera;c.left=c.bottom=-size;c.right=c.top=size;c.near=1;c.far=60;l.shadow.bias=-.0012;l.shadow.normalBias=.02;sc.add(l,l.target);l.target.position.set(0,1.6,0);return l};
const Lsun=mkL(7,3072),Lkey=mkL(4.2,2048),Lsky=mkL(4.2,2048);sc.add(new T.HemisphereLight(new T.Color(.55,.56,.8),new T.Color(.80,.74,.84),.62));
// рельеф
const steps=[];for(let i=0;i<16;i++){const u=i/16;steps.push([-.35-2.9*u-1.0*u*u+(i%2?.13:-.13),-1.0-6.2*u])}
const hgt=(x,z)=>{const r=Math.hypot(x,z);let h=-.11*Math.max(0,r-1.2)**1.35*(z>0?1:.45)+(fbm(x*.45+5,0,z*.45,4)-.47)*1.1*ss(.7,4,r)+(fbm(x*2.2,3,z*2.2,3)-.44)*.13;
 for(const[a,b]of steps){const d=Math.hypot(x-a,z-b);if(d<.4)h+=-.17*Math.exp(-((d/.13)**4))+.045*Math.exp(-(((d-.19)/.07)**2))}h+=.07*Math.exp(-(((r-1.0)/.25)**2))-.05*ss(1,.5,r);return h};
{const n=520,G=new T.PlaneGeometry(2,2,n,n);G.rotateX(-Math.PI/2);const p=G.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const w=q=>Math.sign(q)*(Math.abs(q)*4.5+Math.abs(q)**4*40);x=w(x);z=w(z)-1;p.setXYZ(i,x,hgt(x,z),z)}G.computeVertexNormals();const M=new T.Mesh(G,snowMat());M.receiveShadow=M.castShadow=true;sc.add(M)}
// горы
const haze=new T.Color(.98,.60,.52);
for(const[z,hh,sd,hz,yb]of[[-150,62,3,.26,-20],[-95,33,11,.16,-16],[-60,13,23,.10,-11]]){const n=260,G=new T.PlaneGeometry(240,46,n,60);G.rotateX(-Math.PI/2);const p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getZ(i);let r=0,a=.55,f=.035;for(let o=0;o<6;o++){r+=a*(1-Math.abs(noise(x*f+sd,o*7.3,y*f*1.2+sd)*2-1));a*=.5;f*=2.07}let pk=0;for(let q=-4;q<5;q++){const px=q*(sd==3?42:27)+(sd==3?9:sd*1.3)+hsh(q,sd,1)*12,pw=(sd==3?34:22)*(.8+.5*hsh(q,sd,5));pk=Math.max(pk,(.55+.45*hsh(q,sd,9))*Math.max(0,1-Math.hypot((x-px)/pw,y/26)))}r=pk*.95+(r-.5)*.85*(.2+pk);const e=Math.max(0,1-Math.abs(y)/23);p.setY(i,yb+Math.max(0,r)*hh*e**.3)}
 G.computeVertexNormals();const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW,vG;\n'+s.vertexShader.replace('#include <fog_vertex>','vW=position;vG=normal;');s.fragmentShader='varying vec3 vW,vG;\n'+nGLSL+s.fragmentShader.replace('#include <color_fragment>',`float sn=smoothstep(.22,.40,normalize(vG).y+.5*(fb(vW*vec3(.5,.25,.5))-.45));diffuseColor.rgb=mix(vec3(.17,.16,.24),vec3(.86,.88,.97),sn);`).replace('#include <opaque_fragment>',`outgoingLight=mix(outgoingLight,vec3(${haze.r},${haze.g},${haze.b}),clamp(${hz.toFixed(2)}+.55*smoothstep(${(yb+hh*.62).toFixed(1)},${yb.toFixed(1)},vW.y),0.,.95));\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'mt'+z;const M=new T.Mesh(G,m);M.position.z=z;sc.add(M)}
// ели
const green=(b)=>new T.Color(.035,.10,.075).lerp(new T.Color(.10,.19,.12),b);
function treeGeo(){const S=[];for(let i=0;i<15000;i++){const u=R()<.10?R()*.13:Math.pow(R(),.75),lay=Math.floor(u*9),f=u*9-lay,a=R()*6.283;const h=1-(lay+f)/9.2;const bough=.78+.22*Math.cos(a*(7+lay%3)+lay*2);const tp=u<.11;const r=tp?.17*u/.11*Math.sqrt(R()):(1.15*(1-h)+.05)*(.35+.65*f)*bough;const y=h*3.6+.35-.16*f*f+(tp?.75*(1-u/.11)**1.3:0);const p=V(Math.cos(a)*r,y,Math.sin(a)*r),n=V(Math.cos(a)*.6,.75,Math.sin(a)*.6).normalize();const snow=noise(p.x*3+lay*5,p.y*3,p.z*3)*(tp?0:1)+f*.12+(tp?R():0)>(tp?.45:.57);
  S.push({p,n,dir:tp?V(Math.cos(a)*.35,1-.6*u/.11,Math.sin(a)*.35).normalize():V(Math.cos(a)+(R()-.5)*.8,-.25+R()*.5,Math.sin(a)+(R()-.5)*.8).normalize(),len:snow?.12:.2,w:snow?.05:.013,col:snow?new T.Color(.86,.89,.97):green(R())})}return S}
const tree0=fur(treeGeo(),'TREE',{clump:0,seg:2,spec:.3,trans:.4,root:.6});
for(const[x,z,s,r]of[[-3.3,-7.5,1.35,0],[3.6,-8.5,1.7,1],[-5.4,-12,1.9,2],[2.0,-14,1.5,3],[5.9,-13,2.1,4],[-1.9,-17,1.6,5],[-7.6,-18,2.2,1.4],[7,-19,2.1,2.2],[.6,-21,1.5,.4],[-4,-23,2,3.3],[4.2,-22,1.9,5.1]]){const g=new T.Group(),m=new T.Mesh(tree0.geometry,tree0.material);m.customDepthMaterial=tree0.customDepthMaterial;m.castShadow=Math.abs(z)<9;m.receiveShadow=true;m.frustumCulled=false;
 const tr=new T.Mesh(new T.ConeGeometry(.75,3.5,12),new T.MeshLambertMaterial({color:new T.Color(.02,.05,.04)}));tr.position.y=2.0;const st=new T.Mesh(new T.CylinderGeometry(.09,.13,1,10),new T.MeshLambertMaterial({color:0x2a1a14}));st.position.y=.1;g.add(m,tr,st);g.position.set(x,hgt(x,z)-.1,z);g.scale.setScalar(s);g.rotation.y=r;sc.add(g)}
/* ---------- барс ---------- */
const cub=new T.Group(),bodyG=new T.Group(),headG=new T.Group();sc.add(cub);cub.add(bodyG);cub.add(headG);
const cream=new T.Color(.90,.87,.84),grey=new T.Color(.60,.60,.64),white=new T.Color(.95,.93,.90),dark=new T.Color(.045,.04,.045);
const ros=(p,sc0,solid)=>{const x=p.x*sc0,y=p.y*sc0,z=p.z*sc0,X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let b=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const a=X+i,c=Y+j,e=Z+k,d=Math.hypot(a+.15+.7*hsh(a,c,e)-x,c+.15+.7*hsh(c,e,a+9)-y,e+.15+.7*hsh(e,a,c+5)-z);if(d<b){b=d;id=hsh(a+3,c,e)}}
 b+=(noise(x*3.1,y*3.1,z*3.1)-.5)*.22;const r=.30+.13*id;return solid?ss(r*.95,r*.75,b):ss(r+.06,r-.02,b)*ss(r-.22,r-.13,b)*(noise(x*2.3+9,y*2.3,z*2.3)>.3?1:.25)};
const EY=[-1,1].map(s=>V(.315*s,.03,.50)),ER=.235,NOSE=V(0,-.135,.865);
const fHead=(x,y,z)=>{const a=Math.abs(x);let d=ell(x,y,z,0,.06,0,.80,.70,.66);d=su(d,ell(a,y,z,.40,-.24,.20,.37,.31,.36),.22);d=su(d,cap(x,y,z,[0,.12,.56],[0,-.13,.70],.13,.13),.16);d=su(d,ell(a,y,z,.115,-.245,.68,.165,.13,.15),.07);d=su(d,ell(x,y,z,0,-.40,.55,.17,.12,.15),.09);return sd(d,ell(a,y,z,.315,.03,.60,.235,.225,.22),.08)};
const fBody=(x,y,z)=>{const a=Math.abs(x);let d=ell(x,y,z,0,.72,-.12,.60,.74,.55);d=su(d,ell(x,y,z,0,1.12,.10,.44,.45,.40),.25);d=su(d,ell(a,y,z,.46,.36,.10,.31,.36,.42),.12);
 let l=cap(a,y,z,[.25,1.0,.24],[.235,.20,.50],.20,.165);l=su(l,ell(a,y,z,.24,.125,.60,.205,.145,.235),.08);d=su(d,l,.07);let ft=ell(a,y,z,.60,.12,.47,.19,.135,.27);d=su(d,ft,.08);
 for(const[c,e]of[[.24,.80],[.62,.70]])for(const k of[-1,0,1])d=su(d,ell(a,y,z,c+k*.105,.10,e-Math.abs(k)*.045,.066,.085,.08),.025);return d};
const comb=(p,n,want,lay)=>{const c=want.clone().addScaledVector(n,-want.dot(n));c.normalize().multiplyScalar(lay);return n.clone().add(c).add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.28)).normalize()};
{ // голова
 const G=meshSDF(fHead,[-1,-.85,-.9],[1,.95,1.05],.035);headG.add(skin(G,new T.Color(.5,.45,.42),'HEAD'));const sm=sampler(G),S=[];
 while(S.length<105000){const p=sm();const n=grad(fHead,p);let de=9;for(const e of EY){const q=Math.hypot(p.x-e.x,(p.y-e.y)*1.03);if(p.z>.3)de=Math.min(de,q-ER)}if(de<.0)continue;if(p.distanceTo(NOSE)<.105)continue;
  const face=ss(.15,.6,p.z),mz=ss(.32,.12,Math.hypot(p.x,(p.y+.29)*1.15))*ss(.4,.6,p.z),ck=ss(.35,.62,Math.abs(p.x))*ss(.12,-.2,p.y);
  let len=mix(.13,.065,face);len=mix(len,.036,mz);len=mix(len,.24,ck);len*=mix(.32,1,ss(0,.13,de));if(p.y<-.35&&p.z>.4)len=Math.min(len,.06);len*=.7+.55*R();
  const w=V(p.x*1.2,p.y*.6-(p.y<0?.5:-.35),-.5);const c=cream.clone().lerp(grey,ss(.05,.55,p.y)*.55+ss(.1,-.5,p.z)*.35);
  c.lerp(white,Math.max(mz,ss(-.05,-.3,p.y)*.9,ss(.12,.02,de)*ss(-.05,.02,-Math.abs(p.y-.03)+.2)*.55));
  let sp=0;if(p.y>.16||(p.z<.25&&p.y>-.15))sp=ros(p,p.z>.2?6.2:4.6,p.z>.0);if(p.z>.2){sp*=ss(.03,.09,de)*ss(.10,.24,p.y)}
  const ax=Math.abs(p.x);if(p.z>.2&&p.y<-.02&&p.y>-.34&&ax>.45){sp=Math.max(sp,ss(.028,.012,Math.abs(p.y+.12+.32*(ax-.45)))*.85,ss(.026,.012,Math.abs(p.y+.24+.25*(ax-.45)))*.7)}
  if(de<.017)sp=Math.max(sp,.93);if(mz>.7&&noise(p.x*38,p.y*38,3)>.80)sp=.55;
  c.lerp(dark,sp*(.88+.12*R()));c.multiplyScalar(.88+.24*R());S.push({p,n,dir:comb(p,n,w,mz>.3?1.3:.95),len,w:mix(.0062,.0045,face),col:c})}
 headG.add(fur(S,'HEAD',{clump:.075}))}
{ // тело
 const G=meshSDF(fBody,[-1.05,-.12,-.85],[1.05,1.75,1.05],.04);bodyG.add(skin(G,new T.Color(.5,.45,.42),'BODY'));const sm=sampler(G),S=[];
 while(S.length<125000){const p=sm();if(p.y>1.5)continue;const n=grad(fBody,p),ax=Math.abs(p.x);const chest=ss(.36,.12,ax)*ss(.6,.95,p.y)*ss(.1,.4,p.z),leg=ss(.75,.4,p.y)*ss(.3,.45,p.z),paw=ss(.3,.12,p.y)*ss(.3,.5,p.z);
  let len=mix(.17,.30,chest);len=mix(len,.085,leg);len=mix(len,.05,paw);len*=.7+.55*R();const c=cream.clone().lerp(grey,ss(.2,-.4,p.z)*.6);c.lerp(white,Math.max(chest,paw*.8,ss(.35,.1,ax)*ss(.2,.4,p.z)*.6));
  let sp=ros(p,leg>.4?6.2:3.5,leg>.4)*(1-chest)*(1-paw*.85);if(ax<.2&&p.z>.3&&p.y>.35)sp*=.15;
  if(p.z>.72&&p.y<.17&&p.y>.02){const cx=ax<.44?.24:.62;for(const k of[-.052,.052])sp=Math.max(sp,ss(.013,.004,Math.abs(ax-cx-k))*.8)}
  c.lerp(dark,sp*(.88+.12*R()));c.multiplyScalar(.86+.26*R());S.push({p,n,dir:comb(p,n,V(p.x*.3,-1,.1),1.05),len,w:.0068,col:c})}
 bodyG.add(fur(S,'BODY',{clump:.10}))}
{ // хвост
 const G=new T.CylinderGeometry(1,1,1,20,40,true),p=G.attributes.position,aS=[],rad=s=>.15+.05*Math.sin(Math.PI*cl(s*1.05))-.10*ss(.93,1,s);for(let i=0;i<p.count;i++){const s=p.getY(i)+.5,x=p.getX(i),z=p.getZ(i);p.setXYZ(i,x*rad(s),z*rad(s),0);aS.push(s)}G.setAttribute('aS',new T.Float32BufferAttribute(aS,1));const sk=skin(G,new T.Color(.5,.45,.42),'TAIL');sk.material.side=T.DoubleSide;cub.add(sk);
 const S=[];for(let i=0;i<62000;i++){const s=R(),a=R()*6.283,r=rad(s),n=V(Math.cos(a),Math.sin(a),0);const c=cream.clone().lerp(grey,.35);let sp=ss(.12,.3,Math.sin(s*44+Math.sin(a*2)*.7+(noise(s*20,a*2,1)-.5)*2));if(s>.93)sp=1;c.lerp(dark,sp*.94);c.multiplyScalar(.86+.26*R());const e=ss(.9,1,s);
  S.push({p:n.clone().multiplyScalar(r*(s>.985?R():1)),n,dir:n.clone().add(V(0,0,.75+1.6*e)).add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.35)).normalize(),len:.17*(.7+.5*R()),w:.0068,col:c,s})}
 const f=fur(S,'TAIL',{clump:0});cub.add(f)}
const ears=[-1,1].map(s=>{const g=new T.Group();g.position.set(.50*s,.55,-.02);headG.add(g);const f=(x,y,z)=>sd(ell(x,y,z,0,.13,0,.235,.25,.11),ell(x,y,z,0,.13,.15,.165,.18,.13),.04),G=meshSDF(f,[-.32,-.2,-.2],[.32,.46,.24],.025);g.add(skin(G,new T.Color(.62,.36,.34),'EAR'));const sm=sampler(G),S=[];
 for(let i=0;i<17000;i++){const p=sm(),n=grad(f,p),inn=Math.hypot(p.x/.17,(p.y-.13)/.19)<1&&p.z>-.02;if(inn&&R()<.72)continue;const c=inn?white.clone():(n.z<-.1?dark.clone().lerp(grey,.12):cream.clone().lerp(white,.3));if(!inn&&p.y>.27&&n.z<.5)c.lerp(dark,.75);c.multiplyScalar(.86+.26*R());S.push({p,n,dir:inn?V((R()-.5)*.5-p.x*2,.5+R()*.3,.75).normalize():comb(p,n,V(p.x,1,0),.9),len:(inn?.13:.075)*(.7+.5*R()),w:.0052,col:c})}
 g.add(fur(S,'EAR',{clump:.06}));return g});
// глаза
const eyeM=new T.MeshPhysicalMaterial({roughness:.28,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.0});eyeM.onBeforeCompile=s=>{s.uniforms.pup=U.pup={value:.36};s.vertexShader='varying vec3 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=normalize(position);');
 s.fragmentShader='varying vec3 vE;uniform float pup;\n'+nGLSL+s.fragmentShader.replace('#include <color_fragment>',`float a=acos(clamp(vE.z,-1.,1.)),g=atan(vE.y,vE.x);float fi=n3(vec3(cos(g)*9.,sin(g)*9.,a*3.))*.6+n3(vec3(cos(g)*24.,sin(g)*24.,a*2.))*.4;
 float R0=.80,u=clamp((a-pup)/(R0-pup),0.,1.);vec3 ir=mix(vec3(.55,.80,.62),vec3(.07,.42,.62),smoothstep(.0,.8,u+.35*(fi-.5)));ir*=.55+.9*fi;ir*=mix(.55,1.75,smoothstep(.3,-.6,vE.y/ sin(R0)));ir*=1.-.85*smoothstep(.72,1.,u);
 vec3 co=mix(vec3(.004),ir,smoothstep(pup-.02,pup+.03,a));co=mix(co,vec3(.80,.78,.76),smoothstep(R0-.02,R0+.05,a));diffuseColor.rgb=co;`)};
const lidS=(up)=>{const S=[];for(let i=0;i<3800;i++){const y=R()*.98+.02,a=R()*6.283,r=Math.sqrt(1-y*y),n=V(Math.cos(a)*r,y*up,Math.sin(a)*r);const c=cream.clone().lerp(white,.35).multiplyScalar(.86+.26*R());if(y<.10)c.copy(dark);else c.lerp(grey,.25);S.push({p:n.clone().multiplyScalar(ER*1.07),n,dir:n.clone().add(V(0,up*1.1,0)).normalize(),len:.028,w:.0052,col:c})}return S};
const eyes=EY.map((p,i)=>{const g=new T.Group();g.position.copy(p);headG.add(g);const b=new T.Mesh(new T.SphereGeometry(ER,48,36),eyeM);b.receiveShadow=true;g.add(b);const lids=[1,-1].map(u=>{const l=new T.Group(),m=new T.Mesh(new T.SphereGeometry(ER*1.065,40,20,0,6.2832,u>0?0:Math.PI/2,Math.PI/2),new T.MeshLambertMaterial({color:new T.Color(.62,.57,.53),side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;const t=new T.Mesh(new T.TorusGeometry(ER*1.07,u>0?.014:.008,8,60),new T.MeshLambertMaterial({color:0x0c090a}));t.rotation.x=Math.PI/2;l.add(m,t,fur(lidS(u),'LID',{clump:0,seg:2}));g.add(l);return l});return{g,b,lids}});
// нос
const fN=(x,y,z)=>su(ell(Math.abs(x),y,z,.045,.02,0,.058,.042,.05),ell(x,y,z,0,-.03,.005,.035,.04,.042),.05);
const nose=new T.Mesh(meshSDF(fN,[-.2,-.16,-.13],[.2,.14,.13],.0075),new T.MeshPhysicalMaterial({color:new T.Color(.62,.20,.20),roughness:.38,clearcoat:.8,clearcoatRoughness:.18,envMapIntensity:.6}));nose.position.copy(NOSE);nose.castShadow=nose.receiveShadow=true;headG.add(nose);
// рот
const onFace=(x,y,o=.02)=>{let z=1.1;for(let i=0;i<40;i++){const d=fHead(x,y,z);if(d<.002)break;z-=d*.8}return V(x,y,z+o)};
const lineM=new T.MeshLambertMaterial({color:0x120a0b});const mouthL=new T.Mesh(new T.BufferGeometry(),lineM);headG.add(mouthL);
const cav=new T.Mesh(new T.SphereGeometry(1,32,24),new T.MeshLambertMaterial({color:new T.Color(.20,.025,.035),side:T.BackSide}));headG.add(cav);cav.castShadow=true;cav.material.shadowSide=T.DoubleSide;
const tongue=new T.Mesh(new T.SphereGeometry(1,32,24),new T.MeshPhysicalMaterial({color:new T.Color(.80,.24,.27),roughness:.4,clearcoat:.5,envMapIntensity:.35}));headG.add(tongue);
function setMouth(sm,op){const P=[],hide=op>.12;for(let i=-8;i<=8;i++){const u=i/8,a=Math.abs(u),x=u*(.17+.05*sm),y=-.305-.055*Math.sin(Math.PI*Math.min(1,a*1.25))+(.075*sm)*a*a*1.4;P.push(onFace(x,y,.038))}
 mouthL.geometry.dispose();const c=new T.CatmullRomCurve3(P),g1=new T.TubeGeometry(c,40,.0085,6);mouthL.geometry=g1;mouthL.visible=!hide;cav.visible=tongue.visible=op>.03;cav.position.set(0,-.40-.08*op,.56);cav.scale.set(.20*op+.02,.205*op+.02,.36);tongue.position.set(0,-.445-.155*op,.50);tongue.scale.set(.125*op+.001,.06*op+.001,.17)}
const phil=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([onFace(0,-.19,.04),onFace(0,-.25,.036),onFace(0,-.305,.038)]),12,.0075,6),lineM);headG.add(phil);
{const m=new T.MeshLambertMaterial({color:0xffffff});for(const s of[-1,1])for(let i=0;i<7;i++){const a=onFace(s*(.12+.02*(i%3)),-.20-.026*(i%4),0),l=.55+.2*R(),e=(.22-.10*(i%4))+(R()-.5)*.05;const c=new T.QuadraticBezierCurve3(a,a.clone().add(V(s*l*.5,e*l*.8+.03,.12)),a.clone().add(V(s*l,e*l-.09,-.02))),G=new T.TubeGeometry(c,18,.0042,5),p=G.attributes.position;for(let k=0;k<p.count;k++){const u=Math.floor(k/6)/18,q=c.getPoint(u),f=1-.85*u;p.setXYZ(k,q.x+(p.getX(k)-q.x)*f,q.y+(p.getY(k)-q.y)*f,q.z+(p.getZ(k)-q.z)*f)}const M=new T.Mesh(G,m);M.castShadow=true;headG.add(M)}}
/* ---------- снег: шапка, ветка, ком ---------- */
const lump=(ell0,am,fr,sd0)=>(x,y,z)=>ell(x,y,z,0,0,0,...ell0)-am*(fbm(x*fr+sd0,y*fr,z*fr,3)-.42);
const capM=new T.Mesh(meshSDF((x,y,z)=>su(lump([.44,.17,.36],.16,4,3)(x,y,z),ell(x,y,z,.06,.13,.02,.24,.15,.21),.12),[-.65,-.35,-.55],[.65,.45,.55],.022),snowMat(1));capM.castShadow=capM.receiveShadow=true;const capG=new T.Group();capG.add(capM);capG.position.set(.0,.79,.06);headG.add(capG);
const clumpM=new T.Mesh(meshSDF(lump([.46,.24,.36],.2,3.4,8),[-.7,-.45,-.55],[.7,.45,.55],.024),snowMat(1));clumpM.castShadow=clumpM.receiveShadow=true;sc.add(clumpM);
const branch=new T.Group();sc.add(branch);const BR=V(3.4,4.75,-.25);branch.position.copy(BR);
{const c=new T.CatmullRomCurve3([V(0,0,0),V(-1.3,.05,.05),V(-2.5,-.12,.12),V(-3.9,-.5,.22)]),m=new T.Mesh(new T.TubeGeometry(c,50,.05,8),new T.MeshLambertMaterial({color:0x3a241a}));m.castShadow=true;branch.add(m);const S=[];
 const tw=[];for(let i=0;i<24;i++){const u=.12+.88*i/24,p=c.getPoint(u),s=i%2?1:-1,l=.62*(1.1-u*.7);tw.push([p,p.clone().add(V(-l*.75,-.12-.1*R(),s*l*.75)),l])}for(let i=0;i<12;i++)tw.push([c.getPoint(i/12),c.getPoint((i+1)/12),.5]);
 for(const[a,b]of tw){const d=b.clone().sub(a).normalize();for(let i=0;i<620;i++){const u=R(),p=a.clone().lerp(b,u),an=R()*6.283,o=V(Math.cos(an),Math.sin(an),R()-.5);o.addScaledVector(d,-o.dot(d)).normalize();S.push({p,n:o.clone().add(V(0,.4,0)).normalize(),dir:o.multiplyScalar(.8).add(d).normalize(),len:.17*(.7+.5*R()),w:.0075,col:green(R())})}}
 branch.add(fur(S,'BR',{clump:0,seg:2,spec:.8,trans:.5,root:.6}));for(const[u,sx]of[[.18,.34],[.42,.40],[.95,.22]]){const p=c.getPoint(u),k=new T.Mesh(meshSDF(lump([sx,.11,.2],.12,5,u*9),[-.65,-.3,-.4],[.65,.3,.4],.03),snowMat(1));k.position.copy(p).add(V(0,.13,0));k.castShadow=k.receiveShadow=true;branch.add(k)}}
/* ---------- снежинка ---------- */
const flake=new T.Group();sc.add(flake);{const m=new T.MeshPhysicalMaterial({color:new T.Color(.72,.88,1),emissive:new T.Color(.30,.55,.95),emissiveIntensity:.55,roughness:.12,metalness:.1,clearcoat:1,envMapIntensity:1.3});
 const bar=(x,y,l,a,w)=>{const s=new T.Mesh(new T.CylinderGeometry(w*.75,w,l,6),m);s.position.set(x-Math.sin(a)*l/2,y+Math.cos(a)*l/2,0);s.rotation.z=a;s.scale.z=.6;s.castShadow=true;return s};
 for(let k=0;k<6;k++){const g=new T.Group();g.rotation.z=k*Math.PI/3;g.add(bar(0,0,.185,0,.0085));for(const[y,l]of[[.055,.045],[.095,.065],[.138,.042]])for(const s of[-1,1])g.add(bar(0,y,l,s*1.0,.0062));const d=new T.Mesh(new T.OctahedronGeometry(.017),m);d.position.y=.19;d.scale.y=1.5;g.add(d);flake.add(g)}
 const c=new T.Mesh(new T.CylinderGeometry(.034,.034,.014,6),m);c.rotation.x=Math.PI/2;flake.add(c)}
/* ---------- частицы ---------- */
function parts(n,mat,geo){const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=false;sc.add(m);return m}
const icoS=new T.IcosahedronGeometry(1,1),pm=new T.MeshLambertMaterial({color:new T.Color(.9,.93,1),emissive:new T.Color(.35,.33,.42)});
const fall=parts(420,pm,icoS),FA=Array.from({length:420},()=>({x:(R()-.5)*9,y:R()*7,z:-8+R()*14.5,v:.35+.35*R(),r:.010+.014*R(),p:R()*6.28}));
const T_SN=3.62,T_HIT=4.78,T_DROP=4.42;
const glM=new T.MeshPhysicalMaterial({color:new T.Color(.7,.88,1),emissive:new T.Color(.45,.7,1),emissiveIntensity:1.6,roughness:.1});const glit=parts(260,glM,new T.OctahedronGeometry(1)),GL=Array.from({length:260},()=>{const a=(R()-.5)*1.9,b=(R()-.42)*1.5,v=1.2+3.4*R()**1.5;return{d:V(Math.sin(a)*v,Math.sin(b)*v,Math.cos(a)*v*.75),r:.006+.012*R(),l:.7+1.1*R(),p:R()*9}});
const puffP=parts(900,pm.clone(),icoS),PF=Array.from({length:900},()=>{const a=R()*6.283,v=.7+2.0*R();return{o:V(Math.cos(a)*.35*R(),R()*.15,Math.sin(a)*.3*R()),d:V(Math.cos(a)*v,.5+2.1*R(),Math.sin(a)*v*.8+.3),r:.010+.036*R()**3,p:R()*9}});
const mistM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:0}},vertexShader:'varying vec2 u;varying float f;attribute float k;void main(){u=uv*2.-1.;vec4 m=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);f=instanceMatrix[1].y/s;m.xy+=position.xy*s;gl_Position=projectionMatrix*m;}',fragmentShader:nGLSL+'varying vec2 u;varying float f;uniform float a;void main(){float r=dot(u,u);float n=fb(vec3(u*2.+f*9.,f*31.));gl_FragColor=vec4(vec3(1.05,.92,.92),a*.17*exp(-r*3.2)*smoothstep(1.,.6,r)*(.4+1.3*n));}'});
const mist=parts(16,mistM,new T.PlaneGeometry(2,2)),MI=Array.from({length:16},()=>({a:(R()-.5)*.8,b:(R()-.6)*.6,v:.5+1.3*R(),r:.16+.22*R(),q:.2+.8*R()}));
/* ---------- игра ---------- */
const O=new T.Object3D(),q0=new T.Quaternion(),tmp=V(),tc=new T.CatmullRomCurve3(Array.from({length:7},()=>V()));let camP=V(),camT=V(),focus=9;
const nodP=V(0,1.44,.10);
const headRot=t=>{const p=K(t,[0,-.20,.7,-.16,1.7,.05,1.78,-.05,2.0,.05,2.65,.04,2.95,-.13,3.12,-.09,3.5,-.36,3.62,-.38,3.72,.17,3.82,.20,4.1,.03,4.4,-.05,4.62,-.16,4.78,-.14,4.86,.26,5.1,.05,5.45,-.05,5.8,.04,6.8,.02]);
 const y=K(t,[0,.30,.9,-.13,1.7,0,3.6,0,4.2,.03,4.6,.0,5.1,0,5.8,-.10,6.8,-.13]);const r=K(t,[0,-.10,.9,.10,1.7,.0,2.4,.07,3.1,.0,4.2,-.05,4.8,0,5.4,.02,5.85,.16,6.8,.13]);return[p+.012*Math.sin(t*2.3),y+.012*Math.sin(t*1.7+1),r+.03*Math.exp(-Math.max(0,t-T_SN)*5)*Math.sin((t-T_SN)*46)*(t>T_SN?1:0)]};
const headPos=t=>V(0,K(t,[0,0,2.8,0,3.5,.09,3.62,.10,3.72,-.13,4.0,.02,4.2,0,4.77,0,4.85,-.20,5.05,.04,5.25,-.01,5.5,0]),K(t,[0,0,1.7,0,3.5,-.13,3.62,-.14,3.72,.22,3.95,.03,4.2,0]));
function headMat(t){const[p,y,r]=headRot(t);headG.position.copy(nodP).add(headPos(t));headG.rotation.set(p,y,r,'YXZ');headG.scale.setScalar(1);headG.translateY(.56);headG.scale.set(1.12,1.12,1.12);const sq=K(t,[4.77,0,4.84,1,5.02,-.35,5.2,0]);headG.scale.y*=1-.13*sq;headG.scale.x*=1+.06*sq;headG.updateMatrixWorld(true)}
const FL=V(0,-.045,.945);
const flakeFree=t=>{const u=cl(t/1.72),e=1-u;return V(.95*e*Math.cos(u*7.2)+.25*e*e,mix(1.72,4.0,e**1.15)+.10*Math.sin(u*9)*e,1.12+.55*e*Math.sin(u*7.2))};
function pose(t){U.time.value=t;U.wind.value=1+.5*Math.sin(t*1.3);
 headMat(t-.045);const a=headG.localToWorld(V(0,.3,.3));headMat(t+.045);const b=headG.localToWorld(V(0,.3,.3));const vel=b.sub(a).multiplyScalar(1/.09);headMat(t);
 const f=vel.applyQuaternion(headG.getWorldQuaternion(q0).invert()).multiplyScalar(-.22);f.clampLength(0,1.1);U.force.value.copy(f);U.hinv.value.copy(headG.matrixWorld).invert();
 U.puff.value=1+.30*K(t,[3.6,0,3.72,1,4.3,.5,5,0]);
 const br=.012*Math.sin(t*3.1)+K(t,[2.7,0,3.55,.05,3.7,-.05,4,0,4.78,0,4.86,-.09,5.05,.025,5.25,0]);bodyG.scale.set(1-br*.5+K(t,[2.8,0,3.55,.04,3.75,0]),1+br,1-br*.3);
 // хвост
 const sw=Math.sin(t*2.0)*.12,sw2=Math.sin(t*2.0-1.1)*.17,up=K(t,[3.55,0,3.75,.32,4.4,.05,4.8,.25,5.4,0]),P=tc.points;P[0].set(.10,.40,-.45);P[1].set(.62,.20,-.62);P[2].set(1.04,.30,-.42);P[3].set(1.20+sw*.3,.72+up*.3,-.30);P[4].set(1.12+sw*.8,1.16+up*.6,-.25);P[5].set(1.20+sw+sw2*.3,1.55+up*.8,-.22);P[6].set(1.42+sw+sw2*.9,1.74+up*.7,-.18);
 let N=V(0,1,0);for(let i=0;i<17;i++){const u=i/16,p=tc.getPoint(u),z=tc.getTangent(u);N.addScaledVector(z,-N.dot(z)).normalize();const x=N.clone().cross(z);U.tail.value[i].makeBasis(x,N,z).setPosition(p)}
 // снежинка
 const on=t>1.72;if(on){flake.position.copy(headG.localToWorld(FL.clone()));flake.quaternion.copy(headG.quaternion);flake.rotateX(-.22+.05*Math.sin(t*9)*ss(2,2.4,t));flake.rotateZ(.3+.25*Math.exp(-(t-1.72)*5)*Math.sin((t-1.72)*20))}else{flake.position.copy(flakeFree(t)).lerp(headG.localToWorld(FL.clone()),ss(1.15,1.72,t));flake.rotation.set(-.2+.8*(1-t/1.72)*Math.sin(t*4),.9*(1-t/1.72)*Math.sin(t*5),.3+3.2*(1.72-t))}
 flake.visible=t<T_SN+.05;flake.scale.setScalar(1.05);
 // взгляд
 const tg=flake.position.clone();const camW=camP.clone();let look=headG.worldToLocal(tg);if(t>T_SN){const c=headG.worldToLocal(camW),upv=V(.05,3.2,2.6);look=c.clone().lerp(upv,K(t,[4.28,0,4.38,1,5.28,1,5.45,0]))}
 eyes.forEach((e,i)=>{const d=look.clone().sub(e.g.position);let yaw=Math.atan2(d.x,d.z),pit=Math.atan2(d.y,Math.hypot(d.x,d.z));yaw=cl(yaw,-.62,.62);pit=cl(pit,-.42,.46);e.b.rotation.set(-pit,yaw,0,'YXZ');
  let c=0;for(const k of[.62,1.76,4.16,5.62])c=Math.max(c,1-ss(0,.075,Math.abs(t-k)));c=Math.max(c,K(t,[2.75,0,2.95,.42,3.12,.30,3.42,.80,3.56,1,3.98,1,4.10,0]),K(t,[4.74,0,4.80,1,i?5.02:5.12,1,i?5.14:5.24,0]));if(i)c=Math.max(c,K(t,[6.08,0,6.18,1,6.40,1,6.54,0]));const hap=K(t,[5.55,0,5.85,1]),wd=K(t,[1.7,0,1.95,1,2.7,1,2.95,0,4.3,0,4.4,1,4.74,1,4.8,0]);
  const ou=.72+.16*wd-.05*hap,ol=-.74-.08*wd+.30*hap;e.lids[0].rotation.x=-mix(ou,mix(-.16,.10,K(t,[5.8,0,6.1,1])),c);e.lids[1].rotation.x=-mix(ol,mix(-.18,.08,K(t,[5.8,0,6.1,1])),c)});if(U.pup)U.pup.value=K(t,[0,.40,1.7,.44,2.0,.27,2.8,.27,3.6,.4,4.4,.24,5.1,.3,5.8,.46]);
 const op=K(t,[0,.45,.8,.60,1.6,.5,1.75,0,2.75,0,2.92,.55,3.12,.38,3.5,.9,3.62,.95,3.68,1.15,3.90,.9,4.08,.0,4.36,.0,4.48,.6,4.76,.62,4.82,0,6.8,0]);U.open.value=op;setMouth(K(t,[0,.3,1.8,-.2,2.6,-.5,4.2,-.2,5.3,0,5.75,1.35]),op);
 const wg=ss(2.0,2.2,t)*(1-ss(3.5,3.6,t))*Math.sin(t*34)*.05;nose.rotation.set(0,0,wg*1.6);nose.position.set(NOSE.x+wg*.12,NOSE.y+Math.abs(wg)*.2,NOSE.z);
 const eb=K(t,[2.7,0,3.5,.35,3.62,.4,3.7,-1,4.1,.1,4.3,.35,4.7,.2,4.82,-1,5.15,0]);ears.forEach((e,i)=>{const s=i?1:-1;let tw=0;for(const k of i?[1.1,6.25]:[2.35,5.55]){const u=t-k;if(u>0&&u<.4)tw+=Math.sin(u*47)*(1-u/.4)*.22}e.rotation.set(-.12+eb*-.45,s*.28,-s*(.30-eb*.22)+tw)});
 // ветка и ком
 const crk=t<T_DROP?-.05*ss(4.18,4.4,t)+.012*Math.sin(t*2):.22*Math.exp(-(t-T_DROP)*2.6)*Math.sin((t-T_DROP)*13)+.05*ss(T_DROP,T_DROP+.5,t);branch.rotation.z=-crk*.6-.012;
 const top=headG.localToWorld(V(0,.80,.06));const st=branch.localToWorld?V(.05,4.63,.02):0;if(t<T_DROP)clumpM.position.set(.05,4.63+.10*(crk-.0)*3,.02);else{const u=(t-T_DROP)/(T_HIT-T_DROP);clumpM.position.set(.05,mix(4.60,2.95,u*u),.05)}clumpM.visible=t<T_HIT;clumpM.rotation.z=t>T_DROP?(t-T_DROP)*.7:0;clumpM.scale.set(1,1+.12*ss(T_DROP,T_HIT,t),1);
 capG.visible=t>=T_HIT;const cs=K(t,[T_HIT,.5,4.88,1.12,5.06,.94,5.2,1]);capG.scale.set(2.05-cs,cs,2.05-cs);
 // частицы
 FA.forEach((p,i)=>{let y=((p.y-p.v*t)%7+7)%7;O.position.set(p.x+.25*Math.sin(t*.9+p.p)+t*.10,y-.3,p.z+.2*Math.cos(t*.7+p.p));O.scale.setScalar(p.z>3.6?p.r*.6:p.r);O.rotation.set(0,0,0);O.updateMatrix();fall.setMatrixAt(i,O.matrix)});fall.instanceMatrix.needsUpdate=true;
 const g=t-T_SN-.04;glit.visible=g>0&&g<2.2;if(glit.visible){headMat(T_SN+.09);const o=headG.localToWorld(FL.clone());headMat(t);GL.forEach((p,i)=>{const k=(1-Math.exp(-g*2.6))/2.6;O.position.copy(o).addScaledVector(p.d,k);O.position.y-=.42*g*g;O.rotation.set(p.p+g*7,p.p*2+g*5,0);O.scale.setScalar(p.r*(1-ss(p.l*.6,p.l,g))*(.6+.8*Math.abs(Math.sin(g*14+p.p))));O.updateMatrix();glit.setMatrixAt(i,O.matrix)});glit.instanceMatrix.needsUpdate=true;
  mistM.uniforms.a.value=ss(0,.06,g)*(1-ss(.25,1.0,g));MI.forEach((p,i)=>{const k=(1-Math.exp(-g*3.2))/1.9;O.matrix.identity();const s=p.r*(.5+2.2*k);O.matrix.makeScale(s,s*p.q,s);O.matrix.elements[1]=0;O.matrix.setPosition(o.x+Math.sin(p.a)*p.v*k,o.y-.18+p.b*p.v*k,o.z+.05+p.v*k*.8);mist.setMatrixAt(i,O.matrix)});mist.instanceMatrix.needsUpdate=true}mist.visible=glit.visible&&g<1;
 const h=t-T_HIT;puffP.visible=h>0;if(h>0)PF.forEach((p,i)=>{const k=(1-Math.exp(-h*2.2))/2.2;O.position.copy(p.o).add(V(0,2.72,.12)).addScaledVector(p.d,k);O.position.y-=2.4*h*h;const gy=hgt0(O.position.x,O.position.z);O.scale.setScalar(p.r);if(O.position.y<gy){O.position.y=gy;O.scale.setScalar(0)}O.rotation.set(0,0,0);O.updateMatrix();puffP.setMatrixAt(i,O.matrix)});if(h>0)puffP.instanceMatrix.needsUpdate=true;
 // камера
 const D=K(t,[0,11.6,1.4,10.4,2.6,6.9,3.58,6.5,3.78,9.2,4.4,10.6,5.3,10.2,6.8,8.4]),ty=K(t,[0,1.98,1.4,1.95,2.6,2.05,3.58,2.10,3.78,2.0,4.4,2.18,5.3,2.02,6.8,2.08]);const an=K(t,[0,.17,3.5,-.05,6.8,-.14]);const sh=(t>T_SN?Math.exp(-(t-T_SN)*6)*.055:0)+(t>T_HIT?Math.exp(-(t-T_HIT)*7)*.03:0);
 camT.set(.10+sh*Math.sin(t*71),ty+sh*Math.cos(t*83),.2);camP.set(Math.sin(an)*D+.1,ty-.10+.35*(D/10),Math.cos(an)*D);focus=camP.distanceTo(headG.localToWorld(V(0,0,.62)))}
const hgt0=(x,z)=>hgt(x,z);
/* ---------- накопление ---------- */
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType}),acc=new T.WebGLRenderTarget(W,H,{type:T.FloatType,depthBuffer:false}),mip=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const addM=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D m;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(m,u).rgb,vec3(7.))*k,1.);}',uniforms:{m:{value:rt.texture},k:{value:1}},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false});
const cpM=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D m;void main(){gl_FragColor=vec4(texture2D(m,u).rgb,1.);}',uniforms:{m:{value:acc.texture}},depthTest:false});
const outM=new T.ShaderMaterial({vertexShader:vs,uniforms:{m:{value:acc.texture},b:{value:mip.texture},f:{value:0},r:{value:new T.Vector2(W,H)}},depthTest:false,fragmentShader:`varying vec2 u;uniform sampler2D m,b;uniform float f;uniform vec2 r;
vec3 bl(float l){vec3 s=vec3(0.);float w=0.;vec2 p=exp2(l)/r;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float k=exp(-float(i*i+j*j)*.35);s+=k*max(vec3(0.),textureLod(b,u+vec2(i,j)*p*.8,l).rgb-1.);w+=k;}return s/w;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+f)*43758.5453);}
void main(){float q=log2(r.y/960.);vec3 c=texture2D(m,u).rgb;c+=bl(2.+q)*.10+bl(4.+q)*.11+bl(6.+q)*.12;c*=.70;c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.22);c=mix(c*vec3(.96,.98,1.05),c*vec3(1.03,1.,.965),smoothstep(.1,.8,l));vec2 v=u-.5;c*=1.-.42*dot(v,v)*1.3;
c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)*.016;gl_FragColor=vec4(c,1.);}`});
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};const jit=(d,s,a,b)=>{const u=Math.sqrt(a)*s,p=b*6.2832,x=V(0,1,0).cross(d).normalize(),y=d.clone().cross(x);return d.clone().addScaledVector(x,u*Math.cos(p)).addScaledVector(y,u*Math.sin(p)).normalize()};
const skyC=d=>{const y=d.y;const c=new T.Color(1,.62,.48).lerp(new T.Color(.62,.52,.80),ss(0,.4,y)).lerp(new T.Color(.42,.52,.95),ss(.3,1,y));return c};
async function frame(fi){rd.setRenderTarget(acc);rd.setClearColor(0,1);rd.clear();
 for(let s=0;s<NS;s++){const i=s+1,t=(fi+.5*(s+.5)/NS)/FPS;pose(t);
  const place=(l,d)=>{l.position.copy(l.target.position).addScaledVector(d,30)};
  place(Lsun,jit(sunDir,.045,hal(i,2),hal(i,3)));Lsun.color.setRGB(1,.62,.34);Lsun.intensity=8.5;
  place(Lkey,jit(keyDir,.42,hal(i,5),hal(i,7)));Lkey.color.setRGB(1,.92,.86);Lkey.intensity=2.15;
  const a=hal(i,11)*6.2832,z=Math.sqrt(hal(i,13)*.96+.02),ho=Math.sqrt(1-z*z),d=V(Math.cos(a)*ho,z,Math.sin(a)*ho);place(Lsky,d);Lsky.color.copy(skyC(d));Lsky.intensity=1.9;
  cam.position.copy(camP);cam.up.set(0,1,0);cam.lookAt(camT);cam.aspect=W/H;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const jj=(s*37)%NS,lr=.085*Math.sqrt((jj+.5)/NS),la=jj*2.399963,dx=lr*Math.cos(la),dy=lr*Math.sin(la),e=cam.projectionMatrix.elements;cam.position.add(V(dx,dy,0).applyQuaternion(cam.quaternion));e[8]-=e[0]*dx/focus;e[9]-=e[5]*dy/focus;e[8]+=(hal(i,2)-.5)*2.4/W;e[9]+=(hal(i,3)-.5)*2.4/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  rd.setRenderTarget(rt);rd.clear();rd.render(sc,cam);addM.uniforms.k.value=1/NS;qm.material=addM;rd.autoClear=false;rd.setRenderTarget(acc);rd.render(qs,qc);rd.autoClear=true;if(s%8==7)await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)})}
 qm.material=cpM;rd.setRenderTarget(mip);rd.render(qs,qc);qm.material=outM;outM.uniforms.f.value=fi%97;rd.setRenderTarget(null);rd.render(qs,qc)}
const gl=rd.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';
if(/swiftshader|llvmpipe|software/i.test(gpu))throw new Error('ВИДЕОКАРТА ЖОҚ: жүнді барс тек ноутбукта жасалады (Windows: --angle d3d11). Облакода мысал/3d-кейіпкер.html үлгісін қолдан.');
document.body.append(rd.domElement);
window.MULT={dur:DUR,fps:FPS,pages:1,draw:t=>frame(Math.min(Math.round(t*FPS),Math.round(DUR*FPS)-1)),ready:true};
if(!navigator.webdriver)frame(0);
