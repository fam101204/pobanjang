'use strict';
// Only local rewards live here. They never enter the ballistic simulation.
const earth=(()=>{
 const key='pobanjang-earth-v1',t=bilingual;
 const zones=[['메마른 숲','Forest','가뭄 괴물','Drought',6,'#ffae4a',4,0],['오염된 바다','Ocean','플라스틱 괴물','Plastic',8,'#49e6d8',1,2],['녹아내리는 빙하','Ice','폭염 괴물','Heat',2,'#ff6845',7,9],['회색 도시','City','미세먼지 괴물','Smog',9,'#bf9bff',2,8],['지구의 하늘','Sky','폭풍대왕','Storm King',0,'#7ccfff',3,12]];
 const goods=[['기본','Original',0,''],['산호빛 전차','Coral paint',300,'#ff5954'],['민트 전차','Mint paint',400,'#26f6bc'],['별빛 전차','Starlight paint',600,'#b082ff'],['숲의 깃발','Forest flag',250,'#19b673'],['노을 깃발','Sunset flag',350,'#ff7a30'],['별똥별 궤적','Comet trail',500,'#ffdc50'],['오로라 궤적','Aurora trail',700,'#43ffe6']];
 const tasks=[['한 판 완료','Finish a match',1,100],['적 전차 직격','Direct hits',3,150],['더블샷 사용','Use a double shot',1,100],['다른 전차로 출전','Different pilots',2,150],['보스전 완료','Finish a boss battle',1,200]];
 let data,available=true,chapter=null,focusPilot=0,returnTo,tab=0;
 const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 function calendar(now=new Date()){
  const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
  return [day,Math.floor((day+3)/7)]
 }
 function read(now){
  let s={};try{s=JSON.parse(localStorage.getItem(key))||{}}catch{available=false}
  const [day,week]=calendar(now);
  const arr=a=>Array.isArray(a)?a.filter(Number.isInteger):[];
  data={day,week,coins:num(s.coins),stage:Math.min(5,num(s.stage)),games:num(s.games),hits:num(s.hits),wins:num(s.wins),lastRoom:Array.isArray(s.lastRoom)?s.lastRoom.slice(0,8).map(r=>[num(r?.[0])%20,num(r?.[1]),num(r?.[2]),!!r?.[3]]):[],friends:[0,1,2].map(i=>num(s.friends?.[i])),owned:arr(s.owned),gear:[0,1,2].map(i=>num(s.gear?.[i])),recent:Array.isArray(s.recent)?s.recent.slice(-32):[],weekly:week===s.week&&!!s.weekly,
    pilots:day===s.day?arr(s.pilots):[],counts:tasks.map((_,i)=>day===s.day?num(s.counts?.[i]):0)};
  return data;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(data));available=true}catch{available=false}}
 const weekly=()=>data.week*13%fields.length;
 const level=id=>Math.min(50,1+Math.floor((masteryPoints[id]||0)/30));
 function finish(m,seat,win,draw,kind,field,now){
  if(!m?.earthId||!m.fighters[seat]||kind==='local')return 0;
  read(now);if(data.recent.includes(m.earthId))return 0;
  data.recent.push(m.earthId);data.recent=data.recent.slice(-32);
  const pilot=m.fighters[seat],hits=num(pilot.directHits),boss=kind==='boss',before=data.coins;
  data.games++;data.hits+=hits;if(win)data.wins++;
  if(!aiMode(kind)){
   data.friends[draw?2:win?0:1]++;
   data.lastRoom=m.fighters.map((f,i)=>[num(f.id)%20,num(f.directHits),num(f.hp),i===seat])
  }
  if(!data.pilots.includes(pilot.id))data.pilots.push(pilot.id);
  const increments=[1,hits,pilot.earthDouble?1:0,1,boss?1:0];
  tasks.forEach((task,i)=>{
    let count=data.counts[i];if(count>=task[2])return;
    data.counts[i]=Math.min(task[2],i===3?data.pilots.length:count+increments[i]);
    if(data.counts[i]===task[2])data.coins+=task[3];
  });
  if(!data.weekly&&field===weekly()){data.weekly=true;data.coins+=300}
  if(boss&&win&&m.fighters[1]?.chapter===data.stage&&data.stage<5){data.stage++;data.coins+=200;if(chapter!==null)chapter=Math.min(4,data.stage)}
  save();return data.coins-before;
 }
 function settle(){
  if(!match||phase!=='end'||!match.earthId||last===match.earthId||mode==='local')return;
  last=match.earthId;
  const survivor=match.fighters.findIndex(f=>f.hp>0),seat=mySeat(),won=survivor>=0&&sideOf(seat)===sideOf(survivor);
  const reward=finish(match,seat,won,survivor<0,mode,map);
  if(mode==='boss'&&chapter!==null&&match.fighters[1].chapter!=null)match.nextMap=zones[chapter][4];
  if(!available||reward){
   const msg=document.createElement('div');msg.className='ecoToast';msg.role='status';
   msg.textContent=available?(mode==='boss'&&won&&data.stage===match.fighters[1].chapter+1?t('복구 성공 · ','Restored · '):'')+'+'+reward+t(' 코인',' coins'):t('기기 저장 불가','Storage unavailable');
   document.body.append(msg);setTimeout(()=>msg.remove(),2900)
  }
 }
 let last='';
 function equip(i,slot){
  read();if(!Number.isInteger(i)||!goods[i]||!Number.isInteger(slot)||slot<0||slot>2||i&&slot!==(i<4?0:i<6?1:2))return false;
  if(i&&!data.owned.includes(i)){
   if(data.coins<goods[i][2])return false;
   data.coins-=goods[i][2];data.owned.push(i);
  }
  data.gear[slot]=i;save();return available
 }
 const color=slot=>goods[data.gear[slot]]?.[3]||'';
 const name=i=>t(zones[i][2],zones[i][3]);
 function weapons(i){
  return i===4?stormWeapons:zones[i].slice(6).map((id,n)=>({...arsenal[id][0],name:name(i)+' · '+arsenal[id][0].name}))
 }
 const cache=[];
 function monster(i){
  if(i===4)return art.stormKing;
  if(cache[i])return cache[i];
  const c=document.createElement('canvas');c.width=300;c.height=240;
  const g=c.getContext('2d'),ink='#11263c',tint=zones[i][5];
  g.scale(3,3);g.lineJoin='round';g.lineWidth=2;
  function oval(x,y,w,h,col,rot=0){g.fillStyle=col;g.strokeStyle=ink;g.beginPath();g.ellipse(x,y,w,h,rot,0,Math.PI*2);g.fill();g.stroke()}
  function poly(col,...a){g.beginPath();for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=ink;g.stroke()}
  oval(54,65,37,12,'#29374d');for(let j=0;j<5;j++)oval(30+j*12,66,5,5,tint);
  if(i===0){for(let side of [1,-1]){g.save();if(side<0){g.translate(100,0);g.scale(-1,1)}poly('#a86131',32,44,15,24,14,7,21,18,27,11,24,24,39,30);g.restore()}}
  if(i===1)for(let j=0;j<4;j++){g.save();g.translate(25+j*17,26);g.rotate((j-2)*.22);poly('#8cdff0',-7,12,-7,-8,-3,-12,-3,-19,3,-19,3,-12,7,-8,7,12);poly('#ff7369',-4,-15,-4,-20,4,-20,4,-15);g.restore()}
  if(i===2)poly('#ffb728',15,47,12,17,29,27,46,2,55,21,70,8,68,29,94,17,81,55);
  if(i===3)for(let j=0;j<7;j++)oval(14+12*j,32-Math.sin(j*.52)*16,12,13,'#6a5c85');
  let v=g.createLinearGradient(0,20,0,62);v.addColorStop(0,tint);v.addColorStop(1,'#37435a');
  oval(51,42,35,24,v);oval(46,42,27,14,ink);
  poly('#fff5a7',23,35,41,42,36,46,26,44);poly('#fff5a7',48,43,66,34,61,45,54,47);
  for(let j=0;j<3;j++)oval(38+j*7,53,1.8,3,'#fffbe2');
  poly('#557999',6,46,27,51,27,59,6,58);oval(7,52,4,8,tint);oval(7,52,1,4,ink);
  c.src=c.toDataURL();cache[i]=c;return c
 }
 function globe(c,n){
  const g=c.getContext('2d');g.scale(2,2);g.translate(60,60);
  function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=col;g.fill()}
  dot(0,0,55,'#91ecff26');dot(0,0,50,'#bbf6ff');dot(0,0,48,n>=2?'#179de3':'#427694');
  g.beginPath();g.arc(0,0,48,0,7);g.clip();
  const land=n?'#70d86d':'#bc985b';
  for(const points of [[-48,-23,-22,-44,-2,-33,-8,-20,-21,-15,-17,-4,-34,5,-50,-9],[-24,6,-6,3,4,15,-7,27,-11,44,-20,34,-22,22,-32,14],[12,-42,43,-32,53,0,29,-6,27,9,15,3,6,-9,16,-20,3,-25],[25,16,39,17,38,30,21,31]]){
   g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.fillStyle=land;g.fill()
  }
  if(n>=3){dot(0,-61,24,'white');dot(6,59,20,'white')}
  for(let i=0;i<4;i++){let x=i*23-36,y=i%2?13:-19;dot(x,y,7,n>=4?'#fff':'#72707c');dot(x+7,y+2,5,n>=4?'#fff':'#72707c')}
  if(n===5){for(let i=0;i<8;i++)dot(Math.sin(i*3)*29,Math.cos(i*5)*26,2,'#ffff89')}
  const v=g.createRadialGradient(-16,-20,8,0,0,48);v.addColorStop(0,'#ffffff33');v.addColorStop(.68,'#14245a00');v.addColorStop(1,'#02184988');dot(0,0,48,v)
 }
 read();
 const labels=()=>[t('지구 복구','Earth'),t('미션','Missions'),t('꾸미기','Garage'),t('기록','Records')];
 function entry(back){
  const b=document.createElement('button');b.className='ecoEntry';b.innerHTML='<canvas width="240" height="240"></canvas><span>'+t('지구 살리기','Save Earth')+' · '+data.stage+'/5</span><b>'+data.coins+' ●  ›</b>';
  globe(b.firstChild,data.stage);b.onclick=()=>{returnTo=back;open(0)};
  $('dlgBody').prepend(b)
 }
 function play(i){
  const weeklyMode=i===-1,field=weeklyMode?weekly():zones[i][4];
  const sel={mode:weeklyMode?'ai':'boss',count:weeklyMode?2:3,pilots:[focusPilot]};
  showPilot(0,sel,async()=>{
   const b=$('briefNext');if(b.disabled)return;b.disabled=true;$('briefBack').disabled=true;
   if(await openingAssets){
    chapter=weeklyMode?null:i;
    const prior=tourChoice;tourChoice='original';
    try{await reset(sel.pilots,field,sel.count,0,1,sel.mode,null,null,0)}finally{tourChoice=prior}
    if((typeof battleLoadError==="undefined"||!battleLoadError)&&match&&map===field&&mode===sel.mode){enterOpeningBattle();return}
   }
   $('briefBack').disabled=false;b.disabled=false;b.textContent=t('다시 시도','Retry')
  });
  $('briefNext').textContent=t('출전 · ','Play · ')+(weeklyMode?fields[field][0]:name(i));
  $('briefBack').onclick=()=>open(tab);
 }
 function open(which){
  read();tab=which;const profile=playerProfile(),n=data.stage;
  const head='<section class="eco"><div class="ecoHero"><canvas width="240" height="240"></canvas><div><strong>'+t('지구 복구 ','Restored ')+n*20+'%</strong><progress value="'+n+'" max="5"></progress><small>'+t('내 코인 ','Coins ')+data.coins+' ●</small></div></div>'+
   '<nav>'+labels().map((s,i)=>'<button data-page="'+i+'" aria-pressed="'+(i===tab)+'">'+s+'</button>').join('')+'</nav>';
  let html='';
  if(!tab){
   html='<p>'+t('보스를 쓰러뜨려 지구를 되살려요. 첫 승리마다 200코인!','Defeat each boss to restore Earth. +200 for each first clear!')+'</p>'+
   zones.map((z,i)=>'<button class="ecoRow" data-zone="'+i+'" '+(i>n?'disabled':'')+'><canvas width="150" height="120"></canvas><span>'+ (i+1)+' · '+t(z[0],z[1])+'<small>'+name(i)+'</small></span><b>'+(i<n?t('복구 완료','Cleared'):i===n?t('도전 ›','Play ›'):t('잠김','Locked'))+'</b></button>').join('');
  }else if(tab===1){
   html='<p>'+t('매일 자정 갱신 · 경기 종료 시 자동 지급','Daily reset at midnight · Paid at match end')+'</p>'+tasks.map(([ko,en,target,bonus],i)=>'<div class="ecoRow"><span>'+t(ko,en)+'<small>'+data.counts[i]+' / '+target+'</small></span><b>'+(data.counts[i]===target?t('획득 ✓','Done ✓'):'+'+bonus+' ●')+'</b></div>').join('')+
    '<button class="ecoRow" data-zone="-1"><img src="'+pbPreviews['art-worlds-preview'+weekly()+'.png']+'" alt=""><span>'+t('주간 전장','Weekly field')+'<small>'+fields[weekly()][0]+'</small></span><b>'+(data.weekly?'✓':'+300 ●')+' ›</b></button><small>'+t('월요일마다 새 전장 · 한 판 완료 보상','New on Monday · Complete one match')+'</small>';
  }else if(tab===2){
   html='<p>'+t('내 화면에서만 보이는 장식입니다. 능력치는 같아요.','Local cosmetics only. Stats stay the same.')+'</p>'+
   [[0,1,2,3],[0,4,5],[0,6,7]].map((group,j)=>'<h3>'+[t('도색','Paint'),t('깃발','Flag'),t('포탄','Trail')][j]+'</h3><div class="ecoShop">'+group.map(i=>'<button data-buy="'+i+'" data-slot="'+j+'" aria-pressed="'+(data.gear[j]===i)+'" '+(i&&!data.owned.includes(i)&&goods[i][2]>data.coins?'disabled':'')+'><i style="background:'+(goods[i][3]||'#9ab3cc')+'"></i>'+t(goods[i][0],goods[i][1])+'<small>'+(data.gear[j]===i?t('사용 중','On'):!i||data.owned.includes(i)?t('장착','Equip'):goods[i][2]+' ●')+'</small></button>').join('')+'</div>').join('');
  }else{
   const medals=[[data.games>=1,'첫 출전','Debut'],[data.hits>=10,'명사수','Ace'],[data.wins>=5,'승부사','Winner'],[n>=1,'숲 지킴이','Forester'],[n===5,'지구 영웅','Hero']];
   html='<div class="ecoRow"><img src="'+profile.rank.src+'"><span>'+profile.rank.name+'<small>AI · '+profile.games+t('판',' games')+'</small></span><b>'+profile.xp+' XP</b></div><p>'+t('친구 대전 · ','Friends · ')+data.friends.map((v,i)=>v+[t('승','W'),t('패','L'),t('무','D')][i]).join(' ')+'</p>'+
    (data.lastRoom.length?'<details><summary>'+t('최근 친구 대전 비교','Last friend match')+'</summary>'+data.lastRoom.map(([id,hits,hp,me],i)=>'<p>P'+(i+1)+(me?t(' (나)',' (me)'):'')+' · '+units[id][0]+' · '+t('직격 ','Hits ')+hits+' · HP '+hp+'</p>').join('')+'</details>':'')+
    '<div class="ecoMedals">'+medals.map(([got,k,e],i)=>'<span style="opacity:'+(got?1:.52)+'"><img src="art-progress-badge-'+i+'.png">'+t(k,e)+'<small>'+(got?'✓':[t('1판','1 game'),t('직격 10','10 hits'),t('5승','5 wins'),t('1단계','Stage 1'),t('5단계','Stage 5')][i])+'</small></span>').join('')+'</div>'+
    showcase(focusPilot)+'<h3>'+t('전차 도감 · 선택하면 다음 도전에 출전','Choose your next pilot')+'</h3><div class="ecoRoster">'+units.map(([u],i)=>'<button data-unit="'+i+'" aria-pressed="'+(focusPilot===i)+'"><img src="'+unitArt(i)+'">'+u+'<small>Lv.'+level(i)+'</small></button>').join('')+'</div><p>'+t('AI 숙련도 30점마다 1레벨 · 20레벨에 강화 장비, 50레벨에 전설 장비를 자동 장착해요. 공격력과 체력은 그대로예요.','One level per 30 AI mastery XP. Enhanced gear at 20, legendary gear at 50. Stats stay the same.')+'</p>';
  }
  dialog(t('지구 살리기','Save Earth'),head+html+'<p>'+(!available?t('저장 공간을 확인하세요','Storage unavailable'):t('이 기기에 저장 · 앱과 웹 기록은 별도예요.','Saved on this device. App and web are separate.'))+'</p><div class="briefNav"><button id="ecoBack"></button><button class="modalAction" id="ecoDone"></button></div></section>');
  stage(2,t('지구 살리기','Save Earth'));$('ecoDone').textContent=t('일반 대전','Standard play');$('ecoDone').onclick=playerMenu;$('ecoBack').onclick=returnTo;
  $('dlg').querySelector('.steps')?.remove();
  const q=s=>$('dlgBody').querySelectorAll(s);
  globe(q('.ecoHero canvas')[0],n);
  q('[data-page]').forEach(b=>b.onclick=()=>open(+b.dataset.page));
  q('[data-zone]').forEach(b=>{let i=+b.dataset.zone;b.onclick=()=>play(i);if(i>=0)openingAssets.then(ok=>{if(ok&&b.isConnected)b.firstChild.getContext('2d').drawImage(monster(i),0,0,150,120)})});
  q('[data-rig]').forEach(c=>preview(c,focusPilot,+c.dataset.rig,true));
  q('[data-unit]').forEach(b=>b.onclick=()=>{
   focusPilot=+b.dataset.unit;
   q('[data-unit]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
   q('.rigShelf')[0].outerHTML=showcase(focusPilot);
   q('[data-rig]').forEach(c=>preview(c,focusPilot,+c.dataset.rig,true));
   q('.rigShelf')[0].scrollIntoView({block:'nearest'})
  });
  q('[data-buy]').forEach(b=>b.onclick=()=>{let i=+b.dataset.buy;if(i&&!data.owned.includes(i)&&!b.dataset.ask){
    const title=b.innerHTML;
    b.dataset.ask='1';b.textContent=t('한 번 더 눌러 구매','Tap again to buy')+' · '+goods[i][2]+' ●';
    setTimeout(()=>{if(b.isConnected){b.innerHTML=title;delete b.dataset.ask}},4000);return
   }equip(i,+b.dataset.slot);open(2)});
 }
 function attach(fighters){
  if(!fighters[1]?.boss)chapter=null;
  if(fighters[1]?.boss&&chapter!==null)fighters[1].chapter=chapter;
  return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 }
 const paintCache=new WeakMap();
 function paint(img,id){
  const dye=color(0);
  if(!dye)return img;
  const known=paintCache.get(img);if(known?.dye===dye)return known.c;
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');
  g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=dye;g.globalAlpha=.55;g.fillRect(0,c.height*.53,c.width,c.height*.47);
  paintCache.set(img,{dye,c});return c
 }
function rig(g,id,stage,front){
 if(!stage)return;
 const bot=id>=10,k=id%10,elite=stage===2;
 const [a,b,c]=[
 ['#ff5526','#ffbd20','#ff2375'],['#00dd84','#bbff26','#00c9ff'],['#be5bff','#ff86ea','#5156ff'],['#30dbff','#ceffff','#505bff'],['#fca214','#fff580','#ff4566'],['#ff5b94','#ffccb2','#f633ff'],['#6bfa4f','#feef68','#06cca1'],['#26dde9','#95ffb8','#0785ff'],['#37e3ad','#fff36b','#397cff'],['#8d52ff','#51ecff','#ff32df'],
 ['#ff9c0d','#fff05f','#f63619'],['#ff4368','#ffbd49','#df2394'],['#c05cff','#f3baff','#7a21ff'],['#00d6ff','#c2ffff','#2378ff'],['#73f8cd','#eaff8c','#06b8ff'],['#ff4937','#ffcb45','#ff2873'],['#2facff','#75ffff','#554dff'],['#ff7d0d','#ffe340','#fd3433'],['#fa53bc','#fff138','#9d3dff'],['#6b66ff','#4efbff','#9a2bfd']][id];
 const ink='#0a1025',white='#fffee7',gold='#ffcb44',hi=elite?'#fffbb4':'#e4fcff',md=elite?'#ffb423':'#92c9fa',lo=elite?'#933512':'#345c9b';
 g.save();g.lineJoin='round';g.lineCap='round';
 function grad(x,y,u,v,...colors){let z=g.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>z.addColorStop(i/(colors.length-1),s));return z}
 const metal=()=>grad(0,-6,0,6,white,md,hi,md,lo,md,hi);
 function shape(fill,stroke,w,...xy){g.beginPath();for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
 const slab=(fill,...xy)=>shape(fill,ink,.55,...xy),line=(col,w,...xy)=>shape(null,col,w,...xy);
 function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function glow(x,y,r,col,sy=1){g.save();g.translate(x,y);g.scale(1,sy);let d=g.createRadialGradient(0,0,0,0,0,r);d.addColorStop(0,col);d.addColorStop(.42,col+'77');d.addColorStop(1,col+'00');circle(0,0,r,d);g.restore()}
 function spark(x,y,r,col){glow(x,y,r*2.5,col);shape(white,null,0,x-r,y,x-.2*r,y-.2*r,x,y-1.45*r,x+.2*r,y-.2*r,x+r,y,x+.2*r,y+.2*r,x,y+1.45*r,x-.2*r,y+.2*r)}
 function leaf(x,y,theta,len,width,tone){
 g.save();g.translate(x,y);g.rotate(theta);g.scale(len/20,width/5);
 let s=new Path2D('M0 0 Q5 -6 13 -4 Q18 -3 21 -5 Q17 2 12 3 Q7 5 0 0Z');
 g.fillStyle=grad(0,0,19,-4,lo,md,hi,md,white);g.strokeStyle=ink;g.lineWidth=1.15;g.stroke(s);g.fill(s);
 g.fillStyle=grad(3,3,18,-4,c,tone,b,white);g.fill(new Path2D('M2 0 Q7 -5 13 -3.2 Q16 -2.6 19 -3.8 Q12 6 2 0'));
 line('#ffffffc9',.37,2,0,11,-.4,18.8,-3.6);line(hi,.28,7,-.3,10,-2.5);line(hi,.28,10,-.4,13,1);
 g.restore()
 }
 function jet(x,y,s,angle){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
 glow(-7,0,13,a,.36);
 shape(grad(-18,0,-4,0,c+'00',c,a,white),null,0,-4,-2.25,-14,-1.6,-11,-.8,-20,0,-10,1.2,-14,1.75,-4,2.15);
 shape(grad(-15,0,-4,0,a+'00',b,white),null,0,-5,-1.45,-16,0,-5,1.4);
 slab(grad(0,-3,0,3,'#d1eaff','#536892','#172442','#506491'),-6,-2.9,2,-2.1,4,2,-6,2.9);
 line(b,.7,-5.8,-2,-5.8,2);
 slab(metal(),-4,-3.5,3,-4,8,-1,8,2,2,3.6,-4,3);
 slab(ink,-3,-1,3,-1.5,6,1,-3,1.5);
 for(let i=0;i<3;i++)line(b,.56,-2+1.6*i,-.55,-2.6+1.6*i,.8);
 line(white,.35,-3,-3,2,-3.5);g.restore()
 }
 function blade(x,y,angle,l){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(l/20,1);
 slab(grad(0,-5,0,3,hi,md,lo,'#192449'),0,0,4,-4,12,-4,14,-3,22,-5,18,0,9,3,3,2);
 slab('#182847',4,-1,7,-3,12,-3,14,-2,20,-3.7,16,-.4,8,1.8);
 shape(grad(5,0,21,-4,c,a,b,white),null,0,6,-1,11,-2,13,-1.3,20,-3.7,16,-.9,9,.8);
 line(hi,.4,3.9,-3.6,11.6,-3.6);line(white,.26,12,-1,19,-3.1);
 for(let i=0;i<3;i++)line(md,.45,5+i*1.6,1,6+i*1.6,2);
 g.restore()
 }
 if(!front){
 glow(-17,-10,elite?23:13,a);glow(0,2.5,23,a,.14);
 if(elite){
 g.save();g.translate(-11,-9);g.rotate(-.15);
 for(let n=0;n<2;n++){g.beginPath();g.ellipse(0,0,20+n*2,19+n*2,0,2.76,5.05);g.strokeStyle=n?a+'8a':b;g.lineWidth=n?.18:.37;g.stroke()}
 for(let i=0;i<14;i++){let u=2.85+i*.158;circle(21*Math.cos(u),20*Math.sin(u),i%3?.22:.48,hi)}
 g.restore()
 }
 if(bot){
 if(elite){blade(-14,-11,4.14+k%3*.09,21);blade(-16,-10,3.74,20);blade(-17,-8,3.32,16);jet(-20,-14,.75,.23)}
 else blade(-14,-9,3.69,15)
 jet(-18,-6,elite?1.08:.89,-.045);
 if(elite)jet(-18,-2,.62,-.13)
 }else{
 let n=elite?5:3;
 for(let i=n-1;i>=0;i--)leaf(-15,-8,4.32-i*(elite?.345:.44)+.055*(k%3),elite?22-i*1.38:14-i*1.7,elite?5.1:4.2,i%2?a:b);
 if(elite){leaf(-16,-8,3.75,14,3.5,a);leaf(-16,-8,3.28,13,3,a)}
 }
 for(let j=0;j<(elite?12:4);j++){let x=-32+((j*29+k*17)%42),y=-29+(j*13+k*3)%21;if(x<-21||y<-25)spark(x,y,.42+(j%3)*.36,j%2?a:b)}
 }else{
 g.translate(-15.7,-7.2);
 if(bot){slab(metal(),-6,-3,-2,-5,4,-3.5,7,-1,4,2,-2,4,-6,2);line(b,.6,-5,-2.5,-1,-4,4,-2.6)}
 else {for(let i=0;i<5;i++)leaf(0,0,i*1.25,5.7,1.8,b)}
 circle(0,0,4.8,ink);circle(0,0,4.37,metal());circle(0,0,3.65,ink);circle(0,0,3.2,c);
 for(let i=0;i<8;i++)circle(Math.cos(i*.785)*4,Math.sin(i*.785)*4,.22,white);
 glow(0,0,5,a);let p=[];for(let j=0;j<10;j++){let r=elite?(j%2?1.62:3.45):2.7;p.push(Math.sin(j*.628)*r,-Math.cos(j*.628)*r)}
 shape(grad(0,-3,0,3,white,b,a,c),hi,.38,...p);spark(-.6,-.75,.94,b);
 if(elite){
 g.translate(15.7,7.2);spark(11,-1.7,.88,a);spark(-10,1,1.05,b);
 }
 }
 g.restore()
}

 const tier=id=>level(id)>=50?2:level(id)>=20?1:0;
 // Cache only the two layers of the equipped pilot. No change to physical bounds.
 const layers=new Map();
 function gear(g,id,front){
  const s=tier(id);if(!s)return;
  const key=id+'-'+s+'-'+front;
  let tile=layers.get(key);
  if(!tile){
   tile=document.createElement('canvas');tile.width=288;tile.height=192;
   const gc=tile.getContext('2d');gc.setTransform(4,0,0,4,176,152);
   rig(gc,id,s,front);
   if(layers.size>=8)layers.delete(layers.keys().next().value);
   layers.set(key,tile)
  }
  g.drawImage(tile,-44,-38,72,48)
 }
 function preview(canvas,id,s=tier(id),stock=false){
  if(!canvas)return;
  function draw(){
   if(!canvas.isConnected||!art.unit[id])return;
   const g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
   g.setTransform(5,0,0,5,206,184);
   rig(g,id,s,false);
   g.drawImage(stock?art.unit[id]:paint(art.unit[id],id),-19,-31,42,34);
   g.save();g.translate(11,-10);g.rotate(-35*Math.PI/180);
   if(id<10){const z=art.ammo.width/2;g.drawImage(art.ammo,0,id*z,z,z,-5,-12,27,24)}
   else{g.fillStyle='#1c2b40';g.fillRect(0,-3,18,6);g.fillStyle='#a9cadd';g.fillRect(0,-2,17,2);g.fillStyle='#394859';g.fillRect(13,-3.6,6,7.2);g.fillStyle=units[id][3];g.fillRect(14,-3,1.5,6)}
   g.restore();rig(g,id,s,true)
  }
  if(art.unit[id]&&art.ammo)draw();else Promise.resolve().then(()=>openingAssets).then(ok=>{if(ok)draw()})
 }
 function showcase(id){
  const names=[t('기본','Base'),t('강화','Enhanced'),t('전설','Legendary')];
  return '<section class="rigShelf"><b>'+units[id][0]+' · Lv.'+level(id)+' · '+t('장착 미리보기','Gear preview')+'</b><div>'+[1,20,50].map((lv,i)=>'<figure class="'+(i===tier(id)?'wearing':'')+'"><canvas data-rig="'+i+'" width="370" height="226"></canvas><figcaption>Lv.'+lv+' '+names[i]+'</figcaption></figure>').join('')+'</div></section>'
 }
 return {entry,home:()=>{returnTo=showIntro;open(0)},attach,settle,finish,read,equip,level,monster,name,weapons,color,paint,gear,tier,preview,weekly,active:()=>chapter!==null,clear:()=>chapter=null}
})();
