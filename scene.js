// The London street, on a hill above the city. Everything is drawn in code.
// One pixel grid for the whole picture, about 820 pixels tall. Nothing is painted in bigger blocks than anything else.
// Back to front: sky > far towers > landmarks > Westminster > mist > park and houses > cab > rain, then soft light on top.
{
const $c=i=>document.getElementById(i),cv=$c('scene'),out=cv.getContext('2d'),air=$c('air'),A=air.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let X0=0,X1,tall=false,W,H,g,seed=1,back,front,base,roadY,b,sy,lights=[],glows=[],halos=[],stacks=[],drops=[],splash=[],puffs=[],beacons=[],blocks=[],air0,skyPx,eye,flag,flagC,doors=[],folk=[],lightMap,lampFront,clock,lamp,cab,tree,treeMask,refl,wet,valley,mist,grainT,running=true,last=0,raf=0,odd=0;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ri=(p,q)=>p+Math.floor(rnd()*(q-p+1)),m=v=>Math.round(v*1.5);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(p,q,t)=>{p=hex(p);q=hex(q);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,'0')).join('')};
function poly(p,c){let a=1e9,z=-1e9;for(const q of p){a=Math.min(a,q[1]);z=Math.max(z,q[1])}
  for(let y=Math.floor(a);y<z;y++){const xs=[];p.forEach((q,i)=>{const n=p[(i+1)%p.length],k=y+.5;if((q[1]<=k)!==(n[1]<=k))xs.push(q[0]+(k-q[1])/(n[1]-q[1])*(n[0]-q[0]))});
    xs.sort((k,n)=>k-n);for(let i=0;i+1<xs.length;i+=2){const w=Math.round(xs[i+1])-Math.round(xs[i]);if(w>0)R(xs[i],y,w,1,c)}}}
function disc(x,y,r,c){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6));R(x-w,y+j,w*2+1,1,c)}}
function line(x0,y0,x1,y1,c,t=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1));g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n-(t-1)/2),Math.round(y0+(y1-y0)*i/n-(t-1)/2),t,t)}
function arc(x,y,r,a0,a1,c,t=1,r1=r){const n=Math.ceil(Math.abs(a1-a0)*Math.max(r,r1)*1.3);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,q=r+(r1-r)*i/n;R(x+Math.cos(a)*q,y+Math.sin(a)*q,t,t,c)}}
// a smooth pool of light
function pool(G,x,y,r,c,a,s=1){G.save();G.translate(x,y);G.scale(1,s);const q=G.createRadialGradient(0,0,0,0,0,r);for(const[k,v]of[[0,1],[.12,.74],[.3,.4],[.55,.15],[.8,.035],[1,0]])q.addColorStop(k,`rgba(${c},${v*a})`);G.fillStyle=q;G.fillRect(-r,-r,r*2,r*2);G.restore()}
const orbs={};
function orb(G,x,y,r,c,a,s=1){const o=orbs[c]??=(()=>{const q=mk(128,128);pool(q.getContext('2d'),64,64,64,c,1);return q})();G.globalAlpha=Math.min(1,a);G.drawImage(o,x-r,y-r*s,r*2,r*2*s);G.globalAlpha=1}
function vert(G,y0,y1,stops,x=0,w=G.canvas.width){const q=G.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>q.addColorStop(i/(stops.length-1),s));G.fillStyle=q;G.fillRect(x,y0,w,y1-y0)}
function horiz(G,x0,x1,stops,y,h){const q=G.createLinearGradient(x0,0,x1,0);stops.forEach((s,i)=>q.addColorStop(i/(stops.length-1),s));G.fillStyle=q;G.fillRect(x0,y,x1-x0,h)}
// cloudy noise that repeats sideways
function noise(px,s){const v=new Map,at=(i,j)=>{i=((i%px)+px)%px;const k=i+j*997+s*7919;if(!v.has(k)){const q=Math.sin(k*127.1)*43758.5453;v.set(k,q-Math.floor(q))}return v.get(k)},f=t=>t*t*(3-2*t);
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=f(x-i),w=f(y-j);return(at(i,j)*(1-u)+at(i+1,j)*u)*(1-w)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*w}}
function fogTile(w,h,c,shape,s,cut=.36){const o=mk(w,h),x=o.getContext('2d'),d=x.createImageData(w,h),n=[4,8,16,32].map((p,i)=>noise(p,s+i));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=0;n.forEach((f,k)=>v+=f(i/w*(4<<k),j/w*(9<<k))*[.5,.27,.15,.08][k]);const a=Math.max(0,Math.min(1,(v-cut)/.38))*shape(j/h),q=(j*w+i)*4;d.data[q]=c[0];d.data[q+1]=c[1];d.data[q+2]=c[2];d.data[q+3]=a*255}
  x.putImageData(d,0,0);return o}
// fine weathering, one pixel at a time: soft stains plus grit
function grain(x,y,w,h,a=1){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  if(!grainT){grainT=mk(512,512);const q=grainT.getContext('2d'),d=q.createImageData(512,512),n=noise(16,3),k=noise(64,8),e=noise(128,13);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const v=n(i/32,j/52)*.5+k(i/8,j/13)*.3+e(i/4,j/4)*.2-.5+(rnd()-.5)*.3,p=(j*512+i)*4;d.data[p]=d.data[p+1]=d.data[p+2]=v>0?255:0;d.data[p+3]=Math.min(1,Math.abs(v)*(v>0?.55:1.15))*255}q.putImageData(d,0,0)}
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha=a;for(let i=x-(x%512);i<x+w;i+=512)for(let j=y-(y%512);j<y+h;j+=512)g.drawImage(grainT,i,j);g.restore()}

/* ---------- the skyline ---------- */
const HAZE='#3b4562';
function sky(){vert(g,0,sy+20,['#05080f','#080d1b','#0f1730','#1c2543','#323857','#51495c','#6a5358']);R(0,sy+20,W,H,'#3b3f55');
  for(let i=0;i<W*.12;i++)R(rnd()*W,rnd()*H*.24,1,1,rnd()<.25?'#8a96be':'#3a466c');
  g.imageSmoothingEnabled=true;const c=fogTile(256,150,[86,94,124],y=>Math.sin(Math.min(1,y*1.05)*Math.PI)**1.3,3,.42);g.globalAlpha=.5;g.drawImage(c,0,0,W*1.3,sy);
  const d=fogTile(256,150,[7,10,20],y=>1-y*.8,11,.44);g.globalAlpha=.75;g.drawImage(d,0,0,W*1.1,sy*.75);g.globalAlpha=1}
// draw something on its own sheet, then sink it into the haze by distance
function haze(top,bottom,c){g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,sy-330,0,sy);q.addColorStop(0,`rgba(${c},${top})`);q.addColorStop(.55,`rgba(${c},${top+(bottom-top)*.35})`);q.addColorStop(1,`rgba(${c},${bottom})`);g.fillStyle=q;g.fillRect(0,0,W,H)}
function sheet(top,bottom,fn,c='58,68,98'){const o=mk(W,H),G=g;air0=[top,bottom,c.split(',').map(Number)];g=o.getContext('2d');fn();haze(top,bottom,c);g=G;g.drawImage(o,0,0)}
// the colour a painted pixel ends up at height y once haze and valley fog are over it
function hazed(c,y,[top,bottom,f]){const t=(y+.5-sy+330)/330,mid=top+(bottom-top)*.35,a=t<.55?top+(mid-top)*Math.max(0,t)/.55:mid+(bottom-mid)*(t-.55)/.45,u=Math.max(0,(y+.5-sy+60)/90);return hex(c).map((v,i)=>{v+=(f[i]-v)*a;return v+([92,88,108][i]-v)*.5*u})}
const FOG=['rgba(84,84,110,0)','rgba(92,88,108,.5)']
// a tower built floor by floor. shape(t,row) gives its left and right edge on each row
function tower(x,h,shape,o={}){x=Math.round(x);const{l='#36435f',r='#1a2236',split=.62,lit=.3,step=4,edge='#7d8bad',warm=.75,rib=0}=o;let on=[],unit=[];const block={units:[],air:air0};blocks.push(block);
  for(let j=0;j<h;j++){const[p,q]=shape(j/h,j).map(Math.round),y=sy-h+j,s=Math.round(p+(q-p)*split),v=j/h;if(q<=p)continue;
    R(x+p,y,s-p,1,mix(l,'#1b2338',v*.6));if(q>s)R(x+s,y,q-s,1,mix(r,'#101626',v*.5));R(x+p,y,1,1,edge);R(x+q-1,y,1,1,mix(r,edge,.35));if(q>s&&s>p)R(x+s,y,1,1,mix(l,edge,.25));
    const f=j%step;if(f===0){R(x+p+1,y,q-p-2,1,mix(l,'#0c1120',.55));on=[];let cur=null,run=0,state=rnd()<lit;for(let i=0;i<q-p+20;i++){if(run--<=0){state=rnd()<lit;run=ri(1,5);cur=null}unit[i]=state?cur??=(block.units.push(cur={px:[]}),cur):null;on[i]=state?(rnd()<warm?(rnd()<.6?'#dba05c':'#f2cd8d'):'#a9c0dc'):0}}
    else if(f<step-1&&j>5)for(let i=p+2,k=0;i<q-2;i+=2,k++)if(on[k]){const c=i>s?mix(on[k],r,.35):on[k];R(x+i,y,1,1,c);unit[k].px.push([x+i,y,c,i>s?mix(r,'#101626',v*.5):mix(l,'#1b2338',v*.6)])}
    if(rib)for(let i=p+rib;i<q-1;i+=rib)R(x+i,y,1,1,mix(l,edge,i<s?.22:.06))}}
const slab=(x,w,h,o)=>tower(x,h,()=>[0,w],o),at=f=>Math.round(W*f);
function mast(x,y,h){R(x,y-h,1,h,'#8b97b6');for(let i=4;i<h;i+=5)R(x-1,y-h+i,3,1,'#6b7796');beacons.push([x,y-h-1])}
function skyline(){beacons.length=0;blocks.length=0;
  // furthest: Canary Wharf, and the mass of the City and South Bank behind everything
  sheet(.5,.82,()=>{for(let x=-6;x<W*.54;){const w=ri(12,30),c=x/W,h=(c<.29?ri(56,128):ri(34,74));slab(x,w,h,{lit:.2,step:rnd()<.5?3:4,rib:rnd()<.5?4:0});if(rnd()<.3)R(x+w*.4,sy-h-6,w*.3,6,'#28324c');x+=w+ri(-6,5)}
    const x=at(.026);slab(x-34,20,82,{lit:.32});slab(x+15,20,86,{lit:.32});slab(x-12,25,112,{lit:.36,rib:4});for(let j=0;j<15;j++)R(x-12+j*.85,sy-113-j,25-j*1.7,1,j%3?'#7a88a8':'#5b6888');beacons.push([x,sy-130]);slab(x+37,14,62,{lit:.25})});
  // the City, overlapping itself: Salesforce, 22 Bishopsgate, the Cheesegrater, the Gherkin, the Walkie-Talkie
  sheet(.2,.6,()=>{let x=at(.099);slab(x-16,32,188,{lit:.3,rib:4,l:'#3b4865'});R(x-16,sy-191,32,3,'#7584a5');slab(x-9,20,206,{lit:.12,split:.5});mast(x+7,sy-204,44);
    x=at(.163);tower(x,248,(t,j)=>[-26+(j<9?5:0),27-(j<9?0:j<22?0:0)],{lit:.34,rib:6,split:.36,l:'#40506f'});for(const[i,h]of[[-14,234],[2,241],[14,228]])R(x+i,sy-h,1,h,'#667597');R(x-21,sy-250,48,2,'#8593b2');mast(x-10,sy-250,10);
    x=at(.198);tower(x,214,t=>[-18,-9+t*47],{lit:.3,split:.16,step:4,l:'#2c3853',r:'#3a4866'});for(let k=0;k<7;k++){const y0=sy-214+k*30.5;line(x-9+k*6.7,y0,x-16,y0+30,'#5f6e90');line(x-16,y0,x-9+(k+1)*6.7,y0+30,'#5f6e90');R(x-15,y0+30,6+(k+1)*6.7,1,'#7583a4')}line(x-9,sy-214,x+38,sy,'#93a1c0');
  });
  sheet(.14,.56,()=>{let x=at(.129);const gh=172,gw=t=>23*Math.sin(Math.min(1,.04+t*1.04)**.72*Math.PI*.64);
    tower(x,gh,t=>{const w=gw(t);return[-w,w+1]},{lit:.12,split:.66,step:3,l:'#394a66',r:'#1d273d'});
    for(let j=6;j<gh;j++){const w=gw(j/gh),y=sy-gh+j;for(let k=0;k<7;k++)for(const d of[1,-1]){const a=k/7*Math.PI*2+d*j*.031,c=Math.cos(a);if(Math.sin(a)>0)R(x+c*w,y,1,1,k%2&&d>0?'#0f1526':'#7f90b2')}}
    for(let j=0;j<9;j++)R(x-gw(j/gh),sy-gh+j,gw(j/gh)*2+1,1,mix('#c7d3ea','#4a5a7a',j/9));beacons.push([x,sy-gh-2]);
    x=at(.234);const wh=156,ww=t=>25+(1-t)**1.6*9;tower(x,wh,(t,j)=>{const w=ww(t),c=j<8?(8-j)*.9:0;return[-w+c,w-c*.4]},{lit:.36,split:.7,rib:5,l:'#3c4a69'});for(let i=-30;i<31;i++)R(x+i,sy-wh+4+Math.round((i/30)**2*4),1,2,rnd()<.8?'#ffd9a0':'#c99a62');for(let j=16;j<wh;j+=1){const w=ww(j/wh);for(const k of[-.6,-.2,.2])R(x+w*k,sy-wh+j,1,1,'#6c7b9c')}});
  // the Shard behind St Paul's, the Eye, the BT Tower
  sheet(.1,.5,()=>{let x=at(tall?.326:.301);const h=306;tower(x,h,(t,j)=>[-2-t*33,3+t*35],{lit:.22,split:.56,step:4,l:'#42536f',r:'#24304a',warm:.55});
    for(const k of[-.55,-.1,.42])line(x+k*4,sy-h+14,x+k*62,sy,'#6b7c9e');for(let j=0;j<30;j++){const w=2+j*.115;R(x-w,sy-h-6+j,w*.8,1,mix('#e8f0ff','#5b6c8e',j/30));R(x+1,sy-h-(j<4?0:2)+j,w,1,mix('#cbd9f2','#4a5a7a',j/30))}line(x-3,sy-h-10,x-4,sy-h+8,'#dfe9ff');line(x+3,sy-h-4,x+4,sy-h+10,'#dfe9ff');pool(g,x,sy-h+8,34,'190,212,255',.4);beacons.push([x-3,sy-h-12])});
  vert(g,sy-60,sy+30,FOG);
  // everything from here on stands in front of the Eye
  const G=g,fl=mk(W,H);g=fl.getContext('2d');eye={x:at(.346),r:67,frames:[]};eye.y=sy-eye.r-17;
  sheet(.08,.46,()=>{const{x,y}=eye;line(x,y,x-27,sy+4,'#8c99b8',2);line(x,y,x+25,sy+4,'#6c7999',2);disc(x,y,3,'#a7b1ca');disc(x,y,1,'#e8edf8')});
  sheet(.1,.42,()=>{const x=at(.322),h=206;for(let j=60;j<h;j++){const y=sy-h+j;R(x-6,y,12,1,'#313d59');R(x-6,y,2,1,'#7d8bad');R(x+3,y,3,1,'#1a2236');if(j%5===0)R(x-6,y,12,1,'#1c2540');else if(j%5<3&&rnd()<.4)R(x-3+ri(0,5),y,1,1,'#d9a565')}
    for(let k=0;k<7;k++){const y=sy-h+27+k*5;R(x-10,y,20,2,'#74829f');R(x-10,y+2,20,3,'#232d47');R(x-10,y,1,2,'#aab5cd');if(k%2)for(const e of[-8,-2,4]){disc(x+e+1,y+3,1,'#9aa7c2')}}
    R(x-11,sy-h+12,22,14,'#2a3550');R(x-11,sy-h+12,22,1,'#93a0bd');for(let i=-10;i<10;i++)R(x+i,sy-h+15,1,7,i%4===3?'#56305a':mix('#64b4e0','#e0669a',(i+10)/20));R(x-11,sy-h+23,22,1,'#7f8cab');R(x-7,sy-h+4,14,8,'#38445f');R(x-7,sy-h+4,14,1,'#8794b3');R(x-3,sy-h-4,6,8,'#46526f');mast(x,sy-h-4,30);pool(g,x,sy-h+18,34,'214,120,180',.4)});
  sheet(.02,.36,()=>stPauls(at(.269)));
  // low rooftops tie the landmarks together
  sheet(.1,.3,()=>roofs(W*.02,W*.36,9),'44,54,82');
  sheet(.03,.26,()=>westminster(at(.382)));
  sheet(.02,.2,()=>roofs(-10,W*.53,4),'36,45,70');
  g.globalCompositeOperation='source-atop';vert(g,sy-60,sy+30,FOG);g=G;g.drawImage(fl,0,0);const e=eye.r+9;eye.front=mk(e*2,e*2);eye.front.getContext('2d').drawImage(fl,e-eye.x,e-eye.y);skyPx=null}
