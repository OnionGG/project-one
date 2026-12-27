// Pomeo: the front page, the menu, and the daily blackout.
// Everything is saved on this device. Other players are samples (data.js) until there is a server.
{
const $=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const FIRST=Date.UTC(2026,11,24),BONUS=1.5;
const today=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-FIRST)/864e5)+1};
const pageFor=n=>PAGES[(((n-1)%PAGES.length)+PAGES.length)%PAGES.length];
let S={name:'',poems:{},draft:null,votes:{}};try{S={...S,...JSON.parse(localStorage.getItem('pomeo'))}}catch{}
const save=()=>{try{localStorage.setItem('pomeo',JSON.stringify(S))}catch{}};
const words=p=>p._w??=p.text.split(/\s+/).filter(Boolean),bare=w=>w.replace(/^[^\p{L}’]+|[^\p{L}]+$/gu,''),low=w=>bare(w).toLowerCase();
const poem=(p,keep)=>keep.map(i=>bare(words(p)[i])).filter(Boolean).join(' '),meets=(p,keep)=>keep.length>0&&p.ok(keep.map(i=>low(words(p)[i])));
// find a sample poem's words on its page
const locate=(p,t)=>{const w=words(p).map(low);let i=-1;return t.split(' ').map(q=>i=w.indexOf(low(q),i+1))};
const others=n=>{const p=pageFor(n);return p.poems.map((t,i)=>{const keep=locate(p,t),bonus=meets(p,keep),s=SAMPLES[i];return{id:n+'-'+i,name:s.name,keep,text:t,bonus,score:Math.round(s.roses*(bonus?BONUS:1))}})};
const ranked=n=>others(n).sort((a,b)=>b.score-a.score);
// a strip of the real page, blacked out, trimmed to the lines around the poem
function strip(p,keep,pad=3){const w=words(p),a=Math.max(0,keep[0]-pad),z=Math.min(w.length-1,keep.at(-1)+pad),k=new Set(keep);let h='',last=a-1,run=0;for(let i=a;i<=z;i++){if(k.has(i)){h+=`<b>${esc(bare(w[i]))}</b> `;run=0}else if(++run<=5)h+=`<i>${esc(w[i])} </i>`}return`<p class="black" aria-label="${esc(poem(p,keep))}">${h}</p>`}
const pics=()=>document.querySelectorAll('[data-pic]').forEach(e=>{e.replaceWith(Art.pic(e.dataset.pic,+e.dataset.s||3))});
const pic=(n,s=3)=>`<span data-pic="${n}" data-s="${s}"></span>`;
const roses=n=>`<span class="roses">${n} ${pic('rose',2)}</span>`;
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)};
const copy=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch{toast('Copying is blocked here. Your text: '+t)}};
const streak=()=>{let n=today(),c=0;if(!S.poems[n])n--;while(S.poems[n]){c++;n--}return c};
const left=()=>{const d=new Date(),m=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/6e4);return`${Math.floor(m/60)}h ${m%60}m`};

/* ---------- front page ---------- */
function front(){const n=today()-1,p=pageFor(n),b=ranked(n)[0];$('#front h1').replaceChildren(Art.logo());
  $('#best').innerHTML=`<h2>Yesterday’s best Pomeo</h2>${strip(p,b.keep,2)}<div class="who"><span>by ${esc(b.name)}</span>${roses(b.score)}</div>`;pics()}
function open(){if(document.body.classList.contains('open'))return;const a=$('#table'),b=$('#blur');b.width=a.width;b.height=a.height;b.style.width=a.style.width;b.style.height=a.style.height;b.getContext('2d').drawImage(a,0,0);
  document.body.classList.add('open');setTimeout(()=>{if(document.body.classList.contains('open'))Art.play(false)},500);app.hidden=false;go('menu')}
function close(){document.body.classList.remove('open');app.hidden=true;Art.play(true);front();$('#start').focus({preventScroll:true})}

