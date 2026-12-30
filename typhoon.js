'use strict';

const TYPHOON_INTERVAL=60, MELT_STEPS=10, MELT_SECONDS=1;
const OVERCAST_SECONDS=20;
let typhoon=null;

function planDebris(){
 const groundColumns=[];
 for(let x=12;x<worldWidth-12;x++){
   if(support(x)<WORLD_HEIGHT)groundColumns.push(x);
 }
 if(!groundColumns.length)return [];
 const debris=[];
 for(let i=0;i<5;i++){
   const index=Math.min(groundColumns.length-1,Math.floor((i+Math.random())*groundColumns.length/5));
   debris.push({x:groundColumns[index],release:.7+i*.36,kind:i,hitY:null,hitAt:0,step:0,missed:false});
 }
 return debris;
}

function startTyphoon(start,debris){
 if(!debris.length)return;
 typhoon={start,dir:match.wind<0?-1:1,debris};
 sync();
}

function debrisHeight(age,piece){
 const t=Math.max(0,age-piece.release);
 return -45+34*t+48*t*t;
}

function updateTyphoon(){
 if(!typhoon)return;
 const age=battleAge-typhoon.start;
 let changed=false;
 for(const piece of typhoon.debris){
   if(piece.missed||piece.step===MELT_STEPS||age<piece.release)continue;
   if(piece.hitY===null){
     const floor=support(piece.x);
     if(debrisHeight(age,piece)<floor)continue;
     if(floor>=WORLD_HEIGHT){piece.missed=true;continue}
     piece.hitY=floor;
     piece.hitAt=piece.release+(Math.sqrt(34*34+192*(floor+45))-34)/96;
   }
   const step=Math.min(MELT_STEPS,Math.floor((age-piece.hitAt)*MELT_STEPS/MELT_SECONDS));
   if(step<=piece.step)continue;
   piece.step=step;
   const t=step/MELT_STEPS;
   cutSoil(piece.x,piece.hitY,4+20*Math.sqrt(t),2+28*t);
   changed=true;
 }
 if(changed){
   refreshMask();redrawScenery();
   for(const f of match.fighters)if(f.hp>0)settleAfterImpact(f);
   if(phase==='aim'&&(!actor().hp||battleDecided()))finishTurn();
   else sync();
 }
 if(age>=OVERCAST_SECONDS&&typhoon.debris.every(p=>p.missed||p.step===MELT_STEPS)){typhoon=null;sync()}
}

function drawTyphoonDebris(){
 if(!typhoon)return;
 const age=battleAge-typhoon.start;
 for(const p of typhoon.debris){
   if(age<p.release||p.missed||p.step===MELT_STEPS)continue;
   ctx.save();
   if(p.hitY===null){
     ctx.translate(p.x,debrisHeight(age,p)-4);ctx.rotate((age-p.release)*(3+p.kind)*typhoon.dir);
     drawHazardBadge(p.kind%2?'can':'bag');
   }else{
     const t=p.step/MELT_STEPS,rx=(4+20*Math.sqrt(t))*CRATER_RADIUS_SCALE,ry=(2+28*t)*CRATER_RADIUS_SCALE;
     ctx.strokeStyle='#b5ed79';ctx.lineWidth=2;
     ctx.beginPath();ctx.ellipse(p.x,p.hitY,rx,ry,0,.08,Math.PI-.08);ctx.stroke();
     for(let i=0;i<3;i++){
       const phase=(age*1.4+i*.34)%1;
       ctx.globalAlpha=1-phase;ctx.fillStyle='#e5ffb3';ctx.beginPath();
       ctx.arc(p.x+(i-1)*rx*.4,p.hitY+ry-16*phase,1+phase*2,0,Math.PI*2);ctx.fill();
     }
   }
   ctx.restore();
 }
}