// one turn is 32 equal steps, so a couple of dozen pictures cover the whole rotation
const EYE=24;function wheel(k){return eye.frames[k]??=(()=>{const{x,y,r}=eye,e=r+9,o=mk(e*2,e*2),G=g,a0=k/EYE*Math.PI/16;g=o.getContext('2d');g.translate(e-x,e-y);
  for(let a=0;a<32;a++){const q=a0+a/16*Math.PI;line(x,y,x+Math.cos(q)*(r-3),y+Math.sin(q)*(r-3),'#434e70')}
  arc(x,y,r,0,6.284,'#b4a5c2');arc(x,y,r-3,0,6.284,'#666d90');for(let a=0;a<96;a++){const q=a0+a/48*Math.PI;line(x+Math.cos(q)*(r-3),y+Math.sin(q)*(r-3),x+Math.cos(q+.045)*r,y+Math.sin(q+.045)*r,'#837f9f')}
  for(let a=0;a<32;a++){const q=a0+a/16*Math.PI;R(x+Math.cos(q)*(r+3)-1,y+Math.sin(q)*(r+3)-2,4,4,'#8c5470')}
  haze(.08,.46,'58,68,98');vert(g,sy-60,sy+30,FOG,x-e,e*2);g=G;return o})()}
function drawEye(G,m){const{x,y,r,front}=eye,e=r+9,step=m/2.6*EYE,k=Math.floor(step)%EYE,turn=Math.floor(step/EYE),a0=k/EYE*Math.PI/16;G.drawImage(wheel(k),x-e,y-e);if(now.day>.01){G.globalAlpha=now.day;G.drawImage((eye.light??=[])[k]??=grade(wheel(k)),x-e,y-e);G.globalAlpha=1}g=G;
  for(let a=0;a<32;a++){const q=a0+a/16*Math.PI,id=((a-turn)%32+32)%32,v=.5+.5*Math.sin(m*1.7+id*2.4)*Math.sin(m*.63+id*1.3),X=x+Math.cos(q)*(r+3),Y=y+Math.sin(q)*(r+3);if(v<.3)continue;G.globalAlpha=Math.min(1,(v-.3)*2)*(1-.75*now.day);R(X-1,Y-2,4,4,'#d87a99');R(X,Y-1,2,2,id%4?'#ffc9d6':'#fff3e0');orb(G,X+1,Y,7,'255,120,160',(v-.3)*.55*(1-now.day))}
  G.globalAlpha=1;orb(G,x,y,r*1.5,'226,120,150',.12*(1-now.day));G.drawImage(front,x-e,y-e);if(now.day>.01){G.globalAlpha=now.day;G.drawImage(eye.frontD??=grade(front),x-e,y-e);G.globalAlpha=1}}
// office windows: now and then one goes out, and very rarely a whole building
let dark=[],nextOff=0,nextBlock=0;
function visible(u,b){return u.see??=(()=>{skyPx??=night.all.getContext('2d').getImageData(0,Math.max(0,sy-330),Math.ceil(W*.56),Math.min(sy,330));const top=Math.max(0,sy-330);return u.px.flatMap(([x,y,on,off])=>{const p=((y-top)*skyPx.width+x)*4;if(x<0||x>=skyPx.width||y<top||y>=sy)return[];return hazed(on,y,b.air).every((v,i)=>Math.abs(v-skyPx.data[p+i])<9)?[[x,y,`rgb(${hazed(off,y,b.air).map(Math.round)})`]]:[]})})()}
function twinkle(m){if(calm.matches)return;if(!nextBlock){nextOff=m+12;nextBlock=m+240+Math.random()*300}
  if(m>nextOff){nextOff=m+20+Math.random()*30;for(let i=0;i<12;i++){const b=blocks[Math.floor(Math.random()*blocks.length)],u=b.units[Math.floor(Math.random()*b.units.length)];if(u&&visible(u,b).length>1&&!dark.some(d=>d.u===u)){dark.push({u,px:u.see,a:m,z:m+14+Math.random()*30});break}}}
  if(m>nextBlock){nextBlock=m+600+Math.random()*600;const big=blocks.map(b=>[b,b.units.filter(u=>visible(u,b).length)]).filter(q=>q[1].length>24);if(big.length){const[,us]=big[Math.floor(Math.random()*big.length)],z=m+34+Math.random()*12;for(const u of us)if(!dark.some(d=>d.u===u))dark.push({u,px:u.see,a:m+Math.random()*8,z:z+Math.random()*12})}}
  dark=dark.filter(d=>m<d.z);if(now.day<.4)for(const d of dark){const v=Math.min(1,(m-d.a)/2.4,(d.z-m)/2.4);if(v<=0)continue;out.globalAlpha=v*(1-now.day*2.5);for(const[x,y,c]of d.px){out.fillStyle=c;out.fillRect(x,y,1,1)}}out.globalAlpha=1}
// the flag over Victoria Tower
function drawFlag(m){flagC??=(()=>{const o=mk(26,14),G=g;g=o.getContext('2d');for(let j=0;j<14;j++)for(let i=0;i<26;i++){const x=Math.abs(i-12.5),y=Math.abs(j-6.5),d=Math.min(Math.abs((i-12.5)/13-(j-6.5)/7),Math.abs((i-12.5)/13+(j-6.5)/7));R(i,j,1,1,x<1.6||y<1.6?'#c23b48':x<3||y<3?'#dcdbe4':d<.1?'#c23b48':d<.3?'#dcdbe4':'#2b478c')}g=G;return o})();
  for(let i=0;i<26;i++){const s=Math.sin(i*.34-m*2.6)*i/26;out.drawImage(flagC,i,0,1,14,flag.x+i,flag.y+Math.round(s*1.8+i*.06),1,14);if(s>.45){out.fillStyle='rgba(8,10,28,.28)';out.fillRect(flag.x+i,flag.y+Math.round(s*1.8+i*.06),1,14)}}}
function roofs(x0,x1,s){seed=s*991;for(let x=x0;x<x1;){const w=ri(24,52),h=ri(16,38),y=sy-h,c=['#232c43','#2a3249','#1e273d'][ri(0,2)];R(x,y,w,h+20,c);R(x+w*.7,y,w*.3,h+20,mix(c,'#0b0f1b',.4));const k=ri(7,13);poly([[x-1,y],[x+w+1,y],[x+w-6,y-k],[x+6,y-k]],mix(c,'#525e7c',.35));R(x+6,y-k,w-12,1,'#7b87a4');for(let i=3;i<k;i+=3)R(x+3,y-i,w-6,1,mix(c,'#0b0f1b',.25));for(const e of[.2,.7])if(rnd()<.8){R(x+w*e,y-k-7,6,10,mix(c,'#0b0f1b',.2));R(x+w*e,y-k-8,6,1,'#6c7793');R(x+w*e+1,y-k-10,1,2,'#6c7793');R(x+w*e+4,y-k-10,1,2,'#6c7793')}
    for(let j=y+4;j<sy+8;j+=8)for(let i=x+4;i<x+w-5;i+=7){R(i,j,3,5,'#121828');if(rnd()<.36){R(i,j,3,5,rnd()<.7?'#d9964b':'#f2cd8d');R(i+1,j,1,5,'#8b5a30')}}x+=w+ri(-3,2)}}
function stPauls(x){const L='#cdb893',M='#93836d',D='#4d4a55',N='#2a2c3a';
  R(x-54,sy-34,108,44,D);for(let i=-52;i<52;i+=8){R(x+i,sy-34,2,40,M);R(x+i,sy-34,1,40,L);R(x+i+4,sy-26,2,8,'#e3aa62');R(x+i+4,sy-12,2,8,N)}R(x-55,sy-36,110,2,L);R(x-55,sy-34,110,1,N);for(let i=-53;i<54;i+=4)R(x+i,sy-39,2,3,M);
  for(const e of[-46,34]){R(x+e,sy-66,13,34,M);R(x+e,sy-66,1,34,L);R(x+e+9,sy-66,4,34,D);R(x+e+4,sy-60,4,10,N);R(x+e+4,sy-47,4,8,'#e3aa62');R(x+e-1,sy-68,15,2,L);R(x+e+2,sy-78,9,10,M);for(let i=0;i<9;i+=2)R(x+e+2+i,sy-77,1,8,L);R(x+e+1,sy-79,11,1,L);for(let j=0;j<7;j++)R(x+e+3+j*.5,sy-80-j,7-j,1,'#75809c');R(x+e+6,sy-92,1,6,'#e2bd76')}
  R(x-26,sy-50,52,15,D);R(x-26,sy-51,52,1,L);R(x-22,sy-74,44,23,N);for(let i=-22;i<22;i+=4){R(x+i,sy-73,2,22,M);R(x+i,sy-73,1,22,L)}for(let i=-20;i<20;i+=4)R(x+i,sy-66,1,10,'#dfa059');R(x-24,sy-76,48,2,L);R(x-24,sy-52,48,1,L);R(x-20,sy-82,40,6,M);for(let i=-19;i<20;i+=5)R(x+i,sy-81,2,4,N);R(x-21,sy-83,42,1,L);
  for(let j=0;j<27;j++){const w=Math.sqrt(1-(j/28)**2)*20;R(x-w,sy-84-j,w*2,1,'#5d6984');for(let k=-6;k<=6;k++){const X=Math.sin(k/6.6*Math.PI/2)*w;R(x+X,sy-84-j,1,1,k<0?'#a7b0c4':'#3d4760')}R(x-w,sy-84-j,2,1,'#c5cad8')}
  R(x-5,sy-113,10,3,L);R(x-4,sy-123,8,10,M);for(let i=-4;i<4;i+=2)R(x+i,sy-122,1,9,L);R(x-5,sy-124,10,1,L);for(let j=0;j<6;j++)R(x-3+j*.5,sy-125-j,6-j,1,'#77829d');disc(x,sy-132,1,'#f0c878');R(x,sy-141,1,8,'#f0c878');R(x-2,sy-138,5,1,'#f0c878');pool(g,x,sy-70,76,'255,196,124',.16)}
function westminster(x){const y=sy+14,K1='#f1cf8b',L='#cfa566',M='#94713f',D='#5d4629',N='#2b2220',SL='#34405c',SH='#5a6a8c',SD='#222b42';
  // the palace runs away behind, with the Central Tower and Victoria Tower
  const px=x+20,pw=Math.max(110,at(.5)-x);
  const vx=Math.min(x+pw-31,x+128),vh=212;R(vx-20,y-vh,42,vh+4,M);horiz(g,vx-20,vx+22,['rgba(255,220,150,.2)','rgba(0,0,0,0)','rgba(10,8,16,.55)'],y-vh,vh+4);
  for(let j=9;j<vh;j+=6)for(let i=-17;i<20;i+=4)if((i+17)%16)R(vx+i,y-vh+j,1,4,D);for(const j of[20,72,124]){for(const e of[-12,3]){R(vx+e,y-vh+j,10,37,N);R(vx+e+1,y-vh+j+3,8,33,'#a87034');for(const q of[3,6])R(vx+e+q,y-vh+j+3,1,33,N);for(const q of[13,24])R(vx+e+1,y-vh+j+q,8,1,N);arc(vx+e+4.5,y-vh+j+4,4.5,Math.PI,6.283,L)}R(vx-20,y-vh+j+42,42,2,L);R(vx-20,y-vh+j+44,42,1,N);for(let i=-18;i<21;i+=3)R(vx+i,y-vh+j+46,1,2,L)}
  for(const e of[-23,17]){R(vx+e,y-vh-14,7,vh+18,M);R(vx+e,y-vh-14,2,vh+18,L);R(vx+e+5,y-vh-14,2,vh+18,D);for(let j=0;j<vh+12;j+=20)R(vx+e-1,y-vh-14+j,9,1,L);for(let j=0;j<15;j++)R(vx+e+j*.23,y-vh-15-j,7-j*.46,1,SL);R(vx+e+3,y-vh-34,1,5,K1)}for(let i=-15;i<17;i+=4)R(vx+i,y-vh-5,2,5,L);R(vx+1,y-vh-54,1,49,'#9aa3b8');R(vx,y-vh-55,3,1,K1);flag={x:vx+2,y:y-vh-53};
  const ct=x+66;for(let j=0;j<122;j++){const w=1+j*.115;R(ct-w,y-206+j,w*2,1,j%9?SL:SH);R(ct-w,y-206+j,1,1,SH)}R(ct-15,y-92,30,16,M);for(let i=-13;i<14;i+=4)R(ct+i,y-90,2,12,'#e0a052');for(const e of[-16,14]){R(ct+e,y-104,3,28,L);R(ct+e+1,y-109,1,5,K1)}
  R(px,y-78,pw,82,M);vert(g,y-78,y+4,['rgba(20,14,20,.25)','rgba(255,196,110,.16)'],px,pw);
  for(let i=0;i<pw;i+=14){const X=px+i;for(const[j,h]of[[68,14],[48,16],[26,20]]){for(const e of[4,9]){R(X+e,y-j,3,h,N);if(rnd()<.62){R(X+e,y-j+1,3,h-1,rnd()<.7?'#e2a254':'#f6d596');R(X+e+1,y-j+1,1,h-1,'#8f5f30')}R(X+e+1,y-j-1,1,1,L)}R(X+3,y-j+h+1,10,1,L);for(let q=3;q<13;q+=2)R(X+q,y-j+h+2,1,1,D)}
    R(X,y-82,3,86,L);R(X+2,y-82,1,86,D);R(X,y-90,3,8,M);R(X+1,y-96,1,6,K1);for(let q=4;q<14;q+=3)R(X+q,y-81,2,3,L)}
  poly([[px,y-82],[px+pw,y-82],[px+pw,y-96],[px+4,y-96]],SL);for(let i=0;i<pw;i+=4)R(px+i+4,y-96,1,13,SD);R(px+4,y-97,pw,1,SH);for(let i=10;i<pw;i+=28){R(px+i,y-104,5,9,M);R(px+i,y-105,5,1,L)}
  // Elizabeth Tower, to its true proportions
  const T=y-168;R(x-20,T,41,172,M);
  for(let i=-15;i<16;i++){const k=(i+15)%6;R(x+i,T,1,172,k===0?L:k===1?M:k===2||k===4?N:k===3?'#6f5531':D)}
  for(let j=0;j<168;j+=21){R(x-20,T+j,41,3,M);R(x-20,T+j,41,1,K1);R(x-20,T+j+3,41,1,N);for(let i=-14;i<15;i+=3){R(x+i,T+j+5,2,2,L);R(x+i,T+j+7,1,1,N)}for(let i=-15;i<15;i+=6)R(x+i+2,T+j+8,3,1,L)}
  for(let j=14;j<160;j+=42){R(x-1,T+j,3,9,N);R(x,T+j+1,1,7,'#e8ad5c')}
  for(const e of[-21,16]){R(x+e,T,6,172,M);R(x+e,T,1,172,K1);R(x+e+1,T,1,172,L);R(x+e+4,T,2,172,D);for(let j=10;j<172;j+=21){R(x+e-1,T+j-10,8,2,L);R(x+e+2,T+j,1,8,N)}}
  // clock stage
  const c=T-18;for(const[w,j]of[[42,0],[45,-2],[48,-4]])R(x-w/2+.5,T+j-1,w,2,j===-2?M:L);R(x-23,c-17,47,33,M);for(const e of[-24,20]){R(x+e,c-19,5,36,L);R(x+e,c-19,1,36,K1);R(x+e+4,c-19,1,36,D)}
  R(x-17,c-17,35,34,'#1d1a22');for(const X of[-1,1])for(const Y of[-1,1]){R(x+X*14-1,c+Y*14-1,3,3,K1);R(x+X*14-(X>0?3:-2),c+Y*14,2,1,L);R(x+X*14,c+Y*14-(Y>0?3:-2),1,2,L)}
  R(x-24,c+16,49,2,K1);for(let i=-22;i<23;i+=2)R(x+i,c+18,1,1,N);R(x-25,c-20,51,2,K1);R(x-24,c-18,49,1,N);
  // belfry
  R(x-21,c-42,43,22,D);for(let k=0;k<7;k++){const X=x-19+k*6;R(X,c-37,3,16,'#ffd58a');R(X+1,c-38,1,1,'#ffd58a');R(X,c-26,3,5,'#e09a48');R(X-1,c-36,1,15,L);R(X+3,c-36,1,15,N);R(X-1,c-40,5,1,L)}R(x-24,c-44,49,2,K1);R(x-23,c-42,47,1,N);for(let i=-22;i<23;i+=3){R(x+i,c-47,2,3,L);R(x+i,c-48,1,1,K1)}
  for(const e of[-25,22]){R(x+e,c-52,4,34,M);R(x+e,c-52,1,34,K1);R(x+e+3,c-52,1,34,D);for(let j=0;j<9;j++)R(x+e+j*.2,c-53-j,4-j*.4,1,j%3?SL:SH);R(x+e+1,c-68,1,6,K1);R(x+e,c-65,3,1,K1)}
  // roofs, lantern and spire
  for(let j=0;j<32;j++){const w=21-j*.4-Math.sin(j/32*Math.PI)*1.6;R(x-w,c-48-j,w*2+1,1,j%4===3?SD:SL);R(x-w,c-48-j,2,1,SH);R(x+w*.45,c-48-j,w*.55+1,1,j%4===3?'#1a2236':'#2a344e');if(j%4!==3)for(let i=-w+3+(j%8>3?2:0);i<w-1;i+=4)R(x+i,c-48-j,1,1,SD)}
  for(const[n,j,s]of[[5,8,8],[3,21,8]])for(let k=0;k<n;k++){const X=x+(k-(n-1)/2)*s;R(X-1,c-48-j,3,5,'#ffcf82');R(X-2,c-49-j,5,1,K1);R(X,c-51-j,1,2,K1)}
  R(x-10,c-81,21,2,K1);R(x-8,c-92,17,11,D);for(let k=0;k<5;k++){R(x-7+k*3,c-91,2,10,'#ffd58a');R(x-7+k*3,c-84,2,3,'#d48f42')}R(x-10,c-94,21,2,K1);for(let i=-9;i<10;i+=3)R(x+i,c-96,1,2,L);for(const e of[-10,10])R(x+e,c-100,1,8,K1);
  for(let j=0;j<44;j++){const w=(1-j/44)**1.12*8;R(x-w,c-95-j,w*2+1,1,j%5===4?SD:SL);R(x-w,c-95-j,1,1,SH);R(x+w*.4,c-95-j,w*.6+1,1,'#27314a')}for(const[e,j]of[[-3,9],[3,9],[0,18]]){R(x+e,c-95-j,1,3,'#ffcf82');R(x+e-1,c-96-j,3,1,L)}
  disc(x,c-140,1,K1);R(x,c-154,1,14,K1);R(x-3,c-149,7,1,K1);R(x-2,c-146,5,1,L);R(x-1,c-151,3,1,L);
  // floodlit from below left, so it turns in the round
  g.globalCompositeOperation='source-atop';horiz(g,x-25,x+26,['rgba(255,226,160,.12)','rgba(0,0,0,0)','rgba(12,10,20,.2)','rgba(10,9,20,.52)'],c-96,y-c+96);g.globalCompositeOperation='source-over';
  clock={x,y:c,r:13}}

