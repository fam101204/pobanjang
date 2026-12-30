'use strict';
const $=id=>document.getElementById(id);
const icons={pause:'M8 5v14M16 5v14',team:'M9 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0z M2 21v-2q0-5 5-5t5 5v2z M16 6q5-1 5 3t-5 3m1 3q5 0 5 5',sound:'M3 9h4l5-4v14l-5-4H3z M15 9q4 3 0 6 M18 6q7 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3z M16 9l5 6m0-6-5 6',help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 2v1',gear:'M9 3h6l1 3 3 1 2 3-2 3 1 3-3 3-3-1-2 3-4-1-1-3-3-1-1-4 2-2-1-3 3-2z M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0z',map:'m3 5 6-2 6 3 6-2v14l-6 2-6-3-6 2z M9 3v14m6-11v14',down:'m6 9 6 6 6-6',angle:'M3 19h18M4 18 18 4M11 18q0-4-3-5',bolt:'m13 2-9 12h7l-1 8 10-13h-7z',target:'M12 2v5m0 10v5M2 12h5m10 0h5M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',wind:'M2 8h11q5 0 4-4M2 12h16q5 0 4-4M5 16h7q4 0 4 4',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',rain:'M5 15q-5-5 2-7 3-7 9-2 8 0 5 8H5m2 3-1 4m6-4-1 4m6-4-1 4',orb:'m5 17 3-7 7-6 5 1-1 6-7 7-7 1z M7 11l6 6 M4 19l-2 3'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
$('help').innerHTML=icon('help');$('settings').innerHTML=icon('gear');
const units=[
 [uiText('러스티'),uiText('단풍잎 칼날'),uiText('단풍잎이 회전하며 넓은 범위를 휩씁니다.'),'#ffbb62',35,37],
 [uiText('프로기'),uiText('물방울 튕기기'),uiText('물방울이 땅에서 한 번 튀어 터집니다.'),'#a6e380',38,40],
 [uiText('루나'),uiText('세 갈래 발톱'),uiText('고양이 발톱 모양의 달빛이 세 방향으로 날아갑니다.'),'#c9a4ef',22,22],
 [uiText('폴라'),uiText('고드름 송곳'),uiText('고드름이 명중하면 상대의 다음 발사 속도가 15% 낮아집니다.'),'#9ae0ff',32,35],
 [uiText('비틀'),uiText('가시 독침'),uiText('딱정벌레의 가시 독침이 좁고 깊게 땅을 팝니다.'),'#ffa17f',46,29],
 [uiText('모찌'),uiText('쌍당근'),uiText('두 당근이 서로 다른 속도로 날아갑니다.'),'#ffaac7',26,26],
 [uiText('모스'),uiText('덩굴잎'),uiText('말린 덩굴잎이 명중하면 내 체력이 6 회복됩니다.'),'#7de4bc',32,34],
 [uiText('오울'),uiText('바람깃'),uiText('부엉이의 단단한 날개깃이 빠르게 날아갑니다.'),'#f6c887',55,21],
 [uiText('토르'),uiText('방패씨앗'),uiText('단단한 씨앗을 날리면 다음에 받는 피해가 30% 줄어듭니다.'),'#c4e46a',30,30],
 [uiText('레이븐'),uiText('메아리 깃털'),uiText('까마귀의 울림을 담은 깃털이 같은 자리에서 두 번 터집니다.'),'#c4bceb',26,31],
 [uiText('디거'),uiText('버킷 조각'),uiText('곡식을 거두는 바퀴형 수확 로봇'),'#ffc04c'],
 [uiText('칙폭'),uiText('기관차 바퀴'),uiText('분홍빛 차체에 화물을 싣는 특송 로봇'),'#e47559'],
 [uiText('포지'),uiText('용광로 주괴'),uiText('보라색 시약을 다루는 연구 로봇'),'#ff965f'],
 [uiText('후크'),uiText('견인 갈고리'),uiText('자석 갈고리를 들어 올리는 크레인'),'#efcc64'],
 [uiText('스핀'),uiText('나선 송곳'),uiText('커다란 나선 드릴을 돌리는 굴착차'),'#87cbea'],
 [uiText('리벳'),uiText('용접 캡슐'),uiText('용접면을 쓴 정비 로봇'),'#95ead8'],
 [uiText('터보'),uiText('터빈 날개'),uiText('전력 설비를 정비하는 바퀴형 로봇'),'#9cdfee'],
 [uiText('도즈'),uiText('강철 밀판'),uiText('넓은 밀판을 앞세우는 불도저'),'#efb953'],
 [uiText('티크'),uiText('태엽 톱니'),uiText('궤도로 물자를 운반하는 보급 로봇'),'#e4bb7c'],
 [uiText('큐브'),uiText('압축 큐브'),uiText('고철을 네모로 압축하는 재활용차'),'#91dca1']
];
const pilotTraits=[uiText('광역 폭발'),uiText('튕기는 포탄'),uiText('분산 사격'),uiText('빙결·감속'),uiText('지형 파괴'),uiText('다발 사격'),uiText('명중 시 회복'),uiText('고속 직격'),uiText('피해 감소'),uiText('연쇄 폭발'),uiText('수확 로버'),uiText('특송 로버'),uiText('화학 연구차'),uiText('인양 크레인'),uiText('광산 드릴'),uiText('용접 전차'),uiText('전력 정비차'),uiText('불도저'),uiText('궤도 보급차'),uiText('재활용 수거차')];
const factionNames=[uiText('자연 진영'),uiText('로봇 진영')];
const factionOf=id=>id<10?0:1;
const stormArt='art-storm-king.png';
const stormName=bilingual('폭풍대왕','Storm King');
const unitArt=id=>'art-'+(factionOf(id)?'robot':'unit')+id+'.png?v=crew119';
const pilotMountX=11;
const art={unit:[]},loads=[];
const tourList='KR JP EG BR FR IS CN MN KP TW VN TH LA KH MM MY SG ID PH BN TL IN NP BT BD LK GB IE NL BE LU DK NO SE FI EE LV LT PL CZ SK HU SI HR BA RS SN GM GN GW SL LR CI CV ST AO NA BW ZM ZW MW MZ ZA LS SZ MG ME XK AL MK BG RO MD UA BY RU MA DZ TN LY SD SS ET ER DJ SO FJ SB VU WS TO TV KI NR PW FM MH CK NU PR PK AF MV KZ KG UZ TJ TM IR IQ SY LB JO IL PS SA AE QA BH KW OM YE TR GE AM AZ CY GR IT VA MT SM ES PT AD MC CH AT DE LI AG DM GD KN LC VC CO VE GY SR EC PE BO CL AR UY PY AU NZ PG MU SC KM CA US MX BZ GT HN SV NI CR PA CU JM HT DO BS BB TT KE UG TZ RW BI CD CG GA GQ CM TD CF NG NE BJ TG GH BF ML MR'.split(' ');
const countryNames=new Intl.DisplayNames([gameLanguage],{type:'region'});
const tourName=c=>countryNames.of(c);
const tourPath=c=>'art-tour-'+c+'.webp';
let tourChoice='random',tourActive='';
try{const v=localStorage.getItem('pbWorld');if(v==='original'||tourList.includes(v))tourChoice=v}catch{}
let queuedCountry='';
function tourMenu(getField){
 const sample=tourList[Math.floor(Math.random()*tourList.length)];
 const ko=gameLanguage==='ko', row=document.createElement('label');
 row.style.cssText='display:flex;align-items:center;gap:8px;margin:6px 0;color:#b7eeeb;font-size:14px;font-weight:700';
 row.innerHTML='<img alt="" style="width:22%;height:40px;border-radius:6px;object-fit:cover">'+(ko?'세계 배경':'World')+'<select style="min-width:0;width:0;flex:1;background:#0c3447;color:white;padding:7px;border:1px solid #578a94;border-radius:7px;font:inherit"></select>';
 const menu=row.lastElementChild;
 menu.add(new Option(ko?'무작위 · 200개국/지역':'Random · 200 regions','random'));
 menu.add(new Option(ko?'기존 맵 배경':'Original scenery','original'));
 for(const c of [...tourList].sort((a,b)=>tourName(a).localeCompare(tourName(b),gameLanguage)))menu.add(new Option(tourName(c),c));
 menu.value=tourChoice;
 let previewID=0;function preview(){const n=++previewID;pbURL(menu.value==='original'?'art-worlds-preview'+getField()+'.png':tourPath(menu.value==='random'?sample:menu.value)).then(url=>{if(n===previewID)row.firstChild.src=url}).catch(()=>{})}
 $('mapGrid').addEventListener('click',()=>{if(menu.value==='original')preview()});if(openingBriefing){row.className='country';$('sizeChoices').parentNode.prepend(row)}menu.onchange=preview;preview();$('mapGrid').before(row);
 $('startMap').addEventListener('click',()=>{tourChoice=menu.value;queuedCountry=openingBriefing&&tourChoice==='random'?sample:'';try{localStorage.setItem('pbWorld',tourChoice)}catch{}},true)
}

let backdrop;
const images=new Map();
let battleLoadError='';
function terrainSource(path){
 const m=/^art\/worlds\/([0-9]+)-([0-2])\.png$/.exec(path);
 if(!m||typeof window.PobLink?.terrainPng!=='function')return path;
 const data=window.PobLink.terrainPng(Number(m[1]),Number(m[2]));
 if(!data)throw new Error(path);
 return data;
}
function imageAt(path){
 if(!images.has(path))images.set(path,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{images.delete(path);reject(new Error(path))};pbURL(terrainSource(path)).then(url=>img.src=url,()=>{images.delete(path);reject(new Error(path))})}));
 return images.get(path)
}

for(const [key,file] of Object.entries({pelicanCarry:'pelican-carry',pelicanDrop:'pelican-drop',parcel:'supply-parachute'})){
 loads.push(imageAt('art-plush-'+file+'.png').then(img=>art[key]=img));
}
for(const {kind} of dartItems){
 loads.push(imageAt('art-rewards-'+kind+'.webp').then(img=>{
   const tile=document.createElement('canvas');tile.width=tile.height=128;
   const g=tile.getContext('2d');
   g.beginPath();
   if(g.roundRect)g.roundRect(0,0,128,128,23);else g.rect(0,0,128,128);
   g.clip();g.drawImage(img,0,0,128,128);
   art[kind]=tile;
   const button=$('item-'+kind);
   if(button)delete button.dataset.painted;
 }));
}
for(const name of ['whale','manta','satellite','ship','tree','leaf']){
 loads.push(imageAt('art-support-'+name+'.webp').then(img=>art[name]=img));
}

loads.push(imageAt('art-ammo-wild.png').then(img=>art.ammo=img));
loads.push(imageAt(stormArt).then(img=>art.stormKing=img));
for(let i=0;i<units.length;i++)loads.push(imageAt(unitArt(i)).then(img=>art.unit[i]=img));
const board=$('view'),ctx=board.getContext('2d'),ground=document.createElement('canvas');ground.width=worldWidth;ground.height=WORLD_HEIGHT;
const foliage=document.createElement('canvas');foliage.width=worldWidth;foliage.height=WORLD_HEIGHT;const leaves=foliage.getContext('2d');
const soil=ground.getContext('2d',{willReadFrequently:true});let mask;
const DEFAULT_AIM_SECONDS=20,MIN_AIM_SECONDS=5,MAX_AIM_SECONDS=120;
const validAimSeconds=value=>Number.isInteger(value)&&value>=MIN_AIM_SECONDS&&value<=MAX_AIM_SECONDS;
// At equal impact, removed area is inversely proportional to terrain strength.
const TERRAIN_STRENGTH=2.34;
const CRATER_RADIUS_SCALE=1/Math.sqrt(TERRAIN_STRENGTH);
const PENALTY_HP=20, REPEAT_PENALTY_SECONDS=60;
const penaltyLimit=stage=>stage===1?match.penaltySeconds:REPEAT_PENALTY_SECONDS;
const seaFields=new Set([8,11,16,23,27,30,37,41,43,45]);
const recordKey='pobanjang-ai-records';
let records={};
try{const saved=JSON.parse(localStorage.getItem(recordKey));if(saved&&typeof saved==='object'&&!Array.isArray(saved))records=saved}catch{}
function aiMode(value=mode){return value==='ai'||value==='teams'||value==='boss'}
function sideOf(seat){return teamBattle()?seat%2:seat}
function enemyOf(seat,otherSeat){return sideOf(seat)!==sideOf(otherSeat)}
function battleDecided(){
 const first=match.fighters.findIndex(f=>f.hp>0);
 return first<0||!match.fighters.some((f,i)=>f.hp>0&&enemyOf(first,i));
}
function recordBucket(){return mode==='boss'?'boss':teamBattle()?'teams-'+people/2:people}
function teamSizeLabel(size){return size+uiText(' 대 ')+size}
function readRecord(bucket=recordBucket()){
 const saved=records[bucket]||{};
 return Object.fromEntries(['wins','losses','draws'].map(k=>[k,Number.isSafeInteger(saved[k])&&saved[k]>=0?saved[k]:0]));
}
function playerProfile(){
 return progression.profile(Object.keys(records).map(bucket=>readRecord(bucket)));
}
function displayProgress(){
 const rank=playerProfile().rank, chip=$('playerRank');
 chip.hidden=!(aiMode()||link.live||panelSeat('p')===0);
 if(chip.dataset.rank!==rank.name){
   chip.querySelector('img').src=rank.src;
   chip.querySelector('span').textContent=rank.name;
   chip.title=rank.name;
   chip.dataset.rank=rank.name;
 }
 const score=readRecord(), {badge,rate}=progression.standing(score);
 $('record').hidden=!aiMode();
 $('badgeIcon').hidden=!badge;
 if(badge&&$('badgeIcon').getAttribute('src')!==badge.src)$('badgeIcon').src=badge.src;
 $('badgeName').textContent=badge?badge.name:uiText('승률');
 $('winRate').textContent=rate;
 $('winLoss').textContent=score.wins+uiText('승 ')+score.losses+uiText('패')+(score.draws?' '+score.draws+uiText('무'):'');
}
function recordResult(winner){
 if(!aiMode()||match.recorded)return;
 match.recorded=true;
 match.masteryReward=awardMastery(!!winner&&sideOf(match.fighters.indexOf(winner))===0);
 const record=readRecord();
 record[winner===null?'draws':sideOf(match.fighters.indexOf(winner))===sideOf(0)?'wins':'losses']++;
 records[recordBucket()]=record;
 try{localStorage.setItem(recordKey,JSON.stringify(records))}catch{}
}
const windLevels=[
 {name:uiText('약바람'),min:0,max:0.9},
 {name:uiText('중하바람'),min:1,max:1.9},
 {name:uiText('보통바람'),min:2,max:3.9},
 {name:uiText('중상바람'),min:4,max:5.9},
 {name:uiText('강바람'),min:6,max:8}
];
const defaultWindLevel=1;
let windLevel=defaultWindLevel;
function rollWind(level){
 const {min,max}=windLevels[level];
 const tenths=Math.floor(rand(min*10,max*10+1));
 return tenths/10*(Math.random()<.5?-1:1);
}
const JUMP_SECONDS=120;
let startingHP=DEFAULT_HP, stormSeconds=60, supplySeconds=30, doubleSeconds=60;
const supplyKinds=['heal','double','mine','baobab','dandelion','barrier',...specialKinds];
const supplyModes=['random',...supplyKinds];
let supplyMode='random';
const MINE_DAMAGE=30;
let stormCount=15, supplyCount=5, penaltyInterval=100, aiSeconds=10;
let nextStormAt=0,nextSupplyAt=0,nextDoubleAt=0;
function inRange(n,min,max){return Number.isInteger(n)&&n>=min&&n<=max}
let kits=[], airlift=null, followupVolley=null;
let lightningEnabled=true, battleAge=0, bolts=[], bonusAim=false;
let aimSeconds=DEFAULT_AIM_SECONDS,nextMapAt=null,autoFired=false;
let match,shots=[],blasts=[],sparks=[],marks=[],scenery=[],phase='loading',clock=0,carry=0,prev=0,elapsed=0,shake=0,sound=true,music=true,people=2,mode='ai',map=0,difficulty=0,guide=true;
let fxVolume=defaultMix.fx,bgmVolume=defaultMix.bgm,fxMuted=false;
try{const pref=JSON.parse(localStorage.getItem('skyshell-prefs')||'{}');lightningEnabled=pref.lightningEnabled!==false;
 if(inRange(pref.windLevel,0,windLevels.length-1))windLevel=pref.windLevel;
 if(inRange(pref.startingHP,100,500))startingHP=pref.startingHP;
 if(inRange(pref.stormSeconds,30,300)&&(pref.timingVersion===2||pref.stormSeconds!==120))stormSeconds=pref.stormSeconds;
 if(pref.pelicanTiming===2){if(inRange(pref.supplySeconds*2,30,600))supplySeconds=Number(pref.supplySeconds)}else if(inRange(pref.supplySeconds,30,300))supplySeconds=pref.supplySeconds/2;
 else if(inRange(pref.supplyEvery,1,10))supplySeconds=Math.min(300,stormSeconds*pref.supplyEvery)/2;
 if(inRange(pref.doubleSeconds,30,300))doubleSeconds=pref.doubleSeconds;
 if(inRange(pref.penaltyInterval,30,300))penaltyInterval=pref.penaltyInterval;
 if(inRange(pref.aiSeconds,2,60))aiSeconds=pref.aiSeconds;
 if(supplyModes.includes(pref.supplyMode))supplyMode=pref.supplyMode;
 if(inRange(pref.supplyCount,0,30)&&(pref.supplyCountVersion===2||pref.supplyCount!==10))supplyCount=pref.supplyCount;
 if(inRange(pref.tornadoCount,-1,30)&&(pref.tornadoCountVersion===3||pref.tornadoCount!==5&&(pref.tornadoCountVersion===2||pref.tornadoCount!==7)))tornadoCount=pref.tornadoCount;
 if(inRange(pref.stormCount,0,30)&&(pref.stormCountVersion===2||pref.stormCount!==10))stormCount=pref.stormCount;
 if(inRange(pref.fxVolume,0,100))fxVolume=pref.fxVolume;
 if(inRange(pref.bgmVolume*2,0,200)&&typeof pref.bgmVolume==="number"&&(pref.bgmVolume!==65||pref.mixVersion===2))bgmVolume=pref.bgmVolume;
 fxMuted=pref.fxMuted===true;
 if(validAimSeconds(pref.aimSeconds))aimSeconds=pref.aimSeconds;sound=pref.sound!==false;music=pref.music!==false;guide=pref.guide!==false;difficulty=0;}catch{}
