/* Creanas TV — لوحة تحكم المطعم */
{
const CFG = window.MTV_CONFIG, M = window.MTV, U = window.UI, t = U.t, I = U.I;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = M.esc, money = M.money;
const SAMPLE_HTML = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">\n<style>\n@import url('https://fonts.googleapis.com/css2?family=Readex+Pro:wght@500;700&display=swap');\n*{box-sizing:border-box;margin:0}\nhtml,body{width:100%;height:100%;overflow:hidden}\nbody{font-family:'Readex Pro',Tahoma,sans-serif;background:#1c120d;color:#fbefe0;display:grid;grid-template-columns:1fr 1fr;}\n.hero{background:radial-gradient(circle at 30% 30%,#f2a900,#c8341f 70%);display:flex;flex-direction:column;justify-content:center;padding:6vw;gap:2vw}\n.hero small{font-size:2.2vw;opacity:.85}\n.hero h1{font-size:7vw;line-height:1}\n.hero .price{font-size:9vw;font-weight:700}\n.hero .price span{font-size:3vw}\n.list{padding:5vw 5vw;display:flex;flex-direction:column;justify-content:center;gap:1.6vw}\n.list h2{font-size:3.4vw;color:#f2a900;margin-bottom:1vw}\n.row{display:flex;align-items:baseline;gap:1vw;font-size:2.3vw;opacity:0;animation:in .6s ease-out forwards}\n.row i{flex:1;border-bottom:.25vw dotted #8a6a55}\n.row b{color:#f2a900}\n.row:nth-child(2){animation-delay:.2s}.row:nth-child(3){animation-delay:.4s}.row:nth-child(4){animation-delay:.6s}.row:nth-child(5){animation-delay:.8s}.row:nth-child(6){animation-delay:1s}\n@keyframes in{from{opacity:0;transform:translateX(-3vw)}to{opacity:1}}\n@media (orientation:portrait){body{grid-template-columns:1fr;grid-template-rows:1fr 1.2fr}.hero h1{font-size:12vw}.hero .price{font-size:15vw}.row{font-size:4.4vw}.list h2{font-size:6vw}}\n<\/style><\/head><body>\n<section class=\"hero\"><small>طبق اليوم<\/small><h1>طاجين الكفتة بالبيض<\/h1><div class=\"price\">45 <span>درهم<\/span><\/div><\/section>\n<section class=\"list\"><h2>المشروبات الساخنة<\/h2>\n<div class=\"row\">أتاي بالنعناع<i><\/i><b>10<\/b><\/div>\n<div class=\"row\">قهوة نص نص<i><\/i><b>12<\/b><\/div>\n<div class=\"row\">قهوة سوداء<i><\/i><b>10<\/b><\/div>\n<div class=\"row\">شوكولاتة ساخنة<i><\/i><b>15<\/b><\/div>\n<div class=\"row\">حليب بالعسل<i><\/i><b>12<\/b><\/div>\n<\/section><\/body><\/html>\n";
const BASE = location.href.replace(/[#?].*$/, '').replace(/index\.html$/, '');
const TV_URL = BASE + 'tv.html';
if (/YOUR-PROJECT|YOUR-ANON-KEY/.test(CFG.SUPABASE_URL + CFG.SUPABASE_ANON_KEY)) { $('#boot').textContent = 'config.js'; throw new Error('config.js'); }
const VMAX = (Number(CFG.MAX_VIDEO_MB) || 50) * 1e6;
const sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);

let user = null, R = null, SET = {}, FE = U.feats(), IS_ADMIN = false;
const st = { cats: [], items: [], offers: [], screens: [], pages: [] };
let bgW = null, bgDraft = null, scanStream = null, scanLoop = 0;
let editItem = null, editOff = null, editPage = null, scrOpen = null, cfgDirty = false, pvId = null, pvPage = null, tkDraft = null, recovering = false, view = 'home', aCur = 'login';

/* ---------- نصوص تتغير مع اللغة ---------- */
const KIND = k => t('k_' + k);
const kinds = () => ['split', 'menu', 'offers', 'ready', 'html'].filter(k => !((k === 'offers' || k === 'split') && !FE.offers) && !(k === 'ready' && !FE.ready) && !(k === 'html' && !FE.html));
const ORIENTS = ['landscape', 'portrait', 'rot90', 'rot270'];
const DAY = i => t('day' + i);
const fd = v => !v ? '' : U.lang === 'fr' ? new Date(v + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : M.fd(v);
const cur = () => R.currency || t('curDef');
const online = s => s.last_seen && Date.now() - new Date(s.last_seen) < 3 * 60e3;
const LIMIT = () => (R && R.max_screens != null) ? R.max_screens : (SET.default_max_screens != null ? SET.default_max_screens : null);
const opts = (list, v, lab) => list.map(k => `<option value="${esc(k)}"${v === k ? ' selected' : ''}>${esc(lab(k))}</option>`).join('');
const pageOpts = v => `<option value="">${esc(t('pickPage'))}</option>` + st.pages.map(p => `<option value="${esc(p.id)}"${v === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
const size = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.ceil(b / 1024) + ' KB';

/* ---------- أدوات ---------- */
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 4000); }
function errMsg(e) {
  const m = (e && (e.message || e.error_description)) || '';
  if (/signup_closed/.test(m)) return t('eSignup');
  if (/no_restaurant/.test(m)) return t('eNoRest');
  if (/screen_limit/.test(m)) return t('eLimit', LIMIT());
  if (/invalid_code/.test(m)) return t('eCode');
  if (/too_many/.test(m)) return t('eTooMany');
  if (/captcha/i.test(m)) return t('eCaptcha');
  if (/weak|Password should|password.*(characters|contain)/i.test(m)) return t('ePassRule');
  if (/rate limit|too many requests/i.test(m)) return t('eRate');
  if (/Invalid login credentials/i.test(m)) return t('eLogin');
  if (/Email not confirmed/i.test(m)) return t('eConfirm');
  if (/already registered/i.test(m)) return t('eExists');
  if (/Failed to fetch|NetworkError/i.test(m)) return t('eNet');
  console.error(e); return t('eGeneric') + (m ? ': ' + m : '');
}
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
async function run(fn, ok) { try { await fn(); if (ok) toast(ok); return true; } catch (e) { toast(errMsg(e)); return false; } }
function show(id) { ['boot', 'auth', 'setup', 'wait', 'panel'].forEach(x => $('#' + x).hidden = x !== id); }
function armed(b) {
  if (b.dataset.armed) return true;
  b.dataset.armed = '1'; const h = b.innerHTML; b.textContent = t('confirmAgain'); b.classList.add('warn');
  setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.innerHTML = h; b.classList.remove('warn'); } }, 3500); return false;
}
const busy = s => { const e = $(s), a = document.activeElement; return e && a && e.contains(a) && a.matches('input,select,textarea'); };
document.addEventListener('click', e => { const b = e.target.closest('[data-eye]'); if (!b) return; const i = document.getElementById(b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = t(i.type === 'password' ? 'show' : 'hide'); });

/* ---------- اللغة ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; U.setLang(b.dataset.lang); relang(); });
function relang() {
  document.title = 'Creanas TV';
  if (!$('#auth').hidden) aView(aCur);
  if (R && !$('#wait').hidden) enter();
  buildStatic();
  if (R && !$('#panel').hidden) { rPanel(); go(view, true); }
}

/* ---------- قواعد كلمة المرور وحماية الروبوتات ---------- */
const strong = p => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
const CAP = { key: CFG.TURNSTILE_SITE_KEY || '', tokens: {}, ids: {} };
function capInit() {
  if (!CAP.key) return;
  const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
  s.onload = () => ['login', 'signup', 'forgot'].forEach(f => {
    const box = document.createElement('div'); box.className = 'cap'; const form = $('#f' + f[0].toUpperCase() + f.slice(1)); form.insertBefore(box, form.querySelector('button[type=submit]'));
    CAP.ids[f] = turnstile.render(box, { sitekey: CAP.key, language: U.lang, callback: tk => CAP.tokens[f] = tk, 'expired-callback': () => CAP.tokens[f] = null });
  });
  document.head.append(s);
}
function capTok(f) { if (!CAP.key) return {}; const tk = CAP.tokens[f]; if (!tk) throw new Error('captcha'); return { captchaToken: tk }; }
function capReset(f) { if (CAP.key && window.turnstile && CAP.ids[f] != null) { CAP.tokens[f] = null; try { turnstile.reset(CAP.ids[f]); } catch (e) {} } }

/* ---------- الدخول ---------- */
let SIGNUP_OPEN = true;
function aView(v) {
  if (v === 'signup' && !SIGNUP_OPEN) v = 'login';
  aCur = v;
  $('#aTitle').textContent = t('a_' + v); $('#aLead').textContent = t('a_' + v + '_l');
  ['login', 'signup', 'forgot', 'reset'].forEach(x => $('#f' + x[0].toUpperCase() + x.slice(1)).hidden = x !== v);
  $('#aLinks').innerHTML = v === 'login' ? (SIGNUP_OPEN ? `<button type="button" data-view="signup">${esc(t('newAccount'))}</button>` : `<span class="note">${esc(t('signupClosed'))}</span>`) + `<button type="button" data-view="forgot">${esc(t('forgot'))}</button>` : v === 'reset' ? '' : `<button type="button" data-view="login">${esc(t('haveAccount'))}</button>`;
  aMsg('');
}
function aMsg(x, ok) { const m = $('#aMsg'); m.textContent = x; m.className = 'msg' + (x ? ' on ' + (ok ? 'ok' : 'err') : ''); }
$('#aLinks').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) aView(b.dataset.view); });
async function busyBtn(form, fn) { const b = form.querySelector('button[type=submit]'); b.disabled = true; try { await fn(); } finally { b.disabled = false; } }
$('#fLogin').addEventListener('submit', e => { e.preventDefault(); busyBtn(e.target, async () => {
  try { await q(sb.auth.signInWithPassword({ email: $('#lgEmail').value.trim(), password: $('#lgPass').value, options: capTok('login') })); } catch (err) { aMsg(errMsg(err)); capReset('login'); }
}); });
$('#fSignup').addEventListener('submit', e => { e.preventDefault(); busyBtn(e.target, async () => {
  try {
    if (!strong($('#suPass').value)) return aMsg(t('ePassRule'));
    const d = await q(sb.auth.signUp({ email: $('#suEmail').value.trim(), password: $('#suPass').value, options: { data: { restaurant_name: $('#suName').value.trim() }, emailRedirectTo: BASE + 'index.html', ...capTok('signup') } }));
    if (!d.session) { aView('login'); aMsg(t('checkMail'), true); }
  } catch (err) { aMsg(errMsg(err)); capReset('signup'); }
}); });
$('#fForgot').addEventListener('submit', e => { e.preventDefault(); busyBtn(e.target, async () => {
  try { await q(sb.auth.resetPasswordForEmail($('#fgEmail').value.trim(), { redirectTo: BASE + 'index.html', ...capTok('forgot') })); aMsg(t('resetSent'), true); } catch (err) { aMsg(errMsg(err)); }
  capReset('forgot');
}); });
$('#fReset').addEventListener('submit', e => { e.preventDefault(); busyBtn(e.target, async () => {
  try { if (!strong($('#rsPass').value)) return aMsg(t('ePassRule')); await q(sb.auth.updateUser({ password: $('#rsPass').value })); recovering = false; toast(t('passChanged')); start(); } catch (err) { aMsg(errMsg(err)); }
}); });

sb.auth.onAuthStateChange((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY') { recovering = true; show('auth'); aView('reset'); return; }
  if (recovering) return;
  const u = session ? session.user : null;
  if ((u && u.id) !== (user && user.id)) { user = u; setTimeout(start, 0); }
});

async function loadSet() { try { SET = (await q(sb.rpc('public_settings'))) || {}; } catch (e) { SET = SET || {}; } SIGNUP_OPEN = SET.signup_open !== false; }
async function start() {
  if (recovering) return;
  await loadSet();
  if (!user) { R = null; show('auth'); aView('login'); return; }
  show('boot');
  try {
    R = await q(sb.from('restaurants').select('*').eq('owner', user.id).maybeSingle());
    const wanted = (user.user_metadata && user.user_metadata.restaurant_name) || '';
    if (!R && wanted) { try { R = await q(sb.from('restaurants').insert({ owner: user.id, name: wanted }).select().single()); } catch (e) { R = await q(sb.from('restaurants').select('*').eq('owner', user.id).maybeSingle()); if (!R) throw e; } }
    if (!R) { $('#stName').value = wanted; show('setup'); return; }
    await enter();
  } catch (e) { show('auth'); aView('login'); aMsg(errMsg(e)); }
}
async function enter() {
  const expired = R.status === 'active' && R.expires_at && new Date(R.expires_at) <= new Date();
  if (R.status !== 'active' || expired) {
    const k = expired ? 'expired' : R.status === 'suspended' ? 'suspended' : 'pending';
    $('#wTitle').textContent = t('w_' + k); $('#wText').textContent = t('w_' + k + '_l', R.name);
    return show('wait');
  }
  await load(); show('panel'); $('#accEmail').textContent = t('connectedAs', user.email);
  sb.rpc('admin_member').then(({ data }) => { IS_ADMIN = !!data; $('#adminLink').hidden = !IS_ADMIN; });
  route();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-wait]'); if (!b) return; if (b.dataset.wait === 'out') sb.auth.signOut(); else start(); });
$('#fSetup').addEventListener('submit', e => { e.preventDefault(); busyBtn(e.target, async () => {
  try { R = await q(sb.from('restaurants').insert({ owner: user.id, name: $('#stName').value.trim() }).select().single()); await enter(); }
  catch (err) { const m = $('#stMsg'); m.textContent = errMsg(err); m.className = 'msg on err'; }
}); });

/* ---------- البيانات ---------- */
async function load() {
  const rid = R.id;
  const [r, c, i, o, s, pgs] = await Promise.all([
    q(sb.from('restaurants').select('*').eq('id', rid).single()),
    q(sb.from('categories').select('*').eq('restaurant_id', rid).order('ord').order('created_at')),
    q(sb.from('items').select('*').eq('restaurant_id', rid).order('ord').order('created_at')),
    q(sb.from('offers').select('*').eq('restaurant_id', rid).order('ord').order('created_at')),
    q(sb.from('screens').select('*').eq('restaurant_id', rid).order('ord').order('created_at')),
    q(sb.from('pages').select('*').eq('restaurant_id', rid).order('ord').order('created_at')),
    loadSet()
  ]);
  R = r; st.cats = c; st.items = i; st.offers = o; st.screens = s; st.pages = pgs;
  FE = U.feats(SET.features, R.features);
  rPanel();
}
const ins = (tb, o) => q(sb.from(tb).insert({ ...o, restaurant_id: R.id }));
const upd = (tb, id, p) => q(sb.from(tb).update(p).eq('id', id));
const del = (tb, id) => q(sb.from(tb).delete().eq('id', id));
const updR = p => q(sb.from('restaurants').update(p).eq('id', R.id));
async function act(fn, ok) { const done = await run(fn, ok); try { await load(); } catch (e) {} return done; }
async function move(tb, list, id, d) {
  const a = [...list]; const i = a.findIndex(x => x.id === id), j = i + d; if (i < 0 || j < 0 || j >= a.length) return;
  [a[i], a[j]] = [a[j], a[i]];
  for (let k = 0; k < a.length; k++) if (a[k].ord !== k) await upd(tb, a[k].id, { ord: k });
}
function shrink(file, max) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)); const c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); c.toBlob(b => b ? res(b) : rej(new Error('image')), file.type === 'image/png' ? 'image/png' : 'image/jpeg', .85); }; i.onerror = () => rej(new Error(t('eImage'))); i.src = URL.createObjectURL(file); }); }
/* رفع ملف: إلى Cloudflare R2 إن ضُبط MEDIA_URL في config.js (نقل مجاني بلا حد)، وإلا إلى Supabase Storage */
const MEDIA_URL = (CFG.MEDIA_URL || '').replace(/\/+$/, '');
async function putCloud(blob, ext) {
  const fd = new FormData();
  fd.append('file', blob, 'v.' + ext);
  fd.append('upload_preset', CFG.CLOUDINARY_PRESET);
  if (R && R.id) fd.append('tags', 'r_' + R.id);
  const r = await fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(CFG.CLOUDINARY_CLOUD) + '/video/upload', { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.secure_url) throw new Error((j.error && j.error.message) || ('upload ' + r.status));
  return j.secure_url;
}
async function putMedia(blob, folder, ext, type) {
  if (CFG.CLOUDINARY_CLOUD && CFG.CLOUDINARY_PRESET && (folder === 'videos' || folder === 'bg')) return putCloud(blob, ext);
  if (MEDIA_URL) {
    const { data } = await sb.auth.getSession(); const tk = data.session && data.session.access_token;
    if (!tk) throw new Error('no_restaurant');
    const r = await fetch(MEDIA_URL + '/upload?folder=' + encodeURIComponent(folder) + '&ext=' + encodeURIComponent(ext), { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': type || blob.type || 'application/octet-stream' }, body: blob });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error === 'too_big' ? t('vidTooBig', j.max_mb) : (j.error || ('upload ' + r.status)));
    return j.url;
  }
  const path = R.id + '/' + folder + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
  await q(sb.storage.from('media').upload(path, blob, { contentType: type || blob.type, upsert: false, cacheControl: '31536000' }));
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}
async function upImg(file, max) {
  const blob = await shrink(file, max), ext = blob.type === 'image/png' ? 'png' : 'jpg';
  return putMedia(blob, 'img', ext, blob.type);
}

/* ---------- التنقل ---------- */
const VIEWS = ['home', 'menu', 'offers', 'pages', 'screens', 'background', 'ticker', 'live', 'settings'];
const allowed = v => !((v === 'offers' && !FE.offers) || (v === 'pages' && !FE.html) || (v === 'ticker' && !FE.ticker) || (v === 'background' && !FE.bg) || (v === 'live' && !FE.ready && !FE.alerts));
function go(v, quiet) {
  if (!VIEWS.includes(v) || !allowed(v)) v = 'home';
  view = v;
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $$('#nav a[data-v]').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#vTitle').textContent = t('v' + v[0].toUpperCase() + v.slice(1));
  placePv(v === 'ticker' ? '#pvSlotTick' : v === 'background' ? '#pvSlotBg' : '#pvSlotHome');
  if (v !== 'ticker' && tkDraft) { tkDraft = null; fillTick(); rPv(); }
  if (v !== 'background' && bgDraft) { bgDraft = null; fillBg(); rPv(); }
  closeNav(); if (!quiet) window.scrollTo(0, 0);
}
function route() {
  const m = location.hash.match(/^#link-(\d{6})$/);
  if (m && R) { history.replaceState(null, '', location.pathname + '#/screens'); go('screens'); $('#lCode').value = m[1]; $('#lName').focus(); toast(t('codeReady')); return; }
  const v = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'home';
  if (R) go(v);
}
addEventListener('hashchange', route);
const nav = (v) => { if (location.hash !== '#/' + v) location.hash = '#/' + v; else go(v); };
function openNav() { $('#side').classList.add('open'); $('#scrim').classList.add('open'); }
function closeNav() { $('#side').classList.remove('open'); $('#scrim').classList.remove('open'); }
$('#burger').onclick = openNav; $('#scrim').onclick = closeNav;

/* ---------- الأدراج ---------- */
let lastFocus = null;
function openD(id) { lastFocus = document.activeElement; const d = $('#' + id); d.hidden = false; setTimeout(() => { const f = d.querySelector('input:not([type=checkbox]):not([type=file]),select,textarea'); if (f) f.focus(); }, 30); }
function closeD(d) { d.hidden = true; if (d.id === 'dScr') scrOpen = null; if (lastFocus && lastFocus.isConnected) lastFocus.focus(); }
document.addEventListener('click', e => {
  const c = e.target.closest('[data-close]'); if (c) return closeD(c.closest('.drawer'));
  if (e.target.classList.contains('drawer')) return closeD(e.target);
  if (e.target.closest('[data-close-pv]') || e.target.id === 'pvModal') closePv();
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const d = $$('.drawer').find(x => !x.hidden); if (d) return closeD(d); if (!$('#pvModal').hidden) return closePv(); closeNav(); });

/* ---------- المعاينة ---------- */
const tvP = M.createTV($('#tvPrev'), { noRotate: true, noSound: true, onShape: v => $('#pvStage').classList.toggle('vert', v) }); M.fit($('#pvStage'), $('#tvPrev'));
let pvSlot = '#pvSlotHome';
function placePv(slot) { pvSlot = slot; if ($('#pvModal').hidden) { $(slot).append($('#pvWrap')); $('#pvWrap').hidden = false; } }
function openPv() { $('#pvSlotModal').append($('#pvWrap')); $('#pvModal').hidden = false; }
function closePv() { $('#pvModal').hidden = true; pvPage = null; rPv(); placePv(pvSlot); }
function rPv() {
  const sel = $('#pvSel');
  if (!st.screens.find(s => s.id === pvId)) pvId = st.screens[0] ? st.screens[0].id : null;
  if (document.activeElement !== sel) { sel.innerHTML = st.screens.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join(''); sel.value = pvId || ''; }
  sel.hidden = !st.screens.length;
  let s = st.screens.find(x => x.id === pvId) || (st.screens.length ? null : { id: 'demo', name: 'demo', layout: kinds()[0], category_ids: [], playlist: [] });
  if (pvPage) s = { id: 'pg', name: 'page', layout: 'html', page_id: pvPage, category_ids: [], playlist: [], orientation: (s && s.orientation) || 'landscape' };
  const rr = { ...R, features: FE, status: 'active' }; if (tkDraft) rr.ticker_cfg = tkDraft; if (bgDraft) rr.bg_cfg = bgDraft;
  tvP.set({ restaurant: rr, screen: s, categories: st.cats, items: st.items, offers: st.offers, pages: st.pages }, false);
}
$('#pvSel').addEventListener('change', e => { pvId = e.target.value; pvPage = null; rPv(); });

/* ---------- العرض ---------- */
function rSide() {
  for (const el of [$('#rAv'), $('#gLogoPv')]) { el.textContent = ''; if (M.imgOk(R.logo_url)) { const i = document.createElement('img'); i.src = R.logo_url; i.alt = ''; el.append(i); } else el.textContent = (R.name || 'C').trim().charAt(0); }
  $('#rName').textContent = R.name;
  const n = st.screens.length, on = st.screens.filter(online).length;
  $('#rSub').textContent = n ? t('nScreensOn', n, on) : t('noScreensYet');
  $('#navOn').hidden = !on; $('#navOn').textContent = on;
  $$('#nav a[data-f]').forEach(a => a.hidden = a.dataset.f === 'live' ? (!FE.ready && !FE.alerts) : !FE[a.dataset.f]);
  const an = (SET.announce || '').trim(); $('#announce').hidden = !an; $('#announce').innerHTML = an ? I('megaphone') + `<span>${esc(an)}</span>` : '';
}
function rHome() {
  $('#hello').textContent = t('hello', R.name);
  const lim = LIMIT(), n = st.screens.length, on = st.screens.filter(online).length;
  const liveOff = FE.offers ? st.offers.filter(M.offerLive).length : null;
  $('#stats').innerHTML = [[lim != null ? `${n}<small class="muted" style="font-size:16px"> / ${lim}</small>` : n, t('stScreens')], [on, t('stOnline')], [st.items.length, t('stItems')], ...(liveOff != null ? [[liveOff, t('stOffersLive')]] : [])]
    .map(([v, l]) => `<div class="stat"><b>${v}</b><span>${esc(l)}</span></div>`).join('');
  const qa = [['newitem', 'plus', 'qaItem'], FE.offers && ['newoff', 'tag', 'qaOffer'], ['gosc', 'link', 'qaLink'], FE.ready && ['golive', 'bell', 'qaReady'], FE.alerts && !FE.ready && ['golive', 'bell', 'qaAlert'], FE.ticker && ['gotick', 'ticker', 'qaTicker']].filter(Boolean);
  $('#qa').innerHTML = qa.map(([a, ic, k]) => `<button type="button" data-act="${a}">${I(ic)}<span>${esc(t(k))}</span></button>`).join('');
  $('#homeScr').innerHTML = st.screens.length ? st.screens.map(s => `<div><span class="dot ${online(s) ? 'on' : ''}"></span><b>${esc(s.name)}</b><span class="pill">${esc((s.playlist || []).length && FE.rotation ? t('rotating') : KIND(s.layout || 'split'))}</span></div>`).join('') : `<p class="empty" style="padding:10px"><b>${esc(t('noScreensYet'))}</b>${esc(t('linkFirst'))}</p><button class="btn" type="button" data-act="gosc">${I('link')}${esc(t('qaLink'))}</button>`;
}
function rCatsSel() { const s = $('#iCat'); if (document.activeElement === s) return; const v = s.value; s.innerHTML = st.cats.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join(''); if (v && st.cats.some(c => c.id === v)) s.value = v; }
function rMenu() {
  const el = $('#menuList');
  if (!st.cats.length) { el.innerHTML = `<div class="card empty"><b>${esc(t('menuEmpty'))}</b><p>${esc(t('menuEmptyL'))}</p><div class="acts" style="justify-content:center"><button class="btn pri" type="button" data-act="newcat">${I('plus')}${esc(t('newCat'))}</button>${FE.demo ? `<button class="btn" type="button" data-act="demo">${I('spark')}${esc(t('demo'))}</button>` : ''}</div></div>`; return; }
  const ib = (a, ic, id, lab, cls) => `<button type="button" class="btn sm ghost icon ${cls || ''}" data-act="${a}" data-id="${esc(id)}" aria-label="${esc(lab)}" title="${esc(lab)}">${I(ic)}</button>`;
  el.innerHTML = st.cats.map(c => {
    const its = st.items.filter(i => i.category_id === c.id), now = M.inTime(c.t_from, c.t_to);
    return `<section class="cat"><div class="cath"><div><h3>${esc(c.name)}</h3><span class="sub">${esc(c.t_from && c.t_to ? t('showsFromTo', c.t_from, c.t_to) : t('allDay'))} · ${esc(t(now ? 'shownNow' : 'hiddenNow'))}</span></div><span class="sp"></span>
      <button type="button" class="btn sm" data-act="newitem" data-cat="${esc(c.id)}">${I('plus')}${esc(t('item'))}</button>
      <button type="button" class="btn sm ghost icon" data-act="mv" data-t="categories" data-d="-1" data-id="${esc(c.id)}" aria-label="${esc(t('up'))}">${I('up')}</button><button type="button" class="btn sm ghost icon" data-act="mv" data-t="categories" data-d="1" data-id="${esc(c.id)}" aria-label="${esc(t('down'))}">${I('down')}</button>${ib('del', 'trash', c.id, t('delCat'), 'dangerb').replace('data-act="del"', 'data-act="del" data-t="categories"')}</div>
    ${its.map(i => `<div class="it ${i.available === false ? 'out' : ''}"><div class="nm"><b>${esc(i.name)}</b>${i.featured ? `<em>${esc(t('star'))}</em>` : ''}${i.description ? `<small>${esc(i.description)}</small>` : ''}</div>
      <label class="price"><input class="pin" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(money(i.price))}" data-id="${esc(i.id)}" aria-label="${esc(t('price'))}"><span>${esc(cur())}</span></label>
      <button type="button" class="av-tg ${i.available === false ? 'no' : ''}" data-act="av" data-id="${esc(i.id)}">${esc(t(i.available === false ? 'soldOut' : 'available'))}</button>
      <div class="acts mv">${ib('ied', 'edit', i.id, t('edit'))}<button type="button" class="btn sm ghost icon" data-act="mv" data-t="items" data-d="-1" data-id="${esc(i.id)}" aria-label="${esc(t('up'))}">${I('up')}</button><button type="button" class="btn sm ghost icon" data-act="mv" data-t="items" data-d="1" data-id="${esc(i.id)}" aria-label="${esc(t('down'))}">${I('down')}</button><button type="button" class="btn sm ghost icon dangerb" data-act="del" data-t="items" data-id="${esc(i.id)}" aria-label="${esc(t('delete'))}">${I('trash')}</button></div></div>`).join('') || `<div class="it"><span class="muted">${esc(t('noItems'))}</span></div>`}</section>`;
  }).join('');
}
function rOffers() {
  const el = $('#offList');
  if (!st.offers.length) { el.innerHTML = `<div class="card empty" style="grid-column:1/-1"><b>${esc(t('offEmpty'))}</b><p>${esc(t('offEmptyL'))}</p><button class="btn pri" type="button" data-act="newoff">${I('plus')}${esc(t('newOffer'))}</button></div>`; return; }
  el.innerHTML = st.offers.map(o => {
    const live = M.offerLive(o), oid = esc(o.id);
    const w = [(o.d_from || o.d_to) ? [o.d_from ? t('from') + ' ' + fd(o.d_from) : '', o.d_to ? t('until') + ' ' + fd(o.d_to) : ''].join(' ').trim() : t('everyDay'), o.t_from && o.t_to ? `${o.t_from} – ${o.t_to}` : '', (o.days && o.days.length ? o.days.map(DAY).join(', ') : ''), `${o.duration || 8} s`].filter(Boolean).join(' · ');
    return `<article class="ocard"><div class="th">${M.imgOk(o.image_url) ? `<img src="${esc(o.image_url)}" alt="">` : esc(o.title)}</div><div class="bd"><b>${esc(o.title)}</b>${o.price != null ? `<span class="pr">${esc(money(o.price))} ${esc(cur())}${o.old_price ? `<s>${esc(money(o.old_price))}</s>` : ''}</span>` : ''}${o.note ? `<span class="muted">${esc(o.note)}</span>` : ''}<small class="muted">${esc(w)}</small></div>
    <div class="ft"><span class="pill ${o.active === false ? '' : live ? 'ok' : 'warn'}">${esc(t(o.active === false ? 'stopped' : live ? 'liveNowS' : 'outOfTime'))}</span><span class="sp"></span>
    <label class="sw" title="${esc(t('onOff'))}"><input type="checkbox" class="ofon" data-id="${oid}"${o.active === false ? '' : ' checked'} aria-label="${esc(t('onOff'))}"><i></i></label>
    <button type="button" class="btn sm ghost icon" data-act="oed" data-id="${oid}" aria-label="${esc(t('edit'))}">${I('edit')}</button><button type="button" class="btn sm ghost icon" data-act="mv" data-t="offers" data-d="-1" data-id="${oid}" aria-label="${esc(t('up'))}">${I('up')}</button><button type="button" class="btn sm ghost icon dangerb" data-act="del" data-t="offers" data-id="${oid}" aria-label="${esc(t('delete'))}">${I('trash')}</button></div></article>`;
  }).join('');
}
function rPages() {
  const el = $('#pgList');
  if (!st.pages.length) { el.innerHTML = `<div class="card empty" style="grid-column:1/-1"><b>${esc(t('pgEmpty'))}</b><p>${esc(t('pgEmptyL'))}</p><div class="acts" style="justify-content:center"><button class="btn pri" type="button" data-act="newpage">${I('plus')}${esc(t('newPage'))}</button><button class="btn" type="button" data-act="pgsample">${I('spark')}${esc(t('samplePage'))}</button></div></div>`; return; }
  el.innerHTML = st.pages.map(p => {
    const used = st.screens.filter(s => s.page_id === p.id || (s.playlist || []).some(x => x.page_id === p.id)).map(s => s.name), pid = esc(p.id);
    const isV = !!vidMeta(p);
    return `<article class="scard"><div class="hd">${I(isV ? 'video' : 'code')}<b>${esc(p.name)}</b>${isV ? `<span class="pill ok">${esc(t('videoTag'))}</span>` : ''}<span class="pill">${size(p.size_bytes || (p.html || '').length)}</span></div><p class="nm" style="margin:0">${esc(used.length ? t('shownOn', used.join('، ')) : t('notShown'))}</p>
    <div class="acts"><button type="button" class="btn sm" data-act="pgprev" data-id="${pid}">${I('eye')}${esc(t('preview'))}</button><button type="button" class="btn sm pri" data-act="pgshare" data-id="${pid}">${I('link')}${esc(t('pageLink'))}</button><button type="button" class="btn sm ghost icon" data-act="pged" data-id="${pid}" aria-label="${esc(t('edit'))}">${I('edit')}</button><button type="button" class="btn sm ghost icon" data-act="pgdl" data-id="${pid}" aria-label="${esc(t('download'))}">${I('dl')}</button><span class="sp" style="flex:1"></span><button type="button" class="btn sm ghost icon dangerb" data-act="del" data-t="pages" data-id="${pid}" aria-label="${esc(t('delete'))}">${I('trash')}</button></div></article>`;
  }).join('');
}
function rScreens() {
  const lim = LIMIT(), n = st.screens.length, full = lim != null && n >= lim;
  $('#limitTxt').textContent = lim != null ? t(full ? 'limitFull' : 'limitTxt', n, lim) : '';
  $('#lBtn').disabled = full;
  const ly = $('#lLay'); if (document.activeElement !== ly) { const v = ly.value; ly.innerHTML = opts(kinds(), v || kinds()[0], KIND); }
  const el = $('#scList');
  if (!n) { el.innerHTML = `<div class="card empty" style="grid-column:1/-1"><b>${esc(t('noScreensYet'))}</b>${esc(t('linkFirst'))}</div>`; return; }
  el.innerHTML = st.screens.map(s => {
    const on = online(s), sid = esc(s.id), pl = FE.rotation ? (s.playlist || []) : [];
    const meta = [pl.length ? t('rotN', pl.length) : KIND(s.layout || 'split'), FE.portrait && s.orientation && s.orientation !== 'landscape' ? t('o_' + s.orientation) : '', FE.hours && s.open_from && s.open_to ? `${s.open_from}–${s.open_to}` : ''].filter(Boolean);
    return `<article class="scard"><div class="hd"><span class="dot ${on ? 'on' : ''}"></span><b>${esc(s.name)}</b><span class="pill ${on ? 'ok' : ''}">${esc(t(on ? 'online' : 'offline'))}</span></div>
    <div class="meta">${meta.map(m => `<span class="pill">${esc(m)}</span>`).join('')}</div>
    <div class="acts"><button type="button" class="btn sm pri" data-act="scfg" data-id="${sid}">${I('gear')}${esc(t('settings'))}</button><button type="button" class="btn sm" data-act="prev" data-id="${sid}">${I('eye')}${esc(t('preview'))}</button><button type="button" class="btn sm ghost icon" data-act="open" data-id="${sid}" aria-label="${esc(t('openHere'))}" title="${esc(t('openHere'))}">${I('ext')}</button></div></article>`;
  }).join('');
}
function rScrDrawer() {
  const s = st.screens.find(x => x.id === scrOpen); if (!s) { if (scrOpen) closeD($('#dScr')); return; }
  if (busy('#dScr')) return;
  const sid = esc(s.id), lay = s.layout || 'split', pl = FE.rotation ? (s.playlist || []) : [];
  const usesMenu = pl.length ? pl.some(x => x.kind === 'menu' || x.kind === 'split') : (lay === 'menu' || lay === 'split');
  $('#sTitle').textContent = s.name;
  $('#sBody').innerHTML = `<div data-scr="${sid}" class="fields">
    <label class="f"><span>${esc(t('scrName'))}</span><input class="snm" data-id="${sid}" value="${esc(s.name)}"></label>
    <div class="sec"><h4>${esc(t('content'))}</h4><div class="fields">
    ${pl.length ? `<p class="note">${esc(t('rotOn', pl.length))}</p>` : `<label class="f"><span>${esc(t('shows'))}</span><select class="sly" data-id="${sid}">${opts(kinds(), lay, KIND)}</select></label>${lay === 'html' ? `<label class="f"><span>${esc(t('page'))}</span><select class="spg" data-id="${sid}">${pageOpts(s.page_id)}</select></label>` : ''}`}
    ${usesMenu && st.cats.length ? `<div><span class="f">${esc(t('shownCats'))}</span><div class="chips" style="margin-top:6px">${st.cats.map(c => `<label class="chipc"><input type="checkbox" class="scc" data-id="${sid}" value="${esc(c.id)}"${!s.category_ids.length || s.category_ids.includes(c.id) ? ' checked' : ''}><span>${esc(c.name)}</span></label>`).join('')}</div></div>` : ''}
    </div></div>
    ${FE.rotation ? `<div class="sec"><h4>${esc(t('rotation'))}</h4><p class="note" style="margin-bottom:10px">${esc(t('rotHint'))}</p>
      <div class="plist" data-id="${sid}">${pl.map((x, i) => `<div class="plrow"><select class="plk" aria-label="${esc(t('shows'))}">${opts(kinds().includes(x.kind) ? kinds() : [x.kind, ...kinds()], x.kind, KIND)}</select>${x.kind === 'html' ? `<select class="plp" aria-label="${esc(t('page'))}">${pageOpts(x.page_id)}</select>` : '<span></span>'}<label class="price"><input type="number" class="pls" min="5" max="600" value="${Number(x.seconds) || 20}" aria-label="${esc(t('seconds'))}"><span>s</span></label><button type="button" class="btn sm ghost icon dangerb" data-act="pldel" data-id="${sid}" data-i="${i}" aria-label="${esc(t('delete'))}">${I('x')}</button></div>`).join('')}</div>
      <div class="acts"><button type="button" class="btn sm" data-act="pladd" data-id="${sid}">${I('plus')}${esc(t('addStep'))}</button>${pl.length ? `<button type="button" class="btn sm ghost" data-act="plclear" data-id="${sid}">${I('pause')}${esc(t('stopRot'))}</button>` : ''}</div></div>` : ''}
    ${FE.portrait || FE.hours || FE.ticker ? `<div class="sec"><h4>${esc(t('display'))}</h4><div class="fields">
      ${FE.portrait ? `<label class="f"><span>${esc(t('orientation'))}</span><select class="sor" data-id="${sid}">${opts(ORIENTS, s.orientation || 'landscape', k => t('o_' + k))}</select></label>` : ''}
      ${FE.hours ? `<div class="row2"><label class="f"><span>${esc(t('opensAt'))}</span><input type="time" class="sof" data-id="${sid}" value="${esc(s.open_from || '')}"></label><label class="f"><span>${esc(t('closesAt'))}</span><input type="time" class="sot" data-id="${sid}" value="${esc(s.open_to || '')}"></label></div><p class="note">${esc(t('hoursHint'))}</p>` : ''}
      ${FE.ticker ? `<label class="sw"><input type="checkbox" class="stk" data-id="${sid}"${s.show_ticker !== false ? ' checked' : ''}><i></i><span>${esc(t('showTicker'))}</span></label>` : ''}
    </div></div>` : ''}
    <div class="sec"><h4>${esc(t('status'))}</h4><p class="note">${esc(online(s) ? t('onlineNow') : s.last_seen ? t('lastSeen', new Date(s.last_seen).toLocaleString(U.lang === 'fr' ? 'fr-FR' : 'ar-MA')) : t('neverSeen'))}</p></div>
  </div>`;
  $('#sFoot').innerHTML = `<button type="button" class="btn" data-act="prev" data-id="${sid}">${I('eye')}${esc(t('preview'))}</button><button type="button" class="btn ghost" data-act="open" data-id="${sid}">${I('ext')}${esc(t('openHere'))}</button><span class="sp"></span><button type="button" class="btn ghost dangerb" data-act="del" data-t="screens" data-id="${sid}">${I('trash')}${esc(t('delete'))}</button>`;
}
function rLive() {
  $('#fReady').hidden = !FE.ready; $('#fAlert').hidden = !FE.alerts;
  const n = R.ready_nums || [];
  $('#rdList').innerHTML = n.length ? n.slice().reverse().map(x => `<button type="button" data-act="rddel" data-n="${esc(x)}">${esc(x)}<small>${esc(t('tapRemove'))}</small></button>`).join('') : `<span class="muted">${esc(t('noNums'))}</span>`;
  const on = R.alert_text && (!R.alert_until || new Date(R.alert_until) > new Date()), a = $('#alNow');
  a.hidden = !on; if (on) a.textContent = t('alertOn', R.alert_text) + (R.alert_until ? ' · ' + t('until') + ' ' + new Date(R.alert_until).toTimeString().slice(0, 5) : '');
}
function fillCfg() {
  if (cfgDirty || busy('#fCfg')) return;
  $('#gName').value = R.name || ''; $('#gCur').value = R.currency || ''; $('#gQr').value = R.qr_url || ''; $('#gLang').value = R.screen_lang || 'ar';
  const r = document.querySelector(`input[name=th][value="${R.theme || 'night'}"]`) || document.querySelector('input[name=th]'); r.checked = true;
  $('#qrField').hidden = !FE.qr;
}
function rPlan() {
  const lim = LIMIT();
  $('#planInfo').innerHTML = [[t('status'), `<span class="pill ok">${esc(t('active'))}</span>`], [t('vScreens'), lim != null ? `${st.screens.length} / ${lim}` : String(st.screens.length)], [t('expires'), R.expires_at ? esc(new Date(R.expires_at).toLocaleDateString(U.lang === 'fr' ? 'fr-FR' : 'ar-MA')) : esc(t('noExpiry'))]]
    .map(([k, v]) => `<div><b>${esc(k)}</b><span>${v}</span></div>`).join('');
}
function rPanel() {
  if (!R) return;
  rSide(); rHome(); rCatsSel(); rPv();
  if (!busy('#menuList')) rMenu();
  rOffers(); rPages(); rScreens(); rScrDrawer(); rLive(); fillCfg(); fillTick(); fillBg(); rPlan();
  if (!allowed(view)) go('home', true);
}
document.addEventListener('focusout', () => setTimeout(() => { if (R && !busy('#menuList') && !busy('#dScr')) { rMenu(); rScrDrawer(); } }, 80));

/* ---------- عناصر ثابتة تُبنى حسب اللغة ---------- */
const TKC = [['theme', '', '', 'linear-gradient(90deg,#0f3d3e,#f4ad0d,#b3301b)', '#fff'], ['red', '#c8341f', '#ffffff'], ['dark', '#111111', '#ffc629'], ['light', '#ffffff', '#1c1714'], ['green', '#0f7a4a', '#ffffff'], ['gold', '#f2a900', '#1c1714'], ['navy', '#14213d', '#ffffff'], ['custom', '', '', 'repeating-linear-gradient(45deg,#eee 0 8px,#fff 8px 16px)', '#333']];
function buildStatic() {
  U.apply();
  $('#step1').innerHTML = esc(t('step1')) + ` <b dir="ltr">${esc(TV_URL.replace(/^https?:\/\//, ''))}</b>`;
  const keep = $$('#oDays input:checked').map(x => x.value);
  $('#oDays').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => `<label class="chipc"><input type="checkbox" value="${i}"${keep.includes(String(i)) ? ' checked' : ''}><span>${esc(DAY(i))}</span></label>`).join('');
  const kc = (document.querySelector('input[name=tkc]:checked') || {}).value;
  $('#tkColors').innerHTML = TKC.map(([k, bg, fg, sw, sf]) => `<label><input type="radio" name="tkc" value="${k}" data-bg="${bg}" data-fg="${fg}"${kc === k ? ' checked' : ''}><span class="swc" style="background:${sw || bg};color:${sf || fg};${k === 'light' ? 'border:1px solid #ddd' : ''}">Aa</span>${esc(t('c_' + k))}</label>`).join('');
  $('#iTitle').textContent = t(editItem ? 'editItem' : 'newItem'); $('#iBtn').textContent = t(editItem ? 'saveChanges' : 'addItem');
  $('#oTitle').textContent = t(editOff ? 'editOffer' : 'newOffer'); $('#oBtn').textContent = t(editOff ? 'saveChanges' : 'addOffer');
  $('#pgTitle').textContent = t(editPage ? 'editPage' : 'newPage');
}

/* ---------- الأوامر ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b || !R) return; const a = b.dataset.act, id = b.dataset.id;
  if (a === 'pairtv') { window.open(TV_URL, '_blank'); return; }
  if (a === 'scanqr') return openScan();
  if (a === 'bgrm') { bgW.images.splice(Number(b.dataset.i), 1); bgLive(); return; }
  if (a === 'preview') { pvPage = null; rPv(); openPv(); return; }
  if (a === 'logout') { await sb.auth.signOut(); return; }
  if (a === 'logoutall') { if (!armed(b)) return; await sb.auth.signOut({ scope: 'global' }); return; }
  if (a === 'gosc') return nav('screens');
  if (a === 'golive') return nav('live');
  if (a === 'gotick') return nav('ticker');
  if (a === 'newcat') { $('#fCat').reset(); return openD('dCat'); }
  if (a === 'newitem') { if (!st.cats.length) { toast(t('addCatFirst')); $('#fCat').reset(); return openD('dCat'); } resetItem(); if (b.dataset.cat) $('#iCat').value = b.dataset.cat; return openD('dItem'); }
  if (a === 'newoff') { resetOff(); return openD('dOff'); }
  if (a === 'newpage') { resetPage(); return openD('dPage'); }
  if (a === 'newvid') { resetVid(); return openD('dVid'); }
  if (a === 'open') { const s = st.screens.find(x => x.id === id); if (s) window.open(TV_URL + '#t=' + s.token, '_blank'); return; }
  if (a === 'scfg') { scrOpen = id; openD('dScr'); rScrDrawer(); return; }
  if (a === 'mv') { const tb = b.dataset.t, list = tb === 'categories' ? st.cats : tb === 'items' ? st.items.filter(x => x.category_id === (st.items.find(y => y.id === id) || {}).category_id) : st.offers; return act(() => move(tb, list, id, Number(b.dataset.d))); }
  if (a === 'del') { if (!armed(b)) return; const ok = await act(() => del(b.dataset.t, id), t('deleted')); if (ok && b.dataset.t === 'screens') closeD($('#dScr')); return; }
  if (a === 'av') { const i = st.items.find(x => x.id === id); if (i) return act(() => upd('items', id, { available: i.available === false }), t(i.available === false ? 'nowAvail' : 'nowSold', i.name)); }
  if (a === 'ied') { const i = st.items.find(x => x.id === id); if (!i) return; editItem = id; $('#iName').value = i.name; $('#iPrice').value = money(i.price); $('#iCat').value = i.category_id; $('#iDesc').value = i.description || ''; $('#iStar').checked = !!i.featured; $('#iTitle').textContent = t('editItem'); $('#iBtn').textContent = t('saveChanges'); return openD('dItem'); }
  if (a === 'oed') { const o = st.offers.find(x => x.id === id); if (!o) return; resetOff(); editOff = id; $('#oName').value = o.title; $('#oPrice').value = money(o.price); $('#oOld').value = money(o.old_price); $('#oNote').value = o.note || ''; $('#oDur').value = String(o.duration || 8); $('#oD1').value = o.d_from || ''; $('#oD2').value = o.d_to || ''; $('#oT1').value = o.t_from || ''; $('#oT2').value = o.t_to || ''; setDays(o.days); $('#oTitle').textContent = t('editOffer'); $('#oBtn').textContent = t('saveChanges'); return openD('dOff'); }
  if (a === 'prev') { pvId = id; pvPage = null; rPv(); $$('.drawer').forEach(d => d.hidden = true); scrOpen = null; openPv(); return; }
  if (a === 'rddel') { const n = (R.ready_nums || []).filter(x => x !== b.dataset.n); return act(() => updR({ ready_nums: n })); }
  if (a === 'rdclear') { if (!armed(b)) return; return act(() => updR({ ready_nums: [] })); }
  if (a === 'logorm') return act(() => updR({ logo_url: '' }), t('logoRemoved'));
  if (a === 'pgsample') return act(() => ins('pages', { name: t('sampleName'), html: SAMPLE_HTML, ord: st.pages.length }), t('sampleAdded'));
  if (a === 'pgshare') return openShare(id);
  if (a === 'shcopy') { const u = $('#shUrl').value; try { await navigator.clipboard.writeText(u); } catch (e) { $('#shUrl').select(); document.execCommand('copy'); } toast(t('linkCopied')); return; }
  if (a === 'shopen') { window.open($('#shUrl').value, '_blank', 'noopener'); return; }
  if (a === 'shnew') { if (!armed(b)) return; const id2 = shareId; if (await act(() => upd('pages', id2, { share_token: crypto.randomUUID() }), t('linkRenewed'))) openShare(id2); return; }
  if (a === 'pgprev') { pvPage = id; rPv(); openPv(); return; }
  if (a === 'pged') { const p = st.pages.find(x => x.id === id); if (!p) return;
    const vm = vidMeta(p); if (vm) { resetVid(); editVid = id; vdSrc = vm.src; vdSize = p.size_bytes || 0; $('#vdName').value = p.name; $('#vdFit').value = vm.fit === 'contain' ? 'contain' : 'cover'; $('#vdSound').checked = !!vm.sound; $('#vdTitle').textContent = t('editVideo'); $('#vdNow').textContent = t('vidKeep'); vdShow(vm.src); return openD('dVid'); } resetPage(); editPage = id; $('#pgName').value = p.name; $('#pgCode').value = p.file_url ? '' : p.html; if (p.file_url) toast(t('bigPageEdit')); $('#pgTitle').textContent = t('editPage'); return openD('dPage'); }
  if (a === 'pgdl') { const p = st.pages.find(x => x.id === id); if (!p) return; { const vm = vidMeta(p); if (vm) { window.open(vm.src, '_blank'); return; } } if (p.file_url) { window.open(p.file_url, '_blank'); return; } const u = URL.createObjectURL(new Blob([p.html], { type: 'text/html' })); const l = document.createElement('a'); l.href = u; l.download = (p.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'page') + '.html'; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); return; }
  if (a === 'pladd') { const s = st.screens.find(x => x.id === id); if (!s) return; const pl = [...(s.playlist || [])]; if (!pl.length) pl.push({ kind: s.layout || 'split', page_id: s.page_id || null, seconds: 30 }); const k = FE.html && st.pages.length ? 'html' : FE.offers ? 'offers' : 'menu'; pl.push({ kind: k, page_id: k === 'html' ? st.pages[0].id : null, seconds: 20 }); return act(() => upd('screens', id, { playlist: pl })); }
  if (a === 'pldel') { const s = st.screens.find(x => x.id === id); if (!s) return; const pl = (s.playlist || []).filter((_, i) => i !== Number(b.dataset.i)); return act(() => upd('screens', id, { playlist: pl.length > 1 ? pl : [] }), pl.length > 1 ? null : t('rotStopped')); }
  if (a === 'plclear') return act(() => upd('screens', id, { playlist: [] }), t('rotStopped'));
  if (a === 'alclear') return act(() => updR({ alert_text: '', alert_until: null }), t('alertRemoved'));
  if (a === 'demo') { b.disabled = true; return act(demo, t('demoAdded')); }
});
document.addEventListener('change', e => {
  const x = e.target; if (!R) return;
  const box = x.closest('[data-scr]');
  if (x.classList.contains('pin')) { const v = Number(x.value); if (x.value === '' || !isFinite(v)) return; act(() => upd('items', x.dataset.id, { price: v }), t('priceUpdated')); }
  else if (x.classList.contains('ofon')) act(() => upd('offers', x.dataset.id, { active: x.checked }));
  else if (x.classList.contains('snm')) { const v = x.value.trim(); if (v) act(() => upd('screens', x.dataset.id, { name: v }), t('saved')); }
  else if (x.classList.contains('sly')) act(() => upd('screens', x.dataset.id, { layout: x.value }));
  else if (x.classList.contains('spg')) act(() => upd('screens', x.dataset.id, { page_id: x.value || null }));
  else if (x.classList.contains('stk')) act(() => upd('screens', x.dataset.id, { show_ticker: x.checked }));
  else if (x.classList.contains('sor')) act(() => upd('screens', x.dataset.id, { orientation: x.value }));
  else if ((x.classList.contains('sof') || x.classList.contains('sot')) && box) act(() => upd('screens', x.dataset.id, { open_from: box.querySelector('.sof').value || null, open_to: box.querySelector('.sot').value || null }));
  else if (x.closest('.plist')) { const pbox = x.closest('.plist'), pl = [...pbox.querySelectorAll('.plrow')].map(r => { const k = r.querySelector('.plk').value, pp = r.querySelector('.plp'); return { kind: k, page_id: k === 'html' ? (pp ? pp.value || null : (st.pages[0] ? st.pages[0].id : null)) : null, seconds: Math.max(5, Number(r.querySelector('.pls').value) || 20) }; }); act(() => upd('screens', pbox.dataset.id, { playlist: pl })); }
  else if (x.classList.contains('scc')) { const id = x.dataset.id, boxes = $$(`.scc[data-id="${CSS.escape(id)}"]`), on = boxes.filter(y => y.checked).map(y => y.value); act(() => upd('screens', id, { category_ids: on.length === boxes.length ? [] : on })); }
});

function resetItem() { editItem = null; $('#fItem').reset(); $('#iTitle').textContent = t('newItem'); $('#iBtn').textContent = t('addItem'); }
function resetOff() { editOff = null; $('#fOff').reset(); $('#oDur').value = '8'; $('#oTitle').textContent = t('newOffer'); $('#oBtn').textContent = t('addOffer'); }
function resetPage() { editPage = null; $('#fPage').reset(); $('#pgTitle').textContent = t('newPage'); }
const getDays = () => $$('#oDays input:checked').map(x => Number(x.value));
const setDays = a => $$('#oDays input').forEach(x => x.checked = (a || []).includes(Number(x.value)));

$('#fCat').addEventListener('submit', async e => { e.preventDefault(); const name = $('#cName').value.trim(); if (!name) return;
  if (await act(() => ins('categories', { name, t_from: $('#cFrom').value || null, t_to: $('#cTo').value || null, ord: st.cats.length }), t('catAdded', name))) { closeD($('#dCat')); } });
$('#fItem').addEventListener('submit', async e => { e.preventDefault();
  const d = { name: $('#iName').value.trim(), price: Number($('#iPrice').value), category_id: $('#iCat').value, description: $('#iDesc').value.trim(), featured: $('#iStar').checked };
  if (editItem) { if (await act(() => upd('items', editItem, d), t('saved'))) { resetItem(); closeD($('#dItem')); } }
  else { const c = d.category_id; if (await act(() => ins('items', { ...d, available: true, ord: st.items.filter(x => x.category_id === c).length }), t('itemAdded', d.name))) { resetItem(); $('#iCat').value = c; $('#iName').focus(); } }
});
$('#fOff').addEventListener('submit', async e => { e.preventDefault(); const btn = $('#oBtn'); btn.disabled = true;
  try {
    const f = $('#oImg').files[0]; let img = null;
    if (f) { btn.textContent = t('uploading'); img = await upImg(f, 1920); }
    const p = $('#oPrice').value, o = $('#oOld').value;
    const d = { title: $('#oName').value.trim(), note: $('#oNote').value.trim(), price: p === '' ? null : Number(p), old_price: o === '' ? null : Number(o), duration: Number($('#oDur').value) || 8, d_from: $('#oD1').value || null, d_to: $('#oD2').value || null, t_from: $('#oT1').value || null, t_to: $('#oT2').value || null, days: getDays().length === 7 ? [] : getDays() };
    if (img) d.image_url = img;
    const ok = editOff ? await act(() => upd('offers', editOff, d), t('saved')) : await act(() => ins('offers', { ...d, active: true, ord: st.offers.length }), t('offerAdded'));
    if (ok) { resetOff(); closeD($('#dOff')); }
  } catch (err) { toast(errMsg(err)); }
  finally { btn.disabled = false; btn.textContent = t(editOff ? 'saveChanges' : 'addOffer'); }
});
$('#fLink').addEventListener('submit', async e => { e.preventDefault(); const code = $('#lCode').value.replace(/\D/g, '');
  if (code.length !== 6) return toast(t('code6'));
  const ok = await act(async () => { const sid = await q(sb.rpc('pair_claim', { p_code: code, p_name: $('#lName').value.trim(), p_layout: $('#lLay').value })); if (!sid) throw new Error('invalid_code'); }, t('linked'));
  if (ok) $('#fLink').reset();
});
/* ضغط الصور والأصوات المضمّنة داخل HTML: تُرفع كملفات مستقلة وتُستبدل بروابطها */
async function slim(html, prog) {
  const re = /data:((?:image|audio|video)\/[a-z0-9.+-]+);base64,([A-Za-z0-9+\/=\s]+)/gi;
  const found = new Map(); let m;
  while ((m = re.exec(html))) if (m[0].length > 20000 && !found.has(m[0])) found.set(m[0], { type: m[1].toLowerCase(), b64: m[2] });
  let i = 0; const total = found.size;
  for (const [uri, x] of found) {
    i++; prog(t('compressing', i, total));
    const bin = atob(x.b64.replace(/\s/g, '')), arr = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
    let blob = new Blob([arr], { type: x.type }), ext = (x.type.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace(/\+.*/, '');
    if (/^image\/(png|jpe?g|webp|bmp)$/.test(x.type)) {
      try {
        const bmp = await createImageBitmap(blob), k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        const out = await new Promise(r => c.toBlob(r, 'image/webp', .82));
        if (out && out.size < blob.size) { blob = out; ext = 'webp'; }
      } catch (e) {}
    }
    if (ext === 'mpeg') ext = 'mp3'; if (ext === 'x-wav') ext = 'wav'; if (ext === 'svg') continue;
    html = html.split(uri).join(await putMedia(blob, 'assets', ext, blob.type || x.type));
  }
  return html;
}
$('#pgFile').addEventListener('change', e => { const f = e.target.files[0]; if (f && !$('#pgName').value) $('#pgName').value = f.name.replace(/\.html?$/i, ''); });
$('#fPage').addEventListener('submit', async e => { e.preventDefault();
  const btn = $('#pgBtn'), done = () => { btn.disabled = false; btn.textContent = t('savePage'); };
  let html = $('#pgCode').value; const f = $('#pgFile').files[0];
  if (f) { if (f.size > 400e6) return toast(t('tooBig400')); html = await f.text(); }
  if (!html.trim() && editPage && (st.pages.find(x => x.id === editPage) || {}).file_url) { if (await act(() => upd('pages', editPage, { name: $('#pgName').value.trim() || 'page' }), t('saved'))) { resetPage(); closeD($('#dPage')); } return; }
  if (!html.trim()) return toast(t('pickHtml'));
  if (!/<[a-z!]/i.test(html)) return toast(t('notHtml'));
  btn.disabled = true;
  let sz = new Blob([html]).size;
  if (sz > 300e3 && /data:(image|audio|video)\//.test(html)) {
    try { html = await slim(html, x => btn.textContent = x); sz = new Blob([html]).size; }
    catch (err) { done(); return toast(errMsg(err)); }
  }
  if (sz > 45e6) { done(); return toast(t('tooBig45')); }
  const d = { name: $('#pgName').value.trim() || 'page', updated_at: new Date().toISOString(), size_bytes: sz };
  try {
    if (sz > 300e3) {
      btn.textContent = t('uploadingPage', Math.ceil(sz / 1e6));
      d.file_url = await putMedia(new Blob([html], { type: 'text/html' }), 'pages', 'html', 'text/html'); d.html = '';
    } else { d.html = html; d.file_url = ''; }
  } catch (err) { done(); return toast(errMsg(err)); }
  done();
  const ok = editPage ? await act(() => upd('pages', editPage, d), t('pageSaved')) : await act(() => ins('pages', { ...d, ord: st.pages.length }), t('pageAdded'));
  if (ok) { resetPage(); closeD($('#dPage')); }
});
$('#fAlert').addEventListener('submit', e => { e.preventDefault(); const x = $('#alText').value.trim(); if (!x) return; const m = Number($('#alDur').value);
  act(() => updR({ alert_text: x, alert_until: m ? new Date(Date.now() + m * 60e3).toISOString() : null }), t('alertShown')).then(ok => { if (ok) $('#alText').value = ''; }); });
$('#fReady').addEventListener('submit', async e => { e.preventDefault(); const n = $('#rNum').value.trim(); if (!n) return;
  const nums = [...(R.ready_nums || []).filter(x => x !== n), n].slice(-12);
  if (await act(() => updR({ ready_nums: nums }), t('readyShown', n))) { $('#rNum').value = ''; $('#rNum').focus(); } });
$('#fCfg').addEventListener('input', () => cfgDirty = true);
$('#gLogo').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const el = $('#gLogoPv'); el.textContent = ''; const i = document.createElement('img'); i.src = URL.createObjectURL(f); i.alt = ''; el.append(i); });
$('#fCfg').addEventListener('submit', async e => { e.preventDefault(); const btn = e.submitter || $('#fCfg button[type=submit]'); btn.disabled = true;
  try {
    const f = $('#gLogo').files[0];
    const d = { name: $('#gName').value.trim(), currency: $('#gCur').value.trim() || t('curDef'), theme: (document.querySelector('input[name=th]:checked') || {}).value || 'night', screen_lang: $('#gLang').value };
    const qr = $('#gQr').value.trim(); if (qr && !/^https:\/\//.test(qr)) { toast(t('qrHttps')); return; } d.qr_url = qr;
    if (f) d.logo_url = await upImg(f, 600);
    if (await act(() => updR(d), t('saved'))) { cfgDirty = false; $('#gLogo').value = ''; fillCfg(); }
  } catch (err) { toast(errMsg(err)); }
  finally { btn.disabled = false; }
});
$('#fPw').addEventListener('submit', e => { e.preventDefault(); busyBtn(e.target, async () => { if (!strong($('#pwNew').value)) return toast(t('ePassRule')); if (await run(() => q(sb.auth.updateUser({ password: $('#pwNew').value })), t('passChanged'))) $('#fPw').reset(); }); });

/* ---------- شريط الرسائل ---------- */
const TKD = { enabled: true, messages: [], label: '', mode: 'scroll', dir: 'rtl', speed: 'normal', pos: 'bottom', size: 'm', bg: '', fg: '', over_html: true, sep: '•' };
function curTick() { const c = Object.assign({}, TKD, R.ticker_cfg || {}); if (!(c.messages || []).length && R.ticker) c.messages = [R.ticker]; return c; }
function readTick() {
  const r = document.querySelector('input[name=tkc]:checked'), k = r ? r.value : 'theme';
  return { enabled: $('#tkOn').checked, messages: $('#tkMsgs').value.split('\n').map(s => s.trim()).filter(Boolean), label: $('#tkLabel').value.trim(),
    mode: $('#tkMode').value, dir: $('#tkDir').value, speed: $('#tkSpeed').value, pos: $('#tkPos').value, size: $('#tkSize').value, sep: $('#tkSep').value,
    bg: k === 'custom' ? $('#tkBg').value : (r ? r.dataset.bg : ''), fg: k === 'custom' ? $('#tkFg').value : (r ? r.dataset.fg : ''), over_html: $('#tkHtml').checked };
}
function fillTick() {
  if (tkDraft || busy('#fTick')) return;
  const c = curTick();
  $('#tkOn').checked = c.enabled !== false; $('#tkMsgs').value = (c.messages || []).join('\n'); $('#tkLabel').value = c.label || '';
  $('#tkMode').value = c.mode; $('#tkDir').value = c.dir; $('#tkSpeed').value = c.speed; $('#tkPos').value = c.pos; $('#tkSize').value = c.size; $('#tkSep').value = c.sep || '•'; $('#tkHtml').checked = c.over_html !== false;
  const all = $$('input[name=tkc]'), pre = all.find(x => x.value !== 'custom' && (x.dataset.bg || '') === (c.bg || '') && (x.dataset.fg || '') === (c.fg || ''));
  const pick = pre || all.find(x => x.value === 'custom'); if (pick) pick.checked = true;
  if (!pre) { $('#tkBg').value = c.bg || '#c8341f'; $('#tkFg').value = c.fg || '#ffffff'; }
  tkUi();
}
function tkUi() { const c = document.querySelector('input[name=tkc][value=custom]'); $('#tkCustom').hidden = !(c && c.checked); $('#tkDir').closest('label').hidden = $('#tkMode').value !== 'scroll'; }
const tkLive = () => { tkUi(); tkDraft = readTick(); rPv(); };
$('#fTick').addEventListener('input', tkLive); $('#fTick').addEventListener('change', tkLive);
$('#tkReset').onclick = () => { tkDraft = null; fillTick(); rPv(); };
$('#fTick').addEventListener('submit', async e => { e.preventDefault(); const c = readTick();
  if (c.enabled && !c.messages.length) return toast(t('oneMsg'));
  if (await act(() => updR({ ticker_cfg: c, ticker: '' }), t('tickerSaved'))) { tkDraft = null; fillTick(); rPv(); } });

/* ---------- فيديو بملء الشاشة يدور بلا نهاية (يُحفظ كصفحة HTML) ---------- */
const VMARK = /<!--ctv-video (\{.*?\})-->/;
const vidMeta = p => { const m = (p.html || '').match(VMARK); try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; } };
function vidHtml(v) {
  const meta = JSON.stringify({ src: v.src, fit: v.fit, sound: !!v.sound }).replace(/-->/g, '');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><!--ctv-video ${meta}-->
<style>html,body{margin:0;width:100%;height:100%;background:#000;overflow:hidden}video{position:fixed;inset:0;width:100%;height:100%;object-fit:${v.fit === 'contain' ? 'contain' : 'cover'};background:#000}</style></head>
<body><video id="v" src="${esc(v.src)}" autoplay loop playsinline preload="auto"${v.sound ? '' : ' muted'}></video>
<script>var v=document.getElementById('v');v.loop=true;${v.sound ? '' : 'v.muted=true;'}
function go(){var p=v.play();if(p&&p.catch)p.catch(function(){v.muted=true;v.play();});}
v.addEventListener('ended',function(){v.currentTime=0;go();});
v.addEventListener('stalled',function(){setTimeout(go,1500);});
v.addEventListener('error',function(){setTimeout(function(){v.load();go();},5000);});
go();<\/script></body></html>`;
}
let editVid = null, vdSrc = '', vdSize = 0;
function resetVid() { editVid = null; vdSrc = ''; vdSize = 0; $('#fVid').reset(); $('#vdFit').value = 'cover'; $('#vdTitle').textContent = t('newVideo'); $('#vdNow').textContent = ''; const pv = $('#vdPrev'); pv.hidden = true; pv.removeAttribute('src'); }
function vdShow(src) { const pv = $('#vdPrev'); if (!src) { pv.hidden = true; return; } pv.src = src; pv.hidden = false; pv.play().catch(() => {}); }
$('#vdFile').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; if (!$('#vdName').value) $('#vdName').value = f.name.replace(/\.(mp4|webm)$/i, ''); if (f.size > VMAX) { toast(t('vidTooBig', VMAX / 1e6)); e.target.value = ''; return; } vdShow(URL.createObjectURL(f)); $('#vdNow').textContent = t('vidReady', Math.ceil(f.size / 1e6)); });
$('#fVid').addEventListener('submit', async e => { e.preventDefault();
  const btn = $('#vdBtn'), f = $('#vdFile').files[0];
  if (!f && !vdSrc) return toast(t('pickVideo'));
  btn.disabled = true;
  try {
    if (f) {
      btn.textContent = t('uploadingVid', Math.ceil(f.size / 1e6));
      const ext = /webm/.test(f.type) ? 'webm' : 'mp4';
      vdSrc = await putMedia(f, 'videos', ext, f.type || 'video/mp4'); vdSize = f.size;
    }
    const d = { name: $('#vdName').value.trim() || 'video', html: vidHtml({ src: vdSrc, fit: $('#vdFit').value, sound: $('#vdSound').checked }), file_url: '', size_bytes: vdSize, updated_at: new Date().toISOString() };
    const ok = editVid ? await act(() => upd('pages', editVid, d), t('pageSaved')) : await act(() => ins('pages', { ...d, ord: st.pages.length }), t('videoAdded'));
    if (ok) { resetVid(); closeD($('#dVid')); }
  } catch (err) { toast(errMsg(err)); }
  finally { btn.disabled = false; btn.textContent = t('saveVideo'); }
});

/* ---------- رابط ثابت لصفحة HTML ---------- */
let shareId = null;
function openShare(id) {
  const p = st.pages.find(x => x.id === id); if (!p) return;
  if (!p.share_token) return toast(t('needMigration'));
  shareId = id; const url = BASE + 'view.html#p=' + p.share_token;
  $('#shTitle').textContent = p.name; $('#shUrl').value = url; const qs = M.qrSvg(url) || ''; $('#shQr').innerHTML = qs; $('#shQr').hidden = !qs;
  $('#shareModal').hidden = false;
}
document.addEventListener('click', e => { if (e.target.closest('[data-close-share]') || e.target.id === 'shareModal') $('#shareModal').hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#shareModal').hidden = true; });

/* ---------- خلفية الشاشة ---------- */
const BGD = { mode: 'none', images: [], video: '', seconds: 8, opacity: 60, blur: 0 };
const bgCur = () => { const c = Object.assign({}, BGD, R.bg_cfg || {}); c.images = [...(c.images || [])]; return c; };
function fillBg() {
  if (!R || bgDraft || busy('#fBg')) return;
  bgW = bgCur(); rBg();
}
function rBg() {
  if (!bgW) return;
  $$('#bgMode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === bgW.mode)));
  $('#bgImgBox').hidden = bgW.mode !== 'image'; $('#bgVidBox').hidden = bgW.mode !== 'video'; $('#bgFx').hidden = bgW.mode === 'none';
  $('#bgThumbs').innerHTML = bgW.images.map((u, i) => `<div><img src="${esc(u)}" alt=""><button type="button" data-act="bgrm" data-i="${i}" aria-label="${esc(t('delete'))}">${I('x')}</button></div>`).join('');
  $('#bgSec').value = String(bgW.seconds || 8);
  $('#bgOp').value = bgW.opacity; $('#bgOpV').textContent = bgW.opacity + '%';
  $('#bgBl').value = bgW.blur; $('#bgBlV').textContent = bgW.blur + ' px';
  $('#bgVidNow').textContent = bgW.video ? t('bgVidSet') : t('bgVidNone');
}
function bgLive() { bgDraft = { ...bgW, images: [...bgW.images] }; rBg(); rPv(); }
$('#bgMode').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b || !bgW) return; bgW.mode = b.dataset.mode; bgLive(); });
$('#bgSec').addEventListener('change', e => { bgW.seconds = Number(e.target.value); bgLive(); });
$('#bgOp').addEventListener('input', e => { bgW.opacity = Number(e.target.value); bgLive(); });
$('#bgBl').addEventListener('input', e => { bgW.blur = Number(e.target.value); bgLive(); });
$('#bgImgs').addEventListener('change', async e => {
  const files = [...e.target.files].slice(0, 12); if (!files.length) return; const btn = $('#bgSave'); btn.disabled = true;
  try { for (let i = 0; i < files.length; i++) { btn.textContent = t('uploadingN', i + 1, files.length); bgW.images.push(await upImg(files[i], 1920)); bgLive(); } }
  catch (err) { toast(errMsg(err)); } finally { btn.disabled = false; btn.textContent = t('saveBg'); e.target.value = ''; }
});
$('#bgVid').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  if (f.size > VMAX) { e.target.value = ''; return toast(t('vidTooBig', VMAX / 1e6)); }
  const btn = $('#bgSave'); btn.disabled = true; btn.textContent = t('uploadingVid', Math.ceil(f.size / 1e6));
  try {
    const ext = /webm/.test(f.type) ? 'webm' : 'mp4';
    bgW.video = await putMedia(f, 'bg', ext, f.type || 'video/mp4'); bgW.mode = 'video'; bgLive();
  } catch (err) { toast(errMsg(err)); } finally { btn.disabled = false; btn.textContent = t('saveBg'); e.target.value = ''; }
});
$('#bgReset').onclick = () => { bgDraft = null; fillBg(); rPv(); };
$('#fBg').addEventListener('submit', async e => { e.preventDefault();
  if (bgW.mode === 'image' && !bgW.images.length) return toast(t('bgNeedImg'));
  if (bgW.mode === 'video' && !bgW.video) return toast(t('bgNeedVid'));
  if (await act(() => updR({ bg_cfg: bgW }), t('bgSaved'))) { bgDraft = null; fillBg(); rPv(); } });

/* ---------- مسح رمز QR بالكاميرا ---------- */
function codeFrom(txt) { const m = String(txt || '').match(/link-(\d{6})/) || String(txt || '').trim().match(/^(\d{6})$/); return m ? m[1] : null; }
function loadJsQR() { return window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); }
async function openScan() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast(t('noCamera'));
  $('#scanMsg').textContent = t('scanHint'); $('#scanModal').hidden = false;
  try { scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
  catch (e) { closeScan(); return toast(t('camDenied')); }
  const v = $('#scanVid'); v.srcObject = scanStream; await v.play().catch(() => {});
  let det = null; if ('BarcodeDetector' in window) { try { det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) {} }
  if (!det) { try { await loadJsQR(); } catch (e) { closeScan(); return toast(t('eNet')); } }
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), id = ++scanLoop;
  const tick = async () => {
    if (id !== scanLoop || !scanStream) return;
    let txt = null;
    if (v.readyState >= 2) {
      try {
        if (det) { const r = await det.detect(v); if (r[0]) txt = r[0].rawValue; }
        else { const w = 480, h = Math.round(w * v.videoHeight / v.videoWidth) || 480; c.width = w; c.height = h; x.drawImage(v, 0, 0, w, h); const r = jsQR(x.getImageData(0, 0, w, h).data, w, h); if (r) txt = r.data; }
      } catch (e) {}
    }
    if (txt) { const code = codeFrom(txt); if (code) { closeScan(); nav('screens'); $('#lCode').value = code; if (navigator.vibrate) navigator.vibrate(60); toast(t('codeReady')); $('#lName').focus(); return; } $('#scanMsg').textContent = t('notTvQr'); }
    setTimeout(tick, 220);
  };
  tick();
}
function closeScan() { scanLoop++; $('#scanModal').hidden = true; if (scanStream) { scanStream.getTracks().forEach(tr => tr.stop()); scanStream = null; } $('#scanVid').srcObject = null; }
document.addEventListener('click', e => { if (e.target.closest('[data-close-scan]') || e.target.id === 'scanModal') closeScan(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#scanModal').hidden) closeScan(); });

/* ---------- مينيو تجريبي ---------- */
async function demo() {
  const fr = U.lang === 'fr';
  const cats = fr ? [['Petit-déjeuner', '07:00', '11:30'], ['Plats', '12:00', '23:30'], ['Boissons', null, null], ['Desserts', null, null]] : [['الفطور', '07:00', '11:30'], ['الأطباق الرئيسية', '12:00', '23:30'], ['المشروبات', null, null], ['الحلويات', null, null]];
  const made = await q(sb.from('categories').insert(cats.map(([name, t_from, t_to], i) => ({ restaurant_id: R.id, name, t_from, t_to, ord: i }))).select());
  const id = i => made.find(c => c.name === cats[i][0]).id;
  const it = fr ? [[0, 'Petit-déjeuner marocain', 35, 'Msemen, baghrir, huile d’olive, miel, thé', true], [0, 'Msemen au miel', 12], [0, 'Baghrir et amlou', 15],
    [1, 'Tajine poulet citron olives', 55, '', true], [1, 'Tajine viande aux pruneaux', 75], [1, 'Couscous aux sept légumes', 60, 'Chaque vendredi'], [1, 'Friture de poissons', 80],
    [2, 'Thé à la menthe', 10], [2, 'Café nous-nous', 12], [2, 'Jus d’orange frais', 15], [2, 'Jus d’avocat aux fruits secs', 22, '', true], [3, 'Cornes de gazelle (4)', 20], [3, 'Salade de fruits', 18]]
    : [[0, 'فطور مغربي كامل', 35, 'مسمن، بغرير، زيت زيتون، عسل، أتاي', true], [0, 'مسمن بالعسل', 12], [0, 'بغرير وأملو', 15],
    [1, 'طاجين الدجاج بالليمون والزيتون', 55, '', true], [1, 'طاجين اللحم بالبرقوق', 75], [1, 'كسكس سبع خضاري', 60, 'كل يوم جمعة'], [1, 'سمك مقلي مشكّل', 80],
    [2, 'أتاي بالنعناع', 10], [2, 'قهوة نص نص', 12], [2, 'عصير برتقال طبيعي', 15], [2, 'عصير أفوكا بالفواكه الجافة', 22, '', true], [3, 'كعب غزال (4 قطع)', 20], [3, 'سلطة فواكه', 18]];
  await q(sb.from('items').insert(it.map(([c, name, price, description, featured], i) => ({ restaurant_id: R.id, category_id: id(c), name, price, description: description || '', featured: !!featured, ord: i }))));
  if (FE.offers) await q(sb.from('offers').insert(fr ? [
    { restaurant_id: R.id, title: 'Offre famille', note: '2 tajines + 4 boissons + salade', price: 160, old_price: 190, ord: 0 },
    { restaurant_id: R.id, title: 'Petit-déj + jus', note: 'Tous les jours avant 11h30', price: 39, old_price: 47, t_from: '07:00', t_to: '11:30', ord: 1 }] : [
    { restaurant_id: R.id, title: 'عرض العائلة', note: '2 طاجين + 4 مشروبات + سلطة', price: 160, old_price: 190, ord: 0 },
    { restaurant_id: R.id, title: 'فطور الصباح + عصير', note: 'كل يوم قبل 11:30', price: 39, old_price: 47, t_from: '07:00', t_to: '11:30', ord: 1 }]));
}

/* ---------- البدء ---------- */
document.addEventListener('visibilitychange', () => { if (!document.hidden && R && !$('#panel').hidden) load().catch(() => {}); });
setInterval(() => { if (R && !document.hidden && !$('#panel').hidden) load().catch(() => {}); }, 60000);
U.setLang(U.lang); buildStatic(); placePv('#pvSlotHome'); capInit();
sb.auth.getSession().then(({ data }) => { if (!user) { user = data.session ? data.session.user : null; start(); } });
}
