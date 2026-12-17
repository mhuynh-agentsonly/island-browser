const P = 'ABC Project';
const OWN = 'RV Rental Platform'; /* a project the agent already works on, without Island Browser */
const TABS = ['Dashboard','Insights','Coaching']; /* the tabs with a project dropdown */
const AVAIL = ['Long Project Name Inbound Service Desk for Acme Co.','Sales Campaign for New Subscribers','Inquiry Resolution for XYZ Banking Services','Virtual Receptionist Services for Law Firm'];
let store = loadStore();
/* gate: what the project page shows. blocked (other browsers); checking, failed, ok (Island Browser) */
let S = {tab:'available', sub:'joined', detail:false, gate:'blocked', dl:null};
let timer, dlTimer, lastFocus;
const A = () => store.agent;
const tabOf = () => A().tab || 'Dashboard';
const required = () => store.on !== false;
const save = () => writeStore(store);

const i = (d,c='') => `<svg class="s ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  down:'<path d="m6 9 6 6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>', arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', xc:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  mon:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>', shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  alert:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>', mail:'<rect x="7" y="3" width="15" height="11" rx="2"/><path d="m7.500 4.500 7 5 7-5"/><path d="M3 9c-1 7 4 12 11 12v-4l-4-1-1.500 1.500C6.500 16.500 5.500 15.500 5 14z"/>',
  ext:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>', folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" fill="currentColor"/>', file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/>'
};
/* Small drawn flags, because Windows doesn't show flag emoji. */
const F = {
  Canada:'<path fill="#fff" d="M0 0h16v11H0z"/><path fill="#d80621" d="M0 0h4v11H0zM12 0h4v11h-4zM8 2l1 2 1.500-.5-.5 2.500H6l-.5-2.500L7 4zM7.700 6h.6v3h-.6z"/>',
  Colombia:'<path fill="#fcd116" d="M0 0h16v5.500H0z"/><path fill="#003893" d="M0 5.500h16v2.700H0z"/><path fill="#ce1126" d="M0 8.200h16V11H0z"/>',
  Egypt:'<path fill="#ce1126" d="M0 0h16v3.700H0z"/><path fill="#fff" d="M0 3.700h16v3.600H0z"/><path d="M0 7.300h16V11H0z"/><circle cx="8" cy="5.500" r="1.200" fill="#c09300"/>',
  India:'<path fill="#f93" d="M0 0h16v3.700H0z"/><path fill="#fff" d="M0 3.700h16v3.600H0z"/><path fill="#128807" d="M0 7.300h16V11H0z"/><circle cx="8" cy="5.500" r="1.200" fill="none" stroke="#000080" stroke-width=".5"/>',
  Mexico:'<path fill="#006847" d="M0 0h5.400v11H0z"/><path fill="#fff" d="M5.400 0h5.200v11H5.400z"/><path fill="#ce1126" d="M10.600 0H16v11h-5.400z"/><circle cx="8" cy="5.500" r="1.200" fill="#8c6d2f"/>',
  Philippines:'<path fill="#0038a8" d="M0 0h16v5.500H0z"/><path fill="#ce1126" d="M0 5.500h16V11H0z"/><path fill="#fff" d="m0 0 8 5.500L0 11z"/><circle cx="2.700" cy="5.500" r="1.200" fill="#fcd116"/>',
  USA:'<path fill="#fff" d="M0 0h16v11H0z"/><path stroke="#b22234" stroke-width="1.100" d="M0 .6h16M0 2.900h16M0 5.200h16M0 7.500h16M0 9.800h16"/><path fill="#3c3b6e" d="M0 0h7v5.700H0z"/>'
};
const flag = c => `<span class="fl"><svg viewBox="0 0 16 11" aria-hidden="true">${F[c]}</svg>${c}</span>`;
const stars = `<span class="st">3.6 <span class="stars" role="img" aria-label="3.6 out of 5 stars">★★★★★<i style="width:71%">★★★★★</i></span></span>`;

/* ---------- home ---------- */
/* The colored details behind a side menu icon. They show on hover and on the current tab, as in the design system. */
const ACCENT = {
  'home':'<path fill="#00ffc8" d="M4 7.500h2v15H4z"/><path fill="#00d0a3" d="M9 12.500h3v10H9z"/><path fill="#c7d7fe" d="m21 9-5-4v17h5z"/>',
  'trello':'<path fill="#c7d7fe" d="M15 3h6v18h-6z"/><path fill="#00d0a3" d="M7 8h3v7H7z"/><path fill="#00ffc8" d="M14 6h3v6h-3z"/>',
  'calendar':'<path fill="#00ffc8" d="M4 4.500h12v5H4z"/><path fill="#c7d7fe" d="M14 4h6v18h-6z"/>',
  'trending-up':'<path stroke="#e0eaff" stroke-width="2" stroke-linecap="round" d="m2 19 6.600-6.500"/><path stroke="#00ffc8" stroke-width="3" stroke-linecap="round" d="m13 13.400 5.900-5.900"/>',
  'rocket':'<rect x="9.400" y="17.300" width="13.300" height="3.100" rx="1.500" transform="rotate(-46 9.400 17.300)" fill="#e0eaff"/><path stroke="#00ffc8" stroke-linecap="round" d="M3 17.200.700 19.500M7 21.200l-2.300 2.300M4 20.200.700 23.500"/>',
  'dollar-sign':'<path fill="#00ffc8" d="M9 11.500h3v8H9z"/><path fill="#e0eaff" d="M12 4.500h3v8h-3z"/>',
  'user-plus':'<rect x="10" y="15.500" width="6" height="6" rx="2" fill="#e0eaff"/><circle cx="9" cy="6.500" r="4" fill="#00ffc8"/>',
  'settings':'<g fill="#e0eaff"><circle cx="21" cy="12" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="12" cy="21" r="2"/><circle cx="6" cy="18" r="2"/></g><circle cx="12.500" cy="12" r="3.500" fill="#00ffc8"/>'
};
const navIcon = k => NAVICON[k].replace(/<svg[^>]*>/, m => `${m}<g class="ac">${ACCENT[k]}</g>`);
function rail(){
  const items = [['home','Home'],['trello','Dashboard'],['calendar','Schedule'],['trending-up','Insights'],['rocket','Coaching'],['dollar-sign','Earnings'],['user-plus','Referrals']];
  const on = A().view==='home' ? 'Home' : tabOf(), b = ([k,l]) => `<button class="ri ${l===on?'on':''}" data-act="nav" data-v="${l}" data-tab="${l}">${navIcon(k)}<span>${l}</span></button>`;
  return `<aside class="rail"><div><div class="logo"><span class="dots">${'<i></i>'.repeat(9)}</span><span>Agents<br>Only</span></div><nav>${items.map(b).join('')}</nav></div><div class="rf">${b(['settings','Settings'])}<div class="me"><span class="av"></span><span>Olivia Rhye</span></div></div></aside>`;
}
const card = n => `<button class="pj" data-act="card" data-v="${esc(n)}"><div class="t"><span class="ty">${i(I.arrow)}</span><b>${esc(n)}</b>${i(I.right)}</div><div class="ln"><span>Type</span><span>Outbound</span></div><div class="ln"><span>Avg. Star Rating</span>${stars}</div><div class="ln"><span>Exp. Requirement</span><span>&lt;3 years</span></div><div class="ln"><span>Hiring From</span><span class="fl">${flag('Canada')} ${flag('Colombia')} +5</span></div></button>`;
function home(){
  const st = A().stage, on = S.tab==='ongoing', join = (st==='approved'?[P]:[]).concat(OWN), pend = [];
  const list = on ? (S.sub==='joined'?join:pend) : (st==='new'?[P]:[]).concat(AVAIL);
  return `<main class="home"><div class="wrap"><h1>Welcome back, Olivia!</h1>
    <div class="top"><div class="tier"><div><img src="assets/mascot-tier.png" alt=""><span>🚀 Tier 1 Preferred Agent</span></div><p>Way to go! You've made it to <b>the top tier</b>! You're one of the select few agents who get first dibs on the hottest new shifts for <b>Project A</b>! Get your booking on by heading over to the <u>Schedule</u> page. Keep rocking it!</p></div><div class="ban"><span>What is Star Rating? How Star Rating works and ways to improve performance.</span></div></div>
    <div class="ph"><h2>Projects</h2><div class="segs"><button class="${on?'on':''}" data-act="tab" data-v="ongoing" aria-pressed="${on}">Ongoing Projects</button><button class="${on?'':'on'}" data-act="tab" data-v="available" aria-pressed="${!on}">Available Projects</button></div></div>
    <div class="pc"><div class="pch"><b>${on?'Ongoing':'Available'} Projects</b><span>(${on?join.length+pend.length:list.length}) - ${on?'Projects you’re working on or applying to':'Apply for your next gig'}</span></div>
      ${on?`<div class="subt"><button class="${S.sub==='joined'?'on':''}" data-act="sub" data-v="joined">Joined Projects (${join.length})</button><button class="${S.sub==='pending'?'on':''}" data-act="sub" data-v="pending">Pending Projects (${pend.length})</button></div>`:''}
      ${list.length?`<div class="grid">${list.map(card).join('')}</div>`:'<div class="none">Nothing here yet.</div>'}</div></div></main>`;
}
function detail(){
  const ext = A().req==='extra', st = A().stage, kv = (k,v,c='') => `<div class="kv ${c}"><span>${k}</span><span>${v}</span></div>`;
  return `<div class="ov"><div class="md pd" role="dialog" aria-modal="true" aria-labelledby="mt"><button class="mx" data-act="close" aria-label="Close">${i(I.xc)}</button><div class="pdb" tabindex="-1"><h3 id="mt" style="font-weight:600">${P}</h3>
    ${kv('Type',`<span class="st">Outbound <span class="ty">${i(I.arrow)}</span></span>`)}${kv('Avg. Star Rating',stars)}${kv('Exp. Requirement','&lt;3 years')}${ext?kv('Skills Test <i class="ct">2</i>','Comprehension, Logic'):''}${kv('Hiring From',`<span class="hf">${Object.keys(F).map(flag).join('')}</span>`,'l')}
    ${required()||ext?`<h4>System requirements</h4>${required()?`${st==='approved'?'':'<p style="margin-top:4px">You’ll get download instructions once you’re approved for training.</p>'}<div class="rq">${i(I.mon)}<span><b>Island Browser:</b> A secure browser for all training and work on this project.</span></div><ul class="rql"><li><span>Operating system:</span> Windows 10 or later, or macOS 12 or later</li><li><span>Memory:</span> 4 GB RAM (8 GB recommended)</li><li><span>Internet:</span> Stable connection</li></ul>`:''}${ext?`<div class="rq">${i(I.shield)}<span><b>TP Protect:</b> A security app that must be on whenever you handle contacts.</span></div>`:''}`:''}
    ${ext&&st!=='approved'?`<h4>Required Skills Test</h4><div class="tst">${['Comprehension','LLM Response','Logic','Typing','Voice'].map(t=>`<button data-act="np" data-v="Skills tests aren’t part of this prototype.">${t}<span>Take test ${i(I.arrow)}</span></button>`).join('')}</div>`:''}
    <h4>Project Description</h4><p style="margin-top:10px">As a Feedback Collection agent, you'll help us shape our products and services to better meet our customers' needs. We offer a supportive and collaborative work environment, where your efforts are highly valued. If you're passionate about listening to customers, driving improvement, and making a real impact, apply today to be part of our customer-centric team. Your dedication to feedback collection will help us continue to evolve and provide exceptional experiences.</p>
    <p style="margin-top:12px">To excel in this role, you'll need:</p><ul style="margin-top:0"><li>Strong communication and interpersonal skills to engage with customers effectively.</li><li>Excellent organization and attention to detail in managing feedback data.</li><li>Proficiency in survey administration and data analysis tools.</li><li>The ability to synthesize feedback into actionable insights for improvement.</li><li>A commitment to maintaining the highest standards of data privacy and customer confidentiality.</li></ul></div>
    ${st==='new'?`<div class="pdf">${ext?'<p>*You need to complete all required skills tests before applying.</p>':''}<button class="gb" data-act="apply" ${ext?'disabled':''}>Apply</button></div>`:st==='approved'?'<div class="pdf"><button class="gb" data-act="enter">Go to Project</button></div>':''}</div></div>`;
}

/* ---------- email ---------- */
const email = () => `<main class="mail"><div><div class="logo"><span class="dots">${'<i></i>'.repeat(9)}</span><span>Agents<br>Only</span></div><img src="assets/mascot-island.png" alt=""><h1>You’re greenlit to start training for ${P}!</h1>
  <p><b>Hi Olivia,</b></p><p>Good news—you’ve been greenlit! 🎉 You’re one step closer to joining the ${P} team.</p><p><b>This project requires Island Browser</b></p><p>You’ll need it for training and all project work. Project pages won’t open in other browsers.</p>
  <div class="q"><b>💻 Check your device first</b><ul><li>Windows 10 or later, or macOS 12 or later</li><li>4 GB RAM (8 GB recommended)</li><li>Stable internet connection</li></ul></div>
  <p>Once it’s installed, open Island Browser and sign in to the Agent Portal. Your training is in the Projects Dashboard.</p><p>We’re excited to have you on board.</p><button class="gb" data-act="download">Download Island Browser</button><p style="margin:0">Cheers,<br>Your Agents Only Team</p></div></main>`;

/* ---------- project dropdown ---------- */
function picker(now){
  const list = [OWN].concat(A().stage==='approved'?[P]:[]);
  return `<div class="pick ${S.menu?'open':''}"><button class="pkb" data-act="menu" aria-haspopup="listbox" aria-expanded="${!!S.menu}" aria-label="Project: ${now}">${now}${i(I.down)}</button>${S.menu?`<div class="pkm" role="listbox" aria-label="All Projects"><small>All Projects</small>${list.map(n=>`<button role="option" aria-selected="${n===now}" data-act="pick" data-v="${n}">${n}${n===now?i('<path d="M20 6 9 17l-5-5"/>'):''}</button>`).join('')}</div>`:''}</div>`;
}
/* The agent's other project. The page itself is a picture, only the dropdown works. */
const work = () => `<main class="shot t-${tabOf().toLowerCase()}"><img src="assets/tab-${tabOf().toLowerCase()}.jpg?v=15" alt="${tabOf()} for ${OWN}, with sample data">${picker(OWN)}</main>`;

/* ---------- project ---------- */
/* Other browsers are blocked as soon as the toggle is on, so agents can arrive before any website is approved. */
const ready = () => S.sites ? S.sites==='saved' : store.on===null || store.saved.sites.length > 0; /* S.sites: picked in the pill */
const open_ = () => !required() || (A().env==='island' && S.gate==='ok');
function project(){
  const ok = open_(), t = tabOf(), name = ok ? picker(P) : `<div class="pn">${P} ${i(I.down)}</div>`;
  if(ok) A().last = P;
  if(!ok && t!=='Dashboard') return `<main class="shot sk-t" aria-hidden="true"><img src="assets/skeleton-${t.toLowerCase()}.png?v=15" alt=""></main>`;
  if(!ok){ const b = w => `<i class="sk" style="width:${w}"></i>`;
    return `<main class="dash" aria-hidden="true"><div class="c1"><div class="hi"></div><div class="phd">${name}</div><div class="sg" style="visibility:hidden">.</div><div class="mt">${`<div class="bx">${b('40%')}${b('80%')}${b('60%')}</div>`.repeat(3)}</div><div class="tb"><div class="tbs" style="padding:20px;gap:32px">${'<i class="sk" style="width:80px;margin:0"></i>'.repeat(4)}</div>${`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:40px;padding:26px 20px">${'<i class="sk" style="margin:0"></i>'.repeat(4)}</div>`.repeat(5)}</div></div><div class="c2">${`<div class="bx">${b('35%')}${b('70%')}</div><div class="bx ring"><div></div><div style="border:0;width:80px;height:auto">${b('90px')}${b('90px')}</div></div><div class="bx">${b('30%')}${b('60%')}</div><div class="bx">${b('70%')}</div>`}</div></main>`; }
  /* A new agent has no data yet: the real empty Insights and Coaching pages, as pictures with a working dropdown. */
  if(t!=='Dashboard') return `<main class="shot"><img src="assets/empty-${t.toLowerCase()}.jpg?v=24" alt="${t} for ${P}, with no data yet">${name}</main>`;
  return `<main class="dash"><div class="c1"><div class="hi">Welcome back, Olivia!</div><div class="phd">${name}<button class="gb" data-act="np">${i(I.mail)}Handle Contacts Now</button></div>
    <div class="sg"><b>🔥 Surge Pay</b>May 13, Friday, 16:00 - 20:00</div>
    <div class="mt"><div class="bx"><span class="dd">--</span>Average Handle Time ⏳<div class="r"><span>Project average</span><b>02:00</b></div></div><div class="bx"><span class="dd">--</span>Average Ticket Price 🪙<div class="r"><span>Project average</span><b>$3.12</b></div></div><div class="bx gau">Average Sentiment<svg viewBox="0 0 122 70" aria-hidden="true"><path d="M6 66v-5a55 55 0 0 1 110 0v5" fill="none" stroke="#f2f4f7" stroke-width="10" stroke-linecap="round"/></svg><span class="dd">--</span><span>Project average <b>1.2</b></span></div></div>
    <div class="tb"><div class="tbs">${['Contact History','Invoices','Chat','Star Rating','Pay Details'].map((t,n)=>`<button class="${n?'':'on'}" ${n?`data-act="np"`:''}>${t}</button>`).join('')}</div><div class="emp"><img src="assets/empty-contacts.png" alt=""><b>No contact history found</b><p>Data will reflect as soon as you start taking contacts.</p></div></div></div>
    <div class="c2"><div class="bx"><div style="display:flex;justify-content:space-between"><span class="dd">--</span><span class="stars" style="font-size:26px" aria-hidden="true">★★★★★</span></div>Star Rating<div style="margin-top:10px;font-size:12px">Project average <b>3.8</b></div></div><div class="bx ring"><div><span class="dd">--</span>Total Earnings</div><span><p><i></i>Base rate</p><p style="margin:0"><i style="background:#444ce7"></i>Star bonus</p></span></div><div class="bx"><span class="dd">--</span>Total Mins</div><button class="bx tr" data-act="np"><span>📦 &nbsp;Updated Training</span>${i(I.ext)}</button></div></main>`;
}
function gate(){
  const box = h => `<div class="ov"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mt">${h}</div></div>`, back = '<button class="wb" data-act="home">Back to Home</button>';
  if(S.gate==='checking') return box(`<div class="fi"><svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2V6M12 18V22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M2 12H6M18 12H22M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93"/></svg></div><h3 id="mt">Checking your Island Browser session</h3><p>This only takes a few seconds.</p>`);
  if(S.gate==='failed') return box(`<div class="fi bad">${i(I.alert)}</div><h3 id="mt">We couldn't confirm your Island Browser session</h3><p>Sign in to Island Browser again, then try once more. If it still doesn't work, contact Support.</p><div class="ft e">${back}<button class="gb" data-act="retry" style="min-height:41px">Try again</button></div>`);
  if(S.gate==='wait') return box(`<div class="fi"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div><h3 id="mt">${P} isn't ready yet</h3><p>The websites you need are still being set up. Please check back later.</p><div class="ft"><button class="gb" data-act="home">Back to Home</button></div>`);
  return box(`<img class="b" src="assets/blocked-banner.png?v=15" alt=""><h3 id="mt">Open ${P} in Island Browser</h3><p>To protect client data, training and work for this project are only available in Island Browser.</p><ol class="stp"><li><i>1</i><div><b>Install Island Browser</b><span>Download it and follow the prompts. Already installed? Go to step 2.</span></div></li><li><i>2</i><div><b>Sign in</b><span>Open Island Browser and use the same account you use for the Agent Portal.</span></div></li><li><i>3</i><div><b>Open ${P}</b><span>Your training is in the Projects Dashboard.</span></div></li></ol><div class="ft">${back}<button class="gb" data-act="download" style="min-height:41px">${i(I.dl)}Download Island Browser</button></div>`);
}

