{
const $=i=>document.getElementById(i),root=document.documentElement;
const DAY_STARTS=4; // the new day begins at 4am, so late streams still count as today
// Always run the newest version. If a newer one is out, load it, but never while the app screen is open
const mine=document.querySelector('script[src*="app.js"]')?.src.split('?v=')[1]||'';
async function newest(){if(!location.protocol.startsWith('http')||open)return;try{const r=await fetch(location.pathname,{cache:'no-store'}),v=r.ok&&(await r.text()).match(/app\.js\?v=(\w+)/)?.[1];
  if(v&&v!==mine&&!open&&sessionStorage.getItem('project-one-tried')!==v){sessionStorage.setItem('project-one-tried',v);location.replace(location.pathname+'?v='+v)}}catch{}}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const date=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const shift=(k,n)=>{const d=date(k);d.setDate(d.getDate()+n);return key(d)};
const today=()=>{const d=new Date;if(d.getHours()<DAY_STARTS)d.setDate(d.getDate()-1);return key(d)};
const say=(k,o)=>date(k).toLocaleDateString('en-GB',o);
const fresh=()=>({v:1,last:null,sound:true,street:true,days:{},
  sets:{work:['Home at 3','Eat something','Exercise','Stream'].map(t=>({id:uid(),t})),off:[]},
  habits:[{id:uid(),t:'Brush teeth',target:1,step:1,unit:''},{id:uid(),t:'Water',target:8,step:1,unit:'glasses'},{id:uid(),t:'Steps',target:10000,step:1000,unit:''},{id:uid(),t:'Protein',target:120,step:10,unit:'g'}]});
let S,sel,now,view,open=false,warned=false,undoFn,toastT;
if(!$('allday')||!$('tabs')){newest();throw Error('Old page, fetching the new one')}
const day=k=>S.days[k]??={type:null,own:[],set:{},events:[],habits:{},ok:false};
const peek=k=>S.days[k]||{type:null,own:[],set:{},events:[],habits:{},ok:false};
async function save(){if(!await Store.save(S)&&!warned){warned=true;toast("This browser isn't letting the app save, so changes will be lost when you close it.")}}
const click=()=>S.sound&&Sound.thock();
function el(tag,props={},...kids){const n=document.createElement(tag);for(const[k,v]of Object.entries(props))k==='class'?n.className=v:k.startsWith('on')||k in n?n[k]=v:n.setAttribute(k,v);n.append(...kids.filter(x=>x!=null));return n}
function toast(text,undo){clearTimeout(toastT);undoFn=undo;const t=$('toast');t.hidden=true;t.firstElementChild.textContent=text;t.lastElementChild.hidden=!undo;void t.offsetWidth;t.hidden=false;toastT=setTimeout(()=>t.hidden=true,undo?5000:6000)}
$('toast').lastElementChild.onclick=()=>{undoFn?.();$('toast').hidden=true;save();render()};

// Goals for a day = the usual set for that kind of day + anything added for that date
function goals(k){const d=peek(k);return[...(d.type?S.sets[d.type]:[]).filter(g=>!d.set[g.id]?.hide).map(g=>({id:g.id,t:g.t,done:!!d.set[g.id]?.done,usual:true})),...d.own]}
function setDone(k,g,v){const d=day(k);if(g.usual)(d.set[g.id]??={}).done=v;else d.own.find(x=>x.id===g.id).done=v}
function takeOff(k,g){const d=day(k);if(g.usual)(d.set[g.id]??={}).hide=true;else d.own=d.own.filter(x=>x.id!==g.id)}
const scrawl=()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 100 20');s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');
  let d='M1 '+(9+Math.random()*4);for(let i=1;i<=9;i++)d+=` L${i*11} ${i%2?5+Math.random()*3:12+Math.random()*4}`;p.setAttribute('d',d);s.append(p);return s};
