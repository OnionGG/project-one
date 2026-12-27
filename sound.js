// Every sound is made in code, at full quality. Two paths: taps and harp go straight out;
// the street (rain, city) runs through a filter that muffles it when the columns are open.
{
let ac,noise,master,room,outside,muffler,meter,street=null,indoors=false;
const rand=(a,b)=>a+Math.random()*(b-a),pick=n=>Math.floor(Math.random()*n),semi=n=>2**(n/12),SR=44100;

/* ---------- painted once, ahead of time ---------- */
// one-pole low-pass, the softest filter there is
const lp=(d,f)=>{const k=1-Math.exp(-2*Math.PI*f/SR);let y=0;for(let i=0;i<d.length;i++)d[i]=y+=(d[i]-y)*k;return d};
// rain: thousands of separate drops, each with its own size, pitch, softness and place. It wraps round, so there is no seam
function rainLoop(sec,perSec){const n=Math.floor(sec*SR),L=new Float32Array(n),R=new Float32Array(n);
  for(let k=0;k<sec*perSec;k++){const at=pick(n),far=Math.random(),size=Math.random(),v=(.06+.94*Math.random()**4)*(1-far*.55),pan=Math.random(),gl=Math.cos(pan*Math.PI/2)*v,gr=Math.sin(pan*Math.PI/2)*v,late=Math.round((pan-.5)*26);
    const wet=size>.62,f=wet?rand(420,1500)*(1.3-size*.5):rand(1500,4300),dec=(wet?rand(.007,.02):rand(.0018,.0055))*SR,len=Math.floor(dec*5),rise=rand(1,wet?1.5:1.1),soft=1-Math.exp(-2*Math.PI*rand(1400,5200)*(1-far*.6)/SR),att=rand(.0004,.0016)*SR,body=wet?.5:.16;let ph=rand(0,6),y=0;
    for(let i=0;i<len;i++){const e=Math.min(1,i/att)*Math.exp(-i/dec);ph+=2*Math.PI*f*(1+(rise-1)*i/len)/SR;y+=(rand(-1,1)-y)*soft;const s=(Math.sin(ph)*body+y*(wet?.35:.85))*e,a=(at+i)%n,c=(at+i+late+n)%n;L[a]+=s*gl;R[c]+=s*gr}}
  return[L,R]}
// the soft bed under the drops: rounded-off noise, different in each ear, that slowly breathes
function bedLoop(sec){return[0,1].map(c=>{const n=sec*SR,fade=SR,d=new Float32Array(n+fade);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;lp(lp(d,900),2200);const slow=lp(d.slice(),120);for(let i=0;i<d.length;i++)d[i]-=slow[i];
  const o=d.slice(0,n);for(let i=0;i<fade;i++){const q=i/fade;o[i]=d[i]*Math.sqrt(q)+d[n+i]*Math.sqrt(1-q)}for(let i=0;i<n;i++)o[i]*=1+.22*Math.sin(2*Math.PI*i*3/n+c)+.12*Math.sin(2*Math.PI*i*7/n+c*2);return o})}
// a pencil: graphite dragging over the grain of the paper, back and forth without lifting
function pencil(){const strokes=[.115,.1,.12,.095,.15],n=Math.floor(strokes.reduce((a,b)=>a+b)*SR+SR*.03),o=new Float32Array(n),grit=new Float32Array(n);for(let i=0;i<n;i++)grit[i]=Math.random()*2-1;const paper=lp(lp(grit.slice(),420),420);let top=0;for(const v of paper)top=Math.max(top,Math.abs(v));
  let at=0,a=0,b1=0,b2=0,c=0;strokes.forEach((s,k)=>{const len=Math.floor(s*SR);for(let i=0;i<len;i++){const q=i/len,speed=Math.sin(Math.PI*q)**.55,j=at+i,press=(k%2?.8:1)*(k===4?1-q*.5:1),g=.45+.55*Math.min(1,Math.abs(paper[j])/top*2.6),x=grit[j]*g*speed*press;
      // more speed, brighter scratch. A little of the desk underneath gives it weight
      const f=1500+(k%2?1500:900)*speed,kk=1-Math.exp(-2*Math.PI*f/SR);a+=(x-a)*kk;b1+=(a-b1)*kk;c+=(b1-c)*.045;b2+=(x-b2)*.03;o[j]=(b1-c)*1.5+b2*1.1}at+=len});
  for(let i=0;i<300;i++){o[i]*=i/300;o[n-1-i]*=i/300}return[o]}
let art=null;const prepare=()=>art??={near:rainLoop(11,64),far:rainLoop(14,210),bed:bedLoop(8),pencils:[pencil(),pencil(),pencil()]};
const idle=window.requestIdleCallback||(f=>setTimeout(f,900));setTimeout(()=>idle(prepare),700);
const cache=new Map,sheet=ch=>{let q=cache.get(ch);if(!q){q=ac.createBuffer(ch.length,ch[0].length,SR);ch.forEach((d,i)=>q.copyToChannel(d,i));cache.set(ch,q)}return q};

/* ---------- the desk ---------- */
function init(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{} // otherwise an iPad's silent mode mutes the page
  ac=new A;const sr=ac.sampleRate;noise=ac.createBuffer(1,sr*4,sr);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  master=ac.createDynamicsCompressor();master.threshold.value=-12;master.ratio.value=3;master.attack.value=.006;meter=ac.createAnalyser();master.connect(meter).connect(ac.destination);
  const ir=ac.createBuffer(2,Math.floor(sr*1.5),sr);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let y=0;for(let i=0;i<q.length;i++){y+=((Math.random()*2-1)-y)*.28;q[i]=y*(1-i/q.length)**4}}
  room=ac.createConvolver();room.buffer=ir;const wet=ac.createGain();wet.gain.value=.42;room.connect(wet).connect(master);
  muffler=ac.createBiquadFilter();muffler.type='lowpass';muffler.frequency.value=indoors?380:15000;muffler.Q.value=.4;outside=ac.createGain();outside.gain.value=1;outside.connect(muffler).connect(master);return true}