/* ---------- flow ---------- */
function enter(){
  A().mail = true;
  clearTimeout(timer); S.detail = S.menu = S.hint = false; A().view = 'project'; if(A().stage!=='approved') A().stage = 'approved';
  if(required()){
    /* The checking pop-up only shows the first time. After that the check is silent, and only a failed one shows. */
    const result = () => { S.passed = A().sess==='ok'; S.gate = !S.passed ? 'failed' : ready() ? 'ok' : 'wait'; };
    if(A().env!=='island'){ S.passed = false; S.gate = 'blocked'; }
    else if(S.passed) result();
    else { S.gate = 'checking'; timer = setTimeout(() => { result(); render(); }, 2200); }
  }
  scrollTo(0,0); save(); render();
}
/* Switching browser lands on Home. The agent then opens the project from its card or from the project dropdown. */
function land(env){ S.passed = false; A().stage = 'approved'; A().env = env; ACT.home(); S.hint = env==='island'; render(); scrollTo(0, 0); }
function go(view){ clearTimeout(timer); A().view = view; S.menu = S.hint = false; if(view!=='work') A().tab = 'Dashboard'; if(view==='email') A().mail = true; S.detail = false; S.dl = null; scrollTo(0,0); save(); render(); }
function startDl(){ S.dl = 'busy'; clearTimeout(dlTimer); dlTimer = setTimeout(() => { S.dl = 'done'; drawDl(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : 1800); }
function step(){
  const a = A(); if(a.view==='email') return 'email'; if(a.view==='work') return 'work'; if(a.view!=='project') return S.detail?'detail':'home';
  return !required() || S.gate==='ok' ? 'ok' : S.gate==='wait' ? 'wait' : S.gate==='blocked' ? 'blocked' : 'check';
}
const ACT = {
  nav(v){ if(v==='Home') return ACT.home(); if(!TABS.includes(v)) return;
    A().tab = v; A().last===P && (!required() || A().env==='island') ? enter() : go('work'); },
  home(){ S.tab = A().stage==='new'?'available':'ongoing'; S.sub = 'joined'; go('home'); },
  tab(v){ S.tab = v; render(); }, sub(v){ S.sub = v; render(); },
  menu(){ S.menu = !S.menu; render(); document.querySelector(S.menu ? '.pkm [aria-selected=true]' : '.pkb')?.focus({preventScroll:true}); },
  pick(v){ if(v===P) return enter(); A().last = v; go('work'); document.querySelector('.pkb').focus({preventScroll:true}); },
  card(v){ if(v!==P) return; S.detail = true; render(); }, enter(){ A().tab = 'Dashboard'; enter(); },
  close(){ S.detail = false; render(); }, np(){},
  apply(){ A().stage = 'approved'; A().mail = false; ACT.home(); }, /* no waiting for approval in the prototype; the email is a next step, never automatic */
  email(){ go('email'); },
  download(){ startDl(); render(); }, /* the pop-up stays the same: we can't tell if it's already installed */
  open(){ land('other'); }, island(){ S.sites = null; land('island'); }, admin(){ location.href = 'admin.html'; }, retry(){ S.passed = false; enter(); },
  undl(){ S.dl = null; drawDl(); },
  reset(){ clearTimeout(timer); const keep = store; store = freshStore(); store.on = keep.on; store.saved = keep.saved; S = {tab:'available', sub:'joined', detail:false, gate:'blocked', dl:null}; save(); render(); scrollTo(0,0); }
};
const JUMP = {
  detail(){ A().stage = 'new'; A().env = 'other'; A().last = OWN; S.tab = 'available'; go('home'); S.detail = true; render(); },
  work(){ A().stage = 'approved'; A().last = OWN; go('work'); S.menu = true; render(); },
  email(){ A().stage = 'approved'; A().env = 'other'; go('email'); }, blocked(){ A().env = 'other'; S.dl = null; enter(); },
  check(){ S.passed = false; A().env = 'island'; S.dl = null; S.sites = null; enter(); },
  wait(){ A().env = 'island'; A().sess = 'ok'; enter(); clearTimeout(timer); S.sites = 'none'; S.gate = 'wait'; S.passed = true; render(); },
  ok(){ S.sites = 'saved'; A().env = required() ? 'island' : 'other'; A().sess = 'ok'; enter(); if(required()){ clearTimeout(timer); S.gate = 'ok'; S.passed = true; render(); } }
};
function setDemo(k, v){
  if(k==='step') return JUMP[v]();
  if(k==='on'){ S.sites = null; store.on = v==='true'; save(); return sync(); }
  A()[k] = v; save();
  if(k==='sess' && A().view==='project' && A().env==='island' && required()) return enter();
  render();
}
/* The admin changed the toggle: the project locks or unlocks right away. */
function sync(){ if(A().view==='project') enter(); else if(A().view==='email' && !required()) go('home'); else render(); }

/* ---------- draw ---------- */
let drawn = '';
/* Prototype only: the window around the page shows which browser the agent is in. The email is always read in the normal one. */
function drawFrame(){
  const mail = A().view==='email', isl = A().env==='island' && !mail;
  document.documentElement.dataset.browser = isl ? 'island' : 'regular';
  $('frame').innerHTML = `<div class="fbar"><span class="fdots" aria-hidden="true"><i></i><i></i><i></i></span><span class="furl">${i('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>')}${mail ? 'Email' : 'Agent Portal'}</span><span class="fname" role="status">${isl
    ? '<svg viewBox="0 0 240 240" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M120 0a120 120 0 1 0 0 240 120 120 0 0 0 0-240ZM52 120C38 120 28 108 31 96A92 92 0 0 1 209 96C212 108 202 120 188 120Z"/></svg>Island Browser'
    : i('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>') + 'Regular browser'}</span></div>`;
}
function render(){
  const v = A().view;
  drawFrame();
  const page = v==='email' ? email() : v==='project' ? project() : v==='work' ? work() : home(), side = $('app').querySelector('.rail');
  /* The side menu stays in place between pages, so it doesn't close and reopen under the mouse. */
  if(side && v!=='email'){ const on = v==='home' ? 'Home' : tabOf(); side.querySelectorAll('.ri').forEach(b => b.classList.toggle('on', b.dataset.tab===on)); $('app').querySelector('main').outerHTML = page; }
  else $('app').innerHTML = (v==='email' ? '' : rail()) + page;
  const o = v==='home' && S.detail ? detail() : v==='project' && !open_() ? gate() : '';
  const key = o ? (S.detail?'detail':S.gate) : '';
  if(o && !drawn) lastFocus = document.activeElement;
  $('over').innerHTML = o; $('app').inert = !!o;
  if(key && key !== drawn){ const f = document.querySelector('.md .gb:not(:disabled), .md .mx'); f && f.focus({preventScroll:true}); }
  drawn = key; drawDl(); drawNote(); drawStrip();
}
/* Clicking the finished download skips the install and sign-in, and lands on Home in Island Browser. */
function drawDl(){
  const done = S.dl==='done', tag = done ? 'button' : 'div';
  $('dl').innerHTML = S.dl ? `<div class="dlp" role="status"><div>Recent downloads<button data-act="undl" aria-label="Close downloads">${i(I.x)}</button></div><${tag} class="it" ${done?'data-act="island" aria-label="Open IslandBrowserSetup.exe"':''}><span style="color:#1570ef;display:flex">${i(I.file)}</span><span class="tx">IslandBrowserSetup.exe${done?'<small>Download complete</small>':'<small class="w">Downloading…</small><span class="bar"><i></i></span>'}</span>${done?`<span style="color:#667085;display:flex">${i(I.folder)}</span>`:''}</${tag}></div>` : '';
}
function drawNote(){
  const s = step(), a = A(); let n = null;
  if(s==='home' && a.stage==='approved' && a.mail===false && required()) n = ['The agent is approved and gets an email with the next steps.', 'email', 'See the approval email'];
  else if(s==='email') n = ['Next, the agent goes to the Agent Portal in the browser they normally use.', 'open', 'Go to the Agent Portal'];
  else if(s==='home' && S.hint) n = ['The agent is now signed in to Island Browser. Open ABC Project from its card, or from the project dropdown in Dashboard, Insights or Coaching.'];
  else if(s==='blocked' || (s==='home' && a.stage==='approved' && a.env==='other' && required())) n = ['Once Island Browser is installed, the agent signs in and opens the project there.', 'island', 'Open in Island Browser'];
  else if(s==='wait') n = ['The pop-up closes once the admin saves the first website.', 'admin', 'Go to the Admin flow'];
  $('note').innerHTML = n ? `<div class="pnote"><b>Prototype</b>${n[0]}${n[1]?`<br><button data-act="${n[1]}">${n[2]}</button>`:''}</div>` : '';
}
function drawStrip(){
  const a = A(), r = required(), s = step();
  drawProto(seg('step','Go to',[['detail','Project'],['email','Email',!r],['work','Dropdown'],['blocked','Blocked',!r],['check','Checking',!r],['wait','Not ready',!r],['ok','Training']],s) + seg('sess','Session check',[['ok','Passes'],['err','Fails']],a.sess) + seg('req','Also needs skills tests',[['basic','No'],['extra','Yes']],a.req) + seg('on','Admin toggle',[[true,'On'],[false,'Off']],r),
    `<button class="pb" data-act="reset">Reset</button><a class="pb" href="index.html">Start page</a><a class="pb" href="admin.html">Admin flow →</a>`);
}

document.addEventListener('click', e => {
  const g = e.target.closest('[data-seg]'); if(g) return setDemo(g.dataset.seg, g.dataset.v);
  const a = e.target.closest('[data-act]'); if(S.menu && !e.target.closest('.pick') && !e.target.closest('#strip')){ S.menu = false; if(!a) return render(); }
  if(a) return ACT[a.dataset.act](a.dataset.v);
  if(e.target.matches('.ov') && S.detail) ACT.close();
});
document.addEventListener('keydown', e => { if(e.key==='Escape' && S.menu) return ACT.menu(); if(e.key==='Escape' && S.detail) return ACT.close(); trapTab(e, $('over').querySelector('.md')); });
addEventListener('storage', e => { if(e.key!==KEY) return; const was = required(), mine = A(); store = loadStore(); store.agent = mine; S.sites = null; if(was !== required()) return sync(); if(S.gate==='wait' && ready()) S.gate = 'ok'; render(); });
if(A().stage==='applied') A().stage = 'new'; /* saved by an older version */
/* A refresh, or opening the page again, starts on Home with no pop-up. The agent's progress is kept; Reset clears it.
   Only coming straight from the Admin flow returns to the same place, to see what the admin changed. */
history.scrollRestoration = 'manual';
const how = performance.getEntriesByType('navigation')[0]?.type;
const fromAdmin = how!=='reload' && /\/admin(\.html)?([?#]|$)/.test(document.referrer);
if(!fromAdmin) ACT.home(); else if(A().view==='project') enter(); else render();
