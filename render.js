/* Creanas TV — رسم شاشة التلفاز (مشترك بين tv.html ومعاينة لوحة التحكم) */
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
  /* تخزين الوسائط على جهاز التلفاز: الفيديو يُحمَّل مرة واحدة ثم يُشغَّل من الذاكرة المحلية بلا استهلاك للإنترنت */
  const MC = 'ctv-media-v1', BLOBS = {}, PENDING = {};
  const isMedia = u => /^https:\/\//.test(u || '');
  const CLD_T = 'c_limit,w_1920,h_1920/f_mp4,vc_h264,q_auto';
  /* فيديو Cloudinary: نطلب نسخة H.264 MP4 التي تعمل في كل أجهزة التلفاز (تُحضَّر عند الرفع) */
  const cld = u => { const m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(v\d+\/.+?)(\.\w+)?$/.exec(u || ''); return m ? m[1] + CLD_T + '/' + m[2] + '.mp4' : u; };
  async function cacheGet(url) {
    if (!('caches' in window)) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r; }
    const c = await caches.open(MC);
    let r = await c.match(url);
    if (!r) {
      const net = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (!net.ok) throw new Error(net.status);
      try { await c.put(url, net.clone()); } catch (e) {}
      r = net;
      try { const ks = await c.keys(); if (ks.length > 8) for (const k of ks.slice(0, ks.length - 8)) if (k.url !== url) await c.delete(k); } catch (e) {}
    }
    return r;
  }
  function mediaUrl(url) {
    if (!isMedia(url)) return Promise.resolve(url);
    url = cld(url);
    if (BLOBS[url]) return Promise.resolve(BLOBS[url]);
    if (!PENDING[url]) PENDING[url] = cacheGet(url).then(r => r.blob()).then(b => (BLOBS[url] = URL.createObjectURL(b))).catch(() => url).finally(() => { delete PENDING[url]; });
    return PENDING[url];
  }
  const cachedText = url => cacheGet(url).then(r => r.text());
  const VMARK = /<!--ctv-video (\{.*?\})-->/;
  const vidOf = html => { const m = (html || '').match(VMARK); try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; } };
  /* نصوص الشاشة بالعربية والفرنسية */
  const TT = {
    ar: { noItems: 'لا توجد أصناف معروضة في هذا الوقت', noOffers: 'لا توجد عروض في هذا الوقت', offer: 'عرض', sold: 'نفد', star: 'مميز', from: 'من', to: 'إلى',
      ready: 'الطلبات الجاهزة', noReady: 'لا توجد طلبات جاهزة الآن', readyShort: 'جاهز:', scan: 'امسح واطلب', closed: 'مغلق الآن · نفتح على الساعة',
      paused: 'هذه الشاشة متوقفة مؤقتاً', pending: 'الحساب بانتظار التفعيل', expired: 'انتهى الاشتراك', alert: 'تنبيه', chooseHtml: 'اختر صفحة HTML لهذه الشاشة من لوحة التحكم',
      loading: 'جارٍ تحميل الصفحة…', loadErr: 'تعذّر تحميل الصفحة، سنحاول مرة أخرى…', noScreen: 'لا توجد شاشة', cur: 'درهم' },
    fr: { noItems: 'Aucun article à afficher pour le moment', noOffers: 'Aucune offre pour le moment', offer: 'Offre', sold: 'Épuisé', star: 'Top', from: 'De', to: 'à',
      ready: 'Commandes prêtes', noReady: 'Aucune commande prête', readyShort: 'Prêt :', scan: 'Scannez pour commander', closed: 'Fermé · Ouverture à',
      paused: 'Écran en pause', pending: 'Compte en attente d’activation', expired: 'Abonnement expiré', alert: 'Info', chooseHtml: 'Choisissez une page HTML pour cet écran',
      loading: 'Chargement de la page…', loadErr: 'Impossible de charger la page, nouvel essai…', noScreen: 'Aucun écran', cur: 'DH' }
  };
  const KINDS = [['split','المينيو + العروض'],['menu','المينيو كامل'],['offers','العروض فقط'],['ready','الطلبات الجاهزة'],['html','صفحة HTML']];

  /* opt.skew: فرق ساعة الخادم بالميلي ثانية */
  function createTV(root, opt) {
    opt = opt || {};
    let D = null, pg = 0, sl = 0, mt = 0, ot = 0, npg = 1, ticks = 0, si = 0, stt = 0, frameKey = '';
    const F = k => !D || !D.restaurant || !D.restaurant.features || D.restaurant.features[k] !== false;
    const L = k => (TT[D && D.restaurant && D.restaurant.screen_lang === 'fr' ? 'fr' : 'ar'])[k];
    const okKind = k => (k === 'offers' && !F('offers')) || (k === 'html' && !F('html')) || (k === 'ready' && !F('ready')) ? 'menu' : (k === 'split' && !F('offers') ? 'menu' : k);
    const steps = () => { const s = D.screen, p = F('rotation') ? (s.playlist || []).filter(x => x && x.kind) : []; return (p.length ? p : [{ kind: s.layout || 'split', page_id: s.page_id, seconds: 0 }]).map(x => ({ ...x, kind: okKind(x.kind || 'split') })); };
    const step = () => { const a = steps(); return a[si % a.length]; };
    const portrait = () => !!(D && D.screen && F('portrait') && D.screen.orientation && D.screen.orientation !== 'landscape');
    const offersNow = () => F('offers') ? (D.offers || []).filter(offerLive) : [];
    const alertOn = () => { const r = D.restaurant; if (!r.alert_text || !F('alerts')) return false; if (!r.alert_until) return true; return new Date(r.alert_until).getTime() > Date.now() + (opt.skew || 0); };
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
      if (!ps.length) return `<div class="tvmsg">${L('noItems')}</div>`;
      const k = pg % ps.length;
      return `<div class="mcols" style="--cols:${cols}">${ps[k].map(g => `<section class="mcat"><h2>${esc(g.c.name)}</h2><ul>${g.items.map(i => `<li class="${i.available === false ? 'out' : ''}"><span class="nm">${esc(i.name)}${i.available === false ? `<span class="so">${L('sold')}</span>` : i.featured ? `<em>${L('star')}</em>` : ''}</span><i></i><span class="pr">${esc(money(i.price))}</span>${i.description ? `<small>${esc(i.description)}</small>` : ''}</li>`).join('')}</ul></section>`).join('')}</div>${dots(ps.length, k)}`;
    }
    function offerHTML() {
      const of = offersNow(); if (!of.length) return `<div class="tvmsg">${L('noOffers')}</div>`;
      const o = of[sl % of.length], im = imgOk(o.image_url), cur = D.restaurant.currency || L('cur');
      return `<div class="off ${im ? 'hasimg' : ''}">${im ? `<img src="${esc(o.image_url)}" alt="">` : ''}<div class="offt"><span class="tag">${L('offer')}</span><h2>${esc(o.title)}</h2>${o.note ? `<p>${esc(o.note)}</p>` : ''}${o.price != null && o.price !== '' ? `<div class="pp"><b>${esc(money(o.price))} <small>${esc(cur)}</small></b>${o.old_price ? `<s>${esc(money(o.old_price))}</s>` : ''}</div>` : ''}${o.t_from && o.t_to ? `<span class="when">${L('from')} ${esc(o.t_from)} ${L('to')} ${esc(o.t_to)}</span>` : ''}</div>${dots(of.length, sl % of.length)}</div>`;
    }
    function readyHTML() {
      const n = (D.restaurant.ready_nums || []).slice(-12);
      return `<div class="ready"><h2>${L('ready')}</h2>${n.length ? `<div class="rg">${n.map((x, i) => `<b class="${i === n.length - 1 ? 'new' : ''}">${esc(x)}</b>`).join('')}</div>` : `<p class="tvmsg" style="height:auto">${L('noReady')}</p>`}</div>`;
    }
    const logo = (r, cls) => imgOk(r.logo_url) ? `<img class="${cls}" src="${esc(r.logo_url)}" alt="">` : `<span class="${cls}">${esc((r.name || 'م').trim().charAt(0))}</span>`;
    /* هيكل ثابت: المحتوى + شريط الرسائل + التنبيه، حتى لا تتوقف حركة الشريط عند كل تحديث */
    function parts() {
      let body = root.querySelector(':scope>.tvbody');
      if (!body) { root.innerHTML = ''; body = document.createElement('div'); body.className = 'tvbody'; root.append(body); tbKey = ''; bgKey = ''; clearInterval(bgTimer); }
      return body;
    }
    function overlay() {
      let ov = root.querySelector(':scope>.alertov');
      if (D && D.restaurant && alertOn()) {
        if (!ov) { ov = document.createElement('div'); ov.className = 'alertov'; root.append(ov); }
        const t = D.restaurant.alert_text; if (ov.dataset.t !== t) { ov.dataset.t = t; ov.innerHTML = `<b>${L('alert')}</b><p>${esc(t)}</p>`; }
      } else if (ov) ov.remove();
    }
    /* ---------- شريط الرسائل ---------- */
    let tbKey = '', tbTimer = null, tbAnim = null, bgKey = '', bgTimer = null;
    /* خلفية الشاشة: صور تتناوب أو فيديو يدور، مع الشفافية والضبابية */
    function background(kind) {
      const c = (D && D.restaurant && D.restaurant.bg_cfg) || {}, imgs = (c.images || []).filter(imgOk);
      const vid = /^https:\/\//.test(c.video || '') ? c.video : '';
      const show = F('bg') && kind !== 'html' && kind !== 'off' && ((c.mode === 'image' && imgs.length) || (c.mode === 'video' && vid));
      const op = Math.min(100, Math.max(0, Number(c.opacity ?? 60))) / 100, bl = Math.min(40, Math.max(0, Number(c.blur ?? 0)));
      const key = show ? JSON.stringify([c.mode, imgs, vid, Number(c.seconds) || 8]) : 'off';
      let el = root.querySelector(':scope>.tvbg');
      if (key !== bgKey || (show && !el)) {
        bgKey = key; clearInterval(bgTimer); if (el) el.remove(); el = null;
        if (show) {
          el = document.createElement('div'); el.className = 'tvbg';
          if (c.mode === 'video') el.innerHTML = `<video autoplay muted loop playsinline preload="auto"></video>`;
          else {
            el.innerHTML = imgs.map((u, i) => `<img src="${esc(u)}" alt=""${i ? '' : ' class="on"'}>`).join('');
            if (imgs.length > 1) { let i = 0; bgTimer = setInterval(() => { const a = el.querySelectorAll('img'); if (!a.length) return; a[i % a.length].classList.remove('on'); i++; a[i % a.length].classList.add('on'); }, Math.max(3, Number(c.seconds) || 8) * 1000); }
          }
          root.insertBefore(el, root.firstChild);
          const v = el.querySelector('video');
          if (v) { v.removeAttribute('src'); v.muted = true; mediaUrl(vid).then(u => { if (!v.isConnected) return; v.src = u; const pp = v.play(); if (pp && pp.catch) pp.catch(() => {}); }); }
        }
      }
      if (el) { el.style.opacity = op; el.style.setProperty('--blur', bl + 'px'); }
      root.classList.toggle('hasbg', !!el);
    }
    const TDEF = { enabled: true, messages: [], label: '', mode: 'scroll', dir: 'rtl', speed: 'normal', pos: 'bottom', size: 'm', bg: '', fg: '', over_html: true, sep: '•' };
    function tcfg() {
      const r = D.restaurant, c = Object.assign({}, TDEF, r.ticker_cfg || {});
      c.messages = (c.messages || []).map(s => String(s).trim()).filter(Boolean);
      if (!c.messages.length && r.ticker) c.messages = [r.ticker];
      return c;
    }
    const hex = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '';
    function ticker(kind) {
      const c = tcfg(), show = !!(F('ticker') && c.enabled && c.messages.length && D.screen.show_ticker !== false && (kind !== 'html' || c.over_html));
      const key = show ? JSON.stringify(c) : 'off';
      if (key === tbKey && (!show || root.querySelector(':scope>.tbar'))) return;
      tbKey = key; clearInterval(tbTimer); if (tbAnim) { tbAnim.cancel(); tbAnim = null; }
      const old = root.querySelector(':scope>.tbar'); if (old) old.remove();
      if (!show) return;
      const bar = document.createElement('div');
      bar.className = `tbar pos-${c.pos === 'top' ? 'top' : 'bottom'} sz-${['s', 'm', 'l'].includes(c.size) ? c.size : 'm'} md-${c.mode}`;
      if (hex(c.bg)) bar.style.background = c.bg; if (hex(c.fg)) bar.style.color = c.fg;
      const sep = ` <i>${esc(c.sep || '•')}</i> `;
      bar.innerHTML = `${c.label ? `<b class="tlabel">${esc(c.label)}</b>` : ''}<div class="tview"><span class="ttrack">${c.mode === 'fade' ? esc(c.messages[0]) : c.messages.map(esc).join(sep)}</span></div>`;
      if (c.pos === 'top') root.insertBefore(bar, root.firstChild); else root.append(bar);
      const view = bar.querySelector('.tview'), track = bar.querySelector('.ttrack');
      if (c.mode === 'scroll') {
        const pxps = { slow: 90, normal: 150, fast: 240 }[c.speed] || 150;
        requestAnimationFrame(() => {
          const vw = view.offsetWidth, tw = track.offsetWidth, ltr = c.dir === 'ltr';
          const a = ltr ? tw : -vw, b = ltr ? -vw : tw;
          try { tbAnim = track.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], { duration: (vw + tw) / pxps * 1000, iterations: Infinity }); } catch (e) {}
        });
      } else if (c.mode === 'fade' && c.messages.length > 1) {
        let i = 0; const sec = { slow: 8, normal: 5, fast: 3 }[c.speed] || 5;
        tbTimer = setInterval(() => { track.classList.add('fo'); setTimeout(() => { i = (i + 1) % c.messages.length; track.textContent = c.messages[i]; track.classList.remove('fo'); }, 450); }, sec * 1000);
      }
    }
    function setShape() {
      const cls = 'tv th-' + (['night', 'saffron', 'tomato'].includes(D.restaurant.theme) ? D.restaurant.theme : 'night') + (portrait() ? ' portrait' : '');
      const rot = (D.screen.orientation === 'rot90' || D.screen.orientation === 'rot270') && !opt.noRotate ? D.screen.orientation : '';
      root.dir = D.restaurant.screen_lang === 'fr' ? 'ltr' : 'rtl';
      const hb = root.classList.contains('hasbg'); if (root.className.replace(' hasbg', '') !== cls || (root.dataset.rot || '') !== rot) { root.className = cls + (hb ? ' hasbg' : ''); root.dataset.rot = rot; if (root._fit) root._fit(); if (opt.onShape) opt.onShape(portrait()); }
    }
    /* سكربت صغير يُحقن في صفحة HTML ليشغّل الصوت والفيديو تلقائياً عند ظهورها */
    const AUTOPLAY = '<script>(function(){function go(){document.querySelectorAll("audio,video").forEach(function(m){try{m.muted=false;var p=m.play();if(p&&p.catch)p.catch(function(){})}catch(e){}})}'
      + 'var A=window.AudioContext||window.webkitAudioContext;if(A){var O=A;var W=function(o){var c=new O(o);try{c.resume()}catch(e){}setTimeout(function(){try{c.resume()}catch(e){}},400);return c};W.prototype=O.prototype;window.AudioContext=W;window.webkitAudioContext=W}'
      + 'document.addEventListener("DOMContentLoaded",go);window.addEventListener("load",function(){go();setTimeout(function(){go();try{["pointerdown","mousedown","touchstart","click","keydown"].forEach(function(t){document.body.dispatchEvent(new Event(t,{bubbles:true}))})}catch(e){}},600)})})();<\/script>';
    /* يملأ الشاشة ويتوسّط: يقيس محتوى الصفحة ويكبّره أو يصغّره حتى يناسب الشاشة.
       صفحة مصمَّمة أصلاً بملء الشاشة لا تتغيّر. لإيقافه: ضع data-ctv-nofit في وسم html أو body */
    const FIT = '<style>html,body{margin:0}html{overflow:hidden}</style><script>(function(){'
      + 'function fit(){var d=document.documentElement,b=document.body;if(!b||d.hasAttribute("data-ctv-nofit")||b.hasAttribute("data-ctv-nofit"))return;'
      + 'b.style.transform="";b.style.transformOrigin="";b.style.width="";'
      + 'var vw=innerWidth,vh=innerHeight,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0;'
      + 'for(var i=0;i<b.children.length;i++){var e=b.children[i];if(/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/.test(e.tagName))continue;var cs=getComputedStyle(e);if(cs.display=="none"||cs.visibility=="hidden")continue;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;n++;x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom)}'
      + 'if(!n)return;var W=x1-x0,H=y1-y0;'
      + 'if(W<=0||H<=0)return;if(Math.abs(W-vw)<4&&Math.abs(H-vh)<4&&x0<2&&y0<2)return;'
      + 'var k=Math.min(vw/W,vh/H);if(k>3)k=3;var tx=(vw-W*k)/2-x0*k,ty=(vh-H*k)/2-y0*k;'
      + 'b.style.transformOrigin="0 0";b.style.width=vw+"px";b.style.transform="translate("+tx+"px,"+ty+"px) scale("+k+")"}'
      + 'var t;function later(){clearTimeout(t);t=setTimeout(fit,120)}'
      + 'document.addEventListener("DOMContentLoaded",later);addEventListener("load",function(){later();setTimeout(fit,800);setTimeout(fit,2500)});addEventListener("resize",later)})();<\/script>';
    function inject(html) {
      const add = FIT + (opt.noSound ? '' : AUTOPLAY);
      const m = html.match(/<head[^>]*>/i);
      return m ? html.replace(m[0], m[0] + add) : add + html;
    }
    /* الفيديو بملء الإطار: يوضع كطبقة حقيقية خلف إطار الشاشة (وليس داخله المصغَّر)
       لأن متصفح Android يرسم الفيديو داخل إطار مصغَّر في غير مكانه */
    let fv = null, fvRO = null;
    function syncFloat() {
      if (!fv) return;
      const h = root.parentElement; if (!h) return;
      const a = h.getBoundingClientRect(), b = root.getBoundingClientRect();
      fv.style.left = (b.left - a.left) + 'px'; fv.style.top = (b.top - a.top) + 'px';
      fv.style.width = b.width + 'px'; fv.style.height = b.height + 'px';
    }
    function dropFloat() {
      if (fv) { try { fv.pause(); fv.removeAttribute('src'); fv.load(); } catch (e) {} fv.remove(); fv = null; }
      if (fvRO) { fvRO.disconnect(); fvRO = null; }
      window.removeEventListener('resize', syncFloat);
      delete root.dataset.vid;
    }
    function render() {
      if (!D || !D.screen || !D.restaurant) { dropFloat(); root.className = 'tv th-night'; root.innerHTML = '<div class="tvmsg">—</div>'; frameKey = ''; tbKey = ''; bgKey = ''; clearInterval(bgTimer); return; }
      setShape();
      const r = D.restaurant, s = D.screen, P = portrait(), body = parts();
      if (r.status && r.status !== 'active') {
        dropFloat();
        frameKey = ''; tbKey = ''; const tb = root.querySelector(':scope>.tbar'); if (tb) tb.remove(); background('off');
        body.innerHTML = `<div class="closed">${logo(r, 'plg')}<h1>${esc(r.name || '')}</h1><p>${L(r.status === 'suspended' ? 'paused' : r.status === 'expired' ? 'expired' : 'pending')}</p></div>`;
        return overlay();
      }
      if (F('hours') && (s.open_from && s.open_to) && !inTime(s.open_from, s.open_to)) {
        dropFloat(); frameKey = ''; ticker('closed'); background('closed');
        body.innerHTML = `<div class="closed">${logo(r, 'plg')}<h1>${esc(r.name || '')}</h1><p>${L('closed')} ${esc(s.open_from)}</p></div>`;
        return overlay();
      }
      const st = step(), kind = st.kind || 'split';
      if (kind !== 'html') dropFloat();
      ticker(kind); background(kind);
      if (kind === 'html') {
        const pgx = (D.pages || []).find(p => p.id === st.page_id);
        const key = pgx ? pgx.id + ':' + (pgx.updated_at || '') + ':' + (pgx.file_url || pgx.html.length) + ':' + si : 'none';
        if (key === frameKey && (fv || body.querySelector('iframe, video.vidpage, .tvmsg.loading'))) return overlay();
        frameKey = key;
        dropFloat();
        if (!pgx) { body.innerHTML = `<div class="tvmsg">${L('chooseHtml')}</div>`; return overlay(); }
        const vm = vidOf(pgx.html);
        if (vm && isMedia(vm.src)) {
          body.innerHTML = '';
          const v = document.createElement('video');
          v.className = 'vidpage'; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute('playsinline', '');
          v.style.objectFit = vm.fit === 'contain' ? 'contain' : 'cover';
          v.muted = !vm.sound || !!opt.noSound;
          v.addEventListener('ended', () => { v.currentTime = 0; v.play().catch(() => {}); });
          const host = root.parentElement;
          if (host && !root.dataset.rot) {
            if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
            v.classList.add('vidfloat');
            host.insertBefore(v, root); fv = v; root.dataset.vid = '1';
            syncFloat(); requestAnimationFrame(syncFloat); setTimeout(syncFloat, 300);
            fvRO = new ResizeObserver(syncFloat); fvRO.observe(host); fvRO.observe(root);
            window.addEventListener('resize', syncFloat);
          } else body.append(v);
          overlay();
          const load = () => mediaUrl(vm.src).then(u => {
            if (frameKey !== key || !v.isConnected) return;
            v.src = u;
            const pp = v.play(); if (pp && pp.catch) pp.catch(() => { v.muted = true; v.play().catch(() => {}); });
          });
          let tries = 0;
          v.addEventListener('error', () => { if (tries++ < 20) setTimeout(() => { if (frameKey === key && v.isConnected) load(); }, Math.min(60000, 10000 * tries)); });
          load();
          return overlay();
        }
        const show = html => {
          if (frameKey !== key) return;
          body.innerHTML = '';
          const f = document.createElement('iframe');
          f.className = 'htmlpage'; f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('referrerpolicy', 'no-referrer');
          if (!opt.noSound) f.setAttribute('allow', 'autoplay; fullscreen');
          f.title = pgx.name || 'page';
          f.srcdoc = inject(html); body.append(f); overlay();
        };
        if (pgx.file_url && !pgx.html) {
          if (HTML_CACHE[pgx.file_url]) show(HTML_CACHE[pgx.file_url]);
          else {
            body.innerHTML = `<div class="tvmsg loading">${L('loading')}</div>`;
            const url = pgx.file_url;
            const tryLoad = n => cachedText(url)
              .then(t => { HTML_CACHE[url] = t; if (frameKey === '' && body.querySelector('.tvmsg.lerr')) frameKey = key; show(t); })
              .catch(() => {
                if (frameKey === key) frameKey = '';
                if (frameKey !== '' && frameKey !== key) return;
                body.innerHTML = `<div class="tvmsg lerr">${L('loadErr')}</div>`;
                setTimeout(() => { if (body.querySelector('.tvmsg.lerr')) tryLoad(n + 1); }, Math.min(60000, 8000 * (n + 1)));
              });
            tryLoad(0);
          }
        } else show(pgx.html);
        return overlay();
      }
      frameKey = '';
      const q = F('qr') ? qrSvg(r.qr_url) : '';
      let main, cls = '';
      if (kind === 'offers') { main = offerHTML(); cls = 'full'; }
      else if (kind === 'ready') main = readyHTML();
      else if (kind === 'split') { const n = F('ready') ? (r.ready_nums || []) : []; main = `<div class="split"><div>${menuHTML(2, P ? 40 : 26)}</div><div class="sidebox">${offerHTML()}${n.length ? `<div class="rdbar"><small>${L('readyShort')}</small> ${n.slice(-4).map(esc).join(' · ')}</div>` : ''}</div></div>`; }
      else { main = menuHTML(P ? 2 : 3, P ? 60 : 40); if (q) cls = 'hasqr'; }
      body.innerHTML = `<header class="tvh">${logo(r, 'lg')}<b>${esc(r.name || '')}</b><span class="tvclock">${clock()}</span></header><main class="tvm ${cls}">${main}${q && kind !== 'split' ? `<div class="qrbox">${q}${L('scan')}</div>` : ''}</main>`;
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
    return { set(d, reset) { if (reset) { pg = sl = mt = ot = si = stt = 0; frameKey = ''; } D = d; render(); }, render, reloadFrame() { frameKey = ''; render(); }, get kind() { return D && D.screen ? (step().kind || 'split') : ''; }, get portrait() { return portrait(); } };
  }

  const ZOOM = (() => { try { return CSS.supports('zoom', '2'); } catch (e) { return false; } })();
  function fit(stage, tv) {
    const go = () => {
      const W = stage.clientWidth, H = stage.clientHeight, w = tv.offsetWidth || 1920, h = tv.offsetHeight || 1080, r = tv.dataset.rot;
      if (r) { tv.style.zoom = ''; tv.style.left = '0px'; tv.style.top = '0px'; const k = Math.min(W / h, H / w) || 0; tv.style.transform = r === 'rot90' ? `translate(${(W - h * k) / 2 + h * k}px,${(H - w * k) / 2}px) rotate(90deg) scale(${k})` : `translate(${(W - h * k) / 2}px,${(H - w * k) / 2 + w * k}px) rotate(-90deg) scale(${k})`; return; }
      const k = Math.min(W / w, H / h) || 0;
      /* zoom بدل transform: الفيديو وصفحات HTML تُرسم في مكانها الصحيح على الهواتف وأجهزة التلفاز */
      if (ZOOM) { tv.style.transform = ''; tv.style.zoom = k; tv.style.left = ((W - w * k) / 2 / k) + 'px'; tv.style.top = ((H - h * k) / 2 / k) + 'px'; }
      else tv.style.transform = `translate(${(W - w * k) / 2}px,${(H - h * k) / 2}px) scale(${k})`;
    };
    tv._fit = go; new ResizeObserver(go).observe(stage); go();
  }

  window.MTV = { TT, cld, mediaUrl, cachedText, vidOf, createTV, fit, esc, money, inTime, inDate, inDays, fd, clock, imgOk, qrSvg, offerLive, KINDS, DAYS, ORIENT };
})();