/* ---------- park ---------- */
const K='#0d1019',KL='#444d66',KM='#232838';
const LEAF=['#101c19','#1b302a','#2b4838','#4d6a47','#72895a'],FAR=['#151d2c','#1d2839','#283547','#364553','#465562'];
function branch(x,y,a,l,t,d,tips,c){const n=Math.ceil(l),bend=(rnd()-.5)*.5;let X=x,Y=y;for(let i=0;i<=n;i++){const q=i/n,w=Math.max(1,Math.round(t*(1-q*.36))),A2=a+bend*q;X+=Math.cos(A2);Y+=Math.sin(A2);R(X-w/2,Y-w/2,w,w,c[0]);if(w>3){R(X+w/2-1,Y-w/2,1,w,c[1]);if(w>6&&rnd()<.5)R(X-w/2+rnd()*w,Y,1,ri(2,5),rnd()<.5?c[2]:c[1])}}
  if(d<=0||t<1.4){tips.push([X,Y]);return}const k=t>10?3:2;for(let i=0;i<k;i++)branch(X,Y,a+bend+(i-(k-1)/2)*(.6+rnd()*.35)+(rnd()-.5)*.3,l*(.68+rnd()*.17),t*.62,d-1,tips,c);if(d<3)tips.push([X,Y])}
function foliage(tips,r,p,den=.6,flat=.74){for(const[x,y]of tips)for(let i=0;i<r*r*den;i++){const q=rnd()*6.283,d=Math.sqrt(rnd())*r,X=Math.cos(q)*d,Y=Math.sin(q)*d*flat,v=(X*.5-Y*.85)/r+(rnd()-.5)*.8;const c=p[v>.72?4:v>.42?3:v>.05?2:v>-.4?1:0];R(x+X,y+Y,1,1,c);if(rnd()<.45)R(x+X+1,y+Y+(rnd()<.5?0:1),1,1,c)}}
// a full round crown: overlapping clumps, lit from the upper right
function crown(x,y,w,h,p,n=16){const cl=[];for(let i=0;i<n;i++){const a=rnd()*6.283,d=Math.sqrt(rnd());cl.push([x+Math.cos(a)*d*w*.72,y+Math.sin(a)*d*h*.66,(.3+rnd()*.2)*Math.min(w,h)])}cl.sort((a,c)=>a[1]-c[1]);for(const[X,Y,r]of cl){for(let j=-r*.8;j<=r*.8;j++){const q=Math.sqrt(Math.max(0,1-(j/(r*.82))**2))*r*(.86+rnd()*.12);R(X-q,Y+j,q*2,1,p[0])}foliage([[X,Y]],r,p,1.5,.84)}}
function park(half,gx){
  const top=b-62;seed=5150;
  // distant trees at the park's edge hide the feet of the skyline
  R(0,top-16,half,18,FAR[0]);for(let x=-10;x<half+20;x+=ri(20,32))crown(x,top-6-rnd()*14,ri(24,36),ri(18,28),FAR,9);
  for(const[x,y,w,h]of[[.012,44,38,34],[.105,34,30,28],[.07,40,34,32],[.15,26,24,22]]){R(W*x-3,top-y+20,6,y,'#12161f');crown(W*x,top-y,w,h,FAR,22)}
  // lawn falling away, with a lamplit path from the gate
  for(let y=top;y<b;y++){const t=(y-top)/(b-top);R(0,y,half,1,mix('#22313a','#2f4634',t))}for(let i=0;i<half*13;i++){const y=top+rnd()**.7*(b-top);R(rnd()*half,y,1,1+(rnd()<.4?1:0),rnd()<.5?'#3d5a40':rnd()<.5?'#1c2c28':'#54704a')}
  const px=t=>gx+Math.sin(t*2.6)*46*t+t*30,pw=t=>40*(1-t)**1.35+5;for(let i=0;i<b-top;i++){const t=i/(b-top),X=px(t),w=pw(t),y=b-i;R(X-w,y,w*2,1,mix('#8d8582','#626673',t));R(X-w,y,1,1,'#4b4a50');R(X+w-1,y,1,1,'#b0a69c')}for(let i=0;i<420;i++){const t=rnd()**1.4,w=pw(t);R(px(t)+(rnd()*2-1)*w*.9,b-t*(b-top),1,1,rnd()<.5?'#a49a92':'#5c5a60')}
  // mid trees, benches and small lamps along the path
  crown(W*.275,top-6,36,30,LEAF,18);R(W*.275-3,top+16,6,22,'#1f1d22');crown(W*.36,top+4,32,25,LEAF,16);R(W*.36-2,top+20,5,20,'#1f1d22');crown(W*.455,top-8,46,34,LEAF,20);R(W*.455-3,top+14,6,24,'#1f1d22');
  for(const[t,h]of[[.34,58],[.6,38]]){const X=Math.round(px(t)-pw(t)-8*(1-t)-4),Y=Math.round(b-t*(b-top));R(X,Y-h,h>50?3:2,h,K);R(X-2,Y-2,6,2,K);R(X-2,Y-h-1,h>50?7:5,1,K);const s=h>50?5:h>30?3:2;glows.push(()=>{R(X-Math.floor(s/2)+1,Y-h-s-2,s,s+1,'#d99a50');R(X+1,Y-h-s-1,1,s-1||1,'#f3cf92');R(X-Math.floor(s/2),Y-h-s-3,s+2,1,K);R(X+1,Y-h-s-5,1,2,K)});lights.push([X+1,Y-h,h*1.5,'255,160,80',.58]);lights.push([X-6,Y,h*1.1,'255,160,80',.42,.35]);halos.push([X+1,Y-h-s/2,h*.56,.27])}
  {const X=px(.3)-pw(.3)-36,Y=b-20;for(let j=0;j<3;j++)R(X,Y-14+j*4,30,2,'#5d4636');R(X,Y-14,30,1,'#8a6a4c');R(X-1,Y-3,32,2,'#6d523d');for(const e of[1,27]){R(X+e,Y-15,2,20,K);R(X+e-1,Y+4,4,1,K)}}
  for(let x=2;x<half;x+=13)if(Math.abs(x-gx)>64)crown(x,b-17-rnd()*5,12,11,LEAF,4);
  const rail=(x0,x1)=>{R(x0,b-14,x1-x0,14,'#86858f');grain(x0,b-14,x1-x0,14,.8);R(x0,b-15,x1-x0,2,'#c2bfc2');R(x0,b-13,x1-x0,1,'#55566a');for(let x=x0+16;x<x1;x+=33)R(x,b-12,1,12,'#5b5c69');
    for(const y of[82,74,26]){R(x0,b-y,x1-x0,3,K);R(x0,b-y,x1-x0,1,KL)}
    for(let x=x0+5,i=0;x<x1;x+=11,i++){const p=i%8===0;if(p){R(x-2,b-94,6,80,K);R(x-1,b-94,1,80,KL);R(x-3,b-97,8,3,K);R(x-3,b-97,8,1,KL);R(x-3,b-17,8,3,K);disc(x+1,b-101,3,'#8c6530');R(x,b-103,2,2,'#e8bd6c')}
      else{R(x,b-86,3,72,K);R(x,b-86,1,72,KL);R(x-1,b-88,5,2,K);R(x,b-91,3,3,'#7b592c');R(x,b-93,2,2,'#b98b45');R(x+1,b-96,1,3,'#e0b160');arc(x+1.5,b-70,2,0,6.283,KM)}
      if(!p&&i%8!==7)arc(x+7,b-78,3,0,6.283,K)}};
  rail(0,gx-74);rail(gx+74,half);
  for(const s of[-1,1]){const x=gx+s*65;R(x-15,b-126,30,130,'#918f98');grain(x-15,b-126,30,130,1);for(let j=0,k=0;j<130;j+=15,k++){R(x-15,b-126+j,30,1,'#55555f');R(x-15,b-125+j,30,1,'#aeabb0');R(x-15+(k%2?9:20),b-126+j,1,15,'#5e5e6a')}R(x-15,b-126,2,130,'#bcb8ba');R(x+12,b-126,3,130,'#50515e');
    R(x-18,b-130,36,5,'#aaa7ab');R(x-20,b-135,40,5,'#c0bcbd');R(x-20,b-135,40,1,'#e4dfda');R(x-18,b-125,36,2,'#4a4b57');R(x-18,b-8,36,12,'#a19ea4');R(x-18,b-8,36,1,'#d2cdca');R(x-6,b-92,12,18,'#7c7a84');R(x-6,b-92,12,1,'#4f4f5b');R(x-4,b-88,8,1,'#c29a55');R(x-4,b-84,8,1,'#c29a55');lantern(x,b-135,1);
    for(let i=0;i<8;i++){const q=gx+s*(48-i*4.4),h=92+i*3.4;R(q-1,b-h-i,3,h,K);R(q-1,b-h-i,1,h,KL);R(q-1,b-h-i-3,3,3,'#8c6530');R(q,b-h-i-6,1,3,'#e0b160')}
    for(const[y0,y1]of[[80,99],[72,90],[24,32]]){line(gx+s*49,b-y0,gx+s*16,b-y1,K,3);line(gx+s*49,b-y0-1,gx+s*16,b-y1-1,KL,1)}for(let i=0;i<4;i++){const q=gx+s*(43-i*7.4),y=b-54-i*3;arc(q,y,6,0,6.283,KM,2);arc(q,y,3,0,5,KL)}}
  for(let i=-50;i<=50;i++){const y=b-141-Math.sqrt(1-(i/50.5)**2)*30;R(gx+i,y,1,4,K);R(gx+i,y,1,1,KL);if(i%8===0)R(gx+i,y,2,b-138-y,K)}R(gx-50,b-141,101,4,K);R(gx-50,b-141,101,1,KL);for(const s of[-1,1]){arc(gx+s*24,b-151,8,0,7.6,K,2,2);arc(gx+s*9,b-158,6,0,6.283,K,2);arc(gx+s*24,b-152,8,3,5,KL)}
  disc(gx,b-176,4,'#8c6530');R(gx-1,b-179,2,3,'#f0ca7c');R(gx,b-184,1,5,'#d2a452')}
// the London plane on the pavement. Its own piece, so its leaves can change with the seasons later
function plane(x,y1,leaves=LEAF,thick=.75,big=1){seed=2024;const c=['#5a5143','#a08a6c','#3a342f'],boughs=[],y0=Math.round(H*.4),o=mk(W,H),G=g,half=y=>{const t=(y-y0)/(y1-y0);return 19+t*4+(t>.78?((t-.78)/.22)**2.4*17:0)};
  for(let j=-9;j<=9;j++){const w=Math.sqrt(1-(j/9.6)**2)*62;R(x-w-3,y1+j,w*2+6,1,j>0?'#a5a2a6':'#55535c');R(x-w,y1+j,w*2,1,'#2a231f')}
  for(let i=0;i<260;i++){const a=rnd()*6.283,d=Math.sqrt(rnd());R(x+Math.cos(a)*d*58,y1+Math.sin(a)*d*8,ri(1,2),1,rnd()<.2?'#8a6236':rnd()<.5?'#3d332c':'#1a1614')}
  g=o.getContext('2d');for(const[a,l,t,q,h]of[[-2.35,84,17,-9,20],[-1.85,104,20,-5,10],[-1.36,106,22,4,8],[-.98,82,18,8,16]]){const tips=[];boughs.push(tips);branch(x+q,y0+h,a,l*big,t,5,tips,c)}
  for(let y=y0+4;y<y1+6;y++){const f=Math.max(0,y-y1+1)/7,w=half(Math.min(y,y1))*Math.min(1,.72+(y-y0)/90)*Math.sqrt(1-f*f),e=(rnd()-.5)*1.2;R(x-w+e,y,w*2,1,c[0]);R(x+w-1+e,y,1,1,c[1])}
  for(let k=0;k<3;k++)poly([[x-13+k*9,y0+44],[x-11+k*9,y0+6],[x-8+k*9,y0+44]],'#322d2a');
  // flaking bark over trunk and boughs alike
  const n=noise(64,21),e=noise(64,33),v0=mk(W,y1+6),D=v0.getContext('2d'),I=D.createImageData(W,y1+6),P={a:[104,98,78],b:[139,130,102],k:[34,30,30]};
  for(let y=0;y<y1+6;y++)for(let X=0;X<Math.min(W,x+260);X++){const v=n(X*.11+20,y*.05)*.65+e(X*.3+40,y*.16)*.35,p=v>.72?P.b:v>.57?P.a:v>.545?P.k:0;if(p){const q=(y*W+X)*4;I.data[q]=p[0];I.data[q+1]=p[1];I.data[q+2]=p[2];I.data[q+3]=y<y0?170:235}}
  D.putImageData(I,0,0);g.globalCompositeOperation='source-atop';g.drawImage(v0,0,0);for(let j=0;j<90;j++){g.globalAlpha=j/90;horiz(g,x-34,x+30,['rgba(14,14,22,.72)','rgba(14,14,22,.3)','rgba(14,14,22,0)','rgba(255,220,170,.12)'],y0-10+j,1);}g.globalAlpha=1;horiz(g,x-34,x+30,['rgba(14,14,22,.72)','rgba(14,14,22,.3)','rgba(14,14,22,0)','rgba(255,220,170,.12)'],y0+80,y1-y0);g.globalCompositeOperation='source-over';g=G;treeMask=mk(W/4,H/4);treeMask.getContext('2d').drawImage(o,0,0,W/4,H/4);
  tree={wood:o,y0,y1,leaves:boughs.map(tips=>{const l=mk(Math.min(W,x+Math.round(380*big)),y1);g=l.getContext('2d');foliage(tips,15,leaves,thick);return l})};g=G;lights.push([x+30,y0-40,210,'150,150,130',.55],[x+16,y1-90,120,'255,176,110',.42])}
function shade(l,lm){const o=mk(l.width,l.height),x=o.getContext('2d');x.drawImage(l,0,0);x.globalCompositeOperation='multiply';x.drawImage(lm,0,0);x.globalCompositeOperation='destination-in';x.drawImage(l,0,0);return o}
// wind: gusts bend the tree more the higher up you go, each bough in its own time. Whole pixels only, so it stays crisp
function wind(m){return(Math.sin(m*.62)*.55+Math.sin(m*1.07+1.3)*.3+Math.sin(m*.23+.6)*.5)*now.wind}
function bend(l,off){const w=l.width,h=l.height;let from=0,o=off(0);for(let y=1;y<=h;y++){const n=y<h?off(y):NaN;if(n!==o){out.drawImage(l,0,from,w,y-from,o,from,w,y-from);if(o>0)out.drawImage(l,0,from,o,y-from,0,from,o,y-from);from=y;o=n}}}
function drawTree(m){const{wood,leaves,y1}=tree,gust=wind(m),lean=y=>Math.max(0,(y1-y)/y1)**2*19;
  bend(wood,y=>Math.round(lean(y)*gust));
  leaves.forEach((l,i)=>{const own=wind(m-.35-i*.3),flut=1+Math.abs(own)*.9;out.save();out.translate(0,Math.round(Math.sin(m*1.3+i*1.9)*1.1*Math.abs(own)));bend(l,y=>Math.round(lean(y)*(gust*.7+own*.45)+Math.sin(y*.045+m*2.1+i*2)*flut));out.restore()})}
function lantern(x,y,big){x=Math.round(x);y=Math.round(y);const h=big?26:20,w=big?8:6;R(x-2,y-6,5,6,K);R(x-w,y-8,w*2+1,2,K);R(x-w-2,y-h-10,w*2+5,2,K);R(x-w-2,y-h-10,w*2+5,1,KL);R(x-w,y-h-12,w*2+1,2,K);R(x-w+2,y-h-14,w*2-3,2,K);R(x-1,y-h-18,3,4,K);R(x,y-h-20,1,2,KL);if(!big){R(x-1,y,3,7,K);R(x-3,y+6,7,2,K)}
  glows.push(()=>{for(let j=0;j<h;j++){const q=w-1-(j>h*.72?1:0);R(x-q,y-8-h+j,q*2+1,1,mix('#ffd07a','#f08a30',Math.abs(j/h-.42)*1.6))}R(x-1,y-8-h*.72,3,h*.45,'#fff6d6');R(x,y-8-h*.8,1,3,'#ffe9ae');for(const e of[-w,w,-Math.round(w/3)-1,Math.round(w/3)+1])R(x+e,y-8-h,1,h,'#2a1c14');R(x-w,y-8-Math.round(h*.6),w*2+1,1,'#5b361c')});
  lights.push([x,y-h/2,big?116:94,'255,150,68',big?1:1.12]);halos.push([x,y-8-h/2,big?66:50,.42])}

