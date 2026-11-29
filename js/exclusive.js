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

 { key: 'trendsp', title: 'TREND SOMEBODY PLEASURE', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema SOMEBODY PLEASURE dengan transisi kamera yang halus dan pewarnaan sinematik.',
    drive: '', file: '', video: 'somebodypleasuree.mp4', thumb: 'somebodypleasure.png' },
   
  { key: 'perfect', title: 'TREND PERFECT CINEMATIC', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Perfect dengan transisi kamera yang halus dan pewarnaan sinematik.',
    drive: '1x-dFKdyxedjV9x_XzCwihDetoUOWobol', file: '', video: 'perfect.mov', thumb: 'perfect.png' },

  { key: 'dunia', title: 'TREND DUNIA YANG NANTI', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Dunia Yang Nanti dengan suasana tenang dan pengambilan gambar yang emosional.',
    drive: '1NZHlPV1iExIUQ7B4wm_r6ugS7ix3IF8H', file: '', video: '', thumb: 'duniayangnanti.png' },

  { key: 'debu', title: 'TREND BUTIRAN DEBU', cat: 'Cinematic', year: 2026,
    desc: 'Cinematic bertema Butiran Debu dengan nuansa hangat dan sentuhan cahaya yang lembut.',
    drive: '1L_FveLXF_Wt-YypEmd6u6TeJfnZW7VRD', file: '', video: 'butirandebu.mp4', thumb: 'butirandebu.png' }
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
        c._i = r.i; c._thumb = r.w.thumb || '';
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
      fillPics();
    }
    /* gambar diambil dari kartu project yang sama (img / poster / background) */
    function cardPic(i) {
      var c = document.querySelectorAll('#list .card')[i];
      if (!c) return '';
      var im = c.querySelector('img');
      if (im) {
        var u = im.currentSrc || im.getAttribute('src') || im.getAttribute('data-src');
        if (u && !/^data:image\/(gif|svg)/.test(u)) return u;
      }
      var v = c.querySelector('video[poster]');
      if (v) return v.getAttribute('poster');
      var all = [c].concat([].slice.call(c.querySelectorAll('*')));
      for (var n = 0; n < all.length; n++) {
        var m = /url\(["']?(.*?)["']?\)/.exec(getComputedStyle(all[n]).backgroundImage);
        if (m) return m[1];
      }
      return '';
    }
    var FILES = ['AvezGlightThumb.png', 'BalapKarungThumb.png', 'CinematicDirectorThumb.png', 'Fishingv1Thumb.png',
      'GlobalannounceThumb.png', 'Miningv1Thumb.png', 'Mosckitv1Thumb.png', 'NotesboardThumb.png',
      'PetSystemThumbnile.png', 'SimpleBarThumb.png', 'SimplebarvThumb.png', 'TrenddanceThumb.png'];
    function norm(x) { return String(x).toLowerCase().replace(/[^a-z0-9]/g, ''); }
    /* cocokkan judul project dengan nama file: minimal 6 huruf awal sama */
    function guessPic(title) {
      var t = norm(title), best = '', score = 5;
      FILES.forEach(function (f) {
        var n = norm(f.replace(/(thumbnile|thumbnail|thumb)?\.png$/i, '')), k = 0;
        while (k < n.length && n[k] === t[k]) k++;
        if (k > score) { score = k; best = f; }
      });
      return best;
    }
    function fillPics() {
      [].forEach.call(grid.children, function (c) {
        var t = c.firstChild;
        if (t.querySelector('img')) return;
        var src = [c._thumb, cardPic(c._i), guessPic(W[c._i].title)].filter(function (u) {
          return u && !(t._bad && t._bad[u]);
        })[0];
        if (!src) return;
        var im = document.createElement('img');
        im.alt = ''; im.decoding = 'async'; im.referrerPolicy = 'no-referrer';
        im.onerror = function () {
          (t._bad = t._bad || {})[src] = true;
          im.remove(); fillPics();
        };
        im.src = src;
        t.insertBefore(im, t.firstChild);
      });
    }
    draw();
    var list = $('#list'), wait = 0;
    function later() { clearTimeout(wait); wait = setTimeout(fillPics, 120); }
    if (list) {
      new MutationObserver(later).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style', 'poster'] });
      list.addEventListener('load', later, true);
    }
    window.addEventListener('load', later);
    setTimeout(fillPics, 1500); setTimeout(fillPics, 4000);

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
  /* alamat cadangan gambar sampul Drive */
  function picList(src) {
    var m = /drive\.google\.com\/thumbnail\?id=([^&]+)/.exec(src);
    return m ? [src, 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1000'] : [src];
  }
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
    var srcs = picList(src), n = 0;
    im.className = 'ex-pic ok'; im.alt = ''; im.decoding = 'async';
    im.referrerPolicy = 'no-referrer';
    im.onload = function () { im.classList.add('ok'); };
    im.onerror = function () {
      if (++n < srcs.length) { im.src = srcs[n]; return; }
      im.remove(); box._poster = null;
    };
    im.src = srcs[0];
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
  /* seluruh kartu hero bisa diketuk (di HP bagian bawah video tertutup area teks, jadi sebelumnya tidak merespons) */
  hero.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.rm-snd')) return; /* tombol suara punya fungsi sendiri */
    openItem(feat);
  });

  /* ---------- pemutar hero: suara fade + crossfade saat mengulang ---------- */
  var VOL = 0.55;        // volume maksimal (0 - 1)
  var FADE_IN = 1.8;     // detik
  var FADE_OUT = 0.7;    // detik
  var XFADE = 1.6;       // detik blend akhir video -> awal video

  var H = { v: null, g: null, i: 0, want: false, fading: false, sound: true,
            primed: false, ctx: null, master: null, raf: 0, stopT: 0, build: null };

  var sndBtn = el('button', 'rm-snd');
  sndBtn.type = 'button';
  top.appendChild(sndBtn);

  function drawBtn() {
    var on = H.sound && H.primed;
    sndBtn.textContent = on ? '🔊 Suara aktif' : '🔇 Aktifkan suara';
    sndBtn.setAttribute('aria-pressed', String(on));
  }
  drawBtn();
  if (lite) sndBtn.hidden = true; // video tidak diputar di mode hemat

  function modalOpen() { var m = $('#modal'); return !!document.querySelector('.ex-view') || (!!m && m.classList.contains('on')); }
  function setGain(i, x) { if (H.g) H.g[i].gain.value = x; }
  function ramp(to, dur) {
    if (!H.master) return;
    var p = H.master.gain, t = H.ctx.currentTime;
    p.cancelScheduledValues(t);
    p.setValueAtTime(p.value, t);
    p.linearRampToValueAtTime(to, t + dur);
  }

  /* dua elemen video: bergantian supaya bisa saling blend */
  function heroBuild() {
    if (lite || media._bad) return Promise.resolve(false);
    if (!H.build) H.build = prepare(feat).then(function (m) {
      setPoster(media, m.poster);
      if (!m.video) { H.build = null; return false; }
      H.v = [0, 1].map(function (_, n) {
        var v = mountVideo(media, m.video, n && !canHover ? 'metadata' : 'auto'); /* HP: hemat memori supaya tab tidak dibuang browser */
        v.loop = false;          // pengulangan diatur manual
        v.style.opacity = '0';
        return v;
      });
      /* kalau pengunjung sudah pernah tap/klik, suara langsung aktif */
      if (navigator.userActivation && navigator.userActivation.hasBeenActive) setTimeout(unlock, 0);
      return true;
    });
    return H.build;
  }

  function tick() {
    H.raf = requestAnimationFrame(tick);
    var a = H.v[H.i], j = 1 - H.i, b = H.v[j];
    if (!a.duration) return;
    var xf = Math.min(XFADE, a.duration / 4);

    if (!H.fading) {
      if (a.currentTime > 0) a.style.opacity = '1';
      if (H.want && (a.ended || a.duration - a.currentTime <= xf)) {
        H.fading = true;
        a.style.transition = b.style.transition = 'none';
        a.style.zIndex = 1; b.style.zIndex = 2;   // video baru di atas
        b.style.opacity = '0';
        b.currentTime = 0;
        safePlay(b);
      }
      return;
    }

    var p = Math.min(b.currentTime / xf, 1);
    b.style.opacity = p;
    setGain(H.i, Math.cos(p * Math.PI / 2));      // suara lama turun
    setGain(j, Math.sin(p * Math.PI / 2));        // suara baru naik
    if (p >= 1) {
      a.pause(); a.currentTime = 0; a.style.opacity = '0';
      setGain(H.i, 0); setGain(j, 1);
      H.i = j; H.fading = false;
    }
  }

  function heroPlay() {
    H.want = !!hero._on && !document.hidden && !modalOpen() && !current;
    if (!H.want) return;
    clearTimeout(H.stopT);
    heroBuild().then(function (ok) {
      if (!ok || !H.want || media._bad) return;
      media._want = true;
      safePlay(H.v[H.i]);
      if (H.fading) safePlay(H.v[1 - H.i]);
      if (H.primed && H.sound) { H.ctx.resume(); ramp(VOL, FADE_IN); }
      if (!H.raf) H.raf = requestAnimationFrame(tick);
    });
  }

  function heroStop() {
    media._want = false;
    cancelAnimationFrame(H.raf); H.raf = 0;
    if (H.v) H.v.forEach(function (v) { v.pause(); });
  }

  function heroPause() {
    H.want = false;
    clearTimeout(H.stopT);
    ramp(0, FADE_OUT);
    /* tunggu fade out selesai baru pause */
    H.stopT = setTimeout(heroStop, H.primed && H.sound ? FADE_OUT * 1000 : 0);
  }

  /* membuka izin suara (wajib dipanggil dari klik / tombol keyboard) */
  function unlock() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !H.v || H.primed || !H.sound || media._bad) return;
    if (!H.ctx) {
      H.ctx = new AC();
      H.master = H.ctx.createGain();
      H.master.gain.value = 0;
      H.master.connect(H.ctx.destination);
      H.g = H.v.map(function (v, i) {
        var g = H.ctx.createGain();
        g.gain.value = i === H.i ? 1 : 0;
        H.ctx.createMediaElementSource(v).connect(g);
        g.connect(H.master);
        return g;
      });
    }
    H.ctx.resume();
    Promise.all(H.v.map(function (v, i) {
      v.muted = false; v.removeAttribute('muted');
      return Promise.resolve(v.play()).then(function () {
        if (!(H.want && (i === H.i || H.fading))) v.pause();
      });
    })).then(function () {
      H.primed = true; drawBtn();
      if (H.want) ramp(VOL, FADE_IN);
    }).catch(function () {
      if (H.primed) return;
      H.v.forEach(function (v) { v.muted = true; });
      if (H.want) heroPlay();
    });
  }

  function gesture(e) {
    if (e.key === 'Escape' || sndBtn.contains(e.target)) return;
    unlock();
    unlockCards();
  }
  /* sentuhan pertama di mana saja langsung mengaktifkan suara */
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) {
    document.addEventListener(n, gesture, true);
  });

  sndBtn.addEventListener('click', function () {
    if (H.sound && H.primed) {            // matikan
      H.sound = false; ramp(0, FADE_OUT);
      if (current && current._tl._v) current._tl._v.muted = true;
    } else {                              // nyalakan
      H.sound = true;
      if (H.primed) { H.ctx.resume(); if (H.want) ramp(VOL, FADE_IN); }
      else if (H.v) unlock();             // langsung di dalam klik (penting untuk iPhone)
      else heroBuild().then(unlock);
      unlockCards();
      if (current && current._tl._v) cardSound(current._tl._v);
    }
    drawBtn();
  });

  /* modal dibuka: hero berhenti; ditutup: lanjut lagi */
  if ($('#modal')) new MutationObserver(function () {
    if (modalOpen()) { cardStop(current); heroPause(); } else if (hero._on) heroPlay();
  }).observe($('#modal'), { attributes: true, attributeFilter: ['class'] });

  /* ============================================================
     KARTU EXCLUSIVE LAIN (glass + aksen emas)
     ============================================================ */
  var cards = [], current = null, cardAudio = false;

  /* volume naik / turun pelan (iPhone mengabaikan volume, suaranya langsung) */
  function fadeVol(v, to, dur, done) {
    clearInterval(v._f);
    var from = v.volume, t0 = Date.now();
    v._f = setInterval(function () {
      var p = Math.min((Date.now() - t0) / (dur * 1000), 1);
      v.volume = Math.max(0, Math.min(1, from + (to - from) * p));
      if (p >= 1) { clearInterval(v._f); if (done) done(); }
    }, 40);
  }
  /* putar kartu dengan suara; kalau browser menolak, putar bisu dulu */
  function cardSound(v) {
    clearInterval(v._f);
    v.muted = !(H.sound && cardAudio);
    if (!v.muted) v.volume = 0;
    var p = v.play();
    if (p && p.then) p.then(function () {
      if (!v.muted) fadeVol(v, VOL, FADE_IN);
    }).catch(function (e) {
      if (v.muted || e.name !== 'NotAllowedError') return;
      v.muted = true; safePlay(v);
    });
  }
  function cardMount(c, m) {
    setPoster(c._tl, m.poster);
    if (!m.video || lite || c._tl._v || c._tl._bad) return;
    mountVideo(c._tl, m.video, 'metadata');
  }
  /* sekali tap/klik: beri izin suara ke semua video kartu */
  function unlockCards() {
    if (!H.sound) return;
    cardAudio = true;
    cards.forEach(function (c) {
      var v = c._tl._v;
      if (!v) return;
      if (c === current) { if (v.muted) cardSound(v); return; }
      if (v._ok || !v.paused) return;
      v.muted = false; v.volume = 0;
      var p = v.play();
      if (p && p.then) p.then(function () { v._ok = true; if (c !== current) v.pause(); }).catch(function () {});
    });
  }

  function cardStop(c) {
    if (!c) return;
    c._on = false; c._tl._want = false;
    c._tl.classList.remove('live');
    var v = c._tl._v;
    if (v) {
      if (v.muted) v.pause();
      else fadeVol(v, 0, FADE_OUT, function () { v.pause(); });
    }
    if (current === c) {
      current = null;
      setTimeout(function () { if (!current && hero._on) heroPlay(); }, 60);
    }
  }
  function cardStart(c) {
    if (lite || c._tl._bad || modalOpen()) return;
    if (current && current !== c) cardStop(current);
    current = c; c._on = true; c._tl._want = true;
    heroPause(); /* hanya satu suara dalam satu waktu */
    if (c._tl._v) { cardSound(c._tl._v); return; }
    prepare(c._it).then(function (m) {
      if (!c._on) return;
      cardMount(c, m);
      if (c._tl._v) cardSound(c._tl._v);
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
    c._it = it; c._tl = t;
    c.addEventListener('click', function () { cardStop(c); openItem(it); });

    if (canHover) {
      c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') cardStart(c); });
      c.addEventListener('pointerleave', function () { cardStop(c); });
    }
    c.addEventListener('focus', function () { cardStart(c); });
    c.addEventListener('blur', function () { cardStop(c); });

    /* efek premium: glow + hati melayang */
    var aura = el('i', 'ex-aura'); aura.setAttribute('aria-hidden', 'true');
    var love = el('div', 'ex-love'); love.setAttribute('aria-hidden', 'true');
    for (var n = 0; n < 5; n++) {
      var h2 = el('i'); h2.innerHTML = HEART;
      h2.style.setProperty('--x', (8 + n * 20) + '%');
      h2.style.setProperty('--s', (10 + (n * 5) % 9) + 'px');
      h2.style.setProperty('--t', (4.5 + (n * 3) % 4) + 's');
      h2.style.setProperty('--d', (-n * 1.3 - i * 0.7) + 's');
      love.appendChild(h2);
    }
    t.appendChild(love);
    c.appendChild(aura);

    grid.appendChild(c);
    cards.push(c);
  });

  /* ---------- HP: tap cadangan kalau klik tertahan elemen / script lain ----------
     Hanya berlaku bila elemen PALING ATAS di titik sentuh memang kartu exclusive.
     (Dulu semua elemen di bawah titik sentuh ikut diperiksa, sehingga mengetuk tombol di dashboard / menu
     / dialog tembus ke kartu trend di belakangnya dan membukanya.) */
  function layerOpen() {
    return document.body.classList.contains('in-app') ||
      !!document.querySelector('.dlg.on,.side.on,.qmodal.on,.mon-ov,.rm-gate,.ex-view,.bx-cf,.bx-flash,.bx-set.open');
  }
  var tap = null;
  window.addEventListener('pointerdown', function (e) {
    tap = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, t: Date.now() };
  }, true);
  window.addEventListener('pointerup', function (e) {
    var d = tap; tap = null;
    if (!d || layerOpen() || modalOpen() || Date.now() - d.t > 600 || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 12) return;
    var top = document.elementFromPoint(e.clientX, e.clientY);
    if (!top || top.closest('header,nav,.modal,.side,.scrim,.app5')) return;
    var c = top.closest('.ex-card');
    if (c) setTimeout(function () { if (!layerOpen() && !modalOpen()) { cardStop(c); openItem(c._it); } }, 380);
  }, true);

  /* animasi kartu hanya jalan saat terlihat */
  if (hasIO) {
    var fx = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle('idle', !en.isIntersecting); });
    });
    cards.forEach(function (c) { fx.observe(c); });
  }

  /* ============================================================
     OBSERVER: siapkan video hero lebih awal, putar hanya yang terlihat
     ============================================================ */
  reveal(hero); cards.forEach(reveal);
  if (!hasIO) {
    hero._on = true; heroPlay();
    others.forEach(function (it, i) { prepare(it).then(function (m) { setPoster(cards[i]._tl, m.poster); }); });
  } else {
    /* dekat layar: ambil poster; untuk hero, video langsung disiapkan agar siap saat terlihat */
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        near.unobserve(en.target);
        var isHero = en.target === hero;
        var it = isHero ? feat : en.target._it;
        var box = isHero ? media : en.target._tl;
        prepare(it).then(function (m) {
          setPoster(box, m.poster);
          if (isHero) heroBuild(); /* siapkan 2 video lebih awal */
          else cardMount(en.target, m); /* siap lebih awal supaya bisa diberi izin suara */
        });
      });
    }, { rootMargin: '800px 0px' });
    near.observe(hero); cards.forEach(function (c) { near.observe(c); });

    /* hemat memori: video kartu yang sudah jauh dari layar dilepas, dipasang lagi saat mendekat.
       Memori berlebih adalah penyebab utama browser HP membuang tab lalu memuat ulang halaman. */
    function cardFree(c) {
      var v = c._tl._v; if (!v || c === current) return;
      clearInterval(v._f); v.pause(); v.removeAttribute('src');
      try { v.load(); } catch (e) {}
      v.remove(); c._tl._v = null; c._tl._bad = false; c._tl.classList.remove('live'); c._freed = true;
    }
    var mem = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var c = en.target;
        if (!en.isIntersecting) cardFree(c);
        else if (c._freed) { c._freed = false; prepare(c._it).then(function (m) { cardMount(c, m); }); }
      });
    }, { rootMargin: '1400px 0px' });
    cards.forEach(function (c) { mem.observe(c); });

    /* hero: play saat minimal 30% terlihat, pause + hentikan animasi saat tidak */
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        hero._on = en.intersectionRatio >= 0.3;
        hero.classList.toggle('idle', !en.isIntersecting);
        if (hero._on) heroPlay(); else heroPause();
      });
    }, { threshold: [0, 0.3] }).observe(hero);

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
     DETAIL EXCLUSIVE (jendela sendiri, tidak bergantung script lain)
     ============================================================ */
  var view = null, oldFlow = '', lastFocus = null;

  function closeItem() {
    if (!view) return;
    view.remove(); view = null;
    document.body.style.overflow = oldFlow;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    if (hero._on) heroPlay();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeItem(); });

  function openItem(it) {
    if (view || document.body.classList.contains('in-app')) return; /* jangan buka di belakang dashboard */
    lastFocus = document.activeElement;
    view = el('div', 'ex-view');
    view.setAttribute('role', 'dialog');
    view.setAttribute('aria-modal', 'true');
    view.setAttribute('aria-label', it.title);
    var sheet = el('div', 'ex-sheet'), wrap = el('div', 'ex-in' + (it === feat ? ' rm-theme' : ''));
    var cl = el('button', 'ex-x', '\u2715');
    cl.type = 'button'; cl.setAttribute('aria-label', 'Tutup');
    cl.addEventListener('click', closeItem);
    var note = el('div', 'ex-note');
    note.innerHTML = LOCK;
    var tx = el('span');
    tx.append(el('b', '', 'System exclusive, tidak dijual. '),
      'Hanya ditampilkan sebagai showcase dan tidak tersedia untuk dibeli.');
    note.appendChild(tx);
    var holder = el('div', 'ex-show');
    wrap.append(badge(), el('h3', '', it.title), el('div', 'meta', it.cat + ', ' + it.year), holder, el('p', '', it.desc), note);
    sheet.append(cl, wrap);
    view.appendChild(sheet);
    var t0 = Date.now();
    /* abaikan "klik hantu" susulan dari ketukan yang sama (iOS), supaya jendela tidak langsung menutup lagi */
    view.addEventListener('click', function (e) { if (e.target === view && Date.now() - t0 > 450) closeItem(); });

    oldFlow = document.body.style.overflow;
    document.body.appendChild(view);
    document.body.style.overflow = 'hidden';
    cardStop(current); heroPause();
    cl.focus({ preventScroll: true });
    showcase(holder, it);
  }

  function showcase(holder, it) {
    function media(node) {
      var box = el('div', 'm'); box.appendChild(node); holder.appendChild(box);
    }
    function picture() {
      if (!it.thumb) return;
      var im = document.createElement('img'); im.alt = it.title; im.src = it.thumb; media(im);
    }
    function link() {
      if (!it.drive) return;
      var a = el('a', 'ex-link', 'Buka video di Google Drive');
      a.href = 'https://drive.google.com/drive/folders/' + it.drive;
      a.target = '_blank'; a.rel = 'noopener noreferrer';
      holder.appendChild(a);
    }
    function fromDrive() {
      picture(); /* gambar tampil dulu */
      listDrive(it.drive).then(function (files) {
        if (!holder.isConnected) return;
        var vids = files.filter(function (f) { return /^video\//.test(f.mimeType); });
        if (!vids.length) { link(); return; }
        holder.replaceChildren();
        vids.forEach(function (f) {
          var fr = document.createElement('iframe');
          fr.src = 'https://drive.google.com/file/d/' + f.id + '/preview';
          fr.allow = 'autoplay; fullscreen; picture-in-picture';
          fr.allowFullscreen = true; fr.title = f.name;
          media(fr);
        });
        link();
      });
    }
    if (it.video) {
      var v = document.createElement('video'), failed = false;
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', '');
      v.loop = true; v.preload = 'metadata'; v.src = it.video; if (it.thumb) v.poster = it.thumb;
      /* format tidak didukung HP tertentu (mis. .mov di Android): pakai Google Drive sebagai cadangan */
      v.addEventListener('error', function () {
        if (failed) return; failed = true;
        if (!holder.isConnected) return;
        holder.replaceChildren();
        if (it.drive) fromDrive();
        else { picture(); holder.appendChild(el('p', 'ex-link', 'Video belum bisa diputar di perangkat ini.')); }
      });
      media(v); safePlay(v);
      return;
    }
    fromDrive();
  }
})();

