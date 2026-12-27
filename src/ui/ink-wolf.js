// painterly wolf: hundreds of tapered strokes that follow the way fur grows
export const rnd=s=>{s=Math.sin(s*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const mix=(a,b,k)=>a+(b-a)*k,cl=v=>Math.max(0,Math.min(1,v));
export function tuft(c,x,y,a,l,w,bend,col){const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,tx=x+dx*l+nx*bend*l,ty=y+dy*l+ny*bend*l,mx=x+dx*l*.5,my=y+dy*l*.5;c.fillStyle=col;c.beginPath();c.moveTo(x-dx*w*.6,y-dy*w*.6);c.quadraticCurveTo(mx+nx*w,my+ny*w,tx,ty);c.quadraticCurveTo(mx-nx*w*.9,my-ny*w*.9,x-dx*w*.6,y-dy*w*.6);c.fill()}
const PAL=['#0c0308','#26050e','#560a18','#9c1424','#dc2a38','#ff6a5c','#ffd9c4'];
const G=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2/sx/sx+(y-cy)**2/sy/sy));
// how light it is at a point of the right half of the face
const light=(x,y)=>{const f=.36+.42*G(x,y,46,-88,40,34)+.5*G(x,y,0,-2,15,62)+.42*G(x,y,112,18,42,30)+.55*G(x,y,34,66,20,17)-.62*G(x,y,66,-30,40,17)-.4*G(x,y,28,20,13,40)-.3*G(x,y,0,-110,16,44)-.34*G(x,y,70,92,60,26);return f};
// half width of the head at a height
const half=y=>y<-118?0:y<-60?mix(96,142,(y+118)/58):y<20?mix(142,168,(y+60)/80):y<70?mix(168,92,(y-20)/50):y<128?mix(92,40,(y-70)/58):0;
const seeds=[];{let n=0;for(let y=-116;y<126;y+=8.5)for(let x=0;x<half(y);x+=9){n++;seeds.push([x+rnd(n)*8-4,y+rnd(n+.5)*8-4,n])}}
// hairs grow away from the nose: up the bridge, back along the cheeks
const grow=(x,y)=>{let a=Math.atan2(y-96,x+2);if(y>40&&x<60)a=mix(a,.9,.55);if(y>20&&x>=60)a=mix(a,.55,.7);return a};
seeds.sort((p,q)=>Math.hypot(q[0],q[1]-100)-Math.hypot(p[0],p[1]-100));
export function wolf(c,x,y,s,t,look=0,o={}){
  const T=Math.floor(t*12)/12,boil=Math.floor(t*12)%4,breath=Math.sin(T*1.7),blink=(T%4.3)>4.12?.12:1,j=(n,k)=>(rnd(n+boil*17.3)-.5)*k;
  c.save();c.translate(x,y+breath*2.5);c.rotate(look*.05);c.scale(s,s);
  // only the muzzle: what hangs over the edge of a card
  if(o.snout){c.beginPath();for(let y=66;y<=132;y+=4)c.lineTo(half(y)*.92+6,y);for(let y=132;y>=66;y-=4)c.lineTo(-half(y)*.92-6,y);c.closePath();c.clip()}
  const both=f=>{for(const m of[-1,1]){c.save();c.scale(m,1);f(m);c.restore()}};
  // the ruff: long licks that drift like slow fire
  for(let r=0;r<4;r++)both(m=>{for(let i=0;i<46;i++){const k=i/45,a=mix(-1.75,1.32,k),n=i+r*80+(m>0?500:0),sw=Math.sin(T*2.1+i*.3+r*1.3+(m>0?1:0)),R=[172,150,132,118][r]*(1-.18*Math.cos(a*1.6)),px=Math.cos(a)*R*1.02+j(n,3),py=Math.sin(a)*R*.86+4+j(n+3,3),l=[190,140,100,70][r]*(.45+.8*rnd(n)**1.4)*(a<-1?.62:1),up=mix(a,-1.25,.24+.1*sw);
    tuft(c,px,py,up+(rnd(n+9)-.5)*.35,l,l*.085+4,.26*sw+.16,[['#1c040b','#26050e'],['#3a0712','#560a18'],['#26050e','#7d1020'],['#0c0308','#9c1424']][r][rnd(n+5)>.52?1:0])}});
  // ears
  both(m=>{const tw=Math.max(0,Math.sin(T*.9+m)-.93)*3,e=(px,py)=>[px+j(px,2)+tw*(py<-150?18:4),py+j(py,2)];const P=(l,f)=>{c.beginPath();l.forEach((p,i)=>i?c.quadraticCurveTo(...e(p[2]??p[0],p[3]??p[1]),...e(p[0],p[1])):c.moveTo(...e(p[0],p[1])));c.closePath();c.fillStyle=f;c.fill()};
    P([[38,-96],[128,-252,62,-190],[156,-62,168,-160]],'#0c0308');P([[52,-104],[126,-232,76,-180],[142,-78,150,-160]],'#560a18');P([[76,-100],[122,-206,92,-166],[126,-84,134,-140]],'#14040a');
    for(let i=0;i<12;i++){const k=i/11;tuft(c,mix(56,96,k)+j(i,2),mix(-96,-84,k),-1.42+k*.25+j(i+3,.05),92-34*k,7,.06,['#9c1424','#dc2a38','#560a18'][i%3])}for(let i=0;i<7;i++)tuft(c,150-i*3,-70-i*22,-1.9,34,6,-.1,'#dc2a38')});
  // the open mouth: throat, tongue, the lower jaw and its fur
  const open=o.open||0,D=open*150;if(open>.02){c.fillStyle='#0c0308';c.beginPath();c.moveTo(-86,62);c.quadraticCurveTo(-92,96+D*.6,-40,120+D);c.quadraticCurveTo(0,134+D,40,120+D);c.quadraticCurveTo(92,96+D*.6,86,62);c.fill();c.fillStyle='#560a18';c.beginPath();c.moveTo(-60,86);c.quadraticCurveTo(-56,100+D*.6,-26,106+D);c.lineTo(26,106+D);c.quadraticCurveTo(56,100+D*.6,60,86);c.fill();for(let i=0;i<9;i++)tuft(c,(i-4)*4.5,112+D,-1.57+(i-4)*.05,(30+D*.62)*(1-Math.abs(i-4)*.07),6,(i-4)*.03,['#9c1424','#dc2a38','#ff6a5c'][i%3]);
    both(m=>{for(let i=0;i<11;i++){const k=i/10,X=mix(4,84,k),Y=mix(128+D,84+D*.42,k**1.6);tuft(c,X+j(i,2),Y,mix(1.5,.3,k)+j(i+2,.1),34+rnd(i)*20,8,.12,['#26050e','#9c1424','#dc2a38','#560a18'][i%4])}for(const[X,l,w]of[[30,44,8],[47,20,6],[16,14,5]])tuft(c,X,114+D*(X>40?.9:1),-1.6+X*.002,l,w,.06,'#fff3dc')})}
  // the mask under the hairs
  c.fillStyle='#14040a';c.beginPath();for(let y=-116;y<=128;y+=6)c.lineTo(half(y)*.97,y);for(let y=128;y>=-116;y-=6)c.lineTo(-half(y)*.97,y);c.fill();
  // face hair
  both(m=>{for(const[sx,sy,n]of seeds){const q=light(sx,sy)+(rnd(n+7)-.5)*.16+m*.035,i=Math.max(0,Math.min(5,Math.round(q*6))),a=grow(sx,sy),d=Math.hypot(sx,sy-96),l=mix(11,46,cl(d/200))*(.7+.6*rnd(n+2)),sw=Math.sin(T*2+sx*.03+sy*.02)*.05;tuft(c,sx+j(n,1.6),sy+j(n+1,1.6),a+(rnd(n+3)-.5)*.3+sw,l,mix(2.6,5.6,cl(d/170)),.12,PAL[i])}});
  // cheeks' last long hairs
  both(m=>{for(let i=0;i<15;i++){const k=i/14,n=i+900+m;tuft(c,mix(150,72,k)+j(n,2),mix(6,84,k),mix(.35,1.1,k)+Math.sin(T*2+i)*.06,mix(66,40,k)*(.7+.5*rnd(n)),7,.16,['#0c0308','#560a18','#dc2a38','#9c1424'][i%4])}});
  // eyes
  both(m=>{const L=look*7*m,O=blink;c.save();c.translate(66,-30);c.rotate(-.3);
    c.fillStyle='#0c0308';c.beginPath();c.moveTo(-44,10);c.quadraticCurveTo(-6,-22,44,-12);c.quadraticCurveTo(26,20,-6,18);c.quadraticCurveTo(-26,17,-44,10);c.fill();
    c.save();c.shadowColor='#ffb02e';c.shadowBlur=(22+6*breath)*s;c.fillStyle='#ffc94a';c.beginPath();c.moveTo(-27,8*O);c.quadraticCurveTo(-4,-15*O,31,-7*O);c.quadraticCurveTo(16,13*O,-6,12*O);c.quadraticCurveTo(-18,11*O,-27,8*O);c.fill();c.restore();
    if(O>.5){c.save();c.clip?.call;c.fillStyle='#fff3c0';c.beginPath();c.ellipse(4+L,-1,10.5,10,0,0,7);c.fill();c.fillStyle='#14040a';c.beginPath();c.ellipse(4+L,-1,5,5.4,0,0,7);c.fill();c.restore()}
    c.restore();
    for(let i=0;i<9;i++)tuft(c,24+i*10+j(i,1.5),-24-i*4.5,-.62+i*.03,34,6.5,-.12,i%3?'#0c0308':'#3a0712');for(let i=0;i<6;i++)tuft(c,30+i*11,-46-i*5,-.75,26,3.4,-.1,'#ff6a5c');
    tuft(c,30,-14,1.95,58,5,-.1,'#0c0308')});
  if(open>.02)both(m=>{for(const[X,Y,l,w]of[[36,100,58,9],[54,88,26,7],[68,76,18,6],[12,112,18,5],[24,110,20,5]])tuft(c,X,Y,1.62-X*.003,l,w,-.06,'#fff3dc')});
  // nose and mouth
  c.fillStyle='#0c0308';c.beginPath();c.moveTo(-25,84);c.quadraticCurveTo(0,72,25,84);c.quadraticCurveTo(29,98,12,108);c.quadraticCurveTo(0,118,-12,108);c.quadraticCurveTo(-29,98,-25,84);c.fill();
  c.fillStyle='#ffb3a4';c.beginPath();c.ellipse(-5,84,12,3.2,-.08,0,7);c.fill();c.fillStyle='#7d1020';both(()=>{c.beginPath();c.ellipse(14,98,5,3,.5,0,7);c.fill()});
  c.restore();
}

