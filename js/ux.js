/* ux.js: komponen UX bersama.
   - bxUI.toast / confirm / stage (animasi muter + centang) / flash
   - state web tidak hilang saat browser memuat ulang tab (posisi scroll, halaman)
   - pencatatan kunjungan + Masuk dengan Google (opsional) untuk dashboard owner
   Dimuat setelah semua script lain. */
(function () {
  'use strict';
  var C = window.CONFIG || {};
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }

  var UI = window.bxUI = {};

  /* ============================================================
     TOAST
     ============================================================ */
  var toasts = el('div', 'bx-toasts'); toasts.setAttribute('role', 'status'); toasts.setAttribute('aria-live', 'polite');
  document.body.appendChild(toasts);
  var TI = {
    ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    warn: '<svg viewBox="0 0 24 24"><path d="M12 4l9 16H3zM12 10v4M12 17h.01"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
  };
  UI.toast = function (text, kind) {
    kind = kind || 'info';
    var t = el('div', 'bx-toast ' + kind), i = el('i'), s = el('span', '', text);
    i.innerHTML = TI[kind] || TI.info; t.append(i, s); toasts.appendChild(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    requestAnimationFrame(function () { t.classList.add('on'); });
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); }, 3600);
  };

  /* ============================================================
     KONFIRMASI
     ============================================================ */
  UI.confirm = function (o) {
    o = o || {};
    return new Promise(function (done) {
      var ov = el('div', 'bx-cf'), box = el('div', 'bx-cf-box'), ic = el('div', 'bx-cf-ic' + (o.danger ? ' danger' : ''));
      ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', o.title || 'Konfirmasi');
      ic.innerHTML = o.danger
        ? '<svg viewBox="0 0 24 24"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>'
        : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
      var ok = el('button', 'btn bx-cf-ok' + (o.danger ? ' danger' : ''), o.ok || 'Ya'), no = el('button', 'btn ghost', o.cancel || 'Batal'), row = el('div', 'bx-cf-row');
      ok.type = no.type = 'button'; row.append(no, ok);
      box.append(ic, el('h4', '', o.title || 'Yakin?'), el('p', '', o.text || ''), row); ov.appendChild(box);
      var prev = document.activeElement, closed = false;
      function end(v) {
        if (closed) return; closed = true;
        ov.classList.remove('on'); document.removeEventListener('keydown', key, true);
        setTimeout(function () { ov.remove(); }, 300);
        if (prev && prev.focus) { try { prev.focus({ preventScroll: true }); } catch (e) {} }
        done(v);
      }
      function key(e) {
        if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); end(false); }
        else if (e.key === 'Tab') { /* fokus tidak keluar dari dialog */
          var f = [no, ok], i = f.indexOf(document.activeElement);
          e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + 2) % 2].focus();
        }
      }
      ok.onclick = function () { end(true); }; no.onclick = function () { end(false); };
      ov.addEventListener('click', function (e) { if (e.target === ov) end(false); });
      document.addEventListener('keydown', key, true);
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('on'); no.focus({ preventScroll: true }); }); /* fokus awal di "Batal": lebih aman */
    });
  };

  /* ============================================================
     STAGE: animasi proses (muter) -> centang / silang
     ============================================================ */
  var ORB = '<div class="bx-orb"><svg viewBox="0 0 96 96" aria-hidden="true">' +
    '<circle class="trk" cx="48" cy="48" r="40"/><circle class="arc" cx="48" cy="48" r="40"/>' +
    '<path class="tick" d="M30 49l13 13 24-28"/><path class="x1" d="M34 34l28 28"/><path class="x2" d="M62 34L34 62"/></svg><i class="pulse"></i></div>';

  function confetti(box) {
    if (reduce) return;
    var cols = ['#ff7a1f', '#ffb06d', '#3ddc84', '#4d8bff', '#ff3d6e', '#ffd23f'], wrap = el('div', 'bx-conf');
    for (var i = 0; i < 22; i++) {
      var p = el('i'), a = (i / 22) * Math.PI * 2 + Math.random() * .4, r = 70 + Math.random() * 80;
      p.style.setProperty('--dx', Math.cos(a) * r + 'px');
      p.style.setProperty('--dy', Math.sin(a) * r - 20 + 'px');
      p.style.setProperty('--rot', Math.round(Math.random() * 540 - 270) + 'deg');
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * .12) + 's';
      wrap.appendChild(p);
    }
    box.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 1600);
  }

  UI.stage = function (host) {
    var s = el('div', 'bx-stage is-load'), msg = el('p', 'bx-smsg'), sub = el('p', 'bx-ssub');
    s.innerHTML = ORB; s.append(msg, sub); s.setAttribute('role', 'status'); s.setAttribute('aria-live', 'polite');
    host.appendChild(s);
    requestAnimationFrame(function () { s.classList.add('on'); });
    var api = {
      el: s,
      loading: function (t) { s.className = 'bx-stage on is-load'; msg.textContent = t || ''; sub.textContent = ''; return api; },
      success: function (t, subText, cb) {
        s.className = 'bx-stage on is-ok'; msg.textContent = t || ''; sub.textContent = subText || '';
        confetti(s);
        setTimeout(function () { if (cb) cb(); setTimeout(function () { s.classList.remove('on'); setTimeout(function () { s.remove(); }, 350); }, 120); }, reduce ? 500 : 1350);
        return api;
      },
      fail: function (t, cb) {
        s.className = 'bx-stage on is-bad'; msg.textContent = t || ''; sub.textContent = '';
        setTimeout(function () { s.classList.remove('on'); setTimeout(function () { s.remove(); if (cb) cb(); }, 300); }, reduce ? 1200 : 1500);
        return api;
      },
      close: function () { s.remove(); }
    };
    return api;
  };

  /* kartu kecil di tengah layar: muter lalu centang (dipakai saat keluar) */
  UI.flash = function (o) {
    o = o || {};
    return new Promise(function (done) {
      var ov = el('div', 'bx-flash'), card = el('div', 'bx-flash-card');
      ov.appendChild(card); document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('on'); });
      var st = UI.stage(card); st.loading('Sebentar…');
      setTimeout(function () {
        st.success(o.text || 'Berhasil', o.sub || '', function () {
          ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 350); done();
        });
      }, o.wait || 600);
    });
  };

  /* ============================================================
     STATE TIDAK HILANG SAAT BROWSER MEMUAT ULANG TAB
     (HP sering membuang tab di latar belakang lalu memuat ulang saat dibuka kembali)
     ============================================================ */
  (function persist() {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    var K = 'bx_state', timer = 0;
    var ret = ss('bx_alive') === '1'; ss('bx_alive', '1');

    /* muat ulang dalam sesi yang sama: lewati layar loading */
    if (ret) {
      var cur = document.getElementById('curtain');
      if (cur) { cur.style.transition = 'none'; cur.classList.add('out'); }
      document.body.classList.add('go');
    }

    function save() {
      var inApp = document.body.classList.contains('in-app');
      var old = null; try { old = JSON.parse(ss(K) || 'null'); } catch (e) {}
      ss(K, JSON.stringify({ h: inApp ? (old && old.h) || '' : location.hash || '', y: inApp ? (old && old.y) || 0 : Math.round(window.scrollY || 0), t: Date.now() }));
    }
    addEventListener('scroll', function () { if (timer) return; timer = setTimeout(function () { timer = 0; save(); }, 350); }, { passive: true });
    addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });

    var s = null; try { s = JSON.parse(ss(K) || 'null'); } catch (e) {}
    if (!s || !ret || !(s.y > 120) || Date.now() - s.t > 6 * 3600e3) return;
    if ((s.h || '') !== (location.hash || '') || location.hash === '#dashboard') return;
    var stop = false, tries = 0;
    ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (n) { addEventListener(n, function () { stop = true; }, { passive: true, once: true }); });
    function jump() {
      if (stop || document.querySelector('.rm-gate')) return;
      if (Math.abs(window.scrollY - s.y) > 40) window.scrollTo({ top: s.y, behavior: 'instant' });
      if (++tries < 6 && Math.abs(window.scrollY - s.y) > 40) setTimeout(jump, 350);
    }
    setTimeout(jump, 250);
  })();

  /* ============================================================
     PENCATATAN KUNJUNGAN + GOOGLE (opsional)
     ============================================================ */
  var V = window.bxVisit = {};
  var vid = ls('bx_vid');
  if (!vid) {
    vid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
    ls('bx_vid', vid);
  }
  var lastPing = 0;
  function A() { return window.bxAuth || null; }
  function who() { var a = A(), m = a && a.me && a.me(); return ls('bx_gname') || ls('bx_nama') || (m && m.username) || ''; }
  function isOwner() { var a = A(), m = a && a.me && a.me(); return !!(m && m.owner); }
  function page() { var v = document.querySelector('.view.on'); return document.body.classList.contains('in-app') ? 'dashboard' : (v && v.id) || 'home'; }

  V.ping = function (extra) {
    if (isOwner()) return Promise.resolve({ ok: true, skipped: true }); /* kunjungan owner sendiri tidak dihitung */
    var h = { 'Content-Type': 'application/json' }, t = ls('bx_token');
    if (t) h.Authorization = 'Bearer ' + t;
    var b = { vid: vid, name: who(), page: page(), lang: document.documentElement.lang === 'en' ? 'en' : 'id' };
    if (extra && extra.idToken) b.idToken = extra.idToken;
    lastPing = Date.now();
    return fetch('/api/visit', { method: 'POST', headers: h, body: JSON.stringify(b), keepalive: true })
      .then(function (r) { return r.json().catch(function () { return {}; }); }).catch(function () { return { ok: false }; });
  };
  V.forget = function () {
    return fetch('/api/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ vid: vid, action: 'forget' }) })
      .then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (j) {
        ['bx_gname', 'bx_gpic', 'bx_nama'].forEach(function (k) { ls(k, null); });
        dispatchEvent(new Event('bx:google')); return j;
      }).catch(function () { return { ok: false }; });
  };

  setTimeout(function () { V.ping(); }, 2800); /* tunggu sesi terbaca supaya owner tidak ikut tercatat */
  addEventListener('bx:auth', function () { if (A() && A().me()) setTimeout(function () { V.ping(); }, 600); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastPing > 30 * 60 * 1000) V.ping(); });

  /* ---------- Google Identity Services ---------- */
  var gReady = null;
  V.enabled = function () { return !!C.googleClientId; };
  function gLoad() {
    if (!C.googleClientId) return Promise.reject(new Error('off'));
    if (gReady) return gReady;
    gReady = new Promise(function (ok, bad) {
      if (window.google && google.accounts && google.accounts.id) return ok();
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
      s.onload = ok; s.onerror = function () { gReady = null; bad(new Error('load')); }; document.head.appendChild(s);
    }).then(function () {
      google.accounts.id.initialize({
        client_id: C.googleClientId, auto_select: false, cancel_on_tap_outside: true,
        callback: function (resp) {
          if (!resp || !resp.credential) return;
          V.ping({ idToken: resp.credential }).then(function (j) {
            if (j && j.ok && j.google) {
              ls('bx_gname', j.name || ''); ls('bx_gpic', j.pic || '');
              if (j.name) ls('bx_nama', j.name);
              UI.toast('Terhubung dengan Google sebagai ' + (j.name || 'kamu') + '.', 'ok'); dispatchEvent(new Event('bx:google'));
            } else UI.toast('Masuk dengan Google gagal. Coba lagi.', 'warn');
          });
        }
      });
    });
    return gReady;
  }
  V.mountGoogle = function (box) {
    if (!C.googleClientId || !box) return;
    gLoad().then(function () {
      box.replaceChildren();
      google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: 240, locale: document.documentElement.lang === 'en' ? 'en' : 'id' });
    }).catch(function () { box.textContent = 'Google tidak bisa dimuat sekarang.'; });
  };
  V.profile = function () { return { name: ls('bx_gname') || '', pic: ls('bx_gpic') || '' }; };
})();
