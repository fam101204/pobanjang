'use strict';

const seasons=[
 {name:['봄','Spring'],event:['벚꽃비','Petal shower'],sky:'#ffb8d238',light:'#fff1be30',colors:['#ff97b7','#ffcedc','#fff6ee']},
 {name:['여름','Summer'],event:['소나기','Downpour'],sky:'#009fde26',light:'#ffe88033',colors:['#fff8b5','#beef74','#ffef8e']},
 {name:['가을','Autumn'],event:['낙엽 돌풍','Leaf squall'],sky:'#ff9a4540',light:'#ffd55132',colors:['#c44a21','#ed7928','#ffca40']},
 {name:['겨울','Winter'],event:['눈보라','Blizzard'],sky:'#87b9ec59',light:'#eefaff66',colors:['#ffffff','#daeeff','#eefaff']}
];
const seasonText=pair=>pair[gameLanguage==='en'?1:0];
function nextSeason(previous){
 if(!Number.isInteger(previous?.season))return Math.floor(Math.random()*4);
 return (previous.season+1)%4;
}
function climateState(){
 const season=seasons[match.season]||seasons[0];
 const time=battleAge%60;
 const start=match.climateStart??36;
 const age=time-start;
 const intensity=clamp(Math.min(age,10-age),0,1);
 return {season,age,intensity};
}
function updateSeasonLabel(){
 const {season,age}=climateState();
 const label=$('mapSizeLabel');
 const active=age>=-5&&age<10;
 let text=seasonText(season.name)+' · '+mapSizes[sizeIndex].name;
 if(active){
   const left=Math.ceil(age<0?-age:10-age);
   const seconds=left+(gameLanguage==='en'?'s':'초');
   text=seasonText(season.event)+(age<0&&gameLanguage==='en'?' in ':' ')+seconds+(age<0&&gameLanguage==='ko'?' 후':'');
 }
 if(label.textContent!==text)label.textContent=text;
 label.classList.toggle('climateEvent',active);
}
function drawSeasonSky(w,h){
 const {season,intensity}=climateState();
 const wash=ctx.createLinearGradient(0,0,0,h);
 wash.addColorStop(0,season.sky);
 wash.addColorStop(1,season.light);
 ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
 if(!intensity)return;
 ctx.save();ctx.globalAlpha=intensity;
 const colors=['#ffd5e32e','#102f586b','#ec882735','#effaff69'];
 ctx.fillStyle=colors[match.season];ctx.fillRect(0,0,w,h);
 ctx.restore();
}
function drawSeasonField(left,top,w,h){
 const {season,intensity}=climateState();
 const winter=match.season===3,summer=match.season===1,fall=match.season===2;
 const dir=match.wind<0?-1:1;
 const wrap=(n,size)=>((n%size)+size)%size;
 ctx.save();
 // Deposit snow, petals and fallen leaves only on surviving ground.
 const stride=winter?2:9;
 for(let x=Math.max(0,Math.floor(left/stride)*stride);x<Math.min(worldWidth,left+w);x+=stride){
   const y=scenery[x];
   if(y<top||y>top+h||!solid(x,y))continue;
   ctx.fillStyle=season.colors[x/stride%3];
   if(winter)ctx.fillRect(x,y-1,2,2.4+Math.sin(x*.18));
   else if(!summer&&x%5<3)ctx.fillRect(x,y-1,2.4,1.3);
 }
 const count=Math.min(200,Math.ceil(w*h/3700*(1+intensity*4)));
 const drift=dir*(8+Math.abs(match.wind)*3);
 const gust=10*Math.floor(battleAge/60)+clamp(battleAge%60-(match.climateStart??36),0,10);
 if(summer&&intensity){
   ctx.strokeStyle='#dcf5ff';ctx.lineWidth=.72;ctx.globalAlpha=.78*intensity;
   ctx.beginPath();
   for(let i=0;i<count;i++){
     const x=left+wrap(i*131.25+battleAge*drift*4-left,w);
     const y=top+wrap(i*53.1+battleAge*(180+i%4*23)-top,h+14)-14;
     ctx.moveTo(x,y);ctx.lineTo(x+dir*4,y+12);
   }
   ctx.stroke();
 }
 for(let i=0;i<(summer?count/4:count);i++){
   const speed=.75+(i%11)*.055;
   const t=battleAge*speed;
   const x=left+wrap(i*173.67+t*drift+dir*gust*speed*(fall?74:35)+Math.sin(t*2+i)*6-left,w);
   const y=top+wrap(i*83.31+t*(summer?-7:winter?21:14)+Math.sin(t+i)*4-top,h);
   const size=.7+(i%7)*.16;
   ctx.globalAlpha=summer ? .45*(1-intensity):.64+.28*Math.cos(t+i);
   ctx.fillStyle=season.colors[i%3];
   ctx.beginPath();
   if(winter||summer)ctx.arc(x,y,size*.8,0,Math.PI*2);
   else ctx.ellipse(x,y,size*(fall?2.2:1.6),size*.72,t*2+i,0,Math.PI*2);
   ctx.fill();
 }
 ctx.restore();
}
