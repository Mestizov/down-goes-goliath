import{tuft,rnd,mix,cl}from'./ink-wolf.js';
// Nightveil: on the edge of the card, in front of the moon, his cape torn sideways by the wind. Built from shards, like his poster
const P=['#07040f','#150b2c','#2a1660','#4b2ba6','#7a55e8','#b49bff','#ece4ff'];
const poly=(c,l,f)=>{c.beginPath();l.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=f;c.fill()};
export function night(c,x,y,s,t,way=1,look=0){
  const T=Math.floor(t*12)/12,B=Math.floor(t*12)%4,j=(n,k)=>(rnd(n+B*17.3)-.5)*k,br=Math.sin(T*1.5)*1.6;
  c.save();c.translate(x,y);c.scale(s*way,s);look*=way;
  // the moon, scrubbed on with a wide dry brush
  c.save();c.beginPath();c.arc(-34,-150,158,0,7);c.clip();c.fillStyle='#7f62d8';c.fillRect(-300,-340,600,400);for(let i=0;i<90;i++){const n=i*3.1,yy=-312+i*3.6;tuft(c,-205+rnd(n)*150,yy+j(n,1.5),-.09,120+rnd(n+1)*230,2+rnd(n+2)*5,.02,['#a78cf5','#c9b8ff','#e9e2ff','#9576ea','#d8ccff'][i%5])}for(const[a,b,r]of[[-90,-200,20],[-10,-240,12],[-60,-120,28],[-140,-150,13]]){for(let i=0;i<7;i++)tuft(c,a-r+rnd(i+a)*8,b-r*.6+i*r*.2,-.09,r*2*(.6+.4*rnd(i+b)),r*.16,.02,'#8465dc')}c.restore();
  // the cape: long shards that ride one wave
  const wave=(k,q)=>Math.sin(T*3.1-k*5.2+q*1.4)*(8+k*40)+Math.sin(T*1.7-k*3+q)*k*16;
  const strip=(q0,q1,k0,k1,f)=>{const a=[],b=[];for(let i=0;i<=12;i++){const k=mix(k0,k1,i/12),X=14+k*430,w=(1-i/12*.9)*(i<1?.7:1),m=(q0+q1)/2,Y=q=>-112+q*(92+k*46)-k*70+wave(k,q)*.62;a.push([X,Y(mix(m,q0,w))]);b.unshift([X+3,Y(mix(m,q1,w))])}poly(c,[...a,...b],f)};
  for(let i=0;i<11;i++){const q=i/10;strip(q-.16,q+.16,0,.62+.38*rnd(i+3),P[i%3?0:1])}
  for(let i=0;i<26;i++){const q=rnd(i+20),k=rnd(i+50)*.55;strip(q-.02-.045*rnd(i),q+.03,k,Math.min(1,k+.22+.4*rnd(i+80)),P[2+Math.floor(rnd(i+7)*3.4)])}
  for(let i=0;i<9;i++){const k=.75+rnd(i+200)*.4,f=(T*.35+rnd(i+210))%1,X=14+(k+f*.5)*430,q=rnd(i+220);tuft(c,X,-130+q*110-k*60+wave(k,q)*.6-f*40,-.2+Math.sin(T*4+i)*.6,20*(1-f)+4,4*(1-f)+1,.3,P[i%2?0:3])}
  // the body, folded up on its heels
  poly(c,[[-20,-142],[30,-138],[62,-112],[78,-66],[104,-20],[112,6],[-96,6],[-92,-18],[-64,-54],[-60,-100],[-44,-130]],P[0]);
  poly(c,[[-96,6],[-118,-4],[-112,-30],[-70,-68],[-34,-60],[-40,-10],[-50,6]],P[0]);poly(c,[[-108,-24],[-72,-62],[-46,-56],[-92,-16]],P[2]);poly(c,[[-104,-26],[-74,-58],[-62,-58],[-98,-20]],P[5]);
  poly(c,[[112,6],[128,0],[112,-34],[70,-74],[46,-54],[60,-6]],P[0]);poly(c,[[108,-28],[74,-66],[62,-58],[98,-16]],P[3]);
  for(const[a,b,an,l,w,q]of[[-34,-112,1.9,86,9,3],[-14,-104,1.75,92,8,4],[8,-104,1.55,84,9,2],[30,-108,1.35,92,8,3],[46,-104,1.2,76,6,5],[-46,-98,2.1,60,5,5]])tuft(c,a,b+br,an+Math.sin(T*2+a)*.02,l,w,.08,P[q]);
  // the arm that holds the card, and a knife
  poly(c,[[-6,-96],[18,-88],[14,-34],[8,4],[-16,4],[-14,-40]],P[1]);tuft(c,8,-84,1.62,82,5,.04,P[4]);for(let i=0;i<4;i++)tuft(c,-15+i*8,-1,1.55+i*.04,21,5,.12,P[0]);for(let i=0;i<4;i++)tuft(c,-15+i*8,0,1.55+i*.04,12,2,.12,P[5]);
  c.save();c.translate(-98,-22);c.rotate(-.5+Math.sin(T*1.5)*.03);tuft(c,0,0,Math.PI,92,7,.05,P[0]);tuft(c,-6,-1,Math.PI,82,4,.05,P[6]);c.fillStyle=P[0];c.fillRect(-2,-10,7,20);c.fillRect(4,-4,24,8);c.restore();
  // collar and head
  c.save();c.translate(-14,-140+br);c.rotate(look*.07-.03);
  poly(c,[[-52,22],[-36,-20],[-10,6],[30,-22],[58,18],[40,38],[-34,38]],P[0]);poly(c,[[32,-16],[52,16],[34,28],[16,8]],P[3]);poly(c,[[-36,-13],[-46,18],[-34,24],[-22,4]],P[4]);
  poly(c,[[-25,-46],[-14,-60],[12,-62],[27,-46],[28,-18],[12,10],[0,20],[-12,10],[-26,-16]],P[0]);
  poly(c,[[-26,-38],[-46,-104],[-4,-60]],P[0]);poly(c,[[8,-61],[56,-150],[28,-38]],P[0]);poly(c,[[20,-54],[53,-140],[29,-42]],P[4]);poly(c,[[-26,-46],[-42,-95],[-16,-59]],P[3]);
  poly(c,[[14,-56],[25,-44],[25,-20],[17,-34]],P[4]);poly(c,[[18,-10],[12,8],[4,14],[9,-4]],P[5]);
  const o=(T%3.7)>3.55?.15:1;c.shadowColor='#ffd44a';c.shadowBlur=16*s;for(const m of[-1,1]){c.save();c.translate(m*11+look*3,-23);c.rotate(m*-.42);poly(c,[[-9,0],[2,-3.4*o],[9,0],[0,2.6*o]],'#ffe98a');c.restore()}c.restore();
  c.restore();
}
