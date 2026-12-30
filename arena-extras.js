'use strict';
const bilingual=(ko,en)=>gameLanguage==='en'?en:ko;
const bossLabel=bilingual('보스 대전','Boss battle');
const teamBattle=()=>mode==='teams'||mode==='boss'||mode==='squads';
const maxHealth=f=>match.maxHP*(f.boss?3:1);
const bodyScale=f=>f.boss?1.65:1;

const masteryKey='pobanjang-mastery-v1';
const masteryPoints=Array(20).fill(0);
try{
 const saved=JSON.parse(localStorage.getItem(masteryKey));
 masteryPoints.forEach((_,id)=>{
   if(Number.isSafeInteger(saved?.[id])&&saved[id]>0)masteryPoints[id]=saved[id];
 });
}catch{}
const masteryColors=['#e6bc6c','#8eeea2','#68dfff','#cb9bff','#ffcf43'];
function masteryLevel(id){return Math.min(5,1+Math.floor(masteryPoints[id]/100))}
function masteryInfo(id){
 const level=masteryLevel(id),xp=masteryPoints[id];
 const progress=level===5?'MAX':xp%100+' / 100';
 return '<div class="mastery" style="--tier:'+masteryColors[level-1]+'"><b>'+
   bilingual('숙련도','Mastery')+' Lv.'+level+'</b><progress max="100" value="'+
   (level===5?100:xp%100)+'"></progress><span>'+progress+'</span></div>';
}
function awardMastery(won){
 const pilot=match.fighters[0];
 const gain=(won?30:15)+Math.min(20,(pilot.directHits||0)*5);
 masteryPoints[pilot.id]+=gain;
 try{localStorage.setItem(masteryKey,JSON.stringify(masteryPoints))}catch{}
 return ' · '+bilingual('숙련도','Mastery')+' +'+gain;
}

