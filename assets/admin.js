const TABS = ['Details','Missing CLA','Productive Pay','Preferred Agents','Agent Invoices','Client Manual Data','Coaching','Demo','AI Config','Chat Config','Ticket Downloader','Skills Certification'];
const IB = 'Island Browser', MAX_SITES = 50, MAX_ROWS = 10, MAX_NAME = 35, NAME_COUNT_FROM = 28;
const KB = 'https://tavoretto.zendesk.com/hc/en-us/sections/360004812391-Refunds-and-Order-Changes?utm_source=onboarding-email&utm_medium=email&utm_campaign=agent-training-2026&utm_content=knowledge-base-link&redirect=home';
const TP = 'https://training.tavoretto.com/courses/customer-support/onboarding-2026/welcome-and-getting-started';
const EXAMPLE = [['Client CRM','tavoretto.my.salesforce.com'],['Knowledge Base',KB],['Training Platform',TP]];
const SAMPLE = EXAMPLE.concat([['Agent Handbook','handbook'],['Billing Portal','billing'],['Call Scripts','scripts'],['Delivery Tracker','delivery'],['Email Templates','templates'],['Gift Cards','giftcards'],['Help Center','help'],['Menu Manager','menu'],['Order Lookup','orders'],['Allergy Guide','allergies'],['Call Recordings','recordings'],['Catering Orders','catering'],['Complaint Forms','complaints'],['Coupon Manager','coupons'],['Customer Lookup','customers'],['Driver Contacts','drivers'],['Feedback Survey','feedback'],['Holiday Hours','hours'],['Ingredient List','ingredients'],['Loyalty Program','loyalty'],['Live Chat','chat'],['Maps and Zones','zones'],['News and Updates','news'],['Opening Checklist','checklist'],['Payment Status','payments'],['Policy Library','policies'],['Price List','prices'],['Product Photos','photos'],['Promotions','promos'],['Quality Reviews','quality'],['Refund Requests','refunds'],['Reservations','reservations'],['Safety Reports','safety'],['Shift Notes','shiftnotes'],['Shift Swaps','swaps'],['Social Inbox','social'],['Stock Levels','stock'],['Store Directory','stores'],['Store Locator','locator'],['Supplier Portal','suppliers'],['Support Tickets','tickets'],['Team Calendar','calendar'],['Translation Tool','translate'],['Typing Practice','typing'],['Wait Times','waittimes'],['Web Orders','weborders'],['Weekly Reports','reports'],['Work Phone','phone'],['Zone Status','zonestatus']]
  .map(a => [a[0], a[1]+'.tavoretto.com']));

let uid = Date.now();
const newSite = (n,u) => ({id:'s'+(uid++), n, u});
let store = loadStore();
let draft = clone(store.saved);
let S = {tab:'Details', sort:'az', page:1, per:10, open:null, fail:'ok', cloud:true, tp:false, edit:{}, err:{}};
const BILL = {name:'Arria', addr:'185 22 South Street\nPortland, Oregon\n97123 USA'};
let bill = clone(BILL);     // billing details, kept until the page reloads
let M = null;              // the open pop-up
let lastFocus = null;