function drawGoals(){const list=goals(sel),box=$('goals'),d=peek(sel);
  box.replaceChildren(...list.map(g=>{const txt=el('span',{class:'txt'},g.t);txt.append(scrawl());
    const b=el('button',{class:'main','aria-pressed':g.done},el('span',{class:'box'}),el('span',{},txt,g.from?el('small',{class:'tag'},'Carried over from '+say(g.from,{weekday:'long'})):null));
    const row=el('div',{class:'item'+(g.done?' done':'')},b,el('button',{class:'x','aria-label':'Remove '+g.t,onclick(){click();const was=JSON.stringify(day(sel)),k=sel;takeOff(k,g);save();render();toast('Goal removed',()=>S.days[k]=JSON.parse(was))}},'×'));
    b.onclick=()=>{g.done=!g.done;setDone(sel,g,g.done);row.classList.toggle('done',g.done);b.setAttribute('aria-pressed',g.done);if(S.sound)g.done?Sound.scribble():Sound.thock();save();
      if(g.done&&sel===now&&!rest()&&goals(now).every(x=>x.done)&&S.sound)Sound.down()};
    return row}));
  if(!list.length)box.append(el('p',{class:'empty'},!d.type?'Pick work day or day off to bring in your usual goals, or add one below.':S.sets[d.type].length?'Nothing left on this list. Add a goal below.':`You haven't set your usual ${d.type==='off'?'day off':'work day'} goals yet. Tap "Usual goals" to add them.`));
  for(const b of $('type').children)b.setAttribute('aria-pressed',b.dataset.t===d.type);
  $('gday').textContent=sel===now?'Today':sel===shift(now,1)?'Tomorrow':say(sel,{weekday:'short',day:'numeric',month:'short'});
  $('plan').textContent=sel===now?'Plan tomorrow':'Back to today'}
function habitsDone(){const d=peek(now);return S.habits.length>0&&S.habits.every(h=>(d.habits[h.id]||0)>=h.target)}
function streak(){let n=0,k=now;if(peek(k).ok)n++;for(k=shift(k,-1);peek(k).ok;k=shift(k,-1))n++;$('streak').firstElementChild.textContent=n}
function drawHabits(){const d=peek(now);$('habits').replaceChildren(...S.habits.map(h=>{const many=h.target>h.step,num=el('span',{});
  const cnt=many?el('span',{class:'count'},num,el('small',{},` / ${h.target.toLocaleString('en-GB')}${h.unit==='g'?'g':h.unit?' '+h.unit:''}`)):null;
  const b=el('button',{class:'main'},many?null:el('span',{class:'box'}),el('span',{},h.t),cnt),minus=many?el('button',{class:'x','aria-label':'Take one off '+h.t},'−'):null,zero=many?el('button',{class:'x zero','aria-label':`Set ${h.t} back to 0`,title:'Back to 0'}):null,row=el('div',{class:'item'},b,minus,zero);if(zero)zero.innerHTML='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h2v2h4v1h2v2h1v3h-1v1H9v1H4v-1H3V9h2v1h3V9h1V6H8V5H4v2H2V6H1V5H0V4h1V3h1z"/></svg>';
  const show=()=>{const v=peek(now).habits[h.id]||0;row.classList.toggle('done',v>=h.target);num.textContent=v.toLocaleString('en-GB');if(!many)b.setAttribute('aria-pressed',v>=h.target)};
  const put=v=>{const D=day(now),was=D.ok;D.habits[h.id]=Math.max(0,v);D.ok=habitsDone();save();show();streak();if(cnt){cnt.classList.remove('bump');void cnt.offsetWidth;cnt.classList.add('bump')}if(D.ok&&!was&&!rest()){if(S.sound)Sound.down();toast('All habits done. Streak kept.')}};
  b.onclick=()=>{const v=peek(now).habits[h.id]||0;if(many){click();put(v+h.step)}else{const on=v<h.target;if(S.sound)on?Sound.scribble():Sound.thock();put(on?h.target:0)}};
  if(minus)minus.onclick=()=>{click();put((peek(now).habits[h.id]||0)-h.step)};if(zero)zero.onclick=()=>{click();put(0)};show();return row}));
  if(!S.habits.length)$('habits').append(el('p',{class:'empty'},'No habits yet. Tap "Edit habits" to add one.'))}