// Replay the remaining holes over the original island, including its transparent gaps.
let originalLand,holes=[],repairs=[];
function rememberHole(x,y,rx,ry,shot=false){
 const previous=holes.at(-1);
 if(previous&&previous.shot===shot&&previous.x===x&&previous.y===y&&rx>=previous.rx&&ry>=previous.ry)holes.pop();
 holes.push({x,y,rx,ry,shot});
}
function restoreRound(blockers,robot){
 repairs=[];
 const remaining=[];
 soil.clearRect(0,0,worldWidth,WORLD_HEIGHT);
 soil.drawImage(originalLand,0,0,worldWidth,WORLD_HEIGHT);
 for(const hole of holes){
   const {x,y,rx,ry}=hole;
   const blocked=blockers.some(([bx,by])=>Math.abs(bx-x)<rx+26&&Math.abs(by-y)<ry+48);
   if(!hole.shot&&!blocked){
     hole.rx=Math.max(0,rx-4);
     hole.ry=Math.max(0,ry-4);
     if(!repairs.some(p=>Math.abs(p.x-x)<14))repairs.push({x,robot});
   }
   if(hole.rx&&hole.ry){
     eraseSoil(x,y,hole.rx,hole.ry);
     remaining.push(hole);
   }
 }
 holes=remaining;
 refreshMask();redrawScenery();
 repairs=repairs.map(p=>({...p,y:support(p.x),start:clock})).filter(p=>p.y<WORLD_HEIGHT);
}
function renewLand(){
 if(!holes.some(h=>!h.shot))return;
 const blockers=match.fighters.filter(f=>f.hp).map(f=>[f.x,f.bodyY]);
 for(const k of kits)if(k.landed)blockers.push([k.x,k.y]);
 const robot=factionOf(actor().id);
 if(link.live)link.cuts.push(['grow',blockers,robot]);
 restoreRound(blockers,robot);
}
function drawRepairs(){
 for(const p of repairs){
   const age=clock-p.start;if(age>3)continue;
   ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=Math.min(1,3-age);
   const scale=Math.min(1,age*3);ctx.scale(scale,scale);
   if(p.robot){
     ctx.fillStyle='#264859';ctx.fillRect(-8,-4,16,5);
     ctx.fillStyle='#9fe6ef';ctx.fillRect(-7,-4,14,2);
     ctx.fillStyle='#ffce6b';for(const x of [-6,4])ctx.fillRect(x,-3,2,2);
   }else{
     ctx.fillStyle='#285d38';ctx.fillRect(-1,-7,2,8);
     for(const d of [-1,1]){
       ctx.beginPath();ctx.ellipse(3*d,-7,4,2,-d*.6,0,2*Math.PI);
       ctx.fillStyle=d===1?'#bdf56d':'#60ce69';ctx.fill();
       ctx.strokeStyle='#205633';ctx.lineWidth=.8;ctx.stroke();
     }
   }
   ctx.restore();
 }
}
// Store only the sampled path of a confirmed long hit in the shared match state.
const flightPaths=new WeakMap();
function sampleFlight(shot){
 if(shot.jump)return;
 if(!flightPaths.has(shot))flightPaths.set(shot,[]);
 const path=flightPaths.get(shot),prev=path.at(-1);
 if(!prev||Math.hypot(shot.x-prev[0],shot.y-prev[1])>=15)
   path.push([Math.round(shot.x),Math.round(shot.y)]);
}
function hitDisc(x,y,r,color){
 ctx.fillStyle=color;
 ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
}
function drawHitBurst(hit){
 const age=Math.max(0,clock-hit.at);
 const ko=hit.rank===5;
 const t=age/(ko?1.32:.93);
 if(!(t<1))return;
 ctx.save();
 ctx.globalAlpha=Math.min(1,(1-t)*2);
 for(const [x,y] of hit.path||[]){
   hitDisc(x,y,2.5,'#173044');
   hitDisc(x,y,1.5,'#ffeb8a');
 }
 ctx.translate(hit.x,hit.y);
 const radius=10+32*Math.sqrt(t);
 ctx.strokeStyle=ko?'#ff9d38':'#ffe677';ctx.lineWidth=2.2;
 ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.stroke();
 ctx.strokeStyle='#fffbd4';ctx.lineWidth=.8;ctx.stroke();
 ctx.save();
 for(let i=0;i<12;i++){
   ctx.rotate(Math.PI/6);
   const tip=radius+(i%2?5:15);
   ctx.beginPath();ctx.moveTo(radius*.4,-1.7);ctx.lineTo(tip,0);ctx.lineTo(radius*.4,1.7);
   ctx.fillStyle=ko?'#ff842e':'#fff4ab';ctx.fill();
 }
 ctx.restore();
 if(ko){
   for(let i=0;i<10;i++){
     const a=Math.PI*(i+.5)/10;
     const x=Math.cos(a)*radius*.7,y=-Math.sin(a)*radius-14*t;
     hitDisc(x,y,7+6*t,i%2?'#8f6960':'#bd9380');
     hitDisc(x-2,y-2,5+5*t,'#eac5a7');
   }
   for(let i=0;i<13;i++){
     const x=(i-6)*12*t,y=-(105+(i*31)%98)*t+179*t*t;
     ctx.save();ctx.translate(x,y);ctx.rotate(i+9*t);
     ctx.fillStyle='#69412b';ctx.fillRect(-3,-2,6,5);
     ctx.fillStyle='#d79c60';ctx.fillRect(-3,-2,6,2);ctx.restore();
   }
   for(let i=0;i<7;i++){
     const a=Math.PI*i/6,x=Math.cos(a)*radius*.57,y=-Math.sin(a)*radius*.72;
     hitDisc(x,y,14-7*t,'#f56720');hitDisc(x,y+2,11-6*t,'#ffbd25');
   }
 }
 const core=(ko?23:13)*(1-t);
 hitDisc(0,0,core,'#ffb729');hitDisc(0,0,core*.72,'#fff491');
 hitDisc(0,0,core*.44,'#fffef0');
 ctx.restore();
}
function drawHitBubble(hit,left,top,w,h){
 if(hit.x<left||hit.x>left+w||hit.y<top||hit.y>top+h)return;
 const age=Math.max(0,clock-hit.at);
 const ko=hit.rank===5;
 ctx.save();
 ctx.font='900 14px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const width=Math.min(w-8,Math.ceil(ctx.measureText(hit.text).width)+20);
 const x=clamp(hit.x,left+width/2+4,left+w-width/2-4);
 const y=clamp(hit.y-(ko?69:55),top+h*hudFraction+16,top+h-26);
 const tail=clamp(hit.x-x,-width/2+13,width/2-13);
 ctx.translate(x,y);
 const pop=.82+.18*Math.min(1,age*8)+.085*Math.sin(Math.min(1,age*4)*Math.PI);
 ctx.scale(Math.min(pop,1+6/width),pop);
 const half=width/2;
 ctx.beginPath();ctx.moveTo(-half+5,-12);ctx.lineTo(half-5,-12);
 ctx.quadraticCurveTo(half,-12,half,-7);ctx.lineTo(half,7);
 ctx.quadraticCurveTo(half,12,half-5,12);ctx.lineTo(tail+5,12);
 ctx.lineTo(tail,21);ctx.lineTo(tail-5,12);ctx.lineTo(-half+5,12);
 ctx.quadraticCurveTo(-half,12,-half,7);ctx.lineTo(-half,-7);
 ctx.quadraticCurveTo(-half,-12,-half+5,-12);ctx.closePath();
 ctx.fillStyle=ko?'#81240f':'#163d20';ctx.shadowColor='#10243399';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
 ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineJoin='round';
 ctx.lineWidth=1.4;ctx.strokeStyle='#ffea9b';ctx.stroke();
 ctx.fillStyle='#fff2ad';ctx.fillText(hit.text,0,0,width-12);
 ctx.restore();
}
