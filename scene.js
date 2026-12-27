// The London street, on a hill above the city. Everything is drawn in code.
// Back to front: sky > city in the valley > mist > park and houses > cab > rain, then soft light and fog on top.
{
const $c=i=>document.getElementById(i),cv=$c('scene'),out=cv.getContext('2d'),air=$c('air'),A=air.getContext('2d'),near=$c('near');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,g,seed=1,back,front,base,roadY,b,lights=[],glows=[],halos=[],stacks=[],drops=[],splash=[],puffs=[],clock,lamp,cab,refl,wet,valley,mist,running=true,last=0,raf=0,odd=0;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(p,q,t)=>{p=hex(p);q=hex(q);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,'0')).join('')};
function poly(p,c){let a=1e9,z=-1e9;for(const q of p){a=Math.min(a,q[1]);z=Math.max(z,q[1])}
  for(let y=Math.floor(a);y<z;y++){const xs=[];p.forEach((q,i)=>{const n=p[(i+1)%p.length],m=y+.5;if((q[1]<=m)!==(n[1]<=m))xs.push(q[0]+(m-q[1])/(n[1]-q[1])*(n[0]-q[0]))});
    xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const w=Math.round(xs[i+1])-Math.round(xs[i]);if(w>0)R(xs[i],y,w,1,c)}}}
function disc(x,y,r,c){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6));R(x-w,y+j,w*2+1,1,c)}}
function line(x0,y0,x1,y1,c,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n-(t-1)/2),Math.round(y0+(y1-y0)*i/n-(t-1)/2),t,t)}
// a smooth pool of light
function pool(G,x,y,r,c,a,sy=1){G.save();G.translate(x,y);G.scale(1,sy);const q=G.createRadialGradient(0,0,0,0,0,r);for(const[s,v]of[[0,1],[.12,.74],[.3,.4],[.55,.15],[.8,.035],[1,0]])q.addColorStop(s,`rgba(${c},${v*a})`);G.fillStyle=q;G.fillRect(-r,-r,r*2,r*2);G.restore()}
const orbs={};
function orb(G,x,y,r,c,a,sy=1){const o=orbs[c]??=(()=>{const q=mk(128,128);pool(q.getContext('2d'),64,64,64,c,1);return q})();G.globalAlpha=Math.min(1,a);G.drawImage(o,x-r,y-r*sy,r*2,r*2*sy);G.globalAlpha=1}
function vert(G,y0,y1,stops){const q=G.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>q.addColorStop(i/(stops.length-1),s));G.fillStyle=q;G.fillRect(0,y0,G.canvas.width,y1-y0)}
// cloudy noise that repeats sideways
function noise(px,s){const v=new Map,at=(i,j)=>{i=((i%px)+px)%px;const k=i+j*997+s*7919;if(!v.has(k)){const q=Math.sin(k*127.1)*43758.5453;v.set(k,q-Math.floor(q))}return v.get(k)},f=t=>t*t*(3-2*t);
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=f(x-i),w=f(y-j);return(at(i,j)*(1-u)+at(i+1,j)*u)*(1-w)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*w}}
function fogTile(w,h,c,shape,s,cut=.36){const o=mk(w,h),x=o.getContext('2d'),d=x.createImageData(w,h),n=[4,8,16,32].map((p,i)=>noise(p,s+i));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=0;n.forEach((f,k)=>v+=f(i/w*(4<<k),j/w*(9<<k))*[.5,.27,.15,.08][k]);const a=Math.max(0,Math.min(1,(v-cut)/.38))*shape(j/h),q=(j*w+i)*4;d.data[q]=c[0];d.data[q+1]=c[1];d.data[q+2]=c[2];d.data[q+3]=a*255}
  x.putImageData(d,0,0);return o}

/* ---------- the city below ---------- */
const HAZE='#3b4562',DEEP='#0f1628';
function sky(hy){vert(g,0,hy+30,['#060912','#0a0f1f','#131b33','#232c49','#3a3f5a','#51495a']);R(0,hy+30,W,H,HAZE);
  for(let i=0;i<W*.07;i++)R(rnd()*W,rnd()*H*.22,1,1,rnd()<.25?'#7f8bb4':'#39456b');
  const c=fogTile(256,150,[86,94,124],y=>Math.sin(Math.min(1,y*1.05)*Math.PI)**1.3,3,.42);g.globalAlpha=.5;g.drawImage(c,0,0,W*1.3,hy+20);
  const d=fogTile(256,150,[8,11,22],y=>1-y*.8,11,.44);g.globalAlpha=.75;g.drawImage(d,0,0,W*1.1,hy*.8);g.globalAlpha=1}
function block(x,y,w,h,s,t){const wall=mix(HAZE,DEEP,t),side=mix(wall,'#05070f',.35),roof=mix(mix(HAZE,'#26314d',t),'#6b7391',.14);
  R(x,y-h,w,h+14*s+8,wall);R(x+w*.72,y-h,w*.28,h+14*s+8,side);
  if(rnd()<.62){const r=(4+rnd()*4)*s;poly([[x-1,y-h],[x+w+1,y-h],[x+w-r*.5,y-h-r],[x+r*.5,y-h-r]],roof);R(x+r*.5,y-h-r,w-r,1,mix(roof,'#9aa3bf',.3));if(s>.6){R(x+w*.2,y-h-r-3*s,3*s,4*s,side);R(x+w*.65,y-h-r-3*s,3*s,4*s,side)}}
  else{R(x,y-h-2*s,w,2*s,roof);if(rnd()<.4)R(x+w*.3,y-h-5*s,w*.25,4*s,wall)}
  const q=Math.max(1,Math.round(s*1.3)),gx=q*3,gy=q*4;for(let j=y-h+gy*.6;j<y+4*s;j+=gy)for(let i=x+q*1.5;i<x+w-q*1.5;i+=gx)if(rnd()<.2){const c=rnd();R(i,j,q,Math.ceil(q*1.4),mix(c<.7?'#f0a24a':c<.88?'#ffd694':'#8fa6c9',HAZE,.52-t*.5))}}
