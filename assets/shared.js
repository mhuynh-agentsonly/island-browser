/* Saved in the browser and shared by both flows, so turning the toggle on in Admin
   blocks the project on the Agent side (also live, when both are open in two tabs). */
const KEY = 'island-browser-prototype-v1';
const CONTROLS = [
  ['copy',   'Copy and paste',   'Copy text or images in or out of a website.', 'copy and paste'],
  ['shot',   'Screenshots',      'Take a screenshot of a website.',             'screenshots'],
  ['rec',    'Screen recording', 'Record the screen while a website is open.',  'screen recording'],
  ['dl',     'File downloads',   'Save files from a website to the device.',    'file downloads'],
  ['store',  'Local storage',    'Let a website keep data on the device.',      'local storage']
];
function blankSettings(){
  const ctl = {}; CONTROLS.forEach(c => ctl[c[0]] = {m:'block', ex:[]});
  return {sites:[], ctl};
}
/* on: null = nobody has touched the toggle yet. Admin shows it Off; the Agent flow still shows Island Browser. */
function freshStore(){
  return {on:null, saved:blankSettings(), agent:{view:'home', stage:'new', env:'other', sess:'ok', req:'basic', dl:false}};
}
function loadStore(){
  try{ const s = JSON.parse(localStorage.getItem(KEY)); if(s && s.saved && s.agent) return s; }catch(e){}
  return freshStore();
}
function writeStore(s){ try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} }
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
function seg(key, label, items, val){
  return `<span class="grp"><span class="sl">${label}</span><span class="segwrap">${items.map(o =>
    `<button class="sb ${String(val)===String(o[0])?'on':''}" data-seg="${key}" data-v="${o[0]}" aria-pressed="${String(val)===String(o[0])}" ${o[2]?'disabled':''}>${o[1]}</button>`).join('')}</span></span>`;
}
/* Keeps Tab inside an open pop-up. */
function trapTab(e, box){
  if(e.key !== 'Tab' || !box || document.activeElement.closest('#strip')) return;
  const f = [...box.querySelectorAll('button:not(:disabled),input,textarea,a[href]')].filter(x => x.offsetParent && x.style.visibility!=='hidden');
  if(!f.length) return;
  const a = f[0], z = f[f.length-1];
  if(!box.contains(document.activeElement)){ e.preventDefault(); a.focus(); }
  else if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
  else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
}
/* Prototype settings live in a pill at the bottom right. The menu stays open while you try options. */
let protoOpen = false;
function drawProto(groups, links){
  const el = $('strip'), f = document.activeElement, d = el.contains(f) ? f.dataset : null, top = el.querySelector('.pmenu')?.scrollTop || 0;
  el.innerHTML = `<div class="proto ${protoOpen?'open':''}"><div class="pmenu" id="pmenu" role="group" aria-label="Prototype settings">${groups}<div class="pend">${links}</div></div><button class="ppill" data-pill aria-expanded="${protoOpen}" aria-controls="pmenu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>Prototype</button></div>`;
  el.querySelector('.pmenu').scrollTop = top;
  if(d) (d.seg ? el.querySelector(`[data-seg="${d.seg}"][data-v="${d.v}"]`) : d.act ? el.querySelector(`[data-act="${d.act}"]`) : el.querySelector('.ppill'))?.focus({preventScroll:true});
}
function openProto(v){ protoOpen = v; const p = document.querySelector('.proto'); p.classList.toggle('open', v); p.querySelector('.ppill').setAttribute('aria-expanded', v); }
document.addEventListener('click', e => {
  if(e.target.closest('[data-pill]')) openProto(!protoOpen);
  else if(protoOpen && (!e.target.closest('.proto') || e.target.closest('[data-act=fill]'))) openProto(false);
}, true);
document.addEventListener('keydown', e => { if(e.key==='Escape' && protoOpen){ e.stopImmediatePropagation(); openProto(false); document.querySelector('.ppill').focus(); } }, true);
