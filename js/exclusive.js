/* ============================================================
   SYSTEM EXCLUSIVE (not for sale) + TOP MOST POPULAR
   Dimuat SETELAH main.js. Sengaja dipisah dari works.js supaya
   item exclusive tidak ikut hitungan "terjual" dan tanpa tombol beli.

   Sumber video tiap item (urutan prioritas):
   1. video : link mp4 sendiri, mis. 'assets/romance.mp4'  (PALING MULUS, disarankan)
   2. file  : ID satu file video di Google Drive (bagian /d/ID/ pada link file)
   3. drive : ID folder Drive, video pertama di folder dipakai otomatis
   thumb (opsional) = gambar sampul, kalau kosong diambil dari Drive.
   ============================================================ */
var EXCLUSIVE = [
  { key: 'romance', featured: true,
    title: 'TREND ROMANCE', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema romansa: kamera lembut, warna hangat, dan momen yang terasa seperti adegan film.',
    drive: '1kgAZxOMVMn9hkSWl8P5AIdUwr5BkQkf9', file: '', video: 'romanceee.mp4', thumb: '' },

  { key: 'perfect', title: 'TREND PERFECT CINEMATIC', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Perfect dengan transisi kamera yang halus dan pewarnaan sinematik.',
    drive: '1x-dFKdyxedjV9x_XzCwihDetoUOWobol', file: '', video: '', thumb: '' },

  { key: 'dunia', title: 'TREND DUNIA YANG NANTI', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Dunia Yang Nanti dengan suasana tenang dan pengambilan gambar yang emosional.',
    drive: '1NZHlPV1iExIUQ7B4wm_r6ugS7ix3IF8H', file: '', video: '', thumb: '' },

  { key: 'debu', title: 'TREND BUTIRAN DEBU', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Butiran Debu dengan nuansa hangat dan sentuhan cahaya yang lembut.',
    drive: '1L_FveLXF_Wt-YypEmd6u6TeJfnZW7VRD', file: '', video: '', thumb: '' }
];

