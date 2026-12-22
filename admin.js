/* Creanas TV — لوحة المدير */
{
UI.dict({
  goLogin: ['الذهاب إلى صفحة الدخول', 'Aller à la connexion'], needLogin: ['سجّل الدخول أولاً بحساب المدير.', 'Connectez-vous avec un compte administrateur.'], notAdmin: ['هذا الحساب ({0}) ليس حساب مدير.', 'Ce compte ({0}) n’est pas administrateur.'],
  aHome: ['نظرة عامة', 'Vue d’ensemble'], aAccounts: ['الحسابات', 'Comptes'], aFeatures: ['الخصائص', 'Fonctionnalités'], aSettings: ['إعدادات المنصة', 'Réglages plateforme'],
  gPlatform: ['المنصة', 'Plateforme'], myPanel: ['لوحة مطعمي', 'Mon restaurant'], refresh: ['تحديث', 'Actualiser'],
  stAll: ['كل الحسابات', 'Comptes'], stPending: ['بانتظار الموافقة', 'En attente'], stActive: ['مفعّلة', 'Actifs'], stScr: ['شاشات متصلة الآن', 'Écrans en ligne'],
  pendingT: ['طلبات بانتظار موافقتك', 'Demandes à valider'], pendingSub: ['كل حساب جديد يبقى هنا حتى توافق عليه.', 'Chaque nouveau compte attend votre validation.'], noPending: ['لا توجد طلبات جديدة.', 'Aucune demande.'],
  expiringT: ['اشتراكات تنتهي قريباً', 'Abonnements bientôt expirés'], expiringSub: ['خلال 14 يوماً أو منتهية.', 'Dans les 14 jours ou expirés.'], noExpiring: ['لا شيء الآن.', 'Rien pour l’instant.'],
  fAll: ['الكل', 'Tous'], st_pending: ['بانتظار الموافقة', 'En attente'], st_active: ['مفعّل', 'Actif'], st_suspended: ['موقوف', 'Suspendu'], st_expired: ['منتهي', 'Expiré'],
  searchPh: ['ابحث بالبريد أو اسم المطعم', 'Rechercher (e-mail, restaurant)'], noName: ['بدون اسم', 'Sans nom'], admin: ['مدير', 'Admin'], noAcc: ['لا توجد حسابات هنا.', 'Aucun compte.'],
  hAcc: ['الحساب', 'Compte'], hUse: ['الاستعمال', 'Utilisation'], hScr: ['الشاشات', 'Écrans'], hStatus: ['الحالة', 'Statut'],
  scrOf: ['{0} / {1}', '{0} / {1}'], approve: ['موافقة', 'Valider'], open: ['فتح', 'Ouvrir'],
  featSub: ['أوقف خاصية هنا فتختفي من كل لوحات المطاعم وشاشاتها. ويمكنك تخصيصها لكل حساب من صفحته.', 'Désactivez une fonctionnalité pour tous les restaurants. Ajustable par compte.'],
  setSub: ['إعدادات تسري على كل الحسابات.', 'Réglages appliqués à tous les comptes.'],
  sSign: ['قبول تسجيلات جديدة', 'Accepter les inscriptions'], sSignH: ['كل حساب جديد يبقى «بانتظار الموافقة» حتى توافق عليه.', 'Chaque compte reste « en attente » jusqu’à validation.'],
  sQr: ['رمز QR في شاشة الربط', 'QR sur l’écran d’association'], sQrH: ['إذا أطفأته يظهر الرمز من 6 أرقام فقط.', 'Sinon, seul le code à 6 chiffres s’affiche.'],
  sMax: ['الحد الافتراضي للشاشات', 'Écrans par défaut'], sMaxH: ['لكل حساب لم تحدد له حداً خاصاً.', 'Pour les comptes sans limite propre.'],
  announce: ['إعلان في كل لوحات التحكم', 'Annonce dans tous les panneaux'], announcePh: ['مثال: صيانة الليلة من 02:00 إلى 03:00', 'Ex. : maintenance cette nuit 02:00–03:00'], announceH: ['اتركه فارغاً لإخفائه.', 'Laissez vide pour masquer.'],
  aStatus: ['حالة الحساب', 'Statut du compte'], aInfo: ['معلومات', 'Infos'], aEmail: ['البريد', 'E-mail'], aSince: ['سجّل في', 'Inscrit le'], aLast: ['آخر دخول', 'Dernière connexion'],
  aUse: ['المحتوى', 'Contenu'], useTxt: ['{0} صنف · {1} عرض · {2} صفحة', '{0} articles · {1} offres · {2} pages'],
  aLimits: ['الحدود والاشتراك', 'Limites et abonnement'], maxScr: ['أقصى عدد للشاشات', 'Écrans max'], maxPh: ['الافتراضي ({0})', 'Défaut ({0})'], expiresAt: ['ينتهي الاشتراك في', 'Fin d’abonnement'],
  m1: ['+ شهر', '+ 1 mois'], m12: ['+ سنة', '+ 1 an'], noEnd: ['بدون انتهاء', 'Sans fin'],
  aFeat: ['خصائص هذا الحساب', 'Fonctionnalités du compte'], aFeatH: ['«عام» يتبع إعداد المنصة.', '« Global » suit le réglage plateforme.'], fGlobal: ['عام', 'Global'], fOn: ['مفعّل', 'Activé'], fOff: ['موقوف', 'Désactivé'],
  aNote: ['ملاحظة داخلية', 'Note interne'], notePh: ['رقم الهاتف، طريقة الدفع…', 'Téléphone, paiement…'], makeAdmin: ['صلاحيات المدير', 'Droits administrateur'],
  mfaSetupT: ['فعّل التحقق بخطوتين', 'Activez la double authentification'],
  mfaSetupL: ['لوحة المدير محمية برمز إضافي. امسح هذا الرمز بتطبيق Google Authenticator أو Microsoft Authenticator، ثم اكتب الرقم المكوّن من 6 أرقام.', 'Scannez ce QR avec Google Authenticator ou Microsoft Authenticator, puis saisissez le code à 6 chiffres.'],
  mfaSecretL: ['أو أدخل هذا المفتاح يدوياً في التطبيق. احتفظ به في مكان آمن: ستحتاجه إن غيّرت هاتفك.', 'Ou saisissez cette clé manuellement. Conservez-la en lieu sûr.'],
  mfaT: ['التحقق بخطوتين', 'Double authentification'], mfaL: ['اكتب الرمز الظاهر الآن في تطبيق المصادقة على هاتفك.', 'Saisissez le code affiché dans votre application d’authentification.'],
  mfaCode: ['الرمز (6 أرقام)', 'Code (6 chiffres)'], mfaVerify: ['تحقّق', 'Vérifier'], mfaBad: ['الرمز غير صحيح أو انتهى وقته. جرّب الرمز الجديد.', 'Code incorrect ou expiré.'],
  delAcc: ['حذف الحساب', 'Supprimer le compte'], accDeleted: ['حُذف الحساب وكل بياناته', 'Compte supprimé'], never: ['لم يدخل بعد', 'Jamais'], loadErr: ['تعذّر تحميل الحسابات', 'Chargement impossible']
});
const CFG = window.MTV_CONFIG, U = UI, t = U.t, I = U.I, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
let me = null, rows = [], SET = {}, filter = 'all', view = 'home', cur = null, draft = null;
const LOC = () => U.lang === 'fr' ? 'fr-FR' : 'ar-MA';
const day = x => x ? new Date(x).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const isExp = r => r.status === 'active' && r.expires_at && new Date(r.expires_at) <= new Date();
const stOf = r => isExp(r) ? 'expired' : r.status;
const pill = s => `<span class="pill ${s === 'active' ? 'ok' : s === 'pending' ? 'warn' : 'bad'}">${esc(t('st_' + s))}</span>`;
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 3500); }
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
const fail = err => toast(t('eGeneric') + ': ' + (err.message || err));
function show(id) { ['boot', 'noauth', 'mfa', 'app'].forEach(x => $('#' + x).hidden = x !== id); }
function ago(x) { if (!x) return t('never'); return new Date(x).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
function armed(b) { if (b.dataset.armed) return true; b.dataset.armed = '1'; const h = b.innerHTML; b.textContent = t('confirmAgain'); b.classList.add('warn'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.innerHTML = h; b.classList.remove('warn'); } }, 3500); return false; }
const av = r => r.logo_url ? `<span class="av"><img src="${esc(r.logo_url)}" alt=""></span>` : `<span class="av">${esc((r.name || r.wanted_name || r.email || '?').trim().charAt(0))}</span>`;