/* ---------- screens ---------- */
const head=t=>`<div class="bar"><button class="dim" data-go="menu">Back</button><h2>${t}</h2></div>`;
const SAMPLE='<p class="note">Sample players, until Pomeo is online</p>';
let tab='yesterday',dark=false;
const V={
menu(){const n=today(),p=pageFor(n),done=S.poems[n];app.classList.add('menu');
  app.innerHTML=`<div class="bar"><button class="dim" id="home">Table</button><span class="sp"></span><span class="chip" aria-label="${streak()} day streak">${pic('flame',2)}${streak()}</span><button class="dim" data-go="help">How to play</button></div><div id="mark"></div>
  <div class="host"><span id="him"></span><p class="say">${done?`Lovely work. The next page lands in ${left()}.`:`Today’s page is torn from ${esc(p.book)}. Be ruthless.`}</p></div>
  <button class="play" data-go="${done?'result':'play'}"><strong>${done?'See today’s Pomeo':S.draft?.day===n&&S.draft.keep.length?'Finish today’s Pomeo':'Play today’s Pomeo'}</strong><span>Number ${n}. ${esc(p.rule)} for ×${BONUS} roses</span></button>
  <div class="grid"><button data-go="vote">${pic('rose')}Vote on poems</button><button data-go="board">${pic('crown')}Leaderboard</button><button data-go="friends">${pic('friends')}Friends</button><button data-go="mine">${pic('scroll')}My Pomeos</button></div>`;
  $('#mark').append(Art.logo());const him=$('#him'),show=o=>him.isConnected&&him.replaceChildren(Art.avatar(o));show({talk:1});let k=0;clearInterval(V.t);V.t=setInterval(()=>{k++;show(k<9?{talk:k%2}:k%14===0?{wink:1,up:1}:{})},190);
  $('#home').onclick=close},
play(){const n=today(),p=pageFor(n);if(S.poems[n])return go('result');if(S.draft?.day!==n)S.draft={day:n,keep:[]};dark=false;
  app.innerHTML=`${head('Number '+n)}<div class="panel rule" id="rule"><span>${esc(p.rule)}</span><b></b></div>
  <article class="page"><h3>${esc(p.book)}, ${esc(p.by)}, ${p.year}</h3><div class="words">${words(p).map((w,i)=>`<button data-w="${i}" aria-pressed="false">${esc(w)}</button>`).join('<wbr>')}</div></article>
  <div class="panel live"><p id="line"></p><div class="row"><button class="dim" id="undo">Undo</button><button class="dim" id="clear">Clear</button><button class="red" id="ink">Black out</button></div></div>`;
  $('.words').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const i=+b.dataset.w,k=S.draft.keep,at=k.indexOf(i);if(at<0)k.push(i);else k.splice(at,1);paint()};
  $('#undo').onclick=()=>{S.draft.keep.pop();paint()};$('#clear').onclick=()=>{if(dark){dark=false;paint();return}S.draft.keep=[];paint()};
  $('#ink').onclick=()=>{if(!dark){dark=true;paint();$('.page').scrollIntoView({block:'start',behavior:'smooth'});return}const keep=sorted();S.poems[n]={keep,text:poem(p,keep),bonus:meets(p,keep)};S.draft=null;save();go('result')};paint()},
result(){const n=today(),p=pageFor(n),m=S.poems[n];if(!m)return go('play');
  app.innerHTML=`${head('Number '+n)}<div class="host"><span id="him"></span><p class="say">${m.bonus?`Challenge met. Your roses count ×${BONUS}.`:'You ignored the challenge. Very artistic.'}</p></div>
  <article class="page dark"><h3>${esc(p.book)}</h3><div class="words">${words(p).map((w,i)=>`<button tabindex="-1" disabled aria-pressed="${m.keep.includes(i)}">${esc(w)}</button>`).join('<wbr>')}</div></article>
  <div class="panel"><p class="poem">${esc(m.text)}</p></div><div class="row"><button class="gold" id="share">Copy to share</button><button class="red" data-go="vote">Vote on others</button></div><p class="note">Saved on this device. Next page in ${left()}</p>`;
  $('#him').append(Art.avatar({wink:1,up:1},2));$('#share').onclick=()=>copy(`Pomeo ${n}, from ${p.book}\n\n“${m.text}”${m.bonus?'\n\nChallenge met: '+p.rule.toLowerCase():''}`,'Copied. Paste it anywhere.')},
vote(){const n=today(),p=pageFor(n);
  // a steady shuffle, so nobody gets the top spot for posting first
  const list=others(n).sort((a,b)=>(a.id.charCodeAt(a.id.length-1)*37*n)%11-(b.id.charCodeAt(b.id.length-1)*37*n)%11);
  app.innerHTML=`${head('Vote')}${S.poems[n]?`<p class="note">All from ${esc(p.book)}. Names appear once you vote.</p>${list.map(o=>{const v=S.votes[o.id];return`<article class="panel"><p class="poem">${esc(o.text)}</p><div class="row vote" role="group" aria-label="Give roses">${[1,2,3].map(q=>`<button data-v="${o.id}" data-q="${q}" aria-pressed="${v===q}" aria-label="${q} rose${q>1?'s':''}">${pic('rose',2).repeat(q)}</button>`).join('')}</div>${v?`<p class="note">by ${esc(o.name)}${o.bonus?`, challenge met ×${BONUS}`:''}</p>`:''}</article>`}).join('')}${SAMPLE}`:`<div class="panel"><p>Write yours first, so nobody else’s poem gives you ideas.</p><button class="gold" data-go="play">Play today’s Pomeo</button></div>`}`;
  app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{S.votes[b.dataset.v]=+b.dataset.q;save();const y=app.scrollTop;V.vote();pics();app.scrollTop=y})},
