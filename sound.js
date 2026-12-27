// Every sound is made in code. Two paths: taps and harp go straight out;
// the street (drizzle, city) runs through a filter that muffles it when the columns are open.
{
let ac,noise,master,room,outside,muffler,meter,street=null,indoors=false;
const rand=(a,b)=>a+Math.random()*(b-a);
function init(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{} // otherwise an iPad's silent mode mutes the page
  ac=new A;const sr=ac.sampleRate;noise=ac.createBuffer(1,sr*4,sr);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  master=ac.createDynamicsCompressor();master.threshold.value=-14;master.ratio.value=4;meter=ac.createAnalyser();master.connect(meter).connect(ac.destination);
  const ir=ac.createBuffer(2,sr*2.4,sr);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let lp=0;for(let i=0;i<q.length;i++){lp+=((Math.random()*2-1)-lp)*.35;q[i]=lp*(1-i/q.length)**3.2}}
  room=ac.createConvolver();room.buffer=ir;const wet=ac.createGain();wet.gain.value=.5;room.connect(wet).connect(master);
  muffler=ac.createBiquadFilter();muffler.type='lowpass';muffler.frequency.value=indoors?380:15000;muffler.Q.value=.4;outside=ac.createGain();outside.gain.value=1;outside.connect(muffler).connect(master);return true}
// browsers keep sound off until a tap, so wait for it to wake before playing anything
function play(f){if(!ac&&!init())return;if(ac.state==='running')f(ac.currentTime+.004);else ac.resume().then(()=>f(ac.currentTime+.02)).catch(()=>{})}
function tone(t,type,f0,f1,v,l,to=master){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+l*.7);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.002);a.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(a).connect(to);o.start(t);o.stop(t+l+.02)}
function hiss(t,l,type,f,q,v,to=master){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+Math.min(.006,l/3));a.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(b).connect(a).connect(to);s.start(t,Math.random()*3);s.stop(t+l+.02)}
// a key pressed on a padded wooden desk: low body, short woody knocks, no sharp click
function wood(t,p,v){tone(t,'sine',150*p,92*p,.75*v,.13);tone(t,'sine',318*p,270*p,.34*v,.065);tone(t,'triangle',545*p,500*p,.12*v,.036);hiss(t,.024,'lowpass',950*p,.6,.42*v);hiss(t+.052+Math.random()*.012,.016,'lowpass',620*p,.6,.13*v)}
// a soft harp-like string
function string(t,f,v,l=2.6){[1,.46,.24,.11,.05].forEach((a,i)=>{const n=i+1,o=ac.createOscillator(),e=ac.createGain(),d=l/n**.75;o.frequency.value=f*n*Math.sqrt(1+.0004*n*n);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*a,t+.005);e.gain.exponentialRampToValueAtTime(v*a*.32,t+d*.22);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(master);e.connect(room);o.start(t);o.stop(t+d+.05)});hiss(t,.012,'bandpass',f*4,1,v*.35)}
const hz=n=>440*2**((n-69)/12),D=[50,57,62,66,69,74,76,78,81]; // D major with an added ninth
const run=(t,notes,gap)=>notes.forEach((n,i)=>string(t+i*gap+rand(0,.006),hz(n),.13+(i===notes.length-1?.04:0)+rand(-.01,.01),3));
const strum=(t,notes,v)=>notes.forEach((n,i)=>string(t+i*.028,hz(n),v,4));
const A7=[45,57,61,64,67],HOME=[38,50,57,62,66,74];
function car(t){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),p=ac.createStereoPanner?.(),l=rand(6,9),dir=Math.random()<.5?-1:1;s.buffer=noise;s.loop=true;b.type='bandpass';b.Q.value=.7;b.frequency.setValueAtTime(260,t);b.frequency.linearRampToValueAtTime(620,t+l*.5);b.frequency.linearRampToValueAtTime(220,t+l);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(rand(.05,.09),t+l*.5);a.gain.exponentialRampToValueAtTime(.0001,t+l);
  s.connect(b).connect(a);if(p){p.pan.setValueAtTime(-.8*dir,t);p.pan.linearRampToValueAtTime(.8*dir,t+l);a.connect(p).connect(street.out)}else a.connect(street.out);s.start(t);s.stop(t+l+.1)}
function begin(t){if(street)return;const o=ac.createGain();o.gain.setValueAtTime(0,t);o.gain.linearRampToValueAtTime(1,t+1.6);o.connect(outside);
  const bed=(type,f,q,v,rate=1)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;s.playbackRate.value=rate;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.value=v;s.connect(b).connect(a).connect(o);s.start(t,Math.random()*3);return[s,a]};
  const beds=[bed('bandpass',5200,.4,.03),bed('bandpass',1300,.5,.022,.8),bed('lowpass',170,.3,.2,.5)];// fine drizzle, wet ground, far-off city hum
  const lfo=ac.createOscillator(),d=ac.createGain();lfo.frequency.value=.07;d.gain.value=.07;lfo.connect(d).connect(beds[2][1].gain);lfo.start(t);
  street={out:o,nodes:[...beds.map(b=>b[0]),lfo],next:t+rand(4,9)};
  street.timer=setInterval(()=>{if(ac.state!=='running')return;const n=ac.currentTime;for(let i=0;i<3;i++)if(Math.random()<.6)hiss(n+Math.random()*.25,rand(.008,.022),'bandpass',rand(1800,5200),4,rand(.03,.12),o);if(n>street.next){car(n);street.next=n+rand(14,32)}},250)}
window.Sound={
  thock(){play(t=>wood(t,rand(.86,1.16),rand(.68,1)))},
  deep(){play(t=>wood(t,rand(.68,.82),rand(.8,1)))},
  scribble(){play(t=>{for(let i=0;i<6;i++)hiss(t+i*.04+rand(0,.006),.05,'bandpass',i%2?rand(2300,2800):rand(3300,4000),1,rand(.26,.36))})},
  up(){play(t=>run(t+.05,D,.085))},
  down(){play(t=>run(t+.05,[...D].reverse(),.095))},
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