/* ---------- houses ---------- */
const ST=[{w:'#d9d3c8',d:'#99968f',h:'#f1ebdf',t:'#e9e3d6',door:'#1d3f45'},{w:'#8f4a38',d:'#5a302a',h:'#b0644a',t:'#d8cfbf',door:'#1a1b22',brick:1},{w:'#7f9a96',d:'#566f70',h:'#a1b7b0',t:'#dfdacd',door:'#7d2b2c'}];
function win(x,y,w,h,s,lit,ledge=1){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const kind=rnd(),n=rnd(),HI='#fffaf0',SHD='#77736e';
  // surround with a moulded edge
  R(x-6,y-5,w+12,h+9,s.t);R(x-6,y-5,1,h+9,HI);R(x-4,y-3,w+8,1,SHD);R(x-4,y-3,1,h+5,SHD);R(x+w+3,y-3,1,h+6,HI);R(x+w+5,y-5,1,h+9,SHD);
  if(ledge){R(x-10,y-14,w+20,3,s.t);R(x-10,y-15,w+20,1,HI);R(x-9,y-11,w+18,3,s.t);R(x-9,y-11,w+18,1,SHD);for(let i=-7;i<w+7;i+=4)R(x+i,y-10,2,2,SHD);R(x-8,y-8,w+16,2,'#4c4a4c');
    R(x-10,y+h+4,w+20,4,s.t);R(x-10,y+h+4,w+20,1,HI);R(x-10,y+h+7,w+20,1,SHD);R(x-8,y+h+8,w+16,2,'#0000005c');for(const e of[-8,w+4]){R(x+e,y+h+8,4,7,s.t);R(x+e,y+h+8,1,7,HI);R(x+e+3,y+h+8,1,7,SHD);R(x+e+1,y+h+15,2,1,SHD)}for(let i=0;i<14;i++)R(x-7+rnd()*(w+14),y+h+11,1,ri(6,26),'#0000001a')}
  R(x-2,y-2,w+4,h+4,'#e0dace');R(x-2,y-2,w+4,1,'#6d6a68');R(x-1,y-1,w+2,h+2,'#1c1e27');
  const bars=(c,hi)=>{const cx=x+Math.round(w/2)-1,my=y+Math.round(h/2)-1;R(cx,y,2,h,c);R(cx,y,1,h,hi);for(const q of h>45?[.25,.75]:[])R(x,y+h*q,w,1,c);if(w>28)for(const q of[.25,.75])R(x+w*q,y,1,h,c);R(x,my,w,3,c);R(x,my,w,1,hi);R(x,y,1,h,c);R(x+w-1,y,1,h,c)};
  if(!lit){vert(g,y,y+h,['#121824','#263044','#1a2130'],x,w);const cw=kind<.65?w*.27:0;for(let i=0;i<cw;i++){const q=['#52555d','#464a53','#393d47','#2f333d'][i%4];R(x+i,y+1,1,h,q);R(x+w-1-i,y+1,1,h,q)}
    if(kind>.8)for(let j=0;j<h*.5;j++)R(x,y+j,w,1,j%3?'#3e4350':'#262b38');
    for(let i=0;i<h*.7;i++){const q=x+w*.88-i*.55;for(const[e,c]of[[0,'#6f7f95'],[1,'#56657c'],[2,'#445268'],[6,'#56657c']])if(q+e>x&&q+e<x+w-1)R(q+e,y+h*.18+i,1,1,c)}bars('#5d5d63','#8b8a8c');return}
  glows.push(()=>{const c=n<.7?['#8d471c','#d57c31','#f4ae55','#ffdf9c']:['#5d5a3b','#97915a','#cbc080','#efe7b6'],D='#2c1a16';
    for(let j=0;j<h;j++)R(x,y+j,w,1,mix(c[2],c[0],(j/h)**1.2));pool(g,x+w*(.3+n*.4),y+h*.3,w*.9,n<.7?'255,228,166':'242,236,190',.8);
    // a glimpse of a room
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    if(kind<.2){const X=x+w*.56,Y=y+h*.2;for(let j=0;j<h*.8;j++){if(j%9===8){R(X,Y+j,w*.4,1,D);continue}}for(let j=0;j<h*.76;j+=9)for(let i=0;i<w*.38;i+=2){const q=ri(4,7);R(X+i,Y+j+8-q,2,q,['#7a3b2c','#3d4f3f','#8f6a35','#4b3a55','#a2633a','#2f3c52'][ri(0,5)]);R(X+i,Y+j+8-q,1,1,'#d9a566')}R(X-1,Y-2,1,h*.8,D)}
    else if(kind<.42);// someone lives here, see drawFolk
    else if(kind<.62){const X=x+w*.26,Y=y+h-1;R(X-4,Y-8,9,8,'#7d4630');R(X-4,Y-8,9,1,'#c0764a');for(let i=0;i<44;i++){const a=rnd()*6.28,r=rnd()*10;R(X+Math.cos(a)*r*.9,Y-17+Math.sin(a)*r,2,1,rnd()<.6?'#2f3d24':'#55693a')}R(X,Y-15,1,7,'#2f3d24')}
    else if(kind<.8){const X=Math.round(x+w*.32),Y=y+Math.round(h*.52);for(let j=0;j<8;j++)R(X-3-j*.5,Y+j,7+j,1,'#fff0c0');R(X-7,Y+8,15,1,'#d99443');R(X,Y+9,1,h*.3,D);R(x,Y+h*.3+8,w*.55,2,D);R(x+w*.6,y+h*.26,w*.24,h*.16,D);R(x+w*.6+1,y+h*.26+1,w*.24-2,h*.16-2,'#a2683a')}
    g.restore();const G=g,mask=mk(w,h);g=mask.getContext('2d');g.translate(-x,-y);
    if(n<.42||kind>.8){const cw=w*(kind>.8?.3:.2);for(let i=0;i<cw;i++){const q=[mix(c[0],'#ffb870',.2),c[0],mix(c[0],'#1c1210',.28),mix(c[0],'#1c1210',.45)][i%4],r=Math.round((h*.72)+Math.sin(i*.8)*2);R(x+i,y,1,h,q);R(x+w-1-i,y,1,h,q);if(i===Math.floor(cw)-1){R(x+i,y+r,2,2,'#e0b060');R(x+w-2-i,y+r,2,2,'#e0b060')}}R(x,y,w,3,mix(c[0],'#1c1210',.35))}
    else if(n>.55&&n<.8)for(let j=0;j<h*.44;j++)R(x,y+j,w,1,j%3===0?c[3]:j%3===1?mix(c[1],c[0],.3):c[0]);
    bars('#2b2019','#6b4a30');g=G;vert(g,y,y+5,['rgba(20,10,8,.5)','rgba(20,10,8,0)'],x,w);g.drawImage(mask,x,y);folk.push({x,y,w,h,mask,person:kind>=.2&&kind<.42})});
  lights.push([x+w/2,y+h*.6,w*2.1,'255,160,84',.42])}
function brick(x,y,w,h,s,k){x=Math.round(x);y=Math.round(y);w=Math.round(w);const n=noise(64,k);for(let j=0;j<h;j+=4)for(let i=-((j/4)%2?5:0);i<w;i+=10){const a=Math.max(0,i),e=Math.min(w,i+9);if(e<=a)continue;const v=n((x+i)*.022,(y+j)*.035)+rnd()*.5-.25,c=v>.9?'#c29a80':v>.62?mix(s.w,s.h,rnd()):v<.26?s.d:mix(s.w,s.d,rnd()*.4);R(x+a,y+j,e-a,3,c);R(x+a,y+j,e-a,1,mix(c,'#ffd9b8',.16));R(x+a,y+j+2,e-a,1,mix(c,'#1c0f10',.2));if(rnd()<.4)R(x+a+rnd()*(e-a),y+j+1,ri(1,2),1,mix(c,'#1c0f10',.3))}}
function house(x,w,s,n){x=Math.round(x);w=Math.round(w);const y=v=>b-m(v),HI='#fffaf0',SHD='#77736e',px=(X,v,W2,h,c)=>R(X,y(v),W2,h,c);
  R(x,y(226),w,m(226),s.brick?'#43241f':s.w);if(s.brick)brick(x,y(226),w,m(122),s,n);else grain(x,y(226),w,m(122),1);
  // stucco ground floor, scored like stone blocks
  const gw=s.brick?'#d3cabb':s.w,gd=s.brick?'#8f887e':s.d;R(x,y(104),w,m(104),gw);grain(x,y(104),w,m(104),1);for(let j=30,k=0;j<104;j+=10,k++){R(x,y(j),w,1,mix(gd,'#3a3838',.3));R(x,y(j)+1,w,1,mix(gw,'#ffffff',.45));for(let i=(k%2)*24;i<w;i+=48)R(x+i,y(j),1,15,gd)}
  vert(g,y(18),b,['rgba(24,34,30,0)','rgba(24,34,30,.42)'],x,w);
  // roof slates
  poly([[x,y(236)],[x+w,y(236)],[x+w-9,y(276)],[x+9,y(276)]],'#353c4f');for(let j=0;j<59;j+=5){const q=9-j*.15+1;R(x+q,y(276)+j,w-q*2,1,'#20263a');for(let i=((j/5)%2)*5+q;i<w-q;i+=10){R(x+i,y(276)+j,1,5,'#262c3e');const v=rnd();R(x+i+1,y(276)+j+1,9,4,v<.18?'#4c5670':v<.36?'#2c3345':v<.42?'#465046':'#3a4256');R(x+i+1,y(276)+j+1,9,1,'#525c76')}}
  R(x+8,y(279),w-16,4,'#59627c');R(x+8,y(279),w-16,1,'#8f99b3');R(x+8,y(279)+4,w-16,1,'#181d2c');
  for(const f of[.28,.7]){const q=Math.round(x+w*f);R(q-21,y(268),42,47,s.t);R(q-21,y(268),1,47,HI);R(q+20,y(268),1,47,SHD);poly([[q-26,y(268)],[q+26,y(268)],[q+18,y(276)],[q-18,y(276)]],'#454d64');R(q-26,y(268)-1,52,2,'#8b95ae');for(let i=-18;i<19;i+=6)line(q+i,y(275),q+i*1.4,y(268)-2,'#2a3043');win(q-12,y(262),24,27,s,rnd()<.4,0)}
  stacks.push(()=>{const c=x+w-m(17)-m(8);R(c,y(312),45,m(76),'#4c2a23');brick(c,y(312),45,m(72),ST[1],n+40);R(c+37,y(312),8,m(76),'#00000050');R(c-3,y(315),51,6,'#8f8a86');R(c-3,y(315),51,1,'#c4beb6');R(c-2,y(315)+6,49,2,'#3b3533');R(c-1,y(300),47,3,'#7c4334');R(c-1,y(300),47,1,'#b0644a');for(let i=0;i<4;i++){const X=c+3+i*11;R(X,y(325),7,15,'#96563e');R(X,y(325),2,15,'#c5835f');R(X+5,y(325),2,15,'#5f3327');R(X-1,y(326),9,3,'#7b4636');R(X-1,y(326),9,1,'#bd7a58');R(X+1,y(326),5,1,'#1a1212')}line(c+20,y(330),c+20,y(344),'#2b3040');R(c+14,y(342),13,1,'#2b3040');R(c+16,y(338),9,1,'#2b3040');if(n<2)puffs.push({x:c+17,y:y(327)})});
  // cornice
  R(x-3,y(241),w+6,4,s.t);R(x-3,y(241),w+6,1,HI);R(x-2,y(241)+4,w+4,3,mix(s.t,'#8b867e',.3));R(x-2,y(241)+7,w+4,1,SHD);R(x-1,y(235),w+2,8,s.t);for(let i=3;i<w-6;i+=10){R(x+i,y(235),6,7,s.t);R(x+i,y(235),1,7,HI);R(x+i+5,y(235),1,7,SHD);R(x+i+6,y(235),4,7,'#5d5a5a');R(x+i+1,y(235)+7,4,1,SHD)}R(x,y(230)+1,w,3,s.t);R(x,y(230)+4,w,1,SHD);vert(g,y(228)+2,y(228)+18,['rgba(0,0,0,.4)','rgba(0,0,0,0)'],x,w);
  for(const v of[108,171]){R(x,y(v),w,v===108?7:5,s.t);R(x,y(v),w,1,HI);R(x,y(v)+(v===108?5:3),w,1,mix(s.t,SHD,.5));R(x,y(v)+(v===108?7:5),w,1,SHD);vert(g,y(v)+8,y(v)+18,['rgba(0,0,0,.32)','rgba(0,0,0,0)'],x,w)}
  for(let i=0;i<3;i++){const q=Math.round(x+w*(i+.5)/3);win(q-15,y(215),30,51,s,rnd()<.48);win(q-16,y(160),33,69,s,n===0?i!==2:rnd()<.55);
    if(n!==1){R(q-31,y(111),62,5,'#8f8b86');R(q-31,y(111),62,1,'#cbc5bd');R(q-31,y(111)+4,62,1,'#4c4a4c');for(const e of[-26,20]){R(q+e,y(111)+5,6,8,'#8f8b86');R(q+e,y(111)+5,1,8,'#cbc5bd');R(q+e+1,y(111)+13,4,2,'#77736e')}for(const[v,c]of[[27,K],[26,KL],[22,K],[2,K]])R(q-31,y(111)-v,62,1,c);for(let e=-31;e<=30;e+=6){R(q+e,y(111)-27,2,27,K);R(q+e,y(111)-27,1,27,KM)}for(let e=-28;e<28;e+=6){arc(q+e+1,y(111)-13,2,0,6.283,K);R(q+e+1,y(111)-19,1,4,K)}for(const e of[-31,30])disc(q+e,y(111)-29,1,KL)}
    else{R(q-21,y(111),42,8,'#5a3b32');R(q-21,y(111),42,1,'#8a5e4c');R(q-21,y(111)+7,42,1,'#2d1c18');for(let e=0;e<230;e++){const X=q-20+rnd()*40,Y=y(111)-rnd()*rnd()*13;R(X,Y,1,1+(rnd()<.4?1:0),rnd()<.1?'#c5656a':rnd()<.08?'#e0b7b0':LEAF[ri(0,3)])}for(let e=0;e<12;e++)R(q-19+rnd()*38,y(111)+1,1,ri(3,9),LEAF[ri(1,3)])}}
  // drainpipe
  R(x+w-6,y(226),5,m(202),'#1f222b');R(x+w-5,y(226),1,m(202),'#59607a');R(x+w-2,y(226),1,m(202),'#10121a');for(let j=60;j<225;j+=30){R(x+w-8,y(j),9,4,'#1f222b');R(x+w-8,y(j),9,1,'#59607a')}R(x+w-10,y(228),12,7,'#1f222b');R(x+w-10,y(228),12,1,'#59607a');
  // bay window
  const bx=Math.round(x+w*.5),bw=Math.round(w*.42),p=Math.floor((bw-32)/3),lt=mix(gw,'#ffffff',.14);R(bx-6,y(96),bw+12,m(96),lt);grain(bx-6,y(96),bw+12,m(96),.7);R(bx-6,y(96),1,m(96),HI);R(bx+bw+3,y(96),3,m(96),gd);
  R(bx-12,y(102),bw+24,4,s.t);R(bx-12,y(102),bw+24,1,HI);R(bx-10,y(102)+4,bw+20,4,s.t);R(bx-10,y(102)+7,bw+20,1,SHD);for(let i=-7;i<bw+7;i+=6)R(bx+i,y(102)+8,3,2,s.t);R(bx-8,y(102)+10,bw+16,1,SHD);
  for(let i=0;i<3;i++)win(bx+8+i*(p+8),y(85),p,69,s,n!==1||i>0,0);for(let i=0;i<4;i++){const q=bx+i*(p+8)-(i?0:0);R(q+1,y(85),4,69,s.t);R(q+1,y(85),1,69,HI);R(q+4,y(85),1,69,SHD);R(q,y(86),6,2,s.t);R(q,y(41),6,2,s.t)}
  R(bx-9,y(37),bw+18,5,s.t);R(bx-9,y(37),bw+18,1,HI);R(bx-9,y(37)+5,bw+18,1,SHD);for(let i=0;i<3;i++){const X=bx+6+i*(p+8);R(X,y(24),p+4,26,mix(lt,SHD,.25));R(X,y(24),p+4,1,SHD);R(X,y(24),1,26,SHD);R(X+p+3,y(24),1,26,HI)}
  R(bx-2,y(38)-2,bw+4,8,'#4d342d');R(bx-2,y(38)-2,bw+4,1,'#80584a');R(bx-2,y(38)+5,bw+4,1,'#241714');for(let i=0;i<bw*8;i++){const X=bx+rnd()*bw,Y=y(38)-2-rnd()*rnd()*(11+Math.sin(X*.3)*3);R(X,Y,1,1+(rnd()<.35?1:0),rnd()<.06?'#cf6a6c':rnd()<.05?'#e8c5bd':LEAF[ri(0,4)])}
  // porch and door
  const d=x+Math.round(w*.235),dc=s.door,at_=doors[n]={x:d,y:y(76)},dh=mix(dc,'#ffffff',.3),dd=mix(dc,'#000000',.42);R(d-33,y(98),66,m(74),mix(gd,'#14141c',.4));vert(g,y(98),y(98)+30,['rgba(0,0,0,.5)','rgba(0,0,0,0)'],d-33,66);R(d-21,y(76)-3,42,81,'#ddd6c9');R(d-21,y(76)-3,1,81,HI);R(d-19,y(76)-1,38,79,'#12131a');
  R(d-18,y(76),36,78,dc);grain(d-18,y(76),36,78,.35);R(d-18,y(76),1,78,dh);R(d+17,y(76),1,78,dd);
  for(const i of[-14,3])for(const[j,h]of[[5,22],[33,14],[53,18]]){R(d+i,y(76)+j,11,h,dd);R(d+i+1,y(76)+j+1,10,h-1,mix(dc,'#ffffff',.07));R(d+i+2,y(76)+j+3,8,h-5,dc);R(d+i+2,y(76)+j+3,8,1,dh);R(d+i+2,y(76)+j+3,1,h-5,dh)}
  R(d-5,y(76)+49,10,3,'#d9ab5b');R(d-5,y(76)+49,10,1,'#ffe3a0');R(d-4,y(76)+51,8,1,'#7d5a28');disc(d,y(76)+29,2,'#d9ab5b');arc(d,y(76)+31,3,0,Math.PI,'#d9ab5b');R(d,y(76)+28,1,1,'#fff0c0');disc(d+13,y(76)+42,1,'#ffe3a0');{const N=['47','49','51'][n],F={1:'010110010010111',4:'101101111001001',5:'111100111001111',7:'111001010010010',9:'111101111001111'};[...N].forEach((v,k)=>[...F[v]].forEach((p,i)=>p==='1'&&R(d-4+k*4+i%3,y(76)+8+Math.floor(i/3),1,1,'#f0cb82')))}
  glows.push(()=>{const Y=y(80)+3;for(let i=-18;i<=18;i++){const h=Math.sqrt(1-(i/18.6)**2)*19;for(let j=0;j<h;j++)R(d+i,Y-j,1,1,mix('#ffd78c','#dd8d3c',j/19))}for(let k=1;k<7;k++){const a=Math.PI+k/7*Math.PI;line(d,Y,d+Math.cos(a)*18,Y+Math.sin(a)*18,'#3a2a20')}arc(d,Y,6,Math.PI,6.283,'#3a2a20');arc(d,Y,18,Math.PI,6.283,'#e9e3d6',1);R(d-19,Y,39,2,'#3a2a20')});
  R(d-39,y(110),78,m(8),s.t);R(d-42,y(113),84,4,s.t);R(d-42,y(113),84,1,HI);R(d-40,y(113)+4,80,2,s.t);R(d-40,y(113)+6,80,1,SHD);R(d-39,y(103),78,2,s.t);for(let i=0;i<11;i++){R(d-36+i*7,y(107)+2,4,4,gd);R(d-36+i*7,y(107)+2,4,1,SHD)}R(d-39,y(102),78,1,SHD);R(d-39,y(102)+1,78,3,'#00000066');
  for(const e of[-38,27]){R(d+e,y(97),11,m(73),s.t);R(d+e,y(97),1,m(73),HI);for(const q of[3,5,7])R(d+e+q,y(94),1,m(66),mix(s.t,SHD,.45));R(d+e+9,y(97),2,m(73),SHD);R(d+e-2,y(99),15,3,s.t);R(d+e-2,y(99),15,1,HI);R(d+e-1,y(97),13,2,mix(s.t,SHD,.3));R(d+e-1,y(97)+3,13,1,SHD);R(d+e-2,y(28),15,6,s.t);R(d+e-2,y(28),15,1,HI);R(d+e-2,y(28)+5,15,1,SHD)}
  lantern(d-47<x+7?d-33:d-47,y(66));lantern(d+47,y(66));
  // area railings and steps
  const rail=(a,z)=>{a=Math.round(a);z=Math.round(z);if(z-a<8)return;for(const[v,h]of[[36,3],[4,2]]){R(a,b-v,z-a,h,K);R(a,b-v,z-a,1,KL)}for(let q=a+1;q<z;q+=7){R(q,b-42,2,48,K);R(q,b-42,1,48,KM);R(q,b-44,2,2,'#8c6530');R(q,b-46,1,2,'#e0b160')}};rail(d+46,x+w-1);rail(x,d-44);
  for(let i=0;i<8;i++){const q=30+i*2.4,Y=y(25)+i*5.8;R(d-q,Y,q*2,6,'#85828a');R(d-q,Y,q*2,2,'#c9c4c0');R(d-q,Y,q*2,1,'#e6e0d8');R(d-q,Y+5,q*2,1,'#474650');for(let k=0;k<7;k++)R(d-q+rnd()*q*2,Y+ri(0,4),ri(1,4),1,rnd()<.5?'#a5a1a3':'#6b6872')}
  for(const e of[-1,1]){line(d+e*31,y(49),d+e*49,y(16),K,3);line(d+e*31,y(49)-1,d+e*49,y(16)-1,KL,1);for(let i=0;i<9;i++)R(d+e*(31+i*2.05),y(48)+i*5.4,2,36,K);R(d+e*49-2,y(20),5,39,K);R(d+e*49-1,y(20),1,39,KL);disc(d+e*49,y(22),3,K);R(d+e*49-1,y(23),1,1,KL)}
  if(n!==1){const X=d+62;R(X-8,b-8,17,16,'#6a4f44');R(X-9,b-10,19,3,'#86665a');R(X-9,b-10,19,1,'#b08a78');R(X+6,b-7,3,15,'#3f2e2a');crown(X,b-24,12,13,LEAF,9);crown(X,b-40,8,8,LEAF,5)}
  if(n===2)for(let i=0;i<2600;i++){const j=rnd()**1.4*228,q=x+4+Math.sin(j*.035)*8+rnd()*(40-j*.1),c=LEAF[1+Math.floor(rnd()*3)];R(q,b-12-j,2,1,c);R(q,b-11-j,1,1,LEAF[0]);if(rnd()<.3)R(q+1,b-13-j,1,1,LEAF[4])}
}
function lampPost(x,y0,h){const t=y0-h;for(const[w,a,z]of[[16,0,4],[17,4,3],[13,7,30],[15,37,4],[10,41,4],[9,45,22],[12,67,4],[7,71,5],[5,76,h-142],[8,h-66,4],[6,h-62,12],[13,h-50,4]]){R(x-w,y0-a-z,w*2+1,z,K);R(x-w,y0-a-z,w*2+1,1,KL);R(x-w+1,y0-a-z,Math.max(1,w*.22),z,KM);R(x-w+2,y0-a-z,1,z,KL)}for(const e of[-2,2])R(x+e,y0-h+66,1,h-146,KM);for(let i=-9;i<10;i+=4)R(x+i,y0-35,1,26,KM);
  R(x-29,t+87,59,3,K);R(x-29,t+87,59,1,KL);for(const e of[-29,29]){disc(x+e,t+88,3,K);R(x+e-1,t+86,1,1,KL)}for(const s of[-1,1]){arc(x+s*13,t+73,8,0,8.5,K,2,2);arc(x+s*13,t+73,8,3.4,5,KL);arc(x+s*11,t+101,6,0,7.5,K,2,1)}
  glows.push(()=>{poly([[x-21,t+6],[x+22,t+6],[x+13,t+50],[x-12,t+50]],'#e67a22');poly([[x-18,t+7],[x+19,t+7],[x+12,t+49],[x-11,t+49]],'#ffab48');pool(g,x,t+29,23,'255,246,206',1);for(const e of[-5,5]){R(x+e-1,t+20,3,14,'#fff3cc');R(x+e,t+18,1,3,'#fff')}R(x-6,t+34,13,2,'#a8642a');R(x,t+36,1,13,'#a8642a');
    line(x-21,t+6,x-12,t+50,K,3);line(x+22,t+6,x+13,t+50,K,3);line(x-7,t+6,x-4,t+50,'#3a2415');line(x+8,t+6,x+5,t+50,'#3a2415');R(x-19,t+18,39,1,'#6b3f1c');R(x-25,t+2,51,5,K);R(x-25,t+2,51,1,'#a87c4a');for(let i=-23;i<24;i+=5){R(x+i,t-1,2,3,K);R(x+i,t-1,1,1,'#8d6a42')}
    for(let j=0;j<18;j++){const w=22-j*.8-Math.sin(j/18*3.14)*2;R(x-w,t+1-j,w*2+1,1,K);R(x-w+1,t+1-j,1,1,KL)}line(x-9,t,x-5,t-16,KM);line(x+9,t,x+5,t-16,KM);R(x-8,t-20,17,5,K);R(x-8,t-20,17,1,KL);R(x-5,t-27,11,7,K);R(x-4,t-26,1,5,KL);R(x-7,t-29,15,2,K);disc(x,t-33,3,K);R(x-1,t-35,1,1,KL);R(x,t-44,1,9,K);for(const s of[-23,23]){R(x+s,t-7,3,9,K);R(x+s+1,t-10,1,3,K)}R(x-15,t+48,31,4,K);R(x-15,t+48,31,1,'#a87c4a')})}
