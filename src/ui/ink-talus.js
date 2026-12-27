import{tuft,rnd,mix,cl}from'./ink-wolf.js';
// Talus as a print cut into wood: black, with the light gouged out of it
const K='#0d0806',W='#f6e3c2',O='#ff8a1c',R='#c4470c';
const poly=(c,l,f)=>{c.beginPath();l.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=f;c.fill()};
const sm=(c,l,f)=>{c.beginPath();const n=l.length;for(let i=0;i<n;i++){const p=l[i],q=l[(i+1)%n],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];i?0:c.moveTo((l[n-1][0]+p[0])/2,(l[n-1][1]+p[1])/2);c.quadraticCurveTo(p[0],p[1],m[0],m[1])}c.closePath();c.fillStyle=f;c.fill()};
const clock=t=>{const T=Math.floor(t*12)/12,B=Math.floor(t*12)%4;return[T,(n,k)=>(rnd(n+B*17.3)-.5)*k]};
export function talus(c,x,y,s,t,look=0){
  const[T,j]=clock(t),br=Math.sin(T*1.4)*3;c.save();c.translate(x,y);c.scale(s,s);
  // shoulders like a hill
  const sh=[[-420,60],[-400,-40],[-330,-108],[-210,-134+br],[-96,-150+br],[96,-150+br],[210,-134+br],[330,-108],[400,-40],[420,60]];sm(c,sh,K);
  for(const m of[-1,1]){c.save();c.scale(m,1);
    for(let i=0;i<30;i++){const k=i/29,X=mix(108,392,k),Y=mix(-140,-34,k**1.7)+br*(1-k)+5,l=mix(74,120,Math.sin(k*3))*(.55+.6*rnd(i+m));tuft(c,X+j(i,2),Y,1.95-k*.55+m*.05,l*(m>0?1:.62),5.5,-.16,m>0?(i%4===1?W:O):(i%3?R:O))}
    for(let i=0;i<9;i++)tuft(c,120+i*14,-104+i*3+br,2.5,60,4,.12,m>0?O:R);
    // collar
    poly(c,[[24,-96],[104,-176+br],[136,-140],[70,-22]],K);for(let i=0;i<7;i++)tuft(c,102+i*3,-160+i*13+br,2.25,62,5,.05,i%2?W:O);c.restore()}
  // neck and head
  c.save();c.translate(0,-176+br*1.4);c.rotate(look*.06);
  sm(c,[[-62,90],[-70,20],[-82,-10],[-80,-70],[-60,-118],[0,-134],[60,-118],[80,-70],[82,-10],[70,20],[62,90],[40,104],[-40,104]],K);
  // jaw and cheeks: cuts that turn round the form
  for(const m of[-1,1]){c.save();c.scale(m,1);const a=m>0?W:O,b=m>0?O:R;
    for(let i=0;i<13;i++){const k=i/12;tuft(c,72-k*k*20+j(i,1),-14+k*88,Math.PI+.35-k*.9,mix(26,44,k)*(m>0?1:.7),4.6,.14,i%3===2?b:a)}
    for(let i=0;i<9;i++)tuft(c,8+i*7,-62-Math.sin(i/8*3)*6+j(i,1),-1.5+i*.06,16+rnd(i)*8,4,.05,i%3?a:b);
    tuft(c,16,18,.62,40,4,.35,a);tuft(c,14,8,.5,34,3,.3,b);
    // brow
    poly(c,[[6,-38],[24,-46],[66,-56],[70,-46],[28,-34]],K);tuft(c,10,-44,-.24,60,4,-.06,a);
    // hair, swept back, white at the sides
    for(let i=0;i<20;i++){const k=i/19,X=mix(2,78,k),Y=mix(-100,-30,k*k);tuft(c,X,Y,mix(-1.35,-1.05,k)+Math.sin(T*1.8+i)*.03,mix(56,52,k)*(.8+.4*rnd(i+m)),8,.22,K)}
    for(let i=0;i<17;i++){const k=i/16,X=mix(4,80,k),Y=mix(-100,-22,k*k);tuft(c,X,Y,mix(-1.4,-1.1,k)+Math.sin(T*1.8+i)*.03,mix(42,46,k)*(.7+.5*rnd(i+m)),k>.45?5:3,.22,k>.45?W:i%2?a:b)}
    // glasses: two panes of light
    const g=.5+.5*Math.sin(T*.8+m*.3);poly(c,[[9,-34],[62,-40],[60,-14],[46,-6],[16,-8]],K);poly(c,[[14,-29],[57,-35],[55,-16],[44,-11],[19,-13]],m>0?'#ffd98a':O);poly(c,[[24+g*8,-30.5],[36+g*8,-32],[30+g*8,-12],[19+g*8,-13]],'#fff8e4');tuft(c,60,-32,-.1,22,3,0,a);
    c.restore()}
  for(let i=0;i<13;i++){const X=-26+i*4.4;tuft(c,X,-100+Math.abs(i-6)*.8,-1.35+i*.03,62,8,.2,K)}for(let i=0;i<12;i++){const X=-24+i*4.4;tuft(c,X,-99,-1.36+i*.03+Math.sin(T*1.8+i)*.03,46+rnd(i)*14,3.6,.2,i%3?(i>5?W:O):R)}
  // nose, grin
  tuft(c,3,-30,1.5,46,5,.04,W);tuft(c,-3,16,.1,18,3.500,-.3,O);
  sm(c,[[-46,30],[0,40],[46,26],[42,52],[18,64],[-18,64],[-42,54]],K);sm(c,[[-39,36],[0,45],[40,32],[35,48],[14,57],[-14,57],[-35,50]],W);c.strokeStyle=K;c.lineWidth=2.4;for(let i=-4;i<5;i++){c.beginPath();c.moveTo(i*8.2,36);c.lineTo(i*7.4,60);c.stroke()}c.beginPath();c.moveTo(-36,45);c.quadraticCurveTo(0,54,37,41);c.stroke();
  for(let i=0;i<8;i++)tuft(c,-24+i*7,74+j(i,1),1.4+i*.05,16,3.500,.1,i>3?W:O);
  c.restore();c.restore();
}
// one hand over the edge of a card: four fingers that hang down over it. m is 1 for the hand on the right
export function hand(c,x,y,s,t,m,sq=0){
  const[T,j]=clock(t);c.save();c.translate(x,y);c.scale(s*m,s);
  sm(c,[[-62,-44],[-30,-62],[34,-60],[74,-36],[84,4],[66,18],[-58,14],[-72,-8]],K);for(let i=0;i<15;i++)tuft(c,-50+i*8.500,-46+Math.abs(i-6)*1.6+j(i,1.500),1.75-i*.04,30,4.2,.1,i%4===3?O:W);
  [[-48,60,-.1],[-14,76,-.03],[21,72,.05],[54,54,.14]].forEach(([X,l,a],f)=>{c.save();c.translate(X,-6);c.rotate(a);const q=1-sq*.06,L=l*q+Math.sin(T*1.4+f)*1.1;
    sm(c,[[-19,-22],[19,-22],[21,L*.35],[18,L*.86],[10,L+7],[-10,L+7],[-18,L*.86],[-21,L*.35]],K);
    for(let i=0;i<11;i++){const k=i/10,yy=mix(-8,L*.72,k);if(Math.abs(k-.42)<.07)continue;tuft(c,-13+j(i+f*20,1),yy,.13,mix(27,22,k)*(.75+.35*rnd(i+f*9)),2.9,.22,i%5===4?O:W)}
    // the nail
    c.strokeStyle=W;c.lineWidth=2;c.globalAlpha=.75;c.beginPath();c.moveTo(-7.5,L*.8);c.lineTo(-7,L*.93);c.quadraticCurveTo(0,L+3,7,L*.93);c.lineTo(7.5,L*.8);c.stroke();c.globalAlpha=1;c.restore()});
  c.restore();
}
