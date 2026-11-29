/* app3.js: akun, sidebar, tombol beli, jumlah terjual, progress order.
   Versi ini: dialog masuk/daftar berbentuk kartu yang berputar (flip), animasi proses login,
   konfirmasi sebelum keluar, dan sesi yang tidak mudah hilang. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var TK = 'bx_token', ST = ['Menunggu', 'Diskusi', 'Dikerjakan', 'Revisi', 'Selesai'];
  var me = null, project = '';
  var tok = function () { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function UI() { return window.bxUI || null; }
  function toast(t, kind) { var u = UI(); if (u && u.toast) u.toast(t, kind); }

  /* ---------- sesi ---------- */
  function expire() {
    /* token ditolak server (kedaluwarsa): bersihkan tanpa konfirmasi, lalu beri tahu dengan ramah */
    var had = !!me;
    try { localStorage.removeItem(TK); } catch (e) {}
    me = null; dispatchEvent(new Event('bx:auth'));
    if (had) toast('Sesi kamu berakhir. Silakan masuk lagi.', 'warn');
  }

  function api(path, opt) {
    opt = opt || {}; var h = { 'Content-Type': 'application/json' };
    if (tok()) h.Authorization = 'Bearer ' + tok();
    return fetch(path, { method: opt.body ? 'POST' : 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          j._s = r.status;
          if (r.status === 401 && me && tok() && path !== '/api/auth') expire(); /* sesi habis di tengah jalan */
          return j;
        });
      });
  }

  /* ---------- dialog generik ---------- */
  function shut(d) { d.classList.remove('on'); setTimeout(function () { if (d.parentNode && !d.classList.contains('on')) d.remove(); }, 450); }
  function dialog(wide) {
    var d = el('div', 'dlg' + (wide ? ' wide' : '')), b = el('div', 'box');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.appendChild(b);
    d.addEventListener('click', function (e) { if (e.target === d) shut(d); });
    document.body.appendChild(d);
    return { d: d, b: b, open: function () { requestAnimationFrame(function () { d.classList.add('on'); }); } };
  }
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

  var HOUSE = 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z';
  var ICONS = { 'Beranda': HOUSE, 'Project': 'M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2zM3.8 7.4L12 12l8.2-4.6M12 12v9.3', 'Layanan': 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z', 'Order': 'M4 12l16-8-6 16-3-7z', 'Dashboard': 'M3.5 17a8.5 8.5 0 1 1 17 0M12 17l4.2-5.4M7 20.5h10', 'Progress order': 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4', 'Leaderboard': 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3', 'Portofolio': 'M3 7h18v13H3zM8 7V4h8v3M3 13h18M11 13v2h2v-2', 'Audio tools': 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', 'Masuk / Daftar': 'M15 4h4v16h-4M10 8l4 4-4 4M14 12H4', 'Keluar': 'M9 4H5v16h4M16 8l4 4-4 4M20 12H9' };
  function icon(d) { var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', d); s.appendChild(p); return s; }
  function item(label, fn, small, off) {
    var b = el('button', '', label); var ik = ICONS[label.split(' (')[0]]; if (ik) b.insertBefore(icon(ik), b.firstChild); if (small) b.appendChild(el('small', '', small));
    if (off) b.disabled = true; else b.addEventListener('click', function () { closeSide(); fn(); });
    return b;
  }
  function go(name) { var b = el('button'); b.dataset.go = name; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }
  function scrollTo(id) { go('home'); setTimeout(function () { var s = document.getElementById(id); if (s) s.scrollIntoView({ behavior: 'smooth' }); }, 400); }
  var WHY_ORDER = 'Masuk dulu supaya order kamu tersimpan dan progress-nya bisa dipantau.';
  function renderSide() {
    var pf = window.bxPortfolio && bxPortfolio.allowed();
    side.replaceChildren(el('i', 'slide'), el('h5', '', 'BLOXAVEZ DEV'),
      item('Beranda', function () { go('home'); scrollTo0(); }),
      item('Dashboard', function () { requireLogin(function () { window.bxDash && bxDash(); }); }),
      item('Project', function () { scrollTo('works'); }),
      item('Layanan', function () { scrollTo('services'); }),
      item('Order', function () { requireLogin(function () { go('order'); }, WHY_ORDER); }),
      item('Progress order', function () { requireLogin(showProgress); }),
      item('Leaderboard', function () { go('leaderboard'); }),
      item('Audio tools', function () { if (window.openAudio) openAudio(); }),
      pf ? item('Portofolio', function () { go('portofolio'); }) : document.createComment(''),
      el('div', 'sp'),
      me ? item('Keluar (' + me.username + ')', function () { logout(); }) : item('Masuk / Daftar', function () { authDlg(); }));
  }
  function scrollTo0() { setTimeout(function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }, 60); }

  /* ---------- akun ---------- */
  function doLogout() { try { localStorage.removeItem(TK); } catch (e) {} me = null; dispatchEvent(new Event('bx:auth')); }

  /* keluar selalu minta konfirmasi dulu */
  function logout(done) {
    var u = UI();
    function run() { doLogout(); toast('Kamu sudah keluar. Sampai jumpa lagi!'); if (typeof done === 'function') done(); }
    if (!u || !u.confirm) { if (window.confirm('Keluar dari akun?')) run(); return; }
    u.confirm({
      title: 'Keluar dari akun?',
      text: 'Kamu perlu masuk lagi untuk membuat order, melihat progress, dan memakai dashboard.',
      ok: 'Ya, keluar', cancel: 'Batal', danger: true
    }).then(function (yes) {
      if (!yes) return;
      if (u.flash) u.flash({ text: 'Berhasil keluar', sub: 'Sampai jumpa lagi!', wait: 650 }).then(run); else run();
    });
  }

  function loadMe() {
    if (!tok()) return Promise.resolve(null);
    return api('/api/auth', { body: { action: 'me' } }).then(function (j) {
      if (j.ok) { me = j; if (j.token) { try { localStorage.setItem(TK, j.token); } catch (e) {} } dispatchEvent(new Event('bx:auth')); }
      else if (j._s === 401) { /* hanya token yang benar-benar ditolak yang menghapus sesi */
        try { localStorage.removeItem(TK); } catch (e) {} me = null; dispatchEvent(new Event('bx:auth'));
      }
      return me;
    }).catch(function () { return me; }); /* offline / server error: sesi tetap dipertahankan */
  }
  /* sudah login: langsung lanjut tanpa menunggu server (lebih cepat); belum: tampilkan dialog masuk */
  function requireLogin(fn, why) {
    if (me) { fn(); return; }
    if (!tok()) { authDlg(fn, why); return; }
    loadMe().then(function (m) { if (m) fn(); else authDlg(fn, why); });
  }

  var EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.5 0 2.9-.3 4.1-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

  /* ---------- dialog masuk / daftar: kartu yang berputar ---------- */
  function authDlg(after, why) {
    if (document.querySelector('.dlg.auth.on')) return;
    var d = el('div', 'dlg auth'), wrap = el('div', 'bx-flip'), card = el('div', 'bx-card');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Masuk atau daftar');
    card.append(face('login'), face('register')); wrap.appendChild(card); d.appendChild(wrap); document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d) shut(d); });
    var front = card.children[0], back = card.children[1];
    back.setAttribute('inert', ''); back.setAttribute('aria-hidden', 'true');
    requestAnimationFrame(function () { d.classList.add('on'); setTimeout(function () { var i = front.querySelector('input'); if (i) i.focus({ preventScroll: true }); }, 380); });

    function flip(toBack) {
      card.classList.toggle('flipped', toBack);
      var show = toBack ? back : front, hide = toBack ? front : back;
      hide.setAttribute('inert', ''); hide.setAttribute('aria-hidden', 'true');
      show.removeAttribute('inert'); show.removeAttribute('aria-hidden');
      [].forEach.call(d.querySelectorAll('.msg'), function (m) { m.textContent = ''; });
      setTimeout(function () { var i = show.querySelector('input'); if (i) i.focus({ preventScroll: true }); }, 420);
    }

    function face(mode) {
      var reg = mode === 'register', f = el('div', 'bx-face ' + (reg ? 'back' : 'front'));
      var x = el('button', 'bx-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Tutup'); x.onclick = function () { shut(d); };
      var logo = el('div', 'bx-brand'), li = el('img'); li.alt = ''; li.src = (window.CONFIG && CONFIG.logo) || 'favicon.svg'; li.referrerPolicy = 'no-referrer'; logo.appendChild(li);
      var u = el('input'), p = el('input'), p2 = reg ? el('input') : null, msg = el('div', 'msg'), go1 = el('button', 'btn bx-go', reg ? 'Buat akun' : 'Masuk');
      u.placeholder = reg ? 'pilih username' : 'username kamu'; u.autocomplete = 'username'; u.autocapitalize = 'off'; u.autocorrect = 'off'; u.spellcheck = false; u.maxLength = 20; u.name = 'username';
      p.type = 'password'; p.placeholder = reg ? 'minimal 8 karakter' : 'password kamu'; p.autocomplete = reg ? 'new-password' : 'current-password'; p.maxLength = 72; p.name = 'password';
      go1.type = 'button';
      var pw = el('div', 'bx-pw'), eye = el('button', 'bx-eye'); eye.type = 'button'; eye.setAttribute('aria-label', 'Tampilkan password'); eye.innerHTML = EYE;
      pw.append(p, eye);
      eye.onclick = function () { var show = p.type === 'password'; p.type = show ? 'text' : 'password'; if (p2) p2.type = p.type; eye.innerHTML = show ? EYE_OFF : EYE; eye.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password'); };

      f.append(x, logo, el('h4', '', reg ? 'Buat akun' : 'Masuk'),
        el('p', 'bx-hint', reg ? 'Gratis dan cepat. Cukup username dan password.' : (why || 'Masuk untuk membuat order, memantau progress, dan memakai audio tools.')),
        el('label', '', 'Username'), u, el('label', '', 'Password'), pw);
      if (reg) {
        p2.type = 'password'; p2.placeholder = 'ulangi password'; p2.autocomplete = 'new-password'; p2.maxLength = 72; p2.name = 'password2';
        f.append(el('label', '', 'Ulangi password'), p2, el('small', 'bx-rule', 'Username: 3-20 karakter, huruf kecil, angka, atau underscore.'));
      }
      f.append(msg, go1);
      var sw = el('p', 'bx-sw'), sb = el('button', 'bx-link', reg ? 'Masuk di sini' : 'Daftar sekarang'); sb.type = 'button';
      sw.append(document.createTextNode(reg ? 'Sudah punya akun? ' : 'Belum punya akun? '), sb); f.appendChild(sw);
      if (!reg) f.appendChild(el('small', 'bx-forgot', 'Lupa password? Hubungi owner lewat Discord.'));
      if (window.bxVisit && bxVisit.enabled()) { /* Google opsional: hanya membagikan nama, email, foto ke owner */
        var gw = el('div', 'bx-gw'), gb = el('div', 'bx-gbtn');
        gw.append(el('div', 'bx-or', 'atau'), gb, el('small', 'bx-gn', 'Lanjutkan dengan Google. Nama, email, dan fotomu dibagikan ke owner sebagai pengunjung. Untuk order tetap pakai akun di atas.'));
        f.appendChild(gw); bxVisit.mountGoogle(gb);
      }
      sb.onclick = function () { flip(!reg); };

      function oops(t) { msg.textContent = t; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
      function submit() {
        var name = u.value.trim().toLowerCase(), pass = p.value;
        if (!/^[a-z0-9_]{3,20}$/.test(name)) return oops('Username 3-20 karakter: huruf kecil, angka, underscore.');
        if (pass.length < 8) return oops('Password minimal 8 karakter.');
        if (reg && pass !== p2.value) return oops('Kedua password belum sama.');
        msg.textContent = ''; go1.disabled = true;
        var ui = UI(), st = ui && ui.stage ? ui.stage(f) : null, t0 = Date.now();
        if (st) st.loading(reg ? 'Membuat akunmu…' : 'Memeriksa akun…');
        api('/api/auth', { body: { action: mode, username: name, password: pass } }).then(function (j) {
          setTimeout(function () { /* beri waktu animasi muter terlihat, tidak berkedip */
            if (!j.ok) {
              go1.disabled = false;
              var t = j._s === 429 ? (j.error || 'Terlalu banyak percobaan. Coba lagi nanti.') : (j.error || 'Gagal, coba lagi.');
              if (st) st.fail(t, function () { oops(t); (reg ? u : p).focus({ preventScroll: true }); }); else oops(t);
              return;
            }
            try { localStorage.setItem(TK, j.token); } catch (e) {}
            me = j; dispatchEvent(new Event('bx:auth'));
            var fin = function () { shut(d); toast(reg ? 'Akun dibuat. Selamat datang, ' + j.username + '!' : 'Selamat datang kembali, ' + j.username + '!', 'ok'); if (after) setTimeout(after, 250); };
            if (st) st.success(reg ? 'Akun berhasil dibuat!' : 'Berhasil masuk!', 'Halo, ' + j.username, fin); else fin();
          }, Math.max(0, 900 - (Date.now() - t0)));
        }).catch(function () {
          go1.disabled = false;
          var t = 'Koneksi gagal. Periksa internet lalu coba lagi.';
          if (st) st.fail(t, function () { oops(t); }); else oops(t);
        });
      }
      go1.onclick = submit;
      [u, p, p2].forEach(function (i) { if (i) i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } }; });
      return f;
    }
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
    b.onclick = function () { project = WORKS[i].title; $('#close').click(); requireLogin(function () { go('order'); setTimeout(prefill, 450); }, WHY_ORDER); };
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
    if (String(u).indexOf('/api/order') === 0 && String(u).indexOf('/api/orders') !== 0 && o && o.body) {
      try { var d = JSON.parse(o.body); d.project = project; o.body = JSON.stringify(d); } catch (e) {}
      o.headers = Object.assign({}, o.headers, { Authorization: 'Bearer ' + tok() });
      return _f.call(this, u, o).then(function (r) { if (r.status === 401) authDlg(); else if (r.ok) { project = ''; toast('Order terkirim. Pantau progress-nya di Dashboard.', 'ok'); } return r; });
    }
    return _f.apply(this, arguments);
  };

  /* ---------- halaman progress (pelanggan + owner) ---------- */
  function showProgress() {
    var D = dialog(true), b = D.b; D.d.classList.add('wide'); D.open();
    b.append(el('h4', '', 'Progress order'), el('p', '', 'Memuat…'));
    api('/api/orders').then(function (j) {
      b.replaceChildren(el('h4', '', j.owner ? 'Semua order (owner)' : 'Progress order'));
      if (!j.ok) { b.appendChild(el('p', '', 'Gagal memuat.')); }
      else if (!j.items.length) { b.appendChild(el('p', '', 'Belum ada order.')); }
      else j.items.forEach(function (o) { b.appendChild(card(o, j.owner)); });
      var x = el('button', 'btn ghost', 'Tutup'); x.style.marginTop = '16px'; x.onclick = function () { shut(D.d); }; b.appendChild(x);
    });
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
          sv.disabled = false; if (j.ok) { fill.style.width = j.item.progress + '%'; pill.textContent = j.item.status + ' · ' + j.item.progress + '%'; sv.textContent = 'Tersimpan'; setTimeout(function () { sv.textContent = 'Simpan'; }, 1600); dispatchEvent(new Event('bx:orders')); }
        });
      };
      a.append(s, r, n, sv); c.appendChild(a);
    }
    return c;
  }
  window.bxAuth = { requireLogin: requireLogin, showProgress: showProgress, authDlg: authDlg, card: card, api: api, logout: logout, go: go, scrollTo: scrollTo, me: function () { return me; }, why: WHY_ORDER };
  loadMe();
  /* cek sesi lagi saat tab dibuka kembali setelah lama ditinggal (token diperbarui otomatis) */
  var lastCheck = Date.now();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && tok() && Date.now() - lastCheck > 10 * 60 * 1000) { lastCheck = Date.now(); loadMe(); }
  });
})();