function drawCab(){const o=mk(284,130),G=g;g=o.getContext('2d');const q=2.19,P=(p,c)=>poly(p.map(v=>[v[0]*q,v[1]*q]),c),r=(x,y,w,h,c)=>R(x*q,y*q,w*q,h*q,c),L=(...a)=>line(a[0]*q,a[1]*q,a[2]*q,a[3]*q,a[4],a[5]||1),B='#1d2130',D='#0a0c14',HI='#6d7590',GL='#33415a';
  P([[2.6,35],[3.4,31.5],[5.5,29],[10,27.6],[20,26.2],[31,25],[34,21.5],[38,15],[41.8,9.6],[44,7.4],[47.5,6],[53,5],[75,4.7],[96,5],[101,5.8],[104.5,7.4],[107,10],[110,17],[113,25],[118,27],[122,29.4],[124.4,32],[125.2,36],[125.2,47],[2.6,47]],B);
  P([[37.3,24.2],[41,18],[46.4,10.4],[48.5,9.4],[62,9.2],[62,24.2]],GL);P([[65,9.2],[88,9.2],[88,24.2],[65,24.2]],GL);P([[91,9.3],[99,9.8],[101.4,11.4],[106.4,24.2],[91,24.2]],GL);
  for(const[a,z]of[[37,62],[65,88],[91,107]])for(let k=0;k<2;k++){for(let i=0;i<14;i+=.4){const X=(a+z)/2+5+k*5-i*.7;if(X>a+3&&X<z-1)r(X,10+i,k?.7:2,.5,k?'#5c6c86':'#8496b0')}}
  P([[49.6,24.2],[50.4,20.4],[53,18.2],[56.4,20],[57.6,24.2]],D);disc(m(53.2*1.46),m(15.6*1.46),6,D);arc(m(46.5*1.46),m(22*1.46),6,3.6,6,D,2);P([[73,24.2],[73,19],[80,19],[81,24.2]],'#131826');
  for(const[a,z]of[[37.3,62],[65,88],[91,106.4]]){L(a+(a<40?9:0),9.1,z-(z>100?6:0),9.1,'#8a93aa');L(a,24.3,z,24.3,'#8a93aa')}
  L(46,5.9,53,4.9,'#8b7a68');L(53,4.8,97,4.8,'#c0a07a');L(97,4.9,104,7,'#8b7a68');L(6,28.8,20,26.2,HI);L(20,26.2,32,25,'#8f97b0');L(113.6,25.2,121,28.8,HI);L(34,26.2,112,26.2,'#59617c');L(8,30.4,33,28.4,'#343b54');
  for(let i=0;i<30;i++)R(58*q+i*3,5.6*q+(i%3),1,1,'#9fa8c0');// rain beads on the roof
  L(3.4,40.6,125,40.6,'#434b66');L(3.4,41.2,125,41.2,D);r(2.8,45,122.4,2.6,D);L(3,44.8,125,44.8,'#3a4159');
  for(const x of[36,63.2,89.2,112]){L(x,x>110?27:25.2,x,44.6,D,2);L(x+1,x>110?27:25.4,x+1,44,'#343b54')}
  for(const x of[56,67]){r(x,30.4,5.4,1.8,D);r(x,30.4,5.2,.6,'#d3d9e8');r(x,31,5.2,.5,'#8089a2')}r(92.5,29,4,4,'#141826');L(92.5,29,96.5,29,'#59617c');
  for(let i=0;i<4;i++)r(42+i*3.2,34+(i%2)*.4,2.2,1.1,'#8f7a4a');r(41,33,14,.45,'#59617c');
  r(1,41,8,3.4,'#6d758c');r(1,41,8,.7,'#ccd2e2');r(1,43.6,8,.7,'#333a50');r(119.6,41,8,3.4,'#6d758c');r(119.6,41,8,.7,'#ccd2e2');r(119.6,43.6,8,.7,'#333a50');
  r(2.4,32,1.6,7,'#8b93aa');for(let i=0;i<7;i++)r(4.4,31.6+i*1.1,3,.45,i%2?'#78819a':D);r(2.8,37.8,4,2.6,'#e8e2c4');for(let i=0;i<3;i++)r(3.4+i*1.1,38.5,.6,1.3,'#2a2a30');r(122.2,37.8,3,2.6,'#e0c85a');
  P([[33.4,23.6],[34,20.6],[37.4,20.2],[37.8,23.4]],D);L(34,20.4,37.2,20.2,'#8a93aa');L(34,24,36,25,D,2);r(116,30.2,3,2,'#141826');
  {g.globalCompositeOperation='source-atop';vert(g,24*q,36*q,['rgba(150,166,206,.34)','rgba(120,136,176,.05)']);horiz(g,30*q,112*q,['rgba(255,176,104,0)','rgba(255,176,104,.2)','rgba(255,176,104,0)'],25*q,13*q);
    for(const[a,w]of[[39,4],[45,3],[69,5],[77,3],[93,4],[101,3]])for(let j=0;j<10;j++)R(a*q+Math.round(j*.4),32*q+j,w*q*(j%3===2?.7:1),1,`rgba(255,184,108,${.34-j*.03})`);
    for(let i=0;i<46;i++){const X=(6+rnd()*116)*q,Y=(27+rnd()*17)*q;R(X,Y,1,1,'#5f6a88');if(rnd()<.35)R(X,Y+1,1,ri(1,4),'#4d5772')}L(37,31.6,112,31.6,'#7f8aa8');L(8,37.2,30,36.2,'#4d5772');g.globalCompositeOperation='source-over'}
  for(const x of[24,103]){const X=Math.round(x*q),Y=Math.round(47*q);disc(X,Y,25,'#07090f');arc(X,Y,25,3.3,6.1,'#3a4159');disc(X,Y,21,'#0c0e16');disc(X,Y,19,'#181b27');disc(X,Y,13,'#5e667d');arc(X,Y,13,3.4,5.9,'#ccd2e2');arc(X,Y,13,.4,2.8,'#2f3548');disc(X,Y,10,'#3a4157');for(let a=0;a<8;a++){const e=a*.785;line(X+Math.cos(e)*4,Y+Math.sin(e)*4,X+Math.cos(e)*10,Y+Math.sin(e)*10,'#7d86a0',2);R(X+Math.cos(e+.39)*8,Y+Math.sin(e+.39)*8,2,2,'#10131d')}disc(X,Y,4,'#8c94aa');disc(X,Y,2,'#d6dbe8');for(let a=0;a<40;a++)R(X+Math.cos(a*.157)*20,Y+Math.sin(a*.157)*20,1,1,'#262a38')}
  g=G;return o}

/* ---------- the neighbours ---------- */
// Everything here is worked out from the time since the app opened, so it never pauses, restarts or drifts
const ramp=(t,a,z)=>Math.max(0,Math.min(1,(t-a)/(z-a))),ease=v=>v*v*(3-2*v);
const born=performance.now()/1000,WALK=300,FIRST=10;
let walks=0;try{walks=+localStorage.getItem('project-one-walks')||0}catch{}
let counted=-1;
// five people indoors: about 15 seconds at the window, 45 away, each on their own clock
function chooseFolk(){const inside=folk.filter(f=>f.x>X0+2&&f.x+f.w<X1-2),them=inside.filter(f=>f.person),rest=inside.filter(f=>!f.person&&f.h>40);while(them.length<5&&rest.length){let best=0,far=-1;rest.forEach((f,i)=>{const d=Math.min(999,...them.map(q=>Math.hypot(q.x-f.x,q.y-f.y)));if(d>far){far=d;best=i}});them.push(...rest.splice(best,1))}
  folk=them.slice(0,5).sort((p,q)=>p.x-q.x).map((f,i)=>({...f,who:i,off:[2,38,14,50,26][i],sheet:mk(f.w,f.h)}))}
