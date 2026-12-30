'use strict';
// The app keeps its offline arena isolated. Internet rooms open on the same
// hosted origin that serves the relay, in the phone's browser.
const hostedGame='https://cloud-crater-duel.jj101204.chatgpt.site/play.html';
async function roomRequest(op,body,timeout=8000){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),timeout);
 try{
   const r=await fetch('/api/rooms/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:abort.signal,cache:'no-store'});
   if(!r.ok){
     const error=new Error(uiText(r.status===409?'방이 없거나 이미 두 명이 참가했습니다.':'방 서버에 연결할 수 없습니다.'));
     error.status=r.status;
     try{error.reason=(await r.json()).error}catch{}
     throw error;
   }
   return await r.json();
 }finally{clearTimeout(timer)}
}
class InternetRoom{
 constructor(ticket){
   this.active=0;this.attempt=0;this.completed=0;this.nextSlot=0;this.due=0;
   this.serial=0;this.lastFrame=0;
   this.unconfirmed=new Map();

   this.ticket=ticket;this.code=ticket.code;this.state=0;
   this.outSeq=0;this.readSeq=0;this.received=0;this.inbox='';
   this.pending=[];this.inputId=0;this.processed=0;this.queue=[];this.packet='';this.lastOK=performance.now();
 }
 label(){return this.transition&&!this.recovering?bilingual('맵 준비 중','Loading map'):this.recovering?bilingual('재연결 중…','Reconnecting…'):bilingual('서버 중계','Relay')}
 fallback(){
   if(this.stream){this.dirty=true;this.ackKey=null;return}
   if(this.state<0)return;
   const queued=new Set(this.queue.map(m=>m.text));
   for(const text of this.unconfirmed.values())if(!queued.has(text))this.queue.push({kind:'input',text});
   this.ackKey=null;clearTimeout(this.timer);if(!this.busy)this.timer=setTimeout(()=>this.poll(),0);
 }
 // The second slot lets fresh commands and frames pass one stalled
 // exchange. Pace by start time and never replay missed timer ticks.
 reserve(now,period){
   if(this.active>=2||now<this.nextSlot||now<this.due||this.state<0||link.internet!==this)return;
   this.active++;this.busy=this.active>=2;
   this.nextSlot=now+32;
   this.due=now+period;
   const timeout=Math.min(8000,Math.max(1300,(this.rtt||260)*5)*2**Math.min(3,this.errors||0));
   return {id:++this.attempt,start:now,timeout};
 }
 release(){this.active--;this.busy=this.active>=2}
 success(q){
   if(q.id<=this.completed)return;
   this.completed=q.id;this.lastOK=performance.now();
   const duration=this.lastOK-q.start;
   this.rtt=this.rtt ? .8*this.rtt+.2*duration : duration;
   this.errors=0;this.closedSince=null;
 }
 failure(q,error){
   if(this.state<0||this!==link.internet||q.id<=this.completed)return;
   this.completed=q.id;
   this.lastIssue='HTTP '+(error.status||'timeout');
   this.errors=(this.errors||0)+1;
   const now=performance.now();
   if(error.status===410&&(this.group||error.reason==='closed')){
     this.closedSince??=now;
     if(now-this.closedSince>=6000){
       this.state=-1;this.closeReason=bilingual('방이 닫혔거나 만료됐습니다. (410)','Room closed or expired (410)');
     }
   }else this.closedSince=null;
   this.due=now+Math.min(1200,60*this.errors);
   if(this.errors>1)this.nextSlot=this.due;
 }
 async exchange(now){
   const reading=this.ticket.role==='guest';
   const q=this.reserve(now,reading?48:0);
   if(!q)return;
   try{
     // The guest never sends deltas without the preceding unprocessed
     // inputs. The host applies each inputId only once, even after retries.
     let packet='';
     if(reading){
       const dart=this.dart;
       if(dart&&(dart.epoch!==link.epoch||dart.turn!==link.turn||phase!=='end'))this.dart=null;
       if(this.dirty||((this.unconfirmed.size||this.dart)&&now-this.wrote>=240)){
         packet=this.ack||'';
         for(const text of this.unconfirmed.values()){
           if(packet.length+text.length>240000)break;
           packet+=text;
         }
         if(this.dart)packet+=this.dart.text;
         this.dirty=false;this.wrote=now;
       }
     }else{
       packet=this.latest;
       this.latest='';
     }
     if(packet)this.outSeq++;
     const data=await roomRequest('sync',{...this.ticket,stream:2,ack:this.readSeq,seq:this.outSeq,packet},q.timeout);
     if(this!==link.internet||this.state<0)return;
     this.success(q);
     // Delivery order can differ from request order. Only the mailbox
     // sequence determines freshness. Delayed replies cannot rewind play.
     if(data.incoming>this.received&&data.packet){
       this.relayAt=performance.now();this.inbox=data.packet;this.received=data.incoming;
     }
   }catch(error){
     if(reading&&q.id>this.completed)this.dirty=true;
     this.failure(q,error);
   }finally{this.release()}
 }
 openLink(){this.poll();return true}
 status(){return this.state}
 send(text,kind,id){
   if(this.state<0)return false;
   if(kind==='input'&&id)this.unconfirmed.set(id,text);
   if(this.stream){
     if(text.length>250000)return false;
     if(kind==='state'||kind==='loading'){
       this.latest=text;this.exchange(performance.now());
     }else{
       if(kind==='ack')this.ack=text;
       if(kind==='dart')this.dart={text,epoch:link.epoch,turn:link.turn};
       this.dirty=true;this.due=0;
     }
     return true;
   }
   // Input/dart messages must arrive once and in order. A newer snapshot or
   // acknowledgement supersedes an older unsent one.
   if(kind==='state'||kind==='ack')this.queue=this.queue.filter(x=>x.kind!==kind);
   if(text.length>250000)return false;
   if(kind==='input'&&this.queue.some(m=>m.text===text))return true;
   this.queue.push({kind,text});
   if(this.state===1&&!this.busy&&!this.errors&&kind!=='ack'){
     clearTimeout(this.timer);this.timer=setTimeout(()=>this.poll(),0);
   }
   return true;
 }
 receive(){const data=this.inbox;this.inbox='';this.readSeq=this.received;return data}
 async poll(){
   if(this.state<0||this.busy||this.stream)return;
   this.busy=true;let delay=350;
   if(!this.packet&&this.queue.length){
     while(this.queue.length&&this.packet.length+this.queue[0].text.length<=250000)this.packet+=this.queue.shift().text;
     this.outSeq++;
   }
   try{
     // A single hung request used to occupy the relay for eight seconds.
     // Retry the exact same sequence before the game has to enter recovery.
     // Back off for slow networks and keep the full timeout in the lobby.
     const started=performance.now();
     const timeout=this.state===1?
       Math.min(8000,Math.max(1300,(this.rtt||300)*5)*2**Math.min(3,this.errors||0)):8000;
     const data=await roomRequest('sync',{...this.ticket,ack:this.readSeq,seq:this.outSeq,packet:this.packet},timeout);
     if(this.state<0)return;
     if(!this.state&&data.paired&&this.ticket.role==='host'){
       this.guestPilot=Number.isInteger(data.guestPilot)&&units[data.guestPilot]?data.guestPilot:undefined;
     }
     const duration=performance.now()-started;
     this.rtt=this.rtt?this.rtt*.8+duration*.2:duration;
     this.errors=0;this.closedSince=null;this.lastOK=performance.now();this.state=data.paired?1:0;delay=this.state?18:450;
     // On the relay, overlap the guest read cadence with the host's 48ms
     // publishing cadence. Slow requests already supply their own spacing.
     if(this.state===1&&this.ticket.role==='guest')delay=Math.max(4,Math.min(18,48-duration));
     if(data.accepted===this.outSeq)this.packet='';
     if(data.incoming>this.received){
       this.relayAt=this.lastOK;this.inbox=this.ticket.role==='guest'?data.packet:this.inbox+data.packet;this.received=data.incoming;
     }
     if(this.state===1&&data.stream===2&&!this.packet&&!this.queue.length){
       this.stream=true;this.busy=false;this.due=0;this.ackKey=null;return;
     }
   }catch(error){
     // Only a confirmed missing room can end the session before the peer timeout.
     this.lastIssue='HTTP '+(error.status||'timeout');
     if(error.status===410&&error.reason==='closed'){
       this.closedSince??=performance.now();
       if(performance.now()-this.closedSince>=6000){
         this.closeReason=bilingual('방이 닫혔거나 만료됐습니다. (410)','Room closed or expired (410)');
         this.state=-1;this.busy=false;return;
       }
     }else this.closedSince=null;
     this.errors=(this.errors||0)+1;
     delay=Math.min(1000,150*this.errors);
   }
   this.busy=false;
   // Controls or a fresh host pose may have arrived while sync was in flight.
   // Preserve error backoff and the single in-flight request.
   if(!this.errors&&this.state===1&&!this.packet&&this.queue.some(m=>m.kind!=='ack'))delay=0;
   if(this.state>=0)this.timer=setTimeout(()=>this.poll(),delay);
   if(this.freshPose&&!this.errors&&!this.packet&&this.state===1&&this===link.internet){
     this.freshPose=false;
     pumpLink();
   }
 }
 closeLink(notify=true){
   this.state=-1;clearTimeout(this.timer);
   if(notify)roomRequest('leave',this.ticket).catch(()=>{});
 }
}
function internetMenu(){
 if(link.live){
   const room=link.internet,r=room.report;
   let info='<p>'+room.label()+'</p>';
   if(r){
     info+='<p>'+bilingual('최근 화면 ','Display ')+r.fps+' FPS'+(r.extra?bilingual(' · 보조 그리기 ',' · Extra draws ')+r.extra+bilingual('회/초','/s')+'<br>':' · ')+bilingual('수신 ','Updates ')+r.rate+bilingual('회/초','/s')+'<br>'+
       bilingual('최근 최대 수신 간격 ','Recent longest update gap ')+r.gap+' ms<br>'+
       bilingual('경기 최대 수신 간격 ','Match longest update gap ')+Math.round(room.longestGap||0)+' ms<br>'+
       bilingual('최근 2초 동안 45ms 이상 지연된 프레임 ','Recent frames ≥45ms ')+r.slow+bilingual('회','')+'</p>';
   }
   dialog(room.group?bilingual('인터넷 개인전','Online battle'):uiText('인터넷 1대1'),info);
   if(room.group){
     const list=document.createElement('div');list.className='netRoster';
     partySeats(list,room.peers,room.peers.length,room.ticket.id,true);
     $('dlgBody').append(list);
   }
   action(uiText('대전 계속'),close);option(uiText('연결 종료'),()=>leaveLink());return;
 }
 onlineChoices();
}
function showRoomCode(wire){
 const box=document.createElement('p');box.className='roomCode';box.textContent=uiText('방 코드')+'  '+wire.code;
 $('dlgBody').append(box);
 if(navigator.clipboard)option(uiText('방 코드 복사'),async()=>{
   try{await navigator.clipboard.writeText(wire.code);box.textContent=uiText('복사됨')+' · '+wire.code}catch{box.textContent=uiText('방 코드')+'  '+wire.code}
 });
}