// The skyline seen from a hill in north London, looking south-east.
// Left-to-right order follows the real compass bearings from Primrose Hill; spacing is eased so each one reads.
const beacons=[];
function skyline(hy){const y=hy+10,at=f=>Math.round(W*f),F=mix(HAZE,DEEP,.3),E=mix(HAZE,DEEP,.52),HI=mix(HAZE,'#8b96b8',.4),warm=['#f0ad5c','#ffd694','#a9bcd8'];
  const lights=(x,w,h,p=.3,inset=()=>0)=>{for(let j=4;j<h;j+=3){const q=inset(j);for(let i=x+1+q;i<x+w-1-q;i+=2)if(rnd()<p)R(i,y-h+j,1,1,mix(warm[rnd()<.55?0:rnd()<.6?1:2],HAZE,.35))}};
  const slab=(x,w,h,p)=>{R(x,y-h,w,h,F);R(x+w*.66,y-h,w*.34,h,E);R(x,y-h,1,h,HI);lights(x,w,h,p)};
  // Canary Wharf, furthest away
  {const x=at(.045);g.globalAlpha=.72;slab(x-17,9,32,.25);slab(x+8,9,34,.25);slab(x-5,11,42,.32);poly([[x-5,y-42],[x+6,y-42],[x+.5,y-49]],HI);slab(x+19,7,24,.25);g.globalAlpha=1;beacons.push([x,y-50])}
  // the City: Salesforce Tower, the Gherkin, 22 Bishopsgate, the Cheesegrater, the Walkie-Talkie
  {const x=at(.098);slab(x-6,12,62,.26);R(x-2,y-68,5,6,F);R(x+2,y-80,1,13,HI);beacons.push([x+2,y-81])}
  {const x=at(.142);slab(x-10,20,82,.3);R(x-10,y-86,13,4,F);R(x-10,y-86,1,4,HI);R(x+5,y-79,5,79,E);beacons.push([x-4,y-88])}
  {const x=at(.121),h=54;for(let j=0;j<h;j++){const t=j/h,w=Math.max(1,Math.round(8.5*Math.sin(Math.min(1,.06+t*1.02)*Math.PI*.62)));R(x-w,y-h+j,w*2,1,F);R(x+w*.35,y-h+j,w*.65,1,E);R(x-w,y-h+j,1,1,HI);for(let i=-w+1;i<w-1;i++){const k=(i*2+j)%11;if(k===0||k===-11)R(x+i,y-h+j,1,1,'#6f7ea3');else if((i*2-j+220)%11===0&&rnd()<.6)R(x+i,y-h+j,1,1,'#cf9a5c')}}R(x-1,y-h-1,2,2,'#ffd694')}
  {const x=at(.168);poly([[x-7,y],[x-7,y-70],[x-4,y-70],[x+11,y]],F);line(x-4,y-70,x+10,y,HI);R(x-7,y-70,2,70,E);for(let j=6;j<68;j+=3)for(let i=0;i<j*.19;i+=2)if(rnd()<.34)R(x-5+i,y-70+j,1,1,'#c99a62')}
  {const x=at(.196),h=48;for(let j=0;j<h;j++){const w=7.5+(1-j/h)**1.5*3.4;R(x-w,y-h+j+(j<3?1:0),w*2,1,F);R(x+w*.4,y-h+j,w*.6,1,E);R(x-w,y-h+j,1,1,HI);if(j%3===1)for(let i=-w+2;i<w-1;i+=2)if(rnd()<.28)R(x+i,y-h+j,1,1,'#c99a62')}R(x-9,y-h-1,18,2,HI);R(x-8,y-h+3,16,1,'#ffd694')}
  // St Paul's
  {const x=at(.232),L='#a08c72';pool(g,x,y-14,30,'255,180,100',.3);R(x-15,y-10,30,14,F);for(const e of[-14,10]){R(x+e,y-20,4,20,F);R(x+e,y-20,1,20,L);R(x+e+1,y-24,2,4,L)}R(x-7,y-20,14,11,'#5d5f73');for(let i=-6;i<7;i+=2)R(x+i,y-19,1,9,L);R(x-8,y-21,16,1,L);for(let j=0;j<10;j++){const w=Math.round(Math.sqrt(1-(j/10.5)**2)*7);R(x-w,y-22-j,w*2,1,'#66708d');R(x-w,y-22-j,Math.max(1,w*.5),1,'#8a8d9c')}R(x-1,y-37,3,6,L);R(x,y-42,1,5,'#d9b06a');R(x-1,y-41,3,1,'#d9b06a')}
  // the Shard
  {const x=at(.268),h=106;poly([[x-10,y],[x-1,y-h],[x,y-h+4],[x+2,y-h-2],[x+11,y]],F);poly([[x+2,y-h+8],[x+2.6,y-h-2],[x+11,y],[x+4,y]],E);line(x-10,y,x-1,y-h,HI);line(x+3,y,x+2,y-h+10,'#5b6a90');for(let j=16;j<h;j+=3)for(let i=-j*.085;i<j*.09;i+=2)if(rnd()<.26)R(x+i,y-h+j,1,1,'#b9a079');for(let j=0;j<14;j++)R(x-1-j*.07,y-h+2+j,2+j*.14,1,'#cfd9ee');pool(g,x+1,y-h+7,16,'190,210,255',.4);beacons.push([x+1,y-h-3])}
  // BT Tower
  {const x=at(.303),h=70;R(x-3,y-h+16,6,h-16,F);R(x-3,y-h+16,1,h-16,HI);for(let j=20;j<h;j+=4)R(x-3,y-h+j,6,1,E);R(x-5,y-h+12,10,14,E);for(const j of[14,18,22])R(x-5,y-h+j,10,1,HI);R(x-5,y-h+6,10,6,F);R(x-5,y-h+7,10,3,'#d46a8e');R(x-4,y-h+7,5,3,'#6fb1d8');pool(g,x,y-h+8,14,'220,120,170',.4);R(x-3,y-h+2,6,4,F);R(x,y-h-9,1,12,HI);beacons.push([x,y-h-10])}
  // the London Eye
  {const x=at(.341),r=21,c=y-r-5;line(x,c,x-8,y,'#59658c',1);line(x,c,x+8,y,'#59658c',1);for(let a=0;a<12;a++)line(x,c,x+Math.cos(a*.524)*(r-1),c+Math.sin(a*.524)*(r-1),'#414b6d');for(let a=0;a<132;a++){const q=a/132*Math.PI*2;R(x+Math.cos(q)*r,c+Math.sin(q)*r,1,1,'#8b86a8')}for(let a=0;a<28;a++){const q=a/28*Math.PI*2;R(x+Math.cos(q)*(r+1.5),c+Math.sin(q)*(r+1.5),2,2,'#d98a9c')}pool(g,x,c,34,'220,120,150',.16)}
}
function city(hy,brow){beacons.length=0;
  const rows=11,yy=t=>hy+(brow-hy)*t**1.3,cx=Math.round(W*.391),wide=W*.56;
  skyline(hy);vert(g,hy-16,hy+16,['rgba(74,82,112,0)','rgba(80,86,114,.5)','rgba(70,80,112,.2)']);
  for(let i=0;i<rows;i++){const t=i/(rows-1),s=.42+t*1.75,y=yy(t);
    if(i===3)westminster(cx,Math.round(yy(.24)));
    for(let x=-8-rnd()*10;x<wide;){const w=(9+rnd()*17)*s,h=(5+rnd()*(i<2?7:11))*s;
      if(!(i===3&&x+w>cx-15&&x<cx+52)&&rnd()>.06)block(Math.round(x),Math.round(y),Math.round(w),Math.round(h),s,t*.86);x+=w+(rnd()<.24?5*s:0)}
    if(i>4)for(let k=0;k<3;k++)foliage([[rnd()*wide*.9,y+2]],5*s,['#141f26','#1b2a2d','#243634','#33493d'],.7);
    for(let k=0;k<4;k++)pool(g,rnd()*wide,y+3*s,(22+rnd()*26)*s,'238,146,70',.17,.45);
    vert(g,y-10*s,y+16*s,['rgba(70,82,116,0)',`rgba(72,84,118,${.4-t*.26})`,'rgba(70,82,116,0)'])}
  for(let i=0;i<34;i++){const t=i/33,y=yy(.1+t*.88),x=W*(.27+Math.sin(t*4.6+.4)*.05+(1-t)*.05),r=1+t*1.6;R(x,y,r,r,'#ffc988');pool(g,x,y,4+t*12,'255,164,84',.5);if(i%2){R(x+7*t+3,y,r,r,'#ffc988');pool(g,x+7*t+3,y,4+t*12,'255,164,84',.4)}}
  // depth of field: the distance is a touch softer than the street
  const o=mk(W/2,H/2);o.getContext('2d').drawImage(back,0,0,o.width,o.height);g.globalAlpha=.34;g.drawImage(o,0,0,W,H);g.globalAlpha=1
}
function westminster(cx,y){const o=mk(90,170),G=g;g=o.getContext('2d');const X=18,B=150,S=['#54432f','#8a6e47','#bd965a','#2d2829'];
  // Parliament stretches away behind Big Ben, ending in the Victoria Tower
  R(X+8,B-19,48,21,S[0]);for(let x=X+9;x<X+56;x+=4){R(x,B-19,1,21,S[1]);R(x,B-22,1,3,S[2]);if(rnd()<.8)R(x+2,B-15,1,4,'#e9a552');if(rnd()<.7)R(x+2,B-7,1,4,'#e9a552')}
  R(X+30,B-30,5,12,S[1]);poly([[X+29,B-30],[X+36,B-30],[X+32.5,B-42]],'#3a4460');
  R(X+48,B-48,13,50,S[0]);for(let i=0;i<4;i++)R(X+48+i*4,B-48,1,50,S[1]);for(const e of[47,60]){R(X+e,B-53,2,8,S[1]);R(X+e,B-57,1,4,S[2])}for(const j of[42,32,22])for(const e of[51,56])R(X+e,B-j,2,5,'#dc9a50');R(X+54,B-64,1,16,'#8b90a6');
  const top=B-46,c=top-14;R(X-9,top,19,48,S[0]);for(let i=0;i<4;i++){R(X-8+i*5,top,2,48,S[1]);R(X-8+i*5,top,1,48,S[2])}for(let j=top+9;j<B;j+=10){R(X-10,j,21,1,S[2]);R(X-10,j+1,21,1,S[3])}
  R(X-12,c-14,25,28,S[1]);R(X-12,c-14,1,28,S[2]);R(X+12,c-14,1,28,S[3]);R(X-13,c+13,27,2,S[2]);R(X-13,c-15,27,2,S[2]);R(X-11,c-11,23,23,'#241f25');
  R(X-10,c-26,21,11,S[0]);for(let i=0;i<5;i++)R(X-8+i*4,c-24,2,9,'#ffc468');R(X-12,c-28,25,2,S[2]);for(const e of[-12,12]){R(X+e,c-32,1,17,S[1]);R(X+e,c-35,1,3,S[2])}
  poly([[X-11,c-28],[X+12,c-28],[X+5,c-42],[X-4,c-42]],'#33405e');for(let i=0;i<4;i++)line(X-8+i*2,c-29,X-3+i,c-42,'#4f5f87');for(const e of[-5,0,5])R(X+e,c-33,1,2,'#ffc468');
  R(X-5,c-43,11,1,S[2]);R(X-3,c-48,7,5,'#33405e');for(const e of[-2,0,2])R(X+e,c-47,1,4,'#ffc468');R(X-4,c-49,9,1,S[2]);poly([[X-3,c-49],[X+4,c-49],[X+1,c-64],[X,c-64]],'#33405e');line(X-2,c-50,X,c-63,'#4f5f87');R(X,c-70,1,7,'#e0b56c');R(X-1,c-67,3,1,'#e0b56c');
  g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,20,0,B);q.addColorStop(0,'rgba(50,60,90,.16)');q.addColorStop(.6,'rgba(62,72,104,.28)');q.addColorStop(1,'rgba(76,86,120,.6)');g.fillStyle=q;g.fillRect(0,0,90,170);
  g=G;clock={x:cx,y:y-B+c,r:10};pool(g,cx,clock.y,64,'255,176,96',.32);g.drawImage(o,cx-X,y-B);pool(g,cx+26,y-6,56,'255,160,80',.22,.45)}

