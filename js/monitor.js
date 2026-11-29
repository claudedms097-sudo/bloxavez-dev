/* monitor.js: tab "Monitor system" di dashboard (owner). Data dari /api/sys, atau data contoh. */
(function () {
  'use strict';
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function nf(n) { return Number(n || 0).toLocaleString('id-ID'); }
  function ago(t) { if (!t) return '-'; var s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 5 ? 'baru saja' : s < 60 ? s + ' dtk lalu' : s < 3600 ? Math.floor(s / 60) + ' mnt lalu' : s < 86400 ? Math.floor(s / 3600) + ' jam lalu' : Math.floor(s / 86400) + ' hari lalu'; }
  function dt(v) { var d = new Date(v); return isNaN(d) ? '-' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function dur(s) { return s >= 3600 ? Math.floor(s / 3600) + ' j ' + Math.floor(s % 3600 / 60) + ' m' : Math.floor(s / 60) + ' m'; }
  function link(h, x, c) { var a = el('a', c || '', x); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
  function copy(x, b) { try { navigator.clipboard.writeText(x); var o = b.textContent; b.textContent = 'Tersalin'; setTimeout(function () { b.textContent = o; }, 1200); } catch (e) {} }
  var COL = ['#ff7a1f', '#8a2be2', '#ff3d6e', '#2bd4c4', '#ffd23f', '#4d8bff'], RB = 'https://www.roblox.com/';
  var sumP = function (m) { return m.servers.reduce(function (s, x) { return s + x.n; }, 0); };
  function ownerUrl(o) { return o && o.id ? RB + (o.type === 'Group' ? 'groups/' : 'users/') + o.id + (o.type === 'Group' ? '' : '/profile') : ''; }
  var DEMO = false;
  function okImg(u) { return typeof u === 'string' && (/^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//.test(u) || (DEMO && u.indexOf('data:image/svg+xml') === 0)); }
  function pic(u, x, c) { var b = el('span', c); if (okImg(u)) { var i = el('img'); i.alt = ''; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.onerror = function () { i.remove(); b.textContent = (x || '?').charAt(0).toUpperCase(); }; i.src = u; b.appendChild(i); } else b.textContent = (x || '?').charAt(0).toUpperCase(); return b; }
  function thumb(m, c) { return pic(m.icon, m.name, c || 'mon-ic'); }
  function face(img, name, c) { return pic(img, name, c || 'mon-av'); }
  function svgp(d) { var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', d); s.appendChild(p); return s; }

  /* ---------- data contoh (gambar dibuat lokal, tanpa internet) ---------- */
  var PAL = [['#ff7a1f', '#8a2be2'], ['#2bd4c4', '#4d8bff'], ['#ff3d6e', '#ffd23f'], ['#8a2be2', '#4d8bff'], ['#3ddc84', '#2bd4c4'], ['#ffd23f', '#ff7a1f']];
  function art(i, w, h, ch) {
    var p = PAL[i % 6], s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs><rect width="' + w + '" height="' + h + '" fill="url(#g)"/>';
    for (var k = 0; k < 7; k++) s += '<circle cx="' + ((i * 53 + k * 97) % w) + '" cy="' + ((i * 31 + k * 41) % h) + '" r="' + (h / 8 + (i + k * 7) % (h / 3)) + '" fill="#fff" fill-opacity="' + (0.05 + k * 0.014).toFixed(3) + '"/>';
    if (ch) s += '<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-weight="700" font-size="' + h * 0.5 + '" fill="#fff" fill-opacity=".92">' + ch + '</text>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(s + '</svg>');
  }
  /* peringatan contoh: map milik owner lain memakai license kita, lengkap dengan detail map */
  function demoBad(maps, lics, now, i, why) {
    var b = maps[i] || maps[0], l = lics[0], pl = [];
    for (var j = 0; j < 4; j++) pl.push({ id: 2000 + j, n: ['Rafi', 'Lala', 'Gio', 'Mei'][j], img: art(j + 4, 64, 64, ['R', 'L', 'G', 'M'][j]) });
    var sv = [{ jobId: 'f9e8d7c6-b5a4-4321-8fed-cba987654321', sys: l ? l.sys : 'fishing-v1', ver: '1.0.3', n: 9, max: 30, priv: false, pl: pl, at: now - 40000, up: 5400, p: b.id }];
    var m = Object.assign({}, b, { first: now - 4 * 36e5, last: now - 40000, peak: 14, servers: sv, online: true, violation: true,
      systems: [{ id: l ? l.sys : 'fishing-v1', ver: '1.0.3', client: l ? l.client : '' }] });
    return { t: now - 40000, first: now - 4 * 36e5, hits: 18 + i, p: b.id, c: b.owner.id, k: 'BLX-DEMO', r: why, n: b.name,
      lic: l ? { key: l.key, sys: l.sys, client: l.client, ownerId: l.ownerId, ownerName: l.ownerName, ownerType: l.ownerType, img: l.img, off: false } : null, map: m };
  }
  function demo(real) {
    var S = ['fishing-v1', 'mining-v1', 'pet-v1'], NM = ['Aldi', 'Mira', 'Kevin', 'Sari', 'Dewa', 'Nia', 'Fikri', 'Tara', 'Gilang', 'Putri', 'Zaki', 'Rani'], now = Date.now(), base, pool;
    if (real) { base = real.maps.slice(0, 9); pool = real.players; }
    else {
      var N = ['Fish Tycoon', 'Island Roleplay', 'Mining Simulator X', 'Pet Paradise', 'Kota Indo RP', 'Cafe Life', 'Obby Rush', 'Sky Farm', 'Dream Mall'],
        O = [['Budi_Dev', 'User', 11001], ['Studio Nusantara', 'Group', 5100200], ['RakaGames', 'User', 11002], ['Petal Studio', 'Group', 5100201], ['IndoWorks', 'Group', 5100202], ['Salsa_Builds', 'User', 11003], ['ObbyKing', 'User', 11004], ['FarmLab', 'Group', 5100203], ['Budi_Dev', 'User', 11001]];
      base = N.map(function (n, i) { var o = O[i]; return { name: n, id: 100000000 + i * 7919, uni: 5000000 + i, owner: { id: o[2], name: o[0], type: o[1], img: art(i + 2, 150, 150, o[0].charAt(0)) }, icon: art(i, 256, 256, n.charAt(0)), cover: art(i + 1, 768, 432), rbx: { playing: 80 + i * 41, visits: 12000 + i * 83000, fav: 400 + i * 310, max: 30, created: '2024-03-0' + (i + 1), updated: '2026-11-1' + (i % 9) } }; });
      pool = NM.map(function (n, j) { return { id: 1000 + j, n: n + (j * 7), img: art(j * 3, 64, 64, n.charAt(0)) }; });
    }
    var maps = base.map(function (b, i) {
      var live = i !== 5 && i !== 7, sc = live ? 1 + i % 3 : 0, sv = [];
      for (var k = 0; k < sc; k++) {
        var c = 4 + (i * 7 + k * 5 + Math.floor(Math.random() * 4)) % 22, pl = [];
        for (var j = 0; j < Math.min(c, 8, pool.length); j++) pl.push(pool[(i + k + j) % pool.length]);
        sv.push({ jobId: 'a1b2c3d4-' + i + k + 'e5f6-4789-9abc-def01234' + i + k + '56', sys: S[i % 3], ver: i % 4 ? '1.0.3' : '1.0.2', n: c, max: 30, priv: k === 2, pl: pl, at: now - k * 9000, up: 3600 * (k + 1) * 2 });
      }
      return { id: b.id, uni: b.uni, name: b.name, owner: b.owner, icon: b.icon, cover: b.cover, first: now - (i + 1) * 3.1 * 864e5, last: live ? now - 12000 : now - 5 * 36e5, peak: 40 + i * 9, rbx: b.rbx,
        systems: [{ id: S[i % 3], ver: i % 4 ? '1.0.3' : '1.0.2', client: 'Client ' + (i + 1) }], servers: sv, online: live };
    });
    var hist = []; for (var q = 47; q >= 0; q--) hist.push({ t: now - q * 18e5, players: Math.round(70 + 45 * Math.sin((48 - q) / 6) + Math.random() * 18), maps: 4 + Math.round(2 * Math.sin((48 - q) / 9) + 1) });
    var lics = [0, 1, 3].filter(function (i) { return maps[i]; }).map(function (i, x) { var o = maps[i].owner; return { key: 'BLX-DEMO-' + x + 'AAA-0000', sys: S[i % 3], client: maps[i].name, ownerId: o.id, ownerName: o.name, ownerType: o.type, img: o.img, places: [], off: x === 2 }; });
    return { ok: true, demo: true, now: now, maps: maps, hist: hist, lics: lics, fresh: maps[3] ? [maps[3].id] : [],
      bad: [demoBad(maps, lics, now, 6, 'owner'), demoBad(maps, lics, now, 4, 'place')] };
  }

  window.bxMonitor = function (main, A) {
    var st = { d: null, demo: false, view: 'grid', q: '', sys: '', stat: 'all', sort: 'players', err: '', at: 0 };
    var root = el('div', 'mon'), top = el('div', 'mon-top'), body = el('div', 'mon-body'), dr = null;
    root.append(top, body); main.append(root);
    var timer = setInterval(function () { if (!root.isConnected) { clearInterval(timer); shut(); return; } load(); }, 15000);
    function shut() { if (dr) { dr.remove(); dr = null; } }

    function load() {
      DEMO = st.demo;
      if (st.demo) {
        var fin = function (r) { st.real = r || false; st.d = demo(r || null); st.at = Date.now(); st.err = ''; paint(); };
        if (st.real !== undefined) return fin(st.real);
        return A.api('/api/sys?a=demo').then(function (j) { fin(j.ok && j.maps && j.maps.length > 2 ? j : null); }).catch(function () { fin(null); });
      }
      A.api('/api/sys').then(function (j) {
        if (!j.ok) { st.err = j._s === 404 ? 'Endpoint /api/sys belum ada. Upload file api/sys.js lalu deploy ulang.' : j._s === 403 ? 'Hanya owner yang bisa membuka halaman ini.' : 'Gagal memuat data (kode ' + j._s + '). Cek konfigurasi Redis.'; st.d = null; }
        else { st.err = ''; st.d = j; st.at = Date.now(); }
        paint();
      }).catch(function () { st.err = 'Koneksi gagal.'; paint(); });
    }

    function paint() {
      top.replaceChildren(); body.replaceChildren(); var d = st.d;
      var h = el('div', 'mon-h'), t = el('div'), pill = el('span', 'mon-pill' + (st.err ? ' bad' : ''), st.err ? 'Terputus' : (st.demo ? 'Data contoh' : 'Live')), r = el('button', 'btn ghost', 'Muat ulang'), dm = el('button', 'btn ghost', st.demo ? 'Pakai data asli' : 'Lihat data contoh');
      r.type = dm.type = 'button'; r.onclick = load; dm.onclick = function () { st.demo = !st.demo; st.d = null; load(); };
      t.append(el('h2', '', 'Monitor system'), el('p', 'sub', 'Pantau semua map client yang memakai system kamu.' + (st.at ? ' Diperbarui ' + ago(st.at) + ', otomatis tiap 15 detik.' : '')));
      h.append(t, el('div', 'mon-act')); h.lastChild.append(pill, r, dm); top.appendChild(h);
      if (st.err) { body.appendChild(el('div', 'mon-note', st.err)); }
      if (!d) { if (!st.err) body.appendChild(el('p', 'sub', 'Memuat…')); return; }
      var maps = d.maps, online = maps.filter(function (m) { return m.online; }), servers = 0, players = 0, byS = {};
      online.forEach(function (m) { servers += m.servers.length; players += sumP(m); m.servers.forEach(function (s) { byS[s.sys] = (byS[s.sys] || 0) + s.n; }); });
      var sysIds = []; d.lics.forEach(function (l) { if (sysIds.indexOf(l.sys) < 0) sysIds.push(l.sys); });
      if (!maps.length && !d.lics.length && !st.demo) body.appendChild(el('div', 'mon-note', 'Belum ada data. Buat license di bawah, lalu pasang di script Roblox. Sementara itu, klik "Lihat data contoh" untuk melihat tampilannya.'));

      var k = el('div', 'mon-kpi'), IK = ['M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6', 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5', 'M12 3l10 18H2zM12 10v5M12 18h.01'];
      [['Map aktif', online.length, 'dari ' + maps.length + ' map (7 hari)'], ['Server aktif', servers, 'sedang berjalan'], ['Pemain online', players, 'di semua map'], ['System', sysIds.length, d.lics.length + ' license'], ['Peringatan', d.bad.length, d.bad.length ? 'ada pemakaian tidak sah' : 'aman']].forEach(function (x, i) {
        var c = el('div', 'kc' + (i === 4 && x[1] ? ' warn' : '')), ic = el('i', 'kic'), tx = el('div'); ic.appendChild(svgp(IK[i])); tx.append(el('span', '', x[0]), el('b', '', nf(x[1])), el('small', '', x[2])); c.append(ic, tx); k.appendChild(c);
      });
      body.appendChild(k);

      var row = el('div', 'mon-row'), p1 = el('div', 'pn'), p2 = el('div', 'pn');
      p1.append(el('h4', '', 'Pemain 24 jam terakhir'), chart(d.hist)); p2.appendChild(el('h4', '', 'Pemain per system'));
      var tot = Math.max(1, players); sysIds.forEach(function (s, i) {
        var v = byS[s] || 0, b = el('div', 'mbar'), f = el('i'); f.style.width = Math.max(v ? 4 : 0, v / tot * 100) + '%'; f.style.background = COL[i % COL.length];
        var hd = el('div', 'bh'); hd.append(el('span', '', s), el('b', '', nf(v))); b.append(hd, el('div', 'bt')); b.lastChild.appendChild(f); p2.appendChild(b);
      });
      if (!sysIds.length) p2.appendChild(el('p', 'sub', 'Belum ada system terdaftar.'));
      row.append(p1, p2); body.appendChild(row);
      var ow = {}; maps.forEach(function (x) { var o = x.owner, id = (o.type || 'User') + (o.id || x.id), r = ow[id] || (ow[id] = { o: o, n: 0, p: 0, on: 0 }); r.n++; r.p += sumP(x); if (x.online) r.on++; });
      var ol = Object.keys(ow).map(function (i) { return ow[i]; }).sort(function (a, b) { return b.p - a.p || b.n - a.n; }).slice(0, 6), p3 = el('div', 'pn'), og = el('div', 'own');
      p3.appendChild(el('h4', '', 'Owner / client teratas'));
      ol.forEach(function (r) { var it = el('div', 'ow'), t = el('div', 'mtx'); t.append(el('b', '', r.o.name || ('ID ' + r.o.id)), el('small', '', (r.o.type === 'Group' ? 'Group' : 'User') + ' · ' + r.n + ' map · ' + r.on + ' aktif')); it.append(face(r.o.img, r.o.name, 'mon-av lgx' + (r.o.type === 'Group' ? ' grp' : '')), t, el('span', 'ow-p', nf(r.p) + ' pemain')); og.appendChild(it); });
      if (!ol.length) og.appendChild(el('p', 'sub', 'Belum ada owner terdeteksi.'));
      p3.appendChild(og); body.appendChild(p3);

      if (d.bad.length || d.fresh.length) {
        var al = el('div', 'pn alert'); al.appendChild(el('h4', '', 'Peringatan'));
        al.appendChild(el('p', 'sub', 'Klik sebuah peringatan untuk melihat detail map-nya, sama seperti membuka map yang sedang aktif.'));
        d.bad.slice(0, 8).forEach(function (b) {
          var i = el('div', 'al bad' + (b.map ? ' click' : '')), tt = el('b', '', ({ place: 'License dipakai di map yang tidak diizinkan', owner: 'License dipakai di map milik owner lain' })[b.r] || 'License tidak dikenal');
          var mp = b.map, ow = mp && mp.owner && mp.owner.name ? ' · ' + (mp.owner.type === 'Group' ? 'Group ' : '') + mp.owner.name : '';
          i.append(tt, el('span', '', (b.n || (mp && mp.name) || 'Map') + ow + ' · PlaceId ' + b.p + (b.c ? ' · creator ' + b.c : '') + ' · key ' + b.k + '… · ' + (b.hits > 1 ? b.hits + ' percobaan · ' : '') + ago(b.t)));
          if (mp) { var go = el('em', 'al-go', 'Lihat detail map'); i.appendChild(go); open(i, mp, b); }
          al.appendChild(i);
        });
        d.fresh.forEach(function (id) { var m = maps.filter(function (x) { return x.id === id; })[0]; if (!m) return; var i = el('div', 'al new click'); i.append(el('b', '', 'Map baru memakai system'), el('span', '', m.name + ' · ' + (m.owner.name || '-') + ' · ' + ago(m.first)), el('em', 'al-go', 'Lihat detail map')); open(i, m); al.appendChild(i); });
        body.appendChild(al);
      }

      /* filter */
      var tb = el('div', 'mon-tb'), q = el('input'), ss = el('select'), so = el('select'), sg = el('div', 'seg'), vw = el('button', 'btn ghost', st.view === 'grid' ? 'Tampilan tabel' : 'Tampilan kartu');
      q.type = 'search'; q.placeholder = 'Cari nama map, owner, atau PlaceId'; q.value = st.q; q.setAttribute('aria-label', 'Cari map');
      ss.add(new Option('Semua system', '')); sysIds.forEach(function (s) { ss.add(new Option(s, s)); }); ss.value = st.sys;
      [['players', 'Pemain terbanyak'], ['servers', 'Server terbanyak'], ['last', 'Terakhir aktif'], ['visits', 'Visits terbanyak'], ['name', 'Nama A-Z']].forEach(function (o) { so.add(new Option(o[1], o[0])); }); so.value = st.sort;
      [['all', 'Semua'], ['on', 'Aktif'], ['off', 'Offline']].forEach(function (o) { var b = el('button', '', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', st.stat === o[0]); b.onclick = function () { st.stat = o[0]; list(); [].forEach.call(sg.children, function (x) { x.setAttribute('aria-pressed', x === b); }); }; sg.appendChild(b); });
      vw.type = 'button'; vw.onclick = function () { st.view = st.view === 'grid' ? 'table' : 'grid'; vw.textContent = st.view === 'grid' ? 'Tampilan tabel' : 'Tampilan kartu'; list(); };
      q.oninput = function () { st.q = q.value; list(); }; ss.onchange = function () { st.sys = ss.value; list(); }; so.onchange = function () { st.sort = so.value; list(); };
      tb.append(q, ss, so, sg, vw); body.appendChild(tb);
      var ls = el('div', 'mon-list'); body.appendChild(ls);
      function list() {
        var s = st.q.trim().toLowerCase(), a = maps.filter(function (m) {
          return (!s || (m.name + ' ' + m.owner.name + ' ' + m.id).toLowerCase().indexOf(s) >= 0) && (!st.sys || m.systems.some(function (x) { return x.id === st.sys; })) && (st.stat === 'all' || (st.stat === 'on') === m.online);
        });
        a.sort(function (x, y) { return st.sort === 'name' ? x.name.localeCompare(y.name) : st.sort === 'last' ? y.last - x.last : st.sort === 'servers' ? y.servers.length - x.servers.length : st.sort === 'visits' ? ((y.rbx && y.rbx.visits) || 0) - ((x.rbx && x.rbx.visits) || 0) : sumP(y) - sumP(x); });
        ls.replaceChildren(); ls.className = 'mon-list ' + st.view;
        if (!a.length) return ls.appendChild(el('p', 'sub', maps.length ? 'Tidak ada map yang cocok dengan filter.' : 'Belum ada map yang terdeteksi.'));
        if (st.view === 'table') { var hd = el('div', 'tr th'); ['Map', 'Owner', 'System', 'Server', 'Pemain', 'Terakhir'].forEach(function (x) { hd.appendChild(el('span', '', x)); }); ls.appendChild(hd); }
        a.forEach(function (m) { ls.appendChild(st.view === 'grid' ? card(m) : rowOf(m)); });
      }
      list(); licPanel(d);
    }

    function live(m) { return el('span', 'dot ' + (m.online ? 'on' : 'off')); }
    function open(n, m, v) { n.tabIndex = 0; n.setAttribute('role', 'button'); n.onclick = function () { drawer(m, v); }; n.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drawer(m, v); } }; return n; }
    function ownLine(m) { var s = el('small', 'mc-ow'); s.append(face(m.owner.img, m.owner.name, 'mon-av xs' + (m.owner.type === 'Group' ? ' grp' : '')), el('span', '', (m.owner.type === 'Group' ? 'Group ' : '') + (m.owner.name || 'Owner tidak diketahui'))); return s; }
    function card(m) {
      var c = el('div', 'mc'), cv = el('div', 'mc-cv'), bd = el('span', 'mc-bd'), pp = el('span', 'mc-pp', nf(sumP(m)) + ' pemain'), b = el('div', 'mc-b'), h = el('div', 'mc-h'), t = el('div', 'mc-t'), g = el('div', 'mc-g'), sc = el('div', 'mchips');
      bd.append(live(m), document.createTextNode(m.online ? 'Aktif' : 'Offline')); cv.append(pic(m.cover || m.icon, m.name, 'mon-cv'), bd, pp);
      t.append(el('b', '', m.name), ownLine(m)); h.append(thumb(m), t);
      [[m.servers.length, 'server'], [m.peak, 'puncak'], [m.rbx && m.rbx.playing != null ? nf(m.rbx.playing) : '-', 'di Roblox']].forEach(function (x) { var s = el('div'); s.append(el('b', '', String(x[0])), el('span', '', x[1])); g.appendChild(s); });
      m.systems.forEach(function (s) { sc.appendChild(el('span', 'mchip', s.id + ' v' + s.ver)); });
      b.append(h, g, sc, el('small', 'mc-f', m.online ? 'Aktif · ' + ago(m.last) : 'Offline · terakhir ' + ago(m.last))); c.append(cv, b); return open(c, m);
    }
    function rowOf(m) {
      var r = el('div', 'tr'), a = el('span', 'tm'), t = el('span'), sc = el('span', 'mchips'), ow = el('span', 'tm');
      t.append(el('b', '', m.name), el('small', '', 'PlaceId ' + m.id)); a.append(live(m), thumb(m, 'mon-ic sm'), t);
      ow.append(face(m.owner.img, m.owner.name, 'mon-av sm' + (m.owner.type === 'Group' ? ' grp' : '')), el('span', '', m.owner.name || '-'));
      m.systems.forEach(function (s) { sc.appendChild(el('span', 'mchip', s.id)); });
      r.append(a, ow, sc, el('span', '', String(m.servers.length)), el('span', '', nf(sumP(m))), el('span', '', ago(m.last))); return open(r, m);
    }

    function chart(h) {
      var w = 640, ht = 170, p = 8, mx = Math.max.apply(null, h.map(function (x) { return x.players; }).concat([5])), n = h.length, W = el('div', 'chart');
      var X = function (i) { return p + i * (w - 2 * p) / Math.max(1, n - 1); }, Y = function (v) { return ht - 18 - v / mx * (ht - 34); };
      var ln = h.map(function (x, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x.players).toFixed(1); }).join('');
      W.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + ht + '" preserveAspectRatio="none" role="img" aria-label="Grafik pemain 24 jam"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1f" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a1f" stop-opacity="0"/></linearGradient></defs>' +
        [0, .5, 1].map(function (f) { return '<line x1="0" x2="' + w + '" y1="' + Y(mx * f) + '" y2="' + Y(mx * f) + '" stroke="rgba(255,255,255,.07)"/>'; }).join('') +
        '<path d="' + ln + 'L' + X(n - 1) + ' ' + (ht - 18) + 'L' + X(0) + ' ' + (ht - 18) + 'Z" fill="url(#mg)"/><path d="' + ln + '" fill="none" stroke="#ff9a4d" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
      var tip = el('div', 'tip'), ax = el('div', 'ax'); ax.append(el('span', '', '24 jam lalu'), el('span', '', 'puncak ' + mx), el('span', '', 'sekarang')); W.append(tip, ax);
      W.onpointermove = function (e) { var b = W.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - b.left) / b.width * (n - 1)))), x = h[i]; tip.textContent = new Date(x.t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' · ' + x.players + ' pemain · ' + x.maps + ' map'; tip.style.opacity = 1; tip.style.left = Math.min(Math.max((i / (n - 1)) * 100, 18), 82) + '%'; };
      W.onpointerleave = function () { tip.style.opacity = 0; }; return W;
    }

    /* ---------- detail map ---------- */
    function drawer(m, v) {
      shut(); var ov = el('div', 'mon-ov'), pn = el('aside', 'mon-dr'), x = el('button', 'btn ghost', 'Tutup'); dr = ov; x.type = 'button';
      ov.onclick = function (e) { if (e.target === ov) shut(); }; x.onclick = shut; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', m.name);
      pn.appendChild(el('div', 'dr-cv')); pn.lastChild.appendChild(pic(m.cover || m.icon, m.name, 'mon-cv'));
      var h = el('div', 'dr-h'), t = el('div'); t.append(el('h3', '', m.name), ownLine(m)); h.append(thumb(m, 'mon-ic lg'), t, x); pn.appendChild(h);
      if (v) pn.appendChild(violation(m, v));
      var lk = el('div', 'dr-l'), ou = ownerUrl(m.owner); lk.append(live(m), el('span', '', m.online ? 'Aktif sekarang' : 'Offline, terakhir ' + ago(m.last)));
      var ac = el('div', 'dr-a'); ac.appendChild(link(RB + 'games/' + m.id, 'Buka map di Roblox', 'btn')); if (ou) ac.appendChild(link(ou, m.owner.type === 'Group' ? 'Buka group' : 'Buka profil owner', 'btn ghost'));
      var cp = el('button', 'btn ghost', 'Salin link map'); cp.type = 'button'; cp.onclick = function () { copy(RB + 'games/' + m.id, cp); }; ac.appendChild(cp); pn.append(lk, ac);
      var r = m.rbx || {}, gr = el('div', 'dr-g');
      [['Pemain sekarang', nf(sumP(m))], ['Server aktif', m.servers.length], ['Puncak pemain', nf(m.peak)], ['Pemain di Roblox', r.playing != null ? nf(r.playing) : '-'], ['Visits', r.visits != null ? nf(r.visits) : '-'], ['Favorit', r.fav != null ? nf(r.fav) : '-'], ['Maks pemain/server', r.max || '-'], ['Dibuat', r.created ? dt(r.created) : '-'], ['Update map', r.updated ? dt(r.updated) : '-'], ['Pertama terlihat', dt(m.first)], ['PlaceId', String(m.id)], ['UniverseId', String(m.uni || '-')], ['Owner ID', String(m.owner.id || '-')]].forEach(function (a) { var c = el('div'); c.append(el('span', '', a[0]), el('b', '', String(a[1]))); gr.appendChild(c); });
      pn.appendChild(gr);
      pn.appendChild(el('h4', '', 'System yang dipakai')); var sc = el('div', 'mchips'); m.systems.forEach(function (s) { sc.appendChild(el('span', 'mchip', s.id + ' v' + s.ver + (s.client ? ' · ' + s.client : ''))); }); pn.appendChild(sc);
      pn.appendChild(el('h4', '', 'Server aktif (' + m.servers.length + ')'));
      if (!m.servers.length) pn.appendChild(el('p', 'sub', 'Tidak ada server berjalan saat ini.'));
      m.servers.forEach(function (s) {
        var c = el('div', 'sv'), hd = el('div', 'sv-h'), b = el('div', 'bt'), f = el('i'), cj = el('button', 'btn ghost', 'Salin JobId'), pl = el('div', 'mchips');
        cj.type = 'button'; cj.onclick = function () { copy(s.jobId, cj); }; f.style.width = Math.min(100, s.n / Math.max(1, s.max) * 100) + '%'; b.appendChild(f);
        hd.append(el('b', '', s.n + '/' + s.max + ' pemain'), el('small', '', (s.priv ? 'Private · ' : '') + s.sys + ' v' + s.ver + ' · aktif ' + dur(s.up) + ' · ' + ago(s.at)), cj);
        s.pl.forEach(function (p) { var a = p.id ? link(RB + 'users/' + p.id + '/profile', '', 'mchip mpl') : el('span', 'mchip mpl'); a.append(face(p.img, p.n, 'mon-av xs'), el('span', '', p.n)); pl.appendChild(a); });
        if (s.n > s.pl.length) pl.appendChild(el('span', 'mchip', '+' + (s.n - s.pl.length) + ' lainnya'));
        c.append(hd, el('small', 'jid', s.jobId), b, pl); pn.appendChild(c);
      });
      ov.appendChild(pn); document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
    }
    /* kotak peringatan di atas detail map: apa yang dilanggar, license mana, siapa pemiliknya vs siapa yang memakai */
    function violation(m, v) {
      var bx = el('div', 'dr-warn'), why = ({ place: 'License dipakai di map yang tidak diizinkan (PlaceId tidak ada di daftar license).', owner: 'License dipakai di map milik owner lain (creator game tidak sama dengan owner license).' })[v.r] || 'License tidak dikenal.';
      bx.append(el('b', '', 'Pemakaian tidak sah'), el('p', '', why));
      var g = el('div', 'dr-g'), l = v.lic;
      [['Terdeteksi pertama', dt(v.first || m.first)], ['Terakhir', ago(v.t)], ['Jumlah percobaan', nf(v.hits || 1)], ['Key', (l ? l.key.slice(0, 13) : v.k) + '…'], ['System', (l && l.sys) || '-'], ['Client terdaftar', (l && l.client) || '-']].forEach(function (a) { var c = el('div'); c.append(el('span', '', a[0]), el('b', '', String(a[1]))); g.appendChild(c); });
      bx.appendChild(g);
      var cmp = el('div', 'dr-cmp'), a1 = el('div', 'cmp'), a2 = el('div', 'cmp bad');
      a1.append(el('small', '', 'Pemilik license (sah)'), who(l ? { name: l.ownerName, id: l.ownerId, type: l.ownerType, img: l.img } : null));
      a2.append(el('small', '', 'Yang memakai (map ini)'), who(m.owner));
      cmp.append(a1, a2); bx.appendChild(cmp);
      if (l && l.key && !l.off) {
        var rv = el('button', 'btn danger', 'Cabut license ini'); rv.type = 'button';
        rv.onclick = function () {
          if (rv.dataset.sure !== '1') { rv.dataset.sure = '1'; rv.textContent = 'Yakin? Server pelanggar akan dimatikan'; setTimeout(function () { rv.dataset.sure = ''; rv.textContent = 'Cabut license ini'; }, 3000); return; }
          if (st.demo) { rv.textContent = 'Mode contoh: tidak diubah'; return; }
          rv.disabled = true; A.api('/api/sys', { body: { action: 'toggle', key: l.key, off: true } }).then(function () { shut(); load(); });
        };
        bx.appendChild(rv);
      } else if (l && l.off) bx.appendChild(el('p', 'sub', 'License ini sudah dicabut.'));
      return bx;
    }
    function who(o) {
      var r = el('div', 'who'), t = el('div', 'mtx');
      if (!o || (!o.name && !o.id)) { t.append(el('b', '', 'Tidak diketahui')); r.appendChild(t); return r; }
      t.append(el('b', '', o.name || ('ID ' + o.id)), el('small', '', (o.type === 'Group' ? 'Group' : 'User') + (o.id ? ' · ID ' + o.id : '')));
      r.append(face(o.img, o.name, 'mon-av lgx' + (o.type === 'Group' ? ' grp' : '')), t); return r;
    }
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr) { e.stopPropagation(); shut(); } }, true);

    /* ---------- license ---------- */
    function licPanel(d) {
      var pn = el('div', 'pn'), msg = el('div', 'msg'), fm = el('div', 'lf'), s = el('input'), c = el('input'), ty = el('select'), o = el('input'), p = el('input'), go = el('button', 'btn', 'Buat license');
      pn.append(el('h4', '', 'License system'), el('p', 'sub', 'License terikat ke owner game (username atau ID user, atau ID group). Server dengan creator lain otomatis ditolak dan muncul di Peringatan. PlaceId boleh diisi untuk membatasi lebih ketat.'));
      s.placeholder = 'ID system, contoh: fishing-v1'; c.placeholder = 'Nama client'; ty.add(new Option('Owner: User', 'User')); ty.add(new Option('Owner: Group', 'Group')); ty.setAttribute('aria-label', 'Tipe owner');
      o.placeholder = 'Username / ID user, atau ID group'; p.placeholder = 'PlaceId (opsional)'; go.type = 'button'; fm.append(s, c, ty, o, p, go); pn.append(fm, msg);
      go.onclick = function () {
        if (st.demo) { msg.textContent = 'Mode contoh: license tidak disimpan.'; return; } if (!s.value.trim()) { msg.textContent = 'ID system wajib diisi.'; return; }
        go.disabled = true; msg.textContent = 'Memeriksa owner di Roblox…';
        A.api('/api/sys', { body: { action: 'create', sys: s.value, client: c.value, ownerType: ty.value, owner: o.value, places: p.value } }).then(function (j) { go.disabled = false; if (!j.ok) { msg.textContent = j.error || 'Gagal membuat license.'; return; } msg.textContent = 'License dibuat untuk ' + (j.rec.ownerName || 'PlaceId') + ': ' + j.key; load(); }).catch(function () { go.disabled = false; msg.textContent = 'Koneksi gagal.'; });
      };
      d.lics.forEach(function (l) {
        var r = el('div', 'lr'), t = el('div', 'mtx'), tg = el('button', 'btn ghost', l.off ? 'Aktifkan' : 'Cabut'), cp = el('button', 'btn ghost', 'Salin key'), dl = el('button', 'btn ghost', 'Hapus'), ac = el('div', 'lr-a');
        tg.type = cp.type = dl.type = 'button';
        t.append(el('b', '', l.sys + (l.client ? ' · ' + l.client : '')), el('small', '', (l.ownerId ? (l.ownerType === 'Group' ? 'Group ' : 'User ') + l.ownerName + ' (ID ' + l.ownerId + ')' : 'Semua owner') + (l.places && l.places.length ? ' · ' + l.places.length + ' PlaceId' : '') + (l.off ? ' · DICABUT' : '')), el('small', 'k', l.key.slice(0, 8) + '…'));
        cp.onclick = function () { copy(l.key, cp); };
        tg.onclick = function () { if (st.demo) return; A.api('/api/sys', { body: { action: 'toggle', key: l.key, off: !l.off } }).then(load); };
        dl.onclick = function () { if (st.demo) return; if (dl.dataset.sure !== '1') { dl.dataset.sure = '1'; dl.textContent = 'Yakin?'; setTimeout(function () { dl.dataset.sure = ''; dl.textContent = 'Hapus'; }, 2500); return; } A.api('/api/sys', { body: { action: 'delete', key: l.key } }).then(load); };
        ac.append(cp, tg, dl); r.append(face(l.img, l.ownerName || l.sys, 'mon-av md' + (l.ownerType === 'Group' ? ' grp' : '')), t, ac); pn.appendChild(r);
      });
      body.appendChild(pn);
    }
    load();
  };
})();
