// All of Pomeo's pictures, drawn in code in big square pixels.
// bard() draws Shakespeare at any size. The menu, a loose page and the app icon all use him.
window.Art=(()=>{
let g,seed=7;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(p,q,t)=>{p=hex(p);q=hex(q);t=Math.max(0,Math.min(1,t));return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function poly(p,c){let a=1e9,z=-1e9;for(const q of p){a=Math.min(a,q[1]);z=Math.max(z,q[1])}
  for(let y=Math.floor(a);y<z;y++){const xs=[];p.forEach((q,i)=>{const n=p[(i+1)%p.length],k=y+.5;if((q[1]<=k)!==(n[1]<=k))xs.push(q[0]+(k-q[1])/(n[1]-q[1])*(n[0]-q[0]))});
    xs.sort((k,n)=>k-n);for(let i=0;i+1<xs.length;i+=2){const w=Math.round(xs[i+1])-Math.round(xs[i]);if(w>0)R(xs[i],y,w,1,c)}}}
function disc(x,y,r,c){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6));R(x-w,y+j,w*2+1,1,c)}}
function pool(G,x,y,r,c,a,s=1){G.save();G.translate(x,y);G.scale(1,s);const q=G.createRadialGradient(0,0,0,0,0,r);for(const[k,v]of[[0,1],[.12,.74],[.3,.4],[.55,.15],[.8,.035],[1,0]])q.addColorStop(k,`rgba(${c},${v*a})`);G.fillStyle=q;G.fillRect(-r,-r,r*2,r*2);G.restore()}
function vert(y0,y1,stops,w){const q=g.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>q.addColorStop(i/(stops.length-1),s));g.fillStyle=q;g.fillRect(0,y0,w,y1-y0)}

/* ---------- the avatar: a little bard with his eyes blacked out, 46 by 46 ---------- */
// flat colours, three tones each. o.talk opens his mouth, o.up lifts his brows, o.big fills the icon
function avatar(o={}){const c=mk(46,46),G=g;g=c.getContext('2d');const u=o.up?-1:0;
  // motley doublet
  poly([[8,46],[11,37],[17,33],[29,33],[35,37],[38,46]],'#d8394c');poly([[23,33],[29,33],[35,37],[38,46],[23,46]],'#2f78c4');R(9,43,3,3,'#9c2340');R(34,42,4,4,'#1f4f94');for(const y of[40,44]){R(22,y,2,2,'#ffc05c')}
  // hair: two swinging curls
  for(const s of[-1,1]){const X=v=>s<0?22-v:23+v,r=(v,y,w,h,k)=>R(s<0?X(v)-w+1:X(v),y,w,h,k),h='#8a3f34',d='#5c2433',l='#c4673f';
    r(8,8,5,4,h);r(10,11,6,6,h);r(10,16,8,8,h);r(12,23,8,6,h);r(14,28,7,3,h);r(19,24,3,4,h);r(17,29,3,2,d);r(10,20,3,9,d);r(12,27,3,2,d);r(11,11,3,2,l);r(14,15,2,5,l);r(16,21,2,4,l);r(18,25,2,1,l)}
  // ruff
  for(let i=0;i<9;i++){const x=6+i*4,y=31+[0,1,2,3,3,3,2,1,0][i];poly([[x-2,y],[x+3,y],[x+1,y+7],[x,y+7]],i%2?'#cfd6ea':'#ffffff');R(x-1,y,3,2,i%2?'#aeb9d8':'#e6ebf6')}R(12,30,22,3,'#9aa6cc');
  // egg of a head
  poly([[17,3],[28,3],[32,7],[34,13],[33,22],[30,28],[25,32],[20,32],[15,28],[12,22],[11,13],[13,7]],'#ffdcae');poly([[28,3],[32,7],[34,13],[33,22],[30,28],[25,32],[23,32],[28,26],[30,18],[30,10]],'#eaa678');R(16,5,6,2,'#fff3d8');R(14,7,3,4,'#fff3d8');R(20,9,8,1,'#eaa678');
  // brows, nose, cheeks
  for(const[x,y,w]of[[13,14,3],[16,13,4],[26,13,4],[30,14,3]])R(x,y+u,w,2,'#5c2433');
  R(22,21,3,2,'#ef8f6c');R(24,20,1,3,'#cf6f56');R(13,22,3,2,'#f08a78');R(30,22,3,2,'#e0705f');
  // moustache, grin, beard
  R(17,24,5,1,'#5c2433');R(24,24,5,1,'#5c2433');R(15,23,2,1,'#5c2433');R(29,23,2,1,'#5c2433');R(14,22,1,1,'#5c2433');R(31,22,1,1,'#5c2433');
  if(o.talk){R(18,25,10,4,'#7a1530');R(19,25,8,1,'#ffffff');R(21,28,5,1,'#e8505c')}else{R(16,25,14,2,'#ffffff');R(17,27,12,1,'#ffffff');R(16,25,1,1,'#7a1530');R(29,25,1,1,'#7a1530');for(const x of[19,22,25,28])R(x,25,1,2,'#c9cfe2');R(19,28,8,1,'#c92f48')}
  poly([[19,29],[27,29],[24,36],[22,36]],'#8a3f34');R(21,30,1,4,'#c4673f');R(24,30,2,2,'#5c2433');
  // the redaction
  R(8,16,30,5,'#0d0b16');R(9,15,28,1,'#0d0b16');R(7,17,1,3,'#0d0b16');R(38,16,1,3,'#0d0b16');R(10,16,24,1,'#38324f');if(o.wink){R(16,18,4,1,'#ffc05c');R(27,17,4,2,'#ffc05c')}
  // red quill behind his ear
  line(33,18,36,12,'#ffe3c0');[[36,2],[35,4],[35,5],[35,6],[36,6],[36,6],[37,6],[37,5],[38,5],[38,4],[39,3],[40,2],[41,1]].forEach(([x,w],i)=>{const y=13-i;R(x,y,w,1,'#e8505c');R(x+Math.ceil(w/2),y,Math.floor(w/2),1,'#a82344');if(w>2)R(x,y,1,1,'#ff8f8a');R(x+Math.floor(w/2),y,1,1,'#ffd0b0')});
  // one dark line around the lot
  const out=mk(48,48),q=out.getContext('2d');for(const[x,y]of[[0,1],[2,1],[1,0],[1,2]])q.drawImage(c,x,y);q.globalCompositeOperation='source-in';q.fillStyle='#1b1430';q.fillRect(0,0,48,48);q.globalCompositeOperation='source-over';q.drawImage(c,1,1);g=G;return out}