/* ---------- park and houses ---------- */
const K='#10131f',KL='#3a4258';
function branch(x,y,a,l,t,d,tips,c){const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,n=Math.ceil(l);for(let i=0;i<=n;i++){const q=i/n,w=Math.max(1,t*(1-q*.35)),X=x+(x2-x)*q+Math.sin(q*3+d)*1.5,Y=y+(y2-y)*q;R(X-w/2,Y-w/2,w,w,c[0]);if(w>2)R(X+w/2-1,Y-w/2,Math.max(1,w*.16),w,c[1])}
  if(d<=0||t<1){tips.push([x2,y2]);return}const k=t>7?3:2;for(let i=0;i<k;i++)branch(x2,y2,a+(i-(k-1)/2)*(.62+rnd()*.35)+(rnd()-.5)*.3-Math.cos(a)*.06,l*(.68+rnd()*.17),t*.62,d-1,tips,c);if(d<3)tips.push([x2,y2])}
function foliage(tips,r,p,den=.5){for(const[x,y]of tips)for(let i=0;i<r*r*den;i++){const q=rnd()*Math.PI*2,d=Math.sqrt(rnd())*r,i2=Math.cos(q)*d,j=Math.sin(q)*d*.72,v=(i2*.5-j*.8)/r+(rnd()-.5)*.9;R(x+i2,y+j,rnd()<.5?2:1,1,p[v>.6?3:v>.15?2:v>-.35?1:0])}}
const LEAF=['#16241f','#233a2f','#355241','#5c7752'];
function park(half,gx,hyTop){
  // the brow of the hill hides the drop into town
  for(let x=0;x<half;x++){const y=b-26-Math.sin(x*.012+1)*5-Math.sin(x*.05)*1.5;R(x,y,1,b-y,'#22352f');for(let i=0;i<4;i++)R(x,y+rnd()*24,1,1+rnd()*2,rnd()<.4?'#3c5540':'#192822');if(rnd()<.5)R(x,y-1-rnd()*2,1,3,'#2f4638')}
  let tips=[];branch(W*.345,b-12,-1.5,22,6,4,tips,['#2a2b33','#59503f']);foliage(tips,8,LEAF,.6);
  poly([[gx-33,b],[gx+33,b],[gx+15,b-30],[gx-7,b-30]],'#7d7678');for(let i=0;i<60;i++)R(gx-22+rnd()*44,b-28+rnd()*27,2,1,rnd()<.5?'#676168':'#98908c');
  tips=[];{const c=['#1f212a','#6b5a45'];branch(-5,b+2,-1.51,b-hyTop,19,0,[],c);for(const[a,l]of[[-1.8,50],[-1.3,54],[-.98,50]])branch(6,hyTop+4,a,l,10,4,tips,c)}foliage(tips,13,LEAF,.34);
  for(let x=4;x<half;x+=15)if(Math.abs(x-gx)>44)foliage([[x,b-13-rnd()*6]],11,LEAF,.9);
  // railings
  const rail=(x0,x1)=>{R(x0,b-9,x1-x0,9,'#8b8a94');R(x0,b-9,x1-x0,1,'#c0bdc0');R(x0,b-2,x1-x0,2,'#5c5d6b');
    for(let x=x0+3,i=0;x<x1;x+=7,i++){const p=i%9===0;R(x-(p?1:0),b-(p?64:58),p?4:2,p?55:49,K);R(x,b-(p?64:58),1,p?55:49,KL);if(p){R(x-2,b-67,6,3,K);R(x-1,b-71,4,4,'#b98a45')}else{R(x-1,b-60,4,2,K);R(x,b-64,2,4,'#a67b3e')}}
    for(const y of[53,48,17]){R(x0,b-y,x1-x0,2,K);R(x0,b-y,x1-x0,1,KL)}};rail(0,gx-48);rail(gx+48,half);
  for(const s of[-1,1]){const x=gx+s*43;R(x-10,b-84,20,86,'#96949c');for(let j=0;j<86;j+=11){R(x-10,b-84+j,20,1,'#64646f');R(x-10+(j%22?6:13),b-84+j,1,11,'#6e6e79')}for(let i=0;i<70;i++)R(x-10+rnd()*20,b-84+rnd()*84,2,1,rnd()<.5?'#a9a6aa':'#7f7e88');R(x-10,b-84,2,86,'#bab6b8');R(x+8,b-84,2,86,'#5e5f6c');
    R(x-13,b-90,26,6,'#b4b1b4');R(x-13,b-85,26,2,'#62626e');R(x-12,b-7,24,9,'#a4a1a7');lantern(x,b-90,1);
    for(let i=0;i<6;i++){const q=gx+s*(32-i*4),h=62+i*3;R(q-1,b-h-i,2,h,K);R(q-1,b-h-i,1,h,KL);R(q-1,b-h-i-4,2,4,'#b98a45')}
    line(gx+s*32,b-54,gx+s*11,b-66,K,2);line(gx+s*32,b-16,gx+s*11,b-22,K,2);for(let i=0;i<3;i++){const q=gx+s*(27-i*7),y=b-36-i*3;for(let a=0;a<20;a++)R(q+Math.cos(a*.314)*4,y+Math.sin(a*.314)*4,1,1,KL)}}
  for(let i=-33;i<=33;i++){const y=b-94-Math.sqrt(1-(i/33)**2)*19;R(gx+i,y,1,3,K);if(i%6===0)R(gx+i,y,1,b-92-y,K)}R(gx-33,b-94,67,2,K);R(gx-33,b-94,67,1,KL);for(const s of[-1,1])for(let a=0;a<30;a++)R(gx+s*(16-a*.12)+Math.cos(a*.4)*(6-a*.18),b-100+Math.sin(a*.4)*(5-a*.15),1,1,KL)
  disc(gx,b-117,3,'#b98a45')}
