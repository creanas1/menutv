/* MenuTV — رسم شاشة التلفاز (مشترك بين tv.html ومعاينة لوحة التحكم) */
(function () {
  const MONTHS = ['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];
  const DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => { const n = Number(v); return v === '' || v == null || !isFinite(n) ? '' : (n % 1 ? n.toFixed(2) : String(n)); };
  const hm = s => { if (!s) return null; const [a, b] = String(s).split(':').map(Number); return a * 60 + (b || 0); };
  function inTime(f, t) { const a = hm(f), b = hm(t); if (a == null || b == null) return true; const d = new Date(), n = d.getHours() * 60 + d.getMinutes(); return a <= b ? (n >= a && n < b) : (n >= a || n < b); }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  const inDate = (f, t) => { const x = today(); return (!f || x >= f) && (!t || x <= t); };
  const inDays = d => !d || !d.length || d.includes(new Date().getDay());
  const fd = s => { if (!s) return ''; const [y, m, d] = String(s).split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
  const clock = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const imgOk = u => typeof u === 'string' && /^https:\/\//.test(u);
  function qrSvg(u) {
    if (typeof qrcode !== 'function' || !/^https?:\/\//.test(u || '')) return '';
    try { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 4, margin: 1, scalable: true }); } catch (e) { return ''; }
  }
  const offerLive = o => o.active !== false && inDate(o.d_from, o.d_to) && inTime(o.t_from, o.t_to) && inDays(o.days);
  const ORIENT = [['landscape','أفقي (عادي)'],['portrait','عمودي: التلفاز مضبوط عمودياً من إعداداته'],['rot90','عمودي: دوّر الصورة يميناً'],['rot270','عمودي: دوّر الصورة يساراً']];
  const HTML_CACHE = {};
  const KINDS = [['split','المينيو + العروض'],['menu','المينيو كامل'],['offers','العروض فقط'],['ready','الطلبات الجاهزة'],['html','صفحة HTML']];

  /* opt.skew: فرق ساعة الخادم بالميلي ثانية */
  function createTV(root, opt) {
    opt = opt || {};
    let D = null, pg = 0, sl = 0, mt = 0, ot = 0, npg = 1, ticks = 0, si = 0, stt = 0, frameKey = '';
    const steps = () => { const s = D.screen, p = (s.playlist || []).filter(x => x && x.kind); return p.length ? p : [{ kind: s.layout || 'split', page_id: s.page_id, seconds: 0 }]; };
    const step = () => { const a = steps(); return a[si % a.length]; };
    const portrait = () => !!(D && D.screen && D.screen.orientation && D.screen.orientation !== 'landscape');
    const offersNow = () => (D.offers || []).filter(offerLive);
    const alertOn = () => { const r = D.restaurant; if (!r.alert_text) return false; if (!r.alert_until) return true; return new Date(r.alert_until).getTime() > Date.now() + (opt.skew || 0); };
    function groups() {
      const s = D.screen; let c = (D.categories || []).filter(x => inTime(x.t_from, x.t_to));
      if (s.category_ids && s.category_ids.length) c = c.filter(x => s.category_ids.includes(x.id));
      return c.map(c => ({ c, items: (D.items || []).filter(i => i.category_id === c.id) })).filter(g => g.items.length);
    }
    function pages(gs, cap) {
      const out = []; let cu = [], n = 0;
      for (const g of gs) { const u = 1.7 + g.items.reduce((a, i) => a + (i.description ? 1.6 : 1), 0); if (n + u > cap && cu.length) { out.push(cu); cu = []; n = 0; } cu.push(g); n += u; }
      if (cu.length) out.push(cu); return out;
    }
    const dots = (n, k) => n > 1 ? `<div class="dots">${Array.from({ length: n }, (_, i) => `<span class="${i === k ? 'on' : ''}"></span>`).join('')}</div>` : '';
    function menuHTML(cols, cap) {
      const ps = pages(groups(), cap); npg = ps.length || 1;
      if (!ps.length) return `<div class="tvmsg">لا توجد أصناف معروضة في هذا الوقت</div>`;
      const k = pg % ps.length;
      return `<div class="mcols" style="--cols:${cols}">${ps[k].map(g => `<section class="mcat"><h2>${esc(g.c.name)}</h2><ul>${g.items.map(i => `<li class="${i.available === false ? 'out' : ''}"><span class="nm">${esc(i.name)}${i.available === false ? '<span class="so">نفد</span>' : i.featured ? '<em>مميز</em>' : ''}</span><i></i><span class="pr">${esc(money(i.price))}</span>${i.description ? `<small>${esc(i.description)}</small>` : ''}</li>`).join('')}</ul></section>`).join('')}</div>${dots(ps.length, k)}`;
    }
    function offerHTML() {
      const of = offersNow(); if (!of.length) return `<div class="tvmsg">لا توجد عروض في هذا الوقت</div>`;
      const o = of[sl % of.length], im = imgOk(o.image_url), cur = D.restaurant.currency || 'درهم';
      return `<div class="off ${im ? 'hasimg' : ''}">${im ? `<img src="${esc(o.image_url)}" alt="">` : ''}<div class="offt"><span class="tag">عرض</span><h2>${esc(o.title)}</h2>${o.note ? `<p>${esc(o.note)}</p>` : ''}${o.price != null && o.price !== '' ? `<div class="pp"><b>${esc(money(o.price))} <small>${esc(cur)}</small></b>${o.old_price ? `<s>${esc(money(o.old_price))}</s>` : ''}</div>` : ''}${o.t_from && o.t_to ? `<span class="when">من ${esc(o.t_from)} إلى ${esc(o.t_to)}</span>` : ''}</div>${dots(of.length, sl % of.length)}</div>`;
    }
    function readyHTML() {
      const n = (D.restaurant.ready_nums || []).slice(-12);
      return `<div class="ready"><h2>الطلبات الجاهزة</h2>${n.length ? `<div class="rg">${n.map((x, i) => `<b class="${i === n.length - 1 ? 'new' : ''}">${esc(x)}</b>`).join('')}</div>` : '<p class="tvmsg" style="height:auto">لا توجد طلبات جاهزة الآن</p>'}</div>`;
    }
    const logo = (r, cls) => imgOk(r.logo_url) ? `<img class="${cls}" src="${esc(r.logo_url)}" alt="">` : `<span class="${cls}">${esc((r.name || 'م').trim().charAt(0))}</span>`;
    function overlay() {
      let ov = root.querySelector('.alertov');
      if (D && D.restaurant && alertOn()) {
        if (!ov) { ov = document.createElement('div'); ov.className = 'alertov'; root.append(ov); }
        const t = D.restaurant.alert_text; if (ov.dataset.t !== t) { ov.dataset.t = t; ov.innerHTML = `<b>تنبيه</b><p>${esc(t)}</p>`; }
      } else if (ov) ov.remove();
    }
    function setShape() {
      const cls = 'tv th-' + (['night', 'saffron', 'tomato'].includes(D.restaurant.theme) ? D.restaurant.theme : 'night') + (portrait() ? ' portrait' : '');
      const rot = (D.screen.orientation === 'rot90' || D.screen.orientation === 'rot270') && !opt.noRotate ? D.screen.orientation : '';
      if (root.className !== cls || (root.dataset.rot || '') !== rot) { root.className = cls; root.dataset.rot = rot; if (root._fit) root._fit(); if (opt.onShape) opt.onShape(portrait()); }
    }
    function render() {
      if (!D || !D.screen || !D.restaurant) { root.className = 'tv th-night'; root.innerHTML = '<div class="tvmsg">لا توجد شاشة</div>'; frameKey = ''; return; }
      setShape();
      const r = D.restaurant, s = D.screen, P = portrait();
      if ((s.open_from && s.open_to) && !inTime(s.open_from, s.open_to)) {
        frameKey = '';
        root.innerHTML = `<div class="closed">${logo(r, 'plg')}<h1>${esc(r.name || '')}</h1><p>مغلق الآن · نفتح على الساعة ${esc(s.open_from)}</p></div>`;
        return overlay();
      }
      const st = step(), kind = st.kind || 'split';
      if (kind === 'html') {
        const pgx = (D.pages || []).find(p => p.id === st.page_id);
        const key = pgx ? pgx.id + ':' + (pgx.updated_at || '') + ':' + (pgx.file_url || pgx.html.length) : 'none';
        if (key === frameKey && root.querySelector('iframe, .tvmsg.loading')) return overlay();
        frameKey = key;
        if (!pgx) { root.innerHTML = '<div class="tvmsg">اختر صفحة HTML لهذه الشاشة من لوحة التحكم</div>'; return overlay(); }
        const show = html => {
          if (frameKey !== key) return;
          root.innerHTML = '';
          const f = document.createElement('iframe');
          f.className = 'htmlpage'; f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('referrerpolicy', 'no-referrer'); f.title = pgx.name || 'صفحة';
          f.srcdoc = html; root.append(f); overlay();
        };
        if (pgx.file_url && !pgx.html) {
          if (HTML_CACHE[pgx.file_url]) show(HTML_CACHE[pgx.file_url]);
          else {
            root.innerHTML = '<div class="tvmsg loading">جارٍ تحميل الصفحة…</div>';
            fetch(pgx.file_url).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
              .then(t => { HTML_CACHE[pgx.file_url] = t; show(t); })
              .catch(() => { if (frameKey === key) { frameKey = ''; root.innerHTML = '<div class="tvmsg">تعذّر تحميل الصفحة، سنحاول مرة أخرى…</div>'; } });
          }
        } else show(pgx.html);
        return overlay();
      }
      frameKey = '';
      const q = qrSvg(r.qr_url);
      let body, cls = '';
      if (kind === 'offers') { body = offerHTML(); cls = 'full'; }
      else if (kind === 'ready') body = readyHTML();
      else if (kind === 'split') { const n = r.ready_nums || []; body = `<div class="split"><div>${menuHTML(2, P ? 40 : 26)}</div><div class="sidebox">${offerHTML()}${n.length ? `<div class="rdbar"><small>جاهز:</small> ${n.slice(-4).map(esc).join(' · ')}</div>` : ''}</div></div>`; }
      else { body = menuHTML(P ? 2 : 3, P ? 60 : 40); if (q) cls = 'hasqr'; }
      root.innerHTML = `<header class="tvh">${logo(r, 'lg')}<b>${esc(r.name || '')}</b><span class="tvclock">${clock()}</span></header><main class="tvm ${cls}">${body}${q && kind !== 'split' ? `<div class="qrbox">${q}امسح واطلب</div>` : ''}</main>${r.ticker ? `<footer class="tvf"><div class="tick"><span>${esc(r.ticker)}</span></div></footer>` : ''}`;
      overlay();
    }
    setInterval(() => {
      if (!D || !D.screen) return;
      const k = root.querySelector('.tvclock'); if (k) k.textContent = clock();
      let rr = false; const all = steps(), st = all[si % all.length], kind = st.kind || 'split';
      if (all.length > 1 && ++stt >= (Number(st.seconds) || 20)) { stt = 0; si++; pg = sl = mt = ot = 0; rr = true; }
      else {
        if ((kind === 'menu' || kind === 'split') && npg > 1 && ++mt >= 12) { mt = 0; pg++; rr = true; }
        if (kind === 'offers' || kind === 'split') { const of = offersNow(); if (of.length > 1) { const o = of[sl % of.length]; if (++ot >= (Number(o.duration) || 8)) { ot = 0; sl++; rr = true; } } }
      }
      if (++ticks >= 30) { ticks = 0; rr = true; }
      if (rr) render(); else overlay();
    }, 1000);
    return { set(d, reset) { if (reset) { pg = sl = mt = ot = si = stt = 0; frameKey = ''; } D = d; render(); }, render, get portrait() { return portrait(); } };
  }

  function fit(stage, tv) {
    const go = () => {
      const W = stage.clientWidth, H = stage.clientHeight, w = tv.offsetWidth || 1920, h = tv.offsetHeight || 1080, r = tv.dataset.rot;
      if (r) { const k = Math.min(W / h, H / w) || 0; tv.style.transform = r === 'rot90' ? `translate(${(W - h * k) / 2 + h * k}px,${(H - w * k) / 2}px) rotate(90deg) scale(${k})` : `translate(${(W - h * k) / 2}px,${(H - w * k) / 2 + w * k}px) rotate(-90deg) scale(${k})`; return; }
      const k = Math.min(W / w, H / h) || 0; tv.style.transform = `translate(${(W - w * k) / 2}px,${(H - h * k) / 2}px) scale(${k})`;
    };
    tv._fit = go; new ResizeObserver(go).observe(stage); go();
  }

  window.MTV = { createTV, fit, esc, money, inTime, inDate, inDays, fd, clock, imgOk, qrSvg, offerLive, KINDS, DAYS, ORIENT };
})();
