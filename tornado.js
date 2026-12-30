'use strict';
const TORNADO_INTERVAL=150, TORNADO_LIFETIME=10, TOSS_SECONDS=1.1;
const TORNADO_SCALE=1.5;
let tornadoCount=-1, tornadoWave=null;

function waveSize(at){
 return tornadoCount>=0?tornadoCount:(Math.round(at/TORNADO_INTERVAL)%2?2:3);
}
function planVortices(count){
 if(!count)return [];
 const vortices=[];
 for(let i=0;i<count;i++){
   const x=12+(i+Math.random())*(worldWidth-24)/count;
   vortices.push({x,dir:Math.random()<.5?-1:1,speed:rand(16,24)});
 }
 if(aiMode()){
   // Keep at least one real funnel inside the current view, even on large maps.
   const w=viewport().w,center=clamp(camX,w/2,worldWidth-w/2);
   if(!vortices.some(v=>Math.abs(v.x-center)<w*.36)){
     const closest=vortices.reduce((a,b)=>Math.abs(a.x-center)<Math.abs(b.x-center)?a:b);
     closest.x=clamp(center+rand(-.25,.25)*w,12,worldWidth-12);
   }
 }
 return vortices;
}

function startTornadoWave(start,vortices){
 if(!vortices.length)return;
 tornadoWave={start,vortices};
 sync();
}

function tornadoLanding(f,preferred,origin){
 // Search outwards from the intended landing, including the opposite bank.
 // A tank can rest on its central contact even if one tread overhangs a ledge.
 const aim=clamp(Math.round(preferred),12,worldWidth-12);
 let shortHop=null;
 for(let delta=0;delta<worldWidth;delta++){
   if(delta>220&&shortHop)return shortHop;
   for(const x of delta?[aim+delta,aim-delta]:[aim]){
     if(x<12||x>worldWidth-12)continue;
     const shift=Math.abs(x-origin);
     if(shift<1)continue;
     const y=support(x);
     if(y>=WORLD_HEIGHT)continue;
     if(match.fighters.some(other=>other!==f&&other.hp>0&&(
       (Math.abs(other.x-x)<25&&Math.abs(other.bodyY-y)<28)||
       (other.toss&&Math.abs(other.toss.toX-x)<25&&Math.abs(other.toss.toY-y)<28))))continue;
     if(shift>=96)return {x,y};
     if(!shortHop||shift>Math.abs(shortHop.x-origin))shortHop={x,y};
   }
 }
 return shortHop;
}

function tossTank(f,v){
 // Shields absorb damage, not forced displacement.
 delete f.growingOn;
 const distance=rand(160,232);
 const edge=f.x+v.dir*distance;
 const preferred=edge<12||edge>worldWidth-12?f.x-v.dir*distance:edge;
 const target=tornadoLanding(f,preferred,f.x)||{x:f.x,y:f.y};
 f.toss={start:battleAge,fromX:f.x,fromY:f.bodyY,toX:target.x,toY:target.y,
   lift:Math.min(100,55+Math.abs(target.x-f.x)*.32)};
 if(f===actor()){held=0;aimStarted=null}
 effects.play('air',.4,1.15,soundPan(f.x));
 sync();
}

function landToss(f){
 const t=f.toss,target=tornadoLanding(f,t.toX,t.fromX);
 delete f.toss;
 f.tossReadyAt=battleAge+.5;
 // If the destination was destroyed in flight, settle on surviving ground.
 f.x=target?target.x:Math.round(t.fromX);
 f.y=target?target.y:support(f.x);
 if(f.y>=WORLD_HEIGHT){f.hp=0;return}
 if(f.puff){
   f.puff.base=f.y;f.puff.start=battleAge;
   f.bodyY=f.y;f.tilt=0;
 }else settleChassis(f);
}

