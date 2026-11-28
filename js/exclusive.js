/* ============================================================
   EXCLUSIVE COLLECTION (not for sale)
   Dimuat SETELAH main.js. Sengaja dipisah dari works.js supaya
   tidak ikut hitungan "terjual" dan tidak punya tombol beli.

   Cara edit:
   - folder Drive : isi `drive` dengan ID folder
   - video ringan : taruh mp4 di assets/ lalu isi `video` (disarankan,
                    720p, tanpa suara, di bawah 8 MB, jauh lebih mulus
                    daripada streaming dari Drive)
   - gambar sampul: isi `thumb` (opsional, kalau kosong diambil dari Drive)
   ============================================================ */
var EXCLUSIVE = [
  { key: 'romance', featured: true,
    title: 'TREND ROMANCE', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema romansa: kamera lembut, warna hangat, dan momen yang terasa seperti adegan film. Koleksi andalan yang hanya ditampilkan di sini.',
    drive: '1kgAZxOMVMn9hkSWl8P5AIdUwr5BkQkf9', video: '', thumb: '' },

  { key: 'perfect', title: 'TREND PERFECT CINEMATIC', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Perfect dengan transisi kamera yang halus dan pewarnaan sinematik.',
    drive: '1x-dFKdyxedjV9x_XzCwihDetoUOWobol', video: '', thumb: '' },

  { key: 'dunia', title: 'TREND DUNIA YANG NANTI', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Dunia Yang Nanti dengan suasana tenang dan pengambilan gambar yang emosional.',
    drive: '1NZHlPV1iExIUQ7B4wm_r6ugS7ix3IF8H', video: '', thumb: '' },

  { key: 'debu', title: 'TREND BUTIRAN DEBU', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Butiran Debu dengan nuansa hangat dan sentuhan cahaya yang lembut.',
    drive: '1L_FveLXF_Wt-YypEmd6u6TeJfnZW7VRD', video: '', thumb: '' }
];

