'use strict';
// Multiparty rooms use a single publishing host and independent readers.
// Only acknowledge an input after the simulation has actually handled it.
// Send common fields by position. Keep all uncommon fields, including
// future power-ups, in a small object. Each frame remains self-contained.
const fighterKeys='id x y boss hp angle power chill slow shield barrier barrierCharges slot fuel aimDir target penaltyClock penaltyStage jumpReady jumpArmed doubleCharges tilt bodyY'.split(' ');
function packPartyState(s){
 const fighters=s.match.fighters.map(f=>{
   const extra={...f},values=[];
   for(const key of fighterKeys){values.push(extra[key]);delete extra[key]}
   values.push(extra);
   return values;
 });
 return packFrame({...s,match:{...s.match,fighters}});
}
function restorePartyState(s){
 s.match.fighters=s.match.fighters.map(row=>{
   const f=row[fighterKeys.length];
   for(let i=0;i<fighterKeys.length;i++)f[fighterKeys[i]]=row[i];
   return f;
 });
 return s;
}
class PartyRoom extends InternetRoom{
 constructor(ticket,members){
   super(ticket);
   this.group=true;this.compact=true;this.state=1;this.transition=true;
   this.peers=members.map(m=>({...m,processed:0,loaded:-1,seq:0,heard:this.lastOK}));
   this.seat=members.findIndex(m=>m.id===ticket.id);
   this.mail=null;this.read={};
   this.waitingSince=this.lastOK;this.due=0;this.sentInput=-1;
   this.sentEpoch=-2;this.lastBeat=0;this.seq=0;this.terrainKey='';
 }
 label(){
   if(this.recovering)return bilingual('재연결 중…','Reconnecting…');
   if(this.transition)return bilingual('맵 준비 중','Loading map');
   return this.teams?bilingual('인터넷 팀전','Online teams'):bilingual('인터넷 개인전','Online battle');
 }
 fallback(){this.due=0}
 closeLink(notify=true){
   this.state=-1;
   if(notify)roomRequest('party-leave',this.ticket).catch(()=>{});
 }
 enqueue(m){
   if(m.kind==='dart')m.inputId=++this.inputId;
   if(!Number.isSafeInteger(m.inputId)||this.state<0)throw Error('Input unavailable');
   this.unconfirmed.set(m.inputId,m);
   this.due=0;
 }
 // Independent of the display clock. Never pile up missed HTTP requests.
 async poll(){
   const start=performance.now(),reading=this.seat!==0;
   if(!reading&&(loadingMap||!match))return;
   const active=phase==='flight'||phase==='end';
   const driving=!reading&&(match.side===0?held:start-this.driveAt<220);
   const period=reading?(this.unconfirmed.size?48:active||this.transition?64:mine()?82:92):
     active||driving?52:link.ready?84:125;
   const q=this.reserve(start,period);
   if(!q)return;
   const {timeout}=q;
   try{
     if(reading){
       const need=this.sentInput!==this.inputId||start-this.lastBeat>=1600||this.sentEpoch!==link.loaded;
       const epoch=link.loaded,id=this.inputId;
       const inputs=need?Array.from(this.unconfirmed.values()).slice(0,100):[];
       const payload=need?JSON.stringify({epoch,inputs}):'';
       if(need)this.seq++;
       const data=await roomRequest('party-read',{...this.ticket,after:this.lastFrame,epoch,revision:link.receivedCuts,seq:this.seq,payload},timeout);
       if(this!==link.internet||this.state<0)return;
       if(need&&q.id>(this.written||0)){this.written=q.id;this.lastBatch=inputs.at(-1)?.inputId??id;this.sentInput=id;this.lastBeat=start;this.sentEpoch=epoch}
       if(data.frame>Math.max(this.lastFrame,this.bufferedFrame||0)&&data.packet){
         this.bufferedFrame=data.frame;
         this.inbox=data.packet;this.terrain=data.terrain;this.relayAt=performance.now();
       }
     }else{
       const snap=netSnapshot(),rev=link.cuts.length;
       snap.acks=this.peers.map(p=>p.processed);
       snap.waiting=!link.ready;
       snap.moving=phase!=='aim'?0:match.side===0?held:
         start-(this.driveAt||0)<110&&this.driver===match.side?this.driveDir:0;
       const key=link.epoch+'/'+rev;
       if(this.terrainKey!==key)this.cutsAt=start;
       snap.from=start-this.cutsAt<900?Math.max(0,rev-8):rev;
       snap.cuts=link.cuts.slice(snap.from);
       // Store the complete ground separately only on a terrain change.
       // Normal play transmits just the small tail of recent edits.
       const ground=this.terrainKey===key?null:{epoch:link.epoch,rev,
         text:JSON.stringify(holes.map(h=>[h.x,h.y,h.rx,h.ry,h.shot]))};
       const packet=packPartyState(snap);
       const data=await roomRequest('party-publish',{...this.ticket,seq:snap.frameId,packet,read:this.read,ground},timeout);
       if(this!==link.internet||this.state<0)return;
       if(snap.frameId>(this.published||0)){
         this.published=snap.frameId;this.terrainKey=key;
       }
       // Each seat's sequence is independent. Keep its newest unread
       // controls even when publication responses arrive out of order.
       const mail=new Map((this.mail||[]).map(row=>[row.id,row]));
       for(const row of data.mail){
         const prior=mail.get(row.id);
         if(!prior||row.seen===0||prior.seen!==0&&row.seq>prior.seq)mail.set(row.id,row);
       }
       this.mail=Array.from(mail.values());
       link.lastSeen=performance.now();
     }
     this.success(q);
   }catch(error){
     this.failure(q,error);
   }finally{this.release()}
 }
}
function readPartyMail(w,now){
 const list=w.mail;w.mail=null;
 let changed=false;
 for(const row of list){
   const seat=w.peers.findIndex(p=>p.id===row.id);
   if(seat<=0)continue;
   const peer=w.peers[seat];
   if(row.seen===0){
     if(!peer.left){
       peer.left=true;match.fighters[seat].hp=0;changed=true;
     }
     continue;
   }
   if(!row.payload||row.seq<=peer.seq)continue;
   peer.heard=now;
   peer.seq=row.seq;w.read[row.id]=row.seq;
   let box;
   try{box=JSON.parse(row.payload)}catch{continue}
   if(!Number.isInteger(box?.epoch)||!Array.isArray(box.inputs))continue;
   peer.loaded=box.epoch;
   for(const m of box.inputs.slice(0,100)){
     if(!m||!['input','dart'].includes(m.kind)||m.inputId!==peer.processed+1)continue;
     peer.processed=m.inputId;
     if(m.type==='move'&&match.side===seat&&link.epoch===m.epoch&&link.turn===m.turn){
       w.driveAt=now;w.driver=seat;w.driveDir=m.value===1?1:-1;
     }
     handleRemote(m,seat);
   }
 }
 if(w.peers.slice(1).every(p=>p.left)){
   leaveLink(bilingual('모든 참가자가 방을 나갔습니다.','All guests left the room.'));return;
 }
 if(!link.ready&&!loadingMap&&(w.peers.slice(1).every(p=>p.left||p.loaded===link.epoch)||now-w.waitingSince>7000)){
   link.ready=true;w.transition=false;aimStarted=null;prev=0;changed=true;w.due=0;
 }
 if(phase==='aim'&&(!actor().hp||battleDecided()))finishTurn();
 // Do not make every remaining player sit through an absent player's
 // full turn. A delayed guest keeps their seat and can play on return.
 if(!link.ready||phase!=='aim'||!match.side||w.recovering||$('dlg').open)w.absentSince=null;
 else if(now-w.peers[match.side].heard<12000)w.absentSince=null;
 else{
   if(w.absentTurn!==link.turn||w.absentSince==null){w.absentTurn=link.turn;w.absentSince=now}
   if(now-w.absentSince>=2500){w.absentSince=null;finishTurn()}
 }
 if(changed||w.refreshControls){w.refreshControls=false;sync()}
}
function pumpParty(w,now){
 if(w.seat){
   if(w.inbox){
     const packet=w.inbox;w.inbox='';
     const s=restorePartyState(readMessage(packet));
     if(s.frameId>w.lastFrame){
       s.processed=s.acks[w.seat];s.paused=!!(s.paused||s.waiting);
       if(w.terrain&&(s.epoch!==link.loaded||s.from>link.receivedCuts))s.ground=JSON.parse(w.terrain);
       w.terrain=null;
       link.lastSeen=now;
       guestApply(s);
       if(w.unconfirmed.size&&s.processed>=w.lastBatch&&w.lastBatch<w.inputId)w.sentInput=-1;
       w.lastFrame=s.frameId;
     }
   }
   if(!w.recovering&&!w.transition&&!w.visual?.paused&&(w.angleDraft||w.powerDraft)&&now-(w.lastAim??-Infinity)>=60)flushAim(w);
 }else{
   advancePartyClock(now);
   if(w.mail&&!loadingMap)readPartyMail(w,now);
   if(link.internet!==w)return;
   if(link.lastSent===-Infinity){w.due=0;link.lastSent=now}
 }
 checkPeer(w,now);
 if(now>=w.due&&!w.busy)w.poll();
}