function updateTornadoes(before){
 if(Math.floor(before/TORNADO_INTERVAL)<Math.floor(battleAge/TORNADO_INTERVAL)){
   const start=battleAge-battleAge%TORNADO_INTERVAL;
   startTornadoWave(start,takeHazardPlan('tornado',start,waveSize(start),()=>planVortices(waveSize(start))));
 }
 let landed=false;
 for(const f of match.fighters){
   if(!f.toss)continue;
   if(!f.hp){delete f.toss;continue}
   const t=f.toss,p=clamp((battleAge-t.start)/TOSS_SECONDS,0,1);
   if(p>=1){landToss(f);landed=true;continue}
   f.x=t.fromX+(t.toX-t.fromX)*p;
   f.y=f.bodyY=t.fromY+(t.toY-t.fromY)*p-4*t.lift*p*(1-p);
 }
 if(landed){
   if(phase==='aim'&&(!actor().hp||battleDecided())){finishTurn();return}
   sync();
 }
 if(!tornadoWave)return;
 if(battleAge-tornadoWave.start>=TORNADO_LIFETIME){tornadoWave=null;sync();return}
 const dt=Math.min(.15,battleAge-Math.max(before,tornadoWave.start));
 for(const v of tornadoWave.vortices){
   const next=v.x+v.dir*v.speed*dt;
   if(next<12||next>worldWidth-12)v.dir*=-1;
   v.x=clamp(next,12,worldWidth-12);
   let touching=0;
   for(const [seat,f] of match.fighters.entries()){
     const bit=1<<seat;
     if(!f.hp)continue;
     if(f.toss){touching|=(v.contacts||0)&bit;continue}
     const radius=tornadoRadius(f.bodyY-12);
     if(!radius||Math.abs(f.x-funnelCenter(v,f.bodyY-12))>radius+17)continue;
     // A continuous overlap triggers once. A new contact can launch the tank again.
     if((v.contacts||0)&bit){touching|=bit;continue}
     if(battleAge<(f.tossReadyAt||0))continue;
     touching|=bit;
     tossTank(f,v);
   }
   v.contacts=touching;
 }
}

// World y decreases with altitude. The column has no upper altitude limit.
function tornadoRadius(y){
 if(y>WORLD_HEIGHT)return 0;
 return TORNADO_SCALE*(9+6*clamp((WORLD_HEIGHT-y)/WORLD_HEIGHT,0,1));
}

function bendShotInTornado(shot,dt){
 if(!tornadoWave)return;
 // Sample halfway through this step so fast shots also feel the narrow tip.
 const x=shot.x+shot.vx*dt*.5,y=shot.y+shot.vy*dt*.5;
 const radius=tornadoRadius(y);
 if(!radius)return;
 let strength=0,direction=0;
 for(const v of tornadoWave.vortices){
   const offset=Math.abs(x-funnelCenter(v,y))/radius;
   if(offset>=1)continue;
   const localStrength=1-offset*.8;
   // Overlapping funnels do not multiply the acceleration.
   if(localStrength>strength){strength=localStrength;direction=v.dir}
 }
 shot.vx+=direction*260*strength*dt;
 shot.vy-=320*strength*dt;
}

// The same moving spine drives the vapor, tank contacts and airborne shots.
function funnelCenter(v,y){
 const phase=(battleAge-tornadoWave.start)*1.8+v.speed;
 return v.x+v.dir*(7*Math.sin(y*.032+phase)+2*Math.sin(y*.067-phase));
}

