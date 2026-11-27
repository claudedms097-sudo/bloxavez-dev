/* support.js: tombol Saweria + daftar pendukung kecil */
(function () {
  'use strict';
  var C = window.CONFIG || {};
  var LINK = C.saweria || 'https://saweria.co/BloxavezDev';
  var API = C.supportersApi === undefined ? '/api/supporters' : C.supportersApi;
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  /* tombol di hero */
  var act = document.querySelector('.hero .actions');
  if (act) {
    var a = document.createElement('a');
    a.className = 'btn sawer'; a.href = LINK; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = HEART + '<span>Dukung kami</span>';
    act.appendChild(a);
  }

  /* section dukungan, sebelum CTA besar */
  var big = document.querySelector('#home .big');
  if (!big) return;
  var sec = document.createElement('section');
  sec.id = 'support'; sec.className = 'support';
  sec.innerHTML =
    '<div class="sup-grid">' +
      '<div><div class="eyebrow">Dukungan</div><h3>Dukung BLOXAVEZ DEV</h3>' +
      '<p class="lead">Kalau karyaku bermanfaat, dukunganmu lewat Saweria membantu aku terus mengembangkan project berikutnya.</p>' +
      '<a class="btn sawer" target="_blank" rel="noopener" href="' + LINK + '">' + HEART + '<span>Sawer lewat Saweria</span></a></div>' +
      '<div class="sup-board glass">' +
        '<div class="sb-head"><span>PENDUKUNG</span><div class="seg">' +
          '<button type="button" data-m="recent" aria-pressed="true">Terbaru</button>' +
          '<button type="button" data-m="top" aria-pressed="false">Teratas</button></div></div>' +
        '<ol class="sb-list" aria-live="polite"></ol>' +
        '<button type="button" class="sb-more" hidden></button>' +
      '</div>' +
    '</div>';
  big.parentNode.insertBefore(sec, big);

  var list = sec.querySelector('.sb-list'), more = sec.querySelector('.sb-more');
  var items = [], mode = 'recent', expanded = false, state = 'load';

  function rp(n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID'); }
  function ago(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (!(s >= 0)) return '';
    if (s < 3600) return Math.max(1, Math.floor(s / 60)) + ' mnt lalu';
    if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
    if (s < 2592000) return Math.floor(s / 86400) + ' hari lalu';
    return Math.floor(s / 2592000) + ' bln lalu';
  }
  function top() {
    var map = {}, out = [];
    items.forEach(function (it) {            /* items sudah terbaru dulu */
      var k = it.name.toLowerCase();
      if (!map[k]) { map[k] = { name: it.name, amount: 0, message: '', at: it.at }; out.push(map[k]); }
      map[k].amount += it.amount;
      if (!map[k].message && it.message) map[k].message = it.message;
    });
    return out.sort(function (x, y) { return y.amount - x.amount; });
  }
  function empty(t) { var li = document.createElement('li'); li.className = 'sb-empty'; li.style.display = 'block'; li.textContent = t; list.appendChild(li); }

  function render() {
    list.replaceChildren(); more.hidden = true;
    if (state === 'load') return empty('Memuat...');
    if (state === 'err') return empty('Daftar pendukung belum tersedia.');
    var rows = mode === 'top' ? top() : items;
    if (!rows.length) return empty('Belum ada dukungan. Jadilah yang pertama!');
    var limit = expanded ? 20 : 5;
    rows.slice(0, limit).forEach(function (it, i) {
      var li = document.createElement('li'), av = document.createElement('span'), tx = document.createElement('div');
      var b = document.createElement('b'), s = document.createElement('small'), am = document.createElement('span');
      av.className = 'av' + (mode === 'top' && i < 3 ? ' r' + (i + 1) : '');
      av.textContent = mode === 'top' ? i + 1 : (it.name.charAt(0) || '?').toUpperCase();
      tx.className = 'tx'; b.textContent = it.name;
      s.textContent = mode === 'top' ? (it.message || '') : [ago(it.at), it.message].filter(Boolean).join(' · ');
      am.className = 'am'; am.textContent = rp(it.amount);
      tx.append(b, s); li.append(av, tx, am); list.appendChild(li);
    });
    if (rows.length > 5) { more.hidden = false; more.textContent = expanded ? 'Ringkas' : 'Lihat semua'; }
  }

  sec.querySelector('.seg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    mode = b.dataset.m; expanded = false;
    [].forEach.call(sec.querySelectorAll('.seg button'), function (x) { x.setAttribute('aria-pressed', x === b); });
    render();
  });
  more.addEventListener('click', function () { expanded = !expanded; render(); });

  render();
  if (!API) { state = 'err'; render(); return; }
  fetch(API, { headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (j) { items = (j && j.items) || []; state = 'ok'; render(); })
    .catch(function () { state = 'err'; render(); });
})();
