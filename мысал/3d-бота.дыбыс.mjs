// Мысал дыбысы: node мысал/3d-бота.дыбыс.mjs -> дауыс/3d-бота.wav, сосын node render.mjs --audio дауыс/3d-бота.wav мысал/3d-бота.html
import {дыбыс,D,NOTE as G} from '../lib/дыбыс.mjs';
const DUR=10,{add,pluck,glide,nz,knock,wind,save}=дыбыс(DUR);
wind();
for(let t=.3;t<DUR;t+=1.35)for(let k=0;k<3;k++)add(t+k*.07,.05,(s,u)=>Math.sin(6.283*4300*s)*Math.sin(u*Math.PI),.012,.6); // cricket
const step=.25,mel=[4,-1,4,5,6,-1,5,4,5,-1,3,4,4,-1,2,-1,4,4,5,6,7,-1,6,5];
for(let i=0;i*step<5;i++){const n=mel[i%mel.length];if(n>=0)pluck(i*step,G[n],.17,1,.2);if(i%2==0)pluck(i*step,G[0],.12,1,-.2)}
pluck(5.35,G[3],.16,1.8);pluck(5.85,G[2],.16,1.8);pluck(6.35,G[0],.18,2);
for(let i=0;i<9;i++){const t=7.95+i*step,n=[4,5,6,-1,7,6,5,-1,4][i];if(n>=0){pluck(t,G[n],.18,1.4,.2);pluck(t+.02,G[0],.13,1.4,-.2)}}
for(const t of[1.88,3.46,4.63]){knock(t,900,.4);knock(t+.02,420,.35)}
for(const[a,d]of[[1.7,.6],[3.3,.62]]){nz(a,d,.06,.5,u=>Math.sin(u*Math.PI));for(let i=0;i<5;i++)knock(a+d*i/5,170+i*12,.1)}
glide(4.42,.3,320,760,.16);knock(4.99,210,.35);knock(5.12,240,.14);
nz(5.8,.75,.12,.3,u=>Math.sin(u*Math.PI)**2);glide(5.85,.6,330,190,.07); // sigh
for(let i=0;i<5;i++)knock(6+i*.12,300+i*25,.13);
glide(6.92,.5,380,1250,.16);knock(7.5,150,.5);glide(7.52,.13,520,200,.22,D);glide(7.62,.22,300,620,.1);
for(let i=0;i<9;i++)nz(8.18+i*.21,.09,.35,.32,D);for(let i=0;i<7;i++)knock(9.1+i*.06,380+i*40,.07);
save('дауыс/3d-бота.wav');