// Two seamless, diagonally streaked vapor layers. Build once, then scroll in world space.
let vaporLayers;
function vaporTexture(wisps){
 const tile=document.createElement('canvas');
 tile.width=112;tile.height=512;
 const paint=tile.getContext('2d'),image=paint.createImageData(112,512);
 for(let y=0;y<256;y++){
   for(let x=0;x<112;x++){
     const u=x/56-1,phase=y*Math.PI/128;
     const twist=phase*7+u*5+Math.sin(phase*3-u*2)*.8;
     const noise=.5+.23*Math.sin(twist)+.14*Math.sin(twist*3+phase*2)
       +.08*Math.sin(phase*49+u*24)+.05*Math.cos(phase*83-u*57);
     const edge=1-Math.abs(u+.055*Math.sin(phase*5));
     const density=clamp((edge-.18+noise*.25)*3,0,1);
     const light=clamp(.34-u*.46+noise*.42-.18*Math.cos(u*4),0,1);
     const index=(y*112+x)*4;
     image.data[index]=wisps?224:24+185*light;
     image.data[index+1]=wisps?238:41+179*light;
     image.data[index+2]=wisps?250:67+167*light;
     image.data[index+3]=wisps?150*noise*noise*clamp(edge*3,0,1):230*density;
   }
 }
 image.data.copyWithin(112*256*4,0,112*256*4);
 paint.putImageData(image,0,0);
 return tile;
}
function stormPuff(x,y,rx,ry,color){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const haze=ctx.createRadialGradient(0,0,0,0,0,1);
 haze.addColorStop(0,color);haze.addColorStop(1,'rgba(36,49,64,0)');
 ctx.fillStyle=haze;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function drawDebris(v,base,age){
 const root=funnelCenter(v,base);
 stormPuff(root,base-4,39,13,'#6b4937d9');
 for(let i=0;i<30;i++){
   const p=(age*(.52+i%4*.096)+i*.618)%1;
   const y=base-p*(i%3?48:84),a=age*8*v.dir+i*7.1;
   const x=funnelCenter(v,y)+Math.sin(a)*(11+19*(1-p));
   if(i<10){
     stormPuff(x,base-3-p*14,12,5+p*5,i%2?'#c5976dbb':'#88654abd');
   }else{
     ctx.save();ctx.translate(x,y);ctx.rotate(a+p*4);ctx.globalAlpha*=1-p*p;
     ctx.fillStyle=i%4===0?'#9cbe42':i%2?'#77503d':'#c79560';
     ctx.beginPath();ctx.ellipse(0,0,i%4===0?2.8:1.6,.85,0,0,Math.PI*2);ctx.fill();
     ctx.restore();
   }
 }
}
function drawTornadoes(left,top,w,h){
 if(!tornadoWave)return;
 const bottom=top+h;
 if(bottom<=top)return;
 vaporLayers??=[vaporTexture(false),vaporTexture(true)];
 const age=battleAge-tornadoWave.start;
 const cloudY=top+Math.min(22,h*.08);
 ctx.save();
 ctx.globalAlpha=clamp(Math.min(.25+age*4,(TORNADO_LIFETIME-age)*4),0,1);
 for(const v of tornadoWave.vortices){
   if(v.x<left-124||v.x>left+w+124)continue;
   let base=0;
   while(base<WORLD_HEIGHT&&!solid(funnelCenter(v,base),base))base++;
   const center=funnelCenter(v,cloudY);
   stormPuff(center,cloudY-18,145,54,'#11263ce6');
   for(let i=0;i<12;i++){
     const a=i*2.4+age*v.dir*.8;
     stormPuff(center+Math.sin(a)*(38+i*4),cloudY-15+Math.cos(a)*9,
       39,16+i%3*4,i%3?'#263a51bd':'#8296aace');
   }
   ctx.save();
   ctx.strokeStyle='#ddeffff0';ctx.lineWidth=.55;ctx.globalAlpha*=.46;
   ctx.beginPath();
   for(let i=0;i<48;i++){
     const p=(i*.618+age*1.2)%1;
     const x=center+Math.sin(i*47)*104+p*v.dir*30,y=cloudY+p*(bottom-cloudY);
     ctx.moveTo(x,y);ctx.lineTo(x+v.dir*3,y+8);
   }
   ctx.stroke();ctx.restore();
   // Surface contact adds dust, but never clips or dims the full-height funnel.
   for(let y=Math.floor(top);y<bottom;y+=2){
     const x=funnelCenter(v,y);
     const flare=1+1.45*Math.exp(-Math.abs(y-cloudY)/23);
     const radius=tornadoRadius(Math.min(WORLD_HEIGHT,y))*flare*(1+.045*Math.sin(y*.16+age*8));
     for(let layer=0;layer<2;layer++){
       const row=((y+age*(layer?109:64)+v.speed*21)%256+256)%256;
       const half=radius*(layer?1.46:1.12);
       ctx.drawImage(vaporLayers[layer],0,row,112,2,x-half,y,half*2,2.15);
     }
   }
   if(base<WORLD_HEIGHT&&base>=top&&base<bottom+85)drawDebris(v,base,age);
 }
 ctx.restore();
}
