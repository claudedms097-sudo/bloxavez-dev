/* app4.js: header mini, tombol akun, fitur di beranda, dashboard, gerbang login */
(function () {
  'use strict';
  var A = window.bxAuth; if (!A) return;
  var $ = function (s) { return document.querySelector(s); };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function api(body) {
    var h = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (localStorage.getItem('bx_token') || '') };
    return fetch('/api/profile', { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }); });
  }
  window.bxTrack = function (k) { api({ track: k }).catch(function () {}); };

  /* performa: jeda animasi latar saat tab tidak terlihat */
  document.addEventListener('visibilitychange', function () { document.body.classList.toggle('idle', document.hidden); });

  /* header mengecil jadi logo saja (layar lebar), tanpa kerja berat di setiap scroll */
  var hd = $('header'), ticking = false;
  function onScroll() {
    ticking = false; if (!hd) return;
    var y = Math.max(0, scrollY), on = hd.classList.contains('mini');
    if (innerWidth < 900) { if (on) hd.classList.remove('mini'); return; }
    if (!on && y > 90) hd.classList.add('mini'); else if (on && y < 30) hd.classList.remove('mini');
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* slider: isi warna mengikuti nilai */
  function fill(r) { var p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--p', p + '%'); }
  document.addEventListener('input', function (e) { if (e.target.type === 'range') fill(e.target); }, true);
  new MutationObserver(function (m) {
    m.forEach(function (x) { [].forEach.call(x.addedNodes, function (n) { if (n.querySelectorAll) [].forEach.call(n.querySelectorAll('input[type=range]'), fill); }); });
  }).observe(document.body, { childList: true });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.dlg .row .btn.ghost')) setTimeout(function () { [].forEach.call(document.querySelectorAll('.dlg input[type=range]'), fill); }, 30); });

  /* gerbang login untuk audio tools */
  var oa = window.openAudio;
  window.openAudio = function () { A.requireLogin(function () { oa && oa(); }); };

  /* tombol akun di header */
  var bar = $('header .bar'), acc = el('button', 'acc out'), avatar = '';
  acc.setAttribute('aria-label', 'Akun');
  if (bar) bar.appendChild(acc);
  function paintAcc() {
    var m = A.me(); acc.replaceChildren();
    if (!m) { acc.className = 'acc out'; acc.appendChild(el('span', '', 'Masuk')); return; }
    acc.className = 'acc';
    var a;
    if (avatar) { a = el('img', 'av'); a.src = avatar; a.alt = ''; } else a = el('span', 'av', m.username.charAt(0).toUpperCase());
    acc.append(a, el('span', '', m.username));
  }
  acc.onclick = function () { A.me() ? dash() : A.authDlg(); };
  addEventListener('bx:auth', function () { avatar = ''; paintAcc(); if (A.me()) api().then(function (j) { if (j.ok) { avatar = j.avatar; paintAcc(); } }); });
  paintAcc();

  /* fitur di beranda: orang langsung tahu bisa apa */
  var works = $('#works');
  if (works) {
    var sec = el('section'); sec.id = 'fitur';
    sec.append(el('div', 'eyebrow', 'Fitur'), el('h3', '', 'Yang bisa kamu lakukan di sini'), el('p', 'lead', 'Semua fitur gratis dipakai. Cukup buat akun, lalu masuk kapan saja.'));
    var g = el('div', 'svc'); sec.appendChild(g);
    [
      ['Beli project', 'Pilih dari sistem game siap pakai, lihat berapa yang sudah terjual, lalu beli langsung.', 'Lihat project', function () { A.scrollTo('works'); }],
      ['Order custom', 'Ceritakan kebutuhanmu. Data order tersimpan dan bisa dilihat lagi kapan saja.', 'Buat order', function () { A.requireLogin(function () { A.go('order'); }); }],
      ['Pantau progress', 'Lihat order sudah sampai mana, lengkap dengan persen dan catatan dari developer.', 'Cek progress', function () { A.requireLogin(A.showProgress); }],
      ['Audio tools', 'Ubah pitch, bass, treble, reverb, dan echo. Ekspor ke WAV atau MP3. Diproses di perangkatmu.', 'Buka tools', function () { window.openAudio(); }],
      ['Dashboard dan profil', 'Foto profil, grafik aktivitas, jumlah audio yang kamu olah, dan order-mu.', 'Buka dashboard', function () { A.requireLogin(dash); }]
    ].forEach(function (f, i) {
      var c = el('div', 'glass'), b = el('button', 'btn ghost', f[2]);
      c.append(el('span', 'n', String(i + 1)), el('h4', '', f[0]), el('p', '', f[1]), b); b.onclick = f[3]; g.appendChild(c);
    });
    works.parentNode.insertBefore(sec, works);
  }

  /* dashboard */
  function resize(file) {
    return new Promise(function (ok, bad) {
      var im = new Image(), u = URL.createObjectURL(file);
      im.onload = function () {
        var s = Math.min(im.width, im.height), c = el('canvas'); c.width = c.height = 160;
        c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82));
      };
      im.onerror = function () { bad(); }; im.src = u;
    });
  }
  function dash() {
    var d = el('div', 'dlg wide'), b = el('div', 'box'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.appendChild(b); document.body.appendChild(d);
    function close() { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 400); }
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    b.appendChild(el('p', '', 'Memuat…')); requestAnimationFrame(function () { d.classList.add('on'); });
    api().then(function (j) {
      b.replaceChildren(); if (!j.ok) return b.appendChild(el('p', '', 'Gagal memuat dashboard.'));
      avatar = j.avatar; paintAcc();
      var h = el('div', 'dash-h'), big = el('div', 'big'), t = el('div'), inp = el('input'), msg = el('div', 'msg');
      inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true;
      function face() { big.replaceChildren(); if (avatar) { var i = el('img'); i.src = avatar; i.alt = ''; big.appendChild(i); } else big.textContent = j.username.charAt(0).toUpperCase(); big.appendChild(el('em', '', 'Ganti')); }
      face(); big.setAttribute('role', 'button'); big.tabIndex = 0; big.onclick = function () { inp.click(); }; big.onkeydown = function (e) { if (e.key === 'Enter') inp.click(); };
      inp.onchange = function () {
        if (!inp.files[0]) return;
        resize(inp.files[0]).then(function (url) { return api({ avatar: url }).then(function (r) { if (!r.ok) throw 0; avatar = url; face(); paintAcc(); msg.textContent = ''; }); })
          .catch(function () { msg.textContent = 'Foto gagal disimpan, coba gambar lain.'; });
      };
      t.append(el('h4', '', j.username), el('span', '', j.owner ? 'Owner' : 'Member')); h.append(big, t, inp); b.append(h, msg);
      var o = j.orders, data = [['Audio diolah', j.audio, '#ff7a1f'], ['Order berjalan', o.wait + o.work, '#8a2be2'], ['Order selesai', o.done, '#ff3d6e']];
      var tot = data.reduce(function (s, x) { return s + x[1]; }, 0), C = 2 * Math.PI * 70, off = 0, ns = 'http://www.w3.org/2000/svg';
      var w = el('div', 'wheel'), svg = document.createElementNS(ns, 'svg'), segs = [];
      svg.setAttribute('viewBox', '0 0 180 180');
      function ring(color, len, o2) {
        var c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', 90); c.setAttribute('cy', 90); c.setAttribute('r', 70); c.setAttribute('stroke', color);
        c.setAttribute('stroke-dasharray', '0 ' + C); c.setAttribute('stroke-dashoffset', -o2); svg.appendChild(c); segs.push([c, len]);
      }
      ring('rgba(255,255,255,.1)', C, 0);
      if (tot) data.forEach(function (x) { if (!x[1]) return; var len = x[1] / tot * C; ring(x[2], Math.max(len - 6, 1), off); off += len; });
      var ct = el('div', 'c'); ct.append(el('b', '', String(tot)), el('span', '', 'aktivitas')); w.append(svg, ct);
      var st = el('div', 'stats'); data.forEach(function (x) { var c = el('div'), s = el('span'), i = el('i'); i.style.background = x[2]; s.append(i, document.createTextNode(x[0])); c.append(el('b', '', String(x[1])), s); st.appendChild(c); });
      var tc = el('div'); tc.append(el('b', '', String(o.total)), el('span', '', 'Total order')); st.appendChild(tc);
      var gr = el('div', 'dgrid'); gr.append(w, st); b.appendChild(gr);
      requestAnimationFrame(function () { requestAnimationFrame(function () { segs.forEach(function (s) { s[0].setAttribute('stroke-dasharray', s[1] + ' ' + (C - s[1])); }); }); });
      var r = el('div', 'row'), p = el('button', 'btn', 'Progress order'), au = el('button', 'btn ghost', 'Audio tools'), ko = el('button', 'btn ghost', 'Keluar'), tu = el('button', 'btn ghost', 'Tutup');
      p.onclick = function () { close(); A.showProgress(); }; au.onclick = function () { close(); window.openAudio(); };
      ko.onclick = function () { close(); A.logout(); }; tu.onclick = close; r.append(p, au); b.appendChild(r);
      var r2 = el('div', 'row'); r2.append(ko, tu); b.appendChild(r2);
    }).catch(function () { b.replaceChildren(el('p', '', 'Koneksi gagal.')); });
  }
  window.bxDash = dash;
  if (A.me()) A.me() && api().then(function (j) { if (j.ok) { avatar = j.avatar; paintAcc(); } });
})();
