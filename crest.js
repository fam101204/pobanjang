// Resolution-independent title, rendered once above the original key art.
function drawCrest(c){
 const g=c.getContext('2d');g.setTransform(c.width/420,0,0,c.height/186,0,0);
 g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
 function star(x,y,r){
  g.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,s=i%2?r*.48:r;g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}g.closePath();
  g.lineWidth=4;g.strokeStyle='#102847';g.stroke();g.fillStyle='#ffcf40';g.fill()
 }
 function face(a,b,h){const v=g.createLinearGradient(0,a,0,b);h.forEach(([k,s])=>v.addColorStop(k,s));return v}
 g.save();g.translate(210,80);g.rotate(-.055);
 g.font='900 110px "Noto Sans CJK KR","Noto Sans CJK JP", "Apple SD Gothic Neo", sans-serif';
 const title='포반장';
 for(const [y,w,color] of [[8,21,'#133150'],[2,21,'#fff8ce'],[4,15,'#102844'],[6,9,'#923c12'],[1,6,'#ffad24']]){
  g.strokeStyle=color;g.lineWidth=w;g.strokeText(title,0,y,354)
 }
 g.fillStyle=face(-40,47,[[0,'#fffde0'],[.46,'#ffef86'],[.48,'#ffdb47'],[1,'#ff9824']]);g.fillText(title,0,0,354);
 g.restore();
 g.beginPath();g.moveTo(92,139);g.lineTo(328,139);g.lineTo(316,173);g.lineTo(104,173);g.closePath();
 g.strokeStyle='#102844';g.lineWidth=7;g.stroke();g.fillStyle=face(139,173,[[0,'#12679b'],[1,'#083562']]);g.fill();g.lineWidth=2;g.strokeStyle='#7deaff';g.stroke();
 g.fillStyle='#fffde8';g.font='900 19px sans-serif';
 [...'POBANJANG'].forEach((s,i)=>g.fillText(s,210+(i-4)*18.5,157));star(101,154,13);star(319,154,13);
}
drawCrest(document.getElementById('crest'));