board(){const n=today()-1,sum={};if(tab==='yesterday')for(const o of ranked(n))sum[o.name]=[o.score,o.text];else for(let d=n;d>n-7;d--)for(const o of others(d))(sum[o.name]??=[0,'Seven days of roses'])[0]+=o.score;
  app.innerHTML=`${head('Leaderboard')}<div class="seg"><button data-t="yesterday" aria-pressed="${tab==='yesterday'}">Yesterday</button><button data-t="week" aria-pressed="${tab==='week'}">This week</button></div>${Object.entries(sum).sort((a,b)=>b[1][0]-a[1][0]).map(([k,[r,t]],i)=>`<div class="li"><span class="n">${i?i+1:pic('crown',2)}</span><div>${esc(k)}<small>${esc(t)}</small></div>${roses(r)}</div>`).join('')}<div class="li"><span class="n">–</span><div>${esc(S.name||'You')}<small>You join the board when Pomeo is online</small></div></div>${SAMPLE}`;
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;go('board')})},
friends(){app.innerHTML=`${head('Friends')}${[['Inkwell Kate','Played today',12],['Dogberry','Played today',4],['Bottomley','Still staring at the page',0]].map(([a,b,c])=>`<div class="li">${pic('scroll')}<div>${a}<small>${b}</small></div><span class="roses">${c} ${pic('flame',2)}</span></div>`).join('')}${SAMPLE}
  <div class="panel"><p>Invite friends and compare the same page every day.</p><button class="gold" id="invite">Copy an invitation</button></div>`;$('#invite').onclick=()=>copy('Play Pomeo with me: one page from a classic book, one poem, every day.','Invitation copied. Add your link when Pomeo is live.')},
mine(){const e=Object.entries(S.poems).sort((a,b)=>b[0]-a[0]);
  app.innerHTML=`${head('My Pomeos')}<div class="panel"><label for="pen">Pen name<input id="pen" maxlength="18" autocomplete="off" placeholder="Choose a pen name"></label></div><div class="row"><span class="chip sp">${pic('flame',2)}${streak()} day streak</span><span class="chip sp">${pic('scroll',2)}${e.length} written</span></div>${e.map(([n,m])=>`<div class="li"><span class="n">${n}</span><div>${esc(m.text)}<small>${esc(pageFor(+n).book)}${m.bonus?', challenge met':''}</small></div></div>`).join('')||'<div class="panel"><p>Your finished poems will collect here.</p><button class="gold" data-go="play">Write the first one</button></div>'}`;
  $('#pen').value=S.name;$('#pen').oninput=e=>{S.name=e.target.value;save()}},
help(){app.innerHTML=`${head('How to play')}<div class="host"><span id="him"></span><p class="say">I am Pomeo. I cross things out.</p></div><div class="panel"><ol><li>Everyone gets the same page from a classic book.</li><li>Tap the words you want to keep. They read in page order.</li><li>Black out the rest. What is left is your Pomeo.</li><li>Follow the day’s challenge if you like. It multiplies your roses by ${BONUS}.</li><li>Give other poems one, two or three roses. The best one is on the front page tomorrow.</li></ol></div><button class="red" data-go="play">Play today’s Pomeo</button>`;$('#him').append(Art.avatar({talk:1,up:1}))}};
const sorted=()=>[...S.draft.keep].sort((a,b)=>a-b);
function paint(){const p=pageFor(S.draft.day),k=sorted(),met=meets(p,k);save();app.querySelectorAll('[data-w]').forEach(b=>{b.setAttribute('aria-pressed',k.includes(+b.dataset.w));b.disabled=dark});
  $('.page').classList.toggle('dark',dark);$('#line').textContent=poem(p,k)||'Tap the words you want to keep';$('#rule').classList.toggle('on',met);$('#rule b').textContent=met?`×${BONUS} on`:`${k.length} word${k.length===1?'':'s'}`;
  $('#undo').hidden=dark;$('#undo').disabled=$('#ink').disabled=!k.length;$('#clear').disabled=!k.length;$('#clear').textContent=dark?'Keep editing':'Clear';$('#ink').textContent=dark?'Finish':'Black out'}
function go(v){clearInterval(V.t);app.className='';app.style.animation='none';void app.offsetWidth;app.style.animation='';V[v]();pics();app.scrollTop=0}
app.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
$('#start').onclick=open;

Art.start($('#table'));Art.build();Art.play(true);front();
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{Art.build();if(document.body.classList.contains('open')){const a=$('#table'),b=$('#blur');b.width=a.width;b.height=a.height;b.style.width=a.style.width;b.style.height=a.style.height;b.getContext('2d').drawImage(a,0,0)}},150)});
}
