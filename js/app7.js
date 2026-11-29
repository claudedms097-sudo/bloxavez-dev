/* app7.js: halaman "Portofolio Developer" (privat). Isi diambil dari /api/portfolio, hanya owner yang dapat. */
(function () {
  'use strict';
  var C = window.CONFIG || {}, W = window.WORKS || [], A = window.bxAuth;
  var root = document.getElementById('pf'); if (!root || !A) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var state = { ok: false, pub: false, data: null, built: false }, io = null, rib = null;

  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function tok() { try { return localStorage.getItem('bx_token') || ''; } catch (e) { return ''; } }
  function view() { return document.getElementById('portofolio'); }
  function isOn() { return view().classList.contains('on'); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  window.bxPortfolio = { allowed: function () { return state.ok; } };

  /* ---------- akses ---------- */
  function check() {
    return fetch('/api/portfolio', { headers: { Accept: 'application/json', Authorization: 'Bearer ' + tok() }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { state.ok = !!(j && j.ok && j.data); state.pub = !!(j && j.public); state.data = state.ok ? j.data : null; if (!state.ok) { state.built = false; root.replaceChildren(); } })
      .catch(function () { state.ok = false; state.data = null; });
  }
  function deny() {
    if (!isOn()) return;
    if (location.hash === '#portofolio') history.replaceState(null, '', '#home');
    A.go('home');
  }
  function enter() {
    check().then(function () {
      if (!isOn()) return;
      if (!state.ok) { deny(); return; }
      if (!state.built) build(state.data);
      play();
    });
  }
  addEventListener('bx:view', function (e) { if (e.detail === 'portofolio') enter(); else pauseAll(); });
  addEventListener('bx:auth', function () { check().then(function () { if (isOn()) enter(); }); });

  /* ---------- bangun halaman ---------- */
  function sec(num, eyebrow, title) {
    var s = el('section', 'pf-sec rv'), h = el('div', 'pf-h');
    var t = el('div'); t.append(el('div', 'eyebrow', eyebrow), el('h3', '', title));
    h.append(el('span', 'num', pad2(num)), t); s.appendChild(h); return s;
  }
  function chip(t) { return el('span', 'pf-chip', t); }
  function btn(label, href, ghost) { var a = el('a', 'btn' + (ghost ? ' ghost' : ''), label); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }

  function build(d) {
    root.replaceChildren();
    var frag = document.createDocumentFragment();

    if (!state.pub) {
      var note = el('div', 'pf-note'); note.append(el('i'), document.createTextNode('Mode privat: hanya akun owner yang bisa membuka halaman ini.'));
      frag.appendChild(note);
    }

    /* --- bento hero --- */
    var years = d.since ? Math.max(1, new Date().getFullYear() - d.since) : 0;
    var sold = W.reduce(function (s, w) { return s + (w.sold || 0); }, 0);
    var bento = el('div', 'pf-bento');

    var main = el('div', 'tile t-main'), act = el('div', 'pf-act');
    main.append(el('div', 'eyebrow', 'Portofolio Developer'), el('h1', 'pf-name', d.name || ''), el('p', 'pf-role', d.role || ''),
      el('p', 'pf-tag', d.tagline || ''));
    (d.about || []).forEach(function (p) { main.appendChild(el('p', 'pf-about', p)); });
    if (C.discordInvite) act.appendChild(btn('Hubungi lewat Discord', C.discordInvite));
    var seeW = el('button', 'btn ghost', 'Lihat project'); seeW.type = 'button'; seeW.dataset.scroll = 'works'; act.appendChild(seeW);
    main.appendChild(act);

    var idc = el('div', 'tile t-id'), orb = el('div', 'pf-orb'), im = el('img');
    im.alt = ''; im.src = C.logo || 'favicon.svg'; im.referrerPolicy = 'no-referrer'; orb.appendChild(im);
    var st = el('div', 'pf-status'); st.append(el('i'), document.createTextNode(d.status || ''));
    var meta = el('div', 'pf-meta');
    if (d.alias) meta.appendChild(el('b', '', d.alias));
    if (d.location) meta.appendChild(el('span', '', d.location));
    idc.append(el('span', 'slot'), orb, meta, st, el('div', 'barcode'));

    bento.append(main, idc);
    [[W.length, 'Project'], [sold, 'Terjual'], [years ? years + '+' : '-', 'Tahun berkarya']].forEach(function (s) {
      var t = el('div', 'tile t-stat'); t.append(el('b', '', String(s[0])), el('span', '', s[1])); bento.appendChild(t);
    });
    frag.appendChild(bento);

    /* --- pita skill (CSS saja, jalan hanya saat terlihat) --- */
    var words = (d.ribbon && d.ribbon.length ? d.ribbon : []).slice(0);
    if (words.length) {
      rib = el('div', 'pf-rib'); rib.setAttribute('aria-hidden', 'true');
      [0, 1].forEach(function (r) {
        var row = el('div', 'rib-row' + (r ? ' rev' : '')), tr = el('div', 'rib-track');
        var list = r ? words.slice().reverse() : words;
        for (var k = 0; k < 2; k++) list.forEach(function (w) { tr.appendChild(chip(w)); });
        row.appendChild(tr); rib.appendChild(row);
      });
      frag.appendChild(rib);
    }

    /* --- 01 bidang --- */
    if ((d.fields || []).length) {
      var s1 = sec(1, 'Keahlian', 'Bidang yang dikuasai'), g1 = el('div', 'pf-fields');
      d.fields.forEach(function (f, i) {
        var t = el('div', 'tile f' + (i === 0 ? ' hl' : ''));
        t.append(el('span', 'fi', pad2(i + 1)), el('h4', '', f.title), el('p', '', f.desc));
        var tg = el('div', 'tags'); (f.tags || []).forEach(function (x) { tg.appendChild(chip(x)); }); t.appendChild(tg); g1.appendChild(t);
      });
      s1.appendChild(g1); frag.appendChild(s1);
    }

    /* --- 02 skill --- */
    if ((d.skills || []).length) {
      var s2 = sec(2, 'Kemampuan', 'Skill dan tools'), g2 = el('div', 'pf-skills');
      d.skills.forEach(function (g) {
        var t = el('div', 'tile sk'); t.appendChild(el('h4', '', g.group));
        (g.items || []).forEach(function (it) {
          var r = el('div', 'sbar'), top = el('div', 'sk-bt'), tr = el('i'), fi = el('u');
          top.append(el('span', '', it[0]), el('em', '', it[1] + '%'));
          fi.style.setProperty('--lv', Math.max(0, Math.min(100, it[1])) / 100); tr.appendChild(fi);
          r.append(top, tr); t.appendChild(r);
        });
        g2.appendChild(t);
      });
      s2.appendChild(g2); frag.appendChild(s2);
    }

    /* --- 03 pendidikan + pengalaman --- */
    if ((d.education || []).length || (d.experience || []).length) {
      var s3 = sec(3, 'Perjalanan', 'Sekolah dan pengalaman'), g3 = el('div', 'pf-tls');
      function tl(title, items) {
        if (!items || !items.length) return;
        var c = el('div', 'tile tl'); c.appendChild(el('h4', '', title));
        items.forEach(function (x) {
          var r = el('div', 'tli'); r.append(el('span', 'per', x.period || ''), el('b', '', x.title || ''), el('span', 'pl', x.place || ''));
          if (x.note) r.appendChild(el('p', '', x.note)); c.appendChild(r);
        });
        g3.appendChild(c);
      }
      tl('Pendidikan', d.education); tl('Pengalaman', d.experience);
      s3.appendChild(g3); frag.appendChild(s3);
    }

    /* --- 04 sertifikat --- */
    if ((d.certificates || []).length) {
      var s4 = sec(4, 'Bukti', 'Sertifikat'), g4 = el('div', 'pf-certs');
      d.certificates.forEach(function (c, i) {
        var card = el(c.url ? 'a' : 'div', 'cert'), pic = el('div', 'cpic');
        if (c.url) { card.href = c.url; card.target = '_blank'; card.rel = 'noopener'; }
        pic.style.setProperty('--a', ((i * 61) % 180 + 100) + 'deg');
        if (c.image) { var ci = el('img'); ci.src = c.image; ci.alt = c.title || ''; ci.loading = 'lazy'; ci.decoding = 'async'; pic.appendChild(ci); }
        else pic.appendChild(el('span', '', pad2(i + 1)));
        var bd = el('div', 'cb'); bd.append(el('b', '', c.title || ''), el('span', '', c.issuer || ''), el('small', '', c.date || ''));
        card.append(pic, bd); g4.appendChild(card);
      });
      s4.appendChild(g4); frag.appendChild(s4);
    }

    /* --- 05 project pilihan (dari js/works.js, terlaris dulu) --- */
    if (W.length) {
      var s5 = sec(5, 'Karya', 'Project pilihan'), g5 = el('div', 'pf-works');
      W.map(function (w) { return w; }).sort(function (a, b) { return (b.sold || 0) - (a.sold || 0); }).slice(0, 3).forEach(function (w) {
        var c = el('button', 'tile wk'), th = el('div', 'wth');
        c.type = 'button'; c.dataset.scroll = 'works';
        if (w.thumb) { var i = el('img'); i.src = w.thumb; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; th.appendChild(i); }
        var bd = el('div', 'wb'); bd.append(el('small', '', w.cat + ' · ' + w.sold + ' terjual'), el('b', '', w.title));
        c.append(th, bd); g5.appendChild(c);
      });
      s5.appendChild(g5); frag.appendChild(s5);
    }

    /* --- 06 kontak --- */
    var s6 = el('section', 'pf-sec pf-end rv'), ct = el('div', 'tile t-cta');
    ct.append(el('div', 'eyebrow', 'Kontak'), el('h3', '', 'Punya ide? Ayo ngobrol.'));
    var ca = el('div', 'pf-act');
    if (C.discordInvite) ca.appendChild(btn('Chat di Discord', C.discordInvite));
    (d.links || []).forEach(function (l) { if (l && l.url) ca.appendChild(btn(l.label || l.url, l.url, true)); });
    ct.appendChild(ca); s6.appendChild(ct); frag.appendChild(s6);

    root.appendChild(frag);
    state.built = true;
    watch();
  }

  /* ---------- animasi ringan: hanya opacity/transform, berhenti saat tidak terlihat ---------- */
  function watch() {
    var items = root.querySelectorAll('.rv, .pf-bento .tile');
    if (reduce || !('IntersectionObserver' in window)) { [].forEach.call(items, function (n) { n.classList.add('in'); }); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    [].forEach.call(items, function (n) { io.observe(n); });
    if (rib) {
      var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('run', e.isIntersecting && !document.hidden); }); });
      ro.observe(rib);
    }
  }
  function play() { root.classList.add('live'); }
  function pauseAll() { root.classList.remove('live'); }
  document.addEventListener('visibilitychange', function () { if (rib && document.hidden) rib.classList.remove('run'); });

  /* muat awal: tahu dulu apakah sidebar perlu menampilkan menu Portofolio */
  check().then(function () {
    if (!isOn()) return;
    if (!state.ok) { deny(); return; }
    build(state.data); play();
  });
})();
