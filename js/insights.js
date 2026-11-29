/* insights.js: halaman dashboard yang kaya data.
   - bxInsights.orders(main, A, prof)    tab "Order dan analitik" (realtime, grid widget bervariasi)
   - bxInsights.visitors(main, A)        tab "Pengunjung" (owner)
   Dipanggil oleh app5.js. Semua grafik memakai SVG / CSS biasa, tanpa library. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg', DAY = 864e5;
  var STATUS = ['Menunggu', 'Diskusi', 'Dikerjakan', 'Revisi', 'Selesai'];
  var COL = { Menunggu: '#ffc94d', Diskusi: '#4d8bff', Dikerjakan: '#ff7a1f', Revisi: '#a45cf0', Selesai: '#3ddc84' };

  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function nf(n) { return Number(n || 0).toLocaleString('id-ID'); }
  function lang() { return document.documentElement.lang === 'en' ? 'en-US' : 'id-ID'; }
  function ago(t) {
    if (!t) return '-';
    var s = Math.max(0, Math.round((Date.now() - t) / 1000));
    return s < 5 ? 'baru saja' : s < 60 ? s + ' dtk lalu' : s < 3600 ? Math.floor(s / 60) + ' mnt lalu' : s < 86400 ? Math.floor(s / 3600) + ' jam lalu' : Math.floor(s / 86400) + ' hari lalu';
  }
  function full(t) { return new Date(t).toLocaleString(lang(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function startDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dlab(t) { var d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); }
  function svg(tag, attrs) { var n = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function toast(t, k) { if (window.bxUI) bxUI.toast(t, k); }

  /* angka naik pelan dari nilai sebelumnya */
  function count(node, to, from) {
    to = Number(to) || 0; from = Number(from) || 0;
    if (reduce || from === to) { node.textContent = nf(to); return; }
    var t0 = performance.now(), dur = 750;
    (function f(t) {
      var p = Math.min(1, (t - t0) / dur);
      node.textContent = nf(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  var ICO = {
    total: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
    wait: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    run: 'M13 2L4 14h7l-1 8 9-12h-7z',
    done: 'M5 12.5l4.5 4.5L19 7.5',
    today: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
    rate: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    live: 'M12 12a2 2 0 1 0 0-.01M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8',
    week: 'M4 5h16v15H4zM4 10h16M8 14h2M12 14h2M16 14h2',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    google: 'M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5a4.3 4.3 0 0 1-1.9 2.8v2.3h3A9 9 0 0 0 21 12.2zM12 21c2.4 0 4.5-.8 6-2.2l-3-2.3a5.6 5.6 0 0 1-8.3-2.9H3.6v2.4A9 9 0 0 0 12 21zM6.7 13.6a5.4 5.4 0 0 1 0-3.2V8H3.6a9 9 0 0 0 0 8z'
  };
  function icon(k) { var s = svg('svg', { viewBox: '0 0 24 24' }); s.appendChild(svg('path', { d: ICO[k] || ICO.total })); return s; }

  /* ---------- widget dasar ---------- */
  function widget(cls, title, sub) {
    var w = el('section', 'ins-w ' + cls), h = el('div', 'ins-wh');
    h.appendChild(el('h4', '', title)); if (sub) h.appendChild(el('small', '', sub));
    w.appendChild(h); return w;
  }
  function kpi(label, value, sub, color, ic, prev, extra) {
    var c = el('div', 'ins-k'), i = el('i', 'ic'), tx = el('div'), b = el('b', '');
    i.style.setProperty('--c', color); i.appendChild(icon(ic));
    count(b, value, prev);
    tx.append(el('span', '', label), b, el('small', '', sub || ''));
    c.append(i, tx); if (extra) c.appendChild(extra); return c;
  }
  function spark(vals, color) {
    var w = el('div', 'spark'), mx = Math.max.apply(null, vals.concat([1]));
    vals.forEach(function (v) { var b = el('i'); b.style.height = Math.max(8, v / mx * 100) + '%'; b.style.background = color; b.style.opacity = v ? 1 : .3; w.appendChild(b); });
    return w;
  }
  function donut(items, centerLabel) {
    var tot = items.reduce(function (s, x) { return s + x.v; }, 0), C = 2 * Math.PI * 70, off = 0, segs = [];
    var wrap = el('div', 'ins-donut'), w = el('div', 'wheel'), s = svg('svg', { viewBox: '0 0 180 180' });
    function ring(color, len, o) { var c = svg('circle', { cx: 90, cy: 90, r: 70, stroke: color, 'stroke-dasharray': '0 ' + C, 'stroke-dashoffset': -o }); s.appendChild(c); segs.push([c, len]); }
    ring('rgba(128,128,128,.18)', C, 0);
    if (tot) items.forEach(function (x) { if (!x.v) return; var len = x.v / tot * C; ring(x.c, Math.max(len - 6, 1), off); off += len; });
    var ct = el('div', 'c'); ct.append(el('b', '', nf(tot)), el('span', '', centerLabel || 'order')); w.append(s, ct);
    requestAnimationFrame(function () { requestAnimationFrame(function () { segs.forEach(function (g) { g[0].setAttribute('stroke-dasharray', g[1] + ' ' + (C - g[1])); }); }); });
    var lg = el('ul', 'ins-leg');
    items.forEach(function (x) {
      var li = el('li'), d = el('i'); d.style.background = x.c;
      li.append(d, el('span', '', x.l), el('b', '', nf(x.v)), el('small', '', tot ? Math.round(x.v / tot * 100) + '%' : '0%')); lg.appendChild(li);
    });
    wrap.append(w, lg); return wrap;
  }
  function bars(vals, labels, color, unit) {
    var w = el('div', 'ins-bars'), mx = Math.max.apply(null, vals.concat([1])), n = vals.length, every = n > 16 ? Math.ceil(n / 8) : 1;
    vals.forEach(function (v, i) {
      var c = el('div', 'bc'), b = el('i'), l = el('span', '', i % every === 0 || i === n - 1 ? labels[i] : '');
      b.style.background = color; b.style.setProperty('--h', Math.max(v ? 6 : 2, v / mx * 100) + '%'); b.style.animationDelay = (i * 18) + 'ms';
      c.title = labels[i] + ': ' + v + ' ' + (unit || 'order');
      if (v && n <= 16) c.appendChild(el('em', '', String(v)));
      c.append(b, l); w.appendChild(c);
    });
    return w;
  }
  function area(vals, labels, color) {
    var W = 600, H = 170, p = 10, n = vals.length, mx = Math.max.apply(null, vals.concat([3])), box = el('div', 'ins-chart');
    var X = function (i) { return p + i * (W - 2 * p) / Math.max(1, n - 1); }, Y = function (v) { return H - 22 - v / mx * (H - 40); };
    var ln = vals.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('');
    var gid = 'ag' + Math.random().toString(36).slice(2, 7);
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".45"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      [0, .5, 1].map(function (f) { return '<line x1="0" x2="' + W + '" y1="' + Y(mx * f) + '" y2="' + Y(mx * f) + '" stroke="rgba(128,128,128,.2)"/>'; }).join('') +
      '<path d="' + ln + 'L' + X(n - 1) + ' ' + (H - 22) + 'L' + X(0) + ' ' + (H - 22) + 'Z" fill="url(#' + gid + ')"/><path d="' + ln + '" fill="none" stroke="' + color + '" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
    var tip = el('div', 'tip'), ax = el('div', 'ax'); ax.append(el('span', '', labels[0]), el('span', '', 'maks ' + mx), el('span', '', labels[n - 1])); box.append(tip, ax);
    box.onpointermove = function (e) {
      var r = box.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1))));
      tip.textContent = labels[i] + ' · total ' + vals[i] + ' order'; tip.style.opacity = 1; tip.style.left = Math.min(Math.max(i / (n - 1) * 100, 20), 80) + '%';
    };
    box.onpointerleave = function () { tip.style.opacity = 0; };
    return box;
  }
  function hbars(rows, color) {
    var w = el('div', 'ins-hb'), mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
    if (!rows.length) { w.appendChild(el('p', 'sub', 'Belum ada data.')); return w; }
    rows.forEach(function (r, i) {
      var row = el('div', 'hr'), t = el('div', 'ht'), tr = el('div', 'htr'), f = el('i');
      t.append(el('span', '', r.l), el('b', '', nf(r.v)));
      f.style.background = r.c || color; f.style.setProperty('--w', Math.max(4, r.v / mx * 100) + '%'); f.style.animationDelay = (i * 60) + 'ms';
      tr.appendChild(f); row.append(t, tr); w.appendChild(row);
    });
    return w;
  }
  function heat(vals) {
    var w = el('div', 'ins-heat'), mx = Math.max.apply(null, vals.concat([1]));
    vals.forEach(function (v, h) {
      var c = el('div', 'hc'); c.style.setProperty('--a', v ? (.2 + v / mx * .8).toFixed(2) : .06); c.title = (h < 10 ? '0' : '') + h + ':00 · ' + v + ' order';
      c.appendChild(el('span', '', String(h))); w.appendChild(c);
    });
    return w;
  }

  /* ============================================================
     ORDER: ANALITIK REALTIME
     ============================================================ */
  function orders(main, A, prof) {
    var host = el('div', 'ins'), st = { items: [], owner: !!(prof && prof.owner), range: 14, filter: 'all', q: '', at: 0, sig: '', listSig: '', known: null, prev: {}, err: '' };
    var head = el('div', 'ins-head'), top = el('div', 'ins-top'), pillBox = el('div', 'ins-act');
    var pill = el('span', 'mon-pill', 'Live'), reload = el('button', 'btn ghost', 'Muat ulang'), seg = el('div', 'seg'), stamp = el('small', 'ins-stamp', '');
    reload.type = 'button';
    [7, 14, 30].forEach(function (d) { var b = el('button', '', d + ' hari'); b.type = 'button'; b.setAttribute('aria-pressed', String(d === st.range)); b.onclick = function () { st.range = d; [].forEach.call(seg.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); paint(true); }; seg.appendChild(b); });
    top.append(el('h2', '', st.owner ? 'Order dan analitik' : 'Order dan progress'),
      el('p', 'sub', st.owner ? 'Semua order masuk, diperbarui otomatis tiap 10 detik.' : 'Pantau tiap order sampai selesai.'));
    pillBox.append(pill, seg, reload); head.append(top, pillBox);
    var body = el('div', 'ins-body'), listBox = el('section', 'ins-w w12 ins-list');
    host.append(head, stamp, body, listBox); main.append(host);

    function load(manual) {
      if (manual) { reload.disabled = true; }
      A.api('/api/orders' + (st.owner ? '?all=1' : '')).then(function (j) {
        reload.disabled = false;
        if (!j.ok) { st.err = j._s === 401 ? 'Sesi berakhir. Masuk lagi.' : 'Gagal memuat order (kode ' + j._s + ').'; pill.className = 'mon-pill bad'; pill.textContent = 'Terputus'; stamp.textContent = st.err; return; }
        st.err = ''; pill.className = 'mon-pill'; pill.textContent = 'Live'; st.owner = !!j.owner;
        var items = j.items || [];
        if (st.known) {
          var fresh = items.filter(function (o) { return !st.known[o.id]; });
          if (fresh.length && st.owner) toast(fresh.length === 1 ? 'Order baru masuk dari ' + (fresh[0].nama || fresh[0].user) + '.' : fresh.length + ' order baru masuk.', 'ok');
        }
        st.known = {}; items.forEach(function (o) { st.known[o.id] = 1; });
        st.items = items; st.at = Date.now();
        var sig = st.range + '|' + items.map(function (o) { return o.id + o.status + o.progress + (o.updated || ''); }).join(',');
        if (sig !== st.sig) { st.sig = sig; paint(); }
        paintList();
      }).catch(function () { reload.disabled = false; pill.className = 'mon-pill bad'; pill.textContent = 'Terputus'; stamp.textContent = 'Koneksi gagal. Mencoba lagi otomatis.'; });
    }
    reload.onclick = function () { load(true); };
    var iv = setInterval(function () { if (!host.isConnected) { clearInterval(iv); clearInterval(tk); removeEventListener('bx:orders', soon); return; } if (!document.hidden) load(); }, 10000);
    var tk = setInterval(function () { if (st.at && !st.err) stamp.textContent = 'Diperbarui ' + ago(st.at) + ' · ' + nf(st.items.length) + ' order'; }, 1000);
    function soon() { setTimeout(function () { load(); }, 500); }
    addEventListener('bx:orders', soon);

    function compute() {
      var it = st.items, now = Date.now(), t0 = startDay(now), by = {}, r = st.range;
      STATUS.forEach(function (s) { by[s] = 0; }); it.forEach(function (o) { by[o.status] = (by[o.status] || 0) + 1; });
      var days = [], i, perDay = [];
      for (i = r - 1; i >= 0; i--) { days.push(t0 - i * DAY); perDay.push(0); }
      var before = 0;
      it.forEach(function (o) { var k = Math.floor((startDay(o.at) - days[0]) / DAY); if (k >= 0 && k < r) perDay[k]++; else if (k < 0) before++; });
      var cum = [], run = before; perDay.forEach(function (v) { run += v; cum.push(run); });
      var proj = {}, svc = {}, bud = {}, hours = []; for (i = 0; i < 24; i++) hours.push(0);
      it.forEach(function (o) {
        var p = o.project || 'Custom'; proj[p] = (proj[p] || 0) + 1;
        String(o.svc || '').split(',').forEach(function (x) { x = x.trim(); if (x) svc[x] = (svc[x] || 0) + 1; });
        if (o.budget) bud[o.budget] = (bud[o.budget] || 0) + 1;
        hours[new Date(o.at).getHours()]++;
      });
      var running = by.Diskusi + by.Dikerjakan + by.Revisi, open = it.filter(function (o) { return o.status !== 'Selesai'; });
      var avgP = open.length ? Math.round(open.reduce(function (s, o) { return s + (o.progress || 0); }, 0) / open.length) : 0;
      var doneIt = it.filter(function (o) { return o.status === 'Selesai' && o.updated; });
      var avgDays = doneIt.length ? doneIt.reduce(function (s, o) { return s + (o.updated - o.at) / DAY; }, 0) / doneIt.length : 0;
      var stale = it.filter(function (o) { return o.status === 'Menunggu' && now - o.at > DAY; }).sort(function (a, b) { return a.at - b.at; });
      var recent = it.slice().sort(function (a, b) { return (b.updated || b.at) - (a.updated || a.at); }).slice(0, 8);
      var rank = function (m, n) { return Object.keys(m).map(function (k) { return { l: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, n || 6); };
      return { by: by, running: running, total: it.length, today: perDay[perDay.length - 1], week: perDay.slice(-7).reduce(function (a, b) { return a + b; }, 0), days: days, perDay: perDay, cum: cum, proj: rank(proj, 6), svc: rank(svc, 6), bud: rank(bud, 6), hours: hours, avgP: avgP, avgDays: avgDays, rate: it.length ? Math.round(by.Selesai / it.length * 100) : 0, stale: stale, recent: recent };
    }

    function paint() {
      var d = compute(), P = st.prev, o = st.owner, labels = d.days.map(dlab);
      body.replaceChildren();
      if (!st.items.length) {
        var em = el('div', 'ins-empty'); em.append(el('b', '', 'Belum ada order'), el('p', '', o ? 'Begitu ada order masuk, grafik dan angka di sini terisi otomatis.' : 'Pilih project di beranda atau buat order custom, lalu pantau progress-nya di sini.'));
        body.appendChild(em); P.total = 0; return;
      }
      var k = el('div', 'ins-kpis');
      if (o) {
        k.append(
          kpi('Total order', d.total, d.week + ' dalam 7 hari', '#ff7a1f', 'total', P.total, spark(d.perDay.slice(-10), '#ff7a1f')),
          kpi('Baru (menunggu)', d.by.Menunggu, d.stale.length ? d.stale.length + ' lebih dari 24 jam' : 'belum ada yang telat', '#ffc94d', 'wait', P.wait),
          kpi('Sedang berjalan', d.running, 'Diskusi ' + d.by.Diskusi + ' · Kerja ' + d.by.Dikerjakan + ' · Revisi ' + d.by.Revisi, '#4d8bff', 'run', P.run),
          kpi('Selesai', d.by.Selesai, d.rate + '% dari semua order', '#3ddc84', 'done', P.done),
          kpi('Hari ini', d.today, 'order masuk hari ini', '#ff3d6e', 'today', P.today),
          kpi('Rata-rata progress', d.avgP, 'order yang belum selesai (%)', '#a45cf0', 'rate', P.avgP));
      } else {
        k.append(
          kpi('Total order', d.total, 'milikmu', '#ff7a1f', 'total', P.total),
          kpi('Menunggu', d.by.Menunggu, 'belum diproses', '#ffc94d', 'wait', P.wait),
          kpi('Sedang berjalan', d.running, 'sedang dikerjakan', '#4d8bff', 'run', P.run),
          kpi('Selesai', d.by.Selesai, d.rate + '% dari semua order', '#3ddc84', 'done', P.done));
      }
      P.total = d.total; P.wait = d.by.Menunggu; P.run = d.running; P.done = d.by.Selesai; P.today = d.today; P.avgP = d.avgP;
      body.appendChild(k);

      var grid = el('div', 'ins-grid');
      var w1 = widget(o ? 'w4' : 'w5', 'Status order', 'komposisi saat ini'); w1.appendChild(donut(STATUS.map(function (s) { return { l: s, v: d.by[s] || 0, c: COL[s] }; })));
      var w2 = widget(o ? 'w8' : 'w7', 'Order per hari', st.range + ' hari terakhir'); w2.appendChild(bars(d.perDay, labels, '#ff7a1f'));
      grid.append(w1, w2);
      if (o) {
        var w3 = widget('w7', 'Pertumbuhan order', 'total kumulatif'); w3.appendChild(area(d.cum, labels, '#4d8bff'));
        var w4 = widget('w5', 'Alur pekerjaan', 'dari masuk sampai selesai'), stk = el('div', 'ins-stack');
        STATUS.forEach(function (s) { if (!d.by[s]) return; var sg = el('i'); sg.style.flex = String(d.by[s]); sg.style.background = COL[s]; sg.title = s + ': ' + d.by[s]; sg.appendChild(el('span', '', String(d.by[s]))); stk.appendChild(sg); });
        var fl = el('div', 'ins-flow');
        STATUS.forEach(function (s, i) { var c = el('div', 'fs'), a = el('i'); a.style.background = COL[s]; c.append(a, el('b', '', nf(d.by[s])), el('span', '', s)); fl.appendChild(c); if (i < STATUS.length - 1) fl.appendChild(el('u', '', '›')); });
        w4.append(stk, fl, el('p', 'ins-note', d.avgDays ? 'Rata-rata waktu selesai: ' + d.avgDays.toFixed(1) + ' hari' : 'Belum ada order selesai untuk dihitung waktunya.'));
        var w5 = widget('w5', 'Project terlaris', 'berdasarkan jumlah order'); w5.appendChild(hbars(d.proj, '#ff9a4d'));
        var w6 = widget('w4', 'Jenis layanan', 'yang paling dicari'); w6.appendChild(hbars(d.svc, '#8a2be2'));
        var w7 = widget('w3', 'Jam tersibuk', '00 - 23'); w7.append(heat(d.hours), el('p', 'ins-note', 'Makin terang, makin banyak order masuk.'));
        var w8 = widget('w6', 'Budget pelanggan', 'perkiraan dari form'); w8.appendChild(hbars(d.bud, '#2bd4c4'));
        var w9 = widget('w6', 'Perlu perhatian', d.stale.length ? d.stale.length + ' order menunggu > 24 jam' : 'semua aman');
        var ul = el('ul', 'ins-att');
        if (!d.stale.length) ul.appendChild(el('li', 'ok', 'Tidak ada order yang menunggu lebih dari 24 jam.'));
        d.stale.slice(0, 5).forEach(function (x) { var li = el('li'); li.append(el('b', '', (x.project || 'Custom') + ' · ' + x.id), el('span', '', (x.nama || x.user) + ' · ' + x.discord + ' · masuk ' + ago(x.at))); ul.appendChild(li); });
        w9.appendChild(ul);
        grid.append(w3, w4, w5, w6, w7, w8, w9);
      }
      var wr = widget('w12', 'Aktivitas terbaru', 'order yang baru berubah'), tl = el('ol', 'ins-tl');
      d.recent.forEach(function (x) {
        var li = el('li'), dot = el('i'); dot.style.background = COL[x.status] || '#999';
        var tx = el('div'); tx.append(el('b', '', (x.project || 'Custom') + ' · ' + x.id), el('span', '', (st.owner ? (x.nama || x.user) + ' · ' : '') + x.status + ' ' + x.progress + '%' + (x.note ? ' · ' + x.note : '')));
        li.append(dot, tx, el('small', '', ago(x.updated || x.at))); li.title = full(x.updated || x.at); tl.appendChild(li);
      });
      wr.appendChild(tl); grid.appendChild(wr);
      body.appendChild(grid);
    }

    /* daftar order untuk dikelola; tidak dibangun ulang saat owner sedang mengetik catatan */
    function paintList() {
      var it = st.items.filter(function (o) {
        var q = st.q.trim().toLowerCase();
        return (st.filter === 'all' || o.status === st.filter) && (!q || (o.id + ' ' + (o.project || '') + ' ' + (o.nama || '') + ' ' + (o.user || '') + ' ' + (o.discord || '')).toLowerCase().indexOf(q) >= 0);
      });
      var sig = st.filter + '|' + st.q + '|' + it.map(function (o) { return o.id + o.status + o.progress + (o.updated || ''); }).join(',');
      if (sig === st.listSig) return;
      if (listBox.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'search') return;
      st.listSig = sig;
      var keep = document.activeElement && document.activeElement.type === 'search' && listBox.contains(document.activeElement);
      listBox.replaceChildren();
      var h = el('div', 'ins-wh'); h.append(el('h4', '', st.owner ? 'Kelola order' : 'Daftar order'), el('small', '', it.length + ' order'));
      listBox.appendChild(h);
      var tb = el('div', 'ins-tb'), chips = el('div', 'seg'), q = el('input');
      q.type = 'search'; q.placeholder = 'Cari ID, project, nama, atau Discord'; q.value = st.q; q.setAttribute('aria-label', 'Cari order');
      q.oninput = function () { st.q = q.value; paintList(); };
      [['all', 'Semua']].concat(STATUS.map(function (s) { return [s, s]; })).forEach(function (c) { var b = el('button', '', c[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(st.filter === c[0])); b.onclick = function () { st.filter = c[0]; paintList(); }; chips.appendChild(b); });
      tb.append(q, chips); listBox.appendChild(tb);
      if (!it.length) listBox.appendChild(el('p', 'sub', 'Tidak ada order yang cocok.'));
      it.slice(0, 60).forEach(function (o) { listBox.appendChild(A.card(o, st.owner)); });
      if (it.length > 60) listBox.appendChild(el('p', 'sub', 'Menampilkan 60 order terbaru. Persempit dengan pencarian.'));
      if (keep) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) {} }
    }
    load();
  }

  /* ============================================================
     PENGUNJUNG (owner)
     ============================================================ */
  function visitors(main, A) {
    var host = el('div', 'ins'), st = { d: null, f: 'all', q: '', err: '', at: 0, prev: {}, sig: '' };
    var head = el('div', 'ins-head'), top = el('div', 'ins-top'), act = el('div', 'ins-act');
    var pill = el('span', 'mon-pill', 'Live'), reload = el('button', 'btn ghost', 'Muat ulang'), csv = el('button', 'btn ghost', 'Unduh CSV');
    reload.type = csv.type = 'button';
    top.append(el('h2', '', 'Pengunjung'), el('p', 'sub', 'Siapa yang membuka web kamu dan kapan. Diperbarui otomatis tiap 15 detik.'));
    act.append(pill, reload, csv); head.append(top, act);
    var note = el('div', 'mon-note ins-priv');
    note.textContent = 'Nama berasal dari yang diketik pengunjung, akun login, atau akun Google. Email dan foto hanya muncul jika pengunjung sendiri memilih masuk dengan Google. Browser tidak membuka email atau foto profil Chrome/Safari secara otomatis, dan alamat IP tidak disimpan.';
    var stamp = el('small', 'ins-stamp', ''), body = el('div', 'ins-body'), listBox = el('section', 'ins-w w12 ins-list');
    host.append(head, note, stamp, body, listBox); main.append(host);

    function load(manual) {
      if (manual) reload.disabled = true;
      A.api('/api/visit').then(function (j) {
        reload.disabled = false;
        if (!j.ok) { st.err = j._s === 404 ? 'Endpoint /api/visit belum ada. Upload api/visit.js lalu deploy ulang.' : j._s === 403 ? 'Hanya owner yang bisa membuka halaman ini.' : 'Gagal memuat pengunjung (kode ' + j._s + ').'; pill.className = 'mon-pill bad'; pill.textContent = 'Terputus'; stamp.textContent = st.err; return; }
        st.err = ''; pill.className = 'mon-pill'; pill.textContent = 'Live'; st.d = j; st.at = Date.now();
        var sig = j.items.map(function (x) { return x.id + x.last + (x.email || '') + x.name; }).join(',') + JSON.stringify(j.stats);
        if (sig !== st.sig) { st.sig = sig; paint(); }
      }).catch(function () { reload.disabled = false; pill.className = 'mon-pill bad'; pill.textContent = 'Terputus'; stamp.textContent = 'Koneksi gagal. Mencoba lagi otomatis.'; });
    }
    reload.onclick = function () { load(true); };
    var iv = setInterval(function () { if (!host.isConnected) { clearInterval(iv); clearInterval(tk); return; } if (!document.hidden) load(); }, 15000);
    var tk = setInterval(function () { if (st.at && !st.err) stamp.textContent = 'Diperbarui ' + ago(st.at); }, 1000);

    function kind(x) { return x.email ? 'google' : x.user ? 'login' : 'tamu'; }
    function avatar(x) {
      var a = el('span', 'vav'), ok = x.pic && /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(x.pic);
      if (ok) { var i = el('img'); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.loading = 'lazy'; i.onerror = function () { i.remove(); a.textContent = (x.name || '?').charAt(0).toUpperCase(); }; i.src = x.pic; a.appendChild(i); }
      else a.textContent = (x.name || '?').charAt(0).toUpperCase();
      return a;
    }

    csv.onclick = function () {
      if (!st.d) return;
      var rows = [['Nama', 'Email', 'Jenis', 'Perangkat', 'Kunjungan', 'Pertama', 'Terakhir']].concat(st.d.items.map(function (x) { return [x.name, x.email || '', kind(x), x.dev || '', x.count || 1, new Date(x.first).toISOString(), new Date(x.last).toISOString()]; }));
      var txt = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
      var a = el('a'); a.href = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/csv' })); a.download = 'pengunjung-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    };

    function paint() {
      var d = st.d, s = d.stats, P = st.prev; body.replaceChildren();
      var k = el('div', 'ins-kpis');
      k.append(
        kpi('Aktif sekarang', s.live, '5 menit terakhir', '#3ddc84', 'live', P.live),
        kpi('Hari ini', s.today, s.todayUnique + ' pengunjung unik', '#ff7a1f', 'today', P.today),
        kpi('7 hari', s.week, s.weekUnique + ' unik (jumlah per hari)', '#4d8bff', 'week', P.week),
        kpi('Pengunjung unik', s.unique, 'sejak pencatatan dimulai', '#a45cf0', 'users', P.unique),
        kpi('Total kunjungan', s.visits, 'tiap 30 menit dihitung 1', '#ff3d6e', 'eye', P.visits),
        kpi('Masuk dengan Google', s.google, d.google ? 'email dan foto tersimpan' : 'belum diaktifkan', '#2bd4c4', 'google', P.google));
      P.live = s.live; P.today = s.today; P.week = s.week; P.unique = s.unique; P.visits = s.visits; P.google = s.google;
      body.appendChild(k);

      var grid = el('div', 'ins-grid'), labels = d.chart.map(function (c) { return dlab(new Date(c.d + 'T00:00:00').getTime()); });
      var w1 = widget('w8', 'Kunjungan per hari', '14 hari terakhir (batang terang = kunjungan, gelap = unik)');
      var bx = bars(d.chart.map(function (c) { return c.visits; }), labels, 'rgba(255,122,31,.45)', 'kunjungan');
      [].forEach.call(bx.children, function (c, i) { var u = el('b', 'uq'); u.style.setProperty('--h', Math.min(100, d.chart[i].unique / Math.max(1, Math.max.apply(null, d.chart.map(function (x) { return x.visits; }))) * 100) + '%'); c.insertBefore(u, c.querySelector('span')); });
      w1.appendChild(bx);
      var w2 = widget('w4', 'Jenis pengunjung', '150 terbaru'), cnt = { google: 0, login: 0, tamu: 0 };
      d.items.forEach(function (x) { cnt[kind(x)]++; });
      w2.appendChild(donut([{ l: 'Google', v: cnt.google, c: '#4d8bff' }, { l: 'Akun login', v: cnt.login, c: '#ff7a1f' }, { l: 'Tamu', v: cnt.tamu, c: '#8a8f9c' }], 'orang'));
      grid.append(w1, w2); body.appendChild(grid);
      paintList();
    }

    function paintList() {
      var d = st.d; if (!d) return;
      var q = st.q.trim().toLowerCase(), it = d.items.filter(function (x) { return (st.f === 'all' || kind(x) === st.f) && (!q || (x.name + ' ' + (x.email || '') + ' ' + (x.dev || '')).toLowerCase().indexOf(q) >= 0); });
      var keep = document.activeElement && document.activeElement.type === 'search' && listBox.contains(document.activeElement);
      listBox.replaceChildren();
      var h = el('div', 'ins-wh'); h.append(el('h4', '', 'Daftar pengunjung'), el('small', '', it.length + ' dari ' + d.items.length + ' terbaru')); listBox.appendChild(h);
      var tb = el('div', 'ins-tb'), chips = el('div', 'seg'), qi = el('input');
      qi.type = 'search'; qi.placeholder = 'Cari nama, email, atau perangkat'; qi.value = st.q; qi.setAttribute('aria-label', 'Cari pengunjung');
      qi.oninput = function () { st.q = qi.value; paintList(); };
      [['all', 'Semua'], ['google', 'Google'], ['login', 'Akun login'], ['tamu', 'Tamu']].forEach(function (c) { var b = el('button', '', c[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(st.f === c[0])); b.onclick = function () { st.f = c[0]; paintList(); }; chips.appendChild(b); });
      tb.append(qi, chips); listBox.appendChild(tb);
      if (!it.length) { listBox.appendChild(el('p', 'sub', d.items.length ? 'Tidak ada pengunjung yang cocok.' : 'Belum ada pengunjung tercatat. Data mulai terisi setelah file api/visit.js aktif dan ada yang membuka web.')); return; }
      var ul = el('ul', 'vlist');
      it.slice(0, 100).forEach(function (x) {
        var li = el('li'), tx = el('div', 'vtx'), nm = el('b', '', x.name || 'Tamu'), live = Date.now() - x.last < 5 * 60 * 1000;
        var badge = el('em', 'vb ' + kind(x), kind(x) === 'google' ? 'Google' : kind(x) === 'login' ? 'Akun' : 'Tamu');
        var l1 = el('div', 'vn'); l1.append(nm, badge); if (live) l1.appendChild(el('i', 'von', ''));
        tx.append(l1);
        if (x.email) tx.appendChild(el('small', 'vm', x.email));
        tx.appendChild(el('small', '', [x.dev, 'kunjungan ke-' + (x.count || 1), x.page && x.page !== 'home' ? 'halaman ' + x.page : ''].filter(Boolean).join(' · ')));
        var tm = el('div', 'vt'); tm.append(el('b', '', ago(x.last)), el('small', '', full(x.last))); li.title = 'Pertama datang: ' + full(x.first);
        li.append(avatar(x), tx, tm); ul.appendChild(li);
      });
      listBox.appendChild(ul);
      if (keep) { qi.focus(); try { qi.setSelectionRange(qi.value.length, qi.value.length); } catch (e) {} }
    }
    load();
  }

  window.bxInsights = { orders: orders, visitors: visitors };
})();