function lantern(x,y,big){x=Math.round(x);const h=big?20:15,w=big?6:4;R(x-1,y-4,3,4,K);R(x-w,y-6,w*2+1,2,K);R(x-w-1,y-h-4,w*2+3,2,K);R(x-w+1,y-h-6,w*2-1,2,K);R(x-1,y-h-9,3,3,K);
  glows.push(()=>{R(x-w+1,y-h-2,w*2-1,h-4,'#ff9d3f');R(x-w+2,y-h,w*2-3,h-7,'#ffd27e');R(x-1,y-h+1,3,h-9,'#fff4cf');R(x-w,y-h-2,1,h-4,K);R(x+w,y-h-2,1,h-4,K)});
  lights.push([x,y-h/2,big?78:62,'255,150,68',big?1:1.1]);halos.push([x,y-h/2,big?46:34,.42])}

const ST=[{w:'#d9d3c8',d:'#99968f',h:'#f1ebdf',t:'#e9e3d6',door:'#1d3f45'},{w:'#8f4a38',d:'#5a302a',h:'#ad6046',t:'#d8cfbf',door:'#1a1b22',brick:1},{w:'#7f9a96',d:'#566f70',h:'#a1b7b0',t:'#dfdacd',door:'#7d2b2c'}];
function win(x,y,w,h,s,lit,ledge=1){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const kind=rnd(),n=rnd();
  R(x-4,y-3,w+8,h+6,s.t);R(x-4,y-3,1,h+6,'#fff8ea');R(x+w+3,y-3,1,h+6,'#77746f');
  if(ledge){R(x-7,y-9,w+14,5,s.t);R(x-7,y-9,w+14,1,'#fff8ea');R(x-6,y-4,w+12,2,'#6d6a68');R(x-7,y+h+3,w+14,4,s.t);R(x-7,y+h+3,w+14,1,'#fff8ea');R(x-6,y+h+7,w+12,2,'#00000055');R(x-5,y+h+7,3,4,s.t);R(x+w+2,y+h+7,3,4,s.t);for(let i=0;i<5;i++)R(x-4+rnd()*(w+8),y+h+9,1,5+rnd()*13,'#0000001c')}
  R(x-1,y-1,w+2,h+2,'#24262f');
  const bars=c=>{R(x+w/2-.5,y,1,h,c);R(x,y+h/2-1,w,2,c);if(h>34){R(x,y+h*.25,w,1,c);R(x,y+h*.75,w,1,c)}};
  if(!lit){R(x,y,w,h,'#2a3344');R(x,y,w,h*.4,'#1c2330');if(kind<.6){for(let i=0;i<w*.28;i++){R(x+i,y,1,h,i%2?'#4a5058':'#3d434d');R(x+w-1-i,y,1,h,i%2?'#4a5058':'#3d434d')}}
    for(let i=0;i<h*.55;i++){const q=x+w*.85-i*.55;if(q>x&&q<x+w-2)R(q,y+h*.3+i,3,1,'#5d6c80')}bars('#6c6c70');return}
  glows.push(()=>{const c=n<.68?['#a85a25','#e08a3a','#f7b45c','#ffdb94']:['#6d6a45','#a49a62','#cfc384','#ece3ae'];
    for(let j=0;j<h;j++)R(x,y+j,w,1,mix(c[2],c[0],j/h*.95));pool(g,x+w*(.3+n*.4),y+h*.34,w*.75,n<.68?'255,226,160':'240,232,184',.75);
    if(kind<.42){for(let i=0;i<w*.24;i++){const q=i%3?c[0]:mix(c[0],'#1c1210',.3);R(x+i,y,1,h,q);R(x+w-1-i,y,1,h,q)}}
    else if(kind<.6){for(let j=0;j<h*.42;j+=2)R(x,y+j,w,1,c[0]);R(x,y+h*.42,w,1,'#4a2f20')}
    else if(kind<.74){const q=x+w*.62;R(q-3,y+h*.52,7,h*.48,'#3d2620');R(q-2,y+h*.38,5,6,'#3d2620')}
    else{R(x+w*.18,y+h-9,5,9,'#4b3020');for(let i=0;i<9;i++)R(x+w*.18-2+rnd()*8,y+h-17+rnd()*9,2,2,'#3c4a2b')}
    R(x,y,w,2,'#0000004d');bars('#33261f');});
  lights.push([x+w/2,y+h*.6,w*2.1,'255,160,84',.42])}
