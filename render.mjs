// node render.mjs мысал/2d.html            -> дайын/2d_v1.mp4
// node render.mjs --frame 2.5 мысал/2d.html -> эскиз PNG (бірнеше уақыт: 0,2.5,5)
// --audio дауыс/a.mp3  дауыс немесе музыка қосады;  --from 2 --to 4 тек бір бөлігі
import {chromium} from 'playwright';import {findBrowser} from './browser.mjs';import {spawn} from 'child_process';import {once} from 'events';
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import ffi from '@ffmpeg-installer/ffmpeg';const ff=ffi.path;
const a=process.argv.slice(2),opt={};let file;
for(let i=0;i<a.length;i++){if(a[i].startsWith('--'))opt[a[i].slice(2)]=a[++i];else file=a[i];}
if(!file||!fs.existsSync(file)){console.error('Файл табылмады: '+file);process.exit(1);}
const root=path.resolve('.'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/'+file.split(path.sep).map(encodeURIComponent).join('/');
const exe=await findBrowser();if(!exe){console.error('Браузер жоқ: bash setup.sh');process.exit(1);}
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox','--use-angle='+(opt.angle||(process.platform==='darwin'?'metal':'swiftshader')),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
async function open(){const p=await b.newPage({viewport:{width:1080,height:1920}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
 try{await p.waitForFunction(()=>window.MULT&&window.MULT.ready,null,{timeout:60000});}catch(e){console.error('Сахнада қате:',errs.join(' | ')||'MULT.ready жоқ');process.exit(1);}
 await p.evaluate(()=>document.fonts.ready);await p.screenshot();return p;}
const shot=async(p,t,o)=>{await p.evaluate(async t=>{await window.MULT.draw(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},t);return p.screenshot(o);};
fs.mkdirSync('дайын',{recursive:true});const base=path.basename(file,'.html'),p0=await open(),{dur,fps,pg}=await p0.evaluate(()=>({dur:MULT.dur,fps:MULT.fps||30,pg:MULT.pages||4}));
if(opt.frame!==undefined){for(const t of opt.frame.split(',').map(Number)){const o=`дайын/${base}_эскиз_${t}.png`;await shot(p0,t,{path:o});console.log(o);}}
else{const f0=Math.round((+opt.from||0)*fps),f1=Math.round((opt.to?+opt.to:dur)*fps),N=f1-f0,W=Math.max(1,Math.min(pg,os.cpus().length-1));
 let v=1;while(fs.existsSync(`дайын/${base}_v${v}.mp4`))v++;const out=`дайын/${base}_v${v}.mp4`;
 const arg=['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','-'];if(opt.audio)arg.push('-i',opt.audio);
 arg.push('-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709');
 if(opt.audio)arg.push('-c:a','aac','-b:a','192k','-af','apad','-shortest');arg.push('-movflags','+faststart',out);
 const c=spawn(ff,arg,{stdio:['pipe','inherit','inherit']});const pages=[p0];for(let i=1;i<W;i++)pages.push(await open());
 const t0=Date.now();for(let i=0;i<N;i+=W){const bufs=await Promise.all(pages.map((p,k)=>i+k<N?shot(p,(f0+i+k)/fps,{type:'jpeg',quality:97}):null));
  for(const x of bufs)if(x&&!c.stdin.write(x))await once(c.stdin,'drain');
  if(i%(W*15)===0)console.log(Math.round(i/N*100)+'%');}
 c.stdin.end();const [code]=await once(c,'close');console.log(code?'Рендер қатесі':`${out} · ${(N/fps).toFixed(1)} с · рендер ${Math.round((Date.now()-t0)/1000)} с`);}
await b.close();srv.close();