/* ---------- the logo: a book corner, plain lettering, and an inkpot for the last o ---------- */
const ring=(x,y,cx,cy,rx,ry,ix,iy)=>Math.hypot((x-cx)/rx,(y-cy)/ry)<1&&Math.hypot((x-cx)/ix,(y-cy)/iy)>=1;
const box=(x,y,a,b,w,h)=>x>=a&&x<a+w&&y>=b&&y<b+h;
// each letter answers "is this pixel ink?" measured from its top left corner
const LET={
P:(x,y)=>box(x,y,2,0,6,27)||box(x,y,0,0,10,2)||box(x,y,0,25,11,2)||(x>=7&&ring(x+.5,y+.5,9,8,11,8,5.4,5.2)),
o:(x,y)=>ring(x+.5,y+.5,8,8.5,8,8.5,3.2,6),
e:(x,y)=>(ring(x+.5,y+.5,8,8.5,8,8.5,3.3,6)&&!(x>8&&y>9&&y<12))||box(x,y,3,7,12,2),
m:(x,y)=>[2,10.5,19].some((a,i)=>box(x,y,Math.floor(a),i?3:0,5,17))||box(x,y,0,0,5,2)||[0,8,17].some(a=>box(x,y,a,15,8,2))||(y<6&&(ring(x+.5,y+.5,10.5,6,5.5,6,3.4,3.4)||ring(x+.5,y+.5,19,6,5.5,6,3.4,3.4)))};
function letter(k,X,Y,paint){for(let y=0;y<28;y++)for(let x=-1;x<27;x++)if(LET[k](x,y))R(X+x,Y+y,1,1,paint(x,y,!LET[k](x,y-1),!LET[k](x,y+1)))}
function quill(x0,y0,len,lean){for(let i=0;i<len;i++){const t=i/len,cx=x0+lean*t*t+t*3,y=y0-i;if(t<.24){R(cx,y,1,1,'#ffe3c0');continue}
  const k=(t-.24)/.76,w=Math.sin(Math.min(1,k*.93+.07)**.7*Math.PI)*6.5+.8;for(let d=-Math.round(w*.8);d<=w;d++){if((i+Math.abs(d))%9===0&&Math.abs(d)>2)continue;R(cx+d,y-Math.abs(d)*.5,1,1,d===0?'#ffd0b0':d<0?(Math.abs(d)>w*.55?'#ff8078':'#ee4a55'):(d>w*.55?'#8d1d3c':'#c92f48'))}}}