/* ============================================================
   LAYAR WELCOME (satu klik di sini sekaligus mengizinkan suara)
   ============================================================ */
(function () {
  'use strict';
  if (!document.querySelector('.rm')) return;
  var KEY = 'bx_nama', SEEN = 'bx_wc_seen', nama = '';
  try { nama = localStorage.getItem(KEY) || ''; } catch (e) {}

  /* Layar welcome hanya muncul sekali. Dulu, setiap browser HP memuat ulang tab (misalnya setelah lama di
     latar belakang) pengunjung kembali ke layar ini. Sekarang dilewati bila: sudah pernah dilihat dalam
     12 jam terakhir, tab yang sama sedang dimuat ulang, atau pengunjung membuka alamat halaman lain (#order dst). */
  var seen = 0, alive = false;
  try { seen = +localStorage.getItem(SEEN) || 0; alive = sessionStorage.getItem('bx_alive') === '1'; } catch (e) {}
  var hh = location.hash.replace('#', '');
  if (alive || Date.now() - seen < 12 * 3600e3 || (hh && hh !== 'home' && hh !== 'exclusive')) return;

  var jam = new Date().getHours();
  var waktu = jam < 4 ? 'Selamat malam' : jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang'
            : jam < 18 ? 'Selamat sore' : 'Selamat malam';

  var gate = document.createElement('div');
  gate.className = 'rm-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'wcTitle');
  var hati = '';
  for (var i = 0; i < 12; i++) {
    hati += '<i style="--x:' + ((i * 37) % 96 + 2) + '%;--s:' + (10 + (i * 7) % 14) + 'px;--t:' +
      (6 + (i * 3) % 6) + 's;--d:' + (-i * 0.9) + 's"></i>';
  }
  gate.innerHTML =
    '<div class="wc-spark" aria-hidden="true">' + hati + '</div>' +
    '<form class="wc-card" novalidate>' +
      '<div class="wc-side"><span class="wc-logo"><img src="favicon.svg" alt="Logo BLOXAVEZ DEV"></span>' +
        '<strong>BLOXAVEZ DEV</strong><em>Roblox developer</em></div>' +
      '<div class="wc-body">' +
      '<span class="wc-time"></span>' +
      '<h2 id="wcTitle">Welcome, <b></b></h2>' +
      '<p>Selamat datang di BLOXAVEZ DEV. Lihat sistem, UI, dan cinematic Roblox pilihan.</p>' +
      '<input maxlength="20" placeholder="Nama kamu (opsional)" aria-label="Nama kamu" autocomplete="nickname">' +
      '<button type="submit" class="wc-main">Explore &rarr;</button>' +
      '<button type="button" class="wc-alt">Langsung order</button>' +
      '<div class="wc-g"></div>' +
      '<small>Nyalakan volume untuk pengalaman terbaik</small>' +
      '<small class="wc-priv">Nama dan waktu kunjungan dicatat untuk statistik. Email dan foto hanya tersimpan jika kamu memilih masuk dengan Google.</small>' +
      '</div>' +
    '</form>';

  var form = gate.querySelector('form'), input = gate.querySelector('input'),
      who = gate.querySelector('h2 b');
  gate.querySelector('.wc-time').textContent = waktu;
  function sapa() { who.textContent = input.value.trim() || 'Developer'; }
  input.value = nama; sapa();
  input.addEventListener('input', sapa);

  var lama = document.body.style.overflow, done = false;
  function tutup(tujuan) {
    if (done) return;
    done = true;
    try { localStorage.setItem(KEY, input.value.trim()); localStorage.setItem(SEEN, String(Date.now())); sessionStorage.setItem('bx_alive', '1'); } catch (e) {}
    if (window.bxVisit) bxVisit.ping(); /* kirim nama yang baru diketik */
    input.blur();
    gate.classList.add('off');
    document.body.style.overflow = lama;
    setTimeout(function () {
      gate.remove();
      var b = tujuan && document.querySelector(tujuan);
      if (b) b.click(); /* pakai navigasi bawaan web */
    }, 600);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); tutup('[data-scroll="exclusive"]'); });
  gate.querySelector('.wc-alt').addEventListener('click', function () { tutup('[data-go="order"]'); });
  gate.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });

  document.body.appendChild(gate);
  document.body.style.overflow = 'hidden';

  /* tombol Google (hanya bila googleClientId diisi di config.js); script ux.js dimuat sesudah file ini */
  setTimeout(function () {
    var g = gate.querySelector('.wc-g');
    if (!g) return;
    if (window.bxVisit && bxVisit.enabled()) bxVisit.mountGoogle(g); else g.remove();
  }, 60);
})();