function brick(x,y,w,h,s,k){const n=noise(64,k);for(let j=0;j<h;j+=4)for(let i=-(j%8?4:0);i<w;i+=8){const a=Math.max(0,i),e=Math.min(w,i+7);if(e<=a)continue;const v=n((x+i)*.03,(y+j)*.05)+rnd()*.5-.25;R(x+a,y+j,e-a,3,v>.86?'#b98d74':v>.6?s.h:v<.28?s.d:mix(s.w,s.d,rnd()*.35));if(rnd()<.3)R(x+a,y+j,e-a,1,s.h)}}
function house(x,w,s,n){x=Math.round(x);w=Math.round(w);const y=v=>b-v,top=226;
  R(x,y(top),w,top,s.brick?'#4a2a26':s.w);if(s.brick)brick(x,y(top),w,top-104,s,n);
  else{const f=noise(64,n+20);for(let i=0;i<w;i+=2)for(let j=104;j<top;j+=3){const v=f((x+i)*.05,j*.02)+rnd()*.3;if(v>.88)R(x+i,y(j),2,3,s.h);else if(v<.42)R(x+i,y(j),2,3,mix(s.w,s.d,.45))}}
  // ground floor in grooved stucco
  const gw=s.brick?'#d3cabb':s.w,gd=s.brick?'#8f887e':s.d;R(x,y(104),w,104,gw);for(let i=0;i<260;i++)R(x+rnd()*w,y(100)+rnd()*98,2+rnd()*3,1,rnd()<.5?mix(gw,gd,.3):mix(gw,'#fff6e4',.4));for(let j=30;j<100;j+=10){R(x,y(j),w,1,gd);R(x,y(j)+1,w,1,mix(gw,'#ffffff',.35))}
  for(let i=0;i<30;i++){const q=rnd()*w,h=4+rnd()*20;R(x+q,y(h),2,h,'#26332a30')}
  // roof
  poly([[x,y(236)],[x+w,y(236)],[x+w-6,y(276)],[x+6,y(276)]],'#3c4356');for(let j=0;j<10;j++){R(x+3,y(273-j*4),w-6,1,'#272d3d');for(let i=(j%2)*5+5;i<w-5;i+=10)R(x+i,y(272-j*4),1,3,'#2d3446')}for(let i=0;i<60;i++)R(x+7+rnd()*(w-14),y(272-Math.floor(rnd()*9)*4),7,2,'#4a5269');R(x+6,y(278),w-12,2,'#5f6780');
  const roofN=2;for(let i=0;i<roofN;i++){const q=x+w*(i?.7:.28);R(q-14,y(267),28,30,s.t);R(q-17,y(271),34,5,'#4d556c');R(q-17,y(271),34,1,'#79819b');win(q-8,y(262),16,22,s,rnd()<.3,0)}
  stacks.push(()=>{const c=x+w-17;R(c-8,y(312),30,76,'#6f3f33');brick(c-8,y(312),30,70,ST[1],n+40);R(c+18,y(312),4,76,'#00000044');R(c-10,y(315),34,4,'#8f8a86');for(let i=0;i<4;i++){R(c-6+i*7,y(325),5,10,'#9a5a42');R(c-6+i*7,y(325),1,10,'#bd7a58');R(c-7+i*7,y(326),7,2,'#7b4636')}if(n<2)puffs.push({x:c+3,y:y(326)})});
  // cornice
  R(x-2,y(238),w+4,4,s.t);R(x-2,y(238),w+4,1,'#fff8ea');R(x-1,y(234),w+2,3,'#7b7770');for(let i=3;i<w-4;i+=7)R(x+i,y(231),4,5,s.t);R(x,y(226),w,3,'#00000040');
  R(x,y(106),w,4,s.t);R(x,y(106),w,1,'#fff8ea');R(x,y(102),w,3,'#0000003d');R(x,y(170),w,3,s.t);R(x,y(167),w,1,'#00000045');
  for(let i=0;i<3;i++){const q=x+w*(i+.5)/3;win(q-10,y(215),20,34,s,rnd()<.48);
    win(q-11,y(160),22,46,s,n===0?i!==2:rnd()<.55);
    if(n!==1){R(q-20,y(110),40,3,'#8f8b86');R(q-20,y(127),40,1,K);R(q-20,y(124),40,1,K);for(let e=-20;e<=20;e+=4)R(q+e,y(127),1,17,K);for(let e=-18;e<18;e+=8)R(q+e,y(119),3,1,K)}
    else{for(let e=0;e<26;e++)R(q-13+e,y(110)-rnd()*5,1,5,rnd()<.2?'#a5524f':'#37513a');R(q-14,y(110),28,5,'#5a3b32')}}
  // drainpipe between houses
  R(x+w-4,y(226),3,198,'#23252e');R(x+w-4,y(226),1,198,'#4d5160');for(let j=60;j<220;j+=42)R(x+w-5,y(j),5,3,'#23252e');
  // bay window
  const bx=x+w*.5,bw=w*.42,p=(bw-14)/3;R(bx-4,y(96),bw+8,96,mix(gw,'#ffffff',.12));R(bx+bw+2,y(96),2,96,gd);R(bx-8,y(100),bw+16,6,s.t);R(bx-8,y(100),bw+16,1,'#fff8ea');R(bx-6,y(94),bw+12,2,'#00000055');R(bx-4,y(32),bw+8,1,gd);for(let i=0;i<3;i++)win(bx+2+i*(p+5),y(86),p,46,s,n!==1||i>0,0);R(bx-6,y(36),bw+12,4,s.t);
  for(let i=0;i<bw;i++)R(bx+i,y(38)-rnd()*6,1,6,rnd()<.12?'#b8605a':rnd()<.3?'#56714b':'#2e4632');R(bx,y(37),bw,5,'#4d342d');
  // porch, door and lanterns
  const d=x+Math.round(w*.235);R(d-22,y(98),44,74,mix(gd,'#1a1a22',.25));R(d-13,y(82),26,58,'#15161d');R(d-12,y(76),24,52,s.door);R(d-12,y(76),1,52,mix(s.door,'#ffffff',.35));
  for(const i of[-9,2])for(const[j,h]of[[71,18],[49,17]]){R(d+i,y(j),7,h,mix(s.door,'#000000',.35));R(d+i,y(j)+h-1,7,1,mix(s.door,'#ffffff',.25))}R(d-3,y(47),6,1,'#d9ab5b');R(d-1,y(62),3,3,'#d9ab5b');R(d+8,y(52),2,2,'#d9ab5b');
  glows.push(()=>{for(let i=-11;i<=11;i++){const h=Math.sqrt(1-(i/12)**2)*12;R(d+i,y(80)-h,1,h,i%5===0?'#3a2a20':'#f2b05a')}R(d-12,y(80),24,2,'#3a2a20')});
  R(d-26,y(110),52,12,s.t);R(d-28,y(112),56,3,s.t);R(d-28,y(112),56,1,'#fff8ea');R(d-26,y(99),52,2,'#00000060');for(let i=0;i<8;i++)R(d-23+i*6,y(103),3,3,gd);
  for(const e of[-25,18]){R(d+e,y(97),7,73,s.t);R(d+e,y(97),1,73,'#fff8ea');R(d+e+5,y(97),2,73,'#8a867f');R(d+e-1,y(98),9,3,s.t);R(d+e-1,y(28),9,4,s.t)}
  lantern(d-31<x+4?d-22:d-31,y(62));lantern(d+31,y(62));
  // railings and steps
  const rail=(a,z)=>{if(z-a<6)return;R(a,y(24),z-a,2,K);R(a,y(4),z-a,1,K);for(let q=a;q<z;q+=5){R(q,y(28),1,32,K);R(q,y(30),1,2,'#a67b3e')}};rail(d+30,x+w-1);rail(x,d-29);
  for(let i=0;i<7;i++){const q=20+i*1.7;R(d-q,y(25)+i*4.4,q*2,5,'#8f8c90');R(d-q,y(25)+i*4.4,q*2,1,'#c9c4c0');R(d-q,y(25)+i*4.4+4,q*2,1,'#5c5a62')}
  for(const e of[-1,1]){line(d+e*21,y(48),d+e*32,y(16),K,2);for(let i=0;i<6;i++)R(d+e*(21+i*2.1),y(47-i*6),1,24,K);R(d+e*32-1,y(20),4,26,K);disc(d+e*32+1,y(22),2,K)}
  for(const e of[40]){if(n===1)continue;R(d+e-5,b-5,11,10,'#5d4a44');foliage([[d+e,b-13],[d+e,b-20]],9,LEAF,1.2)}
  if(n===2)for(let i=0;i<520;i++){const j=rnd()**1.4*150,q=x+3+Math.sin(j*.05)*6+rnd()*(26-j*.1);R(q,y(j+8),2,2,LEAF[1+Math.floor(rnd()*2.4)])}
}
function lampPost(x,y0,h){const t=y0-h;for(const[w,a,z]of[[11,0,5],[8,5,22],[10,26,3],[6,29,16],[8,45,3],[3,48,h-92],[6,h-46,3],[4,h-43,9],[9,h-34,3]]){R(x-w,y0-a-z,w*2+1,z,K);R(x-w+1,y0-a-z,Math.max(1,w*.3),z,KL)}
  R(x-19,t+58,39,2,K);disc(x-19,t+59,2,K);disc(x+20,t+59,2,K);for(const s of[-1,1])for(let a=0;a<26;a++)R(x+s*(9-a*.06)+Math.cos(a*.3)*(5-a*.1),t+49+Math.sin(a*.3)*(5-a*.1),1,1,K);
  glows.push(()=>{poly([[x-14,t+4],[x+15,t+4],[x+9,t+33],[x-8,t+33]],'#ee8429');poly([[x-12,t+5],[x+13,t+5],[x+8,t+32],[x-7,t+32]],'#ffb04e');pool(g,x,t+19,15,'255,246,206',1);R(x-1,t+14,3,10,'#fffbe8');
    line(x-14,t+4,x-8,t+33,K,2);line(x+15,t+4,x+9,t+33,K,2);line(x-5,t+4,x-3,t+33,K);line(x+6,t+4,x+4,t+33,K);R(x-17,t+1,35,4,K);R(x-16,t+1,33,1,'#8d6a42');poly([[x-15,t+1],[x+16,t+1],[x+7,t-10],[x-6,t-10]],K);line(x-12,t,x-5,t-9,KL);R(x-5,t-14,11,4,K);R(x-3,t-18,7,4,K);disc(x,t-21,2,K);R(x,t-29,1,7,K);for(const s of[-15,15])R(x+s,t-4,2,6,K);R(x-10,t+32,21,3,K)})}
