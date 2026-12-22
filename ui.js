/* Creanas TV — أدوات الواجهة المشتركة: الأيقونات، اللغة، الخصائص */
(function () {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-6h4v6"/>',
    menu: '<path d="M4 5h16M4 12h16M4 19h10"/>',
    book: '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    code: '<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
    ticker: '<rect x="2" y="9" width="20" height="7" rx="2"/><path d="M6 12.5h6M15 12.5h3"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    play: '<path d="M7 4v16l13-8z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    check: '<path d="m5 12 5 5 9-10"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    megaphone: '<path d="M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>'
  };
  const I = (n, cls) => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* الخصائص التي يتحكم فيها المدير */
  const FEATURES = [
    ['offers', 'العروض', 'Offres', 'قسم العروض وعرضها على الشاشات', 'Gestion et affichage des offres'],
    ['html', 'صفحات HTML', 'Pages HTML', 'رفع صفحات مصممة وعرضها بملء الشاشة', 'Pages conçues affichées en plein écran'],
    ['ticker', 'شريط الرسائل', 'Bandeau défilant', 'شريط رسائل متحرك للزبائن', 'Messages défilants pour les clients'],
    ['ready', 'الطلبات الجاهزة', 'Commandes prêtes', 'إعلان أرقام الطلبات الجاهزة', 'Annonce des numéros de commande'],
    ['alerts', 'الرسالة العاجلة', 'Message urgent', 'رسالة حمراء فوق كل الشاشات', 'Bandeau rouge sur tous les écrans'],
    ['rotation', 'التناوب', 'Rotation', 'تبديل المحتوى تلقائياً على الشاشة', 'Alterner les contenus automatiquement'],
    ['portrait', 'الشاشة العمودية', 'Écran vertical', 'تدوير الشاشة واتجاهها', 'Orientation et rotation de l’écran'],
    ['hours', 'ساعات العمل', 'Horaires', '«مغلق الآن» خارج الساعات', '« Fermé » hors horaires'],
    ['qr', 'رمز QR للزبائن', 'QR client', 'رمز QR على شاشة المينيو', 'QR code sur l’écran menu'],
    ['bg', 'خلفية الشاشة', 'Fond d’écran', 'خلفية بالصور أو الفيديو خلف المينيو', 'Fond image ou vidéo derrière le menu'],
    ['demo', 'المينيو التجريبي', 'Menu de démo', 'زر إضافة مينيو تجريبي', 'Bouton menu de démonstration']
  ];
  const feats = (...layers) => { const o = {}; FEATURES.forEach(f => o[f[0]] = true); layers.forEach(l => Object.entries(l || {}).forEach(([k, v]) => { if (typeof v === 'boolean') o[k] = v; })); return o; };

  let LANG = 'ar';
  try { LANG = localStorage.getItem('ctv-lang') === 'fr' ? 'fr' : 'ar'; } catch (e) {}
  let DICT = {};
  const t = (k, ...a) => { const e = DICT[k]; let s = e ? e[LANG === 'fr' ? 1 : 0] : k; a.forEach((v, i) => s = s.split('{' + i + '}').join(v)); return s; };
  function apply(root) {
    (root || document).querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
    (root || document).querySelectorAll('[data-ip]').forEach(e => e.placeholder = t(e.dataset.ip));
    (root || document).querySelectorAll('[data-ia]').forEach(e => e.setAttribute('aria-label', t(e.dataset.ia)));
    (root || document).querySelectorAll('[data-ic]').forEach(e => { if (!e.querySelector('svg')) e.insertAdjacentHTML('afterbegin', I(e.dataset.ic)); });
  }
  function setLang(l) {
    LANG = l === 'fr' ? 'fr' : 'ar';
    try { localStorage.setItem('ctv-lang', LANG); } catch (e) {}
    document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'fr' ? 'ltr' : 'rtl';
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
    apply();
  }
  window.UI = { I, t, apply, setLang, FEATURES, feats, dict: d => Object.assign(DICT, d), get lang() { return LANG; } };
})();
