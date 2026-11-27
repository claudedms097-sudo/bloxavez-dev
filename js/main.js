(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var canHover = window.matchMedia && matchMedia('(hover:hover)').matches;
  var root = document.documentElement;

  /* huruf judul jatuh seperti brick */
  var title = $('#title');
  'BLOXAVEZ'.split('').forEach(function (c, i) {
    var s = document.createElement('span');
    s.textContent = c;
    s.style.setProperty('--d', (0.15 + i * 0.09) + 's');
    s.style.setProperty('--r', ((i % 2 ? 1 : -1) * (6 + i)) + 'deg');
    title.appendChild(s);
  });

  /* stud menyala mengikuti kursor / sentuhan */
  addEventListener('pointermove', function (e) {
    root.style.setProperty('--mx', e.clientX + 'px');
    root.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });

  /* loader */
  var curtain = $('#curtain'), count = $('#count'), n = 0;
  var tick = setInterval(function () {
    n += reduce ? 100 : 7;
    if (n >= 100) {
      n = 100; clearInterval(tick);
      setTimeout(function () { curtain.classList.add('out'); document.body.classList.add('go'); }, 250);
    }
    count.textContent = n;
  }, 40);

  /* pembuat media (foto / video / placeholder) */
  function media(m, i, full) {
    if (!m.src) {
      var d = document.createElement('div');
      d.className = 'ph';
      d.style.setProperty('--a', ((i * 47) % 180 + 90) + 'deg');
      d.textContent = m.t === 'video' ? 'Tambahkan video di sini' : 'Tambahkan foto di sini';
      return d;
    }
    if (m.t === 'video') {
      var v = document.createElement('video');
      v.src = m.src; v.muted = true; v.playsInline = true;
      v.setAttribute('playsinline', '');
      if (full) { v.controls = true; v.preload = 'metadata'; } else { v.autoplay = true; v.loop = true; }
      return v;
    }
    var im = document.createElement('img');
    im.src = m.src; im.alt = ''; im.loading = 'lazy';
    return im;
  }
/* ambil isi folder Google Drive */
var driveCache = {}, hoverIdx = -1;
function driveFiles(id) {
  if (!CONFIG.driveApiKey) return Promise.resolve(null);
  if (!driveCache[id]) {
    var url = 'https://www.googleapis.com/drive/v3/files?q=' +
      encodeURIComponent("'" + id + "' in parents and trashed=false") +
      '&fields=files(id,name,mimeType)&orderBy=name&pageSize=50&key=' + CONFIG.driveApiKey;
    driveCache[id] = fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('drive'); return r.json(); })
      .then(function (j) { return (j.files || []).filter(function (f) { return /^(video|image)\//.test(f.mimeType); }); })
      .catch(function () { return null; });
  }
  return driveCache[id];
}
function thumb(id) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1200'; }
function addDrive(id) {
  var holder = document.createElement('div');
  mIn.appendChild(holder);
  function folderEmbed() {
    var f = document.createElement('iframe');
    f.className = 'folder'; f.loading = 'lazy'; f.title = 'Folder showcase';
    f.src = 'https://drive.google.com/embeddedfolderview?id=' + id + '#grid';
    holder.className = ''; holder.replaceChildren(f);
  }
  if (!CONFIG.driveApiKey) { folderEmbed(); return; }
  holder.className = 'note'; holder.textContent = 'Memuat showcase...';
  driveFiles(id).then(function (files) {
    if (!files) { folderEmbed(); return; }
    holder.className = ''; holder.replaceChildren();
    if (!files.length) { holder.className = 'note'; holder.textContent = 'Showcase belum tersedia.'; return; }
    files.forEach(function (f) {
      var box = document.createElement('div'); box.className = 'm';
      if (/^video\//.test(f.mimeType)) {
        var fr = document.createElement('iframe');
        fr.src = 'https://drive.google.com/file/d/' + f.id + '/preview';
        fr.allow = 'autoplay; fullscreen'; fr.allowFullscreen = true; fr.loading = 'lazy'; fr.title = f.name;
        box.appendChild(fr);
      } else {
        var im = document.createElement('img'); im.src = thumb(f.id); im.alt = f.name; im.loading = 'lazy';
        box.appendChild(im);
      }
      holder.appendChild(box);
    });
  });
}
  /* daftar project + cuplikan hover */
  var list = $('#list'), peek = $('#peek');
  WORKS.forEach(function (w, i) {
    var b = document.createElement('button');
    b.className = 'row';
    b.innerHTML = '<b></b><span></span><span></span>';
    b.children[0].textContent = w.title;
    b.children[1].textContent = w.cat;
    b.children[2].textContent = w.year;
    if (canHover) {
      b.addEventListener('pointerenter', function () {
        hoverIdx = i;
peek.replaceChildren(media((w.media && w.media[0]) || { t: 'img', src: '' }, i, false));
if (w.drive) driveFiles(w.drive).then(function (f) {
  if (f && f.length && hoverIdx === i) { var t = document.createElement('img'); t.src = thumb(f[0].id); t.alt = ''; peek.replaceChildren(t); }
});
        peek.classList.add('on');
        var v = peek.querySelector('video'); if (v) v.play().catch(function () {});
      });
      b.addEventListener('pointerleave', function () { peek.classList.remove('on'); });
    }
    b.addEventListener('click', function () { openWork(i); });
    list.appendChild(b);
  });

  if (canHover) {
    var px = 0, py = 0, tx = 0, ty = 0;
    addEventListener('pointermove', function (e) { tx = e.clientX + 190; ty = e.clientY; }, { passive: true });
    (function loop() {
      px += (tx - px) * 0.14; py += (ty - py) * 0.14;
      peek.style.left = px + 'px'; peek.style.top = py + 'px';
      peek.style.transform = 'translate(-50%,-50%) scale(' + (peek.classList.contains('on') ? 1 : 0.85) + ')';
      requestAnimationFrame(loop);
    })();
  }

  /* detail project */
  var modal = $('#modal'), mIn = $('#modalIn');
  function openWork(i) {
    var w = WORKS[i];
    mIn.replaceChildren();
    var h = document.createElement('h3'); h.textContent = w.title;
    var meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = w.cat + ', ' + w.year;
    var p = document.createElement('p'); p.textContent = w.desc;
    mIn.append(h, meta, p);
    (w.media || []).forEach(function (m, k) {
      var box = document.createElement('div'); box.className = 'm';
      box.appendChild(media(m, i + k, true));
      mIn.appendChild(box);
    });
    if (w.drive) addDrive(w.drive);
    peek.classList.remove('on');
    modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false'); modal.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    $('#close').focus();
  }
  function closeWork() {
    modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modal.querySelectorAll('video').forEach(function (v) { v.pause(); });
    modal.querySelectorAll('iframe').forEach(function (f) { f.remove(); });
  }
  $('#close').addEventListener('click', closeWork);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeWork(); });

  /* pindah halaman dengan tirai */
  function swap(name) {
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.id === name); });
    scrollTo(0, 0);
  }
  function show(name, instant, noPush) {
    if (!noPush && location.hash !== '#' + name) history.pushState(null, '', '#' + name);
    if (instant || reduce) { swap(name); return; }
    curtain.classList.add('in'); curtain.classList.remove('out'); curtain.style.transform = 'translateY(0)';
    count.textContent = name === 'order' ? 'Order' : 'BLOXAVEZ';
    setTimeout(function () {
      swap(name);
      curtain.style.transform = ''; curtain.classList.add('out'); curtain.classList.remove('in');
    }, 650);
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { closeWork(); show(g.dataset.go); return; }
    var s = e.target.closest('[data-scroll]');
    if (s) {
      var go = function () { document.getElementById(s.dataset.scroll).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
      if ($('#home').classList.contains('on')) go();
      else { show('home', true); setTimeout(go, 60); }
    }
  });
  function fromHash() { return location.hash === '#order' ? 'order' : 'home'; }
  addEventListener('popstate', function () { closeWork(); show(fromHash(), true, true); });
  if (fromHash() === 'order') swap('order');
  /* format pesan order untuk Discord (embed) */
  function clip(t, n) { t = String(t || '').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
  function orderPayload(d, svc, id) {
    var unix = Math.floor(Date.now() / 1000);
    return {
      username: 'BLOXAVEZ DEV Order',
      allowed_mentions: { parse: [] },
      embeds: [{
        title: 'Order baru ' + id,
        color: 16739347,
        fields: [
          { name: 'Nama', value: clip(d.get('nama'), 200) || '-', inline: true },
          { name: 'Username Discord', value: clip(d.get('discord'), 100) || '-', inline: true },
          { name: 'Waktu order', value: '<t:' + unix + ':F>\n<t:' + unix + ':R>' },
          { name: 'Layanan', value: clip(svc, 200) || '-', inline: true },
          { name: 'Budget', value: clip(d.get('budget'), 100) || '-', inline: true },
          { name: 'Deadline', value: clip(d.get('deadline'), 100) || '-', inline: true },
          { name: 'Deskripsi project', value: clip(d.get('desc'), 1000) || '-' }
        ],
        footer: { text: 'BLOXAVEZ DEV' },
        timestamp: new Date().toISOString()
      }]
    };
  }
  /* form order -> Discord */
  $('#discordLink').href = CONFIG.discordInvite;
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, d = new FormData(f), st = $('#status');
    st.className = 'status on';
    if (!d.get('nama').trim() || !d.get('discord').trim() || !d.get('desc').trim()) {
      st.classList.add('err');
      st.textContent = 'Nama, username Discord, dan deskripsi wajib diisi.';
      return;
    }
    var svc = d.getAll('svc').join(', ') || 'Belum dipilih';
        var id = 'BLX-' + Date.now().toString(36).toUpperCase().slice(-5);
    var msg = [
      '**ORDER BARU: BLOXAVEZ DEV**',
      'Nama: ' + d.get('nama'),
      'Discord: ' + d.get('discord'),
      'Layanan: ' + svc,
      'Budget: ' + d.get('budget'),
      'Deadline: ' + (d.get('deadline') || '-'),
      'Deskripsi:',
      d.get('desc')
    ].join('\n');
    if (CONFIG.orderApi) {
      fetch(CONFIG.orderApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: d.get('nama'), discord: d.get('discord'), svc: svc,
          budget: d.get('budget'), deadline: d.get('deadline'), desc: d.get('desc')
        })
      }).then(function (r) {
        return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error('bad'); return j; });
      }).then(function (j) {
        st.textContent = 'Terkirim dengan nomor order ' + j.id + '. Aku akan balas lewat Discord.';
        f.reset();
      }).catch(function () {
        st.classList.add('err');
        st.textContent = 'Gagal mengirim. Coba lagi, atau chat langsung lewat Discord.';
      });
      return;
    }
    if (CONFIG.webhook) {
      fetch(CONFIG.webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderPayload(d, svc, id))
      }).then(function (r) {
        if (!r.ok) throw new Error('bad');
                st.textContent = 'Terkirim dengan nomor order ' + id + '. Aku akan balas lewat Discord.';
        f.reset();
      }).catch(function () {
        st.classList.add('err');
        st.textContent = 'Gagal mengirim. Coba lagi, atau chat langsung lewat Discord.';
      });
      return;
    }

    function openDiscord(text) {
      st.textContent = text;
      window.open(CONFIG.discordInvite, '_blank', 'noopener');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(
        function () { openDiscord('Pesan sudah disalin. Discord terbuka di tab baru, tinggal tempel dan kirim.'); },
        function () { openDiscord('Discord terbuka di tab baru. Salin pesanmu sendiri lalu kirim di sana.'); }
      );
    } else {
      openDiscord('Discord terbuka di tab baru. Salin pesanmu sendiri lalu kirim di sana.');
    }
  });
})();