// Calendar events are either all day, or have a time like '15:30' in `at`. Anything saved before times existed counts as all day
const timed=e=>/^([01]\d|2[0-3]):[0-5]\d$/.test(e.at||'');
const late=at=>+at.slice(0,2)<DAY_STARTS; // 1am belongs to the night before, like the rest of the app
const moment=(k,at)=>{const d=date(k),[h,m]=at.split(':').map(Number);d.setDate(d.getDate()+(late(at)?1:0));d.setHours(h,m,0,0);return d.getTime()};
const over=(e,k)=>Date.now()-moment(k,e.at)>=36e5; // an hour after it starts, an event counts as done and sinks below what's still to come
const inOrder=(l,k)=>[...l.filter(e=>!timed(e)),...l.filter(timed).sort((a,b)=>(k===now?over(a,k)-over(b,k):0)||moment(k,a.at)-moment(k,b.at))];
let counting=[];
function until(at,k){const s=Math.ceil((at-Date.now())/1000),m=Math.ceil(s/60),two=n=>String(n).padStart(2,'0');
  if(s<=0){const ago=Math.floor(-s/60);return ago<1?'now':ago<60?`started ${ago} min ago`:'done'}
  if(s<=600)return`in ${Math.floor(s/60)}:${two(s%60)}`;if(m<60)return`in ${m} min`;if(m<1440)return`in ${Math.floor(m/60)}h${m%60?` ${m%60}m`:''}`;
  const n=Math.max(1,Math.round((date(k)-date(now))/864e5));return n===1?'tomorrow':`in ${n} days`}
function countdown(){if(counting.some(c=>!c.over&&Date.now()-c.at>=36e5)){drawCal();return}for(const c of counting){const t=until(c.at,c.k),gone=c.at-Date.now();if(c.left.textContent!==t)c.left.textContent=t;c.row.classList.toggle('past',t==='done');c.row.classList.toggle('soon',gone<=36e5&&gone>-36e5)}}
// asks when something is: used for new events, and for changing one you tap
function askWhen(k,e,added){const old=timed(e),next=new Date(Date.now()+36e5),pad=n=>String(n).padStart(2,'0');let all=!old&&!added;
  const time=el('input',{type:'time',id:'when','aria-label':'Time',required:true,value:old?e.at:k===now?pad(next.getHours())+':00':'09:00'}),name=added?null:el('input',{value:e.t,maxLength:120,'aria-label':'Event'}),note=el('p',{class:'note'});
  const paint=()=>{time.hidden=all;note.hidden=all||!time.value||!late(time.value);if(!note.hidden)note.textContent=`That's in the early hours, after ${say(k,{weekday:'long'})} night.`};time.oninput=paint;paint();
  const done=()=>{if(!all&&!time.value){time.focus();return}click();if(name?.value.trim())e.t=name.value.trim();if(all)delete e.at;else e.at=time.value.slice(0,5);if(added)added();save();close();render();
    if(sel===k)[...$('allday').children,...$('events').children][inOrder(peek(k).events,k).indexOf(e)]?.scrollIntoView({block:'nearest',inline:'nearest'})};
  time.onkeydown=x=>{if(x.key==='Enter')done()};
  dialog(el('h2',{},added?e.t:'Change event'),el('h3',{},say(k,{weekday:'long',day:'numeric',month:'long'})),name,seg([[false,'At a time'],[true,'All day']],all,v=>{all=v;paint()}),time,note,
    el('div',{class:'end'},el('button',{onclick(){click();close()}},'Cancel'),el('button',{class:'pri',onclick:done},added?'Add':'Save')))}
function drawCal(){const[y,m]=view.split('-').map(Number),first=new Date(y,m-1,1,12),pad=(first.getDay()+6)%7,start=shift(key(first),-pad),n=Math.ceil((pad+new Date(y,m,0).getDate())/7)*7;
  $('mon').textContent=first.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  $('days').replaceChildren(...['M','T','W','T','F','S','S'].map(t=>el('i',{},t)),...Array.from({length:n},(_,i)=>{const k=shift(start,i),d=peek(k),c=[k.slice(0,7)!==view&&'out',k===now&&'today',k===sel&&'on',(d.events.length||d.own.length)&&'has'].filter(Boolean).join(' ');
    return el('button',{class:c,'aria-label':say(k,{weekday:'long',day:'numeric',month:'long'}),'aria-pressed':k===sel,onclick(){click();sel=k;view=k.slice(0,7);render()}},String(date(k).getDate()))}));
  $('onhead').textContent=sel===now?"What's on today":"What's on "+say(sel,{weekday:'long',day:'numeric',month:'short'});
  const ev=peek(sel).events,k=sel;counting=[];const rows=inOrder(ev,k).map(e=>{const left=el('span',{class:'left'}),row=el('div',{class:'item'},
      el('button',{class:'main','aria-label':`${e.t}, ${timed(e)?e.at:'all day'}. Change`,onclick(){click();askWhen(k,e)}},el('span',{},e.t,el('small',{class:'tag'},timed(e)?el('b',{},e.at):'All day',left))),
      el('button',{class:'x','aria-label':'Remove '+e.t,onclick(){click();const was=[...ev];day(k).events=ev.filter(x=>x!==e);save();render();toast('Removed',()=>day(k).events=was)}},'×'));
    if(timed(e))counting.push({at:moment(k,e.at),k,left,row,over:over(e,k)});return row}),whole=ev.filter(e=>!timed(e)).length;$('allday').replaceChildren(...rows.slice(0,whole));$('events').replaceChildren(...rows.slice(whole));countdown();
  if(!ev.length)$('events').append(el('p',{class:'empty'},'Nothing on.'))}