function drawCab(){const o=mk(190,88),G=g;g=o.getContext('2d');const q=1.46,P=(p,c)=>poly(p.map(v=>[v[0]*q,v[1]*q]),c),r=(x,y,w,h,c)=>R(x*q,y*q,w*q,h*q,c),L=(...a)=>line(a[0]*q,a[1]*q,a[2]*q,a[3]*q,a[4],a[5]||1),B='#1d2130',D='#0c0e17',HI='#6d7590',GL='#3c4b63';
  P([[3,33],[6,28.5],[31,25],[42,9],[46,6.4],[52,5],[97,5],[103,6.6],[107,10],[113,25],[121,28.5],[125,34],[125,47],[3,47]],B);
  P([[37.5,24],[46.5,10],[62,9.4],[62,24]],GL);P([[65,9.4],[88,9.4],[88,24],[65,24]],GL);P([[91,9.6],[100.5,10.6],[106,24],[91,24]],GL);
  L(43,23,51,11,'#7888a0',2);L(70,23,78,11,'#7888a0',3);L(76,23,84,11,'#56667e',2);L(95,23,99,13,'#56667e',2);
  P([[50,24],[50.5,19],[53,17],[56,19],[57,24]],D);r(51.6,13.4,3.6,4.2,D);// driver
  L(47,5.6,101,5.6,'#a08a72');L(9,28,31,25.3,HI);r(34,26,78,.7,HI);L(112,26,120,28.6,HI);r(4,41,121,.7,'#343b52');r(3,45,122,2.5,D);r(8,30,24,.7,'#3a4159');r(38,30,72,.7,'#323950');
  for(const x of[36,63.2,89.2])r(x,25.5,.7,19,D);for(const x of[56,67]){r(x,30.6,5,1.2,'#aab0c2');r(x,31.6,5,.7,D)}
  r(1,41,7,3,'#7c849c');r(1,41,7,.7,'#b8bfd2');r(121,41,7,3,'#7c849c');r(2.6,32,1.4,7,'#8b93aa');for(let i=0;i<4;i++)r(4.5,33+i*1.8,2.5,.7,'#5a627a');r(34.6,20.6,4,3.4,D);r(35,21,1,2,HI);r(3,37.5,3,3,'#e8e2c4');
  for(const x of[24,103]){const X=Math.round(x*q),Y=Math.round(47*q);disc(X,Y,15,'#080a11');disc(X,Y,12,'#11131c');disc(X,Y,8,'#6e768d');disc(X,Y,6,'#3b4257');disc(X,Y,2,'#a7aec1');for(let a=0;a<6;a++)R(X+Math.cos(a*1.05)*4.5,Y+Math.sin(a*1.05)*4.5,1,1,D);for(let a=-2.7;a<-.6;a+=.06)R(X+Math.cos(a)*8,Y+Math.sin(a)*8,1,1,'#b8bfd2')}
  g=G;return o}