// A repeating bank of storm clouds. Keep visual noise independent of gameplay RNG.
let rainClouds;
function makeCloudBank(){
 const tile=document.createElement('canvas');
 tile.width=512;tile.height=160;
 const paint=tile.getContext('2d'),pixels=paint.createImageData(512,160);
 let seed=713;
 const samples=Float32Array.from({length:4096},()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   return seed/4294967296;
 });
 function noise(x,y,period){
   const i=Math.floor(x),j=Math.floor(y);
   const dx=x-i,dy=y-j,u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy);
   const at=(a,b)=>samples[(a%period)+64*(b&63)];
   return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
 }
 for(let y=0;y<160;y++)for(let x=0;x<512;x++){
   let density=0;
   for(let k=0;k<5;k++){
     const scale=2**k;
     density+=noise(x*scale/128,y*scale/55,4*scale)*(.52/scale);
   }
   const edge=y/160-density*.48;
   const light=clamp(.18+edge*.78-density*.31,0,1);
   const n=4*(x+y*512);
   pixels.data[n]=12+155*light;
   pixels.data[n+1]=26+163*light;
   pixels.data[n+2]=48+165*light;
   pixels.data[n+3]=245*clamp((.68-edge)*5,0,1);
 }
 paint.putImageData(pixels,0,0);
 return tile;
}
function drawTyphoonWind(left,top,w,h){
 if(!typhoon)return;
 const age=battleAge-typhoon.start;
 const onset=clamp(age/.7,0,1);
 const cloudCover=onset*clamp((OVERCAST_SECONDS-age)/3,0,1);
 if(!cloudCover)return;
 const strength=onset*clamp((6-age)/1.7,0,1);
 rainClouds??=makeCloudBank();
 const dir=typhoon.dir,gust=age+.09*Math.sin(age*4);
 ctx.save();ctx.translate(left,top);
 if(dir<0){ctx.translate(w,0);ctx.scale(-1,1)}
 ctx.globalAlpha=cloudCover;
 const shade=ctx.createLinearGradient(0,0,0,h);
 shade.addColorStop(0,'#07192bed');shade.addColorStop(.5,'#15365388');shade.addColorStop(1,'#40718640');
 ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 for(let layer=0;layer<2;layer++){
   const span=Math.max(400,w*.86),shift=(gust*(36+layer*42))%span;
   ctx.globalAlpha=cloudCover*(layer ? .88 : .67);
   for(let x=shift-span;x<w;x+=span)
     ctx.drawImage(rainClouds,x,-h*.05,span+.5,h*(layer ? .48 : .66));
 }
 if(!strength){ctx.restore();return}
 // Broad rain curtains move at different speeds across the distant scenery.
 for(let i=0;i<7;i++){
   const x=((i*.381+gust*.16)%1)*(w+240)-120;
   ctx.save();ctx.translate(x,h*.55);ctx.transform(1,0,1.1,1,0,0);
   ctx.globalAlpha=strength*.36;
   stormPuff(0,0,42+i*7,h*.56,'#c5e1ed88');
   ctx.restore();
 }
 ctx.lineCap='round';
 for(let layer=0;layer<3;layer++){
   const speed=110+layer*69,length=5+layer*4;
   ctx.globalAlpha=strength*(.19+layer*.1);
   ctx.strokeStyle='#e0f6ff';ctx.lineWidth=.45+layer*.22;ctx.beginPath();
   const count=Math.min(175,Math.ceil(w*h/950));
   for(let i=0;i<count;i++){
     const x=(i*137.29+gust*speed*1.65+layer*37)%(w+35)-30;
     const y=(i*53.71+age*speed+layer*19)%(h+24)-18;
     ctx.moveTo(x,y);ctx.lineTo(x+length*(1.65+.28*Math.cos(4*age)),y+length);
   }
   ctx.stroke();
 }
 ctx.globalAlpha=strength*.78;
 for(let i=0;i<16;i++){
   const x=(i*119+gust*(162+i*6))%(w+34)-17;
   const y=h*(.32+.6*((i*.618)%1))+Math.sin(i+age*5)*9;
   ctx.save();ctx.translate(x,y);ctx.rotate(age*6+i);
   ctx.fillStyle=i%3?'#597b42':'#d4aa5f';ctx.beginPath();
   ctx.ellipse(0,0,2.6,.65+.5*Math.sin(age*10+i),0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.restore();
}

// Cached, outlined miniatures share a 24-unit grid so each reads at phone size.
const hazardArt=new Map();
function hazardIcon(kind){
 if(!hazardArt.has(kind)){
   const icon=document.createElement('canvas');icon.width=icon.height=96;
   const g=icon.getContext('2d');g.scale(4,4);g.translate(12,12);
   g.lineJoin='round';g.lineCap='round';
   const ink='#182741';
   function shape(d,fill,stroke=ink,width=1.25){
     const path=new Path2D(d);
     if(fill){g.fillStyle=fill;g.fill(path)}
     if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)}
   }
   function gloss(light,dark){
     const c=g.createLinearGradient(-4,-7,3,7);
     c.addColorStop(0,light);c.addColorStop(1,dark);return c;
   }
   if(kind==='mine'){
     shape('M-10 7L-9 3Q0 -2 9 3L10 7Q0 12 -10 7Z',gloss('#8facca','#34415f'));
     shape('M-9 4L-7 0Q0 -3 7 0L9 4Q0 8 -9 4Z','#ffb82c');
     for(const x of [-6,-1,4])shape('M'+x+' 2l2 3',null,ink,1.65);
     shape('M-8 1Q-8 -6 0 -6Q8 -6 8 1Q0 5 -8 1Z',gloss('#7796bd','#1e2746'));
     shape('M-4 -4V-7C-4 -11 4 -11 4 -7V-4Q0 -2 -4 -4Z',gloss('#ff6852','#be1849'));
     shape('M-2 1L0 -2L2 1Z','#ffda66',null);
     shape('M-8 -6L-10 -8M8 -6L10 -8M0 -11V-10',null,'#fff084',1.35);
   }else if(kind==='bag'){
     shape('M-4 -6L-6 -10L-1 -9L2 -11L5 -9L3 -5Z','#7494b0');
     shape('M2 -5L6 -9L9 -8L8 -4L5 1Z','#9aea55');
     shape('M-3 -5Q-11 -1 -9 6C-8 11 6 11 9 6Q11 0 3 -5Z',gloss('#567393','#252744'));
     shape('M-4 -5Q0 -4 4 -5',null,'#ffa247',2);
     shape('M-3 -2Q-7 0 -7 4',null,'#b3cce2',1.4);
     shape('M-2 1L3 6M3 1L-2 6',null,'#ccff5d',1.8);
   }else{
     shape('M-7 -8L7 -9L8 -3L5 0L8 7L-5 10L-8 5L-5 1Z',gloss('#ff9b43','#b82d48'));
     shape('M-7 -7L7 -8L6 -5L-6 -4ZM-6 7L7 5L8 8L-5 10Z','#c5dde0');
     shape('M-4 -2L3 2L0 3L2 5L-4 2L-1 1Z','#fff2b3',null);
     shape('M-2 -8L-3 -10L1 -11L3 -8',null,ink);
     shape('M7 -3Q13 2 9 3Q6 3 7 -3Z','#aff15c',ink,.8);
   }
   hazardArt.set(kind,icon);
 }
 return hazardArt.get(kind);
}
function drawHazardBadge(kind){
 ctx.drawImage(hazardIcon(kind),-12,kind==='mine'?-14: -12,24,24);
}