// browsers keep sound off until a tap, so wait for it to wake before playing anything
function play(f){if(!ac&&!init())return;if(ac.state==='running')f(ac.currentTime+.004);else ac.resume().then(()=>f(ac.currentTime+.02)).catch(()=>{})}
function mode(t,f,v,l,att=.0018,to=master){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+att);a.gain.setTargetAtTime(0,t+att,l/3.2);o.connect(a).connect(to);o.start(t);o.stop(t+att+l*2.2)}
function puff(t,l,f,v,to=master){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;b.type='lowpass';b.frequency.value=f;b.Q.value=.3;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.0015);a.gain.setTargetAtTime(0,t+.0015,l/3);s.connect(b).connect(a).connect(to);s.start(t,rand(0,3));s.stop(t+l*2.5)}
// two bits of wood meeting through felt. Steady pitch: the ring of a small wooden block, a low body, a breath of contact
function thock(t,p,v){const out=ac.createGain();out.gain.value=v;out.connect(master);const send=ac.createGain();send.gain.value=.16;out.connect(send).connect(room);
  mode(t,232*p,.62,.075,.002,out);mode(t,232*p*2.74,.2,.034,.0014,out);mode(t,232*p*5.1,.05,.014,.001,out);mode(t,118*Math.sqrt(p),.4,.062,.003,out);puff(t,.011,1500*p,.34,out);puff(t+.001,.03,420,.3,out)}
// a soft harp-like string
function string(t,f,v,l=2.6,send=1){[1,.46,.24,.11,.05].forEach((a,i)=>{const n=i+1,o=ac.createOscillator(),e=ac.createGain(),d=l/n**.75,s=ac.createGain();s.gain.value=send;o.frequency.value=f*n*Math.sqrt(1+.0004*n*n);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*a,t+.006);e.gain.exponentialRampToValueAtTime(v*a*.32,t+d*.22);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(master);e.connect(s).connect(room);o.start(t);o.stop(t+d+.05)});puff(t,.01,f*4,v*.3)}
const hz=n=>440*2**((n-69)/12),D=[38,45,50,54,57,62,64,66]; // D major, from a low D up to the F sharp above middle C
// spaced so the last note lands as the last column settles, then it is damped rather than left to ring
const run=(t,notes,gap)=>notes.forEach((n,i)=>string(t+i*gap+rand(0,.005),hz(n),.19+(i===notes.length-1?.03:0)+rand(-.01,.01),i===notes.length-1?1.15:.95,.45));
const strum=(t,notes,v)=>notes.forEach((n,i)=>string(t+i*.028,hz(n),v,4));
const A7=[45,57,61,64,67],HOME=[38,50,57,62,66,74];
function car(t){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),p=ac.createStereoPanner?.(),l=rand(6,9),dir=Math.random()<.5?-1:1;s.buffer=noise;s.loop=true;b.type='bandpass';b.Q.value=.7;b.frequency.setValueAtTime(260,t);b.frequency.linearRampToValueAtTime(620,t+l*.5);b.frequency.linearRampToValueAtTime(220,t+l);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(rand(.05,.09),t+l*.5);a.gain.exponentialRampToValueAtTime(.0001,t+l);
  s.connect(b).connect(a);if(p){p.pan.setValueAtTime(-.8*dir,t);p.pan.linearRampToValueAtTime(.8*dir,t+l);a.connect(p).connect(street.out)}else a.connect(street.out);s.start(t);s.stop(t+l+.1)}