function prefs(){try{localStorage.setItem('skyshell-prefs',JSON.stringify({sound,music,fxMuted,fxVolume,bgmVolume,mixVersion:2,guide,windLevel,aimSeconds,lightningEnabled,startingHP,timingVersion:2,pelicanTiming:2,stormSeconds,supplySeconds,doubleSeconds,supplyMode,supplyCount,supplyCountVersion:2,stormCountVersion:2,stormCount,tornadoCountVersion:3,tornadoCount,penaltyInterval,aiSeconds}))}catch{}}
function soundUI(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').setAttribute('aria-label',sound?bilingual('전체 음소거','Mute all'):bilingual('전체 소리 켜기','Unmute'));$('sound').setAttribute('aria-pressed',sound)}
const effects=new BattleSound();
effects.music=music;
effects.setLevels(fxMuted?0:fxVolume,bgmVolume);
effects.onCue=recordBattleCue;
function volumePanel(){
 const t=bilingual;
 const panel=document.createElement('section');
 panel.className='volumePanel';
 const labels={fx:t('게임 효과음','Game effects'),bgm:t('배경음악','Music')};
 const rows=Object.entries(labels).map(([id,label])=>`
   <div class="mixRow ${id}">
     <button type="button" class="mixToggle" data-channel="${id}"></button>
     <label for="${id}Volume">${label}</label>
     <input type="range" id="${id}Volume" min="0" max="100" step="${id==='bgm'?0.5:1}">
     <output for="${id}Volume"></output>
   </div>`).join('');
 panel.innerHTML=`<div class="mixHead"><strong>${t('소리 설정','Audio')}</strong>
   <button type="button" class="mixPreview">${t('▶ 발사음 듣기','▶ Test shot')}</button>
   <button type="button" class="mixDefault">${t('기본값','Reset')}</button></div>
   ${rows}<button type="button" class="mixRestore">${t('전체 음소거 중 · 소리 켜기','Muted · Enable sound')}</button>`;
 $('dlgBody').append(panel);
 const restore=panel.querySelector('.mixRestore'),preview=panel.querySelector('.mixPreview');
 const channels=['fx','bgm'].map(id=>{
   const row=panel.querySelector('.'+id);
   const input=row.querySelector('input'),mute=row.querySelector('button'),value=row.querySelector('output');
   const fx=id==='fx';
   input.oninput=()=>{
     const level=Number(input.value);
     if(fx){fxVolume=level;fxMuted=false}
     else{bgmVolume=level;music=true}
     apply();
   };
   mute.onclick=()=>{
     if(fx){fxMuted=!fxMuted&&fxVolume>0;if(!fxVolume)fxVolume=defaultMix.fx}
     else{music=!music||bgmVolume===0;if(!bgmVolume)bgmVolume=defaultMix.bgm}
     apply();
   };
   return ()=>{
     const level=fx?fxVolume:bgmVolume,off=!level||(fx?fxMuted:!music);
     const label=labels[id]+(off?t(' 켜기',' · Unmute'):t(' 끄기',' · Mute'));
     input.value=level;input.style.setProperty('--fill',level+'%');
     input.setAttribute('aria-valuetext',level+'%');
     value.textContent=level+'%';
     row.classList.toggle('off',off);
     mute.innerHTML=icon(off?'mute':'sound');mute.title=label;
     mute.setAttribute('aria-label',label);mute.setAttribute('aria-pressed',String(!off));
   };
 });
 function render(){
   channels.forEach(paint=>paint());
   restore.hidden=sound;preview.disabled=!sound||fxMuted||!fxVolume;
 }
 function apply(){
   effects.music=music;effects.setLevels(fxMuted?0:fxVolume,bgmVolume);
   effects.unlock();effects.syncMusic();prefs();render();
 }
 restore.onclick=()=>{$('sound').click();render()};
 preview.onclick=()=>effects.previewShot();
 panel.querySelector('.mixDefault').onclick=()=>{
   fxVolume=defaultMix.fx;bgmVolume=defaultMix.bgm;fxMuted=false;music=true;apply();
 };
 render();
}
function exitOption(){
 if(typeof window.PobLink?.quitGame==='function')option(bilingual('게임 종료','Exit app'),()=>confirmLeave(true));
}
function confirmLeave(quit,direct=false){
 if(direct){
   if(!match||openingBriefing||loadingMap||$('dlg').open)return;
   held=0;carry=0;pausedAt=performance.now();
 }
 const label=quit?bilingual('게임 종료','Exit app'):bilingual('게임 메뉴로','Main menu');
 dialog(label,quit?bilingual('진행 중인 대전을 끝내고 앱을 종료할까요?','End this match and exit the app?'):bilingual('진행 중인 대전을 끝내고 대전 모드 선택으로 돌아갈까요?','End this match and return to mode selection?'));
 action(label,()=>{
   effects.enabled=false;effects.stop();effects.syncMusic();
   try{if(link.internet)link.internet.closeLink(true);else window.PobLink?.closeLink?.()}catch{}
   if(quit)window.PobLink.quitGame();
   else location.replace('play.html?lang='+gameLanguage+'&menu=1');
 });
 option(bilingual('취소','Cancel'),()=>direct?close():$('pause').onclick());
}
document.addEventListener('visibilitychange',()=>effects.syncMusic());
window.addEventListener('pagehide',()=>effects.syncMusic(true));
window.addEventListener('pageshow',()=>effects.syncMusic());
effects.enabled=sound;
function unlockSound(){effects.unlock()}
document.addEventListener('pointerdown',unlockSound,{capture:true,passive:true});
document.addEventListener('keydown',unlockSound,true);
document.addEventListener('pointerup',unlockSound,{capture:true,passive:true});
$('sound').onclick=()=>{
 sound=!sound;effects.enabled=sound;
 if(sound)effects.unlock();else effects.stop();effects.syncMusic();
 soundUI();prefs();
};
soundUI();
function soundPan(x){
 const width=viewport().w,center=clamp(camX,width/2,worldWidth-width/2);
 return clamp((x-center)/(width/2),-.9,.9);
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rand=(a,b)=>a+Math.random()*(b-a);
let variant=-1,baseDecor,held=0,moveStartedAt=0,nextMoveAt=0,camX=800,camY=0,manualCamera=false,pinnedSeat=null,loadingMap=false,loadTicket=0;
let radarTerrain=document.createElement('canvas');radarTerrain.width=800;radarTerrain.height=45;
const mini=$('mini').getContext('2d');
const actor=()=>match.fighters[match.side],other=()=>match.fighters[actor().target]||actor();
function canJump(){return actor().hp>0&&actor().jumpReady}
const isCPU=()=>aiMode()&&match.side>0,canAim=()=>!!match&&(!link.live||guest()||link.ready)&&(!link.internet?.recovering||link.remoteInput)&&!link.internet?.previewShot&&!link.internet?.visual?.paused&&!openingBriefing&&phase==='aim'&&!actor().toss&&!isCPU()&&!loadingMap&&(mine()||link.remoteInput);
function preparingNextShot(){
 if(!match||openingBriefing||loadingMap||phase==='end'||link.remoteInput)return false;
 if(link.live){
   const w=link.internet;
   if(mine()||w?.recovering||w?.transition||w?.visual?.paused||(!guest()&&!link.ready))return false;
 }else if(!isCPU())return false;
 return match.fighters[mySeat()].hp>0;
}
const canSetShot=()=>canAim()||preparingNextShot();
const shotControlsTank=()=>preparingNextShot()?match.fighters[mySeat()]:actor();
function tag(i){
 if(mode==='squads')return (i===mySeat()?bilingual('나','Me'):enemyOf(mySeat(),i)?bilingual('적군','Enemy'):bilingual('아군','Ally'))+' P'+(i+1);
 if(mode==='boss'&&i===1)return bilingual('보스','BOSS');
 if(teamBattle())return i===0?uiText('나 · P1'):(sideOf(i)===0?uiText('아군 '):uiText('적군 '))+(sideOf(i)===0?i/2:(i+1)/2);
 return mode==='ai'&&i>0?'AI '+i:'P'+(i+1);
}
const stormWeapons=[
 {...arsenal[3][0],name:bilingual('한파탄','Frost blast')},
 {...arsenal[12][1],name:bilingual('폭염탄','Heat burst')}
];
const weaponsFor=f=>f.boss?(f.chapter==null?stormWeapons:earth.weapons(f.chapter)):arsenal[f.id];
const currentWeapon=()=>weaponsFor(actor())[actor().slot];
const closeScale=.78,pairedScale=.92;
let cameraScale=closeScale,hudFraction=.25;
let viewSize={w:850,h:310}, displayWidth=850,displayHeight=310;
const scene=board.parentElement;
const landscapeView=window.matchMedia('(orientation: landscape) and (max-height: 600px)');
const radarPanel=document.querySelector('.radar');
const battleHud=document.querySelector('.battleStatus');
function arrangeGameScreen(){
 if(landscapeView.matches){
   radarPanel.append($('targetBtn'));
 }else{
   scene.insertBefore($('targetBtn'),$('feedback'));
 }
}
landscapeView.addEventListener('change',arrangeGameScreen);
arrangeGameScreen();
const desktopView=window.matchMedia('(min-width:641px) and (min-height:601px) and (orientation:landscape) and (pointer:fine)');
function measureView(){
 const width=scene.clientWidth,height=scene.clientHeight;
 if(!width||!height)return;
 displayWidth=width;displayHeight=height;
 hudFraction=clamp((battleHud.getBoundingClientRect().bottom-scene.getBoundingClientRect().top+6)/height,.10,.68);
 const ratio=width/height,phone=window.innerWidth<=640,preferred=phone?540:850;
 const maxHeight=desktopView.matches?WORLD_HEIGHT+60:phone?355:310;
 const h=Math.max(120,Math.min(maxHeight,Math.round(preferred/ratio)));
 viewSize={w:Math.max(130,Math.min(worldWidth,Math.round(h*ratio))),h};
}
const screenObserver=new ResizeObserver(measureView);
screenObserver.observe(scene);screenObserver.observe(battleHud);measureView();
const viewport=()=>({w:viewSize.w*cameraScale,h:viewSize.h*cameraScale});
let terrainRevision=0;
function refreshMask(){terrainRevision++;mask=soil.getImageData(0,0,worldWidth,WORLD_HEIGHT).data}
function solid(x,y){
 x=Math.floor(x);y=Math.floor(y);
 return x>=0&&x<worldWidth&&((y>=0&&y<WORLD_HEIGHT&&mask[(y*worldWidth+x)*4+3]>100)||branchFloor(x,y)===y);
}
function support(x,start=-Infinity){
 x=Math.floor(x);start=Math.floor(start);
 if(x<0||x>=worldWidth)return WORLD_HEIGHT+60;
 const branch=branchFloor(x,start);
 for(let y=Math.max(0,start);y<Math.min(branch,WORLD_HEIGHT);y++)if(mask[(y*worldWidth+x)*4+3]>100)return y;
 return Number.isFinite(branch)?branch:WORLD_HEIGHT+60;
}
const halfTrack=11;
const maxGroundTilt=65*Math.PI/180;
function trackHeight(x,y,dir){
 // Follow the connected surface so a tunnel ceiling is never mistaken for its floor.
 for(let dx=1;dx<=halfTrack;dx++){
   const sampleX=x+dir*dx;
   while(y>0&&solid(sampleX,y-1))y--;
   y=support(sampleX,y);
   if(y>=WORLD_HEIGHT)break;
 }
 return y;
}
function groundPose(x,y){
 const left=trackHeight(x,y,-1),right=trackHeight(x,y,1);
 const hasLeft=left<WORLD_HEIGHT,hasRight=right<WORLD_HEIGHT;
 const span=(Number(hasLeft)+Number(hasRight))*halfTrack;
 const rise=(hasRight?right:y)-(hasLeft?left:y);
 const slope=span?rise/span:0;
 return {
   tilt:Math.atan(slope),
   bodyY:Math.min(y,hasLeft?left+slope*halfTrack:y,hasRight?right-slope*halfTrack:y)
 };
}
function settleChassis(f){
 Object.assign(f,groundPose(f.x,f.y));
}
function chassisPoint(f,localX,localY){
 const c=Math.cos(f.tilt),s=Math.sin(f.tilt);
 return {x:f.x+c*localX-s*localY,y:f.bodyY+s*localX+c*localY};
}
const litTerrain=document.createElement('canvas');
// A crater only changes the pixels it covers plus the two-pixel rim.
function refreshGuestCuts(cuts){
 terrainRevision++;
 if(!mask||mask.length!==worldWidth*WORLD_HEIGHT*4||cuts.some(c=>typeof c[0]!=='number')){
   refreshMask();redrawScenery();return;
 }
 let left=worldWidth,right=0,top=WORLD_HEIGHT,bottom=0;
 for(const [x,y,rx,ry] of cuts){
   left=Math.min(left,Math.floor(x-rx)-3);right=Math.max(right,Math.ceil(x+rx)+3);
   top=Math.min(top,Math.floor(y-ry)-3);bottom=Math.max(bottom,Math.ceil(y+ry)+3);
 }
 left=Math.max(0,left);right=Math.min(worldWidth,right);
 top=Math.max(0,top);bottom=Math.min(WORLD_HEIGHT,bottom);
 const width=right-left,height=bottom-top;
 if(width<=0||height<=0)return;
 const part=soil.getImageData(left,top,width,height).data;
 for(let i=0;i<height;i++)mask.set(part.subarray(i*width*4,(i+1)*width*4),((top+i)*worldWidth+left)*4);
 redrawScenery(left,right,top,bottom);
}
function lightTerrain(left,right,top,bottom){
 // Rebuild the cut rock face only when the collision terrain changes.
 if(litTerrain.width!==worldWidth||litTerrain.height!==WORLD_HEIGHT){
   litTerrain.width=worldWidth;litTerrain.height=WORLD_HEIGHT;
 }
 const paint=litTerrain.getContext('2d');
 paint.save();paint.beginPath();paint.rect(left,top,right-left,bottom-top);paint.clip();
 paint.clearRect(left,top,right-left,bottom-top);paint.globalCompositeOperation='source-over';
 paint.drawImage(ground,0,0);
 paint.globalCompositeOperation='destination-out';
 paint.drawImage(ground,1,3);
 paint.globalCompositeOperation='source-in';
 paint.fillStyle='rgba(255,242,179,.82)';paint.fillRect(0,0,worldWidth,WORLD_HEIGHT);
 paint.globalCompositeOperation='destination-over';paint.drawImage(ground,0,0);
 paint.globalCompositeOperation='source-atop';
 // Give each exposed edge a narrow band of reflected light.
 for(let x=Math.max(1,Math.floor(left));x<Math.min(worldWidth-1,right);x++){
   const y=scenery[x];
   if(y<top-14||y>=bottom||y>=WORLD_HEIGHT||!solid(x,y))continue;
   paint.fillStyle='#fff8c48a';paint.fillRect(x,y,1,1);
   paint.fillStyle='#100d3144';paint.fillRect(x,y+6,1,2+(x%13<6?1:0));
 }
 const shade=paint.createLinearGradient(0,0,0,WORLD_HEIGHT);
 shade.addColorStop(0,'rgba(255,223,155,.11)');shade.addColorStop(.45,'rgba(44,33,52,.02)');shade.addColorStop(1,'rgba(22,19,51,.38)');
 paint.fillStyle=shade;paint.fillRect(0,0,worldWidth,WORLD_HEIGHT);
 // Small rock facets anchored to world coordinates, stable across crater redraws.
 for(let x=Math.max(0,Math.floor((left-12)/9)*9);x<right;x+=9){
   const z=Math.imul(x+377,1640531527)>>>0;
   for(let y=(z%17)+8;y<bottom;y+=19){
     if(y+5<top)continue;
     const k=(Math.imul(y+31,2654435761)^z)>>>0;
     const a=x+(k%6),b=2+((k>>>8)%5);
     paint.fillStyle=(k&128)?'#fff1c12b':'#120f3024';
     paint.beginPath();paint.moveTo(a,y);paint.lineTo(a+b,y+1);paint.lineTo(a+1,y+2+(k%3));paint.fill();
   }
 }
 paint.restore();
}
function redrawScenery(left=0,right=worldWidth,top=0,bottom=WORLD_HEIGHT){
 lightTerrain(left,right,top,bottom);
 leaves.save();leaves.beginPath();leaves.rect(left,0,right-left,WORLD_HEIGHT);leaves.clip();
 leaves.clearRect(0,0,worldWidth,WORLD_HEIGHT);leaves.drawImage(baseDecor,0,0,worldWidth,WORLD_HEIGHT);
 for(let x=left;x<right;x++)if(!solid(x,scenery[x]))leaves.clearRect(x,0,1,scenery[x]+1);
 leaves.restore();
 const r=radarTerrain.getContext('2d');r.clearRect(0,0,800,45);r.drawImage(ground,0,0,800,45)
}
// Keep starts in separate sectors even when a narrow map is full.
function spawnPoint(wanted,left,right){
 const center=Math.round(wanted);
 let best=center,bestScore=Infinity;
 for(let x=Math.ceil(left);x<=Math.floor(right);x++){
   const y=scenery[x],l=scenery[x-11],r=scenery[x+11];
   if(y>=WORLD_HEIGHT||l>=WORLD_HEIGHT||r>=WORLD_HEIGHT)continue;
   const rise=Math.max(Math.abs(l-y),Math.abs(r-y));
   const score=Math.abs(x-center)+4*rise+(rise>8?worldWidth:0);
   if(score<bestScore){best=x;bestScore=score}
 }
 return best;
}
// Keep seat numbers, characters and alternating turns fixed. Shuffle only
// physical starting sectors, with one independent permutation per team.
let previousThree=null;
try{
 const saved=JSON.parse(localStorage.getItem('pbThreeSectors'));
 if(Array.isArray(saved)&&saved.length===3&&[0,1,2].every(n=>saved.includes(n)))previousThree=saved;
}catch{}
function startingSectors(mode,count,random=Math.random,previous=null){
 if(count===3){
   const prev=previous;
   if(prev?.length===3){
     const shift=random()<.5?1:2;
     return prev.map(x=>(x+shift)%3);
   }
   const first=Math.floor(random()*3),delta=random()<.5?1:2;
   return [first,(first+delta)%3,(first+2*delta)%3];
 }
 const slots=Array.from({length:count},(_,i)=>i);
 if(mode!=='teams'&&mode!=='squads')return slots;
 const half=count/2;
 for(const start of [0,half]){
   for(let i=half-1;i>0;i--){
     const a=start+i,b=start+Math.floor(random()*(i+1));
     [slots[a],slots[b]]=[slots[b],slots[a]];
   }
 }
 return slots.map((_,seat)=>slots[(seat%2)*half+Math.floor(seat/2)]);
}
function nearest(index){
 const list=match.fighters;let best=index,dist=Infinity;
 list.forEach((f,i)=>{let d=Math.abs(f.x-list[index].x)+(f.cloaked?worldWidth:0);if(enemyOf(index,i)&&f.hp>0&&d<dist){best=i;dist=d}});return best
}
async function reset(ids=[],nextMap=map,nextPeople=people,nextVariant=(variant+1)%3,nextSize=sizeIndex,nextMode=mode,reward=null,hostCountry=null,level=0){
 const onlineHost=link.live&&link.role==='host';
 if(onlineHost&&link.internet)link.internet.transition=true;
 const ticket=++loadTicket;nextMapAt=null;effects.stop();loadingMap=true;held=0;updateAimTimer();
 let step='MAP';battleLoadError='';
 try{
 const paths=['art-worlds-'+nextMap+'-'+nextVariant+'.png','art-worlds-d'+nextMap+'-'+nextVariant+'.png',nextMap===0?'art-worlds-archipelago.webp':'art-worlds-scene'+nextMap+'.webp'];
 let country=nextMode==='boss'&&earth.active()?'':hostCountry!==null?hostCountry:tourChoice==="original"?"":tourChoice; if(country==="random"&&queuedCountry){country=queuedCountry;queuedCountry=""}else if(country==="random"){do{country=tourList[Math.floor(Math.random()*tourList.length)]}while(country===tourActive)}

 const original=paths[2];if(country)paths[2]=tourPath(country);
 const [land,decor,sky]=await Promise.all(paths.map((p,i)=>i===2&&country&&hostCountry===null?imageAt(p).catch(()=>{country="";return imageAt(original)}):imageAt(p)));if(ticket!==loadTicket)return;
 for(const path of images.keys())if((path.startsWith('art-worlds-')||path.startsWith('art-tour-'))&&!paths.includes(path))images.delete(path);
 if(onlineHost&&link.live&&link.role==='host'){
   link.epoch++;link.cuts=[];link.receivedCuts=0;link.ready=false;
   if(link.internet){link.internet.confirmedAt=null;link.internet.lastLoadPing=0;link.internet.waitingSince=performance.now()}
 }
 map=nextMap;people=nextPeople;variant=nextVariant;mode=nextMode;sizeIndex=nextSize;difficulty=level;
 worldWidth=mapSizes[sizeIndex].width;ground.width=foliage.width=worldWidth;
 soil.imageSmoothingEnabled=false;leaves.imageSmoothingEnabled=false;
 bridges=[];originalLand=land;holes=[];repairs=[];
 baseDecor=decor;backdrop=sky;tourActive=country;$('pan').max=worldWidth;measureView();
 step="MASK";baobabs=[];soil.drawImage(land,0,0,worldWidth,WORLD_HEIGHT);refreshMask();
 step='SPAWN';scenery=Array.from({length:worldWidth},(_,x)=>support(x));redrawScenery();
 const sector=worldWidth/people;
 const requestedPilot=ids[0]??0;
 const pilot=Number.isInteger(requestedPilot)&&units[requestedPilot]?requestedPilot:0;
 const pool=units.map((_,i)=>i).filter(i=>aiMode(nextMode)?i!==pilot:!ids.includes(i)&&i!==pilot);
 function pickPilot(seat){
   if(!seat)return pilot;
   if(!aiMode(nextMode)&&ids[seat]!==undefined)return ids[seat];
   if(nextMode==='boss'&&seat===1)return 3; // base palette for the ice shot
   const allied=nextMode!=='boss'&&nextMode!=='ai'&&seat%2===0;
   const faction=allied?factionOf(pilot):1-factionOf(pilot);
   const candidates=pool.filter(id=>factionOf(id)===faction);
   const available=candidates.length?candidates:pool;
   const fresh=available.filter(id=>!aiMode(nextMode)||id!==match?.fighters[seat]?.id);
   const choices=fresh.length?fresh:available;
   const pick=choices[Math.floor(Math.random()*choices.length)];
   pool.splice(pool.indexOf(pick),1);return pick;
 }
 const positions=startingSectors(mode,people,Math.random,previousThree);
 const fighters=Array.from({length:people},(_,i)=>{
 const position=positions[i];
 const x=spawnPoint((position+.5)*sector,position*sector+18,(position+1)*sector-18);
 const id=pickPilot(i);
 const boss=mode==='boss'&&i===1;
 return {id,x,y:support(x),boss,hp:startingHP*(boss?3:1),angle:45,power:65,chill:false,slow:false,shield:0,barrier:false,barrierCharges:1,slot:0,fuel:TURN_FUEL,aimDir:null,target:0,penaltyClock:0,penaltyStage:1,jumpReady:false,jumpArmed:false,doubleCharges:0}
 });
 if(onlineHost&&link.internet?.group)fighters.forEach((f,i)=>{if(link.internet.peers[i].left)f.hp=0});
 assignDartRewards(fighters,reward);
 clearDartView();announcedKnockouts.clear();
 fighters.forEach(f=>settleChassis(f));
 match={rift:{next:riftInterval()},fighters,earthId:earth.attach(fighters),season:nextSeason(match),climateStart:36+Math.floor(Math.random()*7),penaltySeconds:penaltyInterval,maxHP:startingHP,side:0,round:1,windLevel,wind:rollWind(windLevel),weather:0,fired:false};
 fighters.forEach((f,i)=>f.target=nearest(i));shots=[];blasts=[];sparks=[];marks=[];phase='aim';elapsed=0;shake=0;fieldDrag=null;manualCamera=false;pinnedSeat=null;returnUntil=0;updateCamera(1);
 hazardPlans.clear();typhoon=null;tornadoWave=null;battleAge=0;nextStormAt=stormSeconds;nextSupplyAt=supplySeconds;nextDoubleAt=doubleSeconds;bolts=[];kits=[];airlift=null;followupVolley=null;bonusAim=false;
 step='DRAW';loadingMap=false;$('feedback').textContent='';beginAimTimer();sync();draw();
 if(people===3){previousThree=positions;try{localStorage.setItem('pbThreeSectors',JSON.stringify(positions))}catch{}}
 return true
  }catch(err){if(ticket===loadTicket){loadingMap=false;
 battleLoadError=step+' '+nextMap+'-'+nextVariant+' '+String(err).slice(0,90);
 if(onlineHost&&link.internet)link.internet.transition=false;$('feedback').textContent=phase==='end'?uiText('전장 로딩 실패 · 다음 맵 버튼으로 다시 시도하세요.'):uiText('전장을 불러올 수 없습니다. 다시 열어 주세요.');if(match)sync()}}
}
let aimRemaining=aimSeconds*1000,aimStarted=null,aiPlan=null,penaltyHit=false,penaltyImpact=null;
const clocks=[$('shotClock'),$('dialogClock')];

const aiActionSeconds=3;
function beginAimTimer(){
 aimStarted=null;
 aiPlan=isCPU()?planAiTurn():null;
 aimRemaining=aiPlan?aiSeconds*1000:aimSeconds*1000;
 updateAimTimer();
}
function updateAimTimer(){
 if(openingBriefing||guest()||link.internet?.recovering||(link.live&&!link.ready)){aimStarted=null;return}
 const now=performance.now(),panel=$('dlg');
 const aiming=!!match&&phase==='aim'&&!loadingMap;
 const inSelection=aiming&&!isCPU()&&panel.open&&panel.dataset.aimSelection==='true';
 const running=aiming&&actor().hp>0&&!actor().toss&&!document.hidden&&(!panel.open||inSelection);
 const threshold=aiming&&!bonusAim?penaltyLimit(actor().penaltyStage)*1000:Infinity;
 const real=running&&aimStarted!==null?Math.max(0,now-aimStarted):0;
 // AI planning and its own penalty share a virtual clock. Only the frame
 // loop advances the world, once per elapsed second, for every player.
 const plan=aiming&&aiPlan&&isCPU()?aiPlan:null;
 const rate=plan?plan.fireAt/aiActionSeconds:1;
 const aimMs=running?Math.min(real*rate,aimRemaining,Math.max(0,threshold-actor().penaltyClock),
   plan?Math.max(0,(plan.fireAt-plan.age)*1000):Infinity):0;
 if(aiming){
   aimRemaining-=aimMs;
   if(!bonusAim)actor().penaltyClock+=aimMs;
 }
 if(match)refreshPenaltyPanels();
 aimStarted=running?now:null;
 // Display the actual wait until this AI fires, not its penalty budget.
 const seconds=plan?Math.max(1,Math.ceil((plan.fireAt-plan.age-aimMs/1000)/rate-1e-7)):Math.ceil(aimRemaining/1000);
 for(const clock of clocks){
   const visible=aiming&&(clock===clocks[0]||inSelection);
   if(clock.hidden===visible)clock.hidden=!visible;
   if(visible&&clock.textContent!==seconds+uiText('초')){
     clock.textContent=seconds+uiText('초');
     clock.classList.toggle('urgent',seconds<=5);
   }
 }
 const penaltyDue=running&&!bonusAim&&actor().penaltyClock>=threshold;
 if(running&&(penaltyDue||(!plan&&aimRemaining===0))){
   if(inSelection){close();effects.blocked=false}
   if(penaltyDue)startTimePenalty();else launch(true);
 }else if(running&&plan&&(aimMs>0||plan.age>=plan.fireAt-1e-7)){
   advanceAiTurn(aimMs/1000);
 }
}
// The opposing faction answers a tank's own cumulative aiming time.
const supportUnits={
 manta:{name:uiText('하늘가오리'),attack:uiText('별꼬리 가시'),sea:false},
 whale:{name:uiText('혹등고래'),attack:uiText('고래 노래 파동'),sea:true},
 satellite:{name:uiText('프리즘 위성'),attack:uiText('프리즘 광선'),sea:false},
 ship:{name:uiText('리벳 지원함'),attack:uiText('고압 물줄기'),sea:true}
};
function supportFor(id,field){
 const sea=seaFields.has(field);
 return factionOf(id)===0?(sea?'ship':'satellite'):(sea?'whale':'manta');
}
function currentSupport(){
 return penaltyImpact?.support||supportFor(actor().id,map);
}
function startTimePenalty(){
 if(!match||phase!=='aim'||loadingMap)return;
 const f=actor();
 const stage=f.penaltyStage++;
 f.penaltyClock=0;
 phase='penalty';elapsed=0;held=0;match.fired=true;
 const support=supportFor(f.id,map),{name,sea}=supportUnits[support];
 penaltyHit=false;penaltyImpact={x:f.x,y:f.y,stage,support};
 $('feedback').textContent=tag(match.side)+' '+stage+uiText('차 페널티 · ')+penaltyLimit(stage)+uiText('초 · ')+name+uiText(' 지원 공격');
 effects.play(sea?'earth':'air',.38,sea?.8:1.3,soundPan(f.x));
 updateCamera(1);
 updateAimTimer();sync();
}
function tankSlope(f,hud=false){
 if(f.cloaked&&!hud)return bilingual('은신 ','Hidden ')+(f.cloakTurns||1);
 return f.puff?uiText('홀씨'):f.toss?uiText('공중'):slopeLabel(f.tilt);
}
function slopeLabel(radians){
 const degrees=Math.round(Math.abs(radians)*1800/Math.PI)/10;
 return degrees===0?uiText('수평 0°'):(radians>0?'↘ ':'↙ ')+degrees+'°';
}
function panelSeat(prefix){
 if(link.live){
   const me=mySeat();
   if(prefix==='p')return me;
   if(mode==='squads')return enemyOf(me,match.side)?match.side:nearest(me);
   const opponent=mine()?actor().target:match.side;
   return opponent!==me&&match.fighters[opponent]?opponent:(me+1)%match.fighters.length;
 }
 if(prefix==='p')return aiMode()?0:match.side;
 return mode==='boss'?1:isCPU()?match.side:actor().target;
}
function refreshPenaltyPanels(){
 for(const prefix of ['p','e']){
   const seat=panelSeat(prefix),fighter=match.fighters[seat];
   const hit=phase==='penalty'&&seat===match.side;
   const stage=hit?penaltyImpact.stage:fighter.penaltyStage,limit=penaltyLimit(stage);
   const seconds=hit?limit:Math.floor(fighter.penaltyClock/1000);
   const label=stage+uiText('차 ')+seconds+'/'+limit+uiText('초'),meter=$(prefix+'Penalty');
   if(meter.textContent!==label)meter.textContent=label;
 }
}
function refreshJump(){
 const tank=match.fighters[panelSeat('p')],ready=tank.hp>0&&tank.jumpReady;
 const selected=ready&&tank.jumpArmed;
 const button=$('item-jump'),badge=$('count-jump'),prize=tank.prize==='jump';
 const state=selected?'armed':ready||prize?'ready':'charging';
 button.dataset.state=state;
 button.setAttribute('aria-pressed',selected);
 const remaining=Math.ceil(JUMP_SECONDS-battleAge%JUMP_SECONDS);
 const time=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 badge.hidden=false;
 badge.textContent=selected?uiText('선택'):ready&&prize?uiText('준비 ×2'):ready||prize?uiText('준비'):time;
 button.title=selected?uiText('점프탄 선택됨'):ready||prize?uiText('점프 준비 · 포탄이 떨어지는 곳으로 이동'):uiText('탱크 점프 충전 중 · ')+time;
 button.setAttribute('aria-label',button.title);
}
function refreshMatchTime(){
 updateSeasonLabel();
 const seconds=Math.floor(battleAge);
 const minutes=String(Math.floor(seconds/60)).padStart(2,'0');
 const value=minutes+':'+String(seconds%60).padStart(2,'0');
 const label=$('matchTime');
 if(label.textContent!==value)label.textContent=value;
}
// A full tank is blue, the middle of the scale violet and an empty tank red.
function tankEnergyColor(ratio){
 const loss=1-clamp(ratio,0,1);
 return 'rgb('+Math.round(55+200*loss)+','+Math.round(184-99*loss)+','+Math.round(255-176*loss)+')';
}
const announcedKnockouts=new Set();
function paintHudHtml(node,html){
 if(node._lastMarkup!==html){node.innerHTML=html;node._lastMarkup=html}
}
function sync(){
 if(phase==="end")earth.settle();
 if(link.internet&&link.remoteInput){link.internet.refreshControls=true;return}
 refreshMatchTime();
 if(!guest())match.fighters.forEach((f,i)=>{
   if(f.hp>0||announcedKnockouts.has(i))return;
   announcedKnockouts.add(i);
   marks.push({seat:match.fighters.indexOf(f),x:f.x,y:Math.min(f.bodyY,WORLD_HEIGHT-8)-25,text:tag(i)+uiText(' 탈락'),color:tankEnergyColor(0),t:2});
 });
 const a=actor();
 if(teamBattle()&&phase==='aim'&&!match.fighters[a.target]?.hp){
   a.target=nearest(match.side);
   if(aiPlan){aiPlan.best=Infinity;aiPlan.checks=0}
 }
 const may=canAim()&&!link.remoteInput;
 const aimingTank=shotControlsTank(),editable=canSetShot()&&!link.remoteInput;
 $('weaponLabel').textContent=preparingNextShot()?uiText('내 다음 무기'):uiText('무기 선택');
 refreshPenaltyPanels();
 for(const prefix of ['p','e']){
 const i=panelSeat(prefix),f=match.fighters[i];
 $(prefix+'Label').style.color=aiFlagFor(i)?.label||'';
 const label=teamBattle()?'':(link.live||mode==='ai')?(prefix==='p'?uiText('나 · '):uiText('상대 · ')):(prefix==='p'?uiText('현재 '):uiText('조준 '));
 if($(prefix+'Img').src!==(f.boss&&f.chapter!=null?earth.monster(f.chapter):f.boss?art.stormKing:art.unit[f.id]).src)$(prefix+'Img').src=(f.boss&&f.chapter!=null?earth.monster(f.chapter):f.boss?art.stormKing:art.unit[f.id]).src;$(prefix+'Label').textContent=tag(i);$(prefix+'Label').title=label+tag(i);
 $(prefix+'Name').textContent=fighterName(i)+(f.chill?' ❄':f.shield?' ◇':'');
 const ratio=clamp(f.hp/maxHealth(f),0,1),hud=$(prefix+'Hud');
 hud.style.setProperty('--energy',tankEnergyColor(ratio));hud.dataset.out=String(f.hp<=0);
 $(prefix+'HP').textContent=f.hp<=0?uiText('탈락 · 0 / ')+maxHealth(f):f.hp+'/'+maxHealth(f);
 const slopeReadout=$(prefix+'Slope');
 slopeReadout.hidden=f.hp<=0;
 slopeReadout.textContent=tankSlope(f,true).replace(uiText('수평 0°'),'0°');
 slopeReadout.dataset.label=f.puff||f.toss?'':gameLanguage==='en'?'Tilt':'기울기';
 $(prefix+'Bar').style.width=ratio*100+'%';
 }
 $('modeLabel').textContent=link.live?(link.internet?link.internet.label():uiText('블루투스 1대1')):mode==='boss'?bossLabel:teamBattle()?uiText('AI 대전 · 팀전'):mode==='ai'?uiText('AI 대전 · 개인전'):uiText('한 기기로 번갈아');
 $('pilotName').textContent=fighterName(panelSeat('p'));$('mapName').title=fields[map][0];$('mapName').textContent=tourActive?tourName(tourActive):fields[map][0];
 if(teamBattle()){
   const viewer=mode==='squads'?mySeat():0;const allies=match.fighters.filter((f,i)=>f.hp>0&&!enemyOf(viewer,i)).length;
   const enemies=match.fighters.filter((f,i)=>f.hp>0&&enemyOf(viewer,i)).length;
   $('modeDetail').textContent=(mode==='boss'?'2 : 1':teamSizeLabel(people/2))+uiText(' · 생존 ')+allies+':'+enemies;
 }else{
   $('modeDetail').textContent=link.internet?.group?('P'+(mySeat()+1)+' · '+match.fighters.filter(f=>f.hp).length+'/'+people+bilingual(' 생존',' alive')):link.live?(guest()?uiText('참가 · P2'):uiText('방장 · P1')):mode==='ai'?uiText('나 1 : AI ')+(people-1):people+uiText('인 개인전');
 }
 displayProgress();
 $('round').textContent=String(match.round).padStart(2,'0');
 const wind=match.wind,abs=Math.abs(wind),label=abs<.1?uiText('무풍'):wind>0?uiText('오른쪽'):uiText('왼쪽');
 paintHudHtml($('wind'),'<span class="windsock '+(abs<.1?'calm':wind<0?'west':'east')+'" aria-hidden="true"><i></i></span><small>'+label+'</small><b>'+abs.toFixed(1)+'</b><span class="windUnit">m/s</span>');
 $('turnText').textContent=phase==='end'?uiText('대전 종료'):phase==='penalty'?uiText('누적 시간 페널티'):phase==='flight'?(autoFired?uiText('자동 발사 · 비행 중'):uiText('포탄 비행 중')):isCPU()?tag(match.side)+' '+(aiPlan?.label||uiText('정찰 중')):match.side===0?'':tag(match.side)+uiText(' 차례');
 if(match.afterElimination==='watching'&&phase!=='end')$('turnText').textContent=uiText('관전 · ')+$('turnText').textContent;
 $('turnBanner').hidden=!$('turnText').textContent;
 const facing=direction(aimingTank);
 for(const side of [-1,1]){
   const button=$(side<0?'faceLeft':'faceRight');
   button.disabled=!editable;
   button.setAttribute('aria-pressed',String(facing===side));
 }
 for(const key of ['angle','power']){
   const slider=$(key),entry=$(key+'Number');
   slider.value=aimingTank[key];
   slider.style.setProperty('--fill',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
   if(document.activeElement!==entry||!editable)entry.value=aimingTank[key];
   slider.disabled=entry.disabled=!editable;
   $(key+'Minus').disabled=$(key+'Plus').disabled=!editable;
 }

 const rewardOwner=aiMode()?match.fighters[0]:link.live?match.fighters[mySeat()]:a;
 syncItemRail(rewardOwner,editable&&rewardOwner===aimingTank);
 refreshJump();
 $('passTurn').disabled=!may||(link.live&&!guest()&&!link.ready);
 $('fire').disabled=loadingMap||(phase!=='end'&&!may);$('fire').querySelector('strong').textContent=phase==='end'?uiText('다음 맵'):phase==='penalty'?uiText('페널티'):preparingNextShot()?uiText('다음 샷 준비'):isCPU()?(teamBattle()&&sideOf(match.side)===0?uiText('아군 차례'):uiText('상대 차례')):phase==='flight'?uiText('비행 중'):a.jumpArmed?uiText('점프탄 발사'):a.doubleArmed?bilingual('더블샷 발사','Fire double'):factionOf(a.id)?uiText('포탄 발사'):uiText('무기 발사');
 if($('pilotIcon').src!==art.unit[match.fighters[panelSeat('p')].id].src)$('pilotIcon').src=art.unit[match.fighters[panelSeat('p')].id].src;
 for(let i=0;i<2;i++){const b=$('weapon'+i),w=weaponsFor(aimingTank)[i];paintHudHtml(b,'<i class="ammoIcon" aria-hidden="true" style="background-position:'+(i*100)+'% '+((aimingTank.boss&&i?12:aimingTank.id)*100/19)+'%"></i>'+w.name);b.title=w.desc;b.setAttribute('aria-pressed',i===aimingTank.slot);b.disabled=!editable}
 $('moveLeft').disabled=$('moveRight').disabled=!may||!a.fuel||!!a.puff||a.growingOn!==undefined;
 document.querySelectorAll('.unit').forEach((b,i)=>{b.setAttribute('aria-pressed',i===a.id);b.querySelector('.check').textContent=i===a.id?'✔':''});
 for(const id of ['maps','settings'])$(id).disabled=link.live;
 $('targetBtn').hidden=people<=2;
 $('targetBtn').disabled=!may;

}
function chooseSlot(i){if(!canSetShot()||guestInput('slot',i))return;shotControlsTank().slot=i;sync()}
for(let i=0;i<2;i++){const b=document.createElement('button');b.id='weapon'+i;b.onclick=()=>chooseSlot(i);$('weapons').append(b)}
const nameStoreKey='pobanjang-character-names';
let characterNames={};
try{
 const saved=JSON.parse(localStorage.getItem(nameStoreKey));
 if(saved&&typeof saved==='object'&&!Array.isArray(saved))characterNames=saved;
}catch{}
function cleanName(value){
 return typeof value==='string'?Array.from(value.trim().replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'')).slice(0,12).join(''):'';
}
function aliasKey(seat,id){return (mode==='local'?seat:0)+'-'+id}
function onlineName(id,seat){
 return units[id][0]+' '+String(seat+1).padStart(2,'0');
}
function localAlias(seat){
 if(link.internet)return '';
 const f=match?.fighters[seat];
 return f?cleanName(characterNames[aliasKey(seat,f.id)]):'';
}
function fighterName(seat){
 const f=match.fighters[seat];
 if(f.boss)return f.chapter==null?stormName:earth.name(f.chapter);
 if(link.internet)return onlineName(f.id,seat);
 if(link.live && seat!==mySeat())return link.peerName||units[f.id][0];
 if(aiMode()&&seat!==0)return units[f.id][0];
 return localAlias(seat)||units[f.id][0];
}
function saveAlias(key,name){
 if(name)characterNames[key]=name;else delete characterNames[key];
 try{localStorage.setItem(nameStoreKey,JSON.stringify(characterNames))}catch{}
}
function addNameEditor(seat){
 const id=match.fighters[seat].id, key=aliasKey(seat,id), en=gameLanguage==='en';
 const form=document.createElement('form');form.className='nameEditor';
 const label=document.createElement('label');label.htmlFor='nameEntry';label.textContent=en?'Character name':'캐릭터 이름';
 const input=document.createElement('input');input.id='nameEntry';input.type='text';input.maxLength=24;
 input.value=localAlias(seat);input.placeholder=units[id][0];input.autocomplete='off';
 const save=document.createElement('button');save.type='submit';save.className='mapBtn';save.textContent=en?'Save':'저장';
 form.append(label,input,save);$('dlgBody').prepend(form);
 form.onsubmit=event=>{
   event.preventDefault();
   const name=cleanName(input.value);
   saveAlias(key,name);
   close();sync();draw();
 };
}
function showHangar(){
 if(!match)return;
 if(link.internet){
   dialog(bilingual('내 캐릭터','My pilot'),'<p id="onlinePilot"></p><p>'+bilingual('인터넷 대전에서는 캐릭터 이름과 참가 번호가 자동으로 표시됩니다.','Online matches use your pilot and player number.')+'</p>',true);
   $('onlinePilot').textContent=fighterName(mySeat());
   return;
 }
 dialog(uiText('캐릭터 선택'),link.live?'':'<div id="deck"></div>',true);
 addNameEditor(panelSeat('p'));
 if(link.live)return;
 units.forEach((unit,i)=>{
   if(i===0||i===10){
     const heading=document.createElement('h3');heading.className='factionHeading';heading.textContent=factionNames[factionOf(i)]+uiText(' · 10종');$('deck').append(heading);
   }
   const b=document.createElement('button');b.className='unit';
   const selected=i===match.fighters[aiMode()?0:match.side].id;
   b.setAttribute('aria-pressed',selected);
   b.innerHTML='<span class="check">'+(selected?'✔':'')+'</span><img alt="" src="'+unitArt(i)+'"><b>'+unit[0]+'</b>';
   b.onclick=()=>unitDialog(i);$('deck').append(b);
 });
}
$('hangarBtn').onclick=showHangar;
$('targetBtn').onclick=()=>{
 if(!canAim())return;
 dialog(uiText('조준 대상 선택'),'',true);
 match.fighters.forEach((f,i)=>{
   if(f.hp&&enemyOf(match.side,i)){const button=option('',()=>{
     if(canAim()&&!guestInput('target',i)){actor().target=i;actor().aimDir=null;sync()}
     manualCamera=false;pinnedSeat=null;close()
   },actor().target===i);button.textContent=tag(i)+' · '+fighterName(i)+uiText(' · 체력 ')+f.hp;}
 });
};
function dialog(title,html,aimSelection=false){$('dlg').classList.remove('wizard','networkPanel');$('dlg').querySelector('.goBack')?.remove();held=0;$('dlg').dataset.aimSelection=String(aimSelection);effects.blocked=true;effects.stop();$('dlgTitle').textContent=title;$('dlgBody').innerHTML=html;if(!$('dlg').open)$('dlg').showModal();updateAimTimer()}
$('dlg').addEventListener('close',()=>{effects.blocked=false;prev=0;updateAimTimer()});
function close(){if(dartView||openingBriefing||match?.afterElimination==='choosing')return;$('dlg').close();prev=0}
$('close').onclick=close;$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')&&(e.clientX<$('dlg').getBoundingClientRect().left||e.clientX>$('dlg').getBoundingClientRect().right||e.clientY<$('dlg').getBoundingClientRect().top||e.clientY>$('dlg').getBoundingClientRect().bottom))close()});
function action(txt,fn){let b=document.createElement('button');b.className='modalAction';b.textContent=txt;b.onclick=fn;$('dlgBody').append(b)}
function option(txt,fn,active=false){let b=document.createElement('button');b.className='option'+(active?' active':'');b.innerHTML=txt;b.onclick=fn;$('dlgBody').append(b);return b}
function unitDialog(i){if(!match)return;dialog(units[i][0],masteryInfo(i)+'<div class="detail"><img alt="" src="'+unitArt(i)+'"><div>'+arsenal[i].map((w,j)=>'<p class="weaponDesc"><strong>0'+(j+1)+' '+w.name+'</strong><br>'+w.desc+'</p>').join('')+'</div></div>',true);const ownRoster=!aiMode()||factionOf(i)===factionOf(match.fighters[0].id);
 if(canAim()&&ownRoster&&i!==actor().id)action(uiText('이 캐릭터로 출격'),()=>{
 actor().id=i;actor().slot=0;sync();close()
 });else if(canAim()&&aiMode()&&!ownRoster){
   action(uiText('이 진영으로 새 대전'),()=>newMatch(factionNames[factionOf(i)]+uiText('으로 출격합니다.'),()=>reset([i],map,people,variant,sizeIndex,mode)));
 }else action(uiText('확인'),close);option(uiText('캐릭터 목록으로'),showHangar)}
$('help').onclick=()=>dialog(uiText('게임 방법'),uiText('<p><b>대전 인원</b><br>AI 팀전은 2대2, 3대3, 4대4 중 선택합니다. 내 탱크 한 대를 조작하고 아군과 적군의 나머지 탱크는 AI가 맡습니다. 팀전에서는 매 경기 각 진영 안에서 자리를 무작위로 정합니다. 포탄이 떨어질 때는 아군도 맞을 수 있고, 폭발 범위 안의 모든 탱크가 피해를 받습니다. 지형 붕괴와 자연재해도 양쪽 모두에 영향을 줍니다. 내 탱크가 탈락하면 남은 경기를 관전하거나 같은 구성으로 다음 랜덤 맵을 시작할 수 있습니다. 상대 팀을 모두 탈락시키면 승리합니다. AI 개인전에서는 내 탱크 1대와 AI 1~7대가 겨룹니다. AI는 보통 3초 동안 이동하고 조준한 뒤 발사합니다. AI의 페널티에는 기본 8~10초가 쌓입니다. 경기 시간과 날씨, 보급, 아이템 충전은 평소 속도로 진행됩니다. 네트워크게임에서 인터넷 2~8인 대전을 선택하거나 한 기기로 번갈아 플레이할 수 있습니다. 기본 발사 시간은 20초이며 게임 설정에서 바꿀 수 있습니다. 시간이 다 되면 선택한 무기·각도·위력으로 자동 발사합니다. 이동과 캐릭터·조준 대상 선택도 제한 시간에 포함됩니다. 각 탱크는 자기 차례에 이동·조준하는 시간만 누적합니다. 기본 100초에 첫 페널티를 받고 그 뒤에는 60초씩 누적할 때마다 페널티를 받습니다. 시간을 넘긴 자연 탱크는 프리즘 위성이나 리벳 지원함, 로봇 전차는 하늘가오리의 별꼬리 가시나 혹등고래의 노래 파동을 받아 체력 20을 잃습니다. 바다 전장에서는 해상 지원이 출동합니다. 다른 탱크의 차례, 포탄 비행, 일시정지, 관전 중에는 내 페널티 시간이 멈춥니다. 살아남으면 제한 시간이 새로 시작되어 직접 조준하고 발사할 수 있습니다. 이 추가 조준 시간에는 다음 페널티가 쌓이지 않습니다. 기본 체력은 200이며, 설정에서 100~500으로 바꿀 수 있습니다. 내 차례에 발사 버튼 옆 턴 넘기기를 누르면 사격 없이 다음 탱크 차례가 됩니다. 마지막까지 살아남으면 승리합니다. 승리하면 다트판에 무기를 한 번 발사하세요. 맞힌 아이템은 다음 판에서 자기 차례에 한 번 사용할 수 있습니다. 다음 경기는 다른 무작위 전장에서 시작됩니다.</p><p><b>PC 키보드 조작</b><br>AI가 조준하거나 사격하는 동안에도 내 다음 발사 각도·위력·포신 방향·무기를 미리 정할 수 있습니다. 내 차례에 ← →로 탱크를 이동하고 ↑ ↓로 포각을 1°씩 조절합니다. + 또는 - 키로 위력을 1%씩 올리거나 내립니다. Enter로 현재 무기를 발사합니다. 숫자 입력 중에는 Enter로 입력을 마칩니다.</p><p><b>탱크 이동과 조준</b><br>이동 버튼을 누르거나 길게 눌러 움직이세요. 한 차례에 연료 90을 쓸 수 있습니다. 경기 시간 2분마다 탱크 점프가 충전됩니다. 점프 버튼에 남은 시간이 표시되며 충전되면 아이콘이 바뀝니다. 내 차례에 눌러 사용하세요. 포신 버튼을 누르면 좌우 방향이 바뀝니다. 발사 각도 옆에서 포신 방향을 확인할 수 있습니다. 뒤로 점프하려면 포신을 뒤쪽으로 돌리고 탱크 점프를 켠 뒤 점프탄을 발사하세요. 한 발이 실제로 닿은 곳에 탱크가 착지합니다. 점프탄은 피해를 주지 않습니다. 충전은 한 번 보관하며 착지하면 소모됩니다. 빗나가면 다음 차례에 다시 쓸 수 있습니다. 플레이어와 AI 모두 오르막은 65°까지 오를 수 있습니다. 내리막은 더 가팔라도 아래에 착지할 땅이 있으면 내려갑니다. 지면각의 ↘ 표시는 오른쪽, ↙ 표시는 왼쪽이 낮다는 뜻입니다. 포격으로 발밑이 무너져 전장 아래로 떨어지면 탈락합니다. 3인 이상 대전에서 조준 대상을 고르면 포신이 그 상대를 향합니다.</p><p><b>태풍</b><br>경기 시간 60초마다 태풍이 쓰레기 5개를 떨어뜨립니다. 떨어진 곳의 지면은 1초 동안 서서히 녹고, 그 위의 탱크도 내려앉습니다. AI전에서도 2분 30초마다 토네이도가 기본 2개와 3개씩 번갈아 나타나 ')+TORNADO_LIFETIME+uiText('초 동안 움직입니다. 미니맵의 하늘색 표식은 회오리 위치입니다. 회오리는 맵 바닥부터 하늘까지 이어집니다. 아래층에서도 탱크가 닿으면 근처 지면으로 날아가고, 포탄이 통과하면 회오리가 포탄을 위와 옆으로 밀어냅니다.</p><p><b>보호막</b><br>각 탱크는 보호막 1개로 시작합니다. 방패를 누른 차례가 다시 돌아올 때까지 포탄, 낙뢰, 지뢰와 시간 페널티를 막습니다. 토네이도에는 밀려납니다. 해제 후 내 차례를 한 번 마치면 다시 사용할 수 있습니다. 사용해도 사격할 수 있습니다. 펠리컨 보급과 승리 다트에서 추가로 얻습니다.</p><p><b>더블샷과 펠리컨 보급</b><br>기본 60초마다 각 탱크에 더블샷 1회가 준비됩니다. 쓰지 않은 횟수는 이번 경기 동안 계속 쌓입니다. 내 차례에 더블샷을 누르면 1회를 사용해 선택한 무기를 두 번 연사합니다. 기본 60초마다 15곳에 낙뢰가 떨어져 지형을 파내고 맞은 탱크의 체력을 15 줄입니다. 펠리컨은 기본 30초마다 5개를 보급합니다. 무작위 보급에는 구급약·더블샷·지뢰·바오밥나무씨·민들레홀씨·보호막·무지개다리·카멜레온·생명의 씨앗이 나옵니다. 회복 한도에 도달했을 때 얻은 구급약은 아이템 칸에 보관됩니다. 주황색 느낌표 지뢰는 착지한 뒤 탱크가 닿으면 터져 체력 30을 깎고 땅을 파냅니다. 바오밥나무씨를 밟으면 발밑에서 나무가 탱크 높이의 두 배로 자랍니다. 나무 위에서 이동하고 사격할 수 있습니다. 민들레홀씨를 밟으면 탱크 높이의 세 배까지 떠오릅니다. 공중에서는 조준과 사격을 할 수 있고 다음 자기 차례가 끝나면 착지합니다. 설정에서 보급 종류와 수량을 바꿀 수 있습니다. 보라색 더블샷 상자는 체력이 가득 차도 획득할 수 있으며 더블샷 1회가 추가됩니다. 구급함 하나는 시작 체력의 20%를 회복하며, 회복 상한은 200과 시작 체력 중 낮은 값입니다.</p><p><b>전용 무기 두 가지</b><br>화면 상단의 캐릭터 선택 버튼으로 캐릭터를 고른 뒤 무기 01 또는 02를 누르세요. 각도와 위력은 숫자 칸을 눌러 직접 입력하거나 슬라이더로 조절하세요. 각도는 차체 기준이며, 땅이 패이면 차체와 포신도 함께 기웁니다.</p><p><b>전장 탐색</b><br>전장 이름을 눌러 지형 50종과 맵 크기를 고르세요. 전장을 손가락이나 마우스로 끌면 상하좌우를 둘러볼 수 있습니다. 미니맵으로 먼 지형도 살펴보세요. 내 위치를 누르면 탱크로 돌아옵니다.</p>')+bilingual(
 '<p><b>골드 웜홀</b><br>60~120초마다 전장 중앙에 30초간 열립니다. 금빛 틈을 통과한 공격 포탄은 한 번만 두 발로 갈라집니다. 점프는 제외됩니다.</p><p><b>보스 대전</b><br>자연과 로봇이 힘을 합쳐 기후 괴물 폭풍대왕을 막으세요. 한파탄은 발사 속도를 낮추고 폭염탄은 두 번 폭발합니다.</p><p><b>캐릭터 숙련도</b><br>AI전 승리 30점, 패배·무승부 15점에 직격당 5점(최대 20점)을 더합니다. 100점마다 깃발 테두리가 바뀌며 최고 5레벨입니다.</p><p><b>지형 복원</b><br>포탄 자국은 생명의 씨앗으로만 복원됩니다. 그 외 피해는 라운드마다 조금씩 복원됩니다. 탱크와 보급품 주변은 자리가 비면 복원됩니다.</p>',
 '<p><b>Gold rift</b><br>Every 60–120 seconds the golden slit opens for 30 seconds. Each attack shell crossing it splits once. Jumps are unaffected.</p><p><b>Boss battle</b><br>Nature and Robots unite against the Storm King. Frost slows shots and heat explodes twice.</p><p><b>Mastery</b><br>AI matches grant 30 points for a win or 15 otherwise. Direct hits add 5 each, up to 20. Every 100 points changes your flag trim up to level 5.</p><p><b>Regrowth</b><br>Only a Life Seed repairs shell craters. Other damage heals gradually each round. Move tanks and collect supplies to free blocked areas.</p>'));
const idsNow=()=>match.fighters.map(f=>f.id);
function newMatch(msg,fn){if(!match.fired||phase==='end'){close();fn();return}dialog(uiText('새 대전'),'<p>'+msg+uiText(' 현재 대전은 종료됩니다.</p>'));action(uiText('새 대전 시작'),()=>{close();fn()});option(uiText('현재 대전 계속'),close)}
function choice(group,label,selected,onChoose){
 const button=document.createElement('button');
 button.type='button';button.textContent=label;button.setAttribute('aria-pressed',selected);
 button.onclick=()=>{
   for(const item of group.children)item.setAttribute('aria-pressed',item===button);
   onChoose();
 };
 group.append(button);
 return button;
}
$('maps').onclick=()=>mapChooser(false);
function enterOpeningBattle(){
 if(!openingBriefing)return;
 openingBriefing=false;$('settings').classList.add('showHint');$('close').hidden=false;
 close();beginAimTimer();sync();requestAnimationFrame(frame);
}
function mapChooser(opening){
 let selectedLevel=0;
 if(!opening&&!match)return;
 let field=opening?setup.map:map,size=opening?setup.size:sizeIndex;
 dialog(opening?uiText('맵 선택'):uiText('전장 선택'),uiText('<div class="mapChooser"><div class="pickerLabel">맵 크기</div><div class="pickerRow" id="sizeChoices"></div><div class="mapGrid" id="mapGrid" aria-label="전장 목록"></div><p id="mapHint" role="status" hidden></p><div class="briefNav">')+(opening?uiText('<span>4 / 4</span><button id="mapBack" type="button">이전</button>'):'')+'<button class="modalAction" id="startMap"></button></div></div>');
 tourMenu(()=>field);const start=$('startMap');
 const update=()=>{start.textContent=opening?bilingual('게임 시작','Start game'):fields[field][0]+' · '+mapSizes[size].name+uiText(' 시작')};
 mapSizes.forEach((item,i)=>choice($('sizeChoices'),item.name+' '+item.width.toLocaleString('ko-KR'),i===size,()=>{size=i;update()}));
 fields.forEach(([name,desc],i)=>{
   const b=choice($('mapGrid'),name,i===field,()=>{field=i;update()});
   b.innerHTML='<img alt="" loading="lazy" src="'+pbPreviews['art-worlds-preview'+i+'.png']+'"><b>'+name+'</b><small>'+desc+'</small>';
 });
 update();
 if(opening){
   stage(6,bilingual('맵 · 난이도','Map & difficulty'));
   const level=document.createElement('div');level.className='pickerRow levels';
   const group=document.createElement('div');group.className='pickerRow';
   level.append(bilingual('난이도','Difficulty'),group);
   [uiText('쉬움'),uiText('보통'),uiText('어려움')].forEach((name,i)=>choice(group,name,selectedLevel===i,()=>{selectedLevel=i}));
   if(setup.mode!=='local')$('mapGrid').after(level);
   const body=$('dlgBody'),hint=$('mapHint');
   $('mapBack').onclick=()=>{setup.map=field;setup.size=size;showPilot(setup.mode==='local'?setup.count-1:0)};
   start.onclick=async()=>{
     if(body.inert||!openingBriefing)return;
     body.inert=true;hint.hidden=false;hint.textContent=uiText('전장을 불러오는 중입니다.');
     try{
       if(await openingAssets){
         await reset(setup.pilots.slice(0,setup.mode==='local'?setup.count:1),field,setup.count,0,size,setup.mode,null,null,selectedLevel);
         if(!battleLoadError&&match&&map===field&&sizeIndex===size&&mode===setup.mode&&people===setup.count){
           enterOpeningBattle();return;
         }
       }
       hint.textContent=uiText('전장을 불러오지 못했습니다. 전투 시작을 눌러 다시 시도하세요.')+' ['+(battleLoadError||'START')+']';
     }finally{body.inert=false}
   };
 }else start.onclick=()=>newMatch(fields[field][0]+uiText(' 전장을 엽니다.'),()=>reset(idsNow(),field,people,(variant+1)%3,size));
 $('mapGrid').querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
}
function playerMenu(){
 if(link.live){if(link.internet)internetMenu();else bluetoothMenu();return}
 const opening=openingBriefing;
 if(!opening&&!match)return;
 if(opening)$('close').hidden=true;
 let selectedMode=opening?setup.mode:mode;
 if(selectedMode==='local')selectedMode='ai';
 const seats=opening?setup.count:people;
 let soloCount=selectedMode==='teams'?2:seats,teamSize=selectedMode==='teams'?seats/2:2;
 dialog(opening?uiText('대전 모드 선택'):uiText('대전 설정'),'<div class="pickerRow" id="modeChoices"></div><div class="pickerLabel" id="countLabel"></div><div class="numberGrid" id="numberGrid"></div><p id="lineup" aria-live="polite"></p>');
 function update(){
   const boss=selectedMode==='boss';
   $('countLabel').hidden=boss;
   $('numberGrid').style.display=boss?'none':'';
   if(boss){
     const portrait=document.createElement('img');
     portrait.src=stormArt;portrait.alt=stormName;
     portrait.style.cssText='width:clamp(55px,16vw,86px);height:auto;vertical-align:middle;margin-right:10px';
     const copy=document.createElement('span');
     copy.style.cssText='display:inline-block;vertical-align:middle;text-align:left;white-space:pre-line;line-height:1.35;font-size:13px';
     copy.textContent=bilingual('자연 + 로봇 연합 vs 폭풍대왕\n보스 체력 3배 · 피해량 1.5배','Nature + Robots vs Storm King\nBoss · 3× HP · 1.5× damage');
     $('lineup').replaceChildren(portrait,copy);
     return;
   }
   const teams=selectedMode==='teams';
   $('countLabel').textContent=teams?uiText('팀 구성'):uiText('전체 참가 수');
   $('lineup').textContent=teams?uiText('나 1대 + 아군 AI ')+(teamSize-1)+uiText('대 · 적군 AI ')+teamSize+uiText('대'):
     uiText('내 탱크 1대 + AI ')+(soloCount-1)+uiText('대 · 개인전');
 }
 function showSizes(){
   const grid=$('numberGrid'),teams=selectedMode==='teams';
   grid.replaceChildren();
   if(teams)grid.style.gridTemplateColumns='repeat(3, 1fr)';
   else grid.style.removeProperty('grid-template-columns');
   for(let n=2;n<=(teams?4:8);n++){
     choice(grid,teams?teamSizeLabel(n):n+uiText('대'),n===(teams?teamSize:soloCount),()=>{
       if(teams)teamSize=n;else soloCount=n;update();
     });
   }
   update();
 }
 for(const [value,label] of [['ai',uiText('AI대전')],['teams',uiText('AI팀전')],['boss',bossLabel],['network',bilingual('네트워크게임','Multiplayer')]]){
   choice($('modeChoices'),label,value===selectedMode,()=>{if(value==='network'){internetMenu();return}selectedMode=value;showSizes()});
 }
 showSizes();
 const count=()=>selectedMode==='boss'?3:selectedMode==='teams'?teamSize*2:soloCount;
 if(!opening){
   action(uiText('대전 시작'),()=>{
     const lineup=$('lineup').textContent;
     const selection={mode:selectedMode,count:count(),pilots:idsNow().slice(0,count())};
     const start=()=>newMatch(lineup,()=>{earth.clear();return reset(selection.pilots,map,selection.count,(variant+1)%3,sizeIndex,selectedMode)});
     start();
   });
   return;
 }
 const nav=document.createElement('div');nav.className='briefNav';
 nav.innerHTML=uiText('<span>2 / 4</span><button id="modeBack" type="button">이전</button><button id="modeNext" type="button" class="modalAction">다음 · 캐릭터 선택</button>');
 $('dlgBody').append(nav);
 const remember=()=>{setup.mode=selectedMode;setup.count=count()};
 stage(4,bilingual('대전 모드','Battle mode'));earth.entry(playerMenu);
 Array.from($('modeChoices').children).forEach((b,i)=>{b.textContent=['🤖','🤝','👑','👥'][i]+'　'+(gameLanguage==='ko'?['AI 개인전','AI 팀전','보스 대전','네트워크게임'][i]:['AI solo','AI teams','Boss battle','Multiplayer'][i])});
 $('modeBack').onclick=()=>{remember();showItemGuide()};
 $('modeNext').onclick=()=>{remember();showPilot()};
 $('modeChoices').children[['ai','teams','boss','network'].indexOf(selectedMode)].focus();
}
$('players').onclick=playerMenu;
function settings(){
 if(!match)return;
 dialog(uiText('게임 설정'),uiText('<div class="settingsQuick"><button type="button" class="mapBtn" id="quickDifficulty"></button><button type="button" class="mapBtn" id="quickMap">맵 선택</button><button type="button" class="mapBtn" id="quickWind">바람 선택</button></div><form id="timeForm"><label for="timeInput">턴당 발사 시간</label><div class="timeRow"><input id="timeInput" type="number" inputmode="numeric" step="1" min="')+MIN_AIM_SECONDS+'" max="'+MAX_AIM_SECONDS+'" value="'+aimSeconds+uiText('" required aria-describedby="timeHint"><span>초</span><button type="submit" class="mapBtn">적용</button></div><small id="timeHint" role="status">')+MIN_AIM_SECONDS+'~'+MAX_AIM_SECONDS+uiText('초 · 기본 ')+DEFAULT_AIM_SECONDS+uiText('초</small></form>'));
 const difficultyButton=$('quickDifficulty'),difficultyNames=[uiText('쉬움'),uiText('보통'),uiText('어려움')];
 const aidNote=document.createElement('small');
 aidNote.textContent=uiText('깃발은 내 지난 탄착점입니다. ϟ 낙뢰 · ◆ 태풍 잔해 · ↻ 토네이도 시작 지역');
 difficultyButton.parentElement.after(aidNote);
 const updateDifficulty=()=>{
   difficultyButton.textContent=uiText('AI 난이도 · ')+difficultyNames[difficulty];
   aidNote.hidden=!easyAids();
 };
 updateDifficulty();
 difficultyButton.onclick=()=>{difficulty=(difficulty+1)%3;prefs();updateDifficulty()};
 $('quickMap').onclick=()=>mapChooser(false);
 $('quickWind').onclick=()=>$('windLevel').focus();
 $('timeForm').onsubmit=e=>{
   e.preventDefault();
   const value=$('timeInput').valueAsNumber;
   if(!validAimSeconds(value))return;
   if(phase==='aim'&&!isCPU())aimRemaining=Math.max(0,value*1000-(aimSeconds*1000-aimRemaining));
   aimSeconds=value;prefs();updateAimTimer();
   $('timeHint').textContent=aimSeconds+uiText('초로 저장했습니다.');
 };
 volumePanel();
 const form=document.createElement('form');form.className='battleRules';
 const rules=[
   ['hpSetting',uiText('시작 체력'),startingHP,100,500],
   ['penaltyInterval',uiText('탱크별 첫 누적 조준 페널티 (초) · 이후 60초'),penaltyInterval,30,300],
   ['stormSetting',uiText('낙뢰 간격 (초)'),stormSeconds,30,300],
   ['stormCount',uiText('낙뢰 지점 수'),stormCount,0,30],
   ['tornadoCount',bilingual('토네이도 개수','Tornadoes'),tornadoCount,-1,30],
   ['supplySetting',uiText('펠리컨 보급 간격 (초)'),supplySeconds,15,300],
   ['supplyCount',uiText('보급 아이템 수량'),supplyCount,0,30],
   ['doubleSeconds',uiText('더블샷 충전 간격 (초)'),doubleSeconds,30,300],
   ['aiSeconds',bilingual('AI 턴당 페널티 누적 상한 (초)','AI penalty cap per turn (s)'),aiSeconds,2,60]
 ];
 const windOptions=windLevels.map(({name,min,max},i)=>
   `<option value="${i}">${name} · ${min.toFixed(1)}~${max.toFixed(1)} m/s</option>`).join('');
 form.innerHTML=uiText('<label>기본 바람 세기<select id="windLevel">')+windOptions+'</select></label>'+rules.map(([id,label,value,min,max])=>
   id==='tornadoCount'?`<label>${label}<select id="tornadoCount">${Array.from({length:32},(_,i)=>'<option value="'+(i-1)+'"'+(i-1===value?' selected':'')+'>'+(i?i-1:bilingual('자동 · 2개 / 3개 교대','Auto · 2 / 3 alternating'))+'</option>').join('')}</select></label>`:
   `<label>${label}<input id="${id}" type="number" inputmode="${id==='supplySetting'?'decimal':'numeric'}" step="${id==='supplySetting'?0.5:1}" required min="${min}" max="${max}" value="${value}"></label>`
 ).join('')+uiText('<label>펠리컨 보급 아이템<select id="supplyMode"><option value="random">6종 무작위</option><option value="heal">구급약만</option><option value="double">더블샷만</option><option value="mine">지뢰만</option><option value="baobab">바오밥나무씨만</option><option value="dandelion">민들레홀씨만</option><option value="barrier">보호막만</option></select></label><div class="rulesFooter"><small id="rulesHint" role="status">보급 15~300초 · 기타 간격 30~300초 · AI 2~60초 · 수량 0~30개</small><button class="mapBtn" type="submit">적용</button></div>');
 $('dlgBody').append(form);
 $('windLevel').value=String(windLevel);
 $('supplyMode').options[0].textContent=bilingual('9종 무작위','Random (9 items)');
 for(const k of specialKinds)$('supplyMode').add(new Option(shortItemNames[k],k));
 $('supplyMode').value=supplyMode;
 form.onsubmit=e=>{
   e.preventDefault();
   const values=rules.map(([id])=>id==='tornadoCount'?Number($(id).value):$(id).valueAsNumber);
   if(!rules.every(([id,label,value,min,max],i)=>id==='supplySetting'?inRange(values[i]*2,min*2,max*2):inRange(values[i],min,max)))return;
   const [hp,penalty,storm,strikes,vortices,supply,boxes,charge,think]=values;
   const selectedWind=Number($('windLevel').value);
   if(!inRange(selectedWind,0,windLevels.length-1))return;
   windLevel=selectedWind;
   if(match.windLevel!==windLevel&&phase==='aim'){
     match.windLevel=windLevel;match.wind=rollWind(windLevel);
     if(aiPlan){aiPlan.best=Infinity;aiPlan.checks=0}
   }
   if(storm!==stormSeconds)nextStormAt=battleAge+storm;
   if(supply!==supplySeconds)nextSupplyAt=battleAge+supply;
   if(charge!==doubleSeconds)nextDoubleAt=battleAge+charge;
   if(supplyModes.includes($('supplyMode').value))supplyMode=$('supplyMode').value;
   startingHP=hp;penaltyInterval=match.penaltySeconds=penalty;
   stormSeconds=storm;stormCount=strikes;tornadoCount=vortices;supplySeconds=supply;supplyCount=boxes;doubleSeconds=charge;aiSeconds=think;
   const fresh=phase==='aim'&&!match.fired&&match.fighters.every(f=>f.hp===maxHealth(f));
   if(fresh){match.maxHP=hp;for(const f of match.fighters)f.hp=maxHealth(f)}
   sync();prefs();$('rulesHint').textContent=match.maxHP===hp?uiText('적용했습니다.'):uiText('저장했습니다. 시작 체력은 다음 경기부터 적용됩니다.');
   if(match.windLevel!==windLevel)$('rulesHint').textContent+=uiText(' 바람은 다음 차례에 적용됩니다.');
 };
 option(uiText('낙뢰와 펠리컨 보급 · ')+(lightningEnabled?uiText('켜짐'):uiText('꺼짐')),()=>{
   lightningEnabled=!lightningEnabled;nextStormAt=battleAge+stormSeconds;nextSupplyAt=battleAge+supplySeconds;prefs();settings();
 });
 option(uiText('대전 설정 · ')+(mode==='boss'?bossLabel:teamBattle()?teamSizeLabel(people/2)+uiText(' AI 팀전'):mode==='ai'?uiText('나 + AI ')+(people-1)+uiText('대'):people+bilingual('인 · 한 기기',' players · shared screen')),playerMenu);option(uiText('조준 점선 · ')+(guide?uiText('켜짐'):uiText('꺼짐')),()=>{guide=!guide;prefs();settings()});action(uiText('같은 지형에서 재대전'),()=>newMatch(uiText('같은 지형에서 다시 시작합니다.'),()=>reset(idsNow(),map,people,variant)))}
$('settings').onclick=()=>{$('settings').classList.remove('showHint');settings()};
const gameLink=document.querySelector('link[rel="canonical"]').href;
function showGameLink(){
 dialog(uiText('게임 링크 복사'),uiText('<label for="shareAddress">주소를 복사해 카카오톡 대화방에 붙여 넣으세요.</label><input id="shareAddress" type="url" readonly>'));
 const field=$('shareAddress');field.value=gameLink;field.focus();field.select();
 action(uiText('게임 계속'),close);
}
async function copyGameLink(){
 try{
   await navigator.clipboard.writeText(gameLink);
   dialog(uiText('링크를 복사했습니다'),uiText('<p>카카오톡 대화방에 붙여 넣어 보내세요.</p>'));action(uiText('게임 계속'),close);
 }catch{showGameLink()}
}
let pausedAt=null;
if(typeof window.PobLink?.quitGame==='function'){
 const header=document.querySelector('.header-inner');
 const links=document.createElement('nav');
 links.className='battleLinks';
 links.setAttribute('aria-label',bilingual('게임 이동','Game controls'));
 for(const [quit,label] of [[false,bilingual('게임 메뉴','Menu')],[true,bilingual('게임 종료','Exit')]]){
   const btn=document.createElement('button');
   btn.type='button';btn.id=quit?'exitApp':'mainMenu';
   btn.setAttribute('aria-haspopup','dialog');btn.textContent=label;
   btn.onclick=()=>confirmLeave(quit,true);
   links.append(btn);
 }
 header.querySelector('.brand').replaceWith(links);
 header.classList.add('appHeader');
 const nav=document.querySelector('.battleNav'),main=nav.parentNode;
 const layout=()=>{if(landscapeView.matches)links.after(nav);else main.prepend(nav)};
 layout();landscapeView.addEventListener('change',layout);
}
$('pause').onclick=()=>{
 if(!match||loadingMap)return;
 held=0;carry=0;pausedAt=performance.now();
 dialog(uiText('일시정지'),'');action(uiText('게임 계속'),close);
 volumePanel();
 option(bilingual('게임 메뉴로','Main menu'),()=>confirmLeave(false));
 exitOption();
 option(uiText('게임 링크 공유'),()=>{
   if(typeof navigator.share!=='function'){copyGameLink();return}
   navigator.share({title:uiText('포반장'),url:gameLink}).catch(err=>{
     if(err.name!=='AbortError')showGameLink();
   });
 });
 option(uiText('링크 복사'),copyGameLink);
};
$('dlg').addEventListener('close',()=>{
 if(pausedAt===null)return;
 if(nextMapAt!==null)nextMapAt+=performance.now()-pausedAt;
 pausedAt=null;
});
document.querySelector('.barrelName').textContent=bilingual('포구','Aim');
function refreshSlider(key,value){
 const slider=$(key),entry=$(key+'Number');
 if(Number(slider.value)!==value)slider.value=value;
 slider.style.setProperty('--fill',100*(value-slider.min)/(slider.max-slider.min)+'%');
 if(document.activeElement!==entry&&Number(entry.value)!==value)entry.value=value;
}
for(const key of ['angle','power']){
 const slider=$(key),entry=$(key+'Number');
 function setValue(value){
   if(!Number.isFinite(value)||!canSetShot())return;
   const bounded=clamp(Math.round(value),Number(slider.min),Number(slider.max));
   if(guestInput(key,bounded))return;
   shotControlsTank()[key]=bounded;
   refreshSlider(key,bounded);
 }
 for(const [suffix,delta] of [['Minus',-1],['Plus',1]]){
   const button=$(key+suffix);
   const name=key==='angle'?bilingual('발사 각도 1도','Angle 1 degree'):bilingual('발사 위력 1%','Power 1%');
   button.setAttribute('aria-label',name+(delta<0?bilingual(' 감소',' decrease'):bilingual(' 증가',' increase')));
   button.onclick=()=>{
     if(slider.disabled||!canSetShot()||(controlTouch&&controlTouch.target!==button))return;
     if(document.activeElement===entry)entry.blur();
     setValue(Number(slider.value)+delta);
   };
 }
 slider.oninput=()=>{
   if(controlTouch&&controlTouch.target!==slider){
     slider.value=shotControlsTank()[key];return;
   }
   setValue(Number(slider.value));
 };
 entry.onfocus=()=>entry.select();
 entry.oninput=()=>{if(entry.value!==''&&entry.validity.valid)setValue(entry.valueAsNumber)};
 entry.onblur=()=>{
   if(!canSetShot())return;
   setValue(entry.valueAsNumber);
   if(!guest())entry.value=shotControlsTank()[key];
 };
 entry.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();entry.blur()}};
}
// Follow the connected ground surface, including the pixel steps on crater rims.
const maxTrackStep=10;
function walkHeight(tank,x,previousY,dir){
 if(tank.puff||tank.growingOn!==undefined)return null;
 if(x<8||x>worldWidth-8)return null;
 let y=previousY;
 while(solid(x,y-1)){
   if(previousY-y>=maxTrackStep)return null;
   y--;
 }
 y=support(x,y);
 if(y>=WORLD_HEIGHT)return null;
 if(y<=previousY&&-dir*groundPose(x,y).tilt>maxGroundTilt+1e-12)return null;
 // Tanks may share the track while moving in either direction.
 return y;
}
function move(dir,amount){
 if(guestInput('move',dir))return;
 const f=actor();if(f.toss)return;
 const beforeHostStep=link.internet&&!guest()&&match.side===0?[f.x,f.bodyY,f.tilt]:null;
 const facing=direction(f);
 for(let step=0;step<amount&&f.fuel>0;step++){
 const x=f.x+dir,y=walkHeight(f,x,f.y,dir);
 if(y===null)break;
 f.x=x;f.y=y;settleChassis(f);f.fuel--;effects.tracks(soundPan(f.x));match.fired=true;
 if(!isCPU()&&mine())manualCamera=false;
 if(kits.length&&collectSupplies(f))break;
 }
 if(actor()!==f||phase!=='aim')return;
 if(beforeHostStep&&beforeHostStep[0]!==f.x)recordDrive(link.internet,Math.round(performance.now()),beforeHostStep,f);
 // A single pixel of driving changes the slope, not the roster or inventory.
 if(!link.internet||!f.fuel||f.puff||f.growingOn!==undefined||direction(f)!==facing){sync();return}
 const el=$(panelSeat('p')===match.side?'pSlope':'eSlope');
 const slope=tankSlope(f,true).replace(uiText('수평 0°'),'0°');
 if(el.textContent!==slope)el.textContent=slope;
}
function startMoving(dir){
 if(link.internet&&!guest())link.lastSent=-Infinity;
 held=dir;moveStartedAt=performance.now();nextMoveAt=moveStartedAt+200;
 move(dir,1);
}
function repeatMovement(now){
 if(!held)return;
 if(!canAim()||document.hidden||$('dlg').open){held=0;return}
 if(now<nextMoveAt)return;
 // Advance one terrain pixel at a time. A delayed frame never causes a jump.
 const interval=76-44*clamp((now-moveStartedAt-200)/650,0,1);
 nextMoveAt=Math.max(now+1,nextMoveAt+interval);
 move(held,1);
}
// Keep a touch on its original control until the finger lifts.
let controlTouch=null;
const touchControls=document.querySelector('.controls');
touchControls.addEventListener('pointerdown',event=>{
 if(event.pointerType!=='touch')return;
 const target=event.target.closest('button,input');
 if(!target)return;
 const rect=target.getBoundingClientRect();
 const inside=event.clientX>=rect.left&&event.clientX<rect.right&&event.clientY>=rect.top&&event.clientY<rect.bottom;
 if(!inside||!event.isPrimary||controlTouch!==null){
   event.preventDefault();event.stopImmediatePropagation();return;
 }
 controlTouch={id:event.pointerId,target};
 target.setPointerCapture(event.pointerId);
},true);
function releaseControlTouch(event){
 if(controlTouch?.id===event.pointerId)controlTouch=null;
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,releaseControlTouch,true);
window.addEventListener('blur',()=>{controlTouch=null});
for(const [id,dir] of [['moveLeft',-1],['moveRight',1]]){
 const b=$(id);
 b.oncontextmenu=e=>e.preventDefault();
 b.onpointerdown=e=>{
   if(!canAim()||!e.isPrimary||e.button!==0)return;
   b.setPointerCapture(e.pointerId);startMoving(dir);
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(held===dir)held=0};
 b.onclick=e=>{if(e.detail===0&&canAim())move(dir,1)};
}
// Reuse the movement and firing controls so keyboard turns obey the same rules.
let tabNavigation=false;
document.addEventListener('pointerdown',()=>{tabNavigation=false},true);
document.addEventListener('keydown',event=>{
 const key=event.key;
 if(key==='Tab'){tabNavigation=true;held=0;return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','+','-'].includes(key))return;
 if(event.defaultPrevented||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||(event.shiftKey&&key!=='+'))return;
 const adjustsShot=['ArrowUp','ArrowDown','+','-'].includes(key);
 if(document.hidden||$('dlg').open||!(adjustsShot?canSetShot():canAim()))return;
 const target=event.target;
 if(target.isContentEditable||target.closest('textarea,select,input:not([type="range"])'))return;
 if(tabNavigation&&target.closest('input[type="range"],button,a[href]'))return;
 event.preventDefault();
 if(key==='Enter'){
   if(!event.repeat)$('fire').click();
   return;
 }
 if(canAim())updateAimTimer();
 if(!(adjustsShot?canSetShot():canAim()))return;
 if(key==='ArrowLeft'||key==='ArrowRight'){
   if(!event.repeat){
     startMoving(key==='ArrowLeft'?-1:1);
   }
   return;
 }
 const setting=key==='+'||key==='-'?'power':'angle';
 const slider=$(setting);
 const step=key==='+'||key==='ArrowUp'?1:-1;
 slider.value=clamp(shotControlsTank()[setting]+step,Number(slider.min),Number(slider.max));
 slider.oninput();
});
document.addEventListener('keyup',event=>{
 if((event.key==='ArrowLeft'&&held===-1)||(event.key==='ArrowRight'&&held===1))held=0;
});
window.addEventListener('blur',()=>held=0);
// Drag the battlefield itself. Coordinates are in CSS pixels, independent of render density.
let healthTip=null;
const flagHits=new Map();
function inspectTank(event){
 healthTip=null;
 const rect=board.getBoundingClientRect(),{w,h}=viewport();
 if(!rect.width||!rect.height||!match)return;
 const left=w>=worldWidth?(worldWidth-w)/2:clamp(camX-w/2,0,worldWidth-w);
 const x=left+(event.clientX-rect.left)*w/rect.width,y=camY+(event.clientY-rect.top)*h/rect.height;
 let best=Infinity;
 match.fighters.forEach((f,i)=>{
   if(!visibleFighter(f,i))return;
   const scale=bodyScale(f);
   const dist=Math.hypot((x-f.x)/Math.max(26*scale,21*w/rect.width),(y-f.bodyY+(f.boss?18:10)*scale)/Math.max(23*scale,21*h/rect.height));
   const flag=flagHits.get(i);
   const score=dist<=1?dist:flag&&Math.abs(x-flag.x)<=flag.w&&Math.abs(y-flag.y)<=flag.h?1.1:Infinity;
   if(score<best){best=score;healthTip={seat:i,until:performance.now()+3000,epoch:link.epoch,ticket:loadTicket}}
 });
}
function drawHealthTip(left,top,w,h){
 if(!healthTip)return;
 const {seat,until,epoch,ticket}=healthTip,f=match.fighters[seat];
 if(!f||ticket!==loadTicket||epoch!==link.epoch||performance.now()>until||!visibleFighter(f,seat)){healthTip=null;return}
 if(f.x<left||f.x>left+w||f.bodyY<top||f.bodyY>top+h)return;
 const unit=w/displayWidth,bw=Math.min(w-8*unit,162*unit),bh=44*unit;
 const x=clamp(f.x,left+bw/2+3*unit,left+w-bw/2-3*unit);
 const above=f.bodyY-66*bodyScale(f)-bh-5*unit;
 const rect=board.getBoundingClientRect();
 const safeTop=top+Math.max(3,$('wind').getBoundingClientRect().bottom-rect.top+6)*h/rect.height;
 const bottom=top+h-bh-6*unit,below=f.bodyY+16*bodyScale(f);
 const y=clamp(above<safeTop&&below<=bottom?below:above,Math.min(safeTop,bottom),bottom);
 const hp=Math.ceil(f.hp),max=maxHealth(f),ratio=clamp(hp/max,0,1);
 ctx.save();ctx.translate(x,y);ctx.scale(unit,unit);
 const width=bw/unit;
 ctx.beginPath();if(ctx.roundRect)ctx.roundRect(-width/2,0,width,44,10);else ctx.rect(-width/2,0,width,44);
 ctx.fillStyle='#062534f7';ctx.fill();ctx.strokeStyle='#b7f8eb';ctx.lineWidth=1.4;ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.font='bold 14px system-ui';
 ctx.fillText(fighterName(seat)+'  '+hp+' / '+max,0,15,width-14);
 ctx.fillStyle='#466170';ctx.fillRect(-width/2+10,29,width-20,7);
 ctx.fillStyle=ratio>.5?'#57edaf':ratio>.25?'#ffcc58':'#ff8278';ctx.fillRect(-width/2+10,29,(width-20)*ratio,7);
 ctx.restore();
}
let fieldDrag=null,panReturnAt=0;
function armCameraReturn(){
 if(manualCamera)panReturnAt=performance.now()+3000;
}
function checkCameraReturn(now){
 if(manualCamera&&!fieldDrag?.active&&panReturnAt&&now>=panReturnAt){
   panReturnAt=0;manualCamera=false;returnUntil=0;
 }
}
board.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0||fieldDrag||!match||loadingMap||openingBriefing||$('dlg').open)return;
 fieldDrag={id:event.pointerId,x:event.clientX,y:event.clientY,active:false};
 board.setPointerCapture(event.pointerId);
});
board.addEventListener('pointermove',event=>{
 const drag=fieldDrag;
 if(!drag||drag.id!==event.pointerId)return;
 const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
 if(!drag.active&&Math.hypot(dx,dy)<5)return;
 const rect=board.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const {w,h}=viewport();
 const center=w>=worldWidth?worldWidth/2:clamp(camX,w/2,worldWidth-w/2);
 // Allow a drag to start even at the apex of a high shot.
 const skyLimit=Math.min(-2*WORLD_HEIGHT,camY);
 pinnedSeat=null;returnUntil=0;updatePin(performance.now());healthTip=null;manualCamera=true;drag.active=true;
 camX=w>=worldWidth?center:clamp(center-dx*w/rect.width,w/2,worldWidth-w/2);
 camY=clamp(camY-dy*h/rect.height,skyLimit,Math.max(camY,WORLD_HEIGHT-h));
 drag.x=event.clientX;drag.y=event.clientY;
});
function endFieldDrag(event){
 if(fieldDrag?.id===event.pointerId){if(fieldDrag.active)armCameraReturn();
 else if(event.type==='pointerup'&&Math.hypot(event.clientX-fieldDrag.x,event.clientY-fieldDrag.y)<6)inspectTank(event);
 fieldDrag=null}
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(type,endFieldDrag);
window.addEventListener('blur',()=>{if(fieldDrag?.active)armCameraReturn();fieldDrag=null});
$('pan').oninput=()=>{pinnedSeat=null;returnUntil=0;updatePin(performance.now());manualCamera=true;armCameraReturn();cameraScale=1;camX=+$('pan').value;camY=0};
let pinUntil=0,returnUntil=0;
function updatePin(now){
 const button=$('follow');
 if(pinnedSeat!==null&&(!match.fighters[pinnedSeat]?.hp||now>=pinUntil)){
   pinnedSeat=null;returnUntil=0;
 }
 const label=pinnedSeat===null?uiText('내 위치'):bilingual('복귀 ','Back ')+Math.ceil((pinUntil-now)/1000)+bilingual('초','s');
 if(button.textContent!==label)button.textContent=label;
 if(button.dataset.pinned!==String(pinnedSeat!==null))button.dataset.pinned=String(pinnedSeat!==null);
}
$('follow').onclick=()=>{
 if(!match)return;
 const seat=panelSeat('p');
 fieldDrag=null;pinnedSeat=seat;manualCamera=false;
 pinUntil=performance.now()+3000;returnUntil=0;
 updateCamera(1);
};
function direction(tank=actor()){
 return tank.aimDir??((match.fighters[tank.target]?.x??tank.x)<tank.x?-1:1);
}
for(const side of [-1,1]){
 const button=$(side<0?'faceLeft':'faceRight');
 button.title=side<0?bilingual('왼쪽 조준','Aim left'):bilingual('오른쪽 조준','Aim right');
 button.setAttribute('aria-label',button.title);
 button.onclick=()=>{
   if(!canSetShot()||guestInput('face',side))return;
   shotControlsTank().aimDir=side;
   if(!preparingNextShot())manualCamera=false;
   sync();
 };
}
function spawnShot(angle,power,dir=direction()){
 const a=actor(),w=currentWeapon(),rad=angle*Math.PI/180;
 const rangeScale=Math.sqrt(Math.max(1,worldWidth/mapSizes[1].width));
 const speed=(70+power*3.33)*w.speed*(a.chill?.85:1)*rangeScale;
 const scale=bodyScale(a);
 const mount=a.boss?chassisPoint(a,10*dir*scale,-17*scale):chassisPoint(a,pilotMountX*dir*scale,-10*scale);
 const heading=(dir===1?-rad:Math.PI+rad)+a.tilt;
 const dx=Math.cos(heading),dy=Math.sin(heading);
 const barrelLength=a.boss?0:19;
 return {x:mount.x+barrelLength*dx*scale,y:mount.y+barrelLength*dy*scale,vx:dx*speed,vy:dy*speed,id:a.id,slot:a.slot,w,owner:match.side,age:0,bounce:w.bounce||0,trail:[]}
}
function advance(s,dt){
 bendShotInTornado(s,dt);
 s.vx+=match.wind*(match.weather===2?3.9:2.6)*(s.w.wind??1)*dt;s.vy+=(match.weather===1?110:96)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.age+=dt}
function contact(s){
 if(baobabs.some(tree=>baobabDistance(tree,s.x,s.y,0)===0))return 'tree';
 if(solid(s.x,s.y))return 'soil';
 for(const [i,f] of match.fighters.entries()){
   if(!f.hp||(i===s.owner&&s.age<=.4))continue;
   // Allow firing over a teammate. Falling shells can hit either team.
   if(i!==s.owner&&!enemyOf(s.owner,i)&&(s.jump||s.vy<0))continue;
   const scale=bodyScale(f);
   const dx=(s.x-f.x)/scale,dy=(s.y-f.bodyY)/scale;
   if(f.boss){
     const cos=Math.cos(f.tilt),sin=Math.sin(f.tilt);
     if(Math.hypot((dx*cos+dy*sin)/22,(dy*cos-dx*sin+16)/16)<1){s.hitSeat=i;return "unit"}
     continue;
   }
   if(Math.abs(dx)>21||Math.abs(dy)>21)continue;
   const c=Math.cos(f.tilt),sn=Math.sin(f.tilt);
   if(Math.hypot((dx*c+dy*sn)/1.2,dy*c-dx*sn+9)<9){s.hitSeat=i;return 'unit'}
 }
 return '';
}
function outside(s){return s.x< -20||s.x>worldWidth+20||s.y>WORLD_HEIGHT+12||s.age>14}
function rebound(s){s.bounce--;s.y-=4;s.vy=-Math.max(20,Math.abs(s.vy)*.43);s.vx*=.76}
function armJump(f){
 if(!f.jumpReady)return;
 f.jumpArmed=!f.jumpArmed;
 if(f.jumpArmed)f.doubleArmed=false;
}
function toggleJump(){
 if(!canAim()||!canJump())return;
 if(guestInput('jump'))return;
 armJump(actor());
 sync();
}
function landJumpShot(shot){
 const tank=match.fighters[shot.owner],impactX=Math.round(shot.x);
 // Stay on the struck layer. If the point is occupied, try immediately beside it.
 for(let offset=0;offset<=30;offset++)for(const sign of offset?[1,-1]:[1]){
   const x=impactX+offset*sign;
   if(x<12||x>=worldWidth-12)continue;
   const start=Math.floor(shot.y)-8;
   if(solid(x,start))continue;
   const y=support(x,start);
   if(y>=WORLD_HEIGHT||Math.abs(y-shot.y)>28)continue;
   const level=dx=>support(x+dx,y-13);
   if(Math.abs(level(-11)-y)>13||Math.abs(level(11)-y)>13)continue;
   if(match.fighters.some(f=>f!==tank&&f.hp&&Math.abs(f.x-x)<25&&Math.abs(f.bodyY-y)<28))continue;
   delete tank.growingOn;delete tank.puff;delete tank.toss;tank.x=x;tank.y=y;settleChassis(tank);tank.jumpReady=false;tank.jumpArmed=false;tank.target=nearest(shot.owner);
   effects.tracks(soundPan(x));return true;
 }
 return false;
}
// Preview the same one-pixel steps used by move, including downward steps onto lower ground.
function aiWalkLength(tank,dir,limit){
 let x=tank.x,y=tank.y;
 for(let n=0;n<limit;n++){
   x+=dir;
   const next=walkHeight(tank,x,y,dir);
   if(next===null)return n;
   y=next;
 }
 return limit;
}
function planAiTurn(){
 const tank=actor();tank.target=nearest(match.side);tank.slot=Math.random()<.5?1:0;
 if(other().cloaked)return {label:bilingual('탐색 중','Searching'),age:0,next:Infinity,steps:0,checks:1,angle:Math.round(rand(22,78)),power:Math.round(rand(30,95)),fireAt:aiSeconds*rand(.8,1)};
 const distance=Math.abs(other().x-tank.x);
 const preferred=distance<145?-direction():direction();
 const budget=Math.min(tank.fuel,Math.round(rand(29,65)));
 const forward=aiWalkLength(tank,preferred,budget),back=aiWalkLength(tank,-preferred,budget);
 const useForward=forward>=Math.min(16,back);
 return {label:uiText('지형 확인 중'),age:0,next:rand(.7,1.3),dir:useForward?preferred:-preferred,
   steps:useForward?forward:back,checks:0,best:Infinity,angle:tank.angle,power:tank.power,
   fireAt:aiSeconds*rand(.8,1),
   start:Math.floor(rand(0,252)),cadence:rand(.34,.57)};
}
function inspectAiShots(plan){
 if(other().cloaked)return;
 const tank=actor(),target=other(),err=[7,3,1][difficulty];
 // Coprime stride visits all 252 settings; each observation examines a small batch.
 for(let i=0;i<8;i++){
   const index=(plan.start+(plan.checks*8+i)*101)%252;
   const angle=22+Math.floor(index/28)*7,power=16+index%28*3;
   const shot=spawnShot(angle,power);
   if(tank.jumpArmed)shot.bounce=0;
   for(let n=0;n<700;n++){
     advance(shot,1/60);if(outside(shot))break;
     const hit=contact(shot);if(!hit)continue;
     if(shot.bounce&&hit==='soil'){rebound(shot);continue}
     const score=Math.hypot(shot.x-target.x,shot.y-target.y+8);
     if(score<plan.best){
       plan.best=score;plan.angle=clamp(Math.round(angle+rand(-err,err)*.4),15,85);
       plan.power=clamp(Math.round(power+rand(-err,err)),10,100);
     }
     break;
   }
 }
}
function advanceAiTurn(seconds){
 const plan=aiPlan,tank=actor();
 if(tank.bag?.heal&&tank.hp<=maxHealth(tank)*.8)useStoredMedkit(tank);
 if(!tank.barrier&&(tank.barrierCharges||tank.prize==='barrier')&&(tank.hp<=maxHealth(tank)*.5||tank.penaltyClock>=penaltyLimit(tank.penaltyStage)*1000-12000))activateBarrier(tank);
 plan.age+=seconds;
 if(plan.age>=plan.fireAt-1e-7){
   if(plan.checks===0)inspectAiShots(plan);
   tank.angle=plan.angle;tank.power=plan.power;launch();return;
 }
 if(plan.age<plan.next)return;
 if(plan.steps>0&&plan.age<plan.fireAt*.70){
   // Half the old 90 px/s drive speed. Accumulate sub-frame time so a
   // 30 Hz display covers the same ground as a 60 or 120 Hz display.
   const step=plan.fireAt/(aiActionSeconds*45);
   const amount=Math.min(plan.steps,3,1+Math.floor((plan.age-plan.next)/step));
   plan.label=uiText('이동 중');plan.steps-=amount;plan.next+=amount*step;
   move(plan.dir,amount);
   if(tank.puff||tank.growingOn!==undefined)plan.steps=0;
   return;
 }
 tank.jumpArmed=canJump()&&Math.abs(other().x-tank.x)>viewSize.w;
 plan.label=plan.checks<9?uiText('조준 중'):uiText('조준 보정 중');
 inspectAiShots(plan);plan.checks++;
 tank.angle+=clamp(plan.angle-tank.angle,-5,5);tank.power+=clamp(plan.power-tank.power,-8,8);
 plan.next=plan.age+plan.cadence;
 sync();
}
function activateBarrier(f){
 if(f.barrier||f.barrierRest||!f.hp||f.toss)return false;
 if(f.prize==='barrier')delete f.prize;
 else if(f.barrierCharges>0)f.barrierCharges--;
 else return false;
 f.barrier=true;
 // Anchor the cycle to the seat playing at activation, including off-turn use.
 f.barrierAnchor=match.side;
 marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.bodyY-28,text:uiText('보호막 발동'),t:1.5});
 sync();return true;
}
function barrierBlocked(f){
 if(!f.barrier)return false;
 marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.bodyY-28,text:uiText('보호막 방어'),t:1});
 return true;
}
// Preparation can never drive the tank, pass the active turn or shoot.
// Resolve only the inventory of the waiting player, even during a flight.
function prepareItem(f,kind){
 if(!f?.hp||f.toss||phase==='end')return;
 if(specialKinds.includes(kind)){applySpecial(f,kind);return}
 if(kind==='barrier'){activateBarrier(f);return}
 if(f.prize===kind&&prizeAvailable(f)){redeemPrize(f);return}
 if(kind==='heal'){useStoredMedkit(f);return}
 if(kind==='jump'&&f.jumpReady)armJump(f);
 else if(kind==='double'&&f.doubleCharges&&!f.jumpArmed)f.doubleArmed=!f.doubleArmed;
 else return;
 sync();
}
const shortItemNames={...Object.fromEntries(dartItems.map(i=>[i.kind,i.name])),heal:uiText('구급약'),double:uiText('더블샷'),jump:uiText('점프탄'),baobab:uiText('바오밥씨'),dandelion:uiText('홀씨'),barrier:uiText('보호막')};
for(const item of dartItems){
 const button=document.createElement('button');
 button.id='item-'+item.kind;button.type='button';button.disabled=true;
 button.innerHTML='<canvas id="icon-'+item.kind+'" width="64" height="64" aria-hidden="true"></canvas><span>'+shortItemNames[item.kind]+'</span><small id="count-'+item.kind+'"></small>';
 button.onclick=()=>{
   if(!canSetShot())return;
   const f=shotControlsTank();
   if(preparingNextShot()||item.kind==='heal'||(item.kind==='double'&&f.doubleArmed)){
     if(!guestInput('prepareItem',item.kind))prepareItem(f,item.kind);
     return;
   }
   if(specialKinds.includes(item.kind)){useSpecial(item.kind);return}
   if(item.kind==='barrier'){if(!guestInput('barrier'))activateBarrier(f);return}
   if(f.prize===item.kind&&prizeAvailable(f)){usePrize();return}
   if(item.kind==='jump'&&f.jumpReady){toggleJump();return}
   if(item.kind!=='double'||!f.doubleCharges||f.jumpArmed||guestInput('double'))return;
   updateAimTimer();if(canAim()&&actor()===f&&f.doubleCharges&&!f.jumpArmed)launch(false,true);
 };
 $('itemRail').append(button);
}
const itemGuide=document.createElement('button');
itemGuide.type='button';itemGuide.id='itemGuide';itemGuide.textContent='?';
itemGuide.title=bilingual('아이템 사용법','Item guide');
itemGuide.setAttribute('aria-label',itemGuide.title);
itemGuide.setAttribute('aria-haspopup','dialog');
// The opening guide and the in-battle help share the same nine items.
function itemLessons(){
 const t=bilingual;
 const lessons={
   barrier:[t('피해 차단','Block damage'),
     t('누른 순간부터 차례가 한 바퀴 돌 때까지 피해를 막아요. 토네이도에는 밀려나요. 해제 후 내 차례를 한 번 마치면 다시 쓸 수 있어요.',
       'Blocks damage for one full turn cycle. Tornadoes still move you. Wait one personal turn after expiry.')],
   heal:[t('체력 +20%','Heal 20%'),
     t('시작 체력의 20%를 회복해요(최대 200). 지금 쓸 수 없으면 보관했다가 다쳤을 때 눌러요.',
       'Heal 20% of starting HP, up to 200 HP. Spare medkits are saved for later.')],
   double:[t('두 번 발사','Fire twice'),
     t('조준한 뒤 충전된 더블샷을 누르면 두 번 쏴요. 상대 차례에 미리 눌러 예약할 수도 있어요.',
       'Aim, then tap a charged double shot to fire twice. Tap during another turn to queue it.')],
   jump:[t('착지점 이동','Jump to target'),
     t('점프를 고르고 발사하면 포탄이 떨어진 곳으로 이동해요. '+JUMP_SECONDS+'초마다 충전돼요.',
       'Select jump and fire to land where the shot falls. Recharges every '+JUMP_SECONDS+' seconds.')],
   baobab:[t('나무 발판','Grow a perch'),
     t('씨앗을 밟으면 탱크 키의 두 배 높이로 나무가 자라요. 나무도 포탄을 맞으면 부서질 수 있어요.',
       'Roll over a seed to rise on a tree twice as tall as your tank. Shots can break the tree.')],
   dandelion:[t('공중 사격','Float and fire'),
     t('홀씨를 밟으면 탱크 키의 세 배 높이로 떠올라요. 다음 내 차례가 끝날 때까지 공중에서 쏠 수 있어요.',
       'Roll over a seed to float three tank heights up. Fire from the air until your next turn ends.')],
   bridge:[t('틈새 연결','Cross a gap'),
     t('근처의 갈라진 땅을 다리로 이어요. 상대 탱크도 건널 수 있으니 위치를 먼저 확인하세요.',
       'Connect nearby ledges. Check the gap first, because opponents can cross too.')],
   cloak:[t('2턴 은신','Hide for 2 turns'),
     t('두 턴 동안 상대에게 내 탱크와 깃발, 미니맵 표시가 사라져요. 숨어 있어도 공격을 받으면 다쳐요.',
       'Hide your tank, flag and map marker from opponents for two turns. You can still take damage.')],
   life:[t('지형 복원','Restore land'),
     t('탱크 주변의 파인 땅을 원래대로 되돌려요. 움직일 길이 끊겼을 때 사용해 보세요.',
       'Repair nearby craters. Use it to restore a path when you are stuck.')]
 };
 return dartItems.map(({kind,name,color})=>{
   const [effect,tip]=lessons[kind];
   return {kind,name,color,effect,tip,src:'art-rewards-'+kind+'.webp'};
 });
}
itemGuide.onclick=()=>dialog(itemGuide.title,'<div class="itemTips">'+itemLessons().map(({name,src,tip})=>
 '<div><img alt="" src="'+src+'"><span><b>'+name+'</b>'+tip+'</span></div>').join('')+'</div>');