(function () {
  'use strict';

  var C = window.CONFIG || {}, D = window.EXCLUSIVE || [];
  var host = document.getElementById('exclusive');
  if (!host || !D.length) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var conn = navigator.connection || {};
  var lite = reduce || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var hasIO = 'IntersectionObserver' in window;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------- Google Drive ---------- */
  var cache = {};
  function listDrive(id) {
    if (!C.driveApiKey || !id) return Promise.resolve([]);
    if (!cache[id]) {
      var url = 'https://www.googleapis.com/drive/v3/files?q=' +
        encodeURIComponent("'" + id + "' in parents and trashed=false") +
        '&fields=files(id,name,mimeType)&orderBy=name&pageSize=50&key=' + C.driveApiKey;
      cache[id] = fetch(url)
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { return (j.files || []).filter(function (f) { return /^(video|image)\//.test(f.mimeType); }); })
        .catch(function () { return []; });
    }
    return cache[id];
  }
  function thumbUrl(id, w) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 1000); }
  function mediaUrl(id) { return 'https://www.googleapis.com/drive/v3/files/' + id + '?alt=media&key=' + C.driveApiKey; }

  /* sumber video + poster tiap item (dimuat malas, sekali saja) */
  function prepare(it) {
    if (it._p) return it._p;
    if (it.video && it.thumb) return (it._p = Promise.resolve({ video: it.video, poster: it.thumb }));
    it._p = listDrive(it.drive).then(function (files) {
      var v = files.filter(function (f) { return /^video\//.test(f.mimeType); })[0];
      var im = files.filter(function (f) { return /^image\//.test(f.mimeType); })[0];
      var pic = v || im;
      return {
        video: it.video || (v ? mediaUrl(v.id) : null),
        poster: it.thumb || (pic ? thumbUrl(pic.id, 1100) : null)
      };
    });
    return it._p;
  }

  /* ---------- pemutar video ringan ---------- */
  function mountVideo(box, src, preload) {
    var v = document.createElement('video');
    v.className = 'ex-vid';
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', '');
    v.preload = preload || 'metadata';
    v.addEventListener('playing', function () { box.classList.add('live'); });
    v.addEventListener('error', function () { box._bad = true; box.classList.remove('live'); v.remove(); box._v = null; });
    v.src = src;
    box.appendChild(v);
    box._v = v;
    return v;
  }
  function safePlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  /* ---------- gambar sampul (fade-in, tanpa layout shift) ---------- */
  function setPoster(box, src) {
    if (!src || box._poster) return;
    var im = document.createElement('img');
    im.className = 'ex-pic'; im.alt = ''; im.decoding = 'async'; im.loading = 'lazy';
    im.referrerPolicy = 'no-referrer';
    im.onload = function () { im.classList.add('ok'); };
    im.onerror = function () { im.remove(); box._poster = null; };
    im.src = src;
    box.insertBefore(im, box.firstChild);
    box._poster = im;
  }

  /* ============================================================
     HERO: TREND ROMANCE
     ============================================================ */
  var feat = D.filter(function (d) { return d.featured; })[0] || D[0];
  var others = D.filter(function (d) { return d !== feat; });
  var featHost = $('#exFeatured'), grid = $('#exGrid');
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.5 2.7 5 6 5c2 0 3.4 1.1 4.1 2.3h3.8C14.6 6.1 16 5 18 5c3.3 0 5.1 3.5 3.6 6.9C19.5 16.4 12 21 12 21z"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';

  function badge(compact) {
    var b = el('span', 'ex-badge' + (compact ? ' sm' : ''));
    b.innerHTML = STAR + '<b>Exclusive</b><i></i><span>Not for sale</span>';
    return b;
  }

  var hero = el('article', 'rm');
  hero.setAttribute('aria-label', feat.title);

  var glow = el('div', 'rm-glow'); glow.setAttribute('aria-hidden', 'true');
  var media = el('div', 'rm-media'); media.setAttribute('aria-hidden', 'true');
  media.appendChild(el('div', 'rm-fallback'));
  var parts = el('div', 'rm-parts'); parts.setAttribute('aria-hidden', 'true');
  for (var k = 0; k < 7; k++) {
    var p = el('i', 'rm-p'); p.innerHTML = HEART;
    p.style.setProperty('--x', (8 + k * 13 + (k % 2) * 4) + '%');
    p.style.setProperty('--s', (12 + (k * 5) % 14) + 'px');
    p.style.setProperty('--t', (9 + (k * 2) % 6) + 's');
    p.style.setProperty('--d', (-k * 1.7) + 's');
    p.style.setProperty('--dx', ((k % 2 ? 1 : -1) * (14 + k * 3)) + 'px');
    parts.appendChild(p);
  }

  var body = el('div', 'rm-body');
  var title = el('h4', 'rm-title');
  title.append('TREND', document.createElement('br'), 'ROMANCE');
  title.setAttribute('aria-label', feat.title);
  var chips = el('div', 'rm-chips');
  [feat.cat, String(feat.year), 'Tidak dijual'].forEach(function (t) { chips.appendChild(el('span', '', t)); });
  var btn = el('button', 'rm-btn');
  btn.type = 'button';
  btn.innerHTML = '<span>Lihat showcase</span>' + HEART;
  body.append(badge(false), title, el('p', 'rm-desc', feat.desc), chips, btn);

  hero.append(glow, media, parts, body);
  featHost.appendChild(hero);

  btn.addEventListener('click', function () { openItem(feat); });
  media.style.cursor = 'pointer';
  media.addEventListener('click', function () { openItem(feat); });

  function heroPlay() {
    if (lite || media._bad) return;
    if (media._v) { safePlay(media._v); return; }
    prepare(feat).then(function (m) {
      setPoster(media, m.poster);
      if (!m.video || media._v || !hero._on) return;
      var v = mountVideo(media, m.video, 'auto');
      safePlay(v);
    });
  }
  function heroPause() { if (media._v) media._v.pause(); }

  /* ============================================================
     KARTU EXCLUSIVE LAIN
     ============================================================ */
  var cards = [], current = null;

  function cardStop(c) {
    if (!c) return;
    c._on = false;
    c._t.classList.remove('live');
    if (c._t._v) c._t._v.pause();
    if (current === c) current = null;
  }
  function cardStart(c) {
    if (lite || c._t._bad) return;
    if (current && current !== c) cardStop(current);
    current = c; c._on = true;
    if (c._t._v) { safePlay(c._t._v); return; }
    prepare(c._it).then(function (m) {
      setPoster(c._t, m.poster);
      if (!m.video || c._t._v || !c._on) return;
      safePlay(mountVideo(c._t, m.video, 'auto'));
    });
  }

  others.forEach(function (it, i) {
    var c = el('button', 'ex-card');
    c.type = 'button';
    c.setAttribute('aria-label', 'Buka ' + it.title + ' (exclusive, tidak dijual)');
    var t = el('div', 'ex-thumb');
    t.style.setProperty('--a', ((i * 61) % 120 + 20) + 'deg');
    t.appendChild(el('div', 'ex-ph'));
    var rib = el('span', 'ex-ribbon');
    rib.innerHTML = STAR + 'Exclusive';
    t.appendChild(rib);
    var meta = el('div', 'ex-meta');
    meta.append(el('b', '', it.title), el('span', 'ex-yr', it.cat + ' · ' + it.year));
    var foot = el('div', 'ex-foot');
    var nfs = el('span', 'ex-nfs'); nfs.innerHTML = LOCK + 'Not for sale';
    foot.append(nfs, el('span', 'ex-go', 'Lihat showcase'));
    c.append(t, meta, el('p', 'ex-blurb', it.desc), foot);
    c._it = it; c._t = t;
    c.addEventListener('click', function () { cardStop(c); openItem(it); });

    if (canHover) {
      c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') cardStart(c); });
      c.addEventListener('pointerleave', function () { cardStop(c); });
    }
    c.addEventListener('focus', function () { cardStart(c); });
    c.addEventListener('blur', function () { cardStop(c); });

    grid.appendChild(c);
    cards.push(c);
  });

  /* ============================================================
     OBSERVER: muat poster saat dekat, putar hanya yang terlihat
     ============================================================ */
  function show(e) { e.classList.add('in'); }
  if (!hasIO) {
    show(hero); cards.forEach(show);
    prepare(feat).then(function (m) { setPoster(media, m.poster); });
    others.forEach(function (it, i) { prepare(it).then(function (m) { setPoster(cards[i]._t, m.poster); }); });
  } else {
    /* 1. dekat layar: ambil poster (1 request per folder) */
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        near.unobserve(en.target);
        var it = en.target === hero ? feat : en.target._it;
        var box = en.target === hero ? media : en.target._t;
        prepare(it).then(function (m) { setPoster(box, m.poster); });
      });
    }, { rootMargin: '600px 0px' });
    near.observe(hero); cards.forEach(function (c) { near.observe(c); });

    /* 2. muncul halus */
    var rev = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        rev.unobserve(en.target);
        show(en.target);
      });
    }, { threshold: 0.08 });
    rev.observe(hero); cards.forEach(function (c) { rev.observe(c); });

    /* 3. hero: play saat terlihat, pause + hentikan animasi saat tidak */
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        hero._on = en.isIntersecting;
        hero.classList.toggle('idle', !en.isIntersecting);
        if (en.isIntersecting) heroPlay(); else heroPause();
      });
    }, { threshold: 0.2 }).observe(hero);

    /* 4. layar sentuh: kartu di tengah layar diputar, satu per satu */
    if (!canHover && C.mobileAutoplay !== false) {
      var tio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) cardStart(en.target); else cardStop(en.target);
        });
      }, { threshold: 0.7 });
      cards.forEach(function (c) { tio.observe(c); });
    }
  }

  /* hemat baterai: pause semua saat tab disembunyikan */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { heroPause(); cardStop(current); }
    else if (hero._on) heroPlay();
  });

  /* ============================================================
     DETAIL (memakai modal yang sama dengan project lain)
     ============================================================ */
  var modal = $('#modal'), mIn = $('#modalIn');

  function openItem(it) {
    if (!modal || !mIn) return;
    mIn.replaceChildren();
    delete modal.dataset.workIndex; /* bukan project dijual: tanpa tombol beli */
    var wrap = el('div', 'ex-in' + (it === feat ? ' rm-theme' : ''));
    var h = el('h3', '', it.title);
    var meta = el('div', 'meta', it.cat + ', ' + it.year);
    var b = badge(false);
    var p = el('p', '', it.desc);
    var note = el('div', 'ex-note');
    note.innerHTML = LOCK;
    var tx = el('span');
    tx.append(el('b', '', 'Project exclusive, tidak dijual. '),
      'Hanya ditampilkan sebagai showcase dan tidak tersedia untuk dibeli.');
    note.appendChild(tx);
    wrap.append(b, h, meta, p, note);
    mIn.appendChild(wrap);

    modal.classList.add('on');
    modal.setAttribute('aria-hidden', 'false');
    mIn.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    var cl = $('#close'); if (cl) cl.focus({ preventScroll: true });

    setTimeout(function () {
      if (!modal.classList.contains('on') || !wrap.isConnected) return;
      showcase(wrap, it);
    }, 120);
  }

  function showcase(wrap, it) {
    var holder = el('div', 'ex-show');
    holder.appendChild(el('div', 'note', 'Memuat showcase...'));
    wrap.appendChild(holder);
    function fallback() {
      holder.replaceChildren();
      var n = el('div', 'note');
      n.append('Showcase tidak dapat dimuat. ');
      var a = el('a', '', 'Buka folder di Google Drive');
      a.href = 'https://drive.google.com/drive/folders/' + it.drive;
      a.target = '_blank'; a.rel = 'noopener noreferrer';
      n.appendChild(a); holder.appendChild(n);
    }
    listDrive(it.drive).then(function (files) {
      if (!modal.classList.contains('on') || !holder.isConnected) return;
      if (!files.length) { fallback(); return; }
      holder.replaceChildren();
      files.forEach(function (f) {
        var box = el('div', 'm');
        var isVid = /^video\//.test(f.mimeType);
        var im = document.createElement('img');
        im.src = thumbUrl(f.id, 1200); im.alt = f.name; im.loading = 'lazy'; im.decoding = 'async';
        im.referrerPolicy = 'no-referrer';
        box.appendChild(im);
        if (isVid) {
          var pl = el('button', 'ex-play');
          pl.type = 'button';
          pl.setAttribute('aria-label', 'Putar video ' + f.name);
          pl.innerHTML = '<span class="ex-play-i"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z"/></svg></span><span>Putar video</span>';
          pl.addEventListener('click', function () {
            if (box.querySelector('iframe')) return;
            var fr = document.createElement('iframe');
            fr.src = 'https://drive.google.com/file/d/' + f.id + '/preview';
            fr.allow = 'autoplay; fullscreen; picture-in-picture';
            fr.allowFullscreen = true; fr.title = f.name;
            fr.referrerPolicy = 'strict-origin-when-cross-origin';
            box.replaceChildren(fr);
          });
          box.appendChild(pl);
        }
        holder.appendChild(box);
      });
    });
  }
})();
