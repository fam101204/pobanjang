'use strict';
const specialKinds=['bridge','cloak','life'];
let bridges=[];
function spanY(b,x){
 // Bank ramps follow the actual surface, even on an asymmetric island.
 if(b.left&&x<b.a)return b.left[b.a-x-1];
 if(b.right&&x>b.z)return b.right[x-b.z-1];
 if(b.left){
   const t=(x-b.a)/(b.z-b.a);
   return Math.round(b.ay+(b.zy-b.ay)*t-4*t*(1-t)*Math.min(18,(b.z-b.a)*.13));
 }
 const t=(x-b.x)/(b.end-b.x);
 return Math.round(b.y+(b.to-b.y)*t-4*t*(1-t)*Math.min(16,(b.end-b.x)*.13));
}
function bridgeFloor(x,start){
 for(const b of bridges)if(x>=b.x&&x<=b.end){
   const y=spanY(b,x);
   if(start<=y+5)return Math.max(y,start);
 }
 return Infinity;
}
function nearestGap(f){
 let best=null,score=Infinity,prev=null;
 for(let x=0;x<worldWidth;x++){
   const y=support(x);
   if(y>=WORLD_HEIGHT)continue;
   if(prev&&x-prev.x>2&&Math.abs(y-prev.y)<(x-prev.x)*1.35){
     const d=Math.min(Math.abs(f.x-x),Math.abs(f.x-prev.x))+(x-prev.x<24?90:0);
     if(d<score&&!bridges.some(b=>b.x<x&&b.end>prev.x)){
       score=d;best={...prev,end:x,to:y};
     }
   }
   prev={x,y};
 }
 if(!best)return null;
 // Extend the usable deck, not just its artwork. Keep endpoints flush with
 // the terrain and never end on empty space or overlap a previous bridge.
 const length=Math.max(36,Math.ceil((best.end-best.x)/2));
 function ramp(x,y,dir){
   const bank=[];
   for(let k=1;k<=length;k++){
     const at=x+k*dir;
     if(at<1||at>=worldWidth-1||bridges.some(b=>at>=b.x&&at<=b.end))break;
     const floor=support(at);
     if(floor>=WORLD_HEIGHT||Math.abs(floor-(bank.at(-1)??y))>2)break;
     bank.push(floor);
   }
   return bank.map((h,i)=>h-Math.round(Math.min(10,(bank.length-i-1)*.8,(i+1)*.8)));
 }
 const left=ramp(best.x,best.y,-1),right=ramp(best.end,best.to,1);
 return {a:best.x,z:best.end,ay:best.y,zy:best.to,left,right,
   x:best.x-left.length,end:best.end+right.length,y:left.at(-1)??best.y,to:right.at(-1)??best.to};
}
function healLand(center){
 repairs=[];
 holes=holes.filter(h=>{
   if(Math.abs(h.x-center)>110)return true;
   if(!repairs.some(p=>Math.abs(p.x-h.x)<12))repairs.push({x:h.x,start:clock,robot:false,life:true});
   return false;
 });
 soil.clearRect(0,0,worldWidth,WORLD_HEIGHT);
 soil.drawImage(originalLand,0,0,worldWidth,WORLD_HEIGHT);
 for(const h of holes)eraseSoil(h.x,h.y,h.rx,h.ry);
 refreshMask();redrawScenery();
 for(const p of repairs)p.y=support(p.x);
 for(const k of kits)if(k.landed&&solid(k.x,k.y+4))k.y=support(k.x)-5;
}
function useSpecial(kind){
 if(!specialKinds.includes(kind)||guestInput('special',kind)||!canAim())return;
 applySpecial(actor(),kind);
}
function applySpecial(f,kind){
 if(!specialKinds.includes(kind))return;
 const prize=f.prize===kind;
 if(!prize&&!f.bag?.[kind])return;
 let x=f.x;
 if(kind==='bridge'){
   const b=nearestGap(f);
   if(!b){notifySpecial(f,bilingual('연결할 틈이 없어요','No gap to bridge'));return}
   bridges.push(b);x=(b.x+b.end)/2;
   if(f===actor()&&!isCPU()&&mine()){manualCamera=false;pinnedSeat=null}
 }else if(kind==='life'){
   if(!holes.some(h=>Math.abs(h.x-x)<=110)){notifySpecial(f,bilingual('주변에 복원할 땅이 없어요','No nearby damage'));return}
   if(link.live)link.cuts.push(['life',x]);
   healLand(x);
   for(const t of match.fighters)if(t.hp&&!t.puff&&!t.toss&&t.growingOn===undefined&&solid(t.x,t.y-1)){
     while(t.y>0&&solid(t.x,t.y-1))t.y--;
     settleChassis(t);
   }
 }else{
   if(f.cloaked)return;
   f.cloaked=true;f.cloakTurns=2;
   if(link.internet)link.lastSent=-Infinity;
   // Discard a solution the AI may already have worked out before hiding.
   if(isCPU()&&phase==='aim'&&other()===f&&aiPlan){
     Object.assign(aiPlan,{label:bilingual('탐색 중','Searching'),next:Infinity,steps:0,checks:1,
       angle:Math.round(rand(22,78)),power:Math.round(rand(30,95))});
   }
 }
 if(prize)delete f.prize;else f.bag[kind]--;
 if(!f.cloaked)notifySpecial(f,shortItemNames[kind]);
 sync();
}
function notifySpecial(f,text){marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.bodyY-35,text,t:1.6})}
function drawBridges(){
 for(const b of bridges){
   ctx.save();ctx.lineWidth=1.65;
   const colors=['#ff4967','#ff9b37','#ffeb47','#66f07b','#3ae3ff','#5878ff','#bb66fa'];
   colors.forEach((c,j)=>{
     ctx.strokeStyle=c;ctx.beginPath();
     for(let x=b.x;x<=b.end;x+=2)ctx.lineTo(x,spanY(b,x)+j*1.45);
     ctx.lineTo(b.end,b.to+j*1.45);ctx.stroke();
   });
   ctx.fillStyle='#fff';
   for(let x=b.x+5;x<b.end;x+=12){const y=spanY(b,x);ctx.globalAlpha=.55+.45*Math.sin(clock*4+x);ctx.fillRect(x-2,y,5,1);ctx.fillRect(x,y-2,1,5)}
   ctx.restore();
 }
}
function bloomEffects(){
 for(const p of repairs){
   const age=clock-p.start;
   if(!p.life||age<0||age>2)continue;
   ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=Math.min(1,2-age);
   for(let i=-2;i<=2;i++){
     const y=-5-((age*21+Math.abs(i)*7)%30);
     ctx.fillStyle='#ffed7a';ctx.fillRect(i*7,y,1.7,1.7);
     ctx.fillStyle='#fff8dd';ctx.beginPath();ctx.arc(i*6,-3,2,0,Math.PI*2);ctx.fill();
     ctx.fillStyle='#ffa625';ctx.fillRect(i*6-1,-4,2,2);
   }
   ctx.restore();
 }
}