function tick(){const d=new Date;$('time').textContent=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});countdown();const t=today();$('date').textContent=say(t,{weekday:'long',day:'numeric',month:'long'});
  if(t!==now){const follow=sel===now;now=t;if(follow){sel=t;view=t.slice(0,7)}render();if(open)morning()}}
function render(){drawCal();drawGoals();drawHabits();streak()}

// When every goal and habit for today is done, the screen blurs and this types itself out
const LINES=["You've done everything you need to do today.",'Go and rest.'];let typing=0;
function rest(){const g=goals(now);if(!g.length||!g.every(x=>x.done)||(S.habits.length&&!habitsDone()))return false;
  const box=$('finale').firstElementChild,chars=[];$('finale').setAttribute('aria-label',LINES.join(' '));
  box.replaceChildren(...LINES.map((l,i)=>{const s=el('span',{class:i?'rest-line':''});s.style.fontSize='1em';l.split(' ').forEach((w,j)=>{if(j)s.append(' ');const word=el('span',{});word.style.cssText='font-size:1em;white-space:nowrap';for(const c of w){const n=el('i',{},c);n.dataset.line=i;chars.push(n);word.append(n)}word.lastChild.dataset.gap=1;s.append(word)});return s}));
  let i=0;const step=()=>{const c=chars[i++];c.className='in';if(S.sound){Sound.deep();if(c.dataset.line==='1'&&chars[i-2]?.dataset.line==='0')Sound.chord(0);if(i>=chars.length)Sound.chord(1)}typing=i>=chars.length?0:setTimeout(step,c.textContent==='.'?750:c.dataset.gap?150:62+Math.random()*38)};
  clearTimeout(typing);typing=setTimeout(()=>{$('toast').hidden=true;$('finale').hidden=false;$('app').inert=true;root.classList.add('rest');if(S.sound)Sound.down();$('finale').focus({preventScroll:true});typing=setTimeout(step,750)},420);return true}
$('finale').onclick=()=>{if(typing){clearTimeout(typing);typing=0;for(const c of $('finale').querySelectorAll('i'))c.className='in';if(S.sound)Sound.cadence();return}
  if(S.sound)Sound.deep();$('finale').hidden=true;$('app').inert=false;root.classList.remove('rest')};

