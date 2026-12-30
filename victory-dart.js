'use strict';

const dartItems=[
 {kind:'barrier',name:uiText('보호막'),color:'#206583'},
 {kind:'heal',name:uiText('구급약'),color:'#326d54'},
 {kind:'double',name:uiText('더블샷'),color:'#745390'},
 {kind:'jump',name:uiText('탱크 점프'),color:'#425f96'},
 {kind:'baobab',name:uiText('바오밥나무씨'),color:'#797030'},
 {kind:'dandelion',name:uiText('민들레홀씨'),color:'#327581'},
 {kind:'bridge',name:gameLanguage==='ko'?'무지개다리':'Rainbow bridge',color:'#545cc0'},
 {kind:'cloak',name:gameLanguage==='ko'?'카멜레온':'Chameleon',color:'#387738'},
 {kind:'life',name:gameLanguage==='ko'?'생명의 씨앗':'Life seed',color:'#846c29'}
];
const fullCircle=2*Math.PI;
const dartFlights=new WeakMap();
let dartView=null;

// Every connected seat, including an eliminated player, gets one independent
// roll. Only the host accepts shots, resolves the wheel and assigns rewards.
const prizeWait=15000,prizeReveal=3000;
function networkDarts(winner){
 const entries=match.fighters.map((_,seat)=>link.internet?.peers?.[seat]?.left?null:{
   seat,base:Math.random()*fullCircle,spin:4.8+Math.random()*1.5
 });
 return {winner,entries,started:performance.now(),stage:'aim'};
}
function dartPose(entry,age){
 const t=entry.shotAt==null?0:clamp((age-entry.shotAt)/entry.duration,0,1);
 const angle=(entry.base+entry.spin*(entry.shotAt??age)/1000+
   (entry.travel||0)*(t+.22*t*(1-t)))%fullCircle;
 return {seat:entry.seat,angle,duration:1,flight:t,
   stage:entry.prize?'won':entry.shotAt==null?'aim':'flight'};
}
function shootForSeat(seat,auto=false,now=performance.now()){
 const batch=match?.dart,entry=batch?.entries?.[seat];
 if(guest()||phase!=='end'||!entry||entry.shotAt!=null||batch.stage!=='aim'||
    link.internet?.peers?.[seat]?.left)return;
 const age=Math.max(0,now-batch.started);
 entry.shotAt=Math.min(prizeWait,age);
 entry.auto=auto||age>=prizeWait;
 entry.travel=(.65+Math.random())*fullCircle;
 entry.duration=760+Math.random()*180;
 link.lastSent=-Infinity;
}
function tickNetworkDarts(batch,now){
 if(guest()||batch.stage==='won')return;
 const age=now-batch.started;
 let ready=true;
 for(const e of batch.entries){
   if(!e)continue;
   if(link.internet?.peers?.[e.seat]?.left){batch.entries[e.seat]=null;continue}
   if(e.prize)continue;
   if(e.shotAt==null&&age>=prizeWait)shootForSeat(e.seat,true,now);
   if(e.shotAt==null||age<e.shotAt+e.duration){ready=false;continue}
   e.prize=dartHit(dartPose(e,age).angle).kind;
   link.lastSent=-Infinity;
 }
 if(ready){
   batch.stage='won';batch.doneAt=age;nextMapAt=now+prizeReveal;
   link.lastSent=-Infinity;
 }
}
function assignDartRewards(fighters,reward){
 if(!reward)return;
 const entries=reward.entries||[reward];
 for(const entry of entries){
   if(!entry||!fighters[entry.seat]?.hp||!dartItems.some(i=>i.kind===entry.prize))continue;
   fighters[entry.seat].prize=entry.prize;
 }
}
function myDartClick(){
 const d=match?.dart,seat=mySeat(),e=d?.entries?.[seat],v=dartView;
 if(!v||!e||loadingMap||phase!=='end')return;
 if(d.stage==='won'){
   if(!guest()&&nextMapAt===null)startNextMap();
   return;
 }
 if(e.shotAt!=null||v.sent)return;
 const button=$('dartShoot');
 v.sent=true;button.disabled=true;
 if(!guest()){shootForSeat(seat);return}
 // The host determines the seat from the authenticated connection, never
 // from client-supplied prize data. Same-epoch retries are idempotent.
 try{transmit({kind:'dart',epoch:link.epoch,turn:link.turn})}
 catch{v.sent=false;button.disabled=false}
}
function openNetworkDarts(batch,seat){
 const t=bilingual;
 $('close').hidden=true;
 dialog(t('개인 보상 다트','Personal prize wheel'),`
   <div class="prizeRound">
     <canvas id="dartBoard" width="820" height="610" role="img" aria-label="${t('아이템 9종이 있는 회전 다트판','Spinning wheel with nine items')}"></canvas>
     <div class="prizeSide">
       <div class="prizePlayer"><b id="dartPlayer"></b><span id="dartWinner"></span></div>
       <div class="prizeMessage" role="status"><canvas id="dartIcon" width="92" height="92" hidden aria-hidden="true"></canvas>
         <div><b id="dartResult"></b><p id="dartHint"></p></div>
       </div>
       <div class="prizeProgress"><span id="dartCount"></span><strong id="dartClock"></strong></div>
       <button type="button" class="modalAction" id="dartShoot"></button>
     </div>
   </div>`);
 $('dartPlayer').textContent=tag(seat)+' · '+fighterName(seat);
 $('dartWinner').textContent=batch.winner<0?uiText('무승부'):mode==='squads'?(enemyOf(batch.winner,seat)?t('상대 팀 승리','Opposing team won'):t('우리 팀 승리','Your team won')):batch.winner===seat?t('나의 승리','You won'):tag(batch.winner)+t(' 승리',' won');
 $('dartShoot').onclick=myDartClick;
 dartView={board:$('dartBoard'),sent:false,stage:null,offset:batch.offset??0};
}
function presentNetworkDarts(batch){
 const seat=mySeat(),e=batch.entries[seat],t=bilingual;
 if(!e)return;
 if(!dartView)openNetworkDarts(batch,seat);
 const v=dartView;
 // Animate from a local clock between snapshots; a late packet cannot
 // roll a wheel backwards. Use the host's final angle on confirmation.
 const age=Math.max(0,performance.now()-v.offset-batch.started);
 const pose=dartPose(e,e.prize?e.shotAt+e.duration:age);
 const done=batch.stage==='won',retry=done&&!guest()&&nextMapAt===null&&!loadingMap;
 const state=retry?'retry':e.prize?'won':e.shotAt!=null?'flight':v.sent?'sent':'aim';
 const entries=batch.entries.filter(Boolean),count=entries.filter(p=>p.prize).length;
 const secs=Math.max(0,Math.ceil(((done?batch.doneAt+prizeReveal:prizeWait)-age)/1000));
 if(state!==v.stage||v.complete!==done){
   const button=$('dartShoot'),item=dartItems.find(i=>i.kind===e.prize),icon=$('dartIcon');
   const won=!!item,aim=state==='aim';
   icon.hidden=!won;
   if(won)drawPrizeIcon(icon.getContext('2d'),item.kind,46,46,92);
   $('dartResult').textContent=won?item.name+t(' 획득!',' won!'):aim?t('내 아이템을 뽑아 보세요','Win your item'):t('다트 발사 중…','Spinning…');
   $('dartHint').textContent=won?(e.auto?t('자동 발사 · ','Auto · '):'')+t('다음 판 내 아이템 칸에 지급돼요.','Look for the star in your inventory next match.'):
      t('승패와 관계없이 한 명당 한 번씩 쏴요.','Everyone gets one shot, win or lose.');
   button.textContent=retry?t('다음 판 다시 열기','Retry next map'):aim?t('내 다트 쏘기','Shoot my dart'):
     !won?t('결과 확인 중…','Waiting for result…'):done?t('다음 판 준비 중','Next match…'):t('다른 참가자 대기 중','Waiting for others…');
   button.disabled=!aim&&!retry;
   if(aim)button.focus({preventScroll:true});
   v.stage=state;v.complete=done;
 }
 if(v.secs!==secs||v.count!==count||v.total!==entries.length||v.done!==done){
   $('dartCount').textContent=t('보상 확정 ','Prizes ')+count+' / '+entries.length;
   $('dartClock').textContent=done?(secs?t(secs+'초 후 다음 판','Next in '+secs+'s'):t('전장 준비 중','Loading…')):
     secs?t(secs+'초 후 자동 발사','Auto in '+secs+'s'):t('보상 확인 중','Resolving…');
   v.secs=secs;v.count=count;v.total=entries.length;v.done=done;
 }
 if(!v.fixed){drawDartBoard(v.board,pose);v.fixed=!!e.prize}
}