// a fatter drop now and then, off the leaves or the window ledge
function drip(t,o){const p=ac.createStereoPanner?.(),f=rand(380,980),v=rand(.012,.05);if(p){p.pan.value=rand(-.9,.9);p.connect(o)}const to=p||o;mode(t,f,v,rand(.02,.05),.001,to);mode(t+.004,f*rand(1.5,1.9),v*.45,.022,.001,to);puff(t,.006,rand(1200,3000),v*.9,to)}
function begin(t){if(street)return;const o=ac.createGain();o.gain.setValueAtTime(0,t);o.gain.linearRampToValueAtTime(1,t+1.6);o.connect(outside);const nodes=[];street={out:o,nodes,next:t+rand(4,9)};
  const loop=(buf,v,rate=1)=>{const s=ac.createBufferSource(),a=ac.createGain();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;a.gain.value=v;s.connect(a);s.start(ac.currentTime,Math.random()*buf.duration);nodes.push(s);return a};
  // far-off city hum: rain and wind over the rooftops
  const hum=loop(noise,.23,.5),low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=170;low.Q.value=.3;hum.connect(low).connect(o);const lfo=ac.createOscillator(),d=ac.createGain();lfo.frequency.value=.07;d.gain.value=.08;lfo.connect(d).connect(hum.gain);lfo.start(t);nodes.push(lfo);
  // the drops, close and far, over their bed. Wait a moment if they are not ready, so opening the app never stutters
  const mine=street,rain=()=>{if(street!==mine)return;const a=prepare();loop(sheet(a.near),.2).connect(o);loop(sheet(a.far),.13,.94).connect(o);loop(sheet(a.bed),.05).connect(o)};art?rain():setTimeout(rain,900);
  street.timer=setInterval(()=>{if(ac.state!=='running')return;const n=ac.currentTime;if(Math.random()<.42)drip(n+rand(0,.25),o);if(n>street.next){car(n);street.next=n+rand(14,32)}},250)}
window.Sound={
  thock(){play(t=>thock(t,semi(pick(8)),rand(.62,.74)))}, // eight pitches, a semitone apart
  deep(){play(t=>thock(t,semi(pick(8)-9),rand(.95,1.1)))},
  scribble(){play(t=>{const a=prepare().pencils,s=ac.createBufferSource(),v=ac.createGain();s.buffer=sheet(a[pick(a.length)]);s.playbackRate.value=semi(pick(4));v.gain.value=rand(.3,.38);s.connect(v).connect(master);s.start(t)})}, // four pitches, a semitone apart
  up(){play(t=>run(t+.06,D,.098))},
  down(){play(t=>run(t+.05,[...D].reverse(),.105))},
  chord(i){play(t=>strum(t,i?HOME:A7,i?.15:.11))},
  cadence(){play(t=>{strum(t,A7,.11);strum(t+.75,HOME,.15)})},
  street(on){if(on)play(begin);else if(street){clearInterval(street.timer);const s=street;street=null;s.out.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>s.nodes.forEach(n=>n.stop()),700)}},
  muffle(on){indoors=on;if(!ac)return;const t=ac.currentTime;muffler.frequency.cancelScheduledValues(t);muffler.frequency.setTargetAtTime(on?380:15000,t,on?.16:.3);outside.gain.setTargetAtTime(on?.85:1,t,.2)},
  async test(){if(!ac&&!init())return false;await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,800))]);if(ac.state!=='running')return false;this.up();return true},
  level(){if(!meter)return 0;const b=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(b);return Math.max(...b.map(Math.abs))}
};
// go quiet when the page is hidden
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend():ac.resume().catch(()=>{})});
}