// the spirit on its own: it swims through the dark, a long body of loose fur behind it, comes near and goes off again, and never looks away from you
const swim = (t, wide, high) => [Math.sin(t * .52) * wide * .36 + Math.sin(t * .83 + 1) * wide * .06, high * (.5 + .2 * Math.sin(t * .61 + .6) + .08 * Math.sin(t * 1.27)), .84 + .2 * Math.sin(t * .47 + 2)];
export const whereWolf = swim;
export function spirit(c, x, y, wide, high, s, t, open = 0, tail = 1) {
  const T = Math.floor(t * 12) / 12, B = Math.floor(t * 12) % 3, [hx, hy, near] = swim(T, wide, high), X = x + hx, Y = y + hy, S = s * near, N = 34;
  // the body is where the head has been, blown back and thinning into streamers
  const spine = []; for (let i = 0; i < N; i++) { const k = i / (N - 1), [px, py] = swim(T - k * 3.6, wide, high), wave = Math.sin(T * 2 - k * 8) * 74 * k * S; spine.push([x + px - Math.cos(T * .52) * k * 330 * S, y + py + wave - k * 30 * S, k]); }
  if (tail > 0) for (let l = 0; l < 3; l++) for (let i = N - 2; i > 0; i--) { const [ax, ay, k] = spine[i], b = spine[i - 1], back = Math.atan2(ay - b[1], ax - b[0]), w = (1 - k) ** .7 * [190, 140, 84][l] * S; for (let q = 0; q < 9; q++) { const n = i * 7 + q * 3 + l * 100, o = (rnd(n) - .5) * 2; c.globalAlpha = tail * (1 - k * .75) * [.75, .85, .9][l]; tuft(c, ax + Math.sin(back) * o * w, ay - Math.cos(back) * o * w, back + o * .45 + Math.sin(T * 2 + n) * .12 + (rnd(n + B) - .5) * .04, (110 + 150 * rnd(n + 1)) * S * (1 - k * .5), (9 + 7 * rnd(n + 2)) * S * (1 - k * .6), .16 * Math.sign(o), [['#1c040b', '#26050e', '#3a0712'], ['#560a18', '#3a0712', '#7d1020'], ['#9c1424', '#dc2a38', '#560a18']][l][q % 3]); } }
  c.globalAlpha = 1;
  // sparks it leaves
  for (let i = 0; i < 22; i++) { const f = (T * .4 + rnd(i)) % 1, [px, py] = swim(T - f * 2.4, wide, high); tuft(c, x + px + (rnd(i + 3) - .5) * 220 * S, y + py + (rnd(i + 5) - .5) * 160 * S - f * 60, -1.57 + Math.sin(T * 3 + i) * .6, 15 * (1 - f) * S + 2, 3.4 * (1 - f) * S + .6, .2, i % 3 ? '#ff6a5c' : '#ffc94a'); }
  // now and then it shows its teeth
  const p = (T % 6.4) / 6.4, snarl = Math.max(open, p > .55 && p < .8 ? Math.sin((p - .55) / .25 * Math.PI) * .42 : 0);
  wolf(c, X, Y, S, t, Math.cos(T * .52) * .9, {open: snarl}); return [X, Y, S];
}