// Dialogs
function dialog(...kids){$('dlg').replaceChildren(...kids.filter(Boolean));$('veil').hidden=false;$('app').inert=true;$('dlg').scrollTop=0;$('dlg').setAttribute('aria-label',$('dlg').querySelector('h2').textContent)}
function close(){$('veil').hidden=true;$('app').inert=false}
const seg=(opts,val,set)=>{const box=el('div',{class:'seg'});const paint=()=>[...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',opts[i][0]===val));box.append(...opts.map(([v,t])=>el('button',{type:'button',onclick(){click();val=v;set(v);paint()}},t)));paint();return box};
function sortOut(from,to,head,yes,no,btn,finish){let type=peek(to).type;const seen=new Set,items=[];
  for(const k of from)for(const g of goals(k))if(!g.done){const id=g.t.trim().toLowerCase(),first=!seen.has(id);seen.add(id);items.push({k,g,first,go:first&&!g.usual&&to===now})}
  dialog(el('h2',{},head),el('h3',{},(to===now?'Today':'Tomorrow')+' is a'),seg([['work','Work day'],['off','Day off']],type,v=>type=v),
    ...(items.length?[el('h3',{},'Not finished yet'),el('div',{class:'rows'},...items.filter(i=>i.first).map(i=>el('div',{class:'er'},el('span',{},i.g.t),seg([[true,yes],[false,no]],i.go,v=>i.go=v))))]:[]),
    el('div',{class:'end'},to===now?null:el('button',{onclick(){click();close()}},'Cancel'),el('button',{class:'pri',onclick(){click();const T=day(to);T.type=type;
      for(const i of items)if(i.go){const there=goals(to).some(x=>x.t.trim().toLowerCase()===i.g.t.trim().toLowerCase());if(!there)T.own.push({id:uid(),t:i.g.t,done:false,from:i.g.from||i.k});takeOff(i.k,i.g)}
      finish?.();save();close();sel=to;view=to.slice(0,7);render()}},btn)))}
function morning(){if(!$('veil').hidden)return;if(S.last===now)return;
  if(!S.last||S.last>now){S.last=now;save();return}
  const from=Object.keys(S.days).filter(k=>k<now&&!S.days[k].closed).sort().reverse();
  const fin=()=>{for(const k of from)S.days[k].closed=true;S.last=now};
  if(peek(now).type&&!from.some(k=>goals(k).some(g=>!g.done))){fin();save();return}
  sortOut(from,now,'New day','Keep','Drop','Start the day',fin)}
$('plan').onclick=()=>{click();if(sel!==now){sel=now;view=now.slice(0,7);render()}else sortOut([now],shift(now,1),'Plan tomorrow','Move','Leave','Plan it')};
$('editset').onclick=()=>{click();const which=peek(sel).type||'work',copy=structuredClone(S.sets);let t=which;const rows=el('div',{class:'rows'});
  const paint=()=>rows.replaceChildren(...copy[t].map(g=>el('div',{class:'er'},el('input',{value:g.t,maxLength:120,'aria-label':'Goal',oninput(){g.t=this.value}}),el('button',{class:'x','aria-label':'Remove',onclick(){click();copy[t]=copy[t].filter(x=>x!==g);paint()}},'×'))));paint();
  dialog(el('h2',{},'Usual goals'),el('p',{},'These appear by themselves whenever you pick that kind of day.'),seg([['work','Work day'],['off','Day off']],t,v=>{t=v;paint()}),rows,el('button',{onclick(){click();copy[t].push({id:uid(),t:''});paint();rows.lastElementChild.firstElementChild.focus()}},'Add a goal'),
    el('div',{class:'end'},el('button',{onclick(){click();close()}},'Cancel'),el('button',{class:'pri',onclick(){click();for(const k in copy)copy[k]=copy[k].filter(g=>g.t=g.t.trim());S.sets=copy;save();close();render()}},'Save')))};
$('edithab').onclick=()=>{click();let copy=structuredClone(S.habits);const rows=el('div',{class:'rows'});
  const f=(h,k,label,type,cls)=>el('label',{class:cls||''},label,el('input',{type,inputMode:type==='number'?'numeric':'text',min:'1',value:h[k],maxLength:60,oninput(){h[k]=type==='number'?+this.value:this.value}}));
  const paint=()=>rows.replaceChildren(...copy.map(h=>el('div',{class:'hab'},f(h,'t','Habit','text','nm'),el('button',{class:'x','aria-label':'Remove',onclick(){click();copy=copy.filter(x=>x!==h);paint()}},'×'),f(h,'target','Daily target','number'),f(h,'step','Each tap adds','number'),f(h,'unit','Unit','text'))));paint();
  dialog(el('h2',{},'Habits'),el('p',{},'For a simple tick, set the target to 1.'),rows,el('button',{onclick(){click();copy.push({id:uid(),t:'',target:1,step:1,unit:''});paint();rows.lastElementChild.querySelector('input').focus()}},'Add a habit'),
    el('div',{class:'end'},el('button',{onclick(){click();close()}},'Cancel'),el('button',{class:'pri',onclick(){click();S.habits=copy.filter(h=>h.t=h.t.trim()).map(h=>({...h,unit:h.unit.trim(),target:Math.max(1,Math.round(h.target)||1),step:Math.max(1,Math.round(h.step)||1)}));if(S.days[now])day(now).ok=habitsDone();save();close();render()}},'Save')))};
$('settings').onclick=()=>{click();const ta=el('textarea',{id:'backup',rows:3,placeholder:'Paste a backup here to restore it','aria-label':'Backup text'});
  const sw=(label,k,fn)=>el('div',{class:'er'},el('span',{},label),seg([[true,'On'],[false,'Off']],S[k],v=>{S[k]=v;fn?.(v);save()}));
  dialog(el('h2',{},'Settings'),sw('Tap sounds','sound'),sw('Street sounds','street',v=>Sound.street(v)),sw('Live London sky','live',v=>Weather.on(v)),el('div',{class:'er'},el('span',{id:'soundsays'},'Not hearing anything?'),el('button',{async onclick(){const ok=await Sound.test();$('soundsays').textContent=ok?'Playing now. If it is silent, check the volume and that this tab is not muted.':'This browser is blocking sound for this page.'}},'Test sound')),el('p',{class:'note'},'Off means a rainy night, always. Weather data by Open-Meteo.com.'),el('h3',{},'Backup'),el('p',{},'Your plans are saved on this device only. Copy a backup now and then, and keep it in your notes.'),ta,
    el('div',{class:'end'},el('button',{async onclick(){const b=this;ta.value=JSON.stringify(S);try{await navigator.clipboard.writeText(ta.value);b.textContent='Copied'}catch{ta.select();b.textContent='Select and copy the text'}}},'Copy backup'),
      el('button',{onclick(){try{const d=JSON.parse(ta.value);if(d.v!==1||!d.days||!d.sets?.work||!d.sets.off||!Array.isArray(d.habits))throw 0;const old=S;S=d;S.street??=true;S.live??=true;Weather.on(S.live);save();close();render();toast('Backup restored',()=>S=old)}catch{toast("That isn't a Project One backup. Paste the whole text and try again.")}}},'Restore'),el('button',{class:'pri',onclick(){click();close()}},'Done')))};
$('veil').onclick=e=>{if(e.target===$('veil')&&S.last===now&&$('dlg').querySelector('#backup'))close()};

for(const[f,i,arr]of[['fe','ie','events'],['fg','ig','own']])$(f).onsubmit=e=>{e.preventDefault();const t=$(i).value.trim();if(!t)return;click();if(arr==='events'){const k=sel,ev={id:uid(),t};$(i).blur();askWhen(k,ev,()=>{day(k).events.push(ev);$(i).value=''});return}
  day(sel).own.push({id:uid(),t,done:false});$(i).value='';save();render();$('goals').scrollTop=$('goals').scrollHeight};
for(const b of $('type').children)b.onclick=()=>{click();day(sel).type=b.dataset.t;save();render()};
for(const[i,n]of[['prev',-1],['next',1]])$(i).onclick=()=>{click();const[y,m]=view.split('-').map(Number);view=key(new Date(y,m-1+n,1,12)).slice(0,7);drawCal()};
// upright phones show one column at a time
const cols=$('cols'),tabs=[...$('tabs').children],still=matchMedia('(prefers-reduced-motion: reduce)');let page=1;
const mark=()=>tabs.forEach((b,i)=>b.setAttribute('aria-current',i===page));
const turn=(i,smooth)=>cols.scrollTo({left:i*cols.clientWidth,behavior:smooth&&!still.matches?'smooth':'instant'});
tabs.forEach((b,i)=>b.onclick=()=>{click();turn(i,true)});
cols.addEventListener('scroll',()=>{const i=Math.round(cols.scrollLeft/Math.max(1,cols.clientWidth));if(i!==page&&cols.scrollWidth>cols.clientWidth+9){page=i;mark()}},{passive:true});
addEventListener('resize',()=>{const i=page;requestAnimationFrame(()=>turn(i))});mark();turn(page);
// the street keeps running behind the app. Its soft copy is only dropped once the fade back has finished
function show(on){open=on;clearTimeout(show.t);if(on)Scene.behind($('blur'));root.classList.toggle('open',on);show.t=setTimeout(()=>on?morning():Scene.behind(null),620)}
$('enter').onclick=()=>{click();if(S.sound)Sound.up();if(S.street)Sound.street(true);Sound.muffle(true);show(true)};
$('leave').onclick=()=>{click();Sound.muffle(false);show(false)};
document.addEventListener('touchstart',()=>{},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S){tick();newest()}});

setTimeout(newest);
async function boot(d){S=await Store.load();if(!S||S.v!==1)S=fresh();S.street??=true;S.live??=true;if(!S.live)Weather.on(false);now=sel=today();view=now.slice(0,7);tick();render();setInterval(tick,1000);
  if(d?.open){$('ie').value=d.ie||'';$('ig').value=d.ig||'';show(true)}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({open,ie:$('ie').value,ig:$('ig').value}));
hot?.ready?hot.ready(boot):boot(hot?.data);
}
