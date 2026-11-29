/* app5.js: gerbang order, dashboard sebagai halaman sendiri dengan sidebar glass */
(function () {
  'use strict';
  var A = window.bxAuth; if (!A) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function svg(d) { var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', d); s.appendChild(p); return s; }

  /* login wajib sebelum ke halaman order, setiap kali (bukan hanya sekali) */
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-go="order"]');
    if (!g || !e.isTrusted) return;
    e.preventDefault(); e.stopImmediatePropagation();
    A.requireLogin(function () { A.go('order'); });
  }, true);

  var IC = { home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', order: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4', audio: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6', monitor: 'M3 12h4l3-8 4 16 3-8h4', back: 'M15 18l-6-6 6-6', out: 'M9 4H5v16h4M16 8l4 4-4 4M20 12H9', eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2' };
  var TABS_BASE = [['home', 'Ringkasan', 'home'], ['order', 'Order dan progress', 'order'], ['audio', 'Audio tools', 'audio'], ['profil', 'Profil', 'user']];
  /* tab "Data pembeli" hanya untuk owner */
  function tabs() {
    if (!(prof && prof.owner)) return TABS_BASE;
    return [TABS_BASE[0], ['order', 'Order dan analitik', 'chart'], TABS_BASE[2], ['visitors', 'Pengunjung', 'eye'], ['monitor', 'Monitor system', 'monitor'], ['buyers', 'Data pembeli', 'users'], TABS_BASE[3]];
  }
  var OWNER_ONLY = { buyers: 1, monitor: 1, visitors: 1 };
  function rememberTab() { try { sessionStorage.setItem('bx_tab', tab); } catch (e) {} }
  var root = el('div', 'app5'), side = el('aside', 'a5side'), main = el('main', 'a5main'), tab = 'home', pushed = false, prof = null;
  root.setAttribute('aria-label', 'Dashboard'); root.append(side, main); document.body.appendChild(root);

  function profApi(body) {
    return A.api('/api/profile', body ? { body: body } : undefined);
  }
  function avatarEl(cls) {
    var a; if (prof && prof.avatar) { a = el('img', cls); a.src = prof.avatar; a.alt = ''; } else a = el('span', cls, ((prof && prof.username) || '?').charAt(0).toUpperCase()); return a;
  }
  function open(t) {
    A.requireLogin(function () {
      tab = t || 'home'; rememberTab(); root.classList.add('on'); document.body.classList.add('in-app'); document.body.style.overflow = 'hidden';
      if (location.hash !== '#dashboard') { history.pushState(null, '', '#dashboard'); pushed = true; }
      requestAnimationFrame(function () { mark(true); }); main.replaceChildren(el('p', 'sub', 'Memuat…'));
      profApi().then(function (j) { if (j.ok) prof = j; if (OWNER_ONLY[tab] && !(prof && prof.owner)) tab = 'home'; buildSide(); paintMe(); mark(true); show(); });
    });
  }
  function close() {
    root.classList.remove('on'); document.body.classList.remove('in-app'); document.body.style.overflow = '';
    if (location.hash === '#dashboard') { if (pushed) history.back(); else history.replaceState(null, '', '#home'); } pushed = false;
  }
  addEventListener('popstate', function () { if (location.hash !== '#dashboard' && root.classList.contains('on')) { root.classList.remove('on'); document.body.classList.remove('in-app'); document.body.style.overflow = ''; pushed = false; } });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on') && !document.querySelector('.dlg.on')) close(); });

  var slide = el('i', 'slide'), btns = {}, meBox = el('div', 'me');
  function buildSide() {
    side.replaceChildren(slide);
    var h = el('h5'), im = el('img'); im.src = 'favicon.svg'; im.alt = ''; h.append(im, document.createTextNode('BLOXAVEZ DEV')); side.appendChild(h);
    btns = {};
    tabs().forEach(function (t) {
      var b = el('button', 'it'); b.append(svg(IC[t[2]]), document.createTextNode(t[1]));
      b.onclick = function () { if (tab === t[0]) return; tab = t[0]; rememberTab(); mark(); show(); }; btns[t[0]] = b; side.appendChild(b);
    });
    side.appendChild(el('div', 'sp'));
    var bk = el('button', 'it'); bk.append(svg(IC.back), document.createTextNode('Kembali ke web')); bk.onclick = close;
    var lo = el('button', 'it'); lo.append(svg(IC.out), document.createTextNode('Keluar')); lo.onclick = function () { A.logout(close); }; /* minta konfirmasi dulu, lalu tutup dashboard */
    side.append(bk, lo, meBox);
  }
  function mark(instant) {
    Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === tab); });
    var b = btns[tab]; if (!b) return;
    if (instant) slide.style.transition = 'none';
    slide.style.width = b.offsetWidth + 'px'; slide.style.height = b.offsetHeight + 'px';
    slide.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
    if (instant) { slide.offsetWidth; slide.style.transition = ''; }
  }
  function paintMe() {
    meBox.replaceChildren(); var tx = el('div'); tx.append(el('b', '', prof ? prof.username : ''), el('span', '', prof && prof.owner ? 'Owner' : 'Member')); meBox.append(avatarEl('av'), tx);
  }
  addEventListener('resize', function () { mark(true); });
  buildSide(); paintMe();

  function wheel(data) {
    var tot = data.reduce(function (s, x) { return s + x[1]; }, 0), C = 2 * Math.PI * 70, off = 0, w = el('div', 'wheel'), s = document.createElementNS(NS, 'svg'), segs = [];
    s.setAttribute('viewBox', '0 0 180 180');
    function ring(color, len, o) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 90); c.setAttribute('cy', 90); c.setAttribute('r', 70); c.setAttribute('stroke', color); c.setAttribute('stroke-dasharray', '0 ' + C); c.setAttribute('stroke-dashoffset', -o); s.appendChild(c); segs.push([c, len]); }
    ring('rgba(255,255,255,.1)', C, 0);
    if (tot) data.forEach(function (x) { if (!x[1]) return; var len = x[1] / tot * C; ring(x[2], Math.max(len - 6, 1), off); off += len; });
    var c = el('div', 'c'); c.append(el('b', '', String(tot)), el('span', '', 'aktivitas')); w.append(s, c);
    requestAnimationFrame(function () { requestAnimationFrame(function () { segs.forEach(function (g) { g[0].setAttribute('stroke-dasharray', g[1] + ' ' + (C - g[1])); }); }); });
    return w;
  }
  function orders(into, limit) {
    A.api('/api/orders').then(function (j) {
      if (!j.ok) return into.appendChild(el('p', 'sub', 'Gagal memuat order.'));
      if (!j.items.length) return into.appendChild(el('p', 'sub', 'Belum ada order. Pilih project di beranda atau buat order custom.'));
      j.items.slice(0, limit || 99).forEach(function (o) { into.appendChild(A.card(o, j.owner)); });
    });
  }
  /* ---------- admin: data pembeli untuk leaderboard ---------- */
  function buyersPanel() {
    var fm = el('div', 'pn'), ls = el('div', 'pn'), msg = el('div', 'msg');
    function field(label, type, ph, max) { var w = el('label', '', label), i = el('input'); i.type = type; i.placeholder = ph || ''; if (max) i.maxLength = max; if (type === 'number') { i.min = 0; i.inputMode = 'numeric'; } w.appendChild(i); return [w, i]; }
    var fn = field('Nama pembeli', 'text', 'contoh: Rizky', 40), fc = field('Jumlah pembelian', 'number', '0'), fa = field('Total belanja (Rp, boleh kosong)', 'number', '0'), ft = field('Catatan (boleh kosong)', 'text', 'contoh: Fishing System', 80);
    var grid = el('div', 'bform'); [fn, fc, fa, ft].forEach(function (f) { grid.appendChild(f[0]); });
    var save = el('button', 'btn', 'Simpan pembeli'), clr = el('button', 'btn ghost', 'Kosongkan'), row = el('div', 'brow'); save.type = clr.type = 'button'; row.append(save, clr);
    fm.append(el('h4', '', 'Tambah atau ubah pembeli'), el('p', 'sub', 'Tampil di Leaderboard Top Buyer. Nama yang sama otomatis diperbarui, jadi cukup ketik ulang untuk mengubah.'), grid, row, msg);
    function reset() { fn[1].value = fc[1].value = fa[1].value = ft[1].value = ''; }
    clr.onclick = function () { reset(); msg.textContent = ''; };
    function paintList(items) {
      ls.replaceChildren(el('h4', '', 'Daftar pembeli (' + items.length + ')'));
      if (!items.length) { ls.appendChild(el('p', 'sub', 'Belum ada data. Tambahkan pembeli pertama di atas.')); return; }
      items.forEach(function (r, i) {
        var it = el('div', 'brow-i'), tx = el('div', 'tx'), ed = el('button', 'btn ghost', 'Ubah'), dl = el('button', 'btn ghost', 'Hapus');
        ed.type = dl.type = 'button';
        tx.append(el('b', '', (i + 1) + '. ' + r.name), el('small', '', [r.count + ' pembelian', r.amount ? rp(r.amount) : '', r.note].filter(Boolean).join(' · ')));
        ed.onclick = function () { fn[1].value = r.name; fc[1].value = r.count; fa[1].value = r.amount || ''; ft[1].value = r.note || ''; fm.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        dl.onclick = function () {
          if (dl.dataset.sure !== '1') { dl.dataset.sure = '1'; dl.textContent = 'Yakin?'; setTimeout(function () { dl.dataset.sure = ''; dl.textContent = 'Hapus'; }, 2500); return; }
          dl.disabled = true; A.api('/api/buyers', { body: { action: 'delete', name: r.name } }).then(function (j) { if (j.ok) refresh(); else { dl.disabled = false; msg.textContent = 'Gagal menghapus.'; } });
        };
        it.append(tx, ed, dl); ls.appendChild(it);
      });
    }
    function refresh() { dispatchEvent(new Event('bx:buyers')); A.api('/api/buyers?fresh=1').then(function (j) { paintList(j.ok ? j.items : []); }); }
    save.onclick = function () {
      if (!fn[1].value.trim()) { msg.textContent = 'Nama pembeli wajib diisi.'; return; }
      save.disabled = true; msg.textContent = 'Menyimpan…';
      A.api('/api/buyers', { body: { action: 'save', name: fn[1].value, count: fc[1].value, amount: fa[1].value, note: ft[1].value } }).then(function (j) {
        save.disabled = false;
        if (!j.ok) { msg.textContent = j.error || 'Gagal menyimpan (kode ' + j._s + ').'; return; }
        msg.textContent = 'Tersimpan: ' + j.item.name; reset(); refresh();
      }).catch(function () { save.disabled = false; msg.textContent = 'Koneksi gagal.'; });
    };
    main.append(el('h2', '', 'Data pembeli'), el('p', 'sub', 'Kelola daftar Top Buyer yang tampil di halaman Leaderboard.'), fm, ls);
    ls.appendChild(el('p', 'sub', 'Memuat…')); refresh();
  }
  function rp(n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID'); }

  function show() {
    main.replaceChildren(); main.scrollTop = 0;
    if (tab === 'home') {
      var o = prof.orders, data = [['Audio diolah', prof.audio, '#ff7a1f'], ['Order berjalan', o.wait + o.work, '#8a2be2'], ['Order selesai', o.done, '#ff3d6e']];
      var pn = el('div', 'pn'), gr = el('div', 'dgrid'), st = el('div', 'dstats');
      data.forEach(function (x) { var c = el('div'), s = el('span'), i = el('i'); i.style.background = x[2]; s.append(i, document.createTextNode(x[0])); c.append(el('b', '', String(x[1])), s); st.appendChild(c); });
      var tc = el('div'); tc.append(el('b', '', String(o.total)), el('span', '', 'Total order')); st.appendChild(tc);
      gr.append(wheel(data), st); pn.append(el('h4', '', 'Aktivitas'), gr);
      var rc = el('div', 'pn'); rc.appendChild(el('h4', '', 'Order terbaru'));
      main.append(el('h2', '', 'Halo, ' + prof.username), el('p', 'sub', 'Ringkasan aktivitasmu di BLOXAVEZ DEV.'), pn, rc); orders(rc, 3);
    } else if (tab === 'order' && window.bxInsights) {
      window.bxInsights.orders(main, A, prof);
    } else if (tab === 'visitors' && prof.owner && window.bxInsights) {
      window.bxInsights.visitors(main, A);
    } else if (tab === 'order') {
      var p2 = el('div', 'pn'); p2.appendChild(el('h4', '', prof.owner ? 'Semua order (owner)' : 'Order saya'));
      main.append(el('h2', '', 'Order dan progress'), el('p', 'sub', 'Pantau tiap order sampai selesai.'), p2); orders(p2);
    } else if (tab === 'monitor' && prof.owner) {
      if (window.bxMonitor) window.bxMonitor(main, A);
    } else if (tab === 'buyers' && prof.owner) {
      buyersPanel();
    } else if (tab === 'audio') {
      var host = el('div', 'dlg'); main.append(el('h2', '', 'Audio tools'), el('p', 'sub', 'Diproses di perangkatmu, file tidak diunggah.'), host);
      if (window.openAudio) window.openAudio(host);
    } else {
      var pf = el('div', 'pn'), row = el('div', 'prow'), lab = el('label', 'avbig'), inp = el('input'), msg = el('div', 'msg'), tx = el('div');
      inp.type = 'file'; inp.accept = 'image/*';
      function face(url) { lab.replaceChildren(); if (url) { var i = el('img'); i.src = url; i.alt = ''; lab.appendChild(i); } else lab.appendChild(document.createTextNode(prof.username.charAt(0).toUpperCase())); lab.append(el('em', '', 'Ganti'), inp); }
      face(prof.avatar);
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return; msg.textContent = 'Menyimpan…';
        var im = new Image(), u = URL.createObjectURL(f);
        im.onload = function () {
          var s = Math.min(im.width, im.height), c = el('canvas'); c.width = c.height = 160;
          c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(u);
          var url = c.toDataURL('image/jpeg', 0.82); face(url);
          profApi({ avatar: url }).then(function (j) {
            if (!j.ok) { msg.textContent = j.error || 'Foto gagal disimpan (kode ' + j._s + ').'; face(prof.avatar); return; }
            prof.avatar = url; msg.textContent = 'Foto tersimpan.'; paintMe(); dispatchEvent(new Event('bx:auth'));
          }).catch(function () { msg.textContent = 'Koneksi gagal.'; face(prof.avatar); });
        };
        im.onerror = function () { msg.textContent = 'File ini bukan gambar yang bisa dibaca.'; }; im.src = u;
      };
      tx.append(el('h4', '', prof.username), el('span', 'sub', prof.owner ? 'Owner' : 'Member'));
      row.append(lab, tx); pf.append(el('h4', '', 'Foto profil'), row, msg);
      main.append(el('h2', '', 'Profil'), el('p', 'sub', 'Klik foto untuk mengganti. Gambar otomatis dipotong persegi.'), pf);
    }
  }
  /* sidebar web: pil putih ikut berpindah ke menu yang disorot */
  var sd = document.querySelector('.side');
  if (sd) {
    var hot = function (e) {
      var b = e.target.closest && e.target.closest('button'), p = sd.querySelector('.slide'); if (!b || !p || b.disabled || !sd.contains(b)) return;
      [].forEach.call(sd.querySelectorAll('button.hot'), function (x) { x.classList.remove('hot'); }); b.classList.add('hot');
      var first = p.style.opacity !== '1'; if (first) p.style.transition = 'none';
      p.style.width = b.offsetWidth + 'px'; p.style.height = b.offsetHeight + 'px'; p.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)'; p.style.opacity = 1;
      if (first) { p.offsetWidth; p.style.transition = ''; }
    };
    sd.addEventListener('pointerover', hot); sd.addEventListener('focusin', hot);
    sd.addEventListener('pointerleave', function () { var p = sd.querySelector('.slide'); if (p) p.style.opacity = 0; [].forEach.call(sd.querySelectorAll('button.hot'), function (x) { x.classList.remove('hot'); }); });
  }
  window.bxDash = open;
  if (location.hash === '#dashboard') {
    var saved = 'home'; try { saved = sessionStorage.getItem('bx_tab') || 'home'; } catch (e) {}
    A.requireLogin(function () { open(saved); }); /* tetap di tab terakhir setelah halaman dimuat ulang */
  }
})();