function logo(){const c=mk(122,66);g=c.getContext('2d');const top=17,base=top+27;
  // the book: shadow, page edges, cloth cover, spine, brass corners
  R(5,12,49,51,'#120c20');R(4,14,48,46,'#0b2a30');for(let i=0;i<5;i++){R(5,55+i,46-(i>3),1,i%2?'#c9ad7e':'#f6e6c2');R(48+(i>2?2:i),14,1,43,i%2?'#c9ad7e':'#f6e6c2')}R(4,60,48,2,'#0b2a30');
  R(2,9,47,46,'#1c6a5e');for(let i=0;i<230;i++){const x=ri(2,47),y=ri(9,53);R(x,y,1,1,rnd()<.5?'#247a6a':'#165549')}
  R(2,9,47,1,'#58b59a');R(2,54,47,1,'#0f3f3b');R(2,9,4,46,'#124a47');R(6,9,1,46,'#0d3636');R(3,9,1,46,'#2f8674');
  for(const[x,y,w,h]of[[9,11,38,1],[9,52,38,1],[46,11,1,42],[9,11,1,42]])R(x,y,w,h,'#d79a45');
  for(const[y,d]of[[9,1],[54,-1]])for(let i=0;i<8;i++){R(41+i,y+d*0,1,1,'#fff0b8');R(49-(8-i),y+d*i,8-i,1,i===0?'#fff0b8':i<3?'#ffc974':'#d79a45')}
  const gold=(x,y,t,b)=>t?'#fff6d0':b?'#a8622c':y<9?'#ffd98a':y<18?'#ffc05c':'#e99c42';
  for(const[k,x,y]of[['P',9,top],['o',30,top+10]]){letter(k,x+1,y+2,()=>'#0b2f30');letter(k,x,y,gold)}
  // a few drips from the pen
  for(const[x,y,r]of[[38,50,1],[43,47,0],[34,52,0]])disc(x,y,r,'#15101f');
  // m and e in cream, with a heavy printed edge
  for(const[k,x]of[['m',54],['e',82]]){for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1],[0,2],[0,3],[1,2],[1,3],[-1,2],[-1,3]])letter(k,x+i,top+10+j,()=>'#1a1228');letter(k,x,top+10,(q,y,t,b)=>t?'#ffffff':b?'#c39a78':y>12?'#ead0a4':'#fff3d6')}
  // the last o is the inkpot, with the quill standing in it
  const ox=110,oy=top+18.5;for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const d=Math.hypot(x+.5,(y+.5)/1.02);if(d<11&&d>=9.6)R(ox+x,oy+y,1,1,'#1a1228')}
  for(let y=-10;y<10;y++)for(let x=-10;x<10;x++){const d=Math.hypot(x+.5,y+.5);if(d<9.6){const ink=Math.hypot((x+.5)/4.7,(y+.5)/6.6)<1;R(ox+x,oy+y,1,1,ink?(y<-3?'#5c4d86':'#1b1430'):d>8.4?(x+y<0?'#ffffff':'#c39a78'):y>3?'#ead0a4':'#fff3d6')}}
  R(ox-6,oy-13,12,4,'#1a1228');R(ox-5,oy-12,10,2,'#ffc974');R(ox-5,oy-12,10,1,'#fff0b8');R(ox-3,oy-3,2,1,'#a99bd6');R(ox-4,oy-2,1,2,'#7d6fb0');
  quill(ox-1,oy-10,25,3);return c}

