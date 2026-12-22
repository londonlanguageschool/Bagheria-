/* LLS lesson player. A lesson file defines LESSON = {code, title, book, slides:[...]}
   and calls LLS.start(LESSON). Each slide: {stage, title, mode, min, inst, it, ref, body, note}
   Anything with class "r" in body is hidden and revealed one at a time (→ / space / click). */
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- helpers used by lesson files ---------- */
const H={
  // [[q,a],...]  opts: {cols:2|3, start:1, nonum:true, stack:true}
  qa(list,o={}){let n=o.start||1;return `<ol class="qa ${o.cols?'c'+o.cols:''} ${o.stack?'stack':''}">${list.map(([q,a])=>`<li>${o.nonum?'':`<span class="n">${n++}</span>`}<span class="q">${q}</span>${a!=null?`<span class="a r">${a}</span>`:''}</li>`).join('')}</ol>`},
  cards(list){return `<div class="cards">${list.map(([q,a])=>`<div class="card"><div class="q">${q}</div>${a!=null?`<span class="a r">${a}</span>`:''}</div>`).join('')}</div>`},
  boxes(list){return `<div class="boxes">${list.map(b=>`<div class="box ${b.c||''}">${b.h?`<h3>${b.h}</h3>`:''}${b.html||''}</div>`).join('')}</div>`},
  chips(list){return `<div class="chips">${list.map(c=>`<span class="chip">${c}</span>`).join('')}</div>`},
  video(id,{start=0,end=0,label='',after=''}={}){
    const url=`https://www.youtube.com/watch?v=${id}${start?`&t=${start}s`:''}`;
    return `<div class="vid"><div class="frame" data-yt="${id}" data-s="${start}" data-e="${end}"><button class="play">▶ Play video here</button></div><div><p><b>${label}</b></p><p><a href="${url}" target="_blank" rel="noopener">Open on YouTube instead</a></p>${after}</div></div>`},
  audio(dir,track,label=''){return `<div class="aud" data-aud><button class="disc" aria-label="Play audio ${track}"><span class="lab">▶</span></button><div class="ameta"><b>🎧 ${label||('Audio '+track)}</b><div class="abar"><i></i></div><div class="atime"><span class="cur">0:00</span> / <span class="dur">–:––</span></div><div class="actl"><button data-j="restart" title="Start again" aria-label="Start again">⏮</button><button data-j="-5" title="Back 5 seconds" aria-label="Back 5 seconds">⏪ 5s</button><button data-j="5" title="Forward 5 seconds" aria-label="Forward 5 seconds">5s ⏩</button></div><div class="speeds"><button class="on" data-src="audio/${dir}/${track}.mp3" data-rate="1">Normal</button><button data-src="audio/${dir}/${track}.mp3" data-rate="0.85">Slow</button><button data-src="audio/${dir}/${track}-slow.mp3" data-rate="1" data-fb="0.72">Slower</button></div></div><audio preload="metadata" src="audio/${dir}/${track}.mp3"></audio></div>`},
  img(src,alt,w=''){return `<img class="pic" src="${src}" alt="${alt}" style="${w?`max-width:${w}`:''}">`},
  // newspaper cutting / social post look for headlines
  news(h,{kind='paper',src='',sub=''}={}){return kind==='post'?`<div class="post"><div class="ph">📰 ${src||'News'} <span>· 2h</span></div><div class="pt">${h}</div>${sub?`<div class="ps">${sub}</div>`:''}<div class="pf">♡ 1.2k  💬 340  ↗ Share</div></div>`:`<div class="paper"><div class="pm">${src||'THE DAILY NEWS'}</div><div class="pt">${h}</div>${sub?`<div class="ps">${sub}</div>`:''}</div>`},
  // tap a word, then its meaning; [[word, meaning],...]
  match(pairs,{seed=3}={}){const idx=pairs.map((_,i)=>i);let x=seed;for(let i=idx.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=x%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}
    return `<div class="match" data-match><div>${pairs.map((p,i)=>`<button class="mw" data-k="${i}"><b>${'ABCDEFGHIJKL'[i]}</b> ${p[0]}</button>`).join('')}</div><div>${idx.map(i=>`<button class="md" data-k="${i}">${pairs[i][1]}</button>`).join('')}</div></div><button class="btn mshow" style="background:var(--ink);margin-top:8px">Show all answers</button>`},
  steps(list){return `<ol class="steps">${list.map(x=>`<li>${x}</li>`).join('')}</ol>`},
  deck(){return `<div class="deck"><div class="cardbig"></div><div class="ctl"><button class="btn" data-a="next">Next card →</button><button class="btn" data-a="hide">Hide / show</button><button class="btn" data-a="mix">Shuffle</button></div><div class="cnt help"></div></div>`},
  strip(t){return `<div class="note-strip">${t}</div>`},
  warn(t){return `<div class="warn">⚠ ${t}</div>`}
};

/* ---------- instructions + teacher notes (16 Dec) ---------- */
function instHTML(s){
  const it=s.it?`<div class="it">🇮🇹 ${s.it}</div>`:'';
  if(!s.steps)return s.inst?`<div class="inst">${s.inst}${it}</div>`:'';
  const who=s.who||s.mode||'';
  return `<div class="inst task"><div class="tline">${who?`<span>👥 ${who}</span>`:''}${s.min?`<span>⏱ ${s.min} min</span>`:''}${s.make?`<span>✏️ ${s.make}</span>`:''}</div><ol class="isteps">${s.steps.map(x=>`<li>${x}</li>`).join('')}</ol>${s.model?`<div class="model"><b>👀 Example</b> ${s.model}</div>`:''}${it}</div>`;
}
function notesText(s,i){
  const out=[];
  if(s.icq)out.push('❓ CHECK BEFORE THEY START (ask, don\'t say "Do you understand?"): '+[].concat(s.icq).join('  ·  '));
  if(s.bk)out.push('📘 EFL booklet: '+s.bk);
  if(s.tnote)out.push('🧑‍🏫 '+s.tnote);
  if(s.note)out.push(s.note);
  if(i===0&&window.__LLS_BOOKLET)out.push('📘 BOOKLET MAP FOR THIS LESSON\n'+window.__LLS_BOOKLET);
  return out.join('\n\n')||'No notes for this slide.';
}

