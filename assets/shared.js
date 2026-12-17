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
  if(e.key !== 'Tab' || !box) return;
  const f = [...box.querySelectorAll('button:not(:disabled),input,textarea,a[href]')].filter(x => x.offsetParent && x.style.visibility!=='hidden');
  if(!f.length) return;
  const a = f[0], z = f[f.length-1];
  if(!box.contains(document.activeElement)){ e.preventDefault(); a.focus(); }
  else if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
  else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
}
/* Pop-ups and notes stay clear of the bar, even when it wraps onto more rows. */
function fitStrip(){ const b = document.querySelector('.strip'); if(b) document.documentElement.style.setProperty('--bar', (b.offsetHeight + 28) + 'px'); }