/* ---------- the table ---------- */
const P=3; // one art pixel is three screen pixels wide
let cv,ctx,W,H,table,pages=[],lights=[],motes=[],raf=0,on=false,born=0,frameN=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const PAPER=[['#f4f0e6','#ffffff','#c3bccb'],['#fbf8f0','#ffffff','#cdc6d2'],['#ebe4d6','#fffaf0','#b9afbb'],['#f7f3ea','#ffffff','#c6bfcc']];
// a loose page: scribble for text, some of it blacked out, sometimes a woodcut
function sheet(kind,k){const w=ri(38,43),h=ri(50,57),c=mk(w,h),G=g;g=c.getContext('2d');const[base,hi,lo]=PAPER[k%4];R(0,0,w,h,base);R(0,0,w,1,hi);R(0,0,1,h,hi);R(w-1,0,1,h,lo);R(0,h-1,w,1,lo);for(let i=0;i<16;i++)R(ri(1,w-3),ri(1,h-2),ri(1,3),1,mix(base,lo,.35));
  let y=5;if(kind){const d=w-10;R(5,5,d,27,mix(base,lo,.3));if(kind==='bard'){R(5,5,d,27,'#5b4080');g.save();g.beginPath();g.rect(5,5,d,27);g.clip();g.drawImage(avatar(),Math.round(w/2-24),1);g.restore()}
      else g.drawImage(cut(kind),Math.round(w/2-12),7);R(5,5,d,1,'#4a2c36');R(5,31,d,1,'#4a2c36');R(5,5,1,27,'#4a2c36');R(4+d,5,1,27,'#4a2c36');y=36}
  else{R(w/2-8,y,16,2,'#4a2c36');y+=6}
  const bars=rnd()<.2;for(;y<h-5;y+=4){let x=4;const end=w-4-(rnd()<.25?ri(5,14):0);while(x<end-1){const q=Math.min(ri(3,8),end-x);if(bars&&rnd()<.78)R(x,y-1,q+1,3,'#1b1430');else{if(bars)R(x-1,y-1,q+1,3,'#ffc05c');for(let i=0;i<q-1;i++)if(rnd()<.8)R(x+i,y,1,rnd()<.3?2:1,'#4b4560')}x+=q+1}}
  if(rnd()<.2){const x=ri(9,w-9),q=ri(h-14,h-8);disc(x,q,4,'#8d1d3c');disc(x-1,q-1,2,'#e0485a')}
  for(let i=0;i<9;i++){const e=ri(0,3),q=ri(2,46);g.clearRect(e===0?0:e===1?w-1:Math.min(q,w-9),e===2?0:e===3?h-1:q,e<2?1:ri(1,4),e<2?ri(1,4):1)}g.clearRect(0,0,1,1);g.clearRect(w-1,0,1,1);g.clearRect(0,h-1,1,1);poly([[w-7,h],[w,h-7],[w,h]],lo);poly([[w-7,h],[w-7,h-7],[w,h-7]],hi);g=G;return c}
// tiny woodcuts, 24 by 22
function cut(kind){const c=mk(24,22),G=g;g=c.getContext('2d');const I='#3a2032',J='#93695c';
  if(kind==='whale'){for(let i=0;i<24;i+=4){R(i,17,2,1,J);R(i+2,18,2,1,J)}poly([[2,12],[5,8],[13,7],[18,11],[19,16],[4,17]],I);poly([[17,12],[21,5],[23,8],[19,15]],I);poly([[20,6],[17,3],[22,4]],I);R(6,11,1,1,'#fff2cf');R(4,14,7,1,J);R(7,2,1,5,J);R(5,2,2,1,J);R(8,1,2,1,J)}
  if(kind==='skull'){disc(12,8,7,I);disc(12,8,6,'#fff2cf');R(8,13,8,5,I);R(9,13,6,4,'#fff2cf');disc(9,8,1,I);disc(15,8,1,I);R(12,11,1,2,I);R(10,15,1,2,I);R(12,15,1,2,I);R(14,15,1,2,I)}
  if(kind==='heart'){for(let y=0;y<15;y++)for(let x=0;x<17;x++){const X=(x-8)/7,Y=(6-y)/7;if((X*X+Y*Y-.8)**3-X*X*Y**3<0)R(4+x,3+y,1,1,x+y<9?'#e0485a':'#8d1d3c')}line(1,19,22,3,I);R(20,2,3,3,I);R(1,17,3,1,I)}
  if(kind==='rabbit'){R(8,1,3,9,I);R(14,2,3,8,I);R(9,2,1,7,'#ee9a9a');R(15,3,1,6,'#ee9a9a');disc(12,13,6,I);disc(12,13,5,'#fff2cf');R(9,12,2,2,'#c92f48');R(14,12,2,2,'#c92f48');R(12,15,1,1,I);R(5,16,4,1,J);R(16,16,4,1,J)}
  g=G;return c}