/* ---------- player ---------- */
function start(L){
  /* 16 Dec (Cole): student instructions = numbered steps + who / time / what to produce; ICQ, EFL-booklet
     pages and teacher-only notes stay in Notes. Overlay per slide from window.LLS_UX (tools/lessons-src/ux.json). */
  { const X=window.LLS_UX||{}; if(X._lesson){L.booklet=L.booklet||X._lesson.booklet} L.slides.forEach((sl,i)=>{const o=X[i+1];if(o)Object.assign(sl,o)}); }
  if(location.hash==='#review')return review(L);
  document.title=`${L.code} ${L.title} – LLS lesson`;
  window.__LLS_BOOKLET=L.booklet||'';
  { const t=new URLSearchParams(location.search).get('t')||L.theme||window.LLS_DEFAULT_THEME||''; if(t&&t!=='classic')document.body.classList.add('t-'+t); }
  const key='lls_lesson_'+L.code;
  document.body.classList.add('gs');
  document.body.innerHTML=`
  <div class="show">
   <div class="side l" id="sideL"></div>
   <div class="centre">
    <div class="marquee"><span class="badge"><img src="lls-logo.png" alt="London Language School"></span><span class="code">${esc(L.code)}</span><span class="ltitle">${esc(L.title)}</span><span class="book">${esc(L.book)}</span><span class="dots" id="dots"></span></div>
    <main class="screen" id="main"></main>
    <div class="foot">
      <button class="pill tadj" id="tminus" title="1 minute less (−)" aria-label="One minute less">−</button><button class="clock" id="clock" title="Start / pause timer (T)">0:00</button><button class="pill tadj" id="tplus" title="1 minute more (+)" aria-label="One minute more">+</button><button class="pill" id="tset" title="Choose the time for this activity">⏱ Set</button><button class="pill" id="treset" title="Reset timer" aria-label="Reset timer">↺</button><button class="pill" id="tmute" title="Lesson sounds on/off" aria-label="Lesson sounds on or off">🔊</button>
      <button class="pos pill" id="pos" type="button" title="Go to slide… (M)" aria-label="Choose a slide"></button>
      <span class="sp"></span>
      ${L.italian?'<button class="pill" id="itb" title="Italian instructions (I)">IT</button>':''}
      <button class="pill" id="correctb" title="Play a chime for a correct answer" aria-label="Correct answer chime">✓ Correct</button><button class="pill" id="teamsb" title="Number of teams and their names">👥 Teams</button>
      <button class="pill" id="notesb" title="Teacher notes (N)">Notes</button>
      <button class="pill" id="menub" title="All slides (M)" aria-label="All slides">☰</button>
      <button class="pill" id="fsb" title="Full screen (F)" aria-label="Full screen">⛶</button>
      ${L.plan||L.bio||L.conv?'<button class="pill stop" id="stopb" title="Save where you stopped">⏸ I stopped here</button>':''}
      <button class="nav" id="prev" aria-label="Back">‹</button><button class="nav" id="next" aria-label="Next">›</button>
    </div>
   </div>
   <div class="side r" id="sideR"></div>
  </div>
  <div class="notes" id="notes"></div>
  <i id="bar" hidden></i>
  <div class="menu" id="menu"><ol>${L.slides.map((s,i)=>`<li><button data-go="${i}"><b>${i+1}</b>${esc(s.stage||'')} – ${s.title}</button></li>`).join('')}</ol></div>`;
  const $=s=>document.getElementById(s);
  let cur=0,hidden=[];

  /* timer */
  let left=0,run=null;
  const show=()=>{$('clock').textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`};
  const stop=()=>{clearInterval(run);run=null};
  const T=window.LLSTension;
  // Two distinct classroom cues, using the same mute control as the countdown.
  let fxContext=null,lastCorrect=-Infinity;
  function lessonAudio(){
    if(T&&T.muted())return null;
    try{
      if(T)return T.unlock();
      if(!fxContext)fxContext=new (window.AudioContext||window.webkitAudioContext)();
      if(fxContext.state==='suspended')fxContext.resume().catch(()=>{});
      return fxContext;
    }catch(e){return null}
  }
  function playCue(a,notes){
    if(!a)return;
    const start=a.currentTime+.015;
    for(const [offset,duration,type,from,to,level] of notes){
      const t=start+offset, o=a.createOscillator(), g=a.createGain();
      o.type=type;
      o.frequency.setValueAtTime(from,t);
      if(to!==from)o.frequency.exponentialRampToValueAtTime(to,t+duration*.8);
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(level,t+.018);
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(g);g.connect(a.destination);
      o.onended=()=>{o.disconnect();g.disconnect()};
      o.start(t);o.stop(t+duration+.01);
    }
  }
  const beep=()=>playCue(lessonAudio(),[
    [0,.28,'triangle',330,240,.15],[0,.29,'sine',165,110,.15],
    [.36,.28,'triangle',294,220,.16],[.36,.32,'sine',147,98,.15],
    [.72,.68,'triangle',220,147,.20],[.72,.48,'sine',130,85,.16],[.74,.55,'sine',440,330,.08]
  ]);
  function correctCue(){
    const a=lessonAudio();
    if(!a||a.currentTime-lastCorrect<.22)return;
    lastCorrect=a.currentTime;
    playCue(a,[[0,.19,'sine',523.25,523.25,.09],[.075,.23,'sine',659.25,659.25,.09],
      [.15,.35,'sine',783.99,783.99,.12],[.15,.31,'sine',1046.5,1046.5,.045]]);
  }
  $('correctb').addEventListener('click',correctCue);
  const tense=()=>$('clock').classList.toggle('lls-tense',!!run&&left>0&&left<=30);
  const setT=m=>{stop();left=Math.round((m||0)*60);$('clock').classList.remove('end');show();tense()};
  /* 15 Dec (Cole): the teacher decides the timing. − / + change it by a minute (also while it runs),
     ⏱ Set picks any time, and the chosen time can be kept for that slide (this browser, this lesson). */
  const TMK='lls_tmin_'+L.code;
  let tmine={};try{tmine=JSON.parse(localStorage.getItem(TMK)||'{}')||{}}catch(e){tmine={}}
  const slideMin=i=>tmine[i]!=null?tmine[i]:L.slides[i].min;
  const fmtM=m=>{const s=Math.round(m*60);return s%60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:`${s/60} min`};
  const headTime=()=>{const el=document.querySelector('#main .head .mode .tm');if(el){const m=slideMin(cur);el.textContent=m?` · ${fmtM(m)}${tmine[cur]!=null?' ✎':''}`:''}};
  const adjT=d=>{left=Math.max(0,left+d*60);if(left>0)$('clock').classList.remove('end');if(left===0&&run){stop()}show();tense()};
  const saveMine=(i,m)=>{if(m==null)delete tmine[i];else tmine[i]=m;try{localStorage.setItem(TMK,JSON.stringify(tmine))}catch(e){}headTime()};
  function setBox(){
    const d=document.createElement('div');d.className='menu on';
    const now=left>0?left:Math.round((slideMin(cur)||3)*60),book=L.slides[cur].min;
    d.innerHTML=`<div class="stopbox tsetbox"><h3>⏱ Time for this activity</h3>
      <div class="ctl tpre">${[1,2,3,4,5,6,8,10,12,15,20].map(n=>`<button class="btn ghost" data-m="${n}">${n}</button>`).join('')}</div>
      <p class="tcustom"><label>Minutes <input type="number" min="0" max="90" step="1" id="tsm" value="${Math.floor(now/60)}"></label> <label>Seconds <input type="number" min="0" max="59" step="5" id="tss" value="${now%60}"></label></p>
      <label class="eh"><input type="checkbox" id="tkeep" checked> <span>Use this time for slide ${cur+1} next time too</span></label>
      <p class="help">${book?`Lesson plan suggests ${fmtM(book)}.`:'The lesson plan has no time for this slide.'}${tmine[cur]!=null?' You changed it before.':''}</p>
      <div class="ctl"><button class="btn" data-ok="1">Set</button><button class="btn" data-ok="go">Set and start ▶</button>${tmine[cur]!=null&&book?`<button class="btn ghost" data-book="1">Back to ${fmtM(book)}</button>`:''}<button class="btn ghost" data-x="1">Cancel</button></div></div>`;
    document.body.appendChild(d);
    const sm=d.querySelector('#tsm'),ss=d.querySelector('#tss');
    const apply=startIt=>{const sec=Math.max(0,Math.min(90*60,(parseInt(sm.value)||0)*60+(parseInt(ss.value)||0)));if(!sec)return;const m=sec/60;
      if(d.querySelector('#tkeep').checked)saveMine(cur,m);setT(m);d.remove();if(startIt)toggleT()};
    d.onclick=e=>{
      if(e.target===d||e.target.closest('[data-x]')){d.remove();return}
      const p=e.target.closest('[data-m]');if(p){sm.value=p.dataset.m;ss.value=0;d.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b===p));return}
      if(e.target.closest('[data-book]')){saveMine(cur,null);setT(book);d.remove();return}
      const ok=e.target.closest('[data-ok]');if(ok)apply(ok.dataset.ok==='go');
    };
    d.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')apply(false);if(e.key==='Escape')d.remove()};
    setTimeout(()=>{sm.focus();sm.select()},50);
  }
  const toggleT=()=>{if(run){stop();tense();return}if(left<=0)setT(slideMin(cur)||3);lessonAudio();run=setInterval(()=>{left--;show();if(T)T.tick(left);if(left<=0){stop();$('clock').classList.add('end');beep()}tense()},1000);tense()};
  const muteIcon=()=>{const b=$('tmute');if(b)b.textContent=T&&T.muted()?'🔇':'🔊'};
  if($('tmute')){if(!T)$('tmute').hidden=true;else{$('tmute').onclick=()=>{T.toggleMute();muteIcon()};muteIcon()}}
  $('clock').onclick=toggleT;$('treset').onclick=()=>setT(slideMin(cur));
  $('tminus').onclick=()=>adjT(-1);$('tplus').onclick=()=>adjT(1);$('tset').onclick=setBox;

  /* scores – 2 to 6 teams, names set by the teacher (kept for this lesson in this tab only) */
  const TK='lls_teams_'+L.code, LET='ABCDEF';
  let teams;
  try{teams=JSON.parse(sessionStorage.getItem(TK)||'null')}catch(e){teams=null}
  if(!Array.isArray(teams)||teams.length<2)teams=[{n:'Team A',s:0},{n:'Team B',s:0}];
  const saveTeams=()=>{try{sessionStorage.setItem(TK,JSON.stringify(teams))}catch(e){}};
  function drawTeams(){
    const many=teams.length>2;
    const pod=(t,i)=>`<div class="pod t${i}${many?' sm':''}"><div class="name" title="${esc(t.n)}">${esc(t.n)}</div><div class="num" id="sc${i}">${t.s}</div><div class="pm"><button data-t="${i}" data-d="-1" aria-label="${esc(t.n)} minus one">−</button><button data-t="${i}" data-d="1" aria-label="${esc(t.n)} plus one">+</button></div>${many?'':'<div class="base"></div>'}</div>`;
    $('sideL').innerHTML=teams.map(pod).filter((_,i)=>i%2===0).join('');
    $('sideR').innerHTML=teams.map(pod).filter((_,i)=>i%2===1).join('');
    document.querySelectorAll('.side .pm button').forEach(b=>b.onclick=()=>add(+b.dataset.t,+b.dataset.d));
    document.querySelectorAll('#main .give').forEach(g=>g.outerHTML=giveHTML());
  }
  const giveHTML=()=>`<span class="give">${teams.map((t,i)=>`<button data-t="${i}" class="t${i}" title="Point to ${esc(t.n)}">+${esc(LET[i])}</button>`).join('')}</span>`;
  const add=(t,d)=>{if(!teams[t])return;teams[t].s=Math.max(0,teams[t].s+d);saveTeams();const el=$('sc'+t);el.textContent=teams[t].s;if(d>0){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}};
  document.addEventListener('click',e=>{const g=e.target.closest('.give button');if(!g)return;e.stopPropagation();add(+g.dataset.t,1);g.parentNode.querySelectorAll('button').forEach(x=>x.classList.add('done'))},true);
  $('teamsb').onclick=()=>{
    const d=document.createElement('div');d.className='menu on';
    const rows=n=>Array.from({length:n},(_,i)=>`<label class="trow"><span class="sw t${i}">${LET[i]}</span><input data-i="${i}" maxlength="18" value="${esc((teams[i]&&teams[i].n)||'Team '+LET[i])}"></label>`).join('');
    d.innerHTML=`<div class="stopbox teambox"><h3>👥 Teams</h3><p>How many teams?</p><div class="ctl tcount">${[2,3,4,5,6].map(n=>`<button class="btn${n===teams.length?' on':''}" data-n="${n}">${n}</button>`).join('')}</div><p>Names <span class="help">(short names fit best)</span></p><div class="tnames">${rows(teams.length)}</div><div class="ctl"><button class="btn" data-ok="1">Save</button><button class="btn ghost" data-zero="1">Scores to 0</button><button class="btn ghost" data-x="1">Cancel</button></div></div>`;
    document.body.appendChild(d);
    let n=teams.length;
    d.onclick=e=>{
      if(e.target===d||e.target.closest('[data-x]')){d.remove();return}
      const c=e.target.closest('[data-n]');
      if(c){const cur=[...d.querySelectorAll('.tnames input')].map(x=>x.value);n=+c.dataset.n;d.querySelectorAll('.tcount .btn').forEach(b=>b.classList.toggle('on',b===c));d.querySelector('.tnames').innerHTML=rows(n);d.querySelectorAll('.tnames input').forEach((x,i)=>{if(cur[i]!=null)x.value=cur[i]});return}
      if(e.target.closest('[data-zero]')){teams.forEach(t=>t.s=0);saveTeams();drawTeams();d.remove();return}
      if(e.target.closest('[data-ok]')){const names=[...d.querySelectorAll('.tnames input')].map((x,i)=>x.value.trim()||'Team '+LET[i]);teams=names.map((nm,i)=>({n:nm,s:(teams[i]&&teams[i].s)||0}));saveTeams();drawTeams();d.remove()}
    };
    d.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')d.querySelector('[data-ok]').click();if(e.key==='Escape')d.remove()};
    setTimeout(()=>{const f=d.querySelector('.tnames input');if(f)f.focus()},50);
  };
  drawTeams();

  /* slide render */
  function render(i,fromEnd){
    document.querySelectorAll('#main audio').forEach(a=>{try{a.pause()}catch(e){}});
    cur=Math.max(0,Math.min(L.slides.length-1,i));
    const s=L.slides[cur];
    /* layout variety (Cole 14 Dec): 4 looks in turn, never the same twice in a row; a slide can pick one with look:0-3 */
    { const m=$('main'),v=s.look!=null?s.look:(cur%4); m.className='screen v'+v; }
    /* 14 Dec (Cole: "the whole page, not just the box"): the whole studio changes colour with the activity */
    { const t=((s.stage||'')+' '+(s.mode||'')).toLowerCase();
      const sc=s.scene||(/speak|communication|discuss|debate|role|you decide/.test(t)?'forest':/game|quiz|race|warm|lead-in|hook|front page/.test(t)?'sunset':/grammar|vocab|pronunc|words|bank/.test(t)?'grape':/exam|test|answer|key|check|exit|homework|revision|review|wrap/.test(t)?'night':'sky');
      document.body.classList.remove('sc-sky','sc-sunset','sc-forest','sc-grape','sc-night');document.body.classList.add('sc-'+sc); }
    $('main').innerHTML=`<div class="head"><span class="tag">${s.stage||''}</span><span class="mode">${s.mode||''}<span class="tm"></span></span>${s.page?`<span class="pg">📖 Book p.${s.page}</span>`:''}</div>
      <h2>${s.title}</h2>
      ${instHTML(s)}
      ${(()=>{const P=s.fig?{fig:s.fig}:(window.LLS_PICS||{})[cur+1];if(P&&P.fig)return `<div class="body haspic"><div class="bmain">${s.body||''}</div><figure class="spic dia">${P.fig}</figure></div>`;return P?`<div class="body haspic"><div class="bmain">${s.body||''}</div><figure class="spic"><img src="${P.src}" alt="${P.alt}" onerror="const f=this.closest('figure');f.parentNode.classList.remove('haspic');f.remove()"><figcaption><a href="${P.link}" target="_blank" rel="noopener">📷 ${P.credit}</a></figcaption></figure></div>`:`<div class="body">${s.body||''}</div>`})()}
      ${s.ref?`<div class="ref">${s.ref}</div>`:''}`;
    $('notes').textContent=notesText(s,cur);
    hidden=[...document.querySelectorAll('#main .r')];
    hidden.forEach(el=>{el.classList.add('hid');el.onclick=e=>{e.stopPropagation();reveal(el)}});
    if(fromEnd)hidden.slice().forEach(reveal);
    document.querySelectorAll('#main [data-yt]').forEach(f=>f.querySelector('.play').onclick=()=>{
      const p=new URLSearchParams({autoplay:1,rel:0,start:f.dataset.s||0});if(+f.dataset.e)p.set('end',f.dataset.e);
      f.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${f.dataset.yt}?${p}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Video"></iframe>`});
    document.querySelectorAll('#main .lx').forEach(x=>x.onclick=e=>{e.stopPropagation();x.classList.toggle('show')});
    document.querySelectorAll('#main .scale').forEach(sc=>sc.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();sc.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
    if(s.deck)deck(s.deck);
    document.querySelectorAll('#main [data-aud]').forEach(w=>{const au=w.querySelector('audio'),d=w.querySelector('.disc'),lab=w.querySelector('.lab'),barW=w.querySelector('.abar'),bar=barW.querySelector('i'),tc=w.querySelector('.atime .cur'),td=w.querySelector('.atime .dur');
      const fmt=t=>isFinite(t)?`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`:'–:––';
      let rate=1;
      const upd=()=>{bar.style.width=(au.currentTime/(au.duration||1)*100)+'%';tc.textContent=fmt(au.currentTime);td.textContent=fmt(au.duration)};
      d.onclick=e=>{e.stopPropagation();au.paused?au.play():au.pause()};au.onplay=()=>{au.playbackRate=rate;d.classList.add('spin');lab.textContent='❚❚'};au.onpause=()=>{d.classList.remove('spin');lab.textContent='▶'};au.ontimeupdate=upd;au.onloadedmetadata=()=>{au.playbackRate=rate;upd()};
      /* drag or click the bar to move through the recording */
      const seek=e=>{const r=barW.getBoundingClientRect(),x=(e.touches?e.touches[0].clientX:e.clientX);if(!au.duration)return;au.currentTime=Math.max(0,Math.min(1,(x-r.left)/r.width))*au.duration;upd()};
      let drag=false;barW.onpointerdown=e=>{e.stopPropagation();drag=true;try{barW.setPointerCapture(e.pointerId)}catch(_){}seek(e)};barW.onpointermove=e=>{if(drag)seek(e)};barW.onpointerup=barW.onpointercancel=()=>{drag=false};barW.onclick=e=>e.stopPropagation();
      w.querySelectorAll('.actl button').forEach(b=>b.onclick=e=>{e.stopPropagation();const j=b.dataset.j;if(j==='restart'){au.currentTime=0;if(au.paused)au.play()}else au.currentTime=Math.max(0,Math.min((au.duration||0),au.currentTime+(+j)));upd()});
      w.querySelectorAll('.speeds button').forEach(b=>b.onclick=e=>{e.stopPropagation();w.querySelectorAll('.speeds button').forEach(x=>x.classList.toggle('on',x===b));
        const frac=au.duration?au.currentTime/au.duration:0,playing=!au.paused,src=new URL(b.dataset.src,location.href).href;rate=+b.dataset.rate||1;
        const go=()=>{if(frac&&au.duration)au.currentTime=frac*au.duration;au.playbackRate=rate;if(playing||frac===0)au.play()};
        if(au.src!==src){au.onerror=()=>{if(b.dataset.fb&&!au.src.endsWith('.mp3#fb')){au.onerror=null;rate=+b.dataset.fb;au.src=w.querySelector('.speeds button').dataset.src;au.addEventListener('loadedmetadata',go,{once:true})}};au.src=src;au.addEventListener('loadedmetadata',go,{once:true})}else go()})});
    document.querySelectorAll('#main [data-match]').forEach(m=>{let pick=null;
      m.onclick=e=>{const b=e.target.closest('button');if(!b||b.classList.contains('ok'))return;e.stopPropagation();
        if(b.classList.contains('mw')){m.querySelectorAll('.mw').forEach(x=>x.classList.remove('pick'));b.classList.add('pick');pick=b;return}
        if(!pick)return;if(pick.dataset.k===b.dataset.k){correctCue();pick.classList.add('ok');b.classList.add('ok');b.prepend(Object.assign(document.createElement('b'),{textContent:pick.querySelector('b').textContent+' '}));pick.classList.remove('pick');pick=null}else{b.classList.add('no');setTimeout(()=>b.classList.remove('no'),600)}};
      const sb=m.nextElementSibling;if(sb&&sb.classList.contains('mshow'))sb.onclick=e=>{e.stopPropagation();m.querySelectorAll('.mw').forEach(w=>{if(w.classList.contains('ok'))return;const d=m.querySelector(`.md[data-k="${w.dataset.k}"]`);w.classList.add('ok');d.classList.add('ok');d.prepend(Object.assign(document.createElement('b'),{textContent:w.querySelector('b').textContent+' '}))})}});
    $('pos').textContent=`${cur+1} / ${L.slides.length}`;
    if($('stopb')&&L.plan&&!L.bio&&!L.conv&&typeof stopLabel==='function'&&!/✓|Tap/.test($('stopb').textContent)&&!/Opening/.test($('stopb').textContent))$('stopb').textContent=stopLabel();
    $('dots').innerHTML=L.slides.map((_,k)=>`<i class="${k<cur?'d':k===cur?'n':''}"></i>`).join('');
    setT(slideMin(cur));headTime();
    try{localStorage.setItem(key,cur)}catch(e){}
    if(location.hash!=='#'+(cur+1))history.replaceState(null,'','#'+(cur+1));
    window.scrollTo(0,0);
  }
  function reveal(el){if(!el.classList.contains('hid'))return;el.classList.remove('hid');el.classList.add('new');hidden=hidden.filter(x=>x!==el);if(/team/i.test(L.slides[cur].mode||'')&&!el.classList.contains('nohint')&&!el.querySelector('.give'))el.insertAdjacentHTML('beforeend',giveHTML())}
  function next(){const h=hidden.find(x=>x.classList.contains('hid'));if(h){reveal(h);h.scrollIntoView({block:'nearest',behavior:'smooth'})}else if(cur<L.slides.length-1)render(cur+1)}
  function prev(){if(cur>0)render(cur-1,true)}

  /* card-deck game (e.g. Define it!) */
  function deck(d){
    const box=document.querySelector('#main .deck');let order=[...d.keys()],k=-1,covered=true;
    const shuffle=()=>{for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}};
    const draw=()=>{const c=k<0?null:d[order[k]];box.querySelector('.cardbig').innerHTML=!c?'<div class="cover">Press “Next card”</div>':covered?'<div class="cover">Card hidden – definer, tap “Show”</div>':`<div class="word">${c[0]}</div>${c[1]?`<div class="ban">Don't say: ${c[1]}</div>`:''}`;box.querySelector('.cnt').textContent=k<0?`${d.length} cards`:`Card ${k+1} of ${d.length}`};
    box.querySelector('[data-a=next]').onclick=e=>{e.stopPropagation();k=(k+1)%d.length;covered=false;draw()};
    box.querySelector('[data-a=hide]').onclick=e=>{e.stopPropagation();covered=!covered;draw()};
    box.querySelector('[data-a=mix]').onclick=e=>{e.stopPropagation();shuffle();k=-1;draw()};
    shuffle();draw();
  }

  /* controls */
  $('next').onclick=next;$('prev').onclick=prev;
  $('notesb').onclick=()=>{document.body.classList.toggle('shownotes');$('notesb').classList.toggle('on')};
  if($('itb'))$('itb').onclick=()=>{document.body.classList.toggle('it');$('itb').classList.toggle('on')};
  let armed=0;
  if($('stopb')&&L.bio)$('stopb').onclick=()=>{
    const n=cur+1,s=L.slides[cur],pg=s.page||'';
    const d=document.createElement('div');d.className='menu on';
    d.innerHTML=`<div class="stopbox"><h3>⏸ Stopped at slide ${n}${pg?` · book p.${pg}`:''}</h3><p>Which class?</p><div class="ctl">${L.bio.classes.map(c=>`<button class="btn" data-c="${c}">${c}</button>`).join('')}<button class="btn" data-c="">Cancel</button></div></div>`;
    document.body.appendChild(d);
    d.onclick=e=>{const b=e.target.closest('[data-c]');if(!b&&e.target!==d)return;d.remove();if(!b||!b.dataset.c)return;
      try{const m=JSON.parse(localStorage.getItem('lls_bio_stops')||'{}')||{};m[b.dataset.c]={ch:L.bio.ch,page:pg,slide:n,at:Date.now()};localStorage.setItem('lls_bio_stops',JSON.stringify(m))}catch(err){}
      $('stopb').textContent=`✓ ${b.dataset.c}: p.${pg||'?'} saved`;setTimeout(()=>{location.href='../portal.html#biology'},600)};
  };
  else if($('stopb')&&L.conv)$('stopb').onclick=()=>{
    const n=cur+1,b=$('stopb');
    if(armed!==n){armed=n;b.textContent=`Tap again: stopped at slide ${n}?`;setTimeout(()=>{if(armed===n){armed=0;b.textContent='⏸ I stopped here'}},4000);return}
    try{const m=JSON.parse(localStorage.getItem('lls_conv_stops')||'{}')||{};m[L.conv.student||'student']={n:L.conv.n,url:location.pathname.split('/').pop(),title:L.title,slide:n,at:Date.now()};localStorage.setItem('lls_conv_stops',JSON.stringify(m))}catch(e){}
    b.textContent=`✓ Slide ${n} saved – opening the portal…`;setTimeout(()=>{location.href='../portal.html#conversation'},600);
  };
  else if($('stopb'))$('stopb').onclick=()=>{
    const n=cur+1,b=$('stopb');
    /* 14 Dec (Cole): end-of-lesson panel – where you stopped + register + homework, then the portal fills it in
       and the teacher just presses Save. The class list comes from the portal (only when the page was opened
       from it, same browser, logged in) – it is never part of the public lesson file. */
    let ro=null;try{ro=JSON.parse(localStorage.getItem('lls_web_roster')||'null')}catch(e){}
    if(ro&&(ro.course!==L.course||ro.plan!==L.plan||Date.now()-(+ro.at||0)>18*3600*1000||!Array.isArray(ro.students)))ro=null;
    const go=(extra)=>{try{localStorage.setItem('lls_web_stop',JSON.stringify(Object.assign({course:L.course,plan:L.plan,slide:n,at:Date.now()},extra||{})))}catch(e){}
      b.textContent=(extra&&extra.autoSave)?'Opening the portal to save…':'Opening the portal (not saved yet)…';setTimeout(()=>{location.href='../portal.html#lesson'},500)};
    if(!ro){
      /* page not opened from the portal: no class list here – say so, never jump straight to the portal */
      const d=document.createElement('div');d.className='menu on';
      d.innerHTML=`<div class="stopbox endbox"><h3>⏸ Stopped at slide ${n}</h3>
        <p>To take the <b>register</b> here, open this page from the portal: <b>Start lesson → ▶ Open lesson page</b>.</p>
        <p class="help">Nothing is saved from this page. The portal only saves when you press <b>Save lesson</b> there.</p>
        <div class="ctl"><button class="btn" data-ok="1">Send slide ${n} to the portal →</button><button class="btn ghost" data-x="1">Cancel</button></div></div>`;
      document.body.appendChild(d);
      d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]')){d.remove();return}if(e.target.closest('[data-ok]')){d.remove();go()}};
      d.onkeydown=e=>e.stopPropagation();
      return;
    }
    const ST=[['Present','✓ Here'],['Late','Late'],['Absent','Absent'],['Excused','Excused']],RT=[['Excellent','⭐'],['Good','👍'],['OK','🙂'],['Needs support','🤝']];
    const d=document.createElement('div');d.className='menu on';
    d.innerHTML=`<div class="stopbox endbox"><h3>⏸ End of lesson</h3>
      <p class="endstop">Stopped at <b>slide ${n}</b> of ${L.slides.length}</p>
      <div class="endh"><b>Register</b> <span class="help">How did they do? ⭐ Excellent · 👍 Good · 🙂 OK · 🤝 Needs support</span><button class="btn ghost" data-all="1">Everyone here</button></div>
      <div class="endreg">${ro.students.map((st,i)=>`<div class="er" data-i="${i}" data-st="Present" data-rt=""><span class="ern">${esc(st.name)}</span><span class="ers">${ST.map(([v,t])=>`<button data-s="${v}" class="${v==='Present'?'on':''}">${t}</button>`).join('')}</span><span class="err">${RT.map(([v,e])=>`<button data-r="${v}" title="${v}">${e}</button>`).join('')}</span></div>`).join('')||'<p class="help">No students on this class list.</p>'}</div>
      <div class="endh"><b>Homework</b><span class="endhwyn"><button class="on" data-yn="set">✅ Set homework</button><button data-yn="none">✗ No homework</button></span></div>
      <div class="endhwbox">
        ${(ro.hw||[]).map((h,i)=>`<label class="eh"><input type="checkbox" data-hw="${i}" checked> <span>${esc(h)}</span></label>`).join('')}
        <label class="eh"><input type="checkbox" data-hw="other"${(ro.hw||[]).length?'':' checked'}> <span>✏️ Something else</span></label>
        <input class="endhwt" maxlength="160" placeholder="e.g. Workbook p.56 ex. 1–3"${(ro.hw||[]).length?' hidden':''}>
        <textarea class="endhwc" maxlength="400" rows="2" placeholder="💬 Comment for the students (optional), e.g. Learn the 8 shopping words for a quiz"></textarea>
      </div>
      <p class="endwarn" hidden></p>
      <div class="ctl"><button class="btn" data-ok="save">💾 Save lesson</button><button class="btn ghost" data-ok="check">Check in the portal first</button><button class="btn ghost" data-x="1">Cancel</button></div>
      <p class="help">💾 Save lesson opens the portal and saves it there with all of this. “Check in the portal first” fills it in without saving.</p></div>`;
    document.body.appendChild(d);
    let hw='auto';
    const paint=r=>{const st=r.dataset.st,off=!(st==='Present'||st==='Late');r.querySelectorAll('[data-s]').forEach(x=>x.classList.toggle('on',x.dataset.s===st));r.querySelectorAll('[data-r]').forEach(x=>{x.classList.toggle('on',x.dataset.r===r.dataset.rt);x.disabled=off});r.classList.toggle('off',off);if(off||r.dataset.rt)r.classList.remove('need');const w=d.querySelector('.endwarn');if(w&&!d.querySelector('.er.need'))w.hidden=true};
    d.querySelectorAll('.er').forEach(paint);
    d.onclick=e=>{
      if(e.target===d||e.target.closest('[data-x]')){d.remove();return}
      const r=e.target.closest('.er');
      if(r&&e.target.closest('[data-s]')){r.dataset.st=e.target.closest('[data-s]').dataset.s;if(!(r.dataset.st==='Present'||r.dataset.st==='Late'))r.dataset.rt='';paint(r);return}
      if(r&&e.target.closest('[data-r]')){const v=e.target.closest('[data-r]').dataset.r;r.dataset.rt=r.dataset.rt===v?'':v;paint(r);return}
      if(e.target.closest('[data-all]')){d.querySelectorAll('.er').forEach(x=>{x.dataset.st='Present';paint(x)});return}
      const yn=e.target.closest('[data-yn]');
      if(yn){d.querySelectorAll('[data-yn]').forEach(x=>x.classList.toggle('on',x===yn));d.querySelector('.endhwbox').hidden=yn.dataset.yn==='none';return}
      const ot=e.target.closest('[data-hw="other"]');
      if(ot){const t=d.querySelector('.endhwt');t.hidden=!ot.checked;if(ot.checked)t.focus();return}
      const ok=e.target.closest('[data-ok]');
      if(ok){
        const warn=d.querySelector('.endwarn');
        const unr=[...d.querySelectorAll('.er')].filter(x=>(x.dataset.st==='Present'||x.dataset.st==='Late')&&!x.dataset.rt);
        d.querySelectorAll('.er').forEach(x=>x.classList.toggle('need',unr.includes(x)));
        if(ok.dataset.ok==='save'&&unr.length){warn.hidden=false;warn.textContent=`Choose ⭐ 👍 🙂 or 🤝 for: ${unr.map(x=>x.querySelector('.ern').textContent).join(', ')}`;unr[0].scrollIntoView({block:'nearest'});return}
        const none=d.querySelector('[data-yn="none"]').classList.contains('on');
        const picks=[...d.querySelectorAll('input[data-hw]')].filter(x=>x.checked&&x.dataset.hw!=='other').map(x=>ro.hw[+x.dataset.hw]);
        const oth=d.querySelector('[data-hw="other"]').checked?d.querySelector('.endhwt').value.trim():'';
        if(oth)picks.push(oth);
        const com=d.querySelector('.endhwc').value.trim();
        if(!none&&!picks.length&&ok.dataset.ok==='save'){warn.hidden=false;warn.textContent='Tick the homework, write it in “Something else”, or choose ✗ No homework.';return}
        const reg={};d.querySelectorAll('.er').forEach(x=>{const st=ro.students[+x.dataset.i];reg[st.id]={status:x.dataset.st,rating:x.dataset.rt}});
        go({register:reg,homework:none?{mode:'none'}:{mode:'pick',title:picks.join(' · '),text:com},autoSave:ok.dataset.ok==='save'});d.remove();
      }
    };
    d.onkeydown=e=>e.stopPropagation();
  };
  const stopLabel=()=>cur===L.slides.length-1?'✅ End lesson':'⏸ I stopped here';
  $('menub').onclick=()=>{$('menu').classList.add('on');try{$('menu').querySelectorAll('[data-go]').forEach(x=>x.classList.toggle('cur',+x.dataset.go===cur));const c=$('menu').querySelector('[data-go="'+cur+'"]');if(c)c.scrollIntoView({block:'center'})}catch(e){}};
  $('pos').onclick=e=>{e.stopPropagation();$('menub').click()};
  $('menu').onclick=e=>{const b=e.target.closest('[data-go]');$('menu').classList.remove('on');if(b)render(+b.dataset.go)};
  $('fsb').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,textarea,audio,[contenteditable]'))return;
    const k=e.key;
    if(k==='ArrowRight'||k===' '||k==='PageDown'){e.preventDefault();next()}
    else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();prev()}
    else if(k==='t'||k==='T')toggleT();
    else if(k==='+'||k==='=')adjT(1);
    else if(k==='-'||k==='_')adjT(-1);
    else if(k==='n'||k==='N')$('notesb').click();
    else if((k==='i'||k==='I')&&$('itb'))$('itb').click();
    else if(k==='m'||k==='M')$('menub').click();
    else if(k==='f'||k==='F')$('fsb').click();
    else if(k==='Escape')$('menu').classList.remove('on');
  });
  window.addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1));if(n&&n-1!==cur)render(n-1)});
  let first=parseInt(location.hash.slice(1))-1;
  if(!(first>=0)){try{first=+localStorage.getItem(key)||0}catch(e){first=0}}
  render(first);
}
function review(L){
  document.title=`REVIEW ${L.code} ${L.title}`;
  document.body.innerHTML=`<div class="top"><div class="mast"><span>${esc(L.code)}</span>Review: ${esc(L.title)}</div><div class="sub">All slides, answers shown. Write a comment under any slide, then copy.</div><div class="tools"><a class="btn" href="#1" onclick="location.hash='#1';location.reload();return false">Back to teaching</a></div></div>
  <main>${L.slides.map((s,i)=>`<section class="rv"><div class="head"><span class="tag">Slide ${i+1}</span><span class="tag" style="background:var(--ink)">${s.stage||''}</span><span class="mode">${s.mode||''}${s.min?` · ${s.min} min`:''}</span>${s.page?`<span class="pg">📖 Book p.${s.page}</span>`:''}</div><h2>${s.title}</h2>${instHTML(s)}<div class="body">${s.deck?s.deck.map(c=>`<span class="chip">${c[0]}</span> `).join(''):(s.body||'')}</div><label class="cm">💬 Comment on slide ${i+1}<textarea data-i="${i}" placeholder="e.g. too crowded / text too small / wrong answer / missing exercise"></textarea></label></section>`).join('')}
  <div class="rvend"><button class="btn" id="cp">Copy my comments</button><pre id="out"></pre></div></main>`;
  document.querySelectorAll('.rv .play').forEach(b=>b.disabled=true);
  const build=()=>[`REVIEW ${L.code} ${L.title}`,...[...document.querySelectorAll('.rv textarea')].filter(t=>t.value.trim()).map(t=>`Slide ${+t.dataset.i+1} (${L.slides[t.dataset.i].title.replace(/<[^>]+>/g,'')}): ${t.value.trim()}`)].join('\n');
  const out=document.getElementById('out');document.addEventListener('input',()=>out.textContent=build());
  document.getElementById('cp').onclick=async e=>{try{await navigator.clipboard.writeText(build());e.target.textContent='Copied ✓ – paste it in the chat'}catch(_){e.target.textContent='Select the text below and copy it'}};
}
window.LLS={H,start};
})();
