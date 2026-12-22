// Дыбыс кодпен: домбыра, жел, тықыл, ысқырық, күрсіну. Мысал: мысал/3d-бота.дыбыс.mjs
// const d=дыбыс(10); d.pluck(0,196,.2); d.save('дауыс/атауы.wav'); дауыс файлын араластыру: d.mix('дауыс/v1.mp3',0,1)
import fs from 'fs';import path from 'path';import {spawnSync} from 'child_process';import ffi from '@ffmpeg-installer/ffmpeg';
export const D=u=>Math.exp(-u*6),S=u=>Math.sin(u*Math.PI);
export const NOTE=[146.83,196,220,261.63,293.66,329.63,392,440];
export function дыбыс(DUR){const SR=44100,N=Math.round(SR*DUR),L=new Float32Array(N),R=new Float32Array(N);let sd=5;const rn=()=>{sd=(sd*16807)%2147483647;return sd/1073741823.5-1};
const add=(t,d,f,g=1,pan=0)=>{const a=Math.floor(t*SR);for(let i=0;i<d*SR&&a+i<N;i++){if(a+i<0)continue;const v=f(i/SR,i/SR/d)*g;L[a+i]+=v*(1-Math.max(0,pan));R[a+i]+=v*(1+Math.min(0,pan))}};
// домбыра шегі: уақыт, жиілік, қаттылық
const pluck=(t,hz,g,d=1.3,pan=0)=>{const n=Math.round(SR/hz),b=new Float32Array(n);let p=0;for(let i=0;i<n;i++)b[i]=p=p*.45+rn()*.55;let k=0;add(t,d,(s,u)=>{const v=b[k],j=(k+1)%n;b[k]=(b[k]+b[j])*.4975;k=j;return v*(1-u)},g,pan)};
// сырғымалы үн (ысқырық, ұшу, секіру): басы, ұзақтығы, жиілік a -> b
const glide=(t,d,a,b,g,env=u=>Math.sin(u*Math.PI))=>{let ph=0;add(t,d,(s,u)=>{ph+=2*Math.PI*(a+(b-a)*u)/SR;return(Math.sin(ph)+.25*Math.sin(2*ph))*env(u)},g)};
// шу (жел, күрсіну, кіршілдету): cut 0.02 = қою, 0.35 = ашық
const nz=(t,d,cut,g,env=S)=>{let y=0;add(t,d,(s,u)=>{y+=(rn()-y)*cut;return y*env(u)},g)};
// тықыл, соққы
const knock=(t,hz,g)=>add(t,.14,(s,u)=>Math.sin(6.283*hz*s*(1-u*.3))*D(u),g);
const wind=(g=.22)=>{let y=0;add(0,DUR,s=>{y+=(rn()-y)*.02;return y*(.6+.4*Math.sin(s*.9))},g)};
const mix=(file,at=0,g=1)=>{const r=spawnSync(ffi.path,['-loglevel','error','-i',file,'-f','f32le','-ac','2','-ar',String(SR),'-'],{maxBuffer:1<<29});if(r.status)throw Error('Аудио ашылмады: '+file);const x=new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset,r.stdout.byteOffset+(r.stdout.length>>2<<2))),o=Math.round(at*SR);for(let i=0;i*2+1<x.length&&o+i<N;i++){L[o+i]+=x[i*2]*g;R[o+i]+=x[i*2+1]*g}};
const save=file=>{const b=Buffer.alloc(44+N*4);b.write('RIFF');b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const f=Math.min(1,i/2000,(N-i)/9000);b.writeInt16LE(Math.tanh(L[i]*1.5)*f*30000|0,44+i*4);b.writeInt16LE(Math.tanh(R[i]*1.5)*f*30000|0,46+i*4)}
fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,b);console.log(file)};
return{add,pluck,glide,nz,knock,wind,mix,save}}
