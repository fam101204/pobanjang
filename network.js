'use strict';

function netIcon(type){
 const shapes={
  back:'<path d="M15 5l-7 7 7 7" stroke-width="4"/>',
  next:'<path d="M9 5l7 7-7 7" stroke-width="4"/>',
  down:'<path d="M5 9l7 7 7-7" stroke-width="3"/>',
  world:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M3 8h18M3 16h18"/>',
  grid:[2,13].map(x=>[2,13].map(y=>'<rect fill="currentColor" stroke="none" x="'+x+'" y="'+y+'" width="9" height="9" rx="2.1"/>').join('')).join(''),
  pen:'<path fill="currentColor" stroke-width="1.2" d="M3 16l11-11 5 5L8 21l-6 1zM16 3l1-1q1-1 2 0l3 3q1 1 0 2l-1 1z"/>',
  tick:'<path d="M4 12l5 5L20 6" stroke-width="3.8"/>',
  leaf:'<path fill="currentColor" stroke="none" d="M6 18C-1 4 15 7 21 2c.6 13-4 19-13 17L4 23l-2-1 13-13z"/>',
  robot:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 3v4M2 11v5m20-5v5M9 12v2m6-2v2M9 17h6"/><circle cx="12" cy="3" r="1"/>'
 };
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[type]+'</svg>';
}
function netHeader(title,body,back){
 dialog(title,body);
 const dlg=$('dlg'),button=document.createElement('button');
 dlg.classList.add('networkPanel');
 button.className='goBack';button.setAttribute('aria-label',bilingual('이전','Back'));
 button.innerHTML=netIcon('back');button.onclick=back;
 $('dlgTitle').before(button);
 dlg.scrollTop=0;
 button.focus({preventScroll:true});
}
function localPlayers(count=2){
 const t=bilingual;
 dialog(uiText('한 기기로 번갈아'),'<div class="pickerLabel">'+uiText('전체 참가 수')+'</div><div id="numberGrid" class="numberGrid"></div><p id="lineup"></p>');
 const change=n=>{count=n;$('lineup').textContent=t(n+'명이 한 기기에서 차례로 플레이해요.',n+' players take turns on this device.')};
 for(let i=2;i<=8;i++)choice($('numberGrid'),i+t('명',''),count===i,()=>change(i));
 change(count);
 action(uiText('캐릭터 선택'),()=>{
   if(openingBriefing){
     setup.mode='local';setup.count=count;showPilot();return;
   }
   const selection={mode:'local',count,pilots:idsNow().slice(0,count)};
   showPilot(0,selection,()=>newMatch(t('한 기기로 번갈아 플레이합니다.','Play on one device.'),()=>reset(selection.pilots,map,count,(variant+1)%3,sizeIndex,'local')));
 });
 option(t('네트워크게임으로 돌아가기','Back to multiplayer'),internetMenu);
}

