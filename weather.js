// Real London weather and daylight. The sun is worked out from the clock, no connection needed.
// The weather comes from Open-Meteo (free, no account; a paid plan is needed if the app is ever sold).
{
const LAT=51.5074,LON=-.1278,KEEP='project-one-weather',EVERY=10*60e3,rad=Math.PI/180;
const ask=new URLSearchParams(location.search); // to preview: ?time=12:00&weather=snow
const RAINY={rain:1,snow:0,cloud:1,fog:.15,wind:20,thunder:0,wet:1,temp:null,says:''}; // the original rainy street, used until the weather is known
// how high the sun is over London, and its compass direction, in degrees
function sun(d){const n=d/864e5-10957.5,g=(357.529+.98560028*n)*rad,L=280.459+.98564736*n,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,e=23.437*rad,dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),
  h=((280.46062+360.98564737*n+LON)*rad)-ra,p=LAT*rad;return{alt:Math.asin(Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(h))/rad,az:(Math.atan2(-Math.sin(h),Math.tan(dec)*Math.cos(p)-Math.sin(p)*Math.cos(h))/rad+360)%360}}
const moon=d=>((d/864e5-10962.76)/29.530588%1+1)%1; // 0 new, .5 full
const WORDS={0:'clear',1:'mostly clear',2:'some cloud',3:'cloudy',45:'fog',48:'freezing fog',51:'light drizzle',53:'drizzle',55:'heavy drizzle',56:'icy drizzle',57:'icy drizzle',61:'light rain',63:'rain',65:'heavy rain',66:'icy rain',67:'icy rain',71:'light snow',73:'snow',75:'heavy snow',77:'snow',80:'light showers',81:'showers',82:'heavy showers',85:'snow showers',86:'snow showers',95:'thunderstorm',96:'thunder and hail',99:'thunder and hail'};
const RAIN={51:.25,53:.4,55:.6,56:.3,57:.5,61:.5,63:1,65:1.7,66:.5,67:1.2,80:.6,81:1.1,82:1.8,95:1.6,96:1.7,99:1.8},SNOW={71:.4,73:.9,75:1.6,77:.5,85:.7,86:1.4};
function read(j){const c=j.current,k=c.weather_code,rain=RAIN[k]||0,snow=SNOW[k]||0,before=(j.hourly?.precipitation||[]).reduce((a,v)=>a+(v||0),0);if(typeof k!=='number'||typeof c.temperature_2m!=='number')throw 0;
  return{rain,snow,cloud:rain||snow?Math.max(.8,c.cloud_cover/100):c.cloud_cover/100,fog:k===45||k===48?1:rain>1?.25:.1,wind:c.wind_speed_10m,thunder:k>=95?1:0,wet:rain?1:snow?.5:before>.1?.55:.1,temp:Math.round(c.temperature_2m),says:WORDS[k]||'',at:Date.now()}}
const TRY={clear:0,cloudy:3,fog:45,drizzle:51,rain:63,heavy:65,snow:73,storm:95};
let got=null,live=true,busy=false;
try{const c=JSON.parse(localStorage.getItem(KEEP));if(c&&Date.now()-c.at<3*36e5)got=c}catch{}
if(ask.get('weather')in TRY){const k=TRY[ask.get('weather')];got=read({current:{weather_code:k,temperature_2m:8,cloud_cover:k===0?5:95,wind_speed_10m:k===95?45:18}});got.fixed=true}
const clockNow=()=>{const t=/^(\d\d?):(\d\d)$/.exec(ask.get('time')||'');const d=new Date;if(t)d.setHours(+t[1],+t[2],0,0);return d.getTime()};
function apply(){const t=clockNow(),w=live&&got||RAINY,s=live?sun(t):{alt:-30,az:0};Scene.sky({...w,alt:s.alt,az:s.az,moon:moon(t)});Sound.weather(w);
  const l=document.getElementById('london');if(l){l.textContent=live&&got?.says?`London ${got.temp}°, ${got.says}`:'';l.hidden=!l.textContent}}
async function fetchIt(){if(!live||busy||got?.fixed||document.hidden||got&&Date.now()-got.at<EVERY)return;busy=true;
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m&hourly=precipitation&past_hours=2&forecast_hours=1&timezone=UTC`);if(!r.ok)throw 0;got=read(await r.json());try{localStorage.setItem(KEEP,JSON.stringify(got))}catch{}}
  catch{if(got&&Date.now()-got.at>3*36e5)got=null}busy=false;apply()}
window.Weather={on(v){live=v;apply();fetchIt()},apply};
apply();setTimeout(fetchIt,300);setInterval(()=>{apply();fetchIt()},60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden){apply();fetchIt()}});
}