async function load() {
  [rows, SET] = await Promise.all([q(sb.rpc('admin_list')), q(sb.rpc('public_settings'))]);
  render();
}
function render() {
  const c = k => rows.filter(r => stOf(r) === k).length;
  const online = rows.reduce((a, r) => a + Number(r.online || 0), 0), screens = rows.reduce((a, r) => a + Number(r.screens || 0), 0);
  $('#stats').innerHTML = [[rows.length, t('stAll')], [c('pending'), t('stPending')], [c('active'), t('stActive')], [online + ' / ' + screens, t('stScr')]].map(([n, l]) => `<div class="stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('');
  $('#pendCnt').hidden = !c('pending'); $('#pendCnt').textContent = c('pending');
  const mini = list => list.length ? `<div class="tbl">${list.map(rowHtml).join('')}</div>` : '';
  const pend = rows.filter(r => r.status === 'pending');
  $('#pendList').innerHTML = mini(pend) || `<p class="muted">${esc(t('noPending'))}</p>`;
  const soon = rows.filter(r => r.status === 'active' && r.expires_at && new Date(r.expires_at) - Date.now() < 14 * 864e5);
  $('#expList').innerHTML = mini(soon) || `<p class="muted">${esc(t('noExpiring'))}</p>`;
  const term = $('#q').value.trim().toLowerCase();
  const list = rows.filter(r => (filter === 'all' || stOf(r) === filter) && (!term || (r.email + ' ' + (r.name || '') + ' ' + (r.wanted_name || '')).toLowerCase().includes(term)));
  $('#list').innerHTML = `<div class="row thead"><span>${esc(t('hAcc'))}</span><span>${esc(t('hUse'))}</span><span>${esc(t('hScr'))}</span><span>${esc(t('hStatus'))}</span><span></span></div>` + (list.length ? list.map(rowHtml).join('') : `<p class="empty">${esc(t('noAcc'))}</p>`);
  if (!document.activeElement || !$('#fSet').contains(document.activeElement)) { $('#sQr').checked = SET.pair_qr !== false; $('#sSign').checked = SET.signup_open !== false; $('#sMax').value = SET.default_max_screens ?? 3; $('#sAnn').value = SET.announce || ''; }
  if (!document.activeElement || !$('#fFeat').contains(document.activeElement)) rFeat();
}
function rowHtml(r) {
  const s = stOf(r), lim = r.max_screens ?? SET.default_max_screens;
  return `<div class="row" data-u="${esc(r.user_id)}" tabindex="0" role="button"><div class="who">${av(r)}<div><b>${esc(r.name || r.wanted_name || t('noName'))}${r.admin ? ` <span class="pill">${esc(t('admin'))}</span>` : ''}</b><small>${esc(r.email)}</small></div></div>
    <span class="c">${esc(t('useTxt', r.items || 0, r.offers || 0, r.pages || 0))}</span><span class="c">${esc(t('scrOf', r.screens || 0, lim ?? '∞'))}</span><span>${pill(s)}</span>
    <span>${s === 'pending' ? `<button type="button" class="btn sm pri" data-approve="${esc(r.user_id)}">${I('check')}${esc(t('approve'))}</button>` : ''}</span></div>`;
}
function rFeat() {
  const g = SET.features || {};
  $('#featList').innerHTML = U.FEATURES.map(([k, ar, fr, dar, dfr]) => `<div class="frow"><div><b>${esc(U.lang === 'fr' ? fr : ar)}</b><small>${esc(U.lang === 'fr' ? dfr : dar)}</small></div><label class="sw"><input type="checkbox" class="gf" value="${k}"${g[k] === false ? '' : ' checked'}><i></i></label></div>`).join('');
}

/* ---------- درج الحساب ---------- */
function openAcc(uid) {
  const r = rows.find(x => x.user_id === uid); if (!r) return;
  cur = uid; draft = { status: r.status, max_screens: r.max_screens ?? '', expires_at: r.expires_at ? r.expires_at.slice(0, 10) : '', features: { ...(r.features || {}) }, note: r.note || '', admin: !!r.admin };
  $('#accTitle').textContent = r.name || r.wanted_name || r.email;
  rAcc(); $('#dAcc').hidden = false;
}
function rAcc() {
  const r = rows.find(x => x.user_id === cur); if (!r) return;
  const self = r.user_id === me.id, d = draft, g = SET.features || {};
  const seg = (name, val, items) => `<div class="seg" role="group">${items.map(([v, l]) => `<button type="button" data-seg="${name}" data-v="${v}" aria-pressed="${val === v}">${esc(l)}</button>`).join('')}</div>`;
  $('#accBody').innerHTML = `
    <div class="kv"><span>${esc(t('aEmail'))}</span><b>${esc(r.email)}</b><span>${esc(t('aSince'))}</span><b>${esc(day(r.created_at))}</b><span>${esc(t('aLast'))}</span><b>${esc(ago(r.last_sign_in_at))}</b><span>${esc(t('aUse'))}</span><b>${esc(t('useTxt', r.items || 0, r.offers || 0, r.pages || 0))}</b><span>${esc(t('hScr'))}</span><b>${esc(t('scrOf', r.screens || 0, r.online || 0))} ${esc(t('online'))}</b></div>
    <div class="sec"><h4>${esc(t('aStatus'))}</h4>${self ? pill(r.status) : seg('status', d.status, [['pending', t('st_pending')], ['active', t('st_active')], ['suspended', t('st_suspended')]])}</div>
    <div class="sec"><h4>${esc(t('aLimits'))}</h4><div class="fields">
      <label class="f"><span>${esc(t('maxScr'))}</span><input type="number" min="0" max="999" id="aMax" value="${esc(d.max_screens)}" placeholder="${esc(t('maxPh', SET.default_max_screens ?? 3))}"></label>
      <label class="f"><span>${esc(t('expiresAt'))}</span><input type="date" id="aExp" value="${esc(d.expires_at)}"></label>
      <div class="acts"><button type="button" class="btn sm" data-ext="1">${esc(t('m1'))}</button><button type="button" class="btn sm" data-ext="12">${esc(t('m12'))}</button><button type="button" class="btn sm ghost" data-ext="0">${esc(t('noEnd'))}</button></div>
    </div></div>
    <div class="sec"><h4>${esc(t('aFeat'))}</h4><p class="note">${esc(t('aFeatH'))}</p><div class="ftable">${U.FEATURES.map(([k, ar, fr]) => { const v = d.features[k] === true ? 'on' : d.features[k] === false ? 'off' : 'g'; return `<div class="frow"><div><b>${esc(U.lang === 'fr' ? fr : ar)}</b><small>${esc(t('fGlobal'))}: ${esc(t(g[k] === false ? 'fOff' : 'fOn'))}</small></div>${seg('f:' + k, v, [['g', t('fGlobal')], ['on', t('fOn')], ['off', t('fOff')]])}</div>`; }).join('')}</div></div>
    <div class="sec"><label class="f"><span>${esc(t('aNote'))}</span><textarea id="aNote" rows="3" placeholder="${esc(t('notePh'))}">${esc(d.note)}</textarea></label></div>
    ${self ? '' : `<div class="sec"><label class="sw"><input type="checkbox" id="aAdm"${d.admin ? ' checked' : ''}><i></i><span>${esc(t('makeAdmin'))}</span></label></div>`}`;
  $('#accDel').hidden = self;
}
const readAcc = () => { if (!cur || $('#dAcc').hidden) return; draft.max_screens = $('#aMax').value; draft.expires_at = $('#aExp').value; draft.note = $('#aNote').value; const a = $('#aAdm'); if (a) draft.admin = a.checked; };
$('#accBody').addEventListener('click', e => {
  const s = e.target.closest('[data-seg]');
  if (s) { readAcc(); const n = s.dataset.seg; if (n === 'status') draft.status = s.dataset.v; else { const k = n.slice(2); if (s.dataset.v === 'g') delete draft.features[k]; else draft.features[k] = s.dataset.v === 'on'; } rAcc(); return; }
  const x = e.target.closest('[data-ext]');
  if (x) { readAcc(); const m = Number(x.dataset.ext); if (!m) draft.expires_at = ''; else { const base = draft.expires_at && new Date(draft.expires_at) > new Date() ? new Date(draft.expires_at) : new Date(); base.setMonth(base.getMonth() + m); draft.expires_at = base.toISOString().slice(0, 10); } rAcc(); }
});
$('#fAcc').addEventListener('submit', async e => { e.preventDefault(); readAcc();
  const r = rows.find(x => x.user_id === cur), b = e.submitter; if (b) b.disabled = true;
  try {
    const p = { max_screens: draft.max_screens === '' ? '' : String(Math.max(0, Number(draft.max_screens) || 0)), expires_at: draft.expires_at ? new Date(draft.expires_at + 'T23:59:59').toISOString() : '', features: draft.features, note: draft.note };
    if (r.user_id !== me.id) p.status = draft.status;
    await q(sb.rpc('admin_update_account', { p_user: cur, p }));
    if (r.user_id !== me.id && draft.admin !== !!r.admin) await q(sb.rpc('admin_make_admin', { p_user: cur, p_on: draft.admin }));
    toast(t('saved')); $('#dAcc').hidden = true; cur = null; await load();
  } catch (err) { fail(err); } finally { if (b) b.disabled = false; }
});
$('#accDel').addEventListener('click', async e => { const b = e.currentTarget; if (!armed(b)) return;
  try { await q(sb.rpc('admin_delete_user', { p_user: cur })); toast(t('accDeleted')); $('#dAcc').hidden = true; cur = null; await load(); } catch (err) { fail(err); } });
document.addEventListener('click', async e => {
  const ap = e.target.closest('[data-approve]');
  if (ap) { e.stopPropagation(); ap.disabled = true; try { await q(sb.rpc('admin_update_account', { p_user: ap.dataset.approve, p: { status: 'active' } })); toast(t('saved')); await load(); } catch (err) { fail(err); ap.disabled = false; } return; }
  const row = e.target.closest('.row[data-u]'); if (row) return openAcc(row.dataset.u);
  if (e.target.closest('[data-close]') || e.target.id === 'dAcc') { $('#dAcc').hidden = true; cur = null; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dAcc').hidden) { $('#dAcc').hidden = true; cur = null; } if (e.key === 'Enter' && e.target.matches('.row[data-u]')) openAcc(e.target.dataset.u); });

/* ---------- الإعدادات ---------- */
$('#fFeat').addEventListener('submit', async e => { e.preventDefault(); const f = {}; $$('.gf').forEach(x => { if (!x.checked) f[x.value] = false; });
  try { await q(sb.rpc('admin_save_settings', { p: { features: f } })); toast(t('saved')); await load(); } catch (err) { fail(err); } });
$('#fSet').addEventListener('submit', async e => { e.preventDefault();
  try { await q(sb.rpc('admin_save_settings', { p: { pair_qr: $('#sQr').checked, signup_open: $('#sSign').checked, default_max_screens: Math.max(1, Number($('#sMax').value) || 3), announce: $('#sAnn').value.trim() } })); toast(t('saved')); await load(); } catch (err) { fail(err); } });
$('#flt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; $$('#flt [data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); });
$('#q').addEventListener('input', render);

/* ---------- التنقل واللغة ---------- */
const VIEWS = ['home', 'accounts', 'features', 'settings'];
function go() {
  view = (location.hash.match(/^#\/(\w+)/) || [])[1]; if (!VIEWS.includes(view)) view = 'home';
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + view));
  $$('#nav a[data-v]').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#vTitle').textContent = t('a' + view[0].toUpperCase() + view.slice(1));
  $('#side').classList.remove('open'); $('#scrim').classList.remove('open');
}
addEventListener('hashchange', go);
$('#burger').onclick = () => { $('#side').classList.add('open'); $('#scrim').classList.add('open'); };
$('#scrim').onclick = () => { $('#side').classList.remove('open'); $('#scrim').classList.remove('open'); };
$('#reload').onclick = () => load().then(() => toast('✓')).catch(fail);
$('#outBtn').onclick = async () => { await sb.auth.signOut(); location.href = 'index.html'; };
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; if (cur) readAcc(); U.setLang(b.dataset.lang); if (me && !$('#app').hidden) { render(); go(); if (cur) rAcc(); } });

/* ---------- التحقق بخطوتين ---------- */
function mfa() {
  return new Promise(async done => {
    try { const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); if (data && data.currentLevel === 'aal2') return done(true); } catch (e) {}
    let fid = null, setup = false;
    try {
      const { data: fl, error } = await sb.auth.mfa.listFactors(); if (error) throw error;
      const ver = (fl.totp || []).find(f => f.status === 'verified');
      if (ver) fid = ver.id;
      else {
        for (const f of (fl.all || [])) if (f.status !== 'verified') await sb.auth.mfa.unenroll({ factorId: f.id });
        const { data: en, error: e2 } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Creanas TV Admin' }); if (e2) throw e2;
        fid = en.id; setup = true;
        const img = new Image(); img.src = en.totp.qr_code; img.alt = 'QR'; img.style.width = '200px'; $('#mfaQr').replaceChildren(img);
        $('#mfaSecret').textContent = en.totp.secret;
      }
    } catch (e) { fail(e); $('#naMsg').textContent = String(e.message || e); show('noauth'); return done(false); }
    $('#mfaSetup').hidden = !setup;
    $('#mfaTitle').textContent = t(setup ? 'mfaSetupT' : 'mfaT'); $('#mfaLead').textContent = t(setup ? 'mfaSetupL' : 'mfaL');
    show('mfa'); setTimeout(() => $('#mfaCode').focus(), 50);
    $('#mfaOut').onclick = async () => { await sb.auth.signOut(); location.href = 'index.html'; };
    $('#fMfa').onsubmit = async e => {
      e.preventDefault(); const b = e.submitter; if (b) b.disabled = true; const m = $('#mfaMsg');
      try { const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: fid, code: $('#mfaCode').value.replace(/\D/g, '') }); if (error) throw error; done(true); }
      catch (err) { m.textContent = t('mfaBad'); m.className = 'msg on err'; $('#mfaCode').select(); }
      finally { if (b) b.disabled = false; }
    };
  });
}

(async () => {
  U.setLang(U.lang);
  const { data } = await sb.auth.getSession();
  me = data.session ? data.session.user : null;
  if (!me) { $('#naMsg').textContent = t('needLogin'); return show('noauth'); }
  let ok = false; try { ok = await q(sb.rpc('admin_member')); } catch (e) {}
  if (!ok) { $('#naMsg').textContent = t('notAdmin', me.email); return show('noauth'); }
  if (!(await mfa())) return;
  $('#who').textContent = me.email; show('app'); go();
  try { await load(); } catch (e) { toast(t('loadErr')); }
  setInterval(() => { if (!document.hidden && $('#dAcc').hidden) load().catch(() => {}); }, 30000);
})();
}