/* ---------- put it together ---------- */
function build(){
  const dpr=Math.min(devicePixelRatio||1,3),pw=Math.max(1,innerWidth*dpr),ph=Math.max(1,innerHeight*dpr),k=Math.max(1,Math.min(Math.round(ph/540),Math.floor(pw/700)||1)),f=Math.min(1,ph/k/480,pw/k/700);
  W=Math.ceil(pw/k/f);H=Math.ceil(ph/k/f);const cw=W*k*f/dpr+'px',ch=H*k*f/dpr+'px';
  cv.width=W;cv.height=H;air.width=Math.ceil(W/3);air.height=Math.ceil(H/3);near.width=Math.ceil(W/7);near.height=Math.ceil(H/7);for(const c of[cv,air]){c.style.width=cw;c.style.height=ch}cv.style.imageRendering=f<1?'auto':'';
  seed=90210;lights=[];glows=[];halos=[];stacks=[];puffs=[];splash=[];roadY=Math.round(H*.8);b=roadY-32;
  const hy=Math.round(Math.min(H*.46,b-100)),half=Math.round(W/2),gx=Math.round(W*.145),cx=Math.round(W*.635),cy=roadY-47;
  back=mk(W,H);g=back.getContext('2d');sky(hy);city(hy,b-34);
  front=mk(W,H);g=front.getContext('2d');park(half,gx,Math.round(hy-H*.12));
  // pavement slabs run towards us, wet road beyond the kerb
  R(0,b,W,roadY-b,'#77757d');for(let i=0;i<W*2;i++)R(rnd()*W,b+rnd()*30,1+rnd()*3,1,rnd()<.5?'#86838a':'#686770');for(const j of[7,17])R(0,b+j,W,1,'#4f4f5a');for(let x=-W*.2;x<W*1.2;x+=38)line(x,b,W/2+(x-W/2)*1.09,roadY-6,'#53535e');
  R(0,roadY-6,W,2,'#a5a1a3');R(0,roadY-4,W,5,'#4e4e59');for(let x=0;x<W;x+=46)R(x,roadY-6,1,7,'#3b3b46');
  R(0,roadY+1,W,H,'#343843');for(let i=0;i<W*9;i++)R(rnd()*W,roadY+2+rnd()*(H-roadY),1+rnd()*2,1,rnd()<.5?'#3f434f':'#2a2d38');R(0,roadY+8,W,1,'#a5843f');R(0,roadY+12,W,1,'#a5843f');
  for(let x=-20;x<W;x+=88)poly([[x,roadY+(H-roadY)*.77],[x+48,roadY+(H-roadY)*.77],[x+50,roadY+(H-roadY)*.77+4],[x-1,roadY+(H-roadY)*.77+4]],'#8f9097');
  const hw=(W-half)/2.55;for(let i=0;i<3;i++)house(half+i*hw,hw+1,ST[i],i);for(const s of stacks)s();
  R(0,b,W,3,'#00000055');lamp={x:Math.round(W*.44),y:roadY-222};lampPost(lamp.x,roadY-3,242);lamp.y=roadY-226;
  const shape=mk(190,96);g=shape.getContext('2d');for(let i=0;i<9;i++)R(4+Math.abs(i-4)*4,79+i,182-Math.abs(i-4)*8,1,'#07090f');g.drawImage(drawCab(),0,0);g=front.getContext('2d');g.drawImage(shape,cx,cy);
  glows.push(()=>{R(cx+84,cy+1,25,6,'#e5821f');R(cx+86,cy+2,21,4,'#ffc766');R(cx+90,cy+3,13,2,'#fff3c8');R(cx+4,cy+50,3,8,'#fff6d8');R(cx+180,cy+49,3,8,'#e8412f')});
  // light: a dark blue night, then warm pools multiplied into the paint
  const lm=mk(W,H),L=lm.getContext('2d');L.fillStyle='rgb(62,74,104)';L.fillRect(0,0,W,H);L.globalCompositeOperation='lighter';
  for(const l of lights)pool(L,...l);pool(L,lamp.x,lamp.y+18,250,'255,150,72',1);pool(L,lamp.x+4,lamp.y+10,120,'255,176,100',.6);pool(L,lamp.x,roadY,170,'255,150,74',.75,.42);pool(L,cx-34,cy+62,80,'255,232,180',.9,.55);pool(L,cx+188,cy+56,36,'255,60,40',.6);pool(L,W*.97,b-100,190,'255,150,76',.4);
  const lit=mk(W,H),T=lit.getContext('2d');T.drawImage(front,0,0);T.globalCompositeOperation='multiply';T.drawImage(lm,0,0);T.globalCompositeOperation='destination-in';T.drawImage(front,0,0);T.globalCompositeOperation='source-over';
  front=lit;g=T;seed=77;for(const q of glows)q();
  g.globalCompositeOperation='source-atop';for(const h of halos)pool(g,h[0],h[1],h[2]*1.5,'255,150,64',.34);pool(g,lamp.x,lamp.y+18,150,'255,154,74',.3);g.globalCompositeOperation='source-over';
  base=mk(W,H);g=base.getContext('2d');g.drawImage(back,0,0);g.drawImage(front,0,0);
  cab=shape;g=cab.getContext('2d');g.globalCompositeOperation='source-in';g.drawImage(base,-cx,-cy);cab.x=cx;cab.y=cy;
  // puddles decide where the road mirrors the street
  const rh=H-roadY-1;refl=mk(W,rh);wet=mk(W,rh);{const x=wet.getContext('2d'),d=x.createImageData(W,wet.height),n=noise(64,5),m=noise(256,9);for(let j=0;j<wet.height;j++)for(let i=0;i<W;i++){const v=n(i*.018,j*.07)*.7+m(i*.09,j*.35)*.3;d.data[(j*W+i)*4+3]=255*(.34+.62*Math.max(0,Math.min(1,(v-.38)/.22)))}x.putImageData(d,0,0)}
  valley=fogTile(320,120,[104,116,150],y=>Math.sin(y*Math.PI)**1.2,31,.4);mist=fogTile(320,120,[126,132,156],y=>Math.sin(y*Math.PI)**1.5,47,.42);
  // out-of-focus branches close to us
  g=near.getContext('2d');seed=31;const nw=near.width,nh=near.height;for(let i=0;i<nw*5;i++){const q=rnd(),x=q*nw*.33,lim=nh*(.16*(1-q)**.8+.03)*(1+Math.sin(q*15)*.3);g.globalAlpha=.5;disc(Math.round(x),Math.round(rnd()*lim),1+Math.floor(rnd()*2),rnd()<.5?'#080c12':'#121b1c')}g.globalAlpha=1;
  drops=Array.from({length:Math.round(W*H/1900)},()=>({x:Math.random()*W*1.1,y:Math.random()*H,z:.35+Math.random()*.65}));draw(performance.now())}