function drawFolk(T){for(const f of folk){const u=calm.matches?7:(((T+f.off)%60)+60)%60;if(u>15.5)continue;const{w,h,who,sheet:o}=f,dir=who%2?-1:1,s=Math.max(5,Math.round(w*.23)),hr=Math.max(3,Math.round(w*.13));
  // in from one side, a wander, a pause, then away
  const stops=[[0,-.35],[2.6,.42],[4.4,.42],[6.6,.66],[9,.66],[11,.36],[12.6,.36],[15.5,1.35]];let X=0,moving=0;for(let i=1;i<stops.length;i++)if(u<=stops[i][0]){const[a,p]=stops[i-1],[z,q]=stops[i],v=(u-a)/(z-a);X=p+(q-p)*(i===1||i===7?v:ease(v));moving=p!==q;break}
  if(who===2&&u<12.6)X=.5+(X-.5)*.6*(u<2.6?1.7:1);X=Math.round((dir>0?X:1-X)*w);const face=(u>11?1:u>4.4&&u<9?1:u>9?-1:1)*dir,bob=moving?Math.round(Math.abs(Math.sin(u*4.2))):0,top=Math.round(h*(who===2?.4:who===3?.52:.46))-bob;
  const G=g;g=o.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);const D='#2c1a16',N=top+hr;
  disc(X,top,hr,D);R(X+(face>0?hr:-hr-1),top,2,2,D);// head and nose
  if(who===0)disc(X-face*(hr-1),top-hr+1,Math.max(2,hr>>1),D);else if(who===1){R(X-hr-1,top-hr,hr*2+3,hr,D);R(X-face*hr-1,top-1,3,hr*2+3,D)}else if(who===3)for(let i=-hr;i<=hr;i+=2)R(X+i,top-hr-1+(Math.abs(i)>hr-2?2:0),2,3,D);else if(who===4){R(X-hr,top-hr-1,hr*2+1,3,D);R(X+(face>0?hr-1:-hr-3),top-hr+1,5,2,D)}
  for(let j=0;j<h-N;j++){const q=Math.min(s,s*.42+j*.85)-(j>h*.3?1:0);R(X-q,N+j,q*2+1,1,D)}
  // hands busy: a mug, the curtain, a stretch
  const busy=ramp(u,4.6,5.3)*(1-ramp(u,8,8.8));if(busy>0){const y=N+Math.round(h*.2-busy*h*.17),x=X+face*Math.round(s*.6+busy*s*.55);line(X+face*s*.7,N+h*.17,x,y,D,3);if(who%2===0){R(x-1+face,y-4,4,4,D);R(x+face*4,y-3,1,2,D)}}
  if(who===3&&u>9&&u<11.4){const v=Math.sin(u*7);line(X-s*.7,N+6,X-s-3+v,N-3,D,2);line(X+s*.7,N+6,X+s+3-v,N-3,D,2)}
  g.globalCompositeOperation='destination-out';g.drawImage(f.mask,0,0);g=G;out.globalAlpha=.93;out.drawImage(o,f.x,f.y);out.globalAlpha=1}}

// small painted figures. (x,y) is the ground between the feet
const px=(x,y,d)=>(l,t,w,h,c)=>R(d>0?x+l:x-l-w,y-t,w,h,c);
function leg(P,s,lift,w,c,hi,shoe,hip=27){for(let j=0;j<hip-2;j++){const q=j/(hip-3),k=s*q**1.25+(lift>0?Math.sin(q*Math.PI)*lift*1.1:0);P(Math.round(k-w/2),hip-j+(q>.55?lift*(q-.55)/.45:0),w,1,c);P(Math.round(k+w/2-1),hip-j+(q>.55?lift*(q-.55)/.45:0),1,1,hi)}P(Math.round(s-w/2),3+lift,w+3,3,shoe);P(Math.round(s-w/2),1+lift,w+3,1,'#17151a')}
function man(x,y,view,d,ph,o={}){x=Math.round(x);y=Math.round(y);const C='#59647e',CL='#8291ad',CD='#3b4358',TR='#6a5c50',TL='#8b7b6b',SK='#e0a985',SD='#b57f62',CAP='#8b7a5f',CPD='#665842',SC='#b8433f',SC2='#7f2b2f',P=px(x,y,d),bob=o.still?0:Math.round(Math.abs(Math.cos(ph))),up=t=>t+bob;
  if(view==='side'){const s=o.still?2:Math.sin(ph)*8,la=o.still?0:Math.max(0,Math.cos(ph))*3,lb=o.still?0:Math.max(0,-Math.cos(ph))*3;
    if(o.still)leg(P,-3,0,6,'#4b4038','#5d5045','#2c2320');else leg(P,-s,lb,6,'#4b4038','#5d5045','#2c2320');
    const arm=o.still?0:Math.sin(ph)*5;for(let j=0;j<17;j++)P(-2+Math.round(-arm*j/17),up(47-j),4,1,CD);
    leg(P,s,la,6,TR,TL,'#3a2c26');
    for(let j=0;j<33;j++){const f=j/33,a=-7-Math.round(f*2)-(j>24&&!o.still?Math.round(Math.sin(ph)*1.2):0),z=6+Math.round(f*2);P(a,up(52-j),z-a,1,C);P(a,up(52-j),3,1,CD);P(z-2,up(52-j),2,1,CL)}
    P(1,up(50),1,28,CD);for(let j=0;j<4;j++)P(3,up(45-j*6),1,1,'#d3b36c');P(-7,up(26),6,1,CD);P(-9,up(20),17,1,CD);P(-6,up(33),5,4,CD);P(-6,up(33),5,1,CL);
    P(-5,up(54),11,4,SC);P(-5,up(51),11,1,SC2);P(-8,up(53),4,9,SC);P(-8,up(53),1,9,SC2);P(-6,up(45),2,1,SC2);
    P(-4,up(63),9,10,SK);P(-4,up(63),3,9,'#8d8a88');P(-1,up(59),2,3,SD);P(5,up(60),2,2,SK);P(5,up(58),2,1,SD);P(3,up(61),1,2,'#2a1c1a');P(2,up(63),3,1,'#8d8a88');P(1,up(57),5,2,'#9a9693');P(3,up(55),3,1,SD);
    P(-5,up(67),10,4,CAP);P(-4,up(68),8,1,'#a89473');P(-5,up(64),12,1,CPD);P(4,up(65),5,2,CAP);P(5,up(64),4,1,CPD);
    // near arm, holding the lead or talking with it
    const g1=o.talk||0,hx=5+Math.round(g1*4),hy=32+Math.round(g1*11);for(let j=0;j<9;j++)P(-2+Math.round(j*.25),up(48-j),5,1,j<1?CL:C);for(let j=0;j<=10;j++){const f=j/10;P(Math.round(f*hx),up(40+(hy-40)*f),4,3,j%9?C:CL)}P(hx+3,up(hy),3,3,SK);return[x+d*(hx+4),y-up(hy-1)]}
  const l=o.still?0:Math.sin(ph),front=view==='front';for(const e of[-1,1]){const k=Math.max(0,l*e)*4,a=e<0?-6:1;R(x+a,y-27,6,25-k,e<0?'#5c5046':TR);R(x+a+(e<0?0:5),y-27,1,25-k,e<0?'#4b4038':TL);R(x+a-(e<0?1:0),y-3-k,7,3,'#3a2c26')}
  for(let j=0;j<33;j++){const w=8+Math.round(j*.07);R(x-w,y-up(52-j),w*2,1,C);R(x-w,y-up(52-j),3,1,CD);R(x+w-2,y-up(52-j),2,1,CL)}for(const e of[-1,1]){const k=Math.round(l*e*2);R(x+(e<0?-11:8),y-up(50),4,20+k,e<0?CD:C);R(x+(e<0?-11:8),y-up(50)+20+k,4,3,SK)}
  if(front){R(x,y-up(48),1,28,CD);for(let j=0;j<4;j++)R(x+2,y-up(45-j*6),1,1,'#d3b36c');R(x-6,y-up(31),4,1,CD);R(x+3,y-up(31),4,1,CD)}else{R(x,y-up(34),1,15,CD);R(x-4,y-up(36),9,2,CD)}
  R(x-6,y-up(54),12,4,SC);R(x-6,y-up(51),12,1,SC2);if(front){R(x+1,y-up(51),4,9,SC);R(x+4,y-up(51),1,9,SC2)}
  R(x-5,y-up(63),10,10,front?SK:'#8d8a88');if(front){R(x-6,y-up(60),1,3,SD);R(x+5,y-up(60),1,3,SD);R(x-3,y-up(60),2,1,'#2a1c1a');R(x+2,y-up(60),2,1,'#2a1c1a');R(x,y-up(59),1,2,SD);R(x-3,y-up(57),6,2,'#9a9693');R(x-1,y-up(55),3,1,SD)}else R(x-5,y-up(55),10,2,SD);
  R(x-6,y-up(67),12,4,CAP);R(x-5,y-up(68),10,1,'#a89473');R(x-6,y-up(64),12,1,CPD);if(front)R(x-5,y-up(63),10,1,CPD);return[x+(front?10:-9),y-up(30)]}
function dog(x,y,d,ph,m,o={}){x=Math.round(x);y=Math.round(y);const W1='#e4d9c4',W2='#b8a88f',T='#a86f3f',TD='#7a4c2b',P=px(x,y,d);
  if(o.sit){const w=Math.round(Math.sin(m*9)*2);P(-11,4,5,2,T);P(-12-(w>0?1:0),5+w,3,2,TD);for(let j=0;j<12;j++)P(-7+Math.round(j*.1),13-j-1+1,8+Math.round(j*.35),1,j<5?T:W1);P(-7,6,6,6,W1);P(-7,2,8,2,W2);P(2,9,3,9,W1);P(2,2,5,2,W1);P(4,9,1,8,W2);head(1,19);return[x+d*3,y-12]}
  const t=o.still?0:ph*1.6,f=[Math.sin(t),Math.sin(t+3.4),Math.sin(t+1.7),Math.sin(t+5.1)];
  for(const[i,a]of[[1,-7],[3,5]])P(a+Math.round(f[i]*3),6+Math.max(0,Math.round(f[i])),2,6,W2);
  P(-9,13,18,8,W1);P(-10,12,1,6,W1);P(-8,14,15,1,W1);P(-8,14,8,4,T);P(-9,11,4,2,T);P(-8,6,16,1,W2);for(let i=0;i<5;i++)P(-7+i*3,7,1,1,W2);
  for(const[i,a]of[[0,-8],[2,6]]){P(a+Math.round(f[i]*3),6+Math.max(0,Math.round(f[i])),3,6,W1);P(a+Math.round(f[i]*3),2+Math.max(0,Math.round(f[i])),4,2,W1)}
  const w=Math.sin(m*8)*2;for(let j=0;j<7;j++)P(-10-Math.round(j*.35+w*j/9),14+j,2,1,j>4?W1:T);
  function head(a,h){P(a,h,7,7,W1);P(a,h,4,4,T);P(a-1,h+1,3,5,TD);P(a+6,h-3,4,3,W1);P(a+6,h-1,3,1,W1);P(a+9,h-3,2,2,'#1d1618');P(a+5,h-2,1,1,'#1d1618');P(a+1,h-6,5,2,'#c23f3b')}
  head(7,19+(o.still?0:Math.round(Math.abs(f[0])*.6)));return[x+d*9,y-13]}
function lady(x,y,view,d,ph,o={}){x=Math.round(x);y=Math.round(y);const C='#a78bb5',CL='#cdb4d6',CD='#745d85',SK='#e3b698',SD='#b88a70',HR='#d9d6da',SF='#5d8f93',SFL='#8bbcbc',SL='#d08a94',P=px(x,y,d),bob=o.still?0:Math.round(Math.abs(Math.sin(ph))),up=t=>t+bob;
  if(view!=='side'){const k=Math.sin(ph)*3;for(const e of[-1,1]){R(x+(e<0?-5:1),y-8,4,6,SK);R(x+(e<0?-6:0),y-3-Math.max(0,k*e),6,3,SL)}for(let j=0;j<37;j++){const w=7+Math.round(j*.1);R(x-w,y-up(43-j),w*2,1,C);R(x-w,y-up(43-j),3,1,CD);R(x+w-2,y-up(43-j),2,1,CL)}for(const e of[-10,7])R(x+e,y-up(41),4,17,e<0?CD:C);R(x-9,y-up(27),18,2,CD);if(view==='front')R(x,y-up(42),1,34,CD);
    R(x-5,y-up(53),10,11,view==='front'?SK:SF);R(x-6,y-up(55),12,5,SF);R(x-5,y-up(56),10,1,SFL);if(view==='front'){R(x-6,y-up(51),2,8,SF);R(x+4,y-up(51),2,8,SF);R(x-3,y-up(51),6,1,HR);R(x-3,y-up(49),2,1,'#2a1c1a');R(x+2,y-up(49),2,1,'#2a1c1a');R(x-1,y-up(45),3,1,'#b4545c');R(x-2,y-up(42),4,2,SF)}return}
  P(-4,8,4,6,SK);P(1,8,4,6,SK);P(-5,3,7,3,SL);P(0,3,8,3,SL);P(0,4,3,1,'#eab6bd');
  for(let j=0;j<37;j++){const f=j/37,a=-6-Math.round(f*2),z=5+Math.round(f*3);P(a,43-j,z-a,1,C);P(a,43-j,3,1,CD);P(z-2,43-j,2,1,CL)}P(2,42,1,34,CD);P(-8,7,16,1,CL);P(-7,27,14,2,CD);P(3,27,2,7,CD);for(let j=0;j<5;j++)P(-3+(j%2)*5,38-j*6,1,1,'#e8d6ec');
  // elbow tucked across her middle, the other hand with the cigarette
  P(-2,31,8,4,CD);P(4,31,3,3,SK);const r=o.raise||0,hx=8-Math.round(r*1),hy=30+Math.round(r*15);for(let j=0;j<8;j++)P(-3+Math.round(j*.5),40-j,4,1,C);for(let j=0;j<=9;j++){const f=j/9;P(Math.round(1+f*(hx-1)),33+(hy-33)*f,4,3,j<8?C:CL)}P(hx+2,hy+1,3,3,SK);
  const n=o.nod||0;P(-4,53-n,8,10,SK);P(4,50-n,2,2,SK);P(2,51-n,1,1,'#2a1c1a');P(3,46-n,2,1,'#b4545c');P(1,47-n,2,1,SD);P(-1,54-n,5,2,HR);P(-6,55-n,9,4,SF);P(-7,53-n,6,9,SF);P(-5,56-n,7,1,SFL);P(-7,46-n,2,4,SFL);P(-2,44-n,4,2,SF);P(1,43-n,2,2,SFL);
  P(hx+4,hy+1,4,1,'#f4efe4');return[x+d*(hx+8),y-hy-1]}

function drawDoor(d,o,leaf){const{x,y}=d;if(o<=0)return;if(!leaf){vert(out,y,y+78,['#5e3018','#c47a35','#f0b262'],x-18,36);g=out;R(x-18,y+56,36,1,'#6b3a1c');R(x+4,y+14,10,13,'#4a2614');R(x+5,y+15,8,11,'#d9a566');R(x-13,y+30,1,26,'#4a2614');R(x-16,y+30,7,2,'#4a2614');for(let i=0;i<5;i++)R(x-18+i*8,y+72+(i%2),6,1,'#8d4a26');R(x-18,y,36,2,'#3c1e10');out.globalCompositeOperation='lighter';orb(out,x,y+92,58*o,'255,170,90',.26*o,.5);out.globalCompositeOperation='source-over';return}
  const w=Math.max(4,Math.round(36*(1-o*.86)));out.drawImage(front,x-18,y,36,78,x-18,y,w,78);out.globalAlpha=.45*o;out.fillStyle='#0c0a10';out.fillRect(x-18,y,w,78);out.globalAlpha=1;out.fillStyle='#e9b878';out.fillRect(x-18+w,y,1,78);}
// paint a figure on a small sheet, light it like the street, then place it
const sheets=[];function figure(i,x,y,fn){const s=sheets[i]??=[mk(110,84),mk(110,84)],ox=Math.round(x)-55,oy=Math.round(y)-78,a=s[0].getContext('2d'),c=s[1].getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,110,84);a.translate(-ox,-oy);const G=g;g=a;const r=fn();g=G;
  c.globalCompositeOperation='source-over';c.clearRect(0,0,110,84);c.drawImage(s[0],0,0);c.globalCompositeOperation='multiply';c.globalAlpha=.84;c.drawImage(lightMap,-ox,-oy);c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(s[0],0,0);out.drawImage(s[1],ox,oy);mirrored.push([s[1],ox,oy]);return r}