(function () {
  'use strict';

  var C = window.CONFIG || {}, D = window.EXCLUSIVE || [], W = window.WORKS || [];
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

  /* muncul halus saat di-scroll (dipakai bersama) */
  var rev = hasIO ? new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      rev.unobserve(en.target);
      en.target.classList.add('in');
    });
  }, { threshold: 0.08 }) : null;
  function reveal(e) { if (rev) rev.observe(e); else e.classList.add('in'); }

  /* ============================================================
     TOP MOST POPULAR (project dengan pembelian terbanyak)
     ============================================================ */
  (function popular() {
    var works = $('#works');
    if (!works || !W.length) return;
    var sec = el('section'); sec.id = 'popular';
    sec.setAttribute('aria-label', 'Top most popular');
    sec.append(el('div', 'eyebrow', 'Terlaris'), el('h3', '', 'Top Most Popular'),
      el('p', 'lead', 'Sistem dengan pembelian terbanyak, diurutkan dari yang paling laris.'));
    var grid = el('div', 'pop-grid'); sec.appendChild(grid);
    works.parentNode.insertBefore(sec, works);

    var live = {};
    function total(w) { return (w.sold || 0) + (live[w.title] || 0); }

    function draw() {
      var rows = W.map(function (w, i) { return { w: w, i: i, n: total(w) }; })
        .sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
      var max = rows.length ? Math.max(rows[0].n, 1) : 1;
      grid.replaceChildren();
      rows.forEach(function (r, k) {
        var c = el('button', 'pop glass' + (k === 0 ? ' first' : ''));
        c.type = 'button';
        c.setAttribute('aria-label', 'Peringkat ' + (k + 1) + ': ' + r.w.title + ', ' + r.n + ' terjual');
        var t = el('div', 'pop-thumb');
        if (r.w.thumb) {
          var im = document.createElement('img');
          im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = r.w.thumb;
          t.appendChild(im);
        }
        t.appendChild(el('span', 'pop-rank', String(k + 1)));
        var m = el('div', 'pop-meta');
        m.append(el('b', '', r.w.title), el('span', '', r.w.cat));
        var s = el('div', 'pop-sold');
        var line = el('div', 'pop-line');
        var num = el('b', '', String(r.n));
        line.append(num, document.createTextNode(' terjual'));
        var bar = el('div', 'pop-bar'), fill = el('i');
        fill.style.transform = 'scaleX(' + Math.max(r.n / max, .04).toFixed(3) + ')';
        bar.appendChild(fill);
        s.append(line, bar);
        c.append(t, m, s);
        c.addEventListener('click', function () {
          var cs = document.querySelectorAll('#list .card');
          if (cs[r.i]) cs[r.i].click(); /* buka detail project yang sama */
        });
        grid.appendChild(c);
        reveal(c);
      });
    }
    draw();

    /* angka asli dari server (jumlah order), sama seperti label "terjual" di kartu */
    fetch('/api/orders?stats=1').then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok && j.sold) { live = j.sold; draw(); }
    }).catch(function () {});
  })();

  /* ============================================================
     SYSTEM EXCLUSIVE
     ============================================================ */
  var host = $('#exclusive');
  if (!host || !D.length) return;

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
        .catch(function () { delete cache[id]; return []; }); /* gagal: boleh dicoba lagi */
    }
    return cache[id];
  }
  function thumbUrl(id, w) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 1000); }
  /* beberapa alamat untuk satu file Drive; kalau satu gagal, pemutar mencoba berikutnya */
  function driveSrcs(id) {
    var a = [];
    if (C.driveApiKey) a.push('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media&key=' + C.driveApiKey);
    a.push('https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t');
    return a;
  }

  /* sumber video + poster tiap item (dimuat malas) */
  function prepare(it) {
    if (it._p) return it._p;
    var p;
    if (it.video || it.file) {
      p = Promise.resolve({
        video: it.video ? [it.video] : driveSrcs(it.file),
        poster: it.thumb || (it.file ? thumbUrl(it.file, 1100) : null)
      });
    } else {
      p = listDrive(it.drive).then(function (files) {
        var v = files.filter(function (f) { return /^video\//.test(f.mimeType); })[0];
        var im = files.filter(function (f) { return /^image\//.test(f.mimeType); })[0];
        var pic = v || im;
        return {
          video: v ? driveSrcs(v.id) : null,
          poster: it.thumb || (pic ? thumbUrl(pic.id, 1100) : null)
        };
      });
    }
    it._p = p.then(function (m) {
      if (!m.video && !m.poster && (it._tries = (it._tries || 0) + 1) < 3) it._p = null; /* coba lagi nanti */
      return m;
    });
    return it._p;
  }

  /* ---------- pemutar video ringan, dengan alamat cadangan ---------- */
  function mountVideo(box, srcs, preload) {
    var v = document.createElement('video'), n = 0;
    v.className = 'ex-vid';
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', '');
    v.preload = preload || 'metadata';
    v.addEventListener('playing', function () { box.classList.add('live'); });
    v.addEventListener('error', function () {
      if (++n < srcs.length) { v.src = srcs[n]; if (box._want) safePlay(v); return; }
      box._bad = true; box.classList.remove('live'); v.remove(); box._v = null;
    });
    v.src = srcs[0];
    box.appendChild(v);
    box._v = v;
    return v;
  }
  function safePlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  /* ---------- gambar sampul ---------- */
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

  var feat = D.filter(function (d) { return d.featured; })[0] || D[0];
  var others = D.filter(function (d) { return d !== feat; });
  var featHost = $('#exFeatured'), grid = $('#exGrid');
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.5 2.7 5 6 5c2 0 3.4 1.1 4.1 2.3h3.8C14.6 6.1 16 5 18 5c3.3 0 5.1 3.5 3.6 6.9C19.5 16.4 12 21 12 21z"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  var CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.6 4L12 5l4.4 7L21 8l-2 11H5z"/></svg>';

  function badge() {
    var b = el('span', 'ex-badge');
    b.innerHTML = STAR + '<b>Exclusive</b><i></i><span>Not for sale</span>';
    return b;
  }

  /* ============================================================
     HERO: TREND ROMANCE (video memudar, otomatis tampil)
     ============================================================ */
  var hero = el('article', 'rm');
  hero.setAttribute('aria-label', feat.title);

  var glow = el('div', 'rm-glow'); glow.setAttribute('aria-hidden', 'true');
  var media = el('div', 'rm-media');
  media.appendChild(el('div', 'rm-fallback'));
  var parts = el('div', 'rm-parts'); parts.setAttribute('aria-hidden', 'true');
  for (var k = 0; k < 4; k++) {
    var pp = el('i', 'rm-p'); pp.innerHTML = HEART;
    pp.style.setProperty('--x', (14 + k * 22) + '%');
    pp.style.setProperty('--s', (11 + (k * 4) % 9) + 'px');
    pp.style.setProperty('--t', (11 + (k * 2) % 5) + 's');
    pp.style.setProperty('--d', (-k * 2.6) + 's');
    pp.style.setProperty('--dx', ((k % 2 ? 1 : -1) * (12 + k * 4)) + 'px');
    parts.appendChild(pp);
  }

  var body = el('div', 'rm-body');
  var top = el('div', 'rm-tags');
  var rank = el('span', 'rm-top');
  rank.innerHTML = CROWN + '<b>TOP 1</b><span>Cinematic</span>';
  top.append(badge(), rank);
  var title = el('h4', 'rm-title', feat.title);
  var btn = el('button', 'rm-btn');
  btn.type = 'button';
  btn.innerHTML = '<span>Lihat showcase</span>' + HEART;
  body.append(top, title, el('p', 'rm-desc', feat.desc), btn);

  hero.append(glow, media, parts, body);
  featHost.appendChild(hero);
  btn.addEventListener('click', function () { openItem(feat); });
  media.addEventListener('click', function () { openItem(feat); });

  function heroPlay() {
    if (lite || media._bad) return;
    media._want = true;
    if (media._v) { safePlay(media._v); return; }
    prepare(feat).then(function (m) {
      setPoster(media, m.poster);
      if (!m.video || media._v || media._bad || !hero._on) return;
      safePlay(mountVideo(media, m.video, 'auto'));
    });
  }
  function heroPause() { media._want = false; if (media._v) media._v.pause(); }

  /* ============================================================
     KARTU EXCLUSIVE LAIN (glass + aksen emas)
     ============================================================ */
  var cards = [], current = null;

  function cardStop(c) {
    if (!c) return;
    c._on = false; c._t._want = false;
    c._t.classList.remove('live');
    if (c._t._v) c._t._v.pause();
    if (current === c) current = null;
  }
  function cardStart(c) {
    if (lite || c._t._bad) return;
    if (current && current !== c) cardStop(current);
    current = c; c._on = true; c._t._want = true;
    if (c._t._v) { safePlay(c._t._v); return; }
    prepare(c._it).then(function (m) {
      setPoster(c._t, m.poster);
      if (!m.video || c._t._v || c._t._bad || !c._on) return;
      safePlay(mountVideo(c._t, m.video, 'auto'));
    });
  }

  others.forEach(function (it, i) {
    var c = el('button', 'ex-card glass');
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
     OBSERVER: siapkan video hero lebih awal, putar hanya yang terlihat
     ============================================================ */
  reveal(hero); cards.forEach(reveal);
  if (!hasIO) {
    hero._on = true; heroPlay();
    others.forEach(function (it, i) { prepare(it).then(function (m) { setPoster(cards[i]._t, m.poster); }); });
  } else {
    /* dekat layar: ambil poster; untuk hero, video langsung disiapkan agar siap saat terlihat */
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        near.unobserve(en.target);
        var isHero = en.target === hero;
        var it = isHero ? feat : en.target._it;
        var box = isHero ? media : en.target._t;
        prepare(it).then(function (m) {
          setPoster(box, m.poster);
          if (isHero && m.video && !lite && !media._v && !media._bad) {
            mountVideo(media, m.video, 'auto');
            if (hero._on) heroPlay();
          }
        });
      });
    }, { rootMargin: '800px 0px' });
    near.observe(hero); cards.forEach(function (c) { near.observe(c); });

    /* hero: play saat terlihat, pause + hentikan animasi saat tidak */
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        hero._on = en.isIntersecting;
        hero.classList.toggle('idle', !en.isIntersecting);
        if (en.isIntersecting) heroPlay(); else heroPause();
      });
    }, { threshold: 0.15 }).observe(hero);

    /* layar sentuh: kartu di tengah layar diputar, satu per satu */
    if (!canHover && C.mobileAutoplay !== false) {
      var tio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) cardStart(en.target); else cardStop(en.target);
        });
      }, { threshold: 0.7 });
      cards.forEach(function (c) { tio.observe(c); });
    }
  }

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
    var p = el('p', '', it.desc);
    var note = el('div', 'ex-note');
    note.innerHTML = LOCK;
    var tx = el('span');
    tx.append(el('b', '', 'System exclusive, tidak dijual. '),
      'Hanya ditampilkan sebagai showcase dan tidak tersedia untuk dibeli.');
    note.appendChild(tx);
    wrap.append(badge(), h, meta, p, note);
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