function drift(G,t,x,y,w,h,a){x=((x%w)+w)%w;G.globalAlpha=a;for(let q=x-w;q<G.canvas.width;q+=w)G.drawImage(t,q,y,w,h)}
function draw(t){const dt=calm.matches?0:Math.min(50,t-last)/1000;last=t;const m=calm.matches?20:t/1000;
  out.globalAlpha=1;out.drawImage(back,0,0);
  // clock face, small in the distance
  {const{x,y,r}=clock,d=new Date,mi=d.getMinutes(),hr=d.getHours()%12+mi/60;g=out;disc(x,y,r,'#8b6a3f');disc(x,y,r-1,'#f3cf8a');disc(x,y,r-2,'#fff0c6');for(let i=0;i<12;i++){const a=i*Math.PI/6;R(x+Math.sin(a)*(r-3),y-Math.cos(a)*(r-2),1,1,i%3?'#b08a55':'#3b2c22')}
    const hand=(a,l,w)=>line(x,y,x+Math.sin(a)*l,y-Math.cos(a)*l,'#17151f',w);hand(hr*Math.PI/6,4,2);hand(mi*Math.PI/30,7,1);
    // red warning lights blink on the tall towers
    beacons.forEach((q,i)=>{const v=calm.matches?1:Math.max(0,Math.sin(m*2.1+i*1.7));if(v>.3){R(q[0],q[1],1,1,'#ff5442');orb(out,q[0],q[1],6,'255,70,50',v*.6)}})}
  // mist rolls through the valley, smoke leaves the chimneys
  const vh=b-H*.36;drift(out,valley,m*4,H*.46,W*.9,vh,.42);drift(out,valley,-m*2.4+200,H*.5,W*.7,vh*.75,.6);
  for(const p of puffs)for(let i=0;i<9;i++){const q=(m*.085+i/9)%1;orb(out,p.x+q*70+Math.sin(q*7+m*.4)*5,p.y-q*62,4+q*21,'122,126,146',.3*(1-q)*Math.min(1,q*7))}
  out.globalAlpha=1;out.drawImage(front,0,0);
  // the wet road mirrors the street
  const X=refl.getContext('2d'),rh=refl.height;X.globalCompositeOperation='copy';X.fillStyle='rgba(0,0,0,0)';X.fillRect(0,0,1,1);X.globalCompositeOperation='source-over';
  for(let r=0;r<rh;r++){const sy=roadY-7-r*2.7;if(sy<0)break;const o=Math.round(Math.sin(r*.55+m*1.6)*1.3+Math.sin(r*.17-m*.9)*(1+r*.025));X.globalAlpha=(r%5===4?.42:.72)*(1-r/rh*.35);X.drawImage(base,0,sy,W,1,o,r,W,1)}
  X.globalAlpha=1;X.globalCompositeOperation='destination-in';X.drawImage(wet,0,0);out.globalAlpha=.72;out.drawImage(refl,0,roadY+1);out.globalAlpha=1;
  out.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const q=[[lamp.x,.34,13],[cab.x+2,.3,9],[cab.x+182,.2,6]][i];for(let j=6;j<rh;j+=2){const w=q[2]*(.55+.45*Math.sin(j*.9+m*2.1+i))*(1-j/rh*.4);out.globalAlpha=q[1]*(1-j/rh)*(j%6?1:.4);out.fillStyle=i===2?'#c02a1c':i?'#cdb98c':'#e2812f';out.fillRect(Math.round(q[0]-w+Math.sin(j*.4+m)*2),roadY+j,Math.round(w*2),1)}}
  out.globalCompositeOperation='source-over';out.globalAlpha=1;out.drawImage(cab,cab.x,cab.y);
  // drizzle, brighter where it falls through lamplight
  for(const p of drops){p.y+=(190+p.z*250)*dt;p.x-=(22+p.z*28)*dt;const floor=roadY-28+p.z*(H-roadY+24);
    if(p.y>floor){if(p.z>.55&&splash.length<70)splash.push({x:p.x,y:floor,a:0});p.y=-10-Math.random()*50;p.x=Math.random()*W*1.12}
    const n=Math.max(0,1-Math.hypot(p.x-lamp.x,(p.y-lamp.y-18)*.8)/135),l=Math.round(3+p.z*6),x=Math.round(p.x),y=Math.round(p.y);out.globalAlpha=.07+p.z*.17+n*.5;out.fillStyle=n>.08?'#ffd49a':'#a5b3d2';out.fillRect(x,y,1,l);out.fillRect(x+1,y-l,1,l)}
  out.fillStyle='#b9c3dc';splash=splash.filter(s=>(s.a+=dt*5)<1);for(const s of splash){out.globalAlpha=.5*(1-s.a);const q=Math.round(1+s.a*4),x=Math.round(s.x),y=Math.round(s.y);out.fillRect(x-q,y,2,1);out.fillRect(x+q-1,y,2,1);if(s.a<.35)out.fillRect(x,y-1,1,2)}
  out.globalAlpha=1;
  // soft light and fog, over the pixels
  if(odd++%2&&!calm.matches)return;const q=1/3,aw=air.width;A.setTransform(1,0,0,1,0,0);A.globalAlpha=1;A.clearRect(0,0,aw,air.height);
  drift(A,mist,m*2.6,(roadY-105)*q,aw*1.1,150*q,.36);drift(A,mist,-m*1.5+90,(roadY-40)*q,aw*.8,110*q,.2);A.globalAlpha=1;
  const br=1+Math.sin(m*1.3)*.03+Math.sin(m*6.7)*.012;orb(A,lamp.x*q,(lamp.y+18)*q,205*q,'255,158,82',.46*br);orb(A,lamp.x*q,(lamp.y+18)*q,58*q,'255,206,140',.5*br);
  A.save();A.globalCompositeOperation='lighter';A.beginPath();A.moveTo((lamp.x-8)*q,(lamp.y+30)*q);A.lineTo((lamp.x+9)*q,(lamp.y+30)*q);A.lineTo((lamp.x+105)*q,(roadY+14)*q);A.lineTo((lamp.x-105)*q,(roadY+14)*q);A.closePath();A.clip();orb(A,lamp.x*q,(lamp.y+30)*q,230*q,'255,150,78',.13);A.restore();
  for(const h of halos)orb(A,h[0]*q,h[1]*q,h[2]*q,'255,160,84',h[3]);orb(A,(cab.x+4)*q,(cab.y+54)*q,42*q,'255,238,196',.6);orb(A,(cab.x-40)*q,(cab.y+60)*q,95*q,'255,232,180',.2,.4);orb(A,(cab.x+97)*q,(cab.y+4)*q,30*q,'255,164,70',.42);orb(A,(cab.x+182)*q,(cab.y+53)*q,20*q,'255,60,40',.4);orb(A,clock.x*q,clock.y*q,32*q,'255,206,140',.34)}
// on a slower device, draw every other frame so it stays steady
let avg=16,prev=0,skip=0;
const loop=t=>{raf=0;if(!running)return;if(prev&&t-prev<200)avg+=(t-prev-avg)*.05;prev=t;if(avg>24)skip=1;if(!skip||(loop.n=!loop.n))draw(t);if(!calm.matches)raf=requestAnimationFrame(loop);else setTimeout(()=>play(running),15000)};
function play(on){running=on;if(on&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{build();dispatchEvent(new Event('scene-resized'))},120)});
build();play(true);
window.Scene={play,snapshot(c){c.width=Math.round(W/3);c.height=Math.round(H/3);const G=c.getContext('2d');for(const l of[cv,near,air])G.drawImage(l,0,0,c.width,c.height)}};
}