let mirrored=[];
function shadow(x,y,w){out.globalAlpha=.4;out.fillStyle='#07090f';for(let j=-2;j<=2;j++){const q=Math.round(w*Math.sqrt(1-(j/2.6)**2));out.fillRect(Math.round(x)-q,Math.round(y)+j,q*2,1)}out.globalAlpha=1}
function smoke(x,y,m,n,a){for(let i=0;i<n;i++){const q=(m*.22+i/n)%1;orb(out,x+Math.sin(q*6+m*.8+i)*4*q+q*7,y-q*34,1.5+q*8,'190,194,210',a*(1-q)*Math.min(1,q*8))}}
function neighbours(m){mirrored=[];if(calm.matches||doors.length<3)return;const T=m-born-FIRST;if(T<0)return;
  const n=Math.floor(T/WALK),s=T-n*WALK,[A,,B]=doors,ground=b+14,step=b-37,v=Math.max(30,(A.x-X0+45)/24);
  if(counted!==n){counted=n;try{localStorage.setItem('project-one-walks',walks+n+1)}catch{}}
  // every third walk is timed so the two of them meet. Kept on a plain count
  const chat=(walks+n)%3===2,gone=6+(A.x-X0+45)/v,back=gone+90,spot=B.x+38,meet=back+Math.max(0,X1+45-spot)/v,on=meet+(chat?20:0),home=on+(spot-A.x)/v,q=s-(chat?meet-36:40),stub=chat?82:64;
  const doorA=Math.max(ease(ramp(s,0,1.1))*(1-ease(ramp(s,4,5.2))),ease(ramp(s,home+2.4,home+3.6))*(1-ease(ramp(s,home+5.8,home+7)))),doorB=Math.max(ease(ramp(q,0,1.1))*(1-ease(ramp(q,3.4,4.6))),ease(ramp(q,stub+1.2,stub+2.2))*(1-ease(ramp(q,stub+4.4,stub+5.6))));
  // number 51
  if(q>0&&q<stub+5.6){drawDoor(B,doorB,0);const leaving=ramp(q,1.4,3.8),going=ramp(q,stub+.6,stub+3.2),f=going>0?1-going:leaving,x=B.x+9*f,y=step+23*f,moving=(leaving>0&&leaving<1)||(going>0&&going<1),out_=q>=3.8&&q<stub+.6;
    if(y<step+2)drawDoor(B,0,1);const drag=out_?(q-6)%7.5:9,near=chat&&s>meet-7&&s<on+6,talking=chat&&s>meet&&s<on,herTurn=talking&&Math.floor((s-meet)/3.4)%2===0,raise=q>5&&q<stub&&!herTurn?ease(ramp(drag,0,.8))*(1-ease(ramp(drag,2,2.9))):0;
    if(out_)shadow(x,y,9);const tip=figure(0,x,y,()=>lady(x,y,!out_?(going>0?'back':'front'):'side',near?1:Math.floor(q/16)%2?1:-1,q*7,{still:!moving,raise,nod:herTurn&&Math.sin(s*7)>.4?1:0}));
    if(out_&&q>5&&tip&&q<stub){const hot=raise>.9?1:.55;out.fillStyle='#ff9a4a';out.globalAlpha=hot;out.fillRect(Math.round(tip[0]),Math.round(tip[1]),1,1);orb(out,tip[0],tip[1],4+hot*3,'255,140,60',.5*hot);out.globalAlpha=1;smoke(tip[0],tip[1],m,5,.28);if(q<5.8)orb(out,tip[0],tip[1],11,'255,210,120',.7);if(drag>3&&drag<5.4){const f=(drag-3)/2.4,d=near?1:Math.floor(q/16)%2?1:-1;for(let i=0;i<4;i++)orb(out,x+d*(8+f*20+i*3),y-46-f*9-i*2,2+f*8+i,'196,200,216',.3*(1-f))}}
    drawDoor(B,doorB,1)}
  // number 47
  const outbound=s<gone,inbound=s>=back&&s<home+7;if(outbound||inbound){let x=A.x,y=step,view='front',d=-1,ph=0,still=false,talk=0,sit=false;
    if(s<6){const f=ramp(s,1.7,5.4);y=step+(ground-step)*f;ph=f*15;still=f<=0||f>=1}
    else if(outbound){x=A.x-(s-6)*v;y=ground;view='side';ph=(s-6)*v*.21}
    else if(s<meet){x=X1+45-(s-back)*v;y=ground;view='side';ph=(s-back)*v*.21}
    else if(s<on){x=spot;y=ground;view='side';still=true;sit=s>meet+1&&s<on-1;const turn=Math.floor((s-meet)/3.4)%2;talk=turn?.5+.5*Math.sin(s*3.1):s<meet+1.6?ramp(s,meet,meet+.5):0}
    else if(s<home){x=spot-(s-on)*v;y=ground;view='side';ph=(s-on)*v*.21}
    else{const f=ramp(s,home+.3,home+4.4);y=ground+(step-ground)*f;view='back';ph=f*15;still=f<=0||f>=1}
    const stairs=view!=='side',indoors=y<=step+1;if(stairs&&doorA>0){drawDoor(A,doorA,0)}if(!indoors)shadow(x,y,9);
    const dx=stairs?x+13*ramp(y,step,step+20)+3:x+d*27,dy=stairs?Math.min(ground+1,y+(view==='front'?5:3)*ramp(y,step,step+12)):y+1;
    if(!indoors)shadow(dx,dy,9);let hand;figure(1,x-4,y,()=>{hand=man(x,y,view,d,ph,{still,talk})});
    const neck=figure(2,dx,dy,()=>dog(dx,dy,d,ph,m,{still,sit}));// the lead, with a little slack
    for(let i=0;i<=20;i++){const f=i/20;out.fillStyle='#5b2f2c';out.fillRect(Math.round(hand[0]+(neck[0]-hand[0])*f),Math.round(hand[1]+(neck[1]-hand[1])*f+Math.sin(f*Math.PI)*4),1,1)}
    if(stairs&&doorA>0)drawDoor(A,doorA,1)}
  out.drawImage(lampFront,lamp.x-22,b-92)}

/* ---------- daylight and weather ---------- */
// Everything is painted twice, once for night and once for day, then mixed to match the sun. `now` is what the picture shows, `aim` is where it is heading
const RAINY={day:0,low:0,cloud:1,rain:1,snow:0,fog:.15,wind:1,thunder:0,wet:1,alt:-30,az:0,moon:.5};let now={...RAINY},aim={...RAINY},night={},dayPaint={},skyC,skyN,stars,cloudT,valleyD,mistD,shown='',flash=0,nextFlash=0,eased=0;
const mixN=(a,z,t)=>a+(z-a)*t,rgb=c=>`rgb(${c.map(Math.round)})`,mix3=(p,q,t)=>p.map((v,i)=>mixN(v,q[i],t)),step01=(v,a,z)=>ease(ramp(v,a,z));
// turn night paint for the far city into hazy daylight paint
function grade(c){const o=mk(c.width,c.height),x=o.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const d=x.getImageData(0,0,o.width,o.height),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],q=p[i+1],u=p[i+2],l=(r*.3+q*.59+u*.11)/255,w=Math.max(0,r-u)/255,v=88+Math.min(1,l*1.42)*150;p[i]=v*.86+w*66;p[i+1]=v*.96+w*24;p[i+2]=v*1.11-w*50}x.putImageData(d,0,0);return o}
const DAYLIGHT=[226,232,242];
function tinted(o,src,col){const x=o.getContext('2d');x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,o.width,o.height);x.globalCompositeOperation='destination-in';x.drawImage(src,0,0);x.globalCompositeOperation='source-over'}
function daylit(src){const o=mk(src.width,src.height);o.getContext('2d').drawImage(src,0,0);tinted(o,src,rgb(DAYLIGHT));return o}
const gradient=(G,h,list)=>{const q=G.createLinearGradient(0,0,0,h);list.forEach((c,i)=>q.addColorStop(i/(list.length-1),c));G.fillStyle=q};
function paintSky(){const G=skyC.getContext('2d'),{day,low,cloud,alt,az}=now,h=sy+20,clear=1-Math.min(1,cloud);G.globalAlpha=1;G.globalCompositeOperation='source-over';G.drawImage(skyN,0,0);
  if(day<1&&clear>.02){G.globalAlpha=clear;gradient(G,h,['#040817','#081027','#101a3a','#1d2850','#343c63','#4b4a68']);G.fillRect(0,0,W,h);G.drawImage(stars,0,0);
    // the moon, with its real phase, once the cloud is thin enough
    G.globalAlpha=Math.max(0,Math.min(1,(clear-.12)*2));const x=X0+Math.round((X1-X0)*.66),y=Math.round(tall?H*.3:74),r=tall?17:14,ph=now.moon;pool(G,x,y,r*7,'190,205,245',.3);for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6)),c=Math.cos(ph*2*Math.PI),a=ph<.5?c*w:-w,z=ph<.5?w:-c*w;if(z-a>=1){G.fillStyle='#e9e6d8';G.fillRect(Math.round(x+a),y+j,Math.round(z-a),1);for(const[cx,cy,cr]of[[-4,-3,3],[4,2,4],[-2,6,2]]){const q=cr*cr-(j-cy)**2;if(q>0){const k=Math.sqrt(q),p=Math.max(a,cx-k),e=Math.min(z,cx+k);if(e>p){G.fillStyle='#c9c8c2';G.fillRect(Math.round(x+p),y+j,Math.round(e-p),1)}}}}}}
  if(day>0){G.globalAlpha=day;const A=[[62,116,186],[92,146,206],[132,176,219],[172,202,227],[205,219,229],[222,226,226]],B=[[126,137,152],[140,150,164],[156,165,177],[172,179,188],[186,191,197],[196,199,202]];gradient(G,h,A.map((c,i)=>rgb(mix3(c,B[i],Math.min(1,cloud)**1.4))));G.fillRect(0,0,W,h);G.fillStyle=rgb(mix3([205,214,222],[178,184,192],cloud));G.fillRect(0,h,W,H)}
  // sunrise and sunset colour along the horizon
  if(low>.01){G.globalAlpha=low*(1-.62*Math.min(1,cloud));const q=G.createLinearGradient(0,0,0,h);for(const[k,c]of[[0,'rgba(70,60,120,.1)'],[.4,'rgba(150,90,140,.32)'],[.7,'rgba(238,130,110,.62)'],[.92,'rgba(255,178,104,.85)'],[1,'rgba(255,202,130,.9)']])q.addColorStop(k,c);G.fillStyle=q;G.fillRect(0,0,W,h)}
  if(alt>-1.5&&cloud<.9){const x=X0+(X1-X0)*Math.max(.04,Math.min(.96,(az-70)/220)),y=sy-24-Math.min(1,alt/58)*(sy-70),v=Math.min(1,(.9-cloud)*2.4),c=low>.5?'255,196,120':'255,244,214';G.globalAlpha=1;pool(G,x,y,150,c,.75*v);G.globalAlpha=v;const G0=g;g=G;disc(Math.round(x),Math.round(y),11,low>.5?'#ffd494':'#fff8e2');g=G0}
  G.globalAlpha=1}
// mix night and day into the pictures the frame loop uses
function blend(){const{day,low,cloud}=now,sun=1-Math.min(1,cloud),tint=rgb(mix3([255,255,255],mix3(mix3([196,203,214],[255,250,240],sun),[255,206,166],low*.75*(.3+.7*sun)),Math.min(1,day*1.4)));
  const lay=(cur,n,d)=>{const x=cur.getContext('2d');x.globalAlpha=1;x.globalCompositeOperation='copy';x.drawImage(n,0,0);if(day>0){x.globalCompositeOperation='source-atop';x.globalAlpha=day;x.drawImage(d,0,0);x.globalAlpha=1;tinted(cur,n,tint)}x.globalCompositeOperation='source-over'};
  paintSky();lay(back,night.city,dayPaint.city);lay(front,night.front,dayPaint.front);lay(tree.wood,night.wood,dayPaint.wood);tree.leaves.forEach((l,i)=>lay(l,night.leaves[i],dayPaint.leaves[i]));
  {const x=lightMap.getContext('2d');x.globalAlpha=1;x.drawImage(night.light,0,0);if(day>0){x.globalAlpha=day;x.fillStyle=rgb(DAYLIGHT.map((v,i)=>v*parseInt(tint.slice(4).split(',')[i])/255));x.fillRect(0,0,W,H);x.globalAlpha=1}}
  {const x=base.getContext('2d');x.drawImage(skyC,0,0);x.drawImage(back,0,0);drawEye(x,0);x.drawImage(front,0,0);for(const l of[tree.wood,...tree.leaves])x.drawImage(l,0,0)}
  for(const[c,m,x,y]of[[lampFront,night.lampMask,0,0],[cab,night.cabMask,-cab.x,-cab.y]]){const q=c.getContext('2d');q.globalCompositeOperation='copy';q.drawImage(m,0,0);q.globalCompositeOperation='source-in';q.drawImage(base,x,y);q.globalCompositeOperation='source-over'}
  $c('vig').style.opacity=1-.72*day}
const copyOf=c=>{const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o};
// ease towards the latest weather and sun over a few seconds, a few steps a second
function drift2(t){if(t-eased<110)return;eased=t;let moved=false;for(const k in aim){const gap=aim[k]-now[k];if(!gap)continue;if(k==='alt'||k==='az'||k==='moon'||Math.abs(gap)<.004)now[k]=aim[k];else now[k]+=gap*.12;moved=true}
  if(moved){const key=['day','low','cloud','alt','moon'].map(k=>Math.round(now[k]*200)).join();if(key!==shown){shown=key;blend()}}}
function setSky(w){const alt=w.alt,first=!setSky.done;aim={day:step01(alt,-7,5),low:step01(alt,-9,-1)*(1-step01(alt,3,13)),cloud:Math.min(1,w.cloud),rain:w.rain,snow:w.snow,fog:w.fog,wind:Math.max(.35,Math.min(1.7,w.wind/20)),thunder:w.thunder,wet:w.wet,alt,az:w.az,moon:w.moon};if(first){setSky.done=true;now={...aim};shown='';blend()}if(calm.matches){now={...aim};blend();draw(performance.now())}}

