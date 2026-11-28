/* app3.js: akun, sidebar, tombol beli, jumlah terjual, progress order */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var TK = 'bx_token', ST = ['Menunggu', 'Diskusi', 'Dikerjakan', 'Revisi', 'Selesai'];
  var me = null, project = '';
  var tok = function () { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function api(path, opt) {
    opt = opt || {}; var h = { 'Content-Type': 'application/json' };
    if (tok()) h.Authorization = 'Bearer ' + tok();
    return fetch(path, { method: opt.body ? 'POST' : 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); });
  }

  /* ---------- dialog generik ---------- */
  function dialog(wide) {
    var d = el('div', 'dlg' + (wide ? ' wide' : '')), b = el('div', 'box');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.appendChild(b);
    d.addEventListener('click', function (e) { if (e.target === d) shut(d); });
    document.body.appendChild(d);
    return { d: d, b: b, open: function () { requestAnimationFrame(function () { d.classList.add('on'); }); } };
  }
  function shut(d) { d.classList.remove('on'); }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { [].forEach.call(document.querySelectorAll('.dlg.on'), shut); closeSide(); } });

  /* ---------- sidebar + tombol menu ---------- */
  var scrim = el('div', 'scrim'), side = el('aside', 'side'); side.setAttribute('aria-label', 'Menu');
  document.body.append(scrim, side);
  var bar = $('header .bar'), mb = el('button', 'menu-btn');
  mb.setAttribute('aria-label', 'Buka menu');
  mb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
  if (bar) bar.insertBefore(mb, bar.firstChild);
  function openSide() { renderSide(); side.classList.add('on'); scrim.classList.add('on'); }
  function closeSide() { side.classList.remove('on'); scrim.classList.remove('on'); }
  mb.addEventListener('click', openSide); scrim.addEventListener('click', closeSide);

  var ICONS = { 'Project': 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', 'Layanan': 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z', 'Order': 'M4 12l16-8-6 16-3-7z', 'Dashboard': 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', 'Progress order': 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4', 'Leaderboard': 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3', 'Portofolio': 'M3 7h18v13H3zM8 7V4h8v3M3 13h18M11 13v2h2v-2', 'Audio tools': 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', 'Masuk / Daftar': 'M15 4h4v16h-4M10 8l4 4-4 4M14 12H4', 'Keluar': 'M9 4H5v16h4M16 8l4 4-4 4M20 12H9' };
  function icon(d) { var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', d); s.appendChild(p); return s; }
  function item(label, fn, small, off) {
    var b = el('button', '', label); var ik = ICONS[label.split(' (')[0]]; if (ik) b.insertBefore(icon(ik), b.firstChild); if (small) b.appendChild(el('small', '', small));
    if (off) b.disabled = true; else b.addEventListener('click', function () { closeSide(); fn(); });
    return b;
  }
  function go(name) { var b = el('button'); b.dataset.go = name; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }
  function scrollTo(id) { go('home'); setTimeout(function () { var s = document.getElementById(id); if (s) s.scrollIntoView({ behavior: 'smooth' }); }, 400); }
  function renderSide() {
    var pf = window.bxPortfolio && bxPortfolio.allowed();
    side.replaceChildren(el('i', 'slide'), el('h5', '', 'BLOXAVEZ DEV'),
      item('Dashboard', function () { requireLogin(function () { window.bxDash && bxDash(); }); }),
      item('Project', function () { scrollTo('works'); }),
      item('Layanan', function () { scrollTo('services'); }),
      item('Order', function () { requireLogin(function () { go('order'); }); }),
      item('Progress order', function () { requireLogin(showProgress); }),
      item('Leaderboard', function () { go('leaderboard'); }),
      item('Audio tools', function () { if (window.openAudio) openAudio(); }),
      pf ? item('Portofolio', function () { go('portofolio'); }) : document.createComment(''),
      el('div', 'sp'),
      me ? item('Keluar (' + me.username + ')', logout) : item('Masuk / Daftar', function () { authDlg(); }));
  }

  /* ---------- akun ---------- */
  function logout() { try { localStorage.removeItem(TK); } catch (e) {} me = null; dispatchEvent(new Event('bx:auth')); }
  function loadMe() { return tok() ? api('/api/auth', { body: { action: 'me' } }).then(function (j) { me = j.ok ? j : null; if (!me) logout(); dispatchEvent(new Event('bx:auth')); return me; }) : Promise.resolve(null); }
  function requireLogin(fn) { loadMe().then(function (m) { if (m) fn(); else authDlg(fn); }); }

  function authDlg(after) {
    var D = dialog(), mode = 'login', b = D.b;
    function draw() {
      b.replaceChildren();
      var u = el('input'), p = el('input'), msg = el('div', 'msg'), row = el('div', 'row'), go1 = el('button', 'btn', mode === 'login' ? 'Masuk' : 'Daftar'), sw = el('button', 'btn ghost', mode === 'login' ? 'Buat akun' : 'Sudah punya akun');
      u.placeholder = 'username'; u.autocomplete = 'username'; u.autocapitalize = 'off'; u.maxLength = 20;
      p.type = 'password'; p.placeholder = 'password (min 8 karakter)'; p.autocomplete = mode === 'login' ? 'current-password' : 'new-password'; p.maxLength = 72;
      var lu = el('label', '', 'Username'), lp = el('label', '', 'Password');
      go1.type = sw.type = 'button'; row.append(go1, sw);
      b.append(el('h4', '', mode === 'login' ? 'Masuk' : 'Buat akun'), lu, u, lp, p, msg, row);
      sw.onclick = function () { mode = mode === 'login' ? 'register' : 'login'; draw(); };
      function submit() {
        go1.disabled = true; msg.textContent = '';
        api('/api/auth', { body: { action: mode, username: u.value, password: p.value } }).then(function (j) {
          go1.disabled = false;
          if (!j.ok) { msg.textContent = j.error || 'Gagal, coba lagi.'; return; }
          try { localStorage.setItem(TK, j.token); } catch (e) {}
          me = j; dispatchEvent(new Event('bx:auth')); shut(D.d); setTimeout(function () { D.d.remove(); }, 400); if (after) after();
        }).catch(function () { go1.disabled = false; msg.textContent = 'Koneksi gagal.'; });
      }
      go1.onclick = submit; p.onkeydown = function (e) { if (e.key === 'Enter') submit(); };
    }
    draw(); D.open();
  }

  /* ---------- jumlah terjual + tombol beli ---------- */
  var sold = {};
  function paintSold() {
    [].forEach.call(document.querySelectorAll('#list .card'), function (c, i) {
      if (!WORKS[i]) return;
      var th = c.querySelector('.thumb') || c, s = c.querySelector('.sold') || th.appendChild(el('span', 'sold'));
      var n = (WORKS[i].sold || 0) + (sold[WORKS[i].title] || 0); if (n) s.replaceChildren(el('b', '', String(n)), document.createTextNode(' terjual')); else s.textContent = 'Baru';
    });
  }
  api('/api/orders?stats=1').then(function (j) { if (j.ok) { sold = j.sold || {}; paintSold(); } });
  new MutationObserver(paintSold).observe($('#list'), { childList: true });
  setTimeout(paintSold, 1200);

  var mIn = $('#modalIn');
  new MutationObserver(function () {
    var m = $('#modal'), i = +m.dataset.workIndex;
    if (!WORKS[i] || mIn.querySelector('.buy')) return;
    var b = el('button', 'btn buy', 'Beli project ini');
    b.onclick = function () { project = WORKS[i].title; $('#close').click(); requireLogin(function () { go('order'); setTimeout(prefill, 450); }); };
    var h = mIn.querySelector('p'); if (h) h.after(b);
  }).observe(mIn, { childList: true });

  function prefill() {
    var f = $('#form'); if (!f || !project) return;
    f.elements.desc.value = 'Saya ingin membeli project: ' + project + '. ';
    var c = f.querySelector('input[name=svc][value="Sistem game"]'); if (c) c.checked = true;
    f.elements.desc.dispatchEvent(new Event('input', { bubbles: true }));
    if (c) c.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* order dikirim bersama akun + project; belum login → dialog login */
  var _f = window.fetch;
  window.fetch = function (u, o) {
    if (String(u).indexOf('/api/order') === 0 && o && o.body) {
      try { var d = JSON.parse(o.body); d.project = project; o.body = JSON.stringify(d); } catch (e) {}
      o.headers = Object.assign({}, o.headers, { Authorization: 'Bearer ' + tok() });
      return _f.call(this, u, o).then(function (r) { if (r.status === 401) authDlg(); else if (r.ok) project = ''; return r; });
    }
    return _f.apply(this, arguments);
  };

  /* ---------- halaman progress (pelanggan + owner) ---------- */
  function showProgress() {
    var D = dialog(true), b = D.b; D.d.classList.add('wide'); D.open();
    b.append(el('h4', '', 'Progress order'), el('p', '', 'Memuat…'));
    api('/api/orders').then(function (j) {
      b.replaceChildren(el('h4', '', j.owner ? 'Semua order (owner)' : 'Progress order'));
      if (!j.ok) return b.appendChild(el('p', '', 'Gagal memuat.'));
      if (!j.items.length) return b.appendChild(el('p', '', 'Belum ada order.'));
      j.items.forEach(function (o) { b.appendChild(card(o, j.owner)); });
    });
    var x = el('button', 'btn ghost', 'Tutup'); x.style.marginTop = '16px'; x.onclick = function () { shut(D.d); setTimeout(function () { D.d.remove(); }, 400); }; b.appendChild(x);
  }
  function card(o, owner) {
    var c = el('div', 'ord'), t = el('div', 't'), bar = el('div', 'bar3'), fill = el('i');
    t.append(el('b', '', (o.project || 'Custom') + ' · ' + o.id), el('span', '', new Date(o.at).toLocaleDateString('id-ID')));
    fill.style.width = o.progress + '%'; bar.appendChild(fill);
    var pill = el('span', 'pill', o.status + ' · ' + o.progress + '%');
    c.append(t, bar, pill);
    if (owner) c.appendChild(el('p', '', o.user + ' · ' + o.discord));
    c.appendChild(el('p', '', o.note ? 'Catatan: ' + o.note : o.svc));
    if (owner) {
      var a = el('div', 'adm'), s = el('select'), r = el('input'), n = el('textarea'), sv = el('button', 'btn', 'Simpan');
      ST.forEach(function (x) { var op = el('option', '', x); if (x === o.status) op.selected = true; s.appendChild(op); });
      r.type = 'number'; r.min = 0; r.max = 100; r.value = o.progress; n.placeholder = 'Catatan untuk pelanggan'; n.value = o.note || ''; n.maxLength = 300;
      sv.onclick = function () {
        sv.disabled = true;
        api('/api/orders', { body: { id: o.id, status: s.value, progress: r.value, note: n.value } }).then(function (j) {
          sv.disabled = false; if (j.ok) { fill.style.width = j.item.progress + '%'; pill.textContent = j.item.status + ' · ' + j.item.progress + '%'; sv.textContent = 'Tersimpan'; }
        });
      };
      a.append(s, r, n, sv); c.appendChild(a);
    }
    return c;
  }
  window.bxAuth = { requireLogin: requireLogin, showProgress: showProgress, authDlg: authDlg, card: card, api: api, logout: logout, go: go, scrollTo: scrollTo, me: function () { return me; } };
  loadMe();
})();