const ic = (id,c='') => `<svg viewBox="0 0 24 24" class="i ${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
const isOn = () => store.on === true;
/* Option 2: the toggle lives in the Island Browser tab, which always shows. Details only shows the status. */
const OPT2 = new URLSearchParams(location.search).get('option') === '2';
if(OPT2) document.title = 'Admin Portal (option 2) · Island Browser prototype';
const dirty = () => JSON.stringify(draft) !== JSON.stringify(store.saved);
/* What stops a save, in page order: 'Allow with exceptions' with none chosen. (With no approved websites, Save changes is disabled.) */
const missing = () => CONTROLS.map(c => c[0]).filter(k => draft.ctl[k].m === 'allow' && !draft.ctl[k].ex.length);
const byName = (a,b) => a.n.localeCompare(b.n, undefined, {sensitivity:'base'});
const sorted = () => { const l = draft.sites.slice().sort(byName); return S.sort==='az' ? l : l.reverse(); };

/* ---------- address checks ---------- */
const norm = u => u.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/+$/,'');
function validUrl(u){
  const host = u.trim().replace(/^https?:\/\//i,'').split(/[\/?#]/)[0].replace(/:\d+$/,'');
  return /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,8}$/i.test(host) && !/\s/.test(u.trim());
}

/* ---------- page ---------- */
function drop(key, label, html, menu, attrs=''){
  return `<div class="dd" data-dd="${key}"><button class="ddb" data-act="open" data-k="${key}" aria-haspopup="listbox" aria-expanded="${S.open===key}" ${attrs}><span>${html}</span>${ic('i-down')}</button>${S.open===key?menu:''}</div>`;
}
const opt = (act, v, txt, sel) => `<button role="option" data-act="${act}" data-v="${esc(v)}" aria-selected="${!!sel}">${esc(txt)}</button>`;

function render(){
  const sc = document.querySelector('.tabin'), x = sc ? sc.scrollLeft : 0;
  const tabs = TABS.concat(isOn() || OPT2 ? [IB] : []);
  if(!tabs.includes(S.tab)) S.tab = 'Details';
  /* Errors appear only after Save changes is clicked, and each one goes away once it's fixed. */
  const bad = dirty() ? missing() : []; Object.keys(S.err).forEach(k => { if(!bad.includes(k)) delete S.err[k]; });
  $('app').innerHTML = `
    <span class="lbl" id="plbl">Project</span>
    <div style="max-width:350px">${drop('proj','Project','ABC Project',`<div class="menu" role="listbox">${opt('proj','abc','ABC Project',true)}${opt('proj','rv','RV Rental Platform')}${opt('proj','sales','Sales Campaign for New Subscribers')}</div>`,'aria-labelledby="plbl"')}</div>
    <div class="rule"></div>
    <div class="card">
      <div class="tabs"><div class="tabin" role="tablist">${tabs.map(t => `<button class="tab ${t===S.tab?'on':''}" role="tab" aria-selected="${t===S.tab}" data-act="tab" data-v="${t}">${t}</button>`).join('')}</div>
        <div class="more" data-dd="more"><button data-act="open" data-k="more" aria-label="More tabs" aria-expanded="${S.open==='more'}">${ic('i-dots')}</button>${S.open==='more'?`<div class="menu" role="listbox">${tabs.map(t=>opt('tab',t,t,t===S.tab)).join('')}</div>`:''}</div></div>
      ${S.tab==='Details' ? detailsHTML() : S.tab===IB ? islandHTML() : `<div class="np">The ${S.tab} tab isn’t part of this prototype.</div>`}
    </div>`;
  const el = document.querySelector('.tabin'); el.scrollLeft = x; el.onscroll = shadows; shadows();
  renderStrip();
}
function shadows(){
  const el = document.querySelector('.tabin'), t = document.querySelector('.tabs'); if(!el) return;
  t.classList.toggle('l', el.scrollLeft > 2);
  t.classList.toggle('r', el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
}
function showTab(){
  const el = document.querySelector('.tabin'), b = el.querySelector('.on'); if(!b) return;
  const l = b.offsetLeft - el.offsetLeft, r = l + b.offsetWidth;
  if(S.tab === IB) el.scrollLeft = el.scrollWidth;
  else if(l - 32 < el.scrollLeft) el.scrollLeft = l - 32;
  else if(r + 32 > el.scrollLeft + el.clientWidth) el.scrollLeft = r + 32 - el.clientWidth;
  shadows();
}
const tg = (k,label,on) => `<button class="tg" role="switch" aria-checked="${on}" aria-label="${label}" data-act="toggle" data-v="${k}"><span>${on?'On':'Off'}</span><i>${ic('i-check')}</i></button>`;
function detailsHTML(){
  const f = (k,v) => `<div><div class="k">${k}</div><div class="v"><span>${v}</span></div></div>`;
  const b = (k,label) => k in S.edit
    ? `<div class="bill"><label class="lbl" for="bill-${k}">${label}</label>${k==='name'?`<input class="inp" id="bill-name" data-bill="name" value="${esc(S.edit.name)}" autocomplete="off">`:`<textarea class="inp" id="bill-addr" data-bill="addr" rows="5">${esc(S.edit.addr)}</textarea>`}<button class="btn o" data-act="billsave" data-v="${k}" ${S.edit[k].trim()?'':'disabled'}>Save Billing Information</button></div>`
    : `<div><div class="k">${label}</div><div class="v"><span style="white-space:pre-line">${esc(bill[k])}</span><button class="ib pen" data-act="billedit" data-v="${k}" aria-label="Edit ${label.toLowerCase()}">${ic('i-edit')}</button></div></div>`;
  const r = (n,d,p,a) => `<div class="rate"><div><b>${n}</b><p>${d}</p></div><span class="pill">${p}</span><span class="amt">${a}</span><i></i></div>`;
  return `<div class="sec"><h2>Details</h2><div class="det">
    ${b('name','Billing Name')}${f('Project Name','ABC Project')}${f('Project ID','HUu55Noz7tVh3RhAbMYjGm06wwQ2')}
    ${b('addr','Billing Address')}${f('Description','Feedback collection by phone. Agents call customers and record what they say about our products...')}${f('Client ID','Auto Client 465326')}
    ${f('Verification Required','Full Verification')}${f('Active','True')}${f('Created at','Mon Nov 27 2023 15:00:00 GMT+0700 (Indochina Time)')}
    <div><div class="k">Cloud Task Configuration</div>${tg('cloud','Cloud Task Configuration',S.cloud)}</div>
    <div><div class="k">TP Protect</div>${tg('tp','TP Protect',S.tp)}</div>
    ${OPT2 ? `<div><div class="k">Island Browser</div><div class="v"><span>${isOn()?'On':'Off'}</span></div><div class="hint">Agents must use Island Browser for this project, from training onward.</div>
      <button class="lnk" data-act="tab" data-v="${IB}">${isOn()?'Manage in Island Browser tab':'Set up in Island Browser tab'}</button></div>`
    : `<div><div class="k">Island Browser</div>${tg('ib','Island Browser',isOn())}<div class="hint">Agents must use Island Browser for this project, from training onward.</div>
      ${isOn()?`<button class="lnk" data-act="tab" data-v="${IB}">Set up approved websites</button>`:''}</div>`}
  </div></div>
  <div class="sec"><div class="rates"><h2>Project Pay Rates</h2><span>Last saved on <b>August 21, 2023, 10:54</b></span></div>
    ${r('Per Minute Productive','Flat Rate times Transaction Length','Per Minute','$0.05')}${r('Per Minute Scheduled','Flat Rate times login time of agent','Hourly Productive Time','$0.025')}${r('Transactional','Flat Rate times # of Transactions Handled','Per Minute','$0.015')}${r('Retail Chat Pilot','3-months introductory rate for retail clients, copy long 12345677...','Per Minute','$0.011')}
    <div class="acts"><button class="btn p" data-act="npp">Save</button></div></div>`;
}
function islandHTML(){
  const n = draft.sites.length, full = n >= MAX_SITES;
  return `<div class="sec"><h2>Island Browser configuration</h2><p class="sub">Choose which websites agents can open for this project, and what they can do there.</p>
    ${OPT2 ? statusHTML() : ''}
    ${!isOn() || store.saved.sites.length ? '' : `<div class="warn">${ic('i-alert')}<div><b>Agents can’t work on this project yet</b>Other browsers are already blocked. Add at least 1 approved website and save, so agents can work in Island Browser.</div></div>`}</div>
  <div class="sec"><div class="shead"><div><h2>Approved websites</h2><p class="sub">Agents can only open these websites in Island Browser. At least 1 is required.</p></div>
    ${n ? `<span ${full?`data-tip="You’ve reached the limit of 50 websites.\nRemove one to add another." tabindex="0"`:''}><button class="btn p m" data-act="add" ${full?'disabled style="pointer-events:none"':''}>${ic('i-plus')}Add websites</button></span>` : ''}</div>
    ${n ? tableHTML() : `<div class="empty"><img src="assets/empty-websites.png" alt=""><b>No approved websites yet</b><p>Add at least 1 website so agents can start working.</p><button class="btn o" data-act="add">Add websites</button></div>`}</div>
  <div class="sec"><h2>Security controls</h2><p class="sub">Everything is blocked by default. Allow an action only where agents need it.</p>
    ${CONTROLS.map(ctlHTML).join('')}
    <div class="acts"><button class="btn" data-act="cancel">Cancel</button><button class="btn p" data-act="save" ${dirty() && n ? '' : 'disabled'}>Save changes</button></div></div>`;
}
/* Option 2: the toggle, at the top of the tab. It saves right away after the pop-up, apart from Save changes. */
function statusHTML(){
  const set = store.saved.sites.length > 0;
  const hint = isOn() ? 'Agents must use Island Browser for this project, from training onward. Other browsers are blocked.'
    : set ? 'Agents can use any browser for now.' : 'Agents can use any browser for now. You can set up websites and security controls below. They apply once you turn this on.';
  return `<div class="stc"><div><b id="stc-t">Require Island Browser</b><p>${hint}</p></div>${tg('ib','Require Island Browser',isOn())}</div>
    ${!isOn() && set ? `<div class="info" role="status">${ic('i-info')}<div><b>Island Browser is off</b>These websites and security controls are saved, but they don’t apply. Agents can use any browser until you turn it ${store.everOn?'back ':''}on.</div></div>` : ''}`;
}
function tableHTML(){
  const all = sorted(), pages = Math.max(1, Math.ceil(all.length/S.per)); S.page = Math.min(S.page, pages);
  const list = all.slice((S.page-1)*S.per, S.page*S.per), pager = all.length > 10, only = all.length === 1;
  return `<table class="tbl ${pager?'':'last0'}"><thead><tr><th aria-sort="${S.sort==='az'?'ascending':'descending'}"><button class="srt ${S.sort}" data-act="sort">Website name<svg viewBox="0 0 10 14" aria-hidden="true"><path class="u" d="M5 1 9 6H1z"/><path class="d" d="M5 13 1 8h8z"/></svg></button></th><th>URL or domain</th><th aria-label="Actions"></th></tr></thead><tbody>
    ${list.map(s => `<tr><td><span class="cut">${esc(s.n)}</span></td><td><span class="cut" data-cut>${esc(s.u)}</span></td><td><button class="ib" data-act="edit" data-v="${s.id}" aria-label="Edit ${esc(s.n)}">${ic('i-edit')}</button><button class="ib" data-act="del" data-v="${s.id}" aria-label="Remove ${esc(s.n)}" ${only?`aria-disabled="true" data-tip="At least 1 website is required.\nAdd another before removing this one."`:''}>${ic('i-trash')}</button></td></tr>`).join('')}</tbody></table>
    ${pager ? `<div class="pag"><button class="ar" data-act="page" data-v="${S.page-1}" aria-label="Previous page" ${S.page===1?'disabled':''}>${ic('i-left')}</button>${Array.from({length:pages},(_,i)=>i+1).map(p=>`<button class="pg ${p===S.page?'on':''}" data-act="page" data-v="${p}" ${p===S.page?'aria-current="page"':''}>${p}</button>`).join('')}<button class="ar" data-act="page" data-v="${S.page+1}" aria-label="Next page" ${S.page===pages?'disabled':''}>${ic('i-right')}</button>${drop('per','Rows per page',S.per+'/page',`<div class="menu" role="listbox">${[10,20,50].map(v=>opt('per',v,v+'/page',v===S.per)).join('')}</div>`)}</div>` : ''}`;
}
function ctlHTML([k,t,d]){
  const c = draft.ctl[k], allow = c.m === 'allow', ab = draft.sites.slice().sort(byName);
  const menu = `<div class="menu" role="listbox">${opt('mode',k+':block','Block',!allow)}${opt('mode',k+':allow','Allow with exceptions',allow)}</div>`;
  const ex = 'ex-'+k;
  const tags = ab.filter(s => c.ex.includes(s.id)).map(s => `<span class="tagx"><span>${esc(s.n)}</span><button data-act="untag" data-v="${k}:${s.id}" aria-label="Remove ${esc(s.n)}">${ic('i-x')}</button></span>`).join('');
  return `<div class="ctl"><div><b>${t}</b><p>${allow?'Allowed only on the websites you choose below.':d}</p></div>
    ${drop('m-'+k, t, allow?'Allow with exceptions':'Block', menu, `aria-label="${t}: ${allow?'Allow with exceptions':'Block'}"`)}
    ${allow ? `<div class="ex"><span class="lbl">Approved exceptions</span><div class="dd" data-dd="${ex}"><div class="ddb msel ${S.err[k]?'bad':''}" ${S.err[k]?`aria-invalid="true" aria-describedby="e-${k}"`:''} role="button" tabindex="0" data-act="open" data-k="${ex}" aria-haspopup="listbox" aria-label="Approved exceptions for ${t.toLowerCase()}" aria-expanded="${S.open===ex}"><span class="tags">${tags||'<span class="ph">Select websites</span>'}</span>${ic('i-down')}</div>
      ${S.open===ex?`<div class="menu multi" role="listbox" aria-multiselectable="true">${ab.length?ab.map(s=>`<button role="option" data-act="ex" data-v="${k}:${s.id}" aria-selected="${c.ex.includes(s.id)}"><span class="cb">${ic('i-check')}</span><span>${esc(s.n)}</span></button>`).join(''):'<div class="none">No approved websites yet</div>'}</div>`:''}</div>${S.err[k]?`<div class="e" id="e-${k}">Select at least 1 website, or choose Block.</div>`:''}</div>` : ''}</div>`;
}

/* ---------- pop-ups ---------- */
function openModal(m){ lastFocus = document.activeElement; S.open = null; M = m; drawModal(); }
function closeModal(){ M = null; $('modal').innerHTML = ''; hideTip(); if(lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
function confirmBox(title, body, go, act, o={}){ openModal({kind:'confirm', title, body, go, act, ...o}); }
function drawModal(){
  if(M.kind === 'confirm'){
    $('modal').innerHTML = `<div class="ov"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="md-h"><h3 id="mt">${esc(M.title)}</h3><button class="mx" data-act="close" aria-label="Close">${ic('i-xc')}</button></div><div class="md-b">${esc(M.body)}</div><div class="md-f"><button class="btn" data-act="close">${M.no||'Cancel'}</button><button class="btn ${M.red?'d':'p'}" data-act="confirm">${M.go}</button></div></div></div>`;
    document.querySelector('.md-f .btn').focus(); return;
  }
  const room = M.kind==='add' ? MAX_SITES - draft.sites.length : 1, cap = Math.min(MAX_ROWS, room); M.cap = cap; M.room = room;
  $('modal').innerHTML = `<div class="ov"><div class="md ${M.kind==='add'?'w':'e1'}" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="md-h"><div><h3 id="mt">${M.kind==='add'?'Add websites':'Edit website'}</h3>${M.kind==='add'?`<p class="s">${room<MAX_ROWS?`You can add ${room} more website${room===1?'':'s'} to this project.`:'Add up to 10 websites at a time.'}</p>`:''}</div><button class="mx" data-act="close" aria-label="Close">${ic('i-xc')}</button></div><div class="md-b"><div class="rows" id="rows"></div><div id="addr"></div></div><div class="md-f"><button class="btn" data-act="close">Cancel</button><button class="btn p" data-act="submit" id="sub">${M.kind==='add'?'Add websites':'Save'}</button></div></div></div>`;
  drawRows(); focusField(0,'n');
}
const blankRow = () => ({n:'',u:'',en:'',eu:'',h:0});
function drawRows(){
  const one = M.rows.length === 1;
  $('rows').innerHTML = M.rows.map((r,i) => `<div class="row ${M.kind==='edit'?'st':''}" data-i="${i}"><div>${i?'':'<label class="lbl" for="n0">Website name</label>'}<input class="inp" id="n${i}" data-f="n" value="${esc(r.n)}" placeholder="Enter name" autocomplete="off" ${i?'aria-label="Website name"':''}><div data-m="n"></div></div><div>${i?'':'<label class="lbl" for="u0">URL or domain</label>'}<textarea class="inp" id="u${i}" data-f="u" rows="1" placeholder="Enter URL or domain" spellcheck="false" autocomplete="off" ${i?'aria-label="URL or domain"':''}>${esc(r.u)}</textarea><div data-m="u"></div></div>${M.kind==='add'?`<button class="ib red" data-act="rowdel" data-v="${i}" aria-label="Delete ${esc(r.n||'this website')}" style="${one?'visibility:hidden;':''}${i?'':'margin-top:28px'}">${ic('i-trash')}</button>`:''}</div>`).join('');
  M.rows.forEach((r,i) => { grow($('u'+i), r); msgs(i); });
  foot();
}
function foot(){
  if(M.kind === 'add'){
    const full = M.rows.length >= M.cap;
    $('addr').innerHTML = `<button class="addr" style="margin-top:8px" data-act="rowadd" ${full?`aria-disabled="true" data-tip="${M.room<MAX_ROWS?'You’ve reached the limit of 50 websites.':'You’ve reached the limit of 10 websites at a time.'}"`:''}>${ic('i-plus')}Add another website</button>`;
    $('sub').disabled = M.rows.every(r => !r.n.trim() && !r.u.trim());
  }
  renderStrip();
}
/* 1 line by default, grows to 3, then scrolls and shows the resize handle. */
function grow(t, r){
  t.classList.remove('tall'); t.style.height = '41px';
  const need = t.scrollHeight + 2;
  if(need > 84){ t.classList.add('tall'); t.style.height = Math.max(83, r.h||0) + 'px'; }
  else { t.style.height = Math.max(41, need) + 'px'; r.h = 0; }
}
function msgs(i){
  const r = M.rows[i], box = document.querySelector(`.row[data-i="${i}"]`); if(!box) return;
  const long = r.n.length > MAX_NAME;
  box.querySelector('[data-m=n]').innerHTML = r.en ? `<div class="e" role="alert">${r.en}</div>` : r.n.length >= NAME_COUNT_FROM ? `<div class="cnt ${long?'bad':''}">${r.n.length}/${MAX_NAME}</div>` : '';
  box.querySelector('[data-m=u]').innerHTML = r.eu ? `<div class="e" role="alert">${r.eu}</div>` : '';
  box.querySelector('[data-f=n]').classList.toggle('bad', !!r.en || long);
  box.querySelector('[data-f=u]').classList.toggle('bad', !!r.eu);
  box.querySelector('[data-f=n]').setAttribute('aria-invalid', !!r.en || long);
  box.querySelector('[data-f=u]').setAttribute('aria-invalid', !!r.eu);
}
function urlError(i){
  const r = M.rows[i], u = r.u.trim(); if(!u) return '';
  /* Only 1 address per field: a comma, semicolon, space or new line between two addresses gets its own message. */
  if(u.split(/[\s,;]+/).filter(Boolean).length > 1) return M.kind==='edit' ? 'Enter 1 address only.' : 'Enter 1 address only. Use Add another website for more.';
  if(!validUrl(u)) return M.kind==='edit' ? 'Enter a valid address, like crm.example.com.' : 'Enter a valid address.';
  const k = norm(u);
  if(M.rows.some((o,j) => j < i && norm(o.u) === k) || draft.sites.some(s => s.id !== M.id && norm(s.u) === k)) return 'This address is already in the list.';
  return '';
}
function focusField(i,f){ const el = $(f+i); if(el){ el.focus(); if(el.value) el.setSelectionRange(el.value.length, el.value.length); } }
function submit(){
  let first = null;
  M.rows.forEach((r,i) => {
    const empty = !r.n.trim() && !r.u.trim();
    if(M.kind==='add' && empty){ r.en = r.eu = ''; msgs(i); return; }
    r.en = r.n.trim() ? '' : 'Enter a website name.';
    r.eu = r.u.trim() ? urlError(i) : 'Enter an address.';
    msgs(i);
    if(!first){ if(r.en || r.n.length > MAX_NAME) first = [i,'n']; else if(r.eu) first = [i,'u']; }
  });
  if(first) return focusField(...first);
  if(M.kind === 'add'){ M.rows.filter(r => r.n.trim()).forEach(r => draft.sites.push(newSite(r.n.trim(), r.u.trim()))); S.page = 1; }
  else { const s = draft.sites.find(x => x.id === M.id); s.n = M.rows[0].n.trim(); s.u = M.rows[0].u.trim(); }
  closeModal(); render();
}

/* Asks before losing changes that aren't saved yet. */
function guard(next){
  if(S.tab === IB && dirty()) confirmBox('Leave without saving?', 'Your changes to approved websites and security controls aren’t saved yet. If you leave now, they’ll be lost.', 'Leave', () => { draft = clone(store.saved); next(); }, {no:'Keep editing', red:true});
  else next();
}
function goTab(t){ S.tab = t; S.edit = {}; S.open = null; S.page = 1; render(); showTab(); }
function setOn(v){ store.on = v; if(v) store.everOn = true; writeStore(store); if(!v) draft = clone(store.saved); render(); }

/* Option 2: switching it doesn't touch unsaved changes below, and says it's done. */
function setOn2(v){ store.on = v; if(v) store.everOn = true; writeStore(store); render(); toast(v ? 'Island Browser is on for this project.' : 'Island Browser is off for this project.'); }
function toggle2(){
  const go = 'This starts right away. Agents using another browser will be blocked from this project until they switch to Island Browser. ';
  if(isOn()) return confirmBox('Turn off Island Browser?', 'Agents can work on this project in any browser again. Your approved websites and security controls are kept in case you turn it back on.', 'Turn off', () => setOn2(false), {red:true});
  if(store.saved.sites.length && store.everOn) return confirmBox('Turn Island Browser back on?', go+'Your saved settings will apply again.', 'Turn on', () => setOn2(true));
  if(store.saved.sites.length) return confirmBox('Turn on Island Browser?', go+'Your approved websites and security controls will apply.', 'Turn on', () => setOn2(true));
  confirmBox('Turn on Island Browser?', go+'They can’t open any websites there until you add at least 1.', 'Turn on', () => setOn2(true));
}
const ACT = {
  open(k,el){ k = el.dataset.k; S.open = S.open===k ? null : k; render(); const m = document.querySelector('.menu button[aria-selected=true], .menu button'); if(m && S.kb) m.focus(); else document.querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true}); },
  tab(v,el){ S.open = null; if(v===S.tab){ render(); showTab(); return; } render(); const link = el && el.matches('.lnk'); guard(() => { goTab(v); if(link) document.querySelector('.card').scrollIntoView({block:'start'}); }); },
  proj(v){ S.open = null; render(); /* Only ABC Project is set up. */ },
  toggle(v){
    if(v !== 'ib'){ S[v] = !S[v]; return render(); }
    if(OPT2) return toggle2();
    if(isOn()) return confirmBox('Turn off Island Browser?', 'Agents can work on this project in any browser again. Your approved websites and security controls are kept in case you turn it back on.', 'Turn off', () => setOn(false), {red:true});
    if(store.saved.sites.length) return confirmBox('Turn Island Browser back on?', 'This starts right away. Agents using another browser will be blocked from this project until they switch to Island Browser. Your saved settings will apply again.', 'Turn on', () => setOn(true));
    confirmBox('Turn on Island Browser?', 'This starts right away. Agents using another browser will be blocked from this project until they switch to Island Browser. They can’t open any websites there until you add at least 1.', 'Turn on', () => setOn(true));
  },
  billedit(v){ S.edit[v] = bill[v]; render(); const el = $('bill-'+v); el.focus(); el.setSelectionRange(el.value.length, el.value.length); },
  billsave(v){ if(S.fail==='err') return toast('Failed to save changes.', true); bill[v] = S.edit[v].trim(); delete S.edit[v]; render(); document.querySelector(`[data-act=billedit][data-v=${v}]`).focus(); toast('Successfully saved changes.'); },
  add(){ openModal({kind:'add', rows:[blankRow()]}); },
  edit(v){ const s = draft.sites.find(x => x.id===v); openModal({kind:'edit', id:v, rows:[{...blankRow(), n:s.n, u:s.u}]}); },
  del(v){
    const s = draft.sites.find(x => x.id===v); if(draft.sites.length < 2) return;
    const used = CONTROLS.filter(c => draft.ctl[c[0]].ex.includes(v)).map(c => c[3]);
    const list = used.length > 1 ? used.slice(0,-1).join(', ')+' and '+used[used.length-1] : used[0];
    const go = () => { draft.sites = draft.sites.filter(x => x.id!==v); CONTROLS.forEach(c => { const o = draft.ctl[c[0]]; o.ex = o.ex.filter(i => i!==v); }); hideTip(); render(); };
    /* Nothing is saved yet, so a website that isn't an exception goes right away. */
    if(!used.length) return go();
    confirmBox(`Remove ${s.n}?`, `Agents won’t be able to open ${s.u} anymore. It will also be removed from the ${list} exceptions. This takes effect after you save.`, 'Remove', go, {red:true});
  },
  sort(){ S.sort = S.sort==='az'?'za':'az'; render(); document.querySelector('.srt').focus(); },
  page(v){ S.page = +v; render(); }, per(v){ S.per = +v; S.page = 1; S.open = null; render(); },
  mode(v){ const [k,m] = v.split(':'); draft.ctl[k] = {m, ex: m==='allow' && draft.ctl[k].m==='allow' ? draft.ctl[k].ex : []}; S.open = null; render(); document.querySelector(`[data-k="m-${k}"]`).focus(); },
  ex(v){ const [k,id] = v.split(':'), o = draft.ctl[k]; o.ex = o.ex.includes(id) ? o.ex.filter(i=>i!==id) : sortIds(o.ex.concat(id)); const t = document.querySelector('.menu.multi').scrollTop; render(); document.querySelector('.menu.multi').scrollTop = t; document.querySelector(`[data-act=ex][data-v="${v}"]`).focus({preventScroll:true}); },
  untag(v){ const [k,id] = v.split(':'), o = draft.ctl[k]; o.ex = o.ex.filter(i=>i!==id); render(); },
  cancel(){ draft = clone(store.saved); S.page = 1; render(); },
  save(){
    const bad = missing();
    if(bad.length){
      S.open = null; S.err = Object.fromEntries(bad.map(k => [k,true])); render();
      const el = document.querySelector(`[data-k="ex-${bad[0]}"]`);
      el.focus({preventScroll:true}); return el.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
    }
    if(S.fail==='err') return toast('Failed to save changes.', true); store.saved = clone(draft); writeStore(store); render(); toast('Successfully saved changes.'); },
  close(){ closeModal(); }, confirm(){ const f = M.act; closeModal(); f(); }, submit,
  rowadd(v,el){ if(el.getAttribute('aria-disabled')) return; M.rows.push(blankRow()); drawRows(); focusField(M.rows.length-1,'n'); $('addr').scrollIntoView({block:'nearest'}); },
  rowdel(v){ if(M.rows.length < 2) return; hideTip(); M.rows.splice(+v,1); M.rows.forEach((r,i)=>{ if(r.eu==='This address is already in the list.') r.eu = urlError(i); }); drawRows(); focusField(Math.min(+v,M.rows.length-1),'n'); },
  npp(){ /* Not part of this prototype. */ }, untoast(){ hideToast(); },
  fill(){ M.rows = M.kind==='add' ? EXAMPLE.slice(0,M.cap).map(a => ({...blankRow(), n:a[0], u:a[1]})) : M.rows; drawRows(); },
  reset(){ closeModal(); store = freshStore(); writeStore(store); draft = clone(store.saved); S = {...S, tab:'Details', sort:'az', page:1, per:10, open:null, fail:'ok', cloud:true, tp:false, edit:{}, err:{}}; bill = clone(BILL); render(); document.querySelector('.tabin').scrollLeft = 0; window.scrollTo(0,0); ACT.untoast(); }
};
const sortIds = ids => ids.slice().sort();

document.addEventListener('click', e => {
  const seg = e.target.closest('[data-seg]');
  if(seg){ return setDemo(seg.dataset.seg, seg.dataset.v); }
  const a = e.target.closest('[data-act]');
  if(a && a.dataset.act in ACT){ S.kb = e.detail === 0; return ACT[a.dataset.act](a.dataset.v, a); }
  const nav = e.target.closest('.side a'); if(nav){ e.preventDefault(); return; }
  if(S.open && !e.target.closest(`[data-dd="${S.open}"]`)){ S.open = null; render(); }
});
document.addEventListener('keydown', e => {
  if(M){ if(e.key==='Escape') return closeModal(); trapTab(e, document.querySelector('.md')); }
  if(e.key==='Escape' && e.target.dataset.bill && !M){ const k = e.target.dataset.bill; delete S.edit[k]; render(); document.querySelector(`[data-act=billedit][data-v=${k}]`).focus(); return; }
  if(e.key==='Enter' && e.target.id==='bill-name' && e.target.value.trim()) return ACT.billsave('name');
  if(e.key==='Escape' && S.open){ const k = S.open; S.open = null; render(); document.querySelector(`[data-k="${k}"]`)?.focus(); return; }
  if((e.key==='Enter'||e.key===' ') && e.target.matches('.msel')){ e.preventDefault(); S.kb = true; return ACT.open(null, e.target); }
  if(S.open && (e.key==='ArrowDown'||e.key==='ArrowUp')){ e.preventDefault(); const l = [...document.querySelectorAll('.menu button')], i = l.indexOf(document.activeElement); l[(i + (e.key==='ArrowDown'?1:-1) + l.length) % l.length]?.focus(); }
  if(M && M.rows && e.key==='Enter' && e.target.matches('.inp')) e.preventDefault();
});
/* typing in the pop-up */
document.addEventListener('input', e => {
  const bk = e.target.dataset && e.target.dataset.bill;
  if(bk){ S.edit[bk] = e.target.value; document.querySelector(`[data-act=billsave][data-v=${bk}]`).disabled = !e.target.value.trim(); return; }
  const f = e.target.dataset && e.target.dataset.f; if(!f || !M) return;
  const i = +e.target.closest('.row').dataset.i, r = M.rows[i];
  if(f==='u' && /[\r\n]/.test(e.target.value)) e.target.value = e.target.value.replace(/[\r\n]+/g,'');
  r[f] = e.target.value;
  if(f==='n') r.en = ''; else { if(r.eu && (r.u.trim() && !urlError(i))) r.eu = ''; else if(r.eu==='Enter an address.') r.eu = ''; grow(e.target, r); }
  msgs(i); foot();
});
document.addEventListener('focusout', e => {
  const f = e.target.dataset && e.target.dataset.f; if(f!=='u' || !M || !M.rows) return;
  const row = e.target.closest('.row'); if(!row || !document.contains(row)) return;
  const i = +row.dataset.i; if(!M.rows[i]) return;
  /* An empty field stays quiet until the button is clicked. */
  if(M.rows[i].u.trim()){ M.rows[i].eu = urlError(i); msgs(i); }
});
document.addEventListener('mouseup', e => { if(M && M.rows && e.target.matches('textarea.tall')) M.rows[+e.target.closest('.row').dataset.i].h = e.target.offsetHeight; });

/* ---------- tooltip ---------- */
function showTip(el){
  let t = el.dataset.tip, url = false;
  if(el.hasAttribute('data-cut')){ if(el.scrollWidth <= el.clientWidth) return; t = el.textContent; url = true; }
  if(!t) return;
  $('tip').innerHTML = `<div class="tip ${url?'url':''}" role="tooltip">${esc(t)}<i></i></div>`;
  const b = $('tip').firstChild, a = b.lastChild, r = el.getBoundingClientRect(), side = el.matches('.addr');
  let x = url ? r.left : r.left + r.width/2 - b.offsetWidth/2, y = r.bottom + 10, at = 'top';
  if(side){ x = r.right + 10; y = r.top + r.height/2 - b.offsetHeight/2; at = 'left'; }
  else if(url){ x = r.left - 8; y = r.top - b.offsetHeight - 8; at = 'bottom'; }
  else if(y + b.offsetHeight > innerHeight - 70){ y = r.top - b.offsetHeight - 10; at = 'bottom'; }
  x = Math.max(12, Math.min(x, innerWidth - b.offsetWidth - 12));
  b.style.left = x + 'px'; b.style.top = y + 'px'; b.dataset.at = at;
  /* The arrow points at the middle of the button, or at the start of a cut-off address. */
  if(!side) a.style.left = (url ? 24 : Math.max(14, Math.min(r.left + r.width/2 - x, b.offsetWidth - 14))) + 'px';
}
function hideTip(){ $('tip').innerHTML = ''; }
['mouseover','focusin'].forEach(ev => document.addEventListener(ev, e => { const t = e.target.closest?.('[data-tip],[data-cut]'); t ? showTip(t) : hideTip(); }));
['scroll','click'].forEach(ev => document.addEventListener(ev, hideTip, true));

/* ---------- toast ---------- */
/* Slides in from the top right, and back out after 5 seconds or when closed. */
let tt, tgone;
function toast(m, bad){ clearTimeout(tt); clearTimeout(tgone); $('toast').innerHTML = `<div class="toast ${bad?'bad':''}"><span class="ci">${ic(bad?'i-alertc':'i-checkc')}</span><span class="t">${esc(m)}</span><button class="mx" data-act="untoast" aria-label="Close message">${ic('i-xc')}</button></div>`; tt = setTimeout(hideToast, 5000); }
function hideToast(){ const t = $('toast').firstChild; clearTimeout(tt); if(!t || t.classList.contains('out')) return; t.classList.add('out'); tgone = setTimeout(() => { if(t.parentNode) t.remove(); }, 260); }

/* ---------- prototype pill ---------- */
function setDemo(k, v){
  if(k==='fail'){ S.fail = v; return renderStrip(); }
  const n = +v; if(M) closeModal();
  /* A number adds the websites without saving them, as if the admin had just added them. None goes back to the empty page. */
  if(!n) store.saved = blankSettings();
  if(n && store.on !== true && !OPT2) store.on = true; /* websites only show when Island Browser is on */
  writeStore(store); draft = blankSettings(); draft.sites = SAMPLE.slice(0,n).map(a => newSite(a[0],a[1])); S.page = 1; S.open = null; S.err = {}; render();
  if(n && S.tab !== IB) goTab(IB);
}
function renderStrip(){
  const modal = !!M, n = draft.sites.length;
  drawProto(`<div class="grp"><span class="sl">Admin design</span><span class="segwrap"><a class="sb ${OPT2?'':'on'}" href="admin.html" data-bar>Option 1</a><a class="sb ${OPT2?'on':''}" href="admin.html?option=2" data-bar>Option 2</a></span></div>` + seg('n','Websites',[[0,'None'],[3,'3'],[12,'12'],[47,'47'],[50,'50']],n) + seg('fail','On save',[['ok','Success'],['err','Fails']],S.fail)
    + `<div class="grp"><span class="sl">Add websites pop-up</span><div class="segwrap"><button class="pb" data-act="fill" ${M&&M.kind==='add'?'':'disabled title="Open the Add websites pop-up first"'}>Fill in examples</button></div></div>`,
    `<button class="pb" data-act="reset">Reset</button><a class="pb" href="index.html" data-bar>Start page</a><a class="pb" href="agent.html" data-bar>Agent flow →</a>`);
}
let viaBar = false;
document.addEventListener('click', e => { if(e.target.closest('[data-bar]')) viaBar = true; }, true);
addEventListener('beforeunload', e => { if(dirty() && !viaBar){ e.preventDefault(); e.returnValue = ''; } });
addEventListener('pageshow', () => { viaBar = false; });
addEventListener('resize', () => { shadows(); });
addEventListener('storage', e => { if(e.key!==KEY) return; const keep = dirty(); store = loadStore(); if(!keep) draft = clone(store.saved); render(); });
render();