function partySeats(root,members,capacity,id,playing=false){
 root.replaceChildren();
 for(let i=0;i<capacity;i++){
   const member=members[i],cell=document.createElement('div');
   cell.className='partySeat';
   const number=document.createElement('small');
   number.textContent='P'+(i+1);cell.append(number);
   if(member){
     const img=document.createElement('img');img.alt='';img.src=unitArt(member.pilot);
     const label=document.createElement('strong');label.textContent=playing?fighterName(i):onlineName(member.pilot,i);
     const meta=document.createElement('small');
     meta.textContent=playing?(match.fighters[i].hp?'HP '+match.fighters[i].hp:bilingual('탈락','Out')):
       member.id===id?bilingual('나','Me'):i?bilingual('준비','Ready'):bilingual('방장','Host');
     cell.classList.toggle('isMe',member.id===id);
     cell.append(img,label,meta);
   }else{
     cell.classList.add('vacant');
     cell.append(document.createTextNode(bilingual('대기 중','Open')));
   }
   root.append(cell);
 }
}
function showPartyLobby(ticket,field){
 const host=ticket.role==='host',t=bilingual;
 dialog(t('인터넷 대기실','Online lobby'),`<div class="partySetup">
  <div class="inviteRow"><div><small>${t('방 코드','Room code')}</small><strong>${ticket.code}</strong></div>
    <button id="copyInvite" class="mapBtn">${t('코드 복사','Copy code')}</button></div>
  <b id="partyCount" aria-live="polite"></b><div id="partyRoster" class="netRoster"></div>
  <p id="partyMessage" role="status"></p>
  <button id="partyStart" class="modalAction" disabled>${t('대전 시작','Start battle')}</button></div>`);
 const btn=$('partyStart'),note=$('partyMessage'),list=$('partyRoster');
 const copy=$('copyInvite');copy.hidden=!navigator.clipboard;
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(ticket.code);copy.textContent=t('복사 완료','Copied')}catch{copy.textContent=t('직접 입력','Type code')}};
 btn.hidden=!host;
 let stopped=false,busy=false,timer,key='',starting=false;
 function stop(notify=true){
   if(stopped)return;
   stopped=true;clearTimeout(timer);
   $('dlg').removeEventListener('close',stopOnClose);
   if(notify)roomRequest('party-leave',ticket).catch(()=>{});
 }
 const stopOnClose=()=>{if(!$('dlg').open)stop()};
 $('dlg').addEventListener('close',stopOnClose);
 option(t('방 나가기','Leave room'),()=>{stop();internetMenu()});
 btn.onclick=()=>{starting=true;btn.disabled=true;clearTimeout(timer);if(!busy)poll()};
 async function poll(){
   if(stopped||!btn.isConnected)return;
   busy=true;
   try{
     const launch=starting;starting=false;
     const r=await roomRequest(launch?'party-start':'party-lobby',ticket,4200);
     if(stopped||!btn.isConnected)return;
     const fingerprint=JSON.stringify(r.members);
     if(fingerprint!==key){
       key=fingerprint;
       $('partyCount').textContent=t('참가자 ','Players ')+r.members.length+' / '+r.capacity;
       partySeats(list,r.members,r.capacity,ticket.id);
       if(r.teams){
         $('partyCount').textContent=t('팀전 · ','Teams · ')+r.members.length+' / '+r.capacity;
         [...list.children].forEach((c,i)=>{c.firstChild.textContent=(i%2?'B':'A')+' · P'+(i+1);c.style.borderColor=i%2?'#ff9b83':'#58dfef'});
       }
     }
     btn.disabled=(r.teams&&r.members.length!==r.capacity)||r.members.length<2||r.started||starting;
     note.textContent=host?t('친구가 모두 들어오면 시작하세요.','Start when everyone has joined.'):t('방장이 시작할 때까지 기다려 주세요.','Waiting for the host to start.');
     if(r.teams)note.textContent=t('A팀은 홀수, B팀은 짝수입니다. 정원이 차면 방장이 시작해요.','Odd seats A, even seats B. Start when full.');
     if(r.started){
       note.textContent=t('전장 준비 중…','Loading battlefield…');
       const roster=r.members,wire=new PartyRoom(ticket,roster);wire.teams=!!r.teams;
       const ok=await openingAssets&&await reset(roster.map(p=>p.pilot),field,roster.length,0,roster.length>4?2:1,r.teams?'squads':'bt');
       if(stopped||!btn.isConnected)return;
       if(!ok){note.textContent=t('전장 다시 불러오는 중…','Retrying map…');return}
       stop(false);
       const now=performance.now();
       Object.assign(link,{role:ticket.role,live:true,internet:wire,ready:!host,waiting:false,epoch:host?1:0,
         turn:0,loaded:-1,receivedCuts:0,cuts:[],lastSeen:now,lastSent:0,loading:false,latest:null,heard:0,cues:[]});
       wire.waitingSince=now;
       if(openingBriefing)enterOpeningBattle();else{close();beginAimTimer();sync()}
       pumpLink();
       return;
     }
   }catch(e){
     if(e.status===410){stop(false);note.textContent=t('닫힌 방입니다. 방을 나가서 다시 참가해 주세요.','Room closed. Leave to try again.');btn.disabled=true;return}
     note.textContent=t('연결을 다시 확인하고 있어요…','Reconnecting…');
   }finally{
     busy=false;if(!stopped)timer=setTimeout(poll,starting?0:850);
   }
 }
 poll();
}
