'use strict';
// The host owns the clock, physics and damage. The other phone sends turn-scoped controls.
const link={peerName:'',internet:null,role:'',waiting:false,live:false,remoteInput:false,epoch:0,loaded:-1,loading:false,
 cuts:[],receivedCuts:0,turn:0,buffer:'',lastSeen:0,lastSent:0,ready:false,latest:null};
const guest=()=>link.live&&link.role==='guest';
const mySeat=()=>guest()?(link.internet?.seat??1):0;
const mine=()=>!link.live||mySeat()===match.side;
// Only visual particles and trail samples are quantized. Simulation state stays exact.
function packFrame(m){
 const sparks=m.sparks.map(p=>[Math.round(p.x*16),Math.round(p.y*16),Math.round(p.vx*16),Math.round(p.vy*16),Math.round(p.t*1000),p.color]);
 const shots=m.shots.map(s=>({...s,trail:s.trail.map(([x,y])=>[Math.round(x*16),Math.round(y*16)])}));
 return JSON.stringify({frameId:m.frameId,...m,sparks,shots});
}
function readMessage(line){
 if(line[0]!=='{')return JSON.parse(decodeURIComponent(escape(atob(line))));
 const m=JSON.parse(line);
 if(m.kind!=='state'||!link.internet||link.role!=='guest')throw Error('Invalid state');
 m.sparks=m.sparks.map(([x,y,vx,vy,t,color])=>({x:x/16,y:y/16,vx:vx/16,vy:vy/16,t:t/1000,color}));
 for(const s of m.shots)for(const p of s.trail){p[0]/=16;p[1]/=16}
 return m;
}
function transmit(message){
 if(link.internet?.group)return link.internet.enqueue(message);
 const compact=message.kind==='state'&&link.internet?.compact;
 const payload=(compact?packFrame(message):btoa(unescape(encodeURIComponent(JSON.stringify(message)))))+'\n';
 if(!(link.internet?link.internet.send(payload,message.kind,message.inputId):PobLink.send(payload)))throw Error(uiText('연결이 끊겼습니다.'));
}
// Local previews never collect items or resolve attacks.
const isCloakInput=m=>(m.type==='special'||m.type==='prepareItem')&&m.value==='cloak';
const prepTypes=['angle','power','slot','face','prepareItem'];
// A late slider sample can cross the turn boundary. Never carry an action
// across a map, a second turn, or the start of the local player's flight.
function validDraft(m){
 if(m.epoch!==link.epoch)return false;
 if(m.turn===link.turn)return m.prepare?preparingNextShot():mine()&&phase==='aim';
 return m.prepare&&m.turn+1===link.turn&&mine()&&phase==='aim'&&m.type!=='prepareItem';
}
function previewControl(m){
 const f=match.fighters[mySeat()];
 if(f.toss)return;
 if(m.type==='move'&&f.fuel>0){
   const x=f.x+m.value,y=walkHeight(f,x,f.y,m.value);
   if(y!==null){f.x=x;f.y=y;f.fuel--;settleChassis(f)}
 }else if(isCloakInput(m)&&!f.cloaked&&(f.bag?.cloak||f.prize==='cloak')){f.cloaked=true;f.cloakTurns=2}
 else if(m.type==='face')f.aimDir=m.value;
 else if(m.type==='target'){f.target=m.value;f.aimDir=null}
 else if(['angle','power','slot'].includes(m.type))f[m.type]=m.value;
}
// A slider may emit a value every touch sample. Allocate sequence numbers
// only when sending and flush the final value before a discrete action.
function sendControl(w,m){
 m.inputId=w.inputId+1;
 transmit(m);
 w.inputId=m.inputId;
 if(isCloakInput(m)||['move','angle','power','slot','face','target'].includes(m.type))w.pending.push(m);
}
function flushAim(w){
 for(const key of ['angle','power']){
   const m=w[key+'Draft'];
   if(!m)continue;
   if(validDraft(m))sendControl(w,m);
   w[key+'Draft']=null;
 }
 w.lastAim=performance.now();
}
function guestInput(type,value){
 if(!guest())return false;
 const wire=link.internet;
 const prepare=preparingNextShot();
 if((prepare?!prepTypes.includes(type):!mine()||phase!=='aim')||wire?.transition||wire?.recovering||wire?.visual?.paused||wire?.previewShot)return true;
 const m={kind:'input',turn:link.turn,epoch:link.epoch,type,value,prepare};
 if(!wire){
   try{transmit(m)}catch{leaveLink(uiText('연결이 끊겼습니다.'))}
   return true;
 }
 if(type==='move')m.driveTime=Math.round(performance.now());
 const slider=type==='angle'||type==='power';
 try{
   if(slider){
     wire[type+'Draft']=m;
     if(performance.now()-(wire.lastAim??-Infinity)>=(75))flushAim(wire);
   }else{
     flushAim(wire);
     sendControl(wire,m);
   }
 }catch(err){
   wire.lastIssue='send';wire.fallback();return true;
 }
 // Local feedback must not wait for two trips through the relay. This copy
 // cannot score, consume a charge, change terrain, or end a turn.
 if((type==='fire'||type==='double')&&canAim()&&wire.visual){
   const a=actor();
   const flying=makeVolley(a,currentWeapon(),a.jumpArmed&&canJump());
   wire.previewShot={id:m.inputId,turn:m.turn,epoch:m.epoch,at:performance.now(),flying:flying.map(f=>flightTrack(f,0))};
   held=0;manualCamera=false;
   wire.hudKey=null;
   sync();
   return true;
 }
 if(slider||isCloakInput(m)||['move','slot','face','target'].includes(type)){
   try{
     previewControl(m);
     if(isCloakInput(m))wire.hudKey=null;
     if(slider){
       const bar=$(type),entry=$(type+'Number');
       bar.value=value;bar.style.setProperty('--fill',100*(value-bar.min)/(bar.max-bar.min)+'%');
       if(document.activeElement!==entry)entry.value=value;
     }else if(type!=='move'||!actor().fuel)sync();
   }catch(err){wire.lastIssue='preview';wire.hudKey=null}
 }
 return true;
}
function leaveLink(reason){
 const previousPilot=match?.fighters[mySeat()]?.id??0;
 const wasLive=link.live,wire=link.internet||window.PobLink;
 const lobby=link.internet?internetMenu:bluetoothMenu;link.internet=null;
 link.waiting=link.live=link.ready=link.loading=false;link.role='';link.peerName='';link.latest=null;link.buffer='';
 link.cues=[];link.heard=0;link.loaded=-1;link.receivedCuts=0;link.epoch=0;link.turn=0;link.cuts=[];
 try{if(wire?.ticket)wire.closeLink(!reason);else wire?.closeLink()}catch{}
 clearDartView();
 if($('dlg').open)close();
 if(wasLive&&!openingBriefing)reset([previousPilot],map,2,(variant+1)%3,sizeIndex,'ai');
 if(reason){dialog(wire?.group?bilingual('인터넷 개인전','Online battle'):uiText(lobby===internetMenu?'인터넷 1대1':'블루투스 대전'),'');$('dlgBody').textContent=reason;action(uiText('확인'),openingBriefing?lobby:close)}
 else if(openingBriefing)lobby();
}
function refreshPermission(){
 if(document.getElementById('needBluetooth')&&$('dlg').open)bluetoothMenu();
}
function bluetoothMenu(){
 if(link.live){dialog(uiText('블루투스 1대1'),uiText('<p>상대와 연결되어 있습니다.</p>'));action(uiText('대전 계속'),close);option(uiText('연결 종료'),()=>leaveLink());return}
 dialog(uiText('블루투스 1대1'),uiText('<p>두 휴대폰의 블루투스 설정에서 먼저 서로 페어링하세요. 한 명은 방을 만들고 다른 한 명은 방장의 기기를 선택하세요.</p>'));
 if(typeof window.PobLink?.bluetoothAllowed==='function'&&!PobLink.bluetoothAllowed()){
   const note=document.createElement('p');note.id='needBluetooth';
   note.textContent=bilingual('페어링한 기기 목록과 대전 연결에만 근처 기기 권한을 사용해요. 허용하지 않아도 다른 모드는 이용할 수 있어요.','Nearby devices is used only to list and connect to paired devices. Other modes work without this permission.');
   $('dlgBody').append(note);
   action(bilingual('근처 기기 허용','Allow nearby devices'),()=>{if(PobLink.bluetoothAllowed())bluetoothMenu();else PobLink.askForBluetooth()});
   option(bilingual('네트워크게임으로 돌아가기','Back to multiplayer'),internetMenu);
   return;
 }
 action(uiText('방 만들기'),()=>startLink(''));
 const list=PobLink.peers();
 if(!list||list==='!'){
   const p=document.createElement('p');p.textContent=uiText('휴대폰의 블루투스를 켜고 앱의 근처 기기 권한과 페어링을 확인하세요.');$('dlgBody').append(p);
 }else for(const row of list.trim().split('\n')){
   const addr=row.slice(0,17);
   if(!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(addr))continue;
   const b=document.createElement('button');b.className='option';b.textContent=uiText('참가 · ')+(row.slice(18)||addr);b.onclick=()=>startLink(addr);$('dlgBody').append(b);
 }
 option(uiText('기기 목록 새로고침'),bluetoothMenu);
 option(bilingual('네트워크게임으로 돌아가기','Back to multiplayer'),internetMenu);
}
async function startLink(addr,internet=null){
 if(link.waiting||link.live){internet?.closeLink();return}
 link.internet=internet;
 if(openingBriefing){
   const body=$('dlgBody');
   if(body.inert)return;
   body.inert=true;
   try{
     // Warm the local arena before opening a socket. The clock and frame loop
     // start only after both phones connect; the guest then adopts host state.
     const previous=match;
     if(await openingAssets)await reset(setup.pilots.slice(0,1),setup.map,2,0,setup.size,'bt');
     if(!match||match===previous||mode!=='bt'){
       leaveLink(uiText('전장을 불러올 수 없습니다. 다시 열어 주세요.'));return;
     }
   }finally{body.inert=false}
 }
 if(!(internet||PobLink).openLink(addr)){leaveLink(uiText('연결을 시작하지 못했습니다. 블루투스와 근처 기기 권한을 확인하세요.'));return}
 link.role=addr?'guest':'host';link.waiting=true;link.lastSeen=performance.now();
 if(internet){
   dialog(uiText('인터넷 1대1'),'<p>'+uiText(addr?'방장과 연결 중입니다.':'친구가 참가하면 대전이 시작됩니다.')+'</p>');
   if(!addr)showRoomCode(internet);
 }else dialog(uiText('블루투스 연결'),addr?uiText('<p>방장에게 연결 중입니다.</p>'):uiText('<p>상대가 이 휴대폰을 선택하면 대전이 시작됩니다.</p>'));
 action(uiText('취소'),()=>leaveLink());
}
// Repeat recent cues in snapshots so dropped frames cannot swallow impact audio.
function recordBattleCue(name,volume,rate,pan){
 if(!link.live||link.role!=='host')return;
 const id=link.cueId=(link.cueId||0)+1;
 const cues=link.cues??=[];
 cues.push([id,link.epoch,performance.now(),name,volume,rate,pan]);
 if(cues.length>24)cues.shift();
}
function playBattleCues(s,fired){
 if(!Array.isArray(s.cues)){
   if(fired)effects.playShell(factionOf(actor().id)?'fire':'air',.75,1,0);
   return;
 }
 for(const [id,epoch,at,name,volume,rate,pan] of s.cues){
   if(epoch!==s.epoch||id<=(link.heard||0)||!Number.isSafeInteger(id))continue;
   link.heard=id;
   if(s.paused||s.sentAt-at>800||!['fire','earth','armor','air','track'].includes(name)||![volume,rate,pan].every(Number.isFinite))continue;
   effects.playLocal(name,clamp(volume,0,1),clamp(rate,.5,2),clamp(pan,-.9,.9));
 }
}
function netSnapshot(){
 return {kind:'state',country:tourActive,drive:link.internet?driveHistory(link.internet,performance.now()):undefined,moving:phase==='aim'&&match.side===0?held:0,sentAt:performance.now(),cues:(link.cues||[]).filter(c=>c[1]===link.epoch&&performance.now()-c[2]<800),frameId:link.internet?++link.internet.serial:0,processed:link.internet?.processed,nickname:link.internet?undefined:localAlias(0),epoch:link.epoch,turn:link.turn,map,sizeIndex,variant,match,phase,elapsed,clock,shots,
   blasts:blasts.filter(b=>!b.echo),sparks,marks,bolts,kits,bridges,baobabs,airlift,battleAge,typhoon,tornadoWave,penaltyImpact,aimRemaining,feedback:$('feedback').textContent,
   cuts:link.internet?.group?[]:link.cuts.slice(link.receivedCuts),from:link.receivedCuts,paused:!!link.internet?.recovering||$('dlg').open||document.hidden};
}
function guestApply(s){
 if(s.epoch<link.loaded)return;
 if(s.epoch===link.loaded&&link.internet&&!link.loading)link.internet.transition=false;
 if(s.epoch!==link.loaded){
   link.latest=s;
   if(link.loading)return;
   const session=link.internet;
   if(session&&performance.now()<session.retryMapAt)return;
   link.loading=true;
   if(session){session.transition=true;session.visual=null;session.previewShot=null;session.angleDraft=session.powerDraft=null;session.pending=[]}
   const sky=tourList.includes(s.country)?s.country:'';
   reset(s.match.fighters.map(f=>f.id),s.map,s.match.fighters.length,s.variant,s.sizeIndex,link.internet?.teams?'squads':'bt',null,sky).then(ok=>{
     if(!guest()||link.internet!==session)return;
     link.loading=false;
     if(!ok){
       if(session){session.retryMapAt=performance.now()+1200;session.lastIssue='map'}
       return;
     }
     link.receivedCuts=0;link.loaded=s.epoch;
     if(session){session.ackKey=null;session.transition=false;session.retryMapAt=0;session.hudKey=null}
     const next=link.latest;link.latest=null;if(next)guestApply(next);
   });
   return;
 }
 if(link.internet?.group){
   if(s.from>link.receivedCuts&&s.ground){
     // A slow guest can skip any number of frames. Recover the board once.
     holes=s.ground.map(([x,y,rx,ry,shot])=>({x,y,rx,ry,shot}));
     soil.clearRect(0,0,worldWidth,WORLD_HEIGHT);
     soil.drawImage(originalLand,0,0,worldWidth,WORLD_HEIGHT);
     for(const h of holes)eraseSoil(h.x,h.y,h.rx,h.ry);
     refreshMask();redrawScenery();link.receivedCuts=s.from+s.cuts.length;
   }
 }
 if(s.from>link.receivedCuts)return;
 const cuts=s.cuts.slice(link.receivedCuts-s.from);
 if(cuts.length){for(const cut of cuts){
   if(cut[0]==='life')healLand(cut[1]);else if(cut[0]==='grow')restoreRound(cut[1],cut[2]);
   else{rememberHole(...cut);eraseSoil(...cut)}
 }link.receivedCuts+=cuts.length;refreshGuestCuts(cuts)}
 link.peerName=link.internet?'':cleanName(s.nickname);
 const fired=phase!=='flight'&&s.phase==='flight';
 if(s.match.dart?.entries)s.match.dart.offset=performance.now()-s.sentAt;
 link.epoch=s.epoch;link.turn=s.turn;match=s.match;phase=s.phase;elapsed=s.elapsed;clock=s.clock;shots=s.shots;
 blasts=s.blasts;sparks=s.sparks;marks=s.marks;bolts=s.bolts;kits=s.kits||[];bridges=s.bridges||[];baobabs=s.baobabs||[];airlift=s.airlift||null;typhoon=s.typhoon||null;tornadoWave=s.tornadoWave||null;battleAge=s.battleAge||0;penaltyImpact=s.penaltyImpact;aimRemaining=s.aimRemaining;
 if(link.internet){
   const wire=link.internet;
   for(const id of wire.unconfirmed.keys())if(id<=s.processed)wire.unconfirmed.delete(id);
   wire.pending=wire.pending.filter(m=>m.inputId>(s.processed||0)&&validDraft(m)&&!s.paused);
   wire.pending.forEach(previewControl);
   for(const m of [wire.angleDraft,wire.powerDraft])if(m&&validDraft(m))previewControl(m);
   stageRemoteFrame(wire,s);
 }
 const message=s.paused?uiText('방장 일시정지'):s.feedback;
 if($('feedback').textContent!==message)$('feedback').textContent=message;
 if($('shotClock').hidden!==(phase!=='aim'))$('shotClock').hidden=phase!=='aim';
 const secondsText=Math.ceil(aimRemaining/1000)+uiText('초');if($('shotClock').textContent!==secondsText)$('shotClock').textContent=secondsText;
 if(!link.internet&&!manualCamera)updateCamera(1);
 playBattleCues(s,fired);
 if(!link.internet||s.paused||(!shots.length&&!link.internet.previewShot))effects.airflow(s.paused?null:shots[0],shots.length?soundPan(shots[0].x):0);
 const net=link.internet;
 const hudKey=[s.epoch,s.turn,s.phase,s.paused,s.match.side,...s.match.fighters.flatMap(f=>[f.hp,f.cloakTurns||0,f.target])].join('/');
 const player=match.fighters[mySeat()];
 const controls=net&&JSON.stringify([player.id,player.slot,player.aimDir,!!player.fuel,player.bag,player.prize,player.barrier,player.barrierRest,player.barrierCharges,player.doubleCharges,player.doubleArmed,player.jumpReady,player.jumpArmed,!!player.toss,!!player.puff,player.growingOn,player.cloaked,match.wind,match.weather,match.round,match.fighters.map(f=>[f.shield,f.chill,f.growingOn]),link.peerName]);
 if(net&&canSetShot()&&net.hudKey===hudKey&&net.controls===controls){
   for(const key of ['angle','power']){
     const bar=$(key),entry=$(key+'Number');
     if(Number(bar.value)!==player[key]){
       bar.value=player[key];bar.style.setProperty('--fill',100*(bar.value-bar.min)/(bar.max-bar.min)+'%');
       if(document.activeElement!==entry)entry.value=bar.value;
     }
   }
 }
 if(!net||net.hudKey!==hudKey||net.controls!==controls){
   sync();
   if(net){net.hudKey=hudKey;net.controls=controls}
 }else if(performance.now()-(net.meterAt||0)>100){
   net.meterAt=performance.now();
   refreshPenaltyPanels();
   if(net.meterSecond!==Math.floor(battleAge)){
     net.meterSecond=Math.floor(battleAge);refreshMatchTime();refreshJump();
   }
   for(const prefix of ['p','e']){
     const f=match.fighters[panelSeat(prefix)],el=$(prefix+'Slope');
     const value=tankSlope(f,true).replace(uiText('수평 0°'),'0°');
     if(el.textContent!==value)el.textContent=value;
   }
 }
 if(s.paused)$('passTurn').disabled=true;if(!net)draw();
}
function handleRemote(m,seat=1){
 const room=link.internet;
 if(room&&m.kind==='ack'&&m.compact===1){
   room.compact=true;
   if(Number.isSafeInteger(m.seen)&&m.seen>(room.confirmedFrame||0)){
     room.confirmedFrame=m.seen;room.confirmedAt=performance.now();
   }
 }

 if(m.kind==='ack'){
   if(m.epoch===link.epoch&&!loadingMap){if(room)room.transition=false;const name=link.internet?'':cleanName(m.nickname),changed=!link.ready||link.peerName!==name;link.peerName=name;link.ready=true;if(changed&&match)sync();link.receivedCuts=Math.max(link.receivedCuts,Math.min(link.cuts.length,Number(m.cuts)||0))}
   return;
 }
 if(m.kind==='dart'){
   if(m.epoch===link.epoch&&m.turn===link.turn&&link.ready&&phase==='end'&&!loadingMap){
     if(match.dart?.entries)shootForSeat(seat);
     else if(match.dart?.seat===seat)fireDart(match.dart);
   }
   return;
 }
 if(link.internet&&!room.group&&m.kind==='input'&&Number.isSafeInteger(m.inputId)){
   if(m.inputId<=link.internet.processed)return;
   if(m.inputId>link.internet.processed+1){
     const later=link.internet.later??=new Map();
     if(later.size<192)later.set(m.inputId,m);
     return;
   }
   link.internet.processed=m.inputId;
   link.lastSent=-Infinity;
 }
 if(m.kind!=='input'||m.epoch!==link.epoch||!link.ready||loadingMap||$('dlg').open||phase==='end')return;
 if(m.prepare){
   // Only the seat assigned by the server may be edited.
   const f=match.fighters[seat],v=m.value;
   const waiting=m.turn===link.turn&&match.side!==seat;
   const late=m.turn+1===link.turn&&match.side===seat&&phase==='aim'&&m.type!=='prepareItem';
   if(!f?.hp||(!waiting&&!late)||!prepTypes.includes(m.type))return;
   if(m.type==='angle'&&Number.isInteger(v))f.angle=clamp(v,15,85);
   if(m.type==='power'&&Number.isInteger(v))f.power=clamp(v,10,100);
   if(m.type==='slot'&&(v===0||v===1))f.slot=v;
   if(m.type==='face'&&(v===-1||v===1))f.aimDir=v;
   if(m.type==='prepareItem'&&dartItems.some(item=>item.kind===v))prepareItem(f,v);
   return;
 }
 if(m.turn!==link.turn||match.side!==seat||phase!=='aim')return;
 link.remoteInput=true;
 try{
   updateAimTimer();
   if(match.side!==seat||phase!=='aim'||actor().toss)return;
   const a=actor(),v=m.value;
   switch(m.type){
    case 'move':
     if(v===1||v===-1){
       const before=[a.x,a.bodyY,a.tilt];
       move(v,1);
       if(room&&Number.isSafeInteger(m.driveTime)&&m.driveTime>=0&&a.x===before[0]+v)
         recordDrive(room,m.driveTime,before,a);
     }
     break;
    case 'angle':case 'power':if(Number.isInteger(v))a[m.type]=clamp(v,m.type==='angle'?15:10,m.type==='angle'?85:100);break;
    case 'slot':if(v===0||v===1)a.slot=v;break;
    case 'face':if(v===-1||v===1)a.aimDir=v;break;
    case 'direction':a.aimDir=-direction();break;
    case 'target':if(Number.isInteger(v)&&match.fighters[v]?.hp&&enemyOf(seat,v)){a.target=v;a.aimDir=null}break;
    case 'jump':armJump(a);break;
    case 'prepareItem':if(v==='heal'||(v==='double'&&a.doubleArmed))prepareItem(a,v);break;
    case 'special':useSpecial(v);break;
    case 'prize':usePrize();break;
    case 'barrier':activateBarrier(a);break;
    case 'pass':passTurn();break;
    case 'fire':launch();break;
    case 'double':if(a.doubleCharges&&!a.jumpArmed)launch(false,true);break;
   }
 }finally{
   link.remoteInput=false;
   if(!link.internet)sync();
   else if(!['move','angle','power'].includes(m.type)||phase!=='aim')link.internet.refreshControls=true;
 }
}
function checkPeer(w,now){
 const silence=now-Math.min(link.lastSeen,w.transition?now:(w.confirmedAt??now));
 if(silence>90000)throw Error(bilingual('90초 동안 상대방의 응답이 없어 대전을 종료했습니다.','No peer response for 90 seconds.'));
 const stalled=silence>3500||w.unconfirmed.size>=160;
 if(stalled!==!!w.recovering){
   w.recovering=stalled;
   held=0;prev=0;carry=0;aimStarted=null;
   if(stalled){effects.stop();w.ackKey=null;w.previewShot=null}
   else {w.scene=null;w.renderAt=null;w.hudKey=null;link.lastSent=-Infinity}
   if(match&&!loadingMap)sync();
 }
}
function pumpLink(){
 if(!link.waiting&&!link.live)return;
 try{
   const wire=link.internet||PobLink;
   const now=performance.now(),status=wire.status();
   if(status<0)throw Error(wire.closeReason||uiText(link.internet?'인터넷 방 연결이 종료되었습니다.':'상대방과 연결할 수 없습니다. 양쪽의 페어링과 방 만들기를 확인하세요.'));
   if(wire.group){pumpParty(wire,now);return}
   if(link.waiting){
     if(!$('dlg').open){leaveLink();return}
     if(!status){if(now-link.lastSeen>90000)throw Error(uiText('연결 대기 시간이 끝났습니다.'));return}
     link.waiting=false;link.live=true;link.ready=false;link.lastSeen=now;link.lastSent=0;
     const duelHost=link.internet&&link.role==='host';
     if(openingBriefing){
       // The arena was preloaded while waiting. Replace the placeholder
       // before the first snapshot so neither display uses a random rival.
       if(duelHost&&wire.guestPilot!==undefined)match.fighters[1].id=wire.guestPilot;
       enterOpeningBattle();
     }else{
       close();
       if(link.role==='host')reset(duelHost?[wire.hostPilot,wire.guestPilot]:[actor().id],map,2,(variant+1)%3,sizeIndex,'bt');
     }
   }
   if(link.internet){
     const modeNode=$('modeLabel'),title=wire.label();
     if(modeNode.textContent!==title)modeNode.textContent=title;
   }
   let data=wire.receive();
   if(data==='!')throw Error(uiText('연결이 끊겼습니다.'));
   link.buffer+=data;
   if(link.buffer.length>600000)throw Error(uiText('대전 데이터를 읽을 수 없습니다.'));
   let end;
   while((end=link.buffer.indexOf('\n'))>=0){
     const m=readMessage(link.buffer.slice(0,end));link.buffer=link.buffer.slice(end+1);link.lastSeen=now;
     if(link.role==='host'){
       handleRemote(m);
       while(wire.later?.has(wire.processed+1)){
         const id=wire.processed+1,next=wire.later.get(id);wire.later.delete(id);handleRemote(next);
       }
     }else if(m.kind==='loading'&&link.internet){
       if(m.epoch>link.loaded){wire.transition=true}
     }else if(m.kind==='state'){
       if(link.internet&&m.frameId){
         if(m.frameId<=wire.lastFrame)continue;
         wire.lastFrame=m.frameId;
       }
       guestApply(m);
     }
   }
   if(link.internet&&wire.refreshControls){wire.refreshControls=false;sync()}
   if(link.internet){checkPeer(wire,now);if(data)wire.faultAt=null}
   else if(now-link.lastSeen>30000)throw Error(uiText('상대 휴대폰의 응답이 없어 연결을 종료합니다.'));
   if(link.internet&&link.role==='guest'){
     if(!wire.recovering&&!wire.transition&&!wire.visual?.paused&&(wire.angleDraft||wire.powerDraft)&&now-(wire.lastAim??-Infinity)>=(75))flushAim(wire);
     const key=link.loaded+'/'+link.receivedCuts;
     if(wire.ackKey===key&&now-link.lastSent<900){if(wire.stream)wire.exchange(now);return}
     wire.ackKey=key;
   }else if(link.internet){
     // Timer ticks can arrive fractions of a millisecond before the deadline.
     if(loadingMap){
       if(now-(wire.lastLoadPing||0)>450){
         wire.lastLoadPing=now;wire.confirmedAt=null;
         transmit({kind:'loading',epoch:link.epoch+1});
       }
       return;
     }
     const interval=48;
     if(link.lastSent!==-Infinity&&now+3<wire.dueAt)return;
     // Only build a snapshot when it can leave immediately.
     if(wire.stream){
       if(wire.busy||now<wire.nextSlot||now<wire.due)return;
     }else if(wire.busy||wire.errors){wire.freshPose=true;return}
     wire.freshPose=false;
     wire.dueAt=clamp((wire.dueAt??now)+interval,now+interval-4,now+interval+4);
   }else if(now-link.lastSent<120)return;
   link.lastSent=now;
   if(link.role==='host'){
     if(!loadingMap&&(mode==='bt'||mode==='squads')){
       const snapshot=netSnapshot();
       if(link.internet&&snapshot.cuts.length>128)snapshot.cuts=snapshot.cuts.slice(0,128);
       transmit(snapshot);
     }
   }
   else transmit({kind:'ack',compact:1,seen:link.internet?.lastFrame,nickname:link.internet?undefined:localAlias(1),epoch:link.loaded,cuts:link.receivedCuts});
   if(wire.stream&&guest())wire.exchange(now);
 }catch(err){
   const w=link.internet;
   if(w&&link.live&&w.state>=0&&performance.now()-link.lastSeen<90000){
     w.faultAt??=performance.now();
     if(performance.now()-w.faultAt<90000){
       w.lastIssue='sync';link.buffer='';w.ackKey=null;w.hudKey=null;w.fallback();return;
     }
   }
   leaveLink(err.message||uiText('블루투스 연결이 종료되었습니다.'))
 }
}
// A visible guest drains the newest state just before painting. Keep a watchdog
// for background tabs and dialogs so heartbeats and handshakes keep running.
setInterval(()=>{
 const wire=link.internet;
 if(!wire)return;
 const now=performance.now();
 if(!guest()||!link.live||document.hidden||now-(wire.paintedPump||0)>100)pumpLink();
 if(wire===link.internet)serviceDisplayGap(wire,now);
},16);
setInterval(()=>{if(!link.internet)pumpLink()},55);
// Render between authoritative snapshots without advancing damage, turns or terrain.
function stageRemoteFrame(w,s){
 const paint=performance.now(),received=w.relayAt;
 const now=received>0&&paint-received<100?received:paint,prior=w.visual;
 const continuous=prior&&prior.epoch===s.epoch&&prior.turn===s.turn&&!s.paused&&!prior.paused&&now-prior.at<2000;
 const preview=w.previewShot;
 let accepted=null;
 if(preview&&(s.epoch!==preview.epoch||s.turn!==preview.turn||s.phase!=='aim'||s.paused||s.processed>=preview.id)){
   if(s.epoch===preview.epoch&&s.turn===preview.turn&&s.phase==='flight'&&!s.paused&&s.processed>=preview.id){
     accepted=preview;
   }
   w.previewShot=null;
   w.hudKey=null;
 }
 // Learn the link delay across turns, but discard it on pause or transport change.
 const stamp=s.sentAt,offset=now-(stamp??now);
 const gap=prior?now-prior.at:0;
 const samePath=prior&&prior.epoch===s.epoch&&!prior.paused&&!s.paused&&gap>=0&&gap<1200;
 w.floor=samePath?Math.min(offset,w.floor+gap*.002):offset;
 const lag=clamp(offset-w.floor,0,800);
 w.gap=samePath ? .88*(w.gap||gap)+.12*gap:0;
 w.jitter=samePath?Math.max(lag,(w.jitter||0)*Math.exp(-gap/1800)):0;
 // Keep controls immediate. Only the remote driver's pose gets a playout buffer.
 if(!continuous||!samePath||s.phase!=='aim'||prior.phase!==s.phase||!Number.isFinite(stamp)||mine()){
   w.poses=[];w.cursor=null;w.displayPose=null;w.remoteDrive={};
 }
 if(Number.isFinite(stamp)&&s.phase==='aim'&&!mine()&&!s.paused){
   const last=w.poses.at(-1);
   if(last&&last.stamp>=stamp)w.poses.pop();
   w.poses.push({stamp,pose:match.fighters[match.side],idle:s.moving===0,dir:s.moving===1||s.moving===-1?s.moving:0});
   while(w.poses.length>48||w.poses.length>2&&stamp-w.poses[1].stamp>950)w.poses.shift();
 }
 if(!continuous){w.scene=null;w.localDrive={}}
 const available=continuous&&s.phase==='flight'?[...(accepted||prior).flying]:[];
 const flying=shots.map(f=>{
   const born=clock-f.age;
   // Identity includes the lane, so a disappearing member of a spread or a
   // second volley cannot inherit a different projectile's camera track.
   const index=available.findIndex(t=>{
     const p=t.body;
     return p.owner===f.owner&&p.id===f.id&&p.slot===f.slot&&!!p.jump===!!f.jump&&
       (p.lane!=null&&f.lane!=null?p.lane===f.lane:Math.abs(p.vx-f.vx)<30)&&
       (accepted||Math.abs(t.born-born)<.016);
   });
   if(index<0)return flightTrack(f,born);
   const track=available.splice(index,1)[0];
   track.born=born;
   // A sample may arrive just before the corresponding display tick.
   // Keep the live copy running and adopt it only at its own timestamp.
   track.samples.push(f);
   if(track.samples.length>12)track.samples.shift();
   return track;
 });
 w.visual={phase:s.phase,epoch:s.epoch,turn:s.turn,at:now,paused:s.paused,lag,drive:s.drive,
   duration:continuous?clamp(w.gap,32,340):0,
   start:continuous?prior.tanks:null,tanks:continuous?prior.tanks:match.fighters.map(f=>({...f})),flying};
 if(!prior||prior.epoch!==s.epoch){w.longestGap=0;w.report=null;w.stats=null;w.renderAt=null}
 else if(!s.paused&&!prior.paused)w.longestGap=Math.max(w.longestGap||0,now-prior.at);
 const stat=w.stats??={at:now,n:0,frames:0,slow:0};
 stat.n++;
 if(prior&&prior.epoch===s.epoch&&!s.paused&&!prior.paused)stat.gap=Math.max(stat.gap||0,gap);
 if(now-stat.at>=2000){
   const scale=1000/(now-stat.at);
   w.report={gap:Math.round(stat.gap||0),fps:Math.round(stat.frames*scale),extra:Math.round((stat.extra||0)*scale),rate:Math.round((stat.n-1)*scale),slow:stat.slow};
   w.stats={at:now,n:1,frames:0,slow:0};
 }
}
// Drift correction has a dead band for host tick quantization. Packet
// arrival time never dictates the length of an individual display frame.
function paceClock(previous,target,step,slack,limit){
 if(previous==null||!step)return previous??target;
 const next=previous+step,error=target-next;
 const adjustment=Math.max(0,Math.abs(error)-slack);
 return next+Math.sign(error)*Math.min(adjustment*step/(slack*22),step*limit);
}
function flightTrack(f,born){
 return {born,body:{...f,trail:f.trail.slice()},samples:[],time:null,dx:0,dy:0};
}
function advanceCopy(f,age){
 const step=1/120;
 while(!f.stopped&&f.age+step<=age+1e-9){
   f.trail.push([f.x,f.y]);if(f.trail.length>13)f.trail.shift();
   advance(f,step);
   if(outside(f))f.stopped=true;
   else{
     const hit=contact(f);
     if(hit==='soil'&&f.bounce&&!f.jump)rebound(f);
     else if(hit)f.stopped=true;
   }
 }
 const fraction=f.stopped?0:clamp(age-f.age,0,step);
 return {x:f.x+fraction*f.vx,y:f.y+fraction*f.vy};
}
function projectVolley(v,displayTime,dt,tick){
 return v.flying.map(t=>{
   const latest=t.samples.at(-1)?.age??t.confirmed??t.body.age;
   t.confirmed=latest;
   const target=clamp(displayTime-t.born,0,latest+1.45*1.55);
   const step=tick*1.55;
   // Carry the local launch preview through confirmation. Ease out its lead
   // without stopping or running backwards on a delayed acknowledgement.
   const drift=t.time==null?0:target-t.time;
   const next=drift>.75?target:paceClock(t.time,target,step,.020,Math.abs(drift)>.12 ? .16 : .022);
   t.time=Math.min(latest+1.45*1.55,Math.max(t.body.age,next));
   let sample;
   while(t.samples.length&&t.samples[0].age<=t.time+1e-9)sample=t.samples.shift();
   // Compare old and new copies at the SAME sub-tick. No correction at all
   // is needed for an ordinary flight, even after several missed packets.
   if(sample&&sample.age>t.body.age+.35){
     t.body={...sample,trail:sample.trail.slice()};sample=null;t.dx=t.dy=0;
   }
   let point=advanceCopy(t.body,t.time);
   if(sample){
     const fresh={...sample,trail:sample.trail.slice()};
     const authoritative=advanceCopy(fresh,t.time);
     const dx=point.x-authoritative.x,dy=point.y-authoritative.y;
     if(Math.hypot(dx,dy)<100){t.dx+=dx;t.dy+=dy}
     else {t.dx=t.dy=0}
     t.body=fresh;point=authoritative;
   }
   const ease=Math.exp(-dt/72);
   t.dx*=ease;t.dy*=ease;
   const x=point.x+t.dx,y=point.y+t.dy;
   const trail=Math.abs(t.dx)+Math.abs(t.dy)>.12?t.body.trail.map(([x,y])=>[x+t.dx,y+t.dy]):t.body.trail;
   return {...t.body,x,y,trail};
 });
}
// A relay read can contain several steering inputs. Save the spacing of
// accepted steps, never client coordinates. The sender's clock is used
// only for relative timing and cannot grant extra travel or turn time.
function recordDrive(w,stamp,before,f){
 const now=Math.round(performance.now()),offset=now-stamp,key=link.epoch+'/'+link.turn+'/'+match.side;
 let log=w.track;
 if(!log||log.key!==key||stamp<=log.stamp||stamp-log.stamp>360||
    Math.abs(offset-log.offset)>650||log.points.at(-1)[1]!==before[0]){
   log=w.track={key,offset,points:[[stamp-32,...before]]};
 }
 log.at=now;log.stamp=stamp;log.offset=Math.min(log.offset,offset);
 log.points.push([stamp,f.x,f.bodyY,f.tilt]);
 while(log.points.length>30||stamp-log.points[0][0]>940)log.points.shift();
}
function activeTrack(w,now){
 const log=w.track,f=actor();
 if(!log||phase!=='aim'||!f.hp||f.cloaked||f.puff||f.toss||f.growingOn!==undefined||
    log.key!==link.epoch+'/'+link.turn+'/'+match.side||now-log.at>520)return null;
 const last=log.points.at(-1);
 return last[1]===f.x&&last[2]===f.bodyY&&last[3]===f.tilt?log:null;
}
function sampleDrive(points,time,goal){
 const end=points.length-1;
 let i=end;
 while(i>1&&points[i-1][0]>time)i--;
 const a=points[i-1],b=points[i],t=clamp((time-a[0])/(b[0]-a[0]),0,1);
 return {...goal,x:a[1]+(b[1]-a[1])*t,bodyY:a[2]+(b[2]-a[2])*t,tilt:a[3]+(b[3]-a[3])*t};
}
function driveHistory(w,now){
 const track=activeTrack(w,now);
 if(!track)return;
 return track.points.map(([at,x,y,tilt])=>[at+track.offset,x,y,Math.round(tilt*1e4)/1e4]);
}
// Two short filters turn one-pixel drive commands (often received in
// batches) into a continuous chassis path. Never write these poses to a
// snapshot or feed them back into the next input or host physics tick.
function easeDrive(state,from,goal,dt,tau,angle=false){
 const next={...goal};
 if(!from||Math.abs(goal.x-from.x)>24||Math.abs(goal.bodyY-from.bodyY)>22||state.mid&&Math.abs(state.mid.x-goal.x)>24){
   state.mid=null;return next;
 }
 const mid=state.mid??={...from};
 const alpha=1-Math.exp(-dt/tau);
 for(const key of angle?['x','bodyY','tilt','angle']:['x','bodyY','tilt']){
   mid[key]+=(goal[key]-mid[key])*alpha;
   const change=(mid[key]-from[key])*alpha;
   next[key]=from[key]+(key==='x'?clamp(change,-dt*.058,dt*.058):change);
   if(Math.abs(next[key]-goal[key])<.0001&&Math.abs(mid[key]-goal[key])<.0001)mid[key]=next[key]=goal[key];
 }
 return next;
}
function renderHostDrive(w,now){
 const original=actor(),slot=match.side;
 const key=link.epoch+'/'+link.turn+'/'+slot;
 const state=w.drive?.key===key?w.drive:(w.drive={key});
 const dt=clamp(now-(state.at??now-16),0,60);state.at=now;
 const normal=original.hp&&!original.toss&&!original.puff&&original.growingOn===undefined&&(!original.cloaked||mine());
 if(!normal){state.pose=null;state.mid=null}
 else{
   const log=slot?activeTrack(w,now):null;
   const goal=log?sampleDrive(log.points,now-log.offset-(136),original):original;
   state.pose=easeDrive(state,state.pose,goal,dt,slot===0?21:45,slot!==0);
   match.fighters[slot]=state.pose;
 }
 try{
   if(!manualCamera)updateCamera(1-Math.exp(-dt/105));
   draw();
 }finally{match.fighters[slot]=original}
}
// Fit recent consistent motion to sub-pixel positions. Only smooth stable runs,
// keeping acceleration, reversals, contact, recoil and the final stop authoritative.
function rollingX(poses,hi,time,x){
 const end=poses[hi],dir=end.dir;
 if(!dir||time>end.stamp||end.pose.toss||end.pose.puff||!end.pose.fuel)return x;
 let n=0,s=0,s2=0,sx=0,sy=0;
 for(let i=hi;i>=0;i--){
   const p=poses[i],dt=p.stamp-end.stamp,dx=p.pose.x-end.pose.x;
   if(dt< -520||p.dir!==dir||p.pose.toss||p.pose.puff||dir*dx>0||Math.abs(dx)>.036*(-dt)+1)break;
   n++;s+=dt;s2+=dt*dt;sx+=dt*dx;sy+=dx;
 }
 const den=n*s2-s*s;
 if(n<4||den<=0)return x;
 const speed=(n*sx-s*sy)/den;
 if(speed*dir<.022||speed*dir>.036)return x;
 const fitted=end.pose.x+(sy-speed*s)/n+speed*(time-end.stamp);
 return x+clamp(fitted-x,-.7,.7);
}
function renderRemote(w,now,viaTimer=false){
 const v=w.visual;
 if(!v||!match||link.loading||loadingMap||v.epoch!==link.epoch||document.hidden)return;
 const age=v.paused?0:Math.max(0,now-v.at);
 const dt=clamp(now-(w.renderAt??now-16),0,60);w.renderAt=now;
 if(w.stats){
   if(viaTimer)w.stats.extra=(w.stats.extra||0)+1;
   else w.stats.frames++;
   if(dt>=45)w.stats.slow++;
 }
 const blend=v.duration?Math.min(1,age/v.duration):1;
 const saved=match.fighters,live=shots,oldClock=clock,oldElapsed=elapsed,oldPhase=phase;
 const hostOffset=v.paused?0:Math.min(age+v.lag,3400)*.001;
 // Advance visual clocks on display ticks. Host packets correct drift, not frame cadence.
 const oldBattle=battleAge;
 const tick=v.paused?0:dt*.001;
 const follow=(last,target,step)=>{
   if(last==null||v.paused||Math.abs(target-last)>.65)return target;
   return Math.abs(target-last-step)<.105?paceClock(last,target,step,.026,.016):paceClock(last,target,step,.014,.075);
 };
 const scene=w.scene??={};
 scene.time=follow(scene.time,oldClock+hostOffset*1.55,tick*1.55);
 // A network update reanchors the physics copy without rewinding its presentation time.
 // Keep collision and scoring exclusively on the host; stop the copy at contact.
 const delta=v.paused?0:clamp(scene.time-oldClock,0,1.45*1.55);
 scene.battle=phase==='end'?oldBattle:follow(scene.battle,oldBattle+hostOffset,tick);
 if(scene.phase!==phase||oldElapsed<scene.base||phase==='flight'&&oldElapsed===0)scene.elapsed=null;
 scene.phase=phase;scene.base=oldElapsed;
 scene.elapsed=follow(scene.elapsed,oldElapsed+delta,tick*1.55);
 const poses=w.poses;
 let pose=null;
 if(poses.length>1){
   const delay=clamp(w.gap*.90+w.jitter*.80,42,315);
   const target=now-w.floor-delay;
   w.cursor=paceClock(w.cursor,target,dt,22,.025);
   if(Math.abs(w.cursor-target)>400)w.cursor=target;
   const n=poses.findIndex(p=>p.stamp>=w.cursor);
   const hi=n<0?poses.length-1:Math.max(1,n);
   const a=poses[hi-1],b=poses[hi];
   if(b.stamp>a.stamp&&Math.abs(b.pose.x-a.pose.x)<50&&a.pose.hp&&b.pose.hp){
     const t=clamp((w.cursor-a.stamp)/(b.stamp-a.stamp),0,1);
     pose={};
     for(const key of ['x','bodyY','tilt','angle'])pose[key]=a.pose[key]+(b.pose[key]-a.pose[key])*t;
     if(!v.drive)pose.x=rollingX(poses,hi,w.cursor,pose.x);
     if(!v.drive&&w.cursor>b.stamp&&b.dir&&b.pose.hp&&b.pose.fuel&&!b.pose.toss&&!b.pose.puff){
       // Use recent speed only while the sender still holds a direction.
       // Stop at cliffs, slopes or an exhausted movement budget.
       const past=poses.find(p=>b.stamp-p.stamp<540&&b.stamp-p.stamp>=70);
       const speed=past?(b.pose.x-past.pose.x)/(b.stamp-past.stamp):0;
       if(speed*b.dir>0&&Math.abs(speed)<=.04){
         // Follow short gaps at measured speed; ease to a stop instead of
         // freezing or drifting indefinitely when there is a missed update.
         const elapsedMs=w.cursor-b.stamp;
         const coast=120;
         const damp=380;
         const travel=Math.min(coast,elapsedMs)+damp*(1-Math.exp(-Math.max(0,elapsedMs-coast)/damp));
         const distance=Math.min(16,b.pose.fuel,Math.abs(speed)*travel);
         const path=b.path??=[{...b.pose}];
         while(path.length<=Math.ceil(distance)&&!b.blocked){
           const last=path[path.length-1],x=last.x+b.dir;
           const y=walkHeight(last,x,last.y,b.dir);
           if(y===null){b.blocked=true;break}
           const next={...last,x,y};settleChassis(next);path.push(next);
         }
         const d=Math.min(distance,path.length-1),lo=path[Math.floor(d)],hi=path[Math.ceil(d)];
         for(const key of ['x','bodyY','tilt'])pose[key]=lo[key]+(hi[key]-lo[key])*(d%1);
       }
     }
     if(v.drive?.length>1){
       // The timeline already includes the sender-to-host trip. A small
       // reserve covers the time between two input batches at the relay.
       const target=now-w.floor-(match.side===0?
         clamp(w.gap+w.jitter*.9,48,320):
         clamp(w.gap*1.15+w.jitter+85,160,435));
       const drive=w.remoteDrive;
       if(drive.at==null||target-drive.at>850||drive.at<v.drive[0][0]-90)drive.at=Math.max(v.drive[0][0],target);
       else drive.at=paceClock(drive.at,target,dt,38,.04);
       const lastStep=v.drive.at(-1),first=v.drive.at(-Math.min(7,v.drive.length));
       drive.at=Math.min(drive.at,lastStep[0]+500);
       pose=sampleDrive(v.drive,drive.at,pose);
       // Bridge short gaps between steering batches on level ground. Walk
       // the real terrain a pixel at a time, not through a cliff or a player turn.
       const ahead=drive.at-lastStep[0],span=lastStep[0]-first[0],dx=lastStep[1]-first[1];
       // Use the most recent steering intent, not an old interpolation
       // endpoint. Bound the visual lead and coast to rest during a gap.
       const tip=poses.at(-1),base=tip.pose;
       const dir=Math.sign(dx),speed=Math.abs(dx)/span;
       if(ahead>0&&span>=90&&speed>.012&&speed<=.038&&Math.abs(dx)>=3&&
         (lastStep[1]-v.drive.at(-2)[1])*dir>0&&base.hp&&base.fuel&&!base.toss&&!base.puff&&
         (tip.dir===dir||match.side!==0&&!tip.idle)&&Math.abs(lastStep[1]-base.x)<.001){
         const coast=ahead<=245?ahead:245+145*(1-Math.exp(-(ahead-245)/145));
         const pixels=Math.min(base.fuel,12,speed*coast);
         const cache=v.path??=[{...base}];
         while(cache.length<=Math.ceil(pixels)&&!v.blocked){
           const prev=cache.at(-1),x=prev.x+dir,y=walkHeight(prev,x,prev.y,dir);
           if(y===null){v.blocked=true;break}
           const f={...prev,x,y};settleChassis(f);cache.push(f);
         }
         const d=Math.min(cache.length-1,pixels),p=cache[Math.floor(d)],q=cache[Math.ceil(d)];
         for(const key of ['x','bodyY','tilt'])pose[key]=p[key]+(q[key]-p[key])*(d%1);
       }
     }else w.remoteDrive.at=null;
     const last=w.displayPose??v.tanks[match.side];
     pose=easeDrive(w.remoteDrive,last,pose,dt,49,true);
     w.displayPose=pose;
   }
 }else w.cursor=null;
 const fx=[sparks,marks,blasts,kits,tornadoWave,bolts];
 const since=clamp(scene.battle-oldBattle,0,1.45);
 try{
   battleAge=scene.battle;
   if(since>0){
     if(tornadoWave)tornadoWave={...tornadoWave,vortices:tornadoWave.vortices.map(p=>({
       ...p,x:clamp(p.x+p.dir*p.speed*since,12,worldWidth-12)
     }))};
     if(kits.length)kits=kits.map(k=>k.landed?k:{...k,y:Math.min(k.y+66*since,support(k.x,k.y+5)-5)});
     if(bolts.length)bolts=bolts.filter(b=>b.life>since).map(b=>({...b,life:b.life-since}));
   }
   const local=saved[mySeat()];
   if(!local?.hp||local.toss||local.puff||local.growingOn!==undefined)w.localDrive.mid=null;
   v.tanks=saved.map((f,i)=>{
     if(f.hp&&f.toss){
       const t=f.toss,p=clamp((battleAge-t.start)/TOSS_SECONDS,0,1);
       const y=t.fromY+(t.toY-t.fromY)*p-4*t.lift*p*(1-p);
       return {...f,x:t.fromX+(t.toX-t.fromX)*p,y,bodyY:y};
     }
     if(f.hp&&f.puff){
       const y=f.puff.base-3*TANK_HEIGHT*liftProgress(f.puff.start,battleAge);
       return {...f,y,bodyY:y,tilt:0};
     }
     if(f.hp&&f.growingOn!==undefined){
       const tree=baobabs.find(b=>b.id===f.growingOn);
       if(tree){const y=crownY(tree);return {...f,y,bodyY:y,tilt:0}}
     }
     if(i===match.side&&pose)return {...f,...pose};
     const a=v.start?.[i];
     if(!a||Math.abs(a.x-f.x)>140||!f.hp)return {...f};
     if(i===mySeat()&&(mine()&&phase==='aim'||preparingNextShot())){
       // Keep the local controls live. Smooth only the one-pixel chassis steps.
       return easeDrive(w.localDrive,v.tanks[i],f,dt,21);
     }
     const t={...f};
     for(const key of ['x','bodyY','tilt','angle'])t[key]=a[key]+(f[key]-a[key])*blend;
     return t;
   });
   match.fighters=v.tanks;
   const pending=w.previewShot;
   if(pending){
     phase='flight';
     const flightAge=clamp((now-pending.at)*.00155,0,1.45*1.55);
     shots=projectVolley(pending,flightAge,dt,tick);
   }else{
     shots=projectVolley(v,scene.time,dt,tick);
   }
   clock=scene.time;elapsed=scene.elapsed;
   if(delta&& (sparks.length||marks.length||blasts.length)){
     sparks=sparks.filter(p=>p.t>delta).map(p=>({...p,x:p.x+p.vx*delta,y:p.y+p.vy*delta+34*delta*delta}));
     marks=marks.filter(p=>p.t>delta).map(p=>({...p,y:p.y-5*delta}));
     blasts=blasts.filter(p=>p.t>delta).map(p=>({...p,t:p.t-delta}));
   }
   if(!manualCamera)updateCamera(1-Math.exp(-dt/55));
   if(!v.paused&&shots.length)effects.airflow(shots[0],soundPan(shots[0].x));
   draw();
 }finally{phase=oldPhase;[sparks,marks,blasts,kits,tornadoWave,bolts]=fx;match.fighters=saved;shots=live;clock=oldClock;elapsed=oldElapsed;battleAge=oldBattle}
}