// Keep the form mounted underneath the picker. Changing faction, returning
// from the grid or switching to Join must never clear a partially typed code.
function onlineChoices(){
 const t=bilingual, title=t('네트워크게임','Multiplayer'), online=t('인터넷 2~8인','Online · 2–8 players');
 if(location.origin!==new URL(hostedGame).origin){
   // GitHub Pages has no room relay. Open the hosted lobby.
   dialog(title,'<a class="netOpenWeb" href="'+hostedGame+'?lang='+gameLanguage+'&amp;online=1">'+netIcon('world')+online+'</a>');
   option(uiText('한 기기로 번갈아'),()=>localPlayers());option(t('이전','Back'),playerMenu);return;
 }
 const pickerTitle=t('캐릭터 선택','Choose pilot');
 const personal=t('자동 이름','Auto name');
 const rememberKey='pbOnlinePilot';
 let pilot=openingBriefing?setup.pilots[0]:match?.fighters[panelSeat('p')]?.id;
 try{
   const remembered=localStorage.getItem(rememberKey);
   if(openingBriefing&&remembered!==null&&Number.isInteger(+remembered)&&units[+remembered])pilot=+remembered;
 }catch{}
 if(!units[pilot])pilot=0;
 let cap=2,join=false,selecting=false,chosen=pilot;

 const cancel=()=>{
   if($('dlgBody').inert)return;
   if(selecting){closePicker(false);return}
   if(!$('netMethods').hidden){toggleMethods(false);return}
   playerMenu();
 };
 netHeader(title,`
 <section id="netMain">
  <div class="netStage">
   <button type="button" id="netConnect" aria-expanded="false" aria-controls="netMethods">${netIcon('world')}${online}${netIcon('down')}</button>
   <button type="button" id="pilotSelect">${netIcon('grid')}${pickerTitle}</button>
   <button type="button" id="netPrev" class="netArrow" aria-label="${t('이전 캐릭터','Previous pilot')}">${netIcon('back')}</button>
   <button type="button" id="pilotPortrait" aria-label="${pickerTitle}"><img alt="" id="netIcon" draggable="false"></button>
   <button type="button" id="netNext" class="netArrow" aria-label="${t('다음 캐릭터','Next pilot')}">${netIcon('next')}</button>
   <section id="netMethods" hidden>
    <button id="netOnline">${netIcon('tick')}${online}</button>
    <button id="netLocal">${uiText('한 기기로 번갈아')}</button>
   </section>
  </div>
  <section class="netForm">
   <div class="netName"><b>${personal}</b><span id="netName" aria-live="polite"></span></div>
   <div class="netTabs">
    <button id="createTab" aria-pressed="true">${t('방 만들기','Create room')}</button>
    <button id="joinTab" aria-pressed="false">${t('코드로 참가','Join by code')}</button>
   </div>
   <div id="createPane">
    <div class="netLimit"><b id="capTitle">${t('최대 인원','Player limit')}</b>
    <label id="partyMapRow" hidden>${t('전장','Map')}<select id="partyMap"></select>${netIcon('down')}</label></div>
    <div id="capacity" role="group" aria-labelledby="capTitle"></div>
    <label id="squadLine" hidden><input id="squadOption" type="checkbox"><span></span></label>
   </div>
   <div id="joinPane" hidden><label for="partyCode">${t('방 코드 숫자 7자리','7-digit room code')}</label>
    <input id="partyCode" type="text" inputmode="numeric" maxlength="7" autocomplete="off" enterkeyhint="go" placeholder="0000000">
   </div>
   <p id="roomHint" role="status"></p>
   <button id="roomGo" class="netGold"></button>
  </section>
 </section>
 <section id="netPicker" hidden>
  <div id="netFactions" class="netTabs"></div>
  <div id="netPilots" role="group" aria-label="${pickerTitle}"></div>
  <button id="netConfirm" class="netGold"></button>
 </section>`,cancel);
 const panel=$('dlg'),root=$('dlgBody'),name=$('netName'),field=$('partyCode'),note=$('roomHint'),go=$('roomGo');
 const opts=$('netMethods'),top=$('netConnect'),open=$('pilotSelect'),list=$('netPilots');
 function toggleMethods(show){
   opts.hidden=!show;top.setAttribute('aria-expanded',String(show));
   if(show)$('netOnline').focus({preventScroll:true});
 }
 top.onclick=()=>toggleMethods(opts.hidden);
 $('netOnline').onclick=()=>toggleMethods(false);
 $('netLocal').onclick=()=>localPlayers();
 $('netMain').addEventListener('click',e=>{
   if(!opts.hidden&&!opts.contains(e.target)&&!top.contains(e.target))toggleMethods(false);
 });
 function displayPilot(id){
   pilot=id;
   const base=units[id][0];
   previewName();
   $('netIcon').src=unitArt(id);$('netIcon').alt=base;
   $('pilotPortrait').setAttribute('aria-label',pickerTitle+' · '+base);
 }
 function step(dir){displayPilot((pilot+dir+units.length)%units.length)}
 $('netPrev').onclick=()=>step(-1);$('netNext').onclick=()=>step(1);
 function previewName(){
   name.textContent=join?units[pilot][0]+t(' + 참가 번호',' + number'):onlineName(pilot,0);
 }
 displayPilot(pilot);

 const remembered=[0,10];
 function mark(id){
   chosen=id;remembered[factionOf(id)]=id;
   for(const b of list.children)b.setAttribute('aria-pressed',String(+b.dataset.pilot===id));
   $('netConfirm').innerHTML=netIcon('tick');
   $('netConfirm').append(document.createTextNode(t(units[id][0]+' 선택','Select '+units[id][0])));
 }
 function faction(i){
   list.replaceChildren();
   Array.from($('netFactions').children).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
   for(const [id,unit] of units.entries()){
     if(factionOf(id)!==i)continue;
     const b=document.createElement('button');b.dataset.pilot=id;
     b.innerHTML='<img alt="" draggable="false" src="'+unitArt(id)+'"><b></b>'+netIcon('tick');
     b.querySelector('b').textContent=unit[0];b.onclick=()=>mark(id);list.append(b);
   }
   mark(remembered[i]);
 }
 factionNames.forEach((label,i)=>{
   const b=choice($('netFactions'),label,false,()=>faction(i));
   b.insertAdjacentHTML('afterbegin',netIcon(i?'robot':'leaf'));
 });
 function closePicker(confirm){
   selecting=false;if(confirm)displayPilot(chosen);
   $('dlgTitle').textContent=title;
   $('netMain').hidden=false;$('netPicker').hidden=true;
   panel.scrollTop=0;open.focus({preventScroll:true});
 }
 open.onclick=$('pilotPortrait').onclick=()=>{
   selecting=true;toggleMethods(false);$('dlgTitle').textContent=pickerTitle;
   $('netMain').hidden=true;$('netPicker').hidden=false;
   const side=factionOf(pilot);remembered[side]=pilot;faction(side);
   panel.scrollTop=0;$('netFactions').children[side].focus({preventScroll:true});
 };
 $('netConfirm').onclick=()=>closePicker(true);
 for(const node of [$('netMain'),$('netPicker')])node.onkeydown=e=>{
   if(e.key==='Escape'&&(selecting||!opts.hidden)){e.preventDefault();cancel()}
 };
 fields.forEach((f,i)=>$('partyMap').add(new Option(f[0],i)));
 $('partyMap').value=String(openingBriefing?setup.map:map);
 function update(){
   previewName();
   $('createTab').setAttribute('aria-pressed',String(!join));$('joinTab').setAttribute('aria-pressed',String(join));
   $('createPane').hidden=join;$('joinPane').hidden=!join;
   $('partyMapRow').hidden=cap===2;
   $('squadLine').hidden=![4,6,8].includes(cap);
   if($('squadLine').hidden)$('squadOption').checked=false;
   $('squadLine').lastChild.textContent=t('팀전 ','Teams ')+cap/2+' : '+cap/2;
   note.classList.remove('netIssue');
   note.textContent=join?t('방장이 보낸 코드를 입력해 주세요.','Enter the code from the host.'):
     cap===2?t('두 명이 모이면 바로 시작해요.','Starts when both players join.'):
     t('2명부터 방장이 시작할 수 있어요.','The host can start with 2 or more players.');
   if(!join&&$('squadOption').checked)note.textContent=t('정원이 차면 팀전을 시작할 수 있어요.','Start when all seats are filled.');
   go.textContent=join?t('참가하기','Join room'):t(cap+'인 방 만들기','Create room for '+cap);
   go.insertAdjacentHTML('beforeend',netIcon('next'));
 }
 $('squadOption').onchange=update;
 for(let n=2;n<=8;n++)choice($('capacity'),String(n),n===cap,()=>{cap=n;update()});
 $('createTab').onclick=()=>{join=false;update()};
 $('joinTab').onclick=()=>{join=true;update();field.focus()};
 field.oninput=()=>{field.value=field.value.replace(/[^0-9]/g,'');if(note.classList.contains('netIssue'))update()};
 field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go.click()}};
 function warn(msg){note.classList.add('netIssue');note.textContent=msg}
 go.onclick=async()=>{
   if(root.inert)return;
   const code=field.value;
   if(join&&!/^[0-9]{7}$/.test(code)){warn(t('방 코드 7자리를 확인해 주세요.','Check the 7 digits.'));field.focus();return}
   const id=pilot,chosenMap=+$('partyMap').value;
   root.inert=true;note.classList.remove('netIssue');note.textContent=t('방에 연결 중…','Connecting…');
   try{
     const ticket=await roomRequest(join?'join':'create',join?{code,pilot:id}:{capacity:cap,pilot:id,teams:$('squadOption').checked});
     root.inert=false;
     if(!panel.open||!go.isConnected){roomRequest(ticket.group?'party-leave':'leave',ticket).catch(()=>{});return}
     try{localStorage.setItem(rememberKey,String(id))}catch{}
     if(openingBriefing)setup.pilots[0]=id;
     if(ticket.group){showPartyLobby(ticket,chosenMap);return}
     const room=new InternetRoom(ticket);
     room.hostPilot=id;
     await startLink(join?code:'',room);
   }catch(e){
     warn(e.status===409?t('방이 없거나, 가득 찼거나, 이미 시작했어요.','Room unavailable, full or already started.'):
       t('연결하지 못했습니다. 다시 시도해 주세요.','Could not connect. Please try again.'));
   }finally{if(go.isConnected)root.inert=false}
 };
 update();
}
