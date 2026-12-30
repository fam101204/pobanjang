(()=>{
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
 let n=0;try{n=Math.max(0,Math.min(5,Number(JSON.parse(localStorage.getItem('pobanjang-earth-v1'))?.stage)||0))}catch{}
 const a=document.createElement('a');a.href='play.html?lang=ko';a.className='earthHome';
 a.innerHTML='<canvas width="240" height="240"></canvas><span>지구 살리기 · '+n*20+'%</span>';
 a.onclick=()=>{try{sessionStorage.setItem('earth-open','1')}catch{}};
 document.querySelector('.languageChoices').before(a);globe(a.firstChild,n);
})();