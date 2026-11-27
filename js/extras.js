/* extras.js: muat SETELAH main.js */
(function () {
  'use strict';
  var C = window.CONFIG || {}, W = window.WORKS || [];
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s) { return document.querySelector(s); };

  /* ---- logo dari config ---- */
  if (C.logo) {
    document.querySelectorAll('img[src="favicon.svg"]').forEach(function (i) { i.src = C.logo; });
    ['link[rel=icon]', 'link[rel=apple-touch-icon]'].forEach(function (s) {
      var l = $(s); if (l) { l.removeAttribute('type'); l.href = C.logo; }
    });
    var og = $('meta[property="og:image"]'); if (og) og.content = C.logo;
  }

  /* ---- hero: orb + statistik ---- */
  var hero = $('.hero');
  if (hero) {
    var orb = document.createElement('div');
    orb.className = 'heroorb'; orb.setAttribute('aria-hidden', 'true');
    orb.innerHTML = '<img alt="" src="' + (C.logo || 'favicon.svg') + '">';
    hero.appendChild(orb);
    var cats = W.map(function (w) { return w.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var st = document.createElement('div'); st.className = 'stats';
    [[W.length, 'Project'], [cats.length, 'Kategori'], [1, 'Developer']].forEach(function (s) {
      var d = document.createElement('div'); d.className = 'glass';
      d.innerHTML = '<b>' + s[0] + '</b>' + s[1]; st.appendChild(d);
    });
    hero.appendChild(st);
  }

  /* ---- sumber video preview: w.preview (link langsung) atau video pertama di folder Drive ---- */
  var cache = {};
  function drivePreview(id) {
    if (!C.driveApiKey) return Promise.resolve(null);
    if (!cache[id]) {
      var q = "'" + id + "' in parents and trashed=false and mimeType contains 'video/'";
      cache[id] = fetch('https://www.googleapis.com/drive/v3/files?q=' + encodeURIComponent(q) +
        '&fields=files(id)&orderBy=name&pageSize=1&key=' + C.driveApiKey)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          return j && j.files && j.files[0]
            ? 'https://www.googleapis.com/drive/v3/files/' + j.files[0].id + '?alt=media&key=' + C.driveApiKey : null;
        }).catch(function () { return null; });
    }
    return cache[id];
  }
  function srcOf(w) {
    return w.preview ? Promise.resolve(w.preview) : (w.drive ? drivePreview(w.drive) : Promise.resolve(null));
  }

  /* ---- hover / fokus / scroll (HP) memutar video ---- */
  var list = $('#list');
  if (!list) return;
  var cards = [].slice.call(list.querySelectorAll('.card'));
  var current = null;

  function play(c) { var p = c._v.play(); if (p && p.catch) p.catch(function () {}); }
  function stop(c) {
    if (!c) return;
    c._on = false; c.classList.remove('live');
    if (c._v) c._v.pause();
    if (current === c) current = null;
  }
  function start(c, w) {
    if (reduce || c._bad) return;
    if (current && current !== c) stop(current);
    current = c; c._on = true;
    if (c._v) { play(c); return; }
    srcOf(w).then(function (u) {
      if (!u) { c._bad = true; return; }
      var v = document.createElement('video');
      v.className = 'vid'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.addEventListener('playing', function () { if (c._on) c.classList.add('live'); });
      v.addEventListener('error', function () { c._bad = true; c._v = null; c.classList.remove('live'); v.remove(); });
      v.src = u; c._v = v;
      c.querySelector('.thumb').insertBefore(v, c.querySelector('.tag'));
      if (c._on) play(c);
    });
  }

  cards.forEach(function (c, i) {
    var w = W[i]; if (!w) return;
    if (canHover) {
      c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') start(c, w); });
      c.addEventListener('pointerleave', function () {
        stop(c); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
      });
      c.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = c.getBoundingClientRect();
        c.style.setProperty('--rx', (((e.clientY - r.top) / r.height - .5) * -6).toFixed(2) + 'deg');
        c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 6).toFixed(2) + 'deg');
      });
    }
    c.addEventListener('focus', function () { start(c, w); });
    c.addEventListener('blur', function () { stop(c); });
    c.addEventListener('click', function () { stop(c); });
  });

  /* layar sentuh: video main otomatis saat kartu ada di tengah layar */
  if (!canHover && C.mobileAutoplay !== false && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var i = cards.indexOf(en.target);
        if (en.isIntersecting) start(en.target, W[i]); else stop(en.target);
      });
    }, { threshold: 0.7 });
    cards.forEach(function (c) { io.observe(c); });
  }

  /* ---- filter kategori ---- */
  var all = ['Semua'].concat(W.map(function (w) { return w.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
  if (all.length > 2) {
    var bar = document.createElement('div'); bar.className = 'filters';
    all.forEach(function (name) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'fchip'; b.textContent = name;
      b.setAttribute('aria-pressed', name === 'Semua');
      b.addEventListener('click', function () {
        bar.querySelectorAll('.fchip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        stop(current);
        cards.forEach(function (c, i) { c.hidden = name !== 'Semua' && W[i].cat !== name; });
      });
      bar.appendChild(b);
    });
    list.parentNode.insertBefore(bar, list);
  }
})();