$('itemRail').append(itemGuide);
function syncItemRail(f,canUse){
 for(const item of dartItems){
   const kind=item.kind,button=$('item-'+kind),hasPrize=f.prize===kind;
   const charges=kind==='barrier'?(f.barrierCharges||0):kind==='double'?f.doubleCharges:kind==='jump'?Number(f.jumpReady):(f.bag?.[kind]||0);
   const count=charges+Number(hasPrize),redeem=hasPrize&&prizeAvailable(f);
   const ready=kind==='heal'?charges>0&&medkitAmount(f)>0:kind==='barrier'?charges>0&&!f.barrier&&!f.barrierRest:kind==='double'?charges>0&&!f.jumpArmed:kind==='jump'&&f.jumpReady;
   const available=f.hp>0&&!f.toss&&!!(redeem||ready||specialKinds.includes(kind)&&charges>0)&&!(kind==='cloak'&&f.cloaked);
   button.dataset.available=String(available);
   button.disabled=!canUse||!available;
   if(kind==='cloak')button.setAttribute('aria-pressed',String(!!f.cloaked));
   if(kind==='double')button.setAttribute('aria-pressed',String(!!f.doubleArmed));
   button.dataset.owned=String(count>0);
   button.dataset.prize=String(link.live&&hasPrize);
   const badge=$('count-'+kind);
   badge.hidden=count<2&&!(kind==='heal'&&count>0);
   badge.textContent=badge.hidden?'':'×'+count;
   const label=(link.live&&hasPrize?bilingual('다트 보상 · ','Prize · '):'')+item.name+' · '+(count?count+uiText('개'):uiText('미보유'))+(canUse&&redeem&&kind==='double'?uiText(' · 충전 받기'):'');
   const hint=kind==='barrier'?(f.barrier?bilingual('보호막 작동 중 · 발동한 차례가 돌아오면 해제','Shield active until the activation seat returns'):f.barrierRest?bilingual('보호막 재사용 대기 · 내 차례 1회 종료 후 사용 가능','Shield recharge · finish one personal turn'):label+bilingual(' · 한 바퀴 동안 피해 방어',' · blocks damage for one turn cycle')):label;
   if(kind==='barrier'){button.dataset.active=String(!!f.barrier);button.setAttribute('aria-pressed',String(!!f.barrier))}
   button.title=hint;button.setAttribute('aria-label',hint);
   if(!button.dataset.painted){
     const canvas=$('icon-'+kind),g=canvas.getContext('2d');
     drawPrizeIcon(g,kind,canvas.width/2,canvas.height/2,canvas.width);button.dataset.painted='1';
   }
 }
}
// Shared initial conditions for the host volley and the guest's display copy.
function makeVolley(a,w,jump){
 if(jump)return [{...spawnShot(a.angle,a.power),jump:true,bounce:0}];
 return w.spread.map(([da,dp],lane)=>({...spawnShot(a.angle+da,a.power+dp),lane}));
}
function launch(automatic=false,doubleShot=false){
 if(phase!=='aim'||loadingMap)return;
 const a=actor(),w=currentWeapon();
 autoFired=automatic;match.impact=null;delete a.lastLanding;
 const jump=a.jumpArmed&&canJump();
 shots=makeVolley(a,w,jump);
 if(!jump){
   if(a.doubleCharges&&(doubleShot||isCPU()||a.doubleArmed&&!automatic)){
     followupVolley={wait:.38,shots:makeVolley(a,w,false)};
     a.doubleCharges--;a.earthDouble=true;
   }
   if(w.guard)a.shield=w.guard;
 }
 if(!automatic&&!isCPU()&&mine())manualCamera=false;
 a.doubleArmed=false;a.jumpArmed=false;a.chill=false;held=0;match.fired=true;
 phase='flight';updateAimTimer();elapsed=0;marks=[];
 if(link.internet)link.lastSent=-Infinity;
 effects.playShell(factionOf(a.id)?'fire':'air',.79,.88+a.power*.0025,soundPan(a.x));sync();
}
function passTurn(){
 if(!canAim()||$('dlg').open||document.hidden||(link.live&&!guest()&&!link.ready))return;
 if(guestInput('pass'))return;
 updateAimTimer();
 if(!canAim())return;
 actor().jumpArmed=false;
 $('feedback').textContent='';
 finishTurn();
}
$('passTurn').onclick=e=>{if(e.detail<=1)passTurn()};
$('fire').onclick=()=>{if(!match||guestInput('fire'))return;if(phase==='end'){startNextMap();return}if(canAim()){updateAimTimer();if(canAim())launch()}};
function cutSoil(x,y,radiusX,radiusY,shot=false){
 const rx=radiusX*CRATER_RADIUS_SCALE,ry=radiusY*CRATER_RADIUS_SCALE;
 if(link.live&&!guest())link.cuts.push([x,y,rx,ry,shot]);
 rememberHole(x,y,rx,ry,shot);
 eraseSoil(x,y,rx,ry);
}
function eraseSoil(x,y,radiusX,radiusY){
 soil.save();soil.globalCompositeOperation='destination-out';soil.beginPath();
 soil.ellipse(x,y,radiusX,radiusY,0,0,Math.PI*2);soil.fill();soil.restore();
}
function carveCrater(...cut){
 cutSoil(...cut);refreshMask();redrawScenery();
}
function settleAfterImpact(f){
 if(f.toss||f.puff||f.growingOn!==undefined)return;
 const previousY=f.y;f.y=support(f.x,previousY-1);
 if(f.barrier&&f.y>=WORLD_HEIGHT){
   // Catch a protected tank when a crater removes the entire island beneath it.
   for(let offset=1;offset<worldWidth;offset++){
     for(const x of [f.x-offset,f.x+offset]){
       if(x<8||x>=worldWidth-8)continue;
       const y=support(x);
       if(y<WORLD_HEIGHT&&!match.fighters.some(other=>other!==f&&other.hp&&Math.abs(other.x-x)<19&&Math.abs(other.y-y)<20)){
         f.x=x;f.y=y;settleChassis(f);return;
       }
     }
   }
   f.y=previousY;return;
 }
 if(f.y>WORLD_HEIGHT)f.hp=0;else settleChassis(f);
}
function explode(s,echo=false,hit=''){
 const w=s.w,color=match.fighters[s.owner].boss?(s.slot?"#ff792b":"#79edff"):units[s.id][3],damage=w.damage*(echo?.54:1)*(match.fighters[s.owner].boss?1.5:1),radius=w.radius*(echo?.78:1),crater=radius*w.carve;
 carveCrater(s.x,s.y,crater,crater*w.depth,true);
 damageBaobabs(s.x,s.y,radius,damage);
 let healed=false;
 let result={rank:0,text:hit==='tree'?uiText('나무 명중'):uiText('지형 명중')};
 const shooter=match.fighters[s.owner];
 if(!echo)shooter.lastLanding={x:s.x,y:s.y,angle:shooter.angle,power:shooter.power};

 for(const [i,f] of match.fighters.entries()){if(f.hp<=0)continue;
 const center=chassisPoint(f,0,f.boss?-16*bodyScale(f):-8);
 const distance=Math.hypot(s.x-center.x,s.y-center.y)/bodyScale(f);
 if(distance<radius){
   const enemy=enemyOf(s.owner,i);
   const direct=!echo&&hit==='unit'&&s.hitSeat===i;
   const rank=direct?3:1;
   if(barrierBlocked(f)){
     if(rank>=result.rank)result={rank,text:uiText('보호막 방어')};
   }else{
     const amount=Math.min(f.hp,Math.max(1,Math.round(damage*(1-.64*distance/radius)*(1-f.shield))));
     f.hp-=amount;f.shield=0;
     if(rank>=result.rank)result={rank,text:uiText(direct?'직격':'폭발 피해')+' −'+amount};
     if(enemy&&(direct||!f.hp)){
       if(direct)shooter.directHits=(shooter.directHits||0)+1;
       const longShot=Math.abs(shooter.x-f.x)>=worldWidth*.4;
       const caption=!f.hp?bilingual('격파!','K.O.!'):longShot?bilingual('장거리 직격!','LONG SHOT!'):bilingual('직격!','DIRECT HIT!');
       result={rank:f.hp?4:5,longShot,text:caption+' −'+amount};
     }
     marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.y-22,text:'−'+amount,t:1.5});
     if(i!==s.owner){if(w.chill)f.chill=true;if(w.slow)f.slow=true}
     if(enemy)healed=true;
   }
 }
 const previousY=f.y,wasAlive=f.hp>0;
 settleAfterImpact(f);
 if(wasAlive&&(!f.hp||f.y-previousY>20)&&result.rank<1)result={rank:1,text:uiText('지형 붕괴')};
 }
 if(!match.impact||result.rank>=match.impact.rank){
   match.impact={x:s.x,y:s.y,...result};
   if(result.rank>=4){
     match.impact.at=clock;
     if(result.rank===4&&result.longShot)
       match.impact.path=flightPaths.get(s)?.slice(-48);
   }
 }
 if(healed&&w.heal&&shooter.hp)shooter.hp=Math.min(maxHealth(shooter),shooter.hp+w.heal);
 blasts.push({x:s.x,y:s.y,t:.42,color,burst:result.rank>=4});if(!echo&&(w.echo||w.sideEcho))for(const dx of w.sideEcho?[-26,26]:[0])blasts.push({t:.42,echo:{...s,x:s.x+dx}});
 for(let j=0;j<19;j++)sparks.push({x:s.x,y:s.y,vx:rand(-32,32),vy:rand(-42,0),t:rand(.2,.65),color:j%3===0?'#fff4b8':color});shake=3;effects.playShell('earth',echo?.42:.74,.93+Math.random()*.14,soundPan(s.x));if(hit==='unit')effects.playShell('armor',.46,1,soundPan(s.x));sync()
}
function pickNextMap(){return (map+1+Math.floor(Math.random()*(fields.length-1)))%fields.length}
function startNextMap(){
 if(phase!=='end'||loadingMap||guest()||(match.dart&&match.dart.stage!=='won'))return;
 if(match.dart?.entries&&nextMapAt!==null&&performance.now()<nextMapAt)return;
 $('feedback').textContent=fields[match.nextMap][0]+uiText(' 불러오는 중');
 $('fire').disabled=true;
 return reset(idsNow(),match.nextMap,people,(variant+1)%3,sizeIndex,mode,match.dart);
}
function offerEliminationChoice(){
 if(!match||match.dart||!aiMode()||match.fighters[0].hp>0||match.afterElimination||loadingMap||$('dlg').open)return;
 // Resolve the current attack, including delayed shots, before offering to leave.
 if(phase!=='end'&&(phase!=='aim'||battleDecided()))return;
 const ended=phase==='end',previous=match,next=ended?match.nextMap:pickNextMap();
 const result=ended?$('feedback').textContent.split('\n')[0]:'';
 const message=ended?result+uiText(' 다음 게임을 시작할까요?'):
   teamBattle()?uiText('아군이 아직 싸우고 있습니다. 남은 경기를 관전할까요?'):uiText('남은 AI들이 싸우고 있습니다. 경기를 관전할까요?');
 previous.afterElimination='choosing';held=0;prev=0;carry=0;aimStarted=null;nextMapAt=null;
 if(ended)$('feedback').textContent=result;
 $('close').hidden=true;
 dialog(uiText('내 탱크가 탈락했습니다'),'<p>'+message+uiText('</p><div class="pickerRow"><button id="elimNext" type="button">다음 게임</button>')+
   (ended?'':uiText('<button id="elimWatch" type="button">관전하기</button>'))+'</div><p id="elimNote" role="status"></p>');
 if(!ended)$('elimNote').textContent=teamBattle()?uiText('지금 다음 게임으로 가면 이번 팀전은 전적에 포함되지 않습니다.'):uiText('다음 게임으로 가면 이번 개인전은 패배로 기록됩니다.');
 const nextButton=$('elimNext'),watchButton=ended?null:$('elimWatch');
 nextButton.onclick=async()=>{
   if(loadingMap||match!==previous)return;
   nextButton.disabled=true;if(watchButton)watchButton.disabled=true;
   $('elimNote').textContent=fields[next][0]+uiText(' 불러오는 중');
   if(!ended&&mode==='ai')recordResult(match.fighters.find(f=>f.hp>0));
   await reset(idsNow(),next);
   if(match===previous){
     $('elimNote').textContent=uiText('다음 맵을 불러오지 못했습니다. 다시 선택해 주세요.');
     nextButton.disabled=false;if(watchButton)watchButton.disabled=false;
     return;
   }
   $('close').hidden=false;close();
 };
 if(watchButton)watchButton.onclick=()=>{
   previous.afterElimination='watching';manualCamera=false;
   $('close').hidden=false;close();sync();
 };
 (watchButton||nextButton).focus();
}
function finishTurn(){
 if(phase==='end')return;
 if(link.live){link.turn++;link.lastSent=-Infinity}
 actor().doubleArmed=false;
 if(actor().puff?.finalTurn){delete actor().puff;if(actor().hp)settleAfterImpact(actor())}
 bonusAim=false;held=0;
 if(battleDecided()){
   for(const f of match.fighters)if(f.hp>0&&f.toss)landToss(f);
   const winner=match.fighters.find(f=>f.hp>0)||null,seat=match.fighters.indexOf(winner);
   phase='end';match.nextMap=pickNextMap();recordResult(winner);if(typeof earth!=='undefined')earth.settle();updateAimTimer();
   const result=(!winner?uiText('무승부'):teamBattle()?(sideOf(seat)===0?uiText('우리 팀 승리!'):uiText('상대 팀 승리!')):
     tag(seat)+' · '+fighterName(seat)+uiText(' 승리!'))+(match.masteryReward||'');
   match.dart=winningDart(seat);
   if(match.dart){nextMapAt=null;$('feedback').textContent=result+(link.live?bilingual(' · 개인 보상 다트',' · Personal prize wheel'):uiText(' 승리 보상 사격'));sync();return}
   $('feedback').textContent=result+uiText('\n3초 뒤 ')+fields[match.nextMap][0]+uiText(' 시작');
   nextMapAt=performance.now()+3000;sync();return;
 }
 // Rest through the first personal turn after expiry. Extra shots are not turns.
 delete actor().barrierRest;
 let next=match.side;
 do{
   next=(next+1)%match.fighters.length;
   // Visit eliminated seats too, so losing the anchor cannot extend a shield.
   for(const f of match.fighters){
     if(f.barrier&&f.barrierAnchor===next){
       f.barrier=false;
       delete f.barrierAnchor;
       f.barrierRest=true;
     }
   }
   if(next===0){renewLand();match.round++;match.weather=Math.floor(rand(0,3));match.windLevel=windLevel;match.wind=rollWind(windLevel)}}while(!match.fighters[next].hp);
 if(match.windLevel!==windLevel){match.windLevel=windLevel;match.wind=rollWind(windLevel)}
 match.side=next;const a=actor();
 // Count completed opponent cycles. Penalties and additional volleys do not count.
 if(a.cloaked){a.cloakTurns=Math.max(0,(a.cloakTurns||1)-1);a.cloaked=a.cloakTurns>0}
 if(a.puff)a.puff.finalTurn=true;if(!match.fighters[a.target]?.hp||!enemyOf(next,a.target))a.target=nearest(next);a.fuel=a.slow?45:TURN_FUEL;a.slow=false;phase='aim';elapsed=0;beginAimTimer();sync()
}
const hazardPlans=new Map();
const easyAids=()=>aiMode()&&difficulty===0;
function planLightning(){
 const sector=worldWidth/stormCount;
 return Array.from({length:stormCount},(_,i)=>({x:Math.round((i+.06+Math.random()*.88)*sector)}));
}
function prepareHazard(kind,at,count,create){
 if(!count||at-battleAge>aimSeconds){hazardPlans.delete(kind);return}
 const old=hazardPlans.get(kind);
 if(old?.at===at&&old.count===count)return;
 hazardPlans.set(kind,{at,count,points:create()});
}
function takeHazardPlan(kind,at,count,create){
 const plan=hazardPlans.get(kind);
 hazardPlans.delete(kind);
 return plan?.at===at&&plan.count===count?plan.points:create();
}
function updateHazardForecasts(before){
 if(!easyAids()){hazardPlans.clear();return}
 prepareHazard('storm',nextStormAt,lightningEnabled?stormCount:0,planLightning);
 prepareHazard('typhoon',(Math.floor(before/TYPHOON_INTERVAL)+1)*TYPHOON_INTERVAL,5,planDebris);
 const at=(Math.floor(before/TORNADO_INTERVAL)+1)*TORNADO_INTERVAL;
 prepareHazard('tornado',at,waveSize(at),()=>planVortices(waveSize(at)));
}
// World coordinates and match time are replicated in the host snapshot.
function riftInterval(){return 60+Math.floor(Math.random()*61)}
function updateRift(r){
 while(battleAge>=r.next){
   r.start=r.next;r.end=r.start+30;r.next+=riftInterval();
   r.x=worldWidth/2;
   const ground=Math.min(225,support(r.x),support(r.x-4),support(r.x+4));
   r.bottom=Math.max(85,ground-16)-21;r.top=r.bottom-318;
   r.flash=null;
 }
}
function activeRift(){
 const r=match.rift;
 return phase!=='end'&&r&&battleAge>=r.start&&battleAge<r.end?r:null;
}
function crossRift(s,x,y,copies){
 const r=activeRift();
 if(!r||s.jump||s.golden||s.x===x)return;
 const t=(r.x-x)/(s.x-x);
 if(t<0||t>1)return;
 const hitY=y+t*(s.y-y);
 if(hitY<r.top||hitY>r.bottom||solid(r.x,hitY))return;
 s.golden=true;
 copies.push({...s,lane:100+(s.lane??0),vy:s.vy-12,trail:[[r.x,hitY]]});
 r.flash={y:hitY,at:battleAge};
}
function drawRift(){
 const r=activeRift();if(!r)return;
 const half=(r.bottom-r.top)/2,mid=r.top+half,t=battleAge;
 ctx.save();ctx.translate(r.x,mid);
 const grad=ctx.createLinearGradient(-6,0,6,0);
 ['#fffac0','#ffa208','#642600','#361506','#b35400','#ffcd29','#fffade'].forEach((c,i)=>grad.addColorStop(i/6,c));
 // Short elliptical caps keep both ends round even on a very tall portal.
 const shoulder=half-14;
 ctx.beginPath();
 ctx.ellipse(0,-shoulder,4.5,14,0,Math.PI,Math.PI*2);
 ctx.bezierCurveTo(4.5,-shoulder*.62,6,-shoulder*.5,6,0);
 ctx.bezierCurveTo(6,shoulder*.5,4.5,shoulder*.62,4.5,shoulder);
 ctx.ellipse(0,shoulder,4.5,14,0,0,Math.PI);
 ctx.bezierCurveTo(-4.5,shoulder*.62,-6,shoulder*.5,-6,0);
 ctx.bezierCurveTo(-6,-shoulder*.5,-4.5,-shoulder*.62,-4.5,-shoulder);
 ctx.closePath();ctx.lineJoin='round';ctx.lineCap='round';
 ctx.fillStyle=grad;ctx.shadowColor='#ffae00';ctx.shadowBlur=12;ctx.fill();
 ctx.lineWidth=1;ctx.strokeStyle='#ffea83';ctx.stroke();ctx.shadowBlur=0;
 for(const sign of [-1,1]){
   ctx.beginPath();
   for(let j=0;j<=42;j++){
     const q=j/42;
     ctx.lineTo(sign*4.6*Math.sin(q*11+t*3)*Math.sin(q*Math.PI),(2*q-1)*(half-7));
   }
   ctx.strokeStyle=sign>0?'#ffffd8':'#ffbb21';ctx.stroke();
 }
 ctx.fillStyle='#fff5a1';
 for(let j=0;j<18;j++){
   const x=Math.sin(j*13+t)*9,y=half-((j*29+t*15)%(half*2));
   ctx.globalAlpha=.55+.45*Math.sin(t*6+j);ctx.fillRect(x-1.5,y,3,.65);ctx.fillRect(x,y-1.5,.65,3);
 }
 ctx.restore();
}
function riftOverlay(left,top,w,h){
 const r=activeRift();if(!r)return;
 const dt=r.flash?battleAge-r.flash.at:2;
 ctx.save();ctx.textAlign='center';ctx.lineJoin='round';
 if(dt>=0&&dt<1){
   ctx.save();ctx.translate(r.x,r.flash.y);ctx.globalAlpha=Math.min(1,(1-dt)*3);
   ctx.fillStyle='#fff9ad';ctx.strokeStyle='#ffad10';ctx.lineWidth=1;
   ctx.beginPath();
   for(let j=0;j<16;j++){
     const a=j*Math.PI/8,d=j%2?3:16-10*dt;ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);
   }
   ctx.closePath();ctx.fill();ctx.stroke();
   const msg=bilingual('포탄 ×2','SHELLS ×2');
   ctx.font='900 12px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#422206';ctx.fillStyle='#ffdf53';
   ctx.strokeText(msg,29,-9-dt*10);ctx.fillText(msg,29,-9-dt*10);ctx.restore();
 }
 const rem=r.end-battleAge,px=w/displayWidth;
 ctx.translate(left+w/2,top+h*hudFraction);ctx.scale(px,px);
 ctx.beginPath();ctx.moveTo(-47,0);ctx.lineTo(47,0);ctx.lineTo(54,11);ctx.lineTo(47,22);ctx.lineTo(-47,22);ctx.lineTo(-54,11);ctx.closePath();
 ctx.fillStyle='#102038ee';ctx.fill();ctx.strokeStyle='#ffcd47';ctx.lineWidth=1.4;ctx.stroke();
 ctx.font='bold 12px system-ui';ctx.fillStyle=rem<4?'#ffad64':'#ffe278';
 ctx.fillText(bilingual('웜홀 ','Rift ')+Math.ceil(rem)+bilingual('초','s')+'  ×2',0,14);
 ctx.fillRect(-43,17,86*rem/(r.end-r.start),2);ctx.restore();
}
function stormFrame(seconds){
 if(phase==='end'||loadingMap)return;
 const before=battleAge;
 battleAge+=seconds;if(match.rift)updateRift(match.rift);updateSeedLifts(before);
 if(Math.floor(before)!==Math.floor(battleAge)){refreshMatchTime();refreshJump()}
 const charges=battleAge>=nextDoubleAt?1+Math.floor((battleAge-nextDoubleAt)/doubleSeconds):0;
 const jumpDue=Math.floor(battleAge/JUMP_SECONDS)>Math.floor(before/JUMP_SECONDS);
 if(charges||jumpDue){
   nextDoubleAt+=charges*doubleSeconds;
   for(const f of match.fighters)if(f.hp>0){
     f.doubleCharges+=charges;
     if(jumpDue)f.jumpReady=true;
   }
   sync();
 }
 updateSupplies(seconds);
 if(phase==='end')return;
 bolts=bolts.filter(b=>(b.life-=seconds)>0);
 updateHazardForecasts(before);
 const stormAt=nextStormAt;
 const stormDue=battleAge>=nextStormAt,supplyDue=battleAge>=nextSupplyAt;
 if(stormDue)nextStormAt+=stormSeconds*(1+Math.floor((battleAge-nextStormAt)/stormSeconds));
 if(supplyDue)nextSupplyAt+=supplySeconds*(1+Math.floor((battleAge-nextSupplyAt)/supplySeconds));
 if(lightningEnabled&&stormDue&&stormCount)strikeStorm(takeHazardPlan('storm',stormAt,stormCount,planLightning));
 if(phase==='end')return;
 if(lightningEnabled&&supplyDue)planAirlift();
 updateTyphoon();
 if(phase!=='end'&&Math.floor(before/TYPHOON_INTERVAL)<Math.floor(battleAge/TYPHOON_INTERVAL)){
   const start=battleAge-battleAge%TYPHOON_INTERVAL;
   startTyphoon(start,takeHazardPlan('typhoon',start,5,planDebris));
   updateTyphoon();
 }
 if(phase!=='end')updateTornadoes(before);
}
function strikeStorm(points){
 let hitGround=false;
 for(const {x} of points){
   const y=support(x);
   const bolt={x,y:Math.min(y,WORLD_HEIGHT),life:1,zig:Array.from({length:9},()=>rand(-13,13))};
   bolts.push(bolt);
   if(y<WORLD_HEIGHT){cutSoil(x,y,23,14);hitGround=true}
   for(const f of match.fighters){
     if(f.hp<=0||Math.abs(x-f.x)>25||f.bodyY-15>bolt.y+8||f.bodyY+24<bolt.y)continue;
     if(barrierBlocked(f))continue;
     f.hp=Math.max(0,f.hp-15);marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.bodyY-26,text:uiText('낙뢰 −15'),t:1.5});
   }
 }
 if(hitGround){refreshMask();redrawScenery();for(const f of match.fighters)if(f.hp>0)settleAfterImpact(f)}
 effects.play('earth',.63,.62,0);
 if(phase==='aim'&&(!actor().hp||battleDecided()))finishTurn();else sync();
}
function planAirlift(){
 if(!supplyCount)return;
 const landing=[];
 for(let x=16;x<worldWidth-16;x++){
   const y=support(x);
   if(y<WORLD_HEIGHT)landing.push({x,y});
 }
 if(!landing.length)return;
 const count=Math.min(supplyCount,landing.length),targets=[];
 for(let i=0;i<count;i++){
   const lo=Math.floor(i*landing.length/count),hi=Math.floor((i+1)*landing.length/count);
   const spot=landing[lo+Math.floor(Math.random()*(hi-lo))];
   const kind=supplyMode==='random'?supplyKinds[Math.floor(Math.random()*supplyKinds.length)]:supplyMode;
   targets.push({...spot,kind});
 }
 airlift={start:battleAge+1,y:Math.min(52,...targets.map(t=>t.y-40)),targets};
}
function pelicanX(){return -35+(battleAge-airlift.start)*(worldWidth+70)/8}
function updateSupplies(seconds){
 if(airlift&&battleAge>=airlift.start){
   const x=pelicanX();
   while(airlift.targets.length&&airlift.targets[0].x<=x+20){
     const target=airlift.targets.shift();
     airlift.lastDrop=battleAge;
     kits.push({kind:target.kind,x:target.x,y:airlift.y+7,landed:false});
   }
   if(x>=worldWidth+35)airlift=null;
 }
 if(!kits.length)return;
 for(let i=kits.length-1;i>=0;i--){
   const k=kits[i];
   if(k.landed&&solid(k.x,k.y+5))continue;
   const floor=support(k.x,Math.floor(k.y+5));
   k.y=Math.min(floor-5,k.y+seconds*66);
   k.landed=floor<WORLD_HEIGHT&&k.y>=floor-5;
   if(k.y>=WORLD_HEIGHT)kits.splice(i,1);
 }
 collectSupplies();
}
function medkitAmount(f){
 return Math.max(0,Math.min(Math.round(match.maxHP*.2),Math.min(match.maxHP,200)-f.hp));
}
function useStoredMedkit(f){
 if(!f.hp||f.toss||!f.bag?.heal)return;
 const hp=medkitAmount(f);
 if(!hp)return;
 f.bag.heal--;f.hp+=hp;
 marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.bodyY-26,text:'+'+hp,t:1.5});
 sync();
}
// Called by the authoritative game both on each drive step and during
// supply descent. Remove before applying an effect, including a fatal mine.
function collectSupplies(mover=null){
 let changed=false,triggered=false,stop=false;
 for(let i=0;i<kits.length;){
   const k=kits[i];
   const f=mover?(touchesSupply(mover,k)?mover:null):match.fighters.find(t=>touchesSupply(t,k));
   if(!f){i++;continue}
   kits.splice(i,1);changed=true;
   if(isSeed(k)){
     takeSeed(f,k.kind);stop=true;
     continue;
   }
   let text=uiText('더블샷 +1');
   if(specialKinds.includes(k.kind)||(k.kind==='heal'&&!medkitAmount(f))){
     f.bag??={};f.bag[k.kind]=(f.bag[k.kind]||0)+1;text=shortItemNames[k.kind]+' +1';
   }else if(k.kind==='mine'){
     stop=triggered=true;
     text=f.barrier?uiText('지뢰 방어'):uiText('지뢰 −')+MINE_DAMAGE;
     if(!f.barrier)f.hp=Math.max(0,f.hp-MINE_DAMAGE);
     carveCrater(k.x,k.y+5,18,11);
     for(const tank of match.fighters)if(tank.hp&&Math.abs(tank.x-k.x)<=32)settleAfterImpact(tank);
     blasts.push({x:k.x,y:k.y,t:.42,color:'#ff784c'});
     shake=Math.max(shake,3);effects.play('earth',.7,.95,soundPan(k.x));
   }else if(k.kind==='barrier'){f.barrierCharges=(f.barrierCharges||0)+1;text=uiText('보호막 +1')}
   else if(k.kind==='double')f.doubleCharges++;
   else{
     const heal=medkitAmount(f);
     f.hp+=heal;text='+'+heal;
   }
   marks.push({seat:match.fighters.indexOf(f),x:f.x,y:f.bodyY-26,text,t:1.5});
 }
 if(triggered&&phase==='aim'&&(!actor().hp||battleDecided()))finishTurn();
 else if(changed)sync();
 return stop;
}
function drawSupplies(){
 for(const k of kits){
   ctx.save();ctx.translate(k.x,k.y);
   if(!k.landed){
     ctx.drawImage(art.parcel,-12,-22,24,28);
     ctx.restore();continue;
   }
   if(art[k.kind]&&k.kind!=='mine'){drawPrizeIcon(ctx,k.kind,0,-6,23);ctx.restore();continue}
   if(k.kind==='baobab'||k.kind==='dandelion'){drawSeedPickup(k.kind);ctx.restore();continue}
   if(k.kind==='mine'){
     drawHazardBadge('mine');
     const pulse=.5+.5*Math.sin(battleAge*7);
     ctx.globalAlpha=.35+.6*pulse;ctx.fillStyle='#fff5a6';
     ctx.beginPath();ctx.arc(0,-6.7,1.25+pulse*.6,0,Math.PI*2);ctx.fill();
     ctx.restore();continue;
   }
   ctx.drawImage(art[k.kind==='double'?'double':'heal'],-10,-14,20,20);
   ctx.restore();
 }
 if(!airlift||battleAge<airlift.start)return;
 const releasing=battleAge-(airlift.lastDrop??-Infinity)<.32;
 const bird=releasing?art.pelicanDrop:art.pelicanCarry;
 const bob=Math.sin((battleAge-airlift.start)*6)*1.4;
 ctx.drawImage(bird,pelicanX()-35,airlift.y-29+bob,70,50);
}
function drawStorm(top){
 for(const b of bolts){
   ctx.save();ctx.globalAlpha=Math.min(1,b.life*2);ctx.beginPath();ctx.moveTo(b.x,top);
   for(let i=0;i<b.zig.length;i++)ctx.lineTo(b.x+b.zig[i],top+(b.y-top)*(i+1)/10);
   ctx.lineTo(b.x,b.y);ctx.lineJoin='round';ctx.strokeStyle='#83baff';ctx.lineWidth=4;ctx.stroke();
   ctx.strokeStyle='#fffce2';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
 }
}
function tick(dt){if(loadingMap)return;clock+=dt;elapsed+=dt;
 shake=Math.max(0,shake-dt*9);
 if(phase==='penalty'&&supportUnits[currentSupport()].sea&&elapsed>=1.05&&elapsed-dt<1.05)effects.play('air',.64,1.18,soundPan(actor().x));
 if(phase==='penalty'&&!penaltyHit&&elapsed>=2.1){
   penaltyHit=true;const f=actor(),{name,attack,sea}=supportUnits[currentSupport()];
   const {x,y}=penaltyImpact,rx=sea?51:34;
   carveCrater(x,y,rx,sea?27:40);
   const defended=barrierBlocked(f);
   if(!defended)f.hp=Math.max(0,f.hp-PENALTY_HP);
   for(const tank of match.fighters){
     if(tank.hp&&Math.abs(tank.x-x)<=rx+12)settleAfterImpact(tank);
   }
   shake=sea?4:7;
   $('feedback').textContent=name+uiText('의 ')+attack+' · '+tag(match.side)+(defended?uiText(' 보호막 방어'):uiText(' 체력 −')+PENALTY_HP);
   effects.play('earth',.9,sea?.82:.65,soundPan(f.x));
   if(!sea)effects.play('air',.45,1.35,soundPan(f.x));
   sync();
 }
 if(phase==='penalty'&&elapsed>=(supportUnits[currentSupport()].sea?3.7:4.4)){
   $('feedback').textContent='';
   if(!actor().hp||battleDecided()){finishTurn();return}
   phase='aim';bonusAim=true;beginAimTimer();sync();
 }
 if(phase==='flight'){
 if(followupVolley&&(followupVolley.wait-=dt)<=0){
   shots.push(...followupVolley.shots);followupVolley=null;effects.playShell(factionOf(actor().id)?'fire':'air',.76,1.04,soundPan(actor().x));
 }
 const copies=[];
 shots=shots.filter(s=>{
   sampleFlight(s);
   s.trail.push([s.x,s.y]);if(s.trail.length>13)s.trail.shift();
   const oldX=s.x,oldY=s.y;advance(s,dt);
   crossRift(s,oldX,oldY,copies);
   const escaped=outside(s),hit=escaped?'':contact(s);
   if(!escaped&&!hit)return true;
   if(s.jump){
     const landed=!escaped&&landJumpShot(s);
     const tank=match.fighters[s.owner];
     marks.push({seat:match.fighters.indexOf(tank),x:tank.x,y:tank.bodyY-28,text:landed?uiText('점프 착지'):uiText('점프 실패'),t:1.5});
     if(!manualCamera&&pinnedSeat===null){camX=tank.x;camY=clamp(tank.bodyY-viewport().h*.6,-60,WORLD_HEIGHT-viewport().h)}
     sync();return false;
   }
   if(escaped)return false;
   if(s.bounce&&hit==='soil'){rebound(s);return true}
   explode(s,false,hit);return false;
 });
 shots.push(...copies);
 if(!followupVolley&&shots.length===0&&!blasts.length){if(elapsed>(match.impact?1.45:.55))finishTurn()}else elapsed=0;
 }
 const echoes=[];blasts=blasts.filter(b=>{b.t-=dt;if(b.t<=0&&b.echo)echoes.push(b.echo);return b.t>0});for(const s of echoes)explode(s,true);
 sparks=sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=68*dt;p.t-=dt;return p.t>0});marks=marks.filter(m=>{m.y-=dt*5;m.t-=dt;return m.t>0})
 if(!manualCamera&&!(link.live&&link.internet&&phase==='aim'))updateCamera(Math.min(1,dt*6));
}
const hazardStyles={
 storm:{color:'#ffe489',symbol:'ϟ',radius:25},
 typhoon:{color:'#ffb18f',symbol:'◆',radius:24},
 tornado:{color:'#9beafa',symbol:'↻',radius:28}
};
function drawEasyAids(left,width){
 ctx.save();
 ctx.lineWidth=1.5;ctx.font='bold 11px system-ui';ctx.textAlign='center';
 for(const [kind,plan] of hazardPlans){
   const {color,symbol,radius}=hazardStyles[kind];
   for(const {x} of plan.points){
     if(x+radius<left||x-radius>left+width)continue;
     const y=Math.min(WORLD_HEIGHT-4,support(x));
     ctx.fillStyle=color;ctx.globalAlpha=.18;
     ctx.beginPath();ctx.ellipse(x,y,radius,5,0,0,Math.PI*2);ctx.fill();
     ctx.globalAlpha=.85;ctx.strokeStyle=color;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
     ctx.lineWidth=3;ctx.strokeStyle='#153342';ctx.strokeText(symbol,x,y-6);
     ctx.fillText(symbol,x,y-6);ctx.lineWidth=1.5;
   }
 }
 const last=match.fighters[0].lastLanding;
 if(last&&phase==='aim'&&!isCPU()){
   ctx.globalAlpha=1;ctx.lineWidth=2;ctx.strokeStyle='#173747';ctx.fillStyle='#b7ff9a';
   ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(last.x,last.y-18);ctx.stroke();
   ctx.beginPath();ctx.moveTo(last.x,last.y-18);ctx.lineTo(last.x+12,last.y-15);
   ctx.lineTo(last.x,last.y-11);ctx.closePath();ctx.fill();ctx.stroke();
   const label=last.angle+'° · '+last.power+'%';
   ctx.lineWidth=3;ctx.strokeText(label,last.x,last.y-22);ctx.fillText(label,last.x,last.y-22);
 }
 ctx.restore();
}
// Cache only an unobstructed static board's trajectory samples. Moving
// hazards and growing surfaces still get a fresh collision test each frame.
let guideCache=null;
function aimDots(){
 const tank=actor(),shot=spawnShot(tank.angle,tank.power);
 const key=tornadoWave||bridges.length||baobabs.length?null:
   [terrainRevision,match.wind,match.weather,shot.id,shot.slot,shot.x,shot.y,shot.vx,shot.vy].join('/');
 if(key&&guideCache?.key===key)return guideCache.dots;
 const dots=[];
 guideCache={key,dots};
 for(let i=0;i<15;i++){
   for(let sub=0;sub<7;sub++){
     advance(shot,.059/7);
     if(solid(shot.x,shot.y)||baobabs.some(tree=>baobabDistance(tree,shot.x,shot.y,0)===0))return dots;
   }
   dots.push([shot.x,shot.y]);
 }
 return dots;
}
function drawAimGuide(){
 const dots=aimDots();
 ctx.save();
 ctx.lineWidth=1.25;ctx.strokeStyle='#102743';
 for(let i=0;i<dots.length;i++){
   ctx.globalAlpha=Math.max(.38,1-i*.018);
   ctx.fillStyle=i%4===0?'#ffcb32':'#fffef3';
   ctx.beginPath();ctx.arc(dots[i][0],dots[i][1],i%4===0?2.85:1.95,0,Math.PI*2);
   ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
// Flag colours belong to the player's team, independent of the pilot,
// the side of the map and which tank currently has the turn.
const aiFlags={
 ally:{top:'#0966d6',bottom:'#052e80',rim:'#74eaff',label:'#87e3ff',pin:'#49cbff',tip:-4},
 enemy:{top:'#cd2034',bottom:'#870b24',rim:'#ffad94',label:'#ffaaa2',pin:'#ff535b',tip:4}
};
function aiFlagFor(seat){
 if(mode==='squads')return enemyOf(mySeat(),seat)?aiFlags.enemy:aiFlags.ally;
 return aiMode()?(enemyOf(0,seat)?aiFlags.enemy:aiFlags.ally):null;
}
function drawPlayerStar(x,y){
 ctx.beginPath();
 for(let i=0;i<10;i++){
   const angle=(i-2.5)*Math.PI/5,r=i%2?2.5:5.4;
   const px=x+r*Math.cos(angle),py=y+r*Math.sin(angle);
   if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
 }
 ctx.closePath();ctx.strokeStyle='#402708';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#ffda47';ctx.fill();
 ctx.lineWidth=.55;ctx.strokeStyle='#fff6b8';ctx.stroke();
}
// The mount follows the chassis. The taut cloth stays level so slope and name
// read in the same direction even when a fighter turns or stands on a steep hill.
function drawPennant(f, seat, facing, viewLeft, viewRight){
 const scale=bodyScale(f), rear=-8*facing*scale, cos=Math.cos(f.tilt), sin=Math.sin(f.tilt);
 const mountX=f.x+rear*cos+6*sin*scale, mountY=f.bodyY+rear*sin-6*cos*scale;
 const lean=facing*Math.tan(Math.PI/12);
 // Lift inward flags above the turret when the camera edge reverses the cloth.
 const nearEdge=facing>0?mountX-viewLeft<90:viewRight-mountX<90;
 const length=f.boss?87:nearEdge?54:40;
 const top=mountY-length, mastX=mountX-length*lean;
 const compact=seat!==match.side&&seat!==panelSeat('p');
 const title=tag(seat)+' '+fighterName(seat);
 const slope=tankSlope(f);
 const titleFont='bold '+(compact?8.5:9.5)+'px system-ui, sans-serif';
 const slopeFont='bold '+(compact?10:11)+'px system-ui, sans-serif';
 ctx.save();
 ctx.font=titleFont;
 const titleWidth=Math.min(87,ctx.measureText(title).width);
 ctx.font=slopeFont;
 const width=Math.ceil(Math.max(titleWidth,ctx.measureText(slope).width))+10;
 const height=compact?22:24;
 const footX=mastX+height*lean;
 let fly=-facing;
 if((fly<0?mastX-viewLeft:viewRight-mastX)<width && (fly<0?viewRight-mastX:mastX-viewLeft)>=width)fly=facing;
 const flag=aiFlagFor(seat);
 const tip=mastX+fly*width, mid=(mastX+footX)/2+fly*(width/2+(flag?flag.tip*.35:-1));
 flagHits.set(seat,{x:mid,y:top+height/2,w:width/2+4,h:height/2+4});
 ctx.beginPath();ctx.moveTo(mountX,mountY);ctx.lineTo(mastX,top-1);
 ctx.lineWidth=3;ctx.strokeStyle='#513c21';ctx.stroke();
 ctx.lineWidth=1.4;ctx.strokeStyle='#ecc67c';ctx.stroke();
 ctx.beginPath();ctx.moveTo(mastX,top);ctx.lineTo(tip,top);
 ctx.lineTo(tip+height*lean/2+(flag?.tip??-3)*fly,top+height/2);
 ctx.lineTo(footX+fly*width,top+height);ctx.lineTo(footX,top+height);ctx.closePath();
 const player=flag&&seat===(mode==='squads'?mySeat():0);
 const tier=player?masteryLevel(f.id):1;
 const stripe=typeof earth!=='undefined'&&seat===mySeat()&&mode!=='local'&&earth.color(1);
 if(flag){
   const cloth=ctx.createLinearGradient(0,top,0,top+height);
   cloth.addColorStop(0,flag.top);cloth.addColorStop(.92,flag.bottom);
   ctx.fillStyle=cloth;ctx.fill();
   // A dark keyline on bright skies, a bright edge on night maps.
   ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#081629';ctx.stroke();
   ctx.strokeStyle=player?masteryColors[tier-1]:flag.rim;
   ctx.lineWidth=player&&tier>1?1.6:1.2;ctx.stroke();
 }else{
   ctx.fillStyle=seat===panelSeat('p')?'#103e35':'#493237';ctx.fill();
   ctx.lineWidth=1;ctx.strokeStyle=masteryColors[0];ctx.stroke();
 }
 if(stripe){ctx.strokeStyle=stripe;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(mastX,top+1);ctx.lineTo(tip,top+1);ctx.stroke()}
 if(player)drawPlayerStar(mastX,top-1);
 else{
   ctx.fillStyle='#ffd57a';ctx.beginPath();ctx.arc(mastX,top-1,1.8,0,Math.PI*2);ctx.fill();
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=titleFont;ctx.fillStyle=flag?'#ffffff':'#fff5d9';
 ctx.lineWidth=1.4;ctx.strokeStyle='#0a1b37';ctx.lineJoin='round';
 ctx.strokeText(title,mid-height*lean*.22,top+height*.28,width-9);
 ctx.fillText(title,mid-height*lean*.22,top+height*.28,width-9);
 ctx.font=slopeFont;ctx.fillStyle=flag?'#ffed99':'#ffda56';ctx.fillText(slope,mid+height*lean*.23,top+height*.73,width-9);
 ctx.restore();
}
// The viewer keeps their seat across turns in AI and network games.
// Only pass-and-play switches the viewer with the active player.
function visibleFighter(f,seat){
 return f.hp>0&&(!f.cloaked||seat===panelSeat('p'));
}
// Render the rim only once per pilot. Keep the original sprite bounds and hitbox.
const portraitCache=new WeakMap();
function rimmedPilot(img,x,y,w,h){
 let tile=portraitCache.get(img);
 if(!tile){
   tile=document.createElement('canvas');tile.width=w*4+24;tile.height=h*4+24;
   const pen=tile.getContext('2d');pen.scale(4,4);
   for(let n=0;n<12;n++){
     const a=n*Math.PI/6;pen.drawImage(img,3+Math.cos(a)*1.15,3+Math.sin(a)*1.15,w,h);
   }
   pen.globalCompositeOperation='source-in';pen.fillStyle='#fffbdb';pen.fillRect(0,0,w+6,h+6);
   pen.globalCompositeOperation='source-over';pen.drawImage(img,3,3,w,h);
   portraitCache.set(img,tile);
 }
 ctx.drawImage(tile,x-3,y-3,w+6,h+6);
}
function fighter(f,i,viewLeft,viewRight){
 if(!visibleFighter(f,i))return;
 // Include the pennant, dandelion and weapon in the culling margin.
 if(link.internet?.group&&(f.x<viewLeft-140||f.x>viewRight+140))return;
 const dir=direction(f);
 ctx.save();
 const opacity=ctx.globalAlpha;
 if(f.cloaked)ctx.globalAlpha=opacity*.45;
 if(f.puff)drawPuff(f);
 if(f.cloaked)ctx.globalAlpha=opacity*.72;
 drawPennant(f,i,dir,viewLeft,viewRight);
 if(f.cloaked)ctx.globalAlpha=opacity*.45;
 ctx.translate(f.x,f.bodyY);ctx.rotate(f.tilt);ctx.scale(dir*bodyScale(f),bodyScale(f));
 if(f.barrier){
   ctx.beginPath();ctx.ellipse(0,-14,27,24,0,0,2*Math.PI);
   ctx.fillStyle='#5edcf42e';ctx.fill();ctx.strokeStyle='#9cfaff';ctx.lineWidth=2;ctx.stroke();
 }
 ctx.fillStyle='#374a4088';ctx.beginPath();ctx.ellipse(0,0,15,2,0,0,Math.PI*2);ctx.fill();
 if(f.boss){
   // Source faces left. Mirror with the active aim direction.
   ctx.scale(-1,1);rimmedPilot(f.chapter==null?art.stormKing:earth.monster(f.chapter),-25,-39,50,40);
   ctx.restore();return;
 }
 const custom=typeof earth!=='undefined'&&i===mySeat()&&mode!=='local';
 if(custom)earth.gear(ctx,f.id,false);
 ctx.drawImage(custom?earth.paint(art.unit[f.id],f.id):art.unit[f.id],-19,-31,42,TANK_HEIGHT);

 const rad=f.angle*Math.PI/180;
 ctx.save();ctx.translate(pilotMountX,-10);ctx.rotate(-rad);
 if(factionOf(f.id)===0){
   const cell=art.ammo.width/2;
   ctx.drawImage(art.ammo,f.slot*cell,f.id*cell,cell,cell,-5,-12,27,24);
   ctx.restore();
 }else{
   const barrel=ctx.createLinearGradient(0,-3,0,3);
   barrel.addColorStop(0,'#e1e6cf');barrel.addColorStop(.25,'#95aeb0');barrel.addColorStop(.55,'#516978');barrel.addColorStop(1,'#283749');
   ctx.fillStyle='#26323a';ctx.fillRect(0,-3,18,6);
   ctx.fillStyle=barrel;ctx.fillRect(0,-2.4,17,4.8);
   ctx.fillStyle='#354852';ctx.fillRect(13,-3.6,6,7.2);
   ctx.fillStyle=units[f.id][3];ctx.fillRect(14,-2.8,1.3,5.6);
   ctx.fillStyle='#141e28';ctx.fillRect(17.4,-2.2,1.6,4.4);ctx.restore();
   ctx.beginPath();ctx.arc(pilotMountX,-10,3,0,Math.PI*2);ctx.fillStyle='#364655';ctx.fill();
   ctx.beginPath();ctx.arc(pilotMountX,-10,1.55,0,Math.PI*2);ctx.fillStyle=units[f.id][3];ctx.fill();
 }
 if(custom)earth.gear(ctx,f.id,true);
 ctx.restore();
}
// Bounds include tank labels. The top portion of the canvas belongs to the HUD.
function updateCamera(blend){
 const now=performance.now();
 updatePin(now);
 if(manualCamera)return;
 const a=actor(),b=other(),pinned=match.fighters[pinnedSeat];
 const holding=!!pinned||now<returnUntil;
 if(!holding&&phase==='aim'&&a.cloaked&&(!mine()||isCPU()))return;
 const focus=pinned||a;
 if(!holding)pinnedSeat=null;
 let left=focus.x-24,right=focus.x+24;
 let high=focus.bodyY-(focus.puff?puffHeight(focus)+4:50),low=focus.bodyY+8;
 const bottom=.91,usableHeight=bottom-hudFraction;
 let lookAhead=0;
 if(!holding&&phase==='aim'){
   lookAhead=direction(a)*viewSize.w*.12;
   if(b.hp&&!b.cloaked&&b!==a){
     const nearLeft=Math.min(left,b.x-24),nearRight=Math.max(right,b.x+24);
     const nearHigh=Math.min(high,b.bodyY-(b.puff?puffHeight(b)+4:50)),nearLow=Math.max(low,b.bodyY+8);
     if(nearRight-nearLeft<=.90*viewSize.w*pairedScale&&nearLow-nearHigh<=usableHeight*viewSize.h*pairedScale){
       left=nearLeft;right=nearRight;high=nearHigh;low=nearLow;lookAhead=0;
     }
   }
 }else if(!holding&&phase==='flight'){
   const point=shots[Math.floor(shots.length/2)]||match.impact||blasts.find(blast=>!blast.echo);
   if(!point)return; // Hold the impact view until the next volley or turn.
   left=point.x-14;right=point.x+14;high=point.y-14;low=point.y+14;
   if(point===match.impact)high=point.y-(point.rank>=4?94:45);
   lookAhead=clamp((point.vx||0)*.14,-viewSize.w*.12,viewSize.w*.12);
 }
 const scale=Math.max(closeScale,(right-left)/(.90*viewSize.w),(low-high)/(usableHeight*viewSize.h));
 cameraScale=scale>=cameraScale?scale:cameraScale+(scale-cameraScale)*blend;
 const {w,h}=viewport(),middle=(left+right)/2+lookAhead;
 const desiredY=Math.min((high+low-h*(bottom+hudFraction))/2,WORLD_HEIGHT-h);
 camX=clamp(camX+(middle-camX)*blend,right-w/2,left+w/2);
 camY=clamp(camY+(desiredY-camY)*blend,low-bottom*h,high-hudFraction*h);
}
function drawPenalty(offset,vertical,w,h){
 const {x:hitX,y:hitY}=penaltyImpact;
 const key=currentSupport(),sprite=art[key],machine=key==='satellite'||key==='ship';
 ctx.save();ctx.translate(hitX,hitY);
 if(supportUnits[key].sea){
   const scale=Math.min(1.05,w/370,h/195),leftEdge=offset-hitX,rightEdge=leftEdge+w;
   const fromLeft=-leftEdge>=rightEdge,dir=fromLeft?1:-1;
   const travel=clamp(elapsed/1.05,0,1),width=97*scale,height=width*sprite.height/sprite.width;
   const edge=fromLeft?leftEdge:rightEdge;
   const tail=edge+dir*(w*.04-(1-travel)*width);
   const waterY=vertical+h*.62-hitY,bob=Math.sin(elapsed*4)*1.7*scale;
   const whaleTop=waterY-height*.88+bob;
   ctx.save();ctx.translate(tail,0);ctx.scale(dir,1);
   ctx.fillStyle='#69c4cdbb';ctx.beginPath();ctx.ellipse(width*.5,waterY+1,width*.54,3*scale,0,0,2*Math.PI);ctx.fill();
   ctx.drawImage(sprite,0,whaleTop,width,height);
   for(let i=0;i<6;i++){
     const age=(elapsed*.82+i/6)%1,x=width*(.31-age*.51);
     ctx.globalAlpha=(1-age)*.8;ctx.strokeStyle='#d5f9ee';ctx.lineWidth=1.5*scale;
     ctx.beginPath();ctx.moveTo(x-4,waterY+2);ctx.quadraticCurveTo(x,waterY-1,x+5,waterY+2);ctx.stroke();
   }
   ctx.restore();
   const spoutX=tail+dir*width*(machine?.79:.74),spoutY=whaleTop+height*(machine?.30:.055);
   if(!machine&&elapsed>=1.05&&elapsed<2.1){
     const u=(elapsed-1.05)/1.05,mouthX=tail+dir*width*.94,mouthY=whaleTop+height*.25;
     for(let i=0;i<4;i++){
       const t=u-i*.085;if(t<0)continue;
       const x=mouthX*(1-t),y=mouthY*(1-t)-h*.33*t*(1-t);
       ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-mouthY,-mouthX));
       ctx.strokeStyle=i%2?'#edffff':'#75e4fa';ctx.lineWidth=2*scale;
       ctx.beginPath();ctx.ellipse(0,0,(4+6*t)*scale,(7+11*t)*scale,0,0,2*Math.PI);ctx.stroke();ctx.restore();
     }
   }else if(elapsed>=1.05&&elapsed<2.1){
     const u=(elapsed-1.05)/1.05;
     // The stream starts vertically at the blowhole, then curves toward the tank.
     const point=t=>[spoutX*(1-t*t),spoutY*(1-t*t)-h*.92*t*(1-t)];
     const tailTime=Math.max(0,u-.34);
     ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
     ctx.moveTo(...point(tailTime));
     for(let i=1;i<=12;i++)ctx.lineTo(...point(tailTime+(u-tailTime)*i/12));
     for(const [color,thickness] of [['#246783',5.8],['#74e5ec',4],['#ecfffa',1.6]]){
       ctx.strokeStyle=color;ctx.lineWidth=thickness*scale;ctx.stroke();
     }
     for(let i=0;i<4;i++){
       const [x,y]=point(Math.max(0,u-i*.052));
       ctx.fillStyle=i%2?'#f0fffa':'#9ee9f1';ctx.beginPath();
       ctx.arc(x+i*dir,y+Math.sin(i*1.9)*3*scale,(2.7-i*.36)*scale,0,2*Math.PI);ctx.fill();
     }
   }else if(elapsed>=2.1){
     const u=clamp((elapsed-2.1)/1.6,0,1);ctx.globalAlpha=1-u;
     ctx.strokeStyle='#b8f8ff';ctx.lineWidth=2.5;
     ctx.beginPath();ctx.ellipse(0,0,4+u*36,2+u*12,0,0,2*Math.PI);ctx.stroke();
     ctx.fillStyle='#98ecf5';
     for(let i=1;i<=7;i++){
       const angle=i*Math.PI/8;
       ctx.beginPath();ctx.arc(Math.cos(angle)*37*u,-Math.sin(angle)*43*u+24*u*u,2.4-u,0,2*Math.PI);ctx.fill();
     }
   }
 }else{
   const t=clamp(elapsed/4.4,0,1),scale=Math.min(1.25,w/370,h/195);
   const width=98*scale,height=width*sprite.height/sprite.width*(machine?1:1+.055*Math.sin(elapsed*5));
   const center=offset+w*(.24+.52*t)-hitX,skyY=vertical+h*.13-hitY+Math.sin(elapsed*3)*2*scale;
   const left=center-width/2,emitterX=left+width*.46,emitterY=skyY+height*.86;
   ctx.drawImage(sprite,left,skyY,width,height);
   if(!machine){
     const tailX=left+width*.05,tailY=skyY+height*.93;
     const t=clamp((elapsed-1.15)/.95,0,1);
     if(elapsed<2.1){
       const x=tailX*(1-t),y=tailY*(1-t)-h*.4*t*(1-t);
       ctx.translate(x,y);ctx.rotate(Math.atan2(-tailY-h*.4*(1-2*t),-tailX));
       ctx.drawImage(art.leaf,-11,-9,22,18);
       for(let j=0;j<3;j++){
         ctx.strokeStyle=['#baffec','#66ecca','#e4ffac'][j];ctx.lineWidth=1.3;
         ctx.beginPath();ctx.moveTo(-6,j*3-3);ctx.quadraticCurveTo(-17,Math.sin(elapsed*9+j)*9,-25-j*3,0);ctx.stroke();
       }
     }else{
       const fade=clamp((elapsed-2.1)/.85,0,1);ctx.globalAlpha=1-fade;
       for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.fillStyle=i%2?'#a7fbe3':'#ffeaae';ctx.beginPath();ctx.arc(Math.cos(a)*fade*29,Math.sin(a)*fade*16,2,0,2*Math.PI);ctx.fill()}
     }
     ctx.restore();return;
   }
   const charge=clamp(elapsed/2.1,0,1),burst=clamp((elapsed-2.1)/1.45,0,1);
   if(elapsed<3.55){
     const strength=elapsed<2.1?charge:1-burst;
     const radius=5+strength*18;
     const glow=ctx.createRadialGradient(emitterX,emitterY,0,emitterX,emitterY,radius);
     glow.addColorStop(0,'#bbfffed9');glow.addColorStop(.28,'#a2f2d480');glow.addColorStop(1,'#80ded900');
     ctx.fillStyle=glow;ctx.fillRect(emitterX-radius,emitterY-radius,2*radius,2*radius);
   }
   ctx.strokeStyle='#ffbd70';ctx.lineWidth=1;
   ctx.beginPath();ctx.ellipse(0,0,9+12*(1-charge),3+4*(1-charge),0,0,2*Math.PI);ctx.stroke();
   if(elapsed<2.1){
     ctx.fillStyle='#fff2ba';ctx.beginPath();ctx.arc(emitterX,emitterY,2+charge*5,0,Math.PI*2);ctx.fill();
     ctx.globalAlpha=.28+.45*charge;
     ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(emitterX,emitterY);ctx.lineTo(0,0);ctx.stroke();ctx.setLineDash([]);
   }else if(elapsed<3.55){
     const pulse=Math.sin(Math.PI*burst);
     ctx.lineCap='round';ctx.beginPath();ctx.moveTo(emitterX,emitterY);ctx.lineTo(0,0);
     for(const [color,base] of [['#00eaff66',20],['#45ecff',10],['#efffff',4]]){
       ctx.strokeStyle=color;ctx.lineWidth=base*(.55+.45*pulse);ctx.stroke();
     }
     ctx.strokeStyle='#ffe2a3';ctx.lineWidth=3;ctx.globalAlpha=1-burst;
     ctx.beginPath();ctx.ellipse(0,0,8+burst*48,4+burst*17,0,0,Math.PI*2);ctx.stroke();
   }

 }
 ctx.restore();
}
function radar(offset,w){
 const wire=link.internet;
 if(wire){
   // Throttle only the supplementary map, never the game or a cloak change.
   const now=performance.now(),state=match.fighters.reduce((bits,f,i)=>f.cloaked?bits|(1<<i):bits,0);
   if(now-wire.radarAt<40&&state===wire.radarState&&wire.radarTerrain===terrainRevision)return;
   wire.radarAt=now;wire.radarState=state;wire.radarTerrain=terrainRevision;
 }
 const scale=800/worldWidth;mini.fillStyle='#0d2c3e';mini.fillRect(0,0,800,45);mini.drawImage(radarTerrain,0,0);
 if(match.rift&&activeRift()){mini.fillStyle='#ffdc4f';const r=match.rift,mid=(r.top+r.bottom)*22.5/WORLD_HEIGHT;
   mini.beginPath();mini.ellipse(r.x*scale,mid,3,(r.bottom-r.top)*22.5/WORLD_HEIGHT,0,0,Math.PI*2);mini.fill()}
 if(easyAids()){
   let row=0;
   for(const [kind,plan] of hazardPlans){
     mini.fillStyle=hazardStyles[kind].color;
     for(const {x} of plan.points)mini.fillRect(x*scale-2,3+row*4,4,3);
     row++;
   }
 }
 mini.fillStyle='#b7ed9b1b';mini.fillRect(offset*scale,0,w*scale,45);mini.strokeStyle='#d3efb6';mini.lineWidth=2;mini.strokeRect(offset*scale+1,1,w*scale-2,43);
 if(tornadoWave){
   mini.fillStyle='#78e9ff';
   for(const v of tornadoWave.vortices){const x=Math.round(v.x*scale);mini.fillRect(x-4,1,8,2);mini.fillRect(x-2,3,4,3);mini.fillRect(x-1,6,2,4)}
 }
 for(const b of bridges){mini.fillStyle="#e6a1ff";for(let x=b.x;x<=b.end;x+=2)mini.fillRect(x*scale,spanY(b,x)*45/WORLD_HEIGHT,2,2)}
 for(const k of kits){mini.fillStyle=k.kind==='barrier'?'#62f3fc':k.kind==='mine'?'#ff936c':k.kind==='double'?'#d1aaff':k.kind==='baobab'?'#9cdc69':k.kind==='dandelion'?'#b4efff':'#dbffcb';mini.fillRect(k.x*scale-1,k.y/WORLD_HEIGHT*45-2,3,3)}
 for(const [i,f] of match.fighters.entries()){
   if(!visibleFighter(f,i))continue;
   const flag=aiFlagFor(i);
   mini.fillStyle=flag?flag.pin+(f.cloaked?'ad':''):f.cloaked?'#c6ff73ad':i===match.side?'#c6ff73':i===actor().target?'#ffb283':'#dce9ed';
   const x=f.x*scale,y=f.y/WORLD_HEIGHT*45;
   mini.fillRect(x-3,y-6,6,7);
   if(flag&&i===match.side){
     mini.fillStyle='#fff5c5';mini.fillRect(x-3,y-10,6,2);
   }
 }
 const center=Math.round(offset+w/2);
 if(Number($('pan').value)!==center)$('pan').value=center;
}
function drawBackdrop(w,h,offset,vertical){
 // Reserve real artwork above the ground-level view. At high altitude the
 // camera reaches the top of the panorama and the foreground keeps moving.
 const aspect=backdrop.naturalWidth/backdrop.naturalHeight;
 if(tourActive){
 const width=Math.max(w,h*aspect),height=width/aspect;
 const x=(w-width)*clamp(offset/Math.max(1,worldWidth-w),0,1);
 const y=(h-height)*clamp(.47+vertical*.00065,0,1);
 ctx.drawImage(backdrop,x,y,width,height);
 ctx.fillStyle='rgba(18,55,78,.12)';ctx.fillRect(0,0,w,h);return
 }
 const tileWidth=Math.ceil(Math.max(445,h*1.5*aspect));
 const tileHeight=tileWidth/aspect;
 const cropTop=clamp(tileHeight-h-14+vertical*.2,0,tileHeight-h);
 const parallax=offset*.24;
 for(let n=Math.floor(parallax/tileWidth);n*tileWidth-parallax<w;n++){
   const mirrored=n%2!==0;
   ctx.save();
   ctx.translate((n+(mirrored?1:0))*tileWidth-parallax,-cropTop);
   if(mirrored)ctx.scale(-1,1);
   ctx.drawImage(backdrop,0,0,tileWidth,tileHeight);
   ctx.restore();
 }
}
function skyLight(w,h){
 const light=ctx.createLinearGradient(0,0,0,h);
 light.addColorStop(0,'#09265152');light.addColorStop(.44,'#fff5ca0c');light.addColorStop(.67,'#fff6b91c');light.addColorStop(1,'#14346735');
 ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
}
function draw(){
 if(!match)return;
 flagHits.clear();
 const {w,h}=viewport(),offset=w>=worldWidth?(worldWidth-w)/2:clamp(camX-w/2,0,worldWidth-w),vertical=camY,top=-vertical;
 const density=Math.min(window.devicePixelRatio||1,4,Math.sqrt((link.internet?(link.internet.pixelLimit||1200000):4200000)/(displayWidth*displayHeight)));
 const pixelsX=Math.max(1,Math.round(displayWidth*density)),pixelsY=Math.max(1,Math.round(displayHeight*density));
 if(board.width!==pixelsX||board.height!==pixelsY){board.width=pixelsX;board.height=pixelsY}
 ctx.setTransform(pixelsX/w,0,0,pixelsY/h,0,0);ctx.imageSmoothingEnabled=true;
 drawBackdrop(w,h,offset,vertical);skyLight(w,h);
 drawSeasonSky(w,h);
 ctx.translate(-offset,-vertical);drawTyphoonWind(offset,vertical,w,h);if(shake)ctx.translate(Math.round(Math.sin(clock*94)*shake),0);
 ctx.drawImage(foliage,0,0);ctx.drawImage(litTerrain,0,0);drawRepairs();bloomEffects();
 if(match.weather===1){ctx.fillStyle='#60839b44';ctx.fillRect(offset,vertical,w,h);ctx.strokeStyle='#cdedf0';ctx.lineWidth=.7;ctx.beginPath();for(let i=0;i<60;i++){const x=offset+(i*47+clock*25)%w,y=vertical+(i*67+clock*90)%h;ctx.moveTo(x,y);ctx.lineTo(x-2,y+5)}ctx.stroke()}
 const wind=match.wind,streams=match.weather===2?26:9;
 if(Math.abs(wind)>.09){ctx.fillStyle='#edf7dba6';for(let i=0;i<streams;i++){const x=offset+((i*113+clock*wind*11)%w+w)%w,y=vertical+54+i*23%(h-70);ctx.fillRect(x,y,3+Math.abs(wind)*1.4,1)}}
 drawSeasonField(offset,vertical,w,h);
 if(easyAids())drawEasyAids(offset,w);
 if(guide&&phase==='aim'&&!isCPU()&&(!actor().cloaked||mine()))drawAimGuide();
 drawRift();drawBridges();drawBaobabs();drawTyphoonDebris();drawSupplies();drawTornadoes(offset,vertical,w,h);match.fighters.forEach((f,i)=>fighter(f,i,offset,offset+w));drawStorm(vertical);
 if(phase==='penalty')drawPenalty(offset,vertical,w,h);
 for(const s of shots){
   const personal=s.owner===mySeat()&&mode!=='local';
   const tint=s.golden?'#ffbf21':s.jump?'#b9ff90':(personal&&(earth.color(2)||(earth.level(s.id)>=40?'#ffdc50':'')))||units[s.id][3];
   if(personal&&!s.jump&&earth.level(s.id)>=40){
    ctx.save();ctx.fillStyle=tint;for(let j=1;j<s.trail.length;j+=5){const [x,y]=s.trail[j];ctx.fillRect(x-2,y-.5,4,1);ctx.fillRect(x-.5,y-2,1,4)}ctx.restore()
   }
   if(s.y<3-top){ctx.fillStyle=tint;ctx.beginPath();ctx.moveTo(s.x,2-top);ctx.lineTo(s.x-3,7-top);ctx.lineTo(s.x+3,7-top);ctx.fill()}
   ctx.save();ctx.lineCap='round';ctx.strokeStyle=tint;
   for(let j=1;j<s.trail.length;j++){
     const t=j/s.trail.length;ctx.globalAlpha=.12+.52*t;ctx.lineWidth=.45+2*t;
     ctx.beginPath();ctx.moveTo(...s.trail[j-1]);ctx.lineTo(...s.trail[j]);ctx.stroke();
   }
   ctx.globalAlpha=.86;ctx.strokeStyle='#fffce5';ctx.lineWidth=1.05;ctx.beginPath();
   for(let j=Math.max(0,s.trail.length-9);j<s.trail.length;j++)ctx.lineTo(...s.trail[j]);
   ctx.stroke();ctx.globalAlpha=1;ctx.translate(s.x,s.y);
   if(!s.jump){
     const flare=ctx.createRadialGradient(0,0,1,0,0,14);flare.addColorStop(0,'#fffbe0');flare.addColorStop(.38,tint+'aa');flare.addColorStop(1,tint+'00');
     ctx.fillStyle=flare;ctx.fillRect(-14,-14,28,28);
   }
   if(s.jump){ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.stroke()}
   if(s.jump)ctx.drawImage(art.jump,-7,-7,14,14);
   else{
   ctx.rotate(Math.atan2(s.vy,s.vx));const cell=art.ammo.width/2;
   const size=Math.max(factionOf(s.id)?16:20,10*w/displayWidth);
   const spriteRow=match.fighters[s.owner]?.boss&&s.slot===1?12:s.id;
   ctx.drawImage(art.ammo,s.slot*cell,spriteRow*cell,cell,cell,-size/2,-size/2,size,size);
   }
   ctx.restore();
 }
 for(const b of blasts){
   if(b.echo)continue;
   if(b.burst&&b.x===match.impact?.x&&b.y===match.impact.y)continue;
   const age=1-b.t/.42,radius=5+age*24;
   ctx.save();ctx.globalAlpha=1-age;
   const glow=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,radius);
   glow.addColorStop(0,'#fff5c8');glow.addColorStop(.22,'#ffcf6c');glow.addColorStop(.56,b.color+'bb');glow.addColorStop(1,b.color+'00');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(b.x,b.y,radius,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=b.color;ctx.lineWidth=2.5-1.5*age;ctx.beginPath();ctx.arc(b.x,b.y,radius,0,Math.PI*2);ctx.stroke();
   ctx.translate(b.x,b.y);ctx.lineCap='round';ctx.strokeStyle='#fff5c0';ctx.lineWidth=1.6;
   ctx.beginPath();
   for(let j=0;j<11;j++){
     const a=j*2*Math.PI/11+b.x,d=radius*(1.08+.15*(j%3)),len=2+(1-age)*(3+j%4);
     ctx.moveTo(d*Math.cos(a),d*Math.sin(a));ctx.lineTo((d+len)*Math.cos(a),(d+len)*Math.sin(a));
   }
   ctx.stroke();ctx.restore();
 }
 const impact=phase==='flight'?match.impact:null;
 if(impact?.rank>=4)drawHitBurst(impact);
 for(const p of sparks){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,2,2)}
 for(const m of marks){if(match.fighters[m.seat]?.cloaked)continue;ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='#47382e';ctx.strokeText(m.text,m.x,m.y);ctx.fillStyle=m.color||'#fff2b8';ctx.fillText(m.text,m.x,m.y)}
 if(impact?.rank>=4){
   drawHitBubble(impact,offset,vertical,w,h);
 }else if(impact&&!shots.length&&!followupVolley){
   ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='center';
   const bw=ctx.measureText(impact.text).width+14;
   const x=clamp(impact.x,offset+bw/2,offset+w-bw/2),y=impact.y-40;
   if(Math.abs(x-impact.x)<bw/2+1){
     ctx.fillStyle='#102b39ed';ctx.fillRect(x-bw/2,y-13,bw,20);
     ctx.fillStyle=impact.rank?'#ffde81':'#c8e7f0';ctx.fillText(impact.text,x,y+2);
   }
   ctx.restore();
 }
 riftOverlay(offset,vertical,w,h);
 drawHealthTip(offset,vertical,w,h);
 radar(offset,w);
}
function limitNetworkDraw(w,ms){
 const gap=ms-w.paintAt;
 // Use all frames on 60/90 Hz displays. At 120 Hz present every second tick.
 if(gap<9.9)return true;
 w.paintAt=ms;
 if(!w.sample||gap>900)w.sample={start:ms,count:0,slow:0};
 const sample=w.sample;
 sample.count++;
 if(gap>29&&gap<=250)sample.slow++;
 if(ms-sample.start>=1800){
   const rate=1000*sample.count/(ms-sample.start);
   if(rate<43||sample.slow>sample.count*.055){
     const ceiling=Math.min(w.pixelLimit||1200000,displayWidth*displayHeight*(window.devicePixelRatio||1)**2);
     w.pixelLimit=Math.max(480000,Math.round(ceiling*(rate<43 ? .68 : .82)));
   }
   w.sample=null;
 }
 return false;
}
// An expensive repaint on the host must not hold up every other player.
// Both the host's network timer and its render loop can service the same
// monotonic clock. Only time not yet simulated is consumed.
function advancePartyClock(now){
 // The reward screen owns its own animation time between battles.
 if(phase==='end')return;
 if(!match||!link.ready||loadingMap||link.internet?.recovering||document.hidden||$('dlg').open){
   prev=0;return;
 }
 const seconds=prev?clamp((now-prev)/1000,0,.45):0;
 prev=now;
 if(!seconds)return;
 stormFrame(seconds);
 carry+=seconds*1.55;
 while(carry>=1/120&&phase!=='end'){tick(1/120);carry-=1/120}
 if(phase==='end')carry=0;
}
function frame(ms){
 const wire=link.internet;
 if(wire)wire.lastAnimation=performance.now();
 requestAnimationFrame(frame);
 runFrame(ms);
}
// Some visible mobile webviews stop issuing animation callbacks regularly
// even though timers and network input are still live. Bridge those gaps
// without creating a second animation chain or replaying missed frames.
function serviceDisplayGap(w,now){
 if(!w||!link.live||document.hidden||openingBriefing||loadingMap||w.recovering)return;
 if(!w.lastAnimation)w.lastAnimation=now;
 if(now-w.lastAnimation<68||now-(w.paintAt||0)<29)return;
 if($('dlg').open&&!(phase==='end'&&match?.dart))return;
 runFrame(now,true);
}
function runFrame(ms,viaTimer=false){
 checkCameraReturn(ms);
 if(link.live&&link.internet&&limitNetworkDraw(link.internet,ms)){return}
 if(link.internet&&guest()){
   const wire=link.internet;
   wire.paintedPump=performance.now();
   if(wire.inbox||(wire.group||wire.stream)&&!wire.busy&&wire.paintedPump>=Math.max(wire.due,wire.nextSlot)||wire.paintedPump-(wire.idlePump||0)>80){
     wire.idlePump=wire.paintedPump;pumpLink();
     if(link.internet!==wire){return}
   }
 }
 if(link.internet?.recovering||link.live&&!guest()&&(!link.ready||loadingMap)){aimStarted=null;prev=0;return}
 if(match?.dart&&phase==='end'){
   if(!document.hidden&&!loadingMap){
     if(match.dart.entries){
       if(!guest())tickNetworkDarts(match.dart,performance.now());
       presentNetworkDarts(match.dart);
     }else{
       if(!guest())tickDart(match.dart,prev?Math.min(.15,Math.max(0,(ms-prev)/1000)):0);
       presentDart();
     }
     if(!guest()&&nextMapAt!==null&&performance.now()>=nextMapAt)startNextMap();
   }
   prev=ms;return;
 }
 repeatMovement(ms);
 if(guest()){
   if(link.internet)renderRemote(link.internet,ms,viaTimer);
   return;
 }
 if(!document.hidden)offerEliminationChoice();
 if(pausedAt===null&&nextMapAt!==null&&performance.now()>=nextMapAt&&!document.hidden&&!$('dlg').open)startNextMap();
 if(match)updateAimTimer();
 if(link.internet?.group)advancePartyClock(performance.now());
 else {if(match&&prev&&!$('dlg').open&&!document.hidden){stormFrame(Math.max(0,(ms-prev)/1000));carry+=Math.min(.22,(ms-prev)/1000)*1.55;while(carry>=1/120){tick(1/120);carry-=1/120}}prev=ms}
 if(!document.hidden){
   const wire=link.internet;
   if(wire&&link.live&&match&&phase==='aim'&&!$('dlg').open)renderHostDrive(wire,ms);
   else{if(wire)wire.drive=null;draw()}
   const shot=shots[0];if(!$('dlg').open)effects.airflow(shot,shot?soundPan(shot.x):0);
 }
}
document.addEventListener('visibilitychange',()=>{held=0;prev=0;carry=0;aimStarted=null;updateAimTimer();if(document.hidden)effects.stop();else if(effects.context)unlockSound()});
let openingBriefing=true;
$('dlg').addEventListener('cancel',event=>{if(dartView||openingBriefing||match?.afterElimination==='choosing')event.preventDefault()});