function line(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)R(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,1,1,c)}
// turn a sheet without smoothing, so the pixels stay square, and give it a hard shadow
function turned(src,a){const co=Math.cos(a),si=Math.sin(a),w=src.width,h=src.height,n=Math.ceil(Math.hypot(w,h))+6,c=mk(n,n),G=c.getContext('2d'),s=src.getContext('2d').getImageData(0,0,w,h).data,d=G.createImageData(n,n),hit=(x,y)=>{const X=x-n/2,Y=y-n/2,u=Math.floor(X*co+Y*si+w/2),v=Math.floor(-X*si+Y*co+h/2);return u>=0&&v>=0&&u<w&&v<h?(v*w+u)*4:-1};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=hit(x,y),q=(y*n+x)*4;if(p>=0&&s[p+3]){d.data.set([s[p],s[p+1],s[p+2],255],q)}else if(hit(x-2,y-4)>=0)d.data.set([20,8,28,165],q)}
  G.putImageData(d,0,0);return c}
function build(){const w=innerWidth,h=innerHeight;W=cv.width=Math.ceil(w/P);H=cv.height=Math.ceil(h/P);cv.style.width=W*P+'px';cv.style.height=H*P+'px';seed=77;
  table=mk(W,H);g=table.getContext('2d');const wood=['#6b3440','#5e2d3b','#743b43','#643040'];
  for(let x=-8,i=0;x<W;x+=31,i++){const c=wood[i%4];R(x,0,31,H,c);for(let j=0;j<H/5;j++){const X=x+ri(2,27),Y=ri(0,H),l=ri(8,34);R(X,Y,1,l,mix(c,rnd()<.5?'#3a1a2c':'#a3604f',.35))}for(let j=0;j<H/110;j++){const X=x+ri(8,22),Y=ri(0,H);disc(X,Y,3,mix(c,'#3a1a2c',.45));disc(X,Y,1,'#3a1a2c')}R(x,0,1,H,'#2d1426');R(x+1,0,1,H,mix(c,'#c47f60',.4));const e=ri(20,H-20);R(x,e,31,1,'#2d1426');R(x+3,e+3,1,1,'#2d1426');R(x+27,e+3,1,1,'#2d1426')}
  // spilled ink and a cup ring
  for(let i=0;i<30;i++){const a=rnd()*6.283,r=rnd()*15;disc(W*.86+Math.cos(a)*r,H*.6+Math.sin(a)*r*.8,ri(1,5),'#1b1430')}
  const kinds=['bard',0,0,'whale',0,0,'skull',0,0,'heart',0,0,'rabbit',0,0,0];pages=[];let n=0;for(let y=10,r=0;y<H+30;y+=60,r++)for(let x=(r%2)*-27+14;x<W+30;x+=54){const a=(rnd()-.5)*1.3+(rnd()<.18?1.57:0);pages.push({c:turned(sheet(kinds[(n*5)%16],n),a),x:x+ri(-7,7),y:y+ri(-7,7),d:rnd()*.5,a:rnd()*6.283});n++}
  pages.sort((p,q)=>p.d-q.d);
  // candlelight in hard steps, with a checked edge between them
  lights=[0,1,2].map(k=>{const c=mk(W,H),G=c.getContext('2d'),d=G.createImageData(W,H),R0=Math.max(W*.62,H*.5)*(1+k*.022);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=Math.hypot(x-W*.5,(y-H*.46)*.72)/R0,s=Math.max(0,Math.min(5,Math.floor(v*5-1.3+((x+y)%2)*.38)));const q=(y*W+x)*4;d.data.set([22,9,38,[0,34,74,116,156,190][s]],q)}G.putImageData(d,0,0);return c});
  motes=[...Array(12)].map(()=>({x:rnd()*W,y:rnd()*H,p:rnd()*6,s:.05+rnd()*.09}));born||=performance.now();frame(performance.now())}
