'use strict';
// Tank sprites share this world-space height, irrespective of screen resolution.
const TANK_HEIGHT=34,BRANCH_REACH=26,BAOBAB_HP=80;
let baobabs=[];

function liftProgress(start,now){
 const t=clamp((now-start)/.8,0,1);
 return t*t*(3-2*t);
}
function crownY(tree,now=battleAge){
 return tree.base-Math.round(2*TANK_HEIGHT*liftProgress(tree.start,now));
}
function branchFloor(x,start){
 let nearest=bridgeFloor(x,start);
 for(const tree of baobabs){
   if(Math.abs(x-tree.x)>BRANCH_REACH)continue;
   const y=crownY(tree);
   if(start<=y+3)nearest=Math.min(nearest,Math.max(y,start));
 }
 return nearest;
}
function isSeed(k){return k.kind==='baobab'||k.kind==='dandelion'}
// Measure a grounded item's base against both the centre track contact and
// the inclined tread. The rendered chassis can bridge a hole above f.y.
function touchesTreads(f,k){
 if(!k.landed||f.toss||f.puff||f.growingOn!==undefined)return false;
 const dx=k.x-f.x,dy=k.y+5-f.y,reach=halfTrack*bodyScale(f)+8;
 if(Math.abs(dx)>reach)return false;
 if(Math.abs(dy)<=12)return true;
 const c=Math.cos(f.tilt),s=Math.sin(f.tilt);
 return Math.abs(dx*c+dy*s)<=reach&&Math.abs(dy*c-dx*s)<=10;
}
function touchesSupply(f,k){
 if(!(f.hp>0)||Math.abs(k.x-f.x)>48)return false;
 if(k.landed&&!solid(k.x,k.y+5))return false;
 if(touchesTreads(f,k))return true;
 if(isSeed(k)||k.kind==='mine')return false;
 // Use the sprite's rotated body for supplies above the treads and for
 // intercepting a descending parcel, including a boss-sized chassis.
 const dx=k.x-f.x,dy=k.y-(k.landed?6:8)-f.bodyY;
 const c=Math.cos(f.tilt),s=Math.sin(f.tilt),size=bodyScale(f);
 const localY=dy*c-dx*s;
 return Math.abs(dx*c+dy*s)<=15*size+7&&localY>=-27*size-(k.landed?10:14)&&localY<=2;
}
function takeSeed(f,kind){
 if(kind==='baobab'){
   const id=(baobabs.at(-1)?.id??-1)+1;
   f.growingOn=id;
   baobabs.push({id,x:f.x,base:f.y,start:battleAge,hp:BAOBAB_HP});
 }else{
   f.puff={base:f.y,start:battleAge,finalTurn:false};
 }
 f.bodyY=f.y;f.tilt=0;
 if(f===actor())held=0;
 marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.y-26,text:kind==='baobab'?uiText('바오밥 발판'):uiText('민들레 비행'),t:1.5});
}
function updateSeedLifts(before){
 for(const tree of baobabs){
   if(before>=tree.start+.8)continue;
   const from=crownY(tree,before),to=crownY(tree);
   for(const f of match.fighters){
     if(!f.hp||f.toss||f.puff||f.growingOn!==undefined||Math.abs(f.x-tree.x)>BRANCH_REACH||Math.abs(f.y-from)>1)continue;
     f.y=to;settleChassis(f);
   }
 }
 for(const f of match.fighters){
   if(!f.hp||f.toss)continue;
   if(f.growingOn!==undefined){
     const tree=baobabs.find(tree=>tree.id===f.growingOn);
     f.y=f.bodyY=crownY(tree);
     if(battleAge>=tree.start+.8){delete f.growingOn;settleChassis(f);sync()}
   }else if(f.puff){
     f.y=f.bodyY=f.puff.base-3*TANK_HEIGHT*liftProgress(f.puff.start,battleAge);
   }
 }
}
// Both the shell and its blast use the same silhouette as the growing tree.
const baobabWood=[[-16,0],[-10,-9],[-9,-27],[-7,-36],[-19,-48],[-23,-55],[-19,-56],[-14,-49],[-5,-44],[-4,-56],[0,-59],[2,-44],[12,-49],[18,-58],[22,-55],[17,-45],[7,-35],[10,-23],[11,-8],[17,0],[6,-2],[0,0],[-5,-2]];
const baobabLeaves=[[-26,-68],[26,-68],[29,-64],[31,-60],[30,-55],[26,-53],[22,-54],[20,-50],[14,-49],[9,-51],[5,-47],[-2,-46],[-8,-49],[-14,-47],[-19,-50],[-20,-53],[-26,-52],[-30,-55],[-31,-60],[-29,-65]];
function baobabDistance(tree,x,y,reach){
 const height=tree.base-crownY(tree),dx=x-tree.x,dy=y-tree.base;
 if(height<=0||Math.abs(dx)>31+reach||dy>reach||dy< -height-reach)return Infinity;
 const scale=height/(2*TANK_HEIGHT);
 let closest=Infinity;
 for(const shape of [baobabLeaves,baobabWood]){
   let inside=false;
   for(let i=0,j=shape.length-1;i<shape.length;j=i++){
     const ax=shape[j][0],ay=shape[j][1]*scale,bx=shape[i][0],by=shape[i][1]*scale;
     if((ay>dy)!==(by>dy)&&dx<(bx-ax)*(dy-ay)/(by-ay)+ax)inside=!inside;
     const ex=bx-ax,ey=by-ay,t=clamp(((dx-ax)*ex+(dy-ay)*ey)/(ex*ex+ey*ey),0,1);
     closest=Math.min(closest,(dx-ax-t*ex)**2+(dy-ay-t*ey)**2);
   }
   if(inside)return 0;
 }
 return Math.sqrt(closest);
}
function damageBaobabs(x,y,radius,damage){
 baobabs=baobabs.filter(tree=>{
   const distance=baobabDistance(tree,x,y,radius);
   if(distance>=radius)return true;
   const amount=Math.min(tree.hp,Math.max(1,Math.round(damage*(1-.64*distance/radius))));
   tree.hp-=amount;
   marks.push({x:tree.x,y:crownY(tree)-7,text:tree.hp?uiText('나무 −')+amount:uiText('나무 파괴'),t:1.4});
   if(tree.hp)return true;
   for(const f of match.fighters)if(f.growingOn===tree.id)delete f.growingOn;
   return false;
 });
}
function botanicalShape(g,points,fill,edge){
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1.5;g.lineJoin='round';g.stroke()}
}
function botanicalOval(g,x,y,rx,ry,angle,color){
 g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fillStyle=color;g.fill();
}
// Each spoke ends in a three-filament tuft so the floating seed also reads at icon size.
function seedParasol(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/21,r/21);g.lineCap='round';
 for(let i=0;i<11;i++){
   const a=Math.PI*(1.04+i*.092),len=i%2?19:21,tx=Math.cos(a)*len,ty=Math.sin(a)*len*.82;
   g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(tx*.56,ty*.26,tx,ty);g.lineWidth=1.8;g.strokeStyle='#487889';g.stroke();
   g.lineWidth=.9;g.strokeStyle='#e1ffef';g.stroke();
   g.save();g.translate(tx,ty);g.rotate(a+Math.PI/2);
   for(const lean of [-.7,0,.7]){
     g.save();g.rotate(lean);botanicalOval(g,0,-2.3,1.2,3.3,0,'#f8fff0');g.restore();
   }
   g.restore();
 }
 botanicalOval(g,0,2,2.6,2,0,'#ffdb82');g.restore();
}
function drawBotanicalBadge(g,kind,x,y,size){
 g.save();g.translate(x,y);g.scale(size/32,size/32);
 const seed=kind==='baobab';
 botanicalOval(g,0,0,15,15,0,'#203f49');
 botanicalOval(g,0,-.7,13.6,13.6,0,seed?'#8cb98a':'#92c6ca');
 botanicalOval(g,0,0,12.2,12.2,0,seed?'#31594f':'#345c72');
 if(seed){
   botanicalOval(g,-1,4.1,5.2,6.3,.52,'#523c39');botanicalOval(g,-1,3.5,4,5.6,.52,'#cf9462');
   botanicalOval(g,-1.7,2.4,1.4,3.4,.47,'#ffe0a0');
   botanicalShape(g,[[-1,-1],[-3,-5],[-8,-7],[-6,-3]],'#a6d57d');
   botanicalShape(g,[[0,0],[1,-6],[5,-9],[10,-9],[8,-4],[4,-2]],'#bce991','#396748');
 }else{
   g.save();g.rotate(.30);g.strokeStyle='#f5dc9d';g.lineWidth=1.2;
   g.beginPath();g.moveTo(0,-1);g.lineTo(0,6);g.stroke();botanicalOval(g,0,7,1.8,3.5,0,'#eab16c');
   seedParasol(g,0,-1,9);g.restore();
 }
 g.restore();
}
function drawPrizeIcon(g,kind,x,y,size){
 if(art[kind]){
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(art[kind],x-size/2,y-size/2,size,size);g.restore();return;
 }
 if(kind==='barrier'){
   g.save();g.translate(x,y);g.scale(size/32,size/32);
   botanicalShape(g,[[0,-13],[11,-9],[10,2],[7,8],[0,13],[-7,8],[-10,2],[-11,-9]],'#1899bb','#c1fbff');
   botanicalShape(g,[[0,-9],[7,-7],[6,2],[0,8]],'#85e9ff');
   g.restore();
 }else if(kind==='baobab'||kind==='dandelion')drawBotanicalBadge(g,kind,x,y,size);
}
function drawSeedPickup(kind){drawBotanicalBadge(ctx,kind,0,-4,23)}
function drawBaobabs(){
 for(const tree of baobabs){
   const height=tree.base-crownY(tree);
   if(!height)continue;
   ctx.save();ctx.translate(tree.x,tree.base);ctx.scale(1,height/(2*TANK_HEIGHT));
   const img=art.tree,split=Math.round(img.height*.48);
   ctx.drawImage(img,0,0,img.width,split,-32,-69,64,24);
   ctx.drawImage(img,0,split,img.width,img.height-split,-32,-45.3,64,46.3);
   if(tree.hp<BAOBAB_HP){
     ctx.beginPath();ctx.moveTo(4,-33);ctx.lineTo(0,-29);ctx.lineTo(2,-27);ctx.lineTo(-1,-21);
     ctx.strokeStyle='#624744';ctx.lineWidth=1.4;ctx.stroke();
     ctx.fillStyle='#19383c';ctx.fillRect(-13,-17,26,4);
     ctx.fillStyle=tree.hp>BAOBAB_HP/2?'#bce983':'#ffc877';ctx.fillRect(-12,-16,24*tree.hp/BAOBAB_HP,2);
   }
   ctx.restore();
 }
}
// Cache the fine filaments once, then sway the whole seed head in world space.
let puffArt;
function puffSprite(){
 if(puffArt)return puffArt;
 const tile=document.createElement('canvas');tile.width=tile.height=384;
 const g=tile.getContext('2d'),tau=2*Math.PI;
 g.translate(192,192);g.scale(6,6);g.lineCap='round';
 const haze=g.createRadialGradient(0,0,0,0,0,32);
 ['#fff8dded','#ab9af4cf','#d7d6ffce','#ffffff00'].forEach((c,i)=>haze.addColorStop([0,.44,.81,1][i],c));
 g.fillStyle=haze;g.fillRect(-32,-32,64,64);
 for(let i=0;i<96;i++){
   const r=i<48?26+Math.sin(i*47):9+15*Math.sqrt((i-48)/48);
   g.save();g.rotate(i<48?i*tau/48:i*2.39996);
   g.strokeStyle=i<48?'#eeeaffc9':'#ffffffa0';g.lineWidth=.37;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.58,Math.cos(i)*1.1,r,0);g.stroke();
   g.strokeStyle='#ffffff';g.lineWidth=.32;g.beginPath();
   for(let j=-6;j<=6;j++){
     const a=j*.26;
     g.moveTo(r,0);g.quadraticCurveTo(r+1.5,Math.sin(a),r+4*Math.cos(a),4*Math.sin(a));
   }
   g.stroke();g.restore();
 }
 const core=g.createRadialGradient(-.6,-.7,.1,0,0,2.2);
 core.addColorStop(0,'#fff');core.addColorStop(.5,'#ffdb52');core.addColorStop(1,'#b86412');
 g.fillStyle=core;g.beginPath();g.arc(0,0,2.1,0,tau);g.fill();
 return puffArt=tile;
}
function puffHeight(f){return 37*bodyScale(f)+65}
function drawPuff(f){
 const swing=Math.sin(clock*1.8+f.x*.03)*3,cy=32-puffHeight(f)+Math.sin(clock*2)*1.1;
 ctx.save();ctx.translate(f.x,f.bodyY);
 ctx.drawImage(puffSprite(),swing-32,cy-32,64,64);
 for(const side of [-1,1]){
   const x=side*13*bodyScale(f),top=swing+side*13;
   ctx.beginPath();ctx.moveTo(top,cy+24);ctx.quadraticCurveTo(x+side*3+swing*.5,cy+36,x,-8*bodyScale(f));
   ctx.strokeStyle='#874319';ctx.lineWidth=1.6;ctx.stroke();
   ctx.strokeStyle='#ffdf73';ctx.lineWidth=.85;ctx.stroke();
   ctx.beginPath();ctx.arc(top,cy+24,1.35,0,Math.PI*2);ctx.fillStyle='#ffce45';ctx.fill();
 }
 ctx.restore();
}
