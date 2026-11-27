/* order2.js: validasi ketat + UX form order */
(function () {
  'use strict';
  var C = window.CONFIG || {};
  var form = document.getElementById('form');
  if (!form) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var statusEl = document.getElementById('status');
  var btn = $('.send', form), prog = $('#prog');
  var KEY = 'bx_order_draft', LAST = 'bx_order_last', COOLDOWN = 45000;
  var NAMES = ['nama', 'discord', 'svc', 'budget', 'deadline', 'desc', 'ok'];
  var touched = {};

  function el(n) { return form.elements[n]; }
  function val(n) {
    if (n === 'svc') return form.querySelectorAll('input[name=svc]:checked').length;
    if (n === 'ok') return el('ok').checked;
    return (el(n).value || '').trim();
  }

  var rules = {
    nama: function (v) {
      if (!v) return 'Nama wajib diisi.';
      if (v.length < 2) return 'Nama minimal 2 karakter.';
      if (!/^[\p{L}\p{N} .'_-]+$/u.test(v)) return 'Nama hanya boleh huruf, angka, dan spasi.';
      return '';
    },
    discord: function (v) {
      if (!v) return 'Username Discord wajib diisi.';
      if (v.charAt(0) !== '@') return 'Username harus diawali @, contoh @avxsed.';
      var u = v.slice(1);
      if (u.length < 2 || u.length > 32) return 'Username 2 sampai 32 karakter setelah @.';
      if (!/^[A-Za-z0-9_.]+$/.test(u)) return 'Hanya huruf, angka, titik, dan underscore.'; // huruf besar boleh
      if (u.indexOf('..') > -1) return 'Titik tidak boleh berurutan.';
      return '';
    },
    svc: function (n) { return n ? '' : 'Pilih minimal satu layanan.'; },
    budget: function (v) { return v ? '' : 'Pilih perkiraan budget.'; },
    deadline: function (v) { return v.length < 2 ? 'Deadline wajib diisi, boleh "Fleksibel".' : ''; },
    desc: function (v) {
      if (!v) return 'Deskripsi project wajib diisi.';
      if (v.length < 30) return 'Jelaskan lebih detail, minimal 30 karakter (' + v.length + '/30).';
      return '';
    },
    ok: function (c) { return c ? '' : 'Centang untuk melanjutkan.'; }
  };

  function test(n) { return rules[n](val(n)); }

  function paint(n, show) {
    var f = $('[data-f="' + n + '"]', form), msg = test(n);
    f.classList.toggle('bad', !!(show && msg));
    f.classList.toggle('good', !msg && !!touched[n]);
    $('.err', f).textContent = show ? msg : '';
    var inp = f.querySelector('input:not([type=checkbox]),select,textarea');
    if (inp) inp.setAttribute('aria-invalid', show && msg ? 'true' : 'false');
    return msg;
  }

  function progress() {
    var ok = NAMES.filter(function (n) { return !test(n); }).length;
    prog.style.width = (ok / NAMES.length * 100) + '%';
  }
  function count() { $('#cnt').textContent = el('desc').value.length + '/1500'; }

  /* username Discord: otomatis diawali @, tanpa spasi */
   function fixDiscord(i) {
    var v = i.value.replace(/\s+/g, ''); // huruf besar tidak diubah
    if (v && v.charAt(0) !== '@') v = '@' + v;
    v = v.replace(/^@+/, '@');
    if (v !== i.value) i.value = v;
  }

  function saveDraft() {
    try {
      var d = {};
      ['nama', 'discord', 'budget', 'deadline', 'desc'].forEach(function (n) { d[n] = el(n).value; });
      d.svc = [].map.call(form.querySelectorAll('input[name=svc]:checked'), function (x) { return x.value; });
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) {}
  }
  function loadDraft() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!d) return;
      ['nama', 'discord', 'budget', 'deadline', 'desc'].forEach(function (n) { if (d[n]) el(n).value = d[n]; });
      [].forEach.call(form.querySelectorAll('input[name=svc]'), function (x) { x.checked = (d.svc || []).indexOf(x.value) > -1; });
    } catch (e) {}
  }

  form.addEventListener('input', function (e) {
    var t = e.target, f = t.closest('[data-f]');
    if (t.name === 'discord') fixDiscord(t);
    if (t.name === 'desc') count();
    if (f && touched[f.dataset.f]) paint(f.dataset.f, true);
    progress(); saveDraft();
  });
  form.addEventListener('change', function (e) {
    var f = e.target.closest('[data-f]');
    if (!f) return;
    touched[f.dataset.f] = true; paint(f.dataset.f, true); progress(); saveDraft();
  });
  form.addEventListener('focusout', function (e) {
    var f = e.target.closest('[data-f]');
    if (!f || /^(svc|ok)$/.test(f.dataset.f)) return;
    touched[f.dataset.f] = true; paint(f.dataset.f, true);
  });
  [].forEach.call(form.querySelectorAll('.quick button'), function (b) {
    b.addEventListener('click', function () {
      el('deadline').value = b.dataset.q;
      touched.deadline = true; paint('deadline', true); progress(); saveDraft();
    });
  });

  function setStatus(t, err) {
    statusEl.className = 'status on' + (err ? ' err' : '');
    statusEl.textContent = t;
  }
  function busy(b) {
    btn.classList.toggle('loading', b); btn.disabled = b;
    btn.querySelector('span').textContent = b ? 'Mengirim...' : 'Kirim ke Discord';
  }
  function sent(text) {
    form.classList.add('sent');
    $('#sentText').textContent = text;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function done(text) {
    busy(false);
    try { localStorage.setItem(LAST, Date.now()); localStorage.removeItem(KEY); } catch (e) {}
    sent(text);
  }

  $('#again').addEventListener('click', function () {
    form.reset(); touched = {};
    [].forEach.call(form.querySelectorAll('.field'), function (f) { f.classList.remove('bad', 'good'); });
    form.classList.remove('sent'); statusEl.className = 'status';
    count(); progress();
  });

  function submit() {
    if (el('website').value) { sent('Terima kasih.'); return; }   /* honeypot: bot */

    var first = null;
    NAMES.forEach(function (n) { touched[n] = true; if (paint(n, true) && !first) first = n; });
    if (first) {
      setStatus('Masih ada isian yang belum benar. Cek kolom yang ditandai merah.', true);
      var f = $('[data-f="' + first + '"]', form), t = f.querySelector('input,select,textarea');
      f.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (t) t.focus({ preventScroll: true });
      return;
    }

    var last = 0;
    try { last = +localStorage.getItem(LAST) || 0; } catch (e) {}
    var wait = COOLDOWN - (Date.now() - last);
    if (wait > 0) { setStatus('Tunggu ' + Math.ceil(wait / 1000) + ' detik sebelum mengirim lagi.', true); return; }

    var svc = [].map.call(form.querySelectorAll('input[name=svc]:checked'), function (x) { return x.value; }).join(', ');
    var data = { nama: val('nama'), discord: val('discord'), svc: svc, budget: val('budget'), deadline: val('deadline'), desc: val('desc') };
    statusEl.className = 'status';
    busy(true);

    if (C.orderApi) {
      fetch(C.orderApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error('bad'); return j; }); })
        .then(function (j) { done('Nomor order kamu ' + j.id + '. Aku akan balas lewat Discord (' + data.discord + ').'); })
        .catch(function () { busy(false); setStatus('Gagal mengirim. Coba lagi, atau chat langsung lewat Discord.', true); });
      return;
    }

    /* cadangan: salin pesan lalu buka Discord */
    var msg = ['**ORDER BARU: BLOXAVEZ DEV**', 'Nama: ' + data.nama, 'Discord: ' + data.discord, 'Layanan: ' + svc,
      'Budget: ' + data.budget, 'Deadline: ' + data.deadline, 'Deskripsi:', data.desc].join('\n');
    var open = function (t) { window.open(C.discordInvite, '_blank', 'noopener'); done(t); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(
        function () { open('Pesan sudah disalin. Discord terbuka di tab baru, tinggal tempel dan kirim.'); },
        function () { open('Discord terbuka di tab baru. Salin pesanmu sendiri lalu kirim di sana.'); });
    } else open('Discord terbuka di tab baru. Salin pesanmu sendiri lalu kirim di sana.');
  }

  /* ambil alih submit dari main.js (fase capture, jalan lebih dulu) */
  document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    e.preventDefault(); e.stopImmediatePropagation();
    submit();
  }, true);

  loadDraft(); count(); progress();
})();