function frame(t){g=ctx;g.globalAlpha=1;g.drawImage(table,0,0);const m=calm.matches?99:(t-born)/1000;
  for(const p of pages){const k=Math.max(0,Math.min(1,(m-p.d)/.5)),e=(1-k)**3,o=p.c.width/2;if(k)g.drawImage(p.c,Math.round(p.x-o+Math.cos(p.a)*e*W*1.4),Math.round(p.y-o+Math.sin(p.a)*e*H))}
  g.drawImage(lights[calm.matches?1:Math.floor(1.5+1.49*Math.sin(m*5)*Math.sin(m*2.3))]||lights[1],0,0);
  if(!calm.matches)for(const q of motes){q.y-=q.s;q.x+=Math.sin(m+q.p)*.08;if(q.y<0)q.y=H;if(Math.sin(m*1.4+q.p)>-.2)R(q.x,q.y,1,1,'#ffd98a')}}
function loop(t){raf=0;if(!on)return;if(frameN++%2===0)frame(t);if(!calm.matches)raf=requestAnimationFrame(loop)}

/* ---------- the icon ---------- */
function icon(){const o=mk(48,48);g=o.getContext('2d');R(0,0,48,48,'#e8505c');for(let i=0;i<12;i++)poly([[24,26],[24+Math.cos(i*.5236)*50,26+Math.sin(i*.5236)*50],[24+Math.cos(i*.5236+.26)*50,26+Math.sin(i*.5236+.26)*50]],'#d03a50');g.drawImage(avatar(),0,2);return o}

/* ---------- little menu pictures ---------- */
const INK={k:'#1a1430',r:'#c93a55',p:'#ff8d8a',d:'#7d1d3e',g:'#4f9a68',y:'#ffc974',o:'#c98a3e',w:'#fff6dc',c:'#d9c294',b:'#5a7fc0',l:'#a9bcff',s:'#f0c295'};
const PIC={
rose:['....rrr.....','..rrppprr...','.rrpdddprr..','.rpdrrrdpr..','.rrdrpddrr..','..rrddddr...','...rrrrr....','.....g..gg..','.gg..g.ggg..','.gggggggg...','..gg.g......','.....g......'],
crown:['............','.....yy.....','.....rr.....','y....yy....y','yy..yyyy..yy','yyyyywyyyyyy','yywyyyyyywyy','yyyyyyyyyyyy','.yyyyyyyyyo.','.orolobooro.','.yyyyyyyyoo.','............'],
friends:['............','..kkk..ooo..','.kksk.oosso.','.ksss.osssso','..sss..ssso.','.wwww.wwwww.','wwwwwwwwwwww','.rrrr.bbbbb.','rrrrrrbbbbbb','rryrrrbblbbb','rrrrrrbbbbbb','rryrrrbblbbb'],
scroll:['.ccccccccc..','cwwwwwwwwcc.','ccwwwwwwwwc.','.wkkkkkwkw..','.wwwwwwwww..','.wkkwyyykw..','.wwwwwwwww..','.wyykkkkkw..','.wwwwwwwww..','.wkkkkwkkw..','.cwwwwwwwwc.','..ccccccccc.'],
flame:['.....r......','.....rr.....','....rrr.....','...rrrrr.r..','..rrrorrrr..','.rrroorrrrr.','.rroyyorrrr.','.rroyyyorrr.','.rrywwyyorr.','..rywwwyrr..','...rywyrr...','............'],
rosebud:['............','............','...llll.....','..l....ll...','..l.ll..l...','..l.l..ll...','...l.ll.l...','....llll....','......l.....','...ll.l.....','....lll.....','......l.....']};
function pic(name,s=3){const c=mk(12,12),G=c.getContext('2d');PIC[name].forEach((r,y)=>[...r].forEach((k,x)=>{if(INK[k]){G.fillStyle=INK[k];G.fillRect(x,y,1,1)}}));c.className='pic';c.style.width=c.style.height=12*s+'px';c.setAttribute('aria-hidden','true');return c}
const shown=(c,s,cls)=>{c.style.width=c.width*s+'px';c.className=cls;c.setAttribute('aria-hidden','true');return c};
return{icon,pic,P,start(c){cv=c;ctx=c.getContext('2d')},build,frame,play(v){on=v;if(v&&!raf)raf=requestAnimationFrame(loop)},
  logo:()=>shown(logo(),P,'logo'),avatar:(o,s=P)=>shown(avatar(o),s,'bard')}
})();
