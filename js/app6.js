/* app6.js: halaman Leaderboard (Saweria + Top Buyer) dan tautan footer */
(function () {
  'use strict';
  var C = window.CONFIG || {};
  var SAWER = C.saweria || 'https://saweria.co/BloxavezDev';
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function rp(n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID'); }

  /* ---------- footer ---------- */
  var yr = document.getElementById('sfYear'); if (yr) yr.textContent = new Date().getFullYear();
  var dl = document.getElementById('sfDiscord'); if (dl && C.discordInvite) dl.href = C.discordInvite;
  var sw = document.getElementById('sfSaweria'); if (sw) sw.href = SAWER;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-act]'); if (!a) return;
    var A = window.bxAuth, act = a.dataset.act;
    if (act === 'dash') A.requireLogin(function () { window.bxDash && window.bxDash(); });
    else if (act === 'progress') A.requireLogin(A.showProgress);
    else if (act === 'audio') window.openAudio && window.openAudio();
    else if (act === 'qris') { var q = document.querySelector('nav button.qris'); if (q) q.click(); }
  });
  /* teks breadcrumb footer mengikuti halaman */
  var crumb = document.getElementById('sfPage'), NAMES = { home: 'Beranda', order: 'Order', leaderboard: 'Leaderboard', portofolio: 'Portofolio' };
  addEventListener('bx:view', function (e) { if (crumb) crumb.textContent = NAMES[e.detail] || 'Beranda'; });

  /* ---------- leaderboard ---------- */
  var root = document.getElementById('lb'); if (!root) return;
  var tab = 'saweria', data = { saweria: null, buyers: null }, at = { saweria: 0, buyers: 0 }, expanded = false, loading = false;

  var head = el('div', 'lb-head'), tabs = el('div', 'seg lb-seg'), body = el('div', 'lb-body');
  head.append(el('div', 'eyebrow', 'Peringkat'), el('h3', '', 'Leaderboard'),
    el('p', 'lead', 'Pendukung dan pembeli terbaik BLOXAVEZ DEV. Terima kasih sudah ikut membuat project ini terus berjalan.'));
  [['saweria', 'Saweria'], ['buyers', 'Top Buyer']].forEach(function (t) {
    var b = el('button', '', t[1]); b.type = 'button'; b.dataset.t = t[0]; b.setAttribute('aria-pressed', t[0] === tab); tabs.appendChild(b);
  });
  root.append(head, tabs, body);

  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.dataset.t === tab) return;
    tab = b.dataset.t; expanded = false;
    [].forEach.call(tabs.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    load(); render();
  });

  function topSaweria(items) {
    var map = {}, out = [];
    items.forEach(function (it) {
      var k = String(it.name || 'Anonim').toLowerCase();
      if (!map[k]) { map[k] = { name: it.name || 'Anonim', amount: 0, count: 0, sub: '' }; out.push(map[k]); }
      map[k].amount += Number(it.amount) || 0; map[k].count++;
      if (!map[k].sub && it.message) map[k].sub = it.message;
    });
    return out.sort(function (a, b) { return b.amount - a.amount; });
  }

  function rows() {
    if (tab === 'saweria') return data.saweria ? topSaweria(data.saweria).map(function (r) { return { name: r.name, sub: r.sub || (r.count + ' dukungan'), val: rp(r.amount) }; }) : null;
    return data.buyers ? data.buyers.map(function (r) {
      var parts = []; if (r.count) parts.push(r.count + ' pembelian'); if (r.note) parts.push(r.note);
      return { name: r.name, sub: parts.join(' · '), val: r.amount ? rp(r.amount) : (r.count ? r.count + 'x' : '') };
    }) : null;
  }

  function podium(list) {
    var p = el('ol', 'pod');
    list.slice(0, 3).forEach(function (r, i) {
      var li = el('li', 'r' + (i + 1)), av = el('span', 'pav', (r.name.charAt(0) || '?').toUpperCase()), tx = el('div', 'tx');
      tx.append(el('b', '', r.name), el('small', '', r.sub));
      li.append(el('span', 'medal', String(i + 1)), av, tx, el('span', 'val', r.val));
      p.appendChild(li);
    });
    return p;
  }

  function render() {
    body.replaceChildren();
    var list = rows();
    if (list === null) { body.appendChild(el('p', 'lb-empty', loading ? 'Memuat…' : 'Leaderboard belum bisa dimuat. Coba lagi nanti.')); return; }
    if (!list.length) {
      body.appendChild(el('p', 'lb-empty', tab === 'saweria' ? 'Belum ada dukungan. Jadilah yang pertama!' : 'Belum ada data pembeli.'));
    } else {
      body.appendChild(podium(list));
      var rest = list.slice(3), cap = expanded ? 50 : 10;
      if (rest.length) {
        var ol = el('ol', 'lb-list'); ol.start = 4;
        rest.slice(0, cap - 3).forEach(function (r, i) {
          var li = el('li'), tx = el('div', 'tx');
          tx.append(el('b', '', r.name), el('small', '', r.sub));
          li.append(el('span', 'rk', String(i + 4)), el('span', 'pav', (r.name.charAt(0) || '?').toUpperCase()), tx, el('span', 'val', r.val));
          ol.appendChild(li);
        });
        body.appendChild(ol);
        if (rest.length > cap - 3 || expanded) {
          var more = el('button', 'btn ghost lb-more', expanded ? 'Ringkas' : 'Lihat lebih banyak'); more.type = 'button';
          more.onclick = function () { expanded = !expanded; render(); }; body.appendChild(more);
        }
      }
    }
    var foot = el('div', 'lb-foot');
    if (tab === 'saweria') {
      foot.appendChild(el('small', '', 'Dihitung dari total dukungan per nama pada 300 dukungan terakhir.'));
      var a = el('a', 'btn sawer', 'Dukung lewat Saweria'); a.href = SAWER; a.target = '_blank'; a.rel = 'noopener'; foot.appendChild(a);
    } else {
      foot.appendChild(el('small', '', 'Urutan berdasarkan total belanja, lalu jumlah pembelian.'));
      var b = el('button', 'btn', 'Lihat project'); b.type = 'button'; b.onclick = function () { window.bxAuth && window.bxAuth.scrollTo('works'); }; foot.appendChild(b);
    }
    body.appendChild(foot);
  }

  function load(force) {
    var key = tab === 'saweria' ? 'saweria' : 'buyers';
    if (!force && data[key] && Date.now() - at[key] < 60000) return;
    loading = true;
    fetch(key === 'saweria' ? '/api/supporters' : '/api/buyers', { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { data[key] = (j && j.items) || []; at[key] = Date.now(); })
      .catch(function () { if (!data[key]) data[key] = null; })
      .then(function () { loading = false; if (tab === (key === 'saweria' ? 'saweria' : 'buyers')) render(); });
  }

  /* muat hanya saat halaman dibuka, supaya beranda tetap ringan */
  function active() { return document.getElementById('leaderboard').classList.contains('on'); }
  addEventListener('bx:view', function (e) { if (e.detail === 'leaderboard') { render(); load(true); } });
  if (active()) { render(); load(true); }
  /* data pembeli diperbarui dari dashboard admin */
  addEventListener('bx:buyers', function () { at.buyers = 0; data.buyers = null; });
})();