const setup={mode,count:people,pilots:[0],map,size:sizeIndex};
function stage(n,title){
 const d=$('dlg');d.classList.add('wizard');d.dataset.step=n;
 $('dlgTitle').textContent=title;
 const nav=d.querySelector('.briefNav'), back=nav.querySelector('a,button:not(.modalAction)');
 back.className='goBack';back.setAttribute('aria-label',bilingual('이전','Back'));back.textContent='‹';
 $('dlgTitle').before(back);
 if(n!==6)nav.querySelector('.modalAction').textContent=bilingual('다음','Next');
 const dots=document.createElement('div');dots.className='steps';dots.setAttribute('aria-label',n+' / 6');dots.textContent=Array.from({length:6},(_,i)=>i+1===n?'●':'○').join(' ');nav.append(dots);d.scrollTop=0;
}
function showIntro(){
 $('close').hidden=true;
 dialog('','<div class="demo"><img src="'+unitArt(0)+'"><svg viewBox="0 0 200 80"><path d="M5 74 Q100 -48 195 74" stroke="#ffda57" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 13" fill="none"/></svg><img src="'+unitArt(10)+'"></div>'+
 [bilingual('바람 방향과 속도 확인','Check wind direction and speed'),bilingual('각도와 위력을 맞춰 발사','Set angle and power, then fire'),bilingual('상대 팀 체력을 모두 0으로!','Defeat every opposing tank!')].map((t,i)=>'<div class="tip">'+['🌬️','🎯','💔'][i]+'　'+t+'</div>').join('')+
 '<details><summary>'+bilingual('내 전적과 계급','Records and ranks')+'</summary>'+progression.guide(playerProfile())+'</details><div class="briefNav"><a href="index.html"></a><button class="modalAction" id="briefNext"></button></div>');
 stage(2,bilingual('게임 방법','How to play'));earth.entry(showIntro);$('briefNext').onclick=showItemGuide;
}
let lastLesson='barrier';
function showItemGuide(){
 const t=bilingual,items=itemLessons();
 $('close').hidden=true;
 dialog('', '<section class="itemBook">'+
   '<div class="itemShelf" role="group" aria-label="'+t('아이템 9종','Nine items')+'">'+
   items.map(i=>'<button type="button" aria-controls="itemInfo" data-kind="'+i.kind+'" style="--aura:'+i.color+'">'+
     '<img src="'+i.src+'" alt=""><b>'+i.name+'</b><span>'+i.effect+'</span></button>').join('')+'</div>'+
   '<div class="itemNotes"><div id="itemInfo" role="status" aria-atomic="true"><h3></h3><p></p></div>'+
   '<div class="mineNote"><canvas width="96" height="96" aria-hidden="true"></canvas><span><b>'+t('지뢰 주의','Watch out!')+'</b> '+
     t('밟으면 체력 −'+MINE_DAMAGE,'Mines deal '+MINE_DAMAGE+' damage.')+'</span></div></div>'+
   '<div class="briefNav"><button id="bookBack" type="button"></button><button class="modalAction" id="bookNext" type="button"></button></div></section>');
 stage(3,t('아이템 사용법','Item guide'));
 const hint=document.createElement('small');
 hint.textContent=t('아이콘을 눌러 효과를 확인하세요','Tap an icon for details');
 $('dlgTitle').append(hint);
 const book=$('dlgBody').querySelector('.itemBook');
 const buttons=Array.from(book.querySelectorAll('.itemShelf button'));
 const info=$('itemInfo');
 const select=i=>{
   lastLesson=i.kind;
   for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.kind===i.kind));
   info.querySelector('h3').textContent=i.name;
   info.querySelector('p').textContent=i.tip;
 };
 buttons.forEach((button,i)=>{button.onclick=()=>select(items[i])});
 select(items.find(i=>i.kind===lastLesson)||items[0]);
 const mine=book.querySelector('canvas');
 mine.getContext('2d').drawImage(hazardIcon('mine'),0,0);
 $('bookBack').onclick=showIntro;
 $('bookNext').textContent=t('다음 · 대전 모드','Next · Battle mode');
 $('bookNext').onclick=playerMenu;
 buttons.find(button=>button.dataset.kind===lastLesson).focus({preventScroll:true});
}
function showPilot(seat=0,selection=setup,onComplete=()=>mapChooser(true)){
 const local=selection.mode==='local',last=!local||seat===selection.count-1;
 const chosen=selection.pilots[seat]??seat;
 const player='P'+(seat+1);

 dialog(uiText('캐릭터 소개 · 선택'),uiText('<div id="factionTabs" class="pickerRow factionTabs" role="group" aria-label="진영 선택"></div><p id="pilotNotice" aria-live="polite"></p><div class="pilotChooser"><div id="pilotRoster" class="pilotRoster" role="group" aria-label="전체 캐릭터"></div><div id="pilotDetails" class="pilotDetails" aria-live="polite"></div></div><div class="briefNav"><span>3 / 4</span><button id="briefBack" type="button">이전</button><button id="briefNext" type="button" class="modalAction">다음 · 맵 선택</button></div>'));
 if(openingBriefing)stage(5,bilingual('캐릭터 선택','Choose a character'));
 const roster=$('pilotRoster'), tabs=$('factionTabs');
 if(local){
   $('dlgTitle').textContent=player+' · '+uiText('캐릭터 선택');
   document.querySelector('.briefNav > span').textContent=player+' / '+selection.count;
   if(!last)$('briefNext').textContent=uiText('다음 · ')+'P'+(seat+2);
   else if(!openingBriefing)$('briefNext').textContent=uiText('대전 시작');
 }
 const remembered=[0,10];remembered[factionOf(chosen)]=chosen;
 function preview(id){
   const faction=factionOf(id);remembered[faction]=id;
   selection.pilots[seat]=id;
   $('pilotNotice').textContent=(local?player+' · ':uiText('내 캐릭터 · '))+units[id][0]+(selection.mode==='boss'?bilingual(' · 아군 ',' · Ally ')+factionNames[1-faction]:aiMode(selection.mode)?uiText('　상대 · ')+factionNames[1-faction]:'');
   $('pilotDetails').innerHTML='<div class="pilotHeading"><canvas width="370" height="226" aria-hidden="true"></canvas><h3>'+units[id][0]+'</h3></div>'+
     '<b>'+bilingual('전차','Pilot')+' Lv.'+earth.level(id)+'</b>'+masteryInfo(id)+arsenal[id].map(w=>'<p class="briefWeapon"><strong>'+w.name+'</strong> '+w.desc+'</p>').join('');
   earth.preview($('pilotDetails').querySelector('canvas'),id,local?0:earth.tier(id),local);
 }
 function showFaction(faction){
   roster.replaceChildren();
   units.forEach(([name],id)=>{
     if(factionOf(id)!==faction)return;
     const button=choice(roster,name,id===remembered[faction],()=>preview(id));
     button.innerHTML='<img alt="" src="'+unitArt(id)+'"><b>'+name+'</b><small>'+pilotTraits[id]+'</small>';
   });
   preview(remembered[faction]);
 }
 factionNames.forEach((name,i)=>choice(tabs,name,i===factionOf(chosen),()=>showFaction(i)));
 showFaction(factionOf(chosen));
 $('briefBack').onclick=seat?()=>showPilot(seat-1,selection,onComplete):local?()=>localPlayers(selection.count):playerMenu;
 $('briefNext').onclick=last?onComplete:()=>showPilot(seat+1,selection,onComplete);
 tabs.children[factionOf(chosen)].focus();
}
const openingAssets=Promise.all(loads).then(()=>true,err=>{battleLoadError='ART '+String(err).slice(0,90);return false});
if(new URLSearchParams(location.search).get('online')==='1'&&location.protocol==='https:'){
 $('close').hidden=true;internetMenu();
}else if(new URLSearchParams(location.search).get('menu')==='1'){$('close').hidden=true;playerMenu()}else {
 let hub=false;try{hub=sessionStorage.getItem('earth-open')==='1';sessionStorage.removeItem('earth-open')}catch{}
 if(hub){$('close').hidden=true;earth.home()}else showIntro();
}