/* ---------- put it together ---------- */
function build(){
  // a phone held upright gets its own framing: the same street, closer in. The canvas is wider than the screen and X0 to X1 is the part you see
  tall=innerWidth/innerHeight<.62;const SEEN=720,hwTall=180;
  const dpr=Math.min(devicePixelRatio||1,3),pw=Math.max(1,innerWidth*dpr),ph=Math.max(1,innerHeight*dpr),kr=Math.max(1,Math.round(ph/820)),fits=ph/kr>=735&&ph/kr<=905,k=tall?pw/SEEN:Math.min(fits?kr:ph/820,pw/1060),f=1;
  W=tall?1060:Math.ceil(pw/k);X0=tall?Math.round(530+hwTall*2.235+60-SEEN):0;X1=tall?X0+SEEN:W;H=Math.ceil(ph/k);const cw=W*k*f/dpr+'px',ch=H*k*f/dpr+'px';
  cv.width=W;cv.height=H;air.width=Math.ceil(W/4);air.height=Math.ceil(H/4);for(const c of[cv,air]){c.style.width=cw;c.style.height=ch;c.style.left=-X0*k/dpr+'px'}cv.style.imageRendering=k<1.9&&k!==1?'auto':'';
  seed=90210;lights=[];glows=[];halos=[];stacks=[];puffs=[];folk=[];doors=[];splash=[];roadY=Math.round(H*(tall?.83:.8));b=roadY-48;sy=b-66;
  const half=Math.round(W/2),gx=Math.round(W*.192),cx=Math.round(W*.635),cy=roadY-70;
  skyN=mk(W,H);g=skyN.getContext('2d');sky();back=mk(W,H);g=back.getContext('2d');skyline();night.city=copyOf(back);{const o=copyOf(skyN);o.getContext('2d').drawImage(back,0,0);night.all=o}
  front=mk(W,H);g=front.getContext('2d');park(half,gx);
  // york stone pavement, slabs running towards us
  R(0,b,W,roadY-b,'#77757d');{const rows=[0,10,23,42];for(let r=0;r<3;r++){const y0=b+rows[r],h=rows[r+1]-rows[r];for(let x=-W*.15-(r%2)*24;x<W*1.15;x+=48+r*3){const q=e=>W/2+(e-W/2)*(1+(rows[r])*.0022),c=mix('#6b6972','#8b878c',rnd());poly([[q(x),y0],[q(x+47+r*3),y0],[W/2+(x+47+r*3-W/2)*(1+rows[r+1]*.0022),y0+h],[W/2+(x-W/2)*(1+rows[r+1]*.0022),y0+h]],c)}R(0,y0,W,1,'#46464f');R(0,y0+1,W,1,'#96929a')}}grain(0,b,W,42,1);
  for(let i=0;i<60;i++){const x=rnd()*W,y=b+4+rnd()*34;R(x,y,3,1,rnd()<.5?'#8a6236':'#5d4a30');R(x+1,y-1,1,1,'#a67c42')}// fallen leaves
  R(0,roadY-9,W,3,'#aaa6a8');R(0,roadY-9,W,1,'#d8d3d0');R(0,roadY-6,W,7,'#54545f');R(0,roadY,W,1,'#2a2b35');for(let x=0;x<W;x+=70){R(x,roadY-9,1,9,'#34343f');R(x+1,roadY-9,1,3,'#d8d3d0')}
  R(0,roadY+1,W,H,'#343843');grain(0,roadY+1,W,H-roadY,.8);for(let i=0;i<W*22;i++)R(rnd()*W,roadY+2+rnd()*(H-roadY),1,1,rnd()<.45?'#4a4e5b':'#262932');for(const v of[12,18]){R(0,roadY+v,W,2,'#a5843f');for(let i=0;i<W*.5;i++)R(rnd()*W,roadY+v+ri(0,1),ri(1,3),1,'#5f5134')}
  tall?plane(X0+20,b+20,LEAF,.75,1.75):plane(Math.round(W*.062),b+20);
  {const X=Math.round(W*.3);R(X,roadY+3,34,8,'#1a1c25');for(let i=0;i<34;i+=4)R(X+i,roadY+3,2,8,'#5a5e6c')}// drain
  {const y=roadY+(H-roadY)*.77;for(let x=-30;x<W;x+=132){poly([[x,y],[x+72,y],[x+75,y+6],[x-2,y+6]],'#8f9097');for(let i=0;i<30;i++)R(x+rnd()*72,y+rnd()*6,ri(1,3),1,'#4b4e59')}}
  const hw=tall?hwTall:(W-half)/2.55;for(let i=0;i<3;i++)house(half+i*hw,hw+1,ST[i],i);for(const s of stacks)s();
  vert(g,b,b+7,['rgba(0,0,0,.45)','rgba(0,0,0,0)']);lamp={x:Math.round(W*.443),y:roadY-339};{const G=g,all=glows;glows=[];lampFront=mk(44,150);g=lampFront.getContext('2d');g.translate(22-lamp.x,92-b);lampPost(lamp.x,roadY-5,363);glows=all;g=G}lampPost(lamp.x,roadY-5,363);
  const shape=mk(284,144);g=shape.getContext('2d');for(let i=0;i<13;i++){const w=140*Math.sqrt(1-((i-6)/6.6)**2);R(142-w,119+i,w*2,1,'#07090f')};g.drawImage(drawCab(),0,0);g=front.getContext('2d');g.drawImage(shape,cx,cy);
  glows.push(()=>{R(cx+126,cy+1,38,9,'#d8761c');R(cx+127,cy+2,36,7,'#ffbf5c');const T=['11101001010111','01010101100010','01011100100010','01010101010111'];T.forEach((r,j)=>[...r].forEach((v,i)=>v==='1'&&R(cx+138+i,cy+4+j,1,1,'#5b2c0c')));R(cx+126,cy+10,38,1,'#0a0c14');for(let j=0;j<12;j++)R(cx+5+(j<2||j>9?1:0),cy+74+j,5-(j<2||j>9?1:0),1,'#fff6d8');R(cx+7,cy+77,2,6,'#ffffff');R(cx+270,cy+72,4,13,'#e8412f');R(cx+271,cy+74,2,4,'#ffb3a0');R(cx+270,cy+80,4,1,'#7a1a14')});
  // light: a dark blue night, then warm pools multiplied into the paint
  const lm=mk(W,H),L=lm.getContext('2d');L.fillStyle='rgb(62,74,104)';L.fillRect(0,0,W,H);L.globalCompositeOperation='lighter';
  for(const l of lights)pool(L,...l);pool(L,lamp.x,lamp.y+27,375,'255,150,72',1);pool(L,lamp.x+6,lamp.y+15,180,'255,176,100',.6);pool(L,lamp.x,roadY,255,'255,150,74',.75,.42);pool(L,cx-50,cy+92,120,'255,232,180',.9,.55);pool(L,cx+282,cy+80,54,'255,60,40',.6);pool(L,W*.97,b-150,285,'255,150,76',.4);
  dayPaint={front:daylit(front),wood:daylit(tree.wood),leaves:tree.leaves.map(daylit),city:grade(night.city)};
  const lit=mk(W,H),T=lit.getContext('2d');T.drawImage(front,0,0);T.globalCompositeOperation='multiply';T.drawImage(lm,0,0);T.globalCompositeOperation='destination-in';T.drawImage(front,0,0);T.globalCompositeOperation='source-over';
  tree.wood=shade(tree.wood,lm);tree.leaves=tree.leaves.map(l=>shade(l,lm));
  front=lit;const gl=mk(W,H);g=gl.getContext('2d');seed=77;for(const q of glows)q();chooseFolk();T.drawImage(gl,0,0);
  // by day the same rooms are seen dimly through the glass
  {const x=gl.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle='rgba(58,70,90,.66)';x.fillRect(0,0,W,H);dayPaint.front.getContext('2d').drawImage(gl,0,0)}g=T;night.light=lm;lightMap=copyOf(lm);
  g.globalCompositeOperation='source-atop';for(const h of halos)pool(g,h[0],h[1],h[2]*1.5,'255,150,64',.34);pool(g,lamp.x,lamp.y+27,225,'255,154,74',.3);g.globalCompositeOperation='source-over';
  base=mk(W,H);
  night.lampMask=copyOf(lampFront);night.cabMask=copyOf(shape);cab=shape;cab.x=cx;cab.y=cy;
  night.front=front;front=copyOf(front);night.wood=tree.wood;tree.wood=copyOf(tree.wood);night.leaves=tree.leaves;tree.leaves=tree.leaves.map(copyOf);skyC=mk(W,H);
  stars=mk(W,sy);{const q=stars.getContext('2d');for(let i=0;i<W*.42;i++){const v=rnd(),y=rnd()**1.5*sy*.8;q.fillStyle=v<.12?'#f2f0e6':v<.4?'#a9b4d8':'#5f6c98';q.globalAlpha=1-y/sy*.8;q.fillRect(Math.floor(rnd()*W),Math.floor(y),1,1);}}
  // puddles decide where the road mirrors the street
  const rh=H-roadY-1;refl=mk(W,rh);wet=mk(W,rh);{const x=wet.getContext('2d'),d=x.createImageData(W,wet.height),n=noise(64,5),m2=noise(256,9);for(let j=0;j<wet.height;j++)for(let i=0;i<W;i++){const v=n(i*.012,j*.047)*.7+m2(i*.06,j*.23)*.3;d.data[(j*W+i)*4+3]=255*(.34+.62*Math.max(0,Math.min(1,(v-.38)/.22)))}x.putImageData(d,0,0)}
  valley=fogTile(320,120,[104,116,150],y=>Math.sin(y*Math.PI)**1.2,31,.4);mist=fogTile(320,120,[126,132,156],y=>Math.sin(y*Math.PI)**1.5,47,.42);
  valleyD=fogTile(320,120,[222,228,236],y=>Math.sin(y*Math.PI)**1.2,31,.4);mistD=fogTile(320,120,[232,236,241],y=>Math.sin(y*Math.PI)**1.5,47,.42);cloudT=[fogTile(300,140,[250,250,250],y=>Math.sin(y*Math.PI)**1.2,61,.47),fogTile(300,140,[104,114,130],y=>1-y*.75,71,.4)];
  shown='';blend();
  drops=Array.from({length:Math.round(W*H/3300*1.8)},()=>({x:Math.random()*W*1.1,y:Math.random()*H,z:.35+Math.random()*.65}));draw(performance.now())}

function drift(G,t,x,y,w,h,a){x=((x%w)+w)%w;G.globalAlpha=a;for(let q=x-w;q<G.canvas.width;q+=w)G.drawImage(t,q,y,w,h)}
function draw(t){const dt=calm.matches?0:Math.min(50,t-last)/1000;last=t;const m=calm.matches?20:t/1000;
  drift2(t);const{day,rain,snow,fog,wet:damp}=now,on=1-day;
  out.globalAlpha=1;out.drawImage(skyC,0,0);
  if(day>.02){const c=now.cloud;drift(out,cloudT[0],m*3.2*now.wind,sy*.04,W*1.25,sy*.62,day*Math.min(1,c*2.2)*(1-c*.55)*.95);if(c>.45)drift(out,cloudT[1],m*4.6*now.wind+300,-10,W*1.4,sy*.7,day*(c-.45)*.95);out.globalAlpha=1}
  if(flash>0){out.globalAlpha=flash*.5;out.fillStyle='#c3cdf0';out.fillRect(0,0,W,sy+20);out.globalAlpha=1;flash=Math.max(0,flash-dt*1.6)}else if(now.thunder>.5&&!calm.matches){if(!nextFlash)nextFlash=m+6+Math.random()*10;if(m>nextFlash){nextFlash=m+22+Math.random()*45;flash=1;window.Sound?.thunder(1.5+Math.random()*4)}}
  out.drawImage(back,0,0);
  twinkle(m);drawEye(out,m);drawFlag(m);
  // clock face, small in the distance. Always the device's own time
  {const{x,y,r}=clock,d=new Date,mi=d.getMinutes(),hr=d.getHours()%12+mi/60;g=out;disc(x,y,r,'#a5793f');disc(x,y,r-1,'#2a2430');disc(x,y,r-2,'#f3d290');disc(x,y,r-5,'#fff1cb');arc(x,y,r-5,0,6.283,'#b98f55');
    for(let i=0;i<60;i+=i%5?1:1){const a=i*Math.PI/30;if(i%5===0)line(x+Math.sin(a)*(r-3),y-Math.cos(a)*(r-3),x+Math.sin(a)*(r-4.4),y-Math.cos(a)*(r-4.4),'#3b2c22')}for(let i=0;i<12;i++){const a=i*Math.PI/6;R(x+Math.sin(a)*3,y-Math.cos(a)*3,1,1,'#d9b67c')}
    const hand=(a,l,w)=>line(x-Math.sin(a)*2,y+Math.cos(a)*2,x+Math.sin(a)*l,y-Math.cos(a)*l,'#15131c',w);hand(hr*Math.PI/6,6,2);hand(mi*Math.PI/30,10,1);R(x,y,1,1,'#c9964c');
    // red warning lights blink on the tall towers
    beacons.forEach((q,i)=>{const p=1.9+(i*.37)%1.3,u=(m/p+i*.618)%1,f=Math.sin(m*31+i*9)*Math.sin(m*17.3+i*5),v=calm.matches?1:u<.52?Math.min(1,u*9,(.52-u)*6)*(f>.55?.35:1):0;if(v>.12){out.globalAlpha=v;R(q[0],q[1],1,1,'#ff5a46');R(q[0]-1,q[1],3,1,'rgba(255,80,60,.35)');orb(out,q[0],q[1],10,'255,70,50',v*.7)}})}out.globalAlpha=1;
  // mist rolls through the valley, smoke leaves the chimneys
  const thick=1+fog*1.1;for(const[tile,a]of[[valley,on],[valleyD,day*(.35+fog*.7)]])if(a>.01){drift(out,tile,m*6,sy-120,W*.9,190,Math.min(1,.38*thick*a));drift(out,tile,-m*3.6+200,sy-62,W*.7,130,Math.min(1,.62*thick*a))}
  if(fog>.3){out.globalAlpha=(fog-.3)*.8;gradient(out,sy+20,[rgb(mix3([44,50,70],[196,202,208],day)),rgb(mix3([88,92,112],[214,218,221],day))]);out.fillRect(0,0,W,b)}
  for(const p of puffs)for(let i=0;i<9;i++){const q=(m*.085+i/9)%1;orb(out,p.x+q*105+Math.sin(q*7+m*.4)*7,p.y-q*93,6+q*31,'122,126,146',.3*(1-q)*Math.min(1,q*7))}
  out.globalAlpha=1;out.drawImage(front,0,0);drawFolk(m-born);neighbours(m);drawTree(m);
  // the wet road mirrors the street
  const X=refl.getContext('2d'),rh=refl.height;X.globalCompositeOperation='copy';X.fillStyle='rgba(0,0,0,0)';X.fillRect(0,0,1,1);X.globalCompositeOperation='source-over';
  for(let r=0;r<rh;r++){const from=roadY-10-r*2.7;if(from<0)break;const o=Math.round(Math.sin(r*.42+m*1.6)*1.7+Math.sin(r*.12-m*.9)*(1.4+r*.022));X.globalAlpha=(r%5===4?.42:.72)*(1-r/rh*.35);X.drawImage(base,0,from,W,1,o,r,W,1)}
  X.globalAlpha=.5;for(const[c,x,y]of mirrored){X.setTransform(1,0,0,-1/2.7,x+Math.round(Math.sin(m*1.6)),(roadY-10-y)/2.7);X.drawImage(c,0,0)}X.setTransform(1,0,0,1,0,0);
  X.globalAlpha=1;X.globalCompositeOperation='destination-in';X.drawImage(wet,0,0);out.globalAlpha=.72*Math.min(1,damp)*(1-.35*day);out.drawImage(refl,0,roadY+1);out.globalAlpha=1;
  out.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const q=[[lamp.x,.34,20],[cab.x+3,.3,13],[cab.x+272,.2,9]][i];for(let j=9;j<rh;j+=2){const w=q[2]*(.55+.45*Math.sin(j*.6+m*2.1+i))*(1-j/rh*.4);out.globalAlpha=q[1]*(1-j/rh)*(j%6?1:.4)*on*(.35+.65*Math.min(1,damp));out.fillStyle=i===2?'#c02a1c':i?'#cdb98c':'#e2812f';out.fillRect(Math.round(q[0]-w+Math.sin(j*.4+m)*2),roadY+j,Math.round(w*2),1)}}
  out.globalCompositeOperation='source-over';out.globalAlpha=1;out.drawImage(cab,cab.x,cab.y);
  // rain or snow, brighter where it falls through lamplight. How much depends on the weather
  const many=drops.length/1.8,wetN=Math.round(many*Math.min(1.8,rain)),snowN=Math.round(many*Math.min(1.8,.5+snow)),white=mix('#a5b3d2','#eef2f8',day);
  for(let i=0;i<snowN;i++){const p=drops[i];p.y+=(24+p.z*34)*dt;p.x-=(9*now.wind+Math.sin(m*.9+i)*9)*dt;if(p.y>roadY-42+p.z*(H-roadY+36)){p.y=-6;p.x=Math.random()*W*1.12}const n=Math.max(0,1-Math.hypot(p.x-lamp.x,(p.y-lamp.y-27)*.8)/200)*on,s=p.z>.88?3:p.z>.58?2:1;out.globalAlpha=Math.min(1,.5+p.z*.5+n*.4);out.fillStyle=n>.08?'#ffe6c2':mix('#c3cde6','#ffffff',day);out.fillRect(Math.round(p.x),Math.round(p.y),s,s)}
  for(let i=0;i<wetN;i++){const p=drops[i];p.y+=(285+p.z*375)*dt;p.x-=(33+p.z*42)*now.wind*dt;const floor=roadY-42+p.z*(H-roadY+36);
    if(p.y>floor){if(p.z>.55&&splash.length<70)splash.push({x:p.x,y:floor,a:0});p.y=-10-Math.random()*50;p.x=Math.random()*W*1.12}
    const n=Math.max(0,1-Math.hypot(p.x-lamp.x,(p.y-lamp.y-27)*.8)/200)*on,l=Math.round(4+p.z*8),x=Math.round(p.x),y=Math.round(p.y);out.globalAlpha=.07+p.z*.17+n*.5+day*.2;out.fillStyle=n>.08?'#ffd49a':white;out.fillRect(x,y,1,l);out.fillRect(x+1,y-l,1,l)}
  out.fillStyle='#b9c3dc';splash=splash.filter(s=>(s.a+=dt*5)<1);for(const s of splash){out.globalAlpha=.5*(1-s.a);const q=Math.round(1+s.a*6),x=Math.round(s.x),y=Math.round(s.y);out.fillRect(x-q,y,2,1);out.fillRect(x+q-1,y,2,1);if(s.a<.35)out.fillRect(x,y-1,1,2)}
  out.globalAlpha=1;
  // soft light and fog, over the pixels
  if(odd++%2&&!calm.matches)return;const q=1/4,aw=air.width;A.setTransform(1,0,0,1,0,0);A.globalAlpha=1;A.clearRect(0,0,aw,air.height);
  for(const[tile,a]of[[mist,on],[mistD,day*(.12+fog*.7)]])if(a>.01){drift(A,tile,m*2.6,(roadY-157)*q,aw*1.1,225*q,Math.min(.8,.3*thick*a*(.5+.5*Math.min(1,damp+fog))));drift(A,tile,-m*1.5+90,(roadY-60)*q,aw*.8,165*q,Math.min(.6,.17*thick*a))}A.globalAlpha=.9;A.globalCompositeOperation='destination-out';A.drawImage(treeMask,0,0);A.globalCompositeOperation='source-over';A.globalAlpha=1;
  if(on<.02)return;const br=on*(1+Math.sin(m*1.3)*.03+Math.sin(m*6.7)*.012);orb(A,lamp.x*q,(lamp.y+27)*q,300*q,'255,158,82',.46*br);orb(A,lamp.x*q,(lamp.y+27)*q,86*q,'255,206,140',.5*br);
  A.save();A.globalCompositeOperation='lighter';A.beginPath();A.moveTo((lamp.x-12)*q,(lamp.y+45)*q);A.lineTo((lamp.x+13)*q,(lamp.y+45)*q);A.lineTo((lamp.x+157)*q,(roadY+21)*q);A.lineTo((lamp.x-157)*q,(roadY+21)*q);A.closePath();A.clip();orb(A,lamp.x*q,(lamp.y+45)*q,345*q,'255,150,78',.13*on);A.restore();
  for(const h of halos)orb(A,h[0]*q,h[1]*q,h[2]*q,'255,160,84',h[3]*on);orb(A,(cab.x+6)*q,(cab.y+80)*q,63*q,'255,238,196',.6*on);orb(A,(cab.x-60)*q,(cab.y+90)*q,142*q,'255,232,180',.2*on,.4);orb(A,(cab.x+145)*q,(cab.y+6)*q,44*q,'255,164,70',.42*on);orb(A,(cab.x+272)*q,(cab.y+79)*q,30*q,'255,60,40',.4*on);orb(A,clock.x*q,clock.y*q,34*q,'255,206,140',.26*on)}
// on a slower device, draw every other frame so it stays steady
let avg=16,prev=0,skip=0;
const loop=t=>{raf=0;if(!running)return;if(prev&&t-prev<200)avg+=(t-prev-avg)*.05;prev=t;if(avg>24)skip=1;if(!skip||(loop.n=!loop.n)){draw(t);soften()}if(!calm.matches)raf=requestAnimationFrame(loop);else setTimeout(()=>play(running),15000)};
function play(on){running=on;if(on&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{build();soften()},120)});
build();play(true);
// the app screen sits on a soft, live copy of the street. Half size, smoothed twice: cheap enough for every frame
let soft=null;function soften(){if(!soft)return;const w=Math.round(W/2),h=Math.round(H/2);if(soft.width!==w||soft.height!==h){soft.width=w;soft.height=h}soft.style.width=cv.style.width;soft.style.height=cv.style.height;soft.style.left=cv.style.left;const G=soft.getContext('2d');G.imageSmoothingEnabled=true;G.globalAlpha=1;G.drawImage(cv,0,0,w,h);G.drawImage(air,0,0,w,h);G.globalAlpha=.5;G.drawImage(soft,1,1);G.drawImage(soft,-1,0);G.globalAlpha=.1+.5*now.day;G.fillStyle='#060818';G.fillRect(0,0,w,h);G.globalAlpha=1}
window.Scene={sky:setSky,behind(c){soft=c;soften()}};
}