function winningDart(seat){
 if(link.live)return networkDarts(seat);
 if(seat<0||(aiMode()&&enemyOf(0,seat)))return null;
 return {seat:aiMode()?0:seat,angle:Math.random()*fullCircle,stage:'aim',spin:4.8+Math.random()*1.5,flight:0};
}
function controlsDart(dart){return !link.live||dart.seat===mySeat()}
function fireDart(dart){
 if(guest()||dart!==match.dart||dart.entries||dart.stage!=='aim')return;
 dartFlights.set(dart,{start:dart.angle,travel:(.65+Math.random())*fullCircle});
 dart.duration=.76+Math.random()*.18;
 dart.stage='flight';dart.flight=0;
 effects.playShell(factionOf(match.fighters[dart.seat].id)?'fire':'air',.65,1.1,0);
}
function dartHit(angle){
 const local=(Math.PI/2-angle+fullCircle)%fullCircle;
 return dartItems[Math.floor(local/fullCircle*dartItems.length)%dartItems.length];
}
function tickDart(dart,dt){
 if(dart.stage==='aim')dart.angle=(dart.angle+dt*dart.spin)%fullCircle;
 if(dart.stage!=='flight')return;
 const path=dartFlights.get(dart);
 dart.flight=Math.min(dart.duration,dart.flight+dt);
 const t=dart.flight/dart.duration;
 dart.angle=(path.start+path.travel*(t+.22*t*(1-t)))%fullCircle;
 if(t<1)return;
 dartFlights.delete(dart);
 dart.prize=dartHit(dart.angle).kind;dart.stage='won';
 nextMapAt=performance.now()+3000;
}
function drawDartBoard(board,dart){
 const g=board.getContext('2d'),x=164,y=100,r=92,targetY=y+r*.72;
 g.save();g.scale(board.width/328,board.height/244);
 g.fillStyle='#102e40';g.fillRect(0,0,328,244);
 for(let i=0;i<dartItems.length;i++){
   const item=dartItems[i],start=dart.angle+i*fullCircle/dartItems.length,end=start+fullCircle/dartItems.length;
   g.beginPath();g.moveTo(x,y);g.arc(x,y,r,start,end);g.closePath();g.fillStyle=item.color;g.fill();
   g.strokeStyle='#183941';g.lineWidth=2;g.stroke();
   const a=(start+end)/2,tx=x+Math.cos(a)*r*.65,ty=y+Math.sin(a)*r*.65;
   drawPrizeIcon(g,item.kind,tx,ty-5,24);
   g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(item.name,tx,ty+15,38);
 }
 g.strokeStyle='#ead5a0';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,fullCircle);g.stroke();
 g.fillStyle='#f2cf70';g.beginPath();g.arc(x,y,6,0,fullCircle);g.fill();
 g.strokeStyle='#fff8d9';g.lineWidth=2;g.beginPath();g.arc(x,targetY,6,0,fullCircle);g.stroke();
 const fighter=match.fighters[dart.seat],natural=factionOf(fighter.id)===0;
 if(dart.stage!=='aim'){
   const t=dart.stage==='won'?1:Math.min(1,dart.flight/dart.duration);
   const py=204+(targetY-204)*t;
   if(natural){
     const cell=art.ammo.width/2;g.save();g.translate(x,py);g.rotate(-Math.PI/2);
     g.drawImage(art.ammo,fighter.slot*cell,fighter.id*cell,cell,cell,-8,-8,16,16);g.restore();
   }else{g.fillStyle='#ffc662';g.beginPath();g.arc(x,py,4.5,0,fullCircle);g.fill()}
 }
 if(!natural){g.fillStyle='#30455a';g.fillRect(x-6,203,12,26);g.fillStyle='#88acb0';g.fillRect(x-4,204,8,18)}
 g.drawImage(art.unit[match.fighters[dart.seat].id],x-20,205,40,34);
 g.restore();
}
function clearDartView(){
 if(!dartView)return;
 dartView=null;$('close').hidden=false;
 if($('dlg').open)$('dlg').close();
 prev=0;
}
function presentDart(){
 const dart=match.dart,canShoot=controlsDart(dart);
 if(!dartView){
   $('close').hidden=true;
   dialog(uiText('승리 보상 · 다트 사격')+(match.masteryReward||''),uiText('<canvas id="dartBoard" width="984" height="732" role="img" aria-label="여섯 아이템이 있는 회전 다트판"></canvas><p id="dartHint" role="status"></p><button type="button" class="modalAction" id="dartShoot"></button>'));
   dartView={board:$('dartBoard'),stage:null};
   $('dartShoot').onclick=()=>{
     const current=match?.dart;
     if(!current||loadingMap)return;
     if(current.stage==='won'){if(!guest())startNextMap();return}
     if(current.stage!=='aim'||!controlsDart(current))return;
     if(guest())transmit({kind:'dart',epoch:link.epoch,turn:link.turn});
     else fireDart(current);
   };
 }
 if(dartView.stage!==dart.stage){
   const item=dartItems.find(i=>i.kind===dart.prize),button=$('dartShoot');
   $('dartHint').textContent=dart.stage==='won'?item.name+uiText(' 획득! ')+(canShoot?uiText('다음 판의 내 차례에 사용할 수 있습니다.'):tag(dart.seat)+uiText('의 다음 판 보상입니다.')):
     dart.stage==='flight'?uiText('발사체가 닿는 칸의 아이템을 획득합니다.'):canShoot?uiText('한 발 쏘세요! 발사체가 닿을 때까지 판이 돌아갑니다.'):tag(dart.seat)+uiText('의 보상 사격을 기다리는 중입니다.');
   button.textContent=dart.stage==='won'?uiText('다음 판'):dart.stage==='flight'?uiText('비행 중'):uiText('발사');
   button.disabled=dart.stage==='won'?guest():!canShoot||dart.stage!=='aim';
   if(!button.disabled)button.focus();
   dartView.stage=dart.stage;
 }
 drawDartBoard(dartView.board,dart);
}
function prizeAvailable(tank){
 if(!tank.prize||tank.toss)return false;
 switch(tank.prize){
 case 'barrier':return !tank.barrier&&!tank.barrierRest;
 case 'heal':return tank.hp<Math.min(200,match.maxHP);
 case 'baobab':case 'dandelion':return !tank.puff&&tank.growingOn===undefined;
 case 'jump':return !tank.jumpReady;
 default:return true;
 }
}
function usePrize(){
 if(guestInput('prize'))return;
 if(!canAim()||!prizeAvailable(actor()))return;
 redeemPrize(actor());
}
function redeemPrize(f){
 if(!prizeAvailable(f))return;
 const kind=f.prize;
 if(kind==='barrier'){activateBarrier(f);return}
 delete f.prize;
 if(kind==='heal')f.hp=Math.min(Math.min(200,match.maxHP),f.hp+Math.round(match.maxHP*.2));
 else if(kind==='double')f.doubleCharges++;
 else if(kind==='jump'){f.jumpReady=true;f.jumpArmed=true;f.doubleArmed=false}
 else takeSeed(f,kind);
 sync();
}
