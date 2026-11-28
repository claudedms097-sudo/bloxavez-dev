
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var LOGO = CONFIG.logo || 'favicon.svg';

  /* huruf judul muncul dengan efek blur halus */
  var title = $('#title');
  'BLOXAVEZ'.split('').forEach(function (c, i) {
    var s = document.createElement('span');
    s.textContent = c;
    s.style.setProperty('--d', (0.2 + i * 0.07) + 's');
    title.appendChild(s);
  });

  /* kilau specular pada kaca mengikuti kursor / sentuhan */
  var lraf = 0;
  function light(e) {
    var g = e.target.closest && e.target.closest('.glass');
    if (!g || lraf) return;
    var x = e.clientX, y = e.clientY, touch = e.pointerType === 'touch';
    lraf = requestAnimationFrame(function () {
      lraf = 0;
      var r = g.getBoundingClientRect();
      g.style.setProperty('--lx', (x - r.left) + 'px');
      g.style.setProperty('--ly', (y - r.top) + 'px');
      if (touch) {
        g.classList.add('lit');
        clearTimeout(g._t);
        g._t = setTimeout(function () { g.classList.remove('lit'); }, 500);
      }
    });
  }
  addEventListener('pointermove', light, { passive: true });
  addEventListener('pointerdown', light, { passive: true });

  /* loader */
  var curtain = $('#curtain'), count = $('#count'), n = 0;
  var tick = setInterval(function () {
    n += reduce ? 100 : 8;
    if (n >= 100) {
      n = 100; clearInterval(tick);
      setTimeout(function () { curtain.classList.add('out'); document.body.classList.add('go'); }, 250);
    }
    count.textContent = n;
  }, 40);

  /* pembuat media (foto / video / placeholder) untuk detail */
  function media(m, i, full) {
    if (!m.src) {
      var d = document.createElement('div');
      d.className = 'ph big-ph';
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
  var driveCache = {};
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
  function thumb(id, w) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 1200); }

  var modal = $('#modal'), sheet = $('#sheet'), mIn = $('#modalIn');

  // Styling for Drive video poster/play overlay.
  var driveStyle = document.createElement('style');
  driveStyle.textContent =
    '.m{position:relative}' +
    '.m>.drive-play{position:absolute;inset:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border:0;background:linear-gradient(0deg,rgba(0,0,0,.48),rgba(0,0,0,.08));color:#fff;cursor:pointer;object-fit:initial}' +
    '.drive-play-icon{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;padding-left:4px;background:rgba(255,122,31,.95);box-shadow:0 8px 30px rgba(0,0,0,.35);font-size:24px;transition:transform .2s}' +
    '.drive-play:hover .drive-play-icon{transform:scale(1.08)}' +
    '.drive-play-label{font:600 14px system-ui,sans-serif;text-shadow:0 1px 5px #000}' +
    '.m>iframe{border:0;width:100%;height:100%;display:block}';
  document.head.appendChild(driveStyle);

  function addDrive(id) {
    var holder = document.createElement('div');
    mIn.appendChild(holder);

    // Fallback: link langsung ke Drive, tidak memuat iframe folder berat.
    function folderEmbed() {
      holder.className = 'note';
      holder.replaceChildren();
      var msg = document.createElement('span');
      msg.textContent = 'Showcase tidak dapat dimuat. ';
      var link = document.createElement('a');
      link.href = 'https://drive.google.com/drive/folders/' + id;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Buka folder di Google Drive';
      holder.append(msg, link);
    }

    if (!CONFIG.driveApiKey) {
      folderEmbed();
      return;
    }

    holder.className = 'note';
    holder.textContent = 'Memuat showcase...';

    driveFiles(id).then(function (files) {
      if (!modal.classList.contains('on')) return;
      if (!files) {
        folderEmbed();
        return;
      }

      holder.className = '';
      holder.replaceChildren();

      if (!files.length) {
        holder.className = 'note';
        holder.textContent = 'Showcase belum tersedia.';
        return;
      }

      files.forEach(function (f) {
        var box = document.createElement('div');
        box.className = 'm';

        if (/^video\//.test(f.mimeType)) {
          // Video menggunakan poster. Iframe hanya dibuat saat tombol play ditekan.
          var poster = document.createElement('img');
          poster.src = thumb(f.id, 1200);
          poster.alt = f.name;
          poster.loading = 'lazy';
          poster.decoding = 'async';
          box.appendChild(poster);

          var play = document.createElement('button');
          play.type = 'button';
          play.className = 'drive-play';
          play.setAttribute('aria-label', 'Putar video ' + f.name);
          play.innerHTML = '<span class="drive-play-icon">▶</span><span class="drive-play-label">Putar video</span>';

          play.addEventListener('click', function () {
            if (box.querySelector('iframe')) return;

            var fr = document.createElement('iframe');
            fr.src = 'https://drive.google.com/file/d/' + f.id + '/preview';
            fr.allow = 'autoplay; fullscreen; picture-in-picture';
            fr.allowFullscreen = true;
            fr.title = f.name;
            fr.loading = 'eager';
            fr.referrerPolicy = 'strict-origin-when-cross-origin';

            box.replaceChildren(fr);
          });

          box.appendChild(play);
        } else {
          var im = document.createElement('img');
          im.src = thumb(f.id, 1200);
          im.alt = f.name;
          im.loading = 'lazy';
          im.decoding = 'async';
          box.appendChild(im);
        }

        holder.appendChild(box);
      });
    });
  }

  /* daftar project */
  var list = $('#list');
  var PLAY = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z"/></svg>';

  function setThumb(box, src, isVideo) {
    var im = document.createElement('img');
    im.className = 'pic';
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.referrerPolicy = 'no-referrer';
    im.onload = function () { im.classList.add('ok'); };
    im.onerror = function () { im.remove(); };
    im.src = src;
    box.insertBefore(im, box.firstChild);

    if (isVideo) {
      var p = document.createElement('span');
      p.className = 'play';
      p.innerHTML = PLAY;
      box.appendChild(p);
    }
  }

  var cards = [];

  WORKS.forEach(function (w, i) {
    var b = document.createElement('button');
    b.className = 'card glass';
    b.type = 'button';

    b.innerHTML =
      '<div class="thumb"><div class="ph"><img src="' + LOGO + '" alt=""></div><span class="tag"></span></div>' +
      '<div class="meta-row"><b></b><span class="yr"></span></div>' +
      '<p class="blurb"></p>';

    var box = b.querySelector('.thumb');
    box.style.setProperty('--a', ((i * 47) % 180 + 90) + 'deg');
    box.querySelector('.ph').style.setProperty('--a', ((i * 47) % 180 + 90) + 'deg');

    b.querySelector('.tag').textContent = w.cat;
    b.querySelector('b').textContent = w.title;
    b.querySelector('.yr').textContent = w.year;
    b.querySelector('.blurb').textContent = w.desc;
    b.setAttribute('aria-label', 'Buka project ' + w.title);

    /* thumbnail project */
    if (w.thumb) {
      setThumb(box, w.thumb, false);
    } else if (w.media && w.media[0] && w.media[0].src) {
      setThumb(box, w.media[0].src, w.media[0].t === 'video');
    } else if (w.drive) {
      driveFiles(w.drive).then(function (files) {
        if (!files || !files.length) return;

        var first = files.filter(function (f) {
          return /^image\//.test(f.mimeType);
        })[0] || files[0];

        setThumb(box, thumb(first.id, 800), /^video\//.test(first.mimeType));
      });
    }

    b.addEventListener('click', function () {
      openWork(i);
    });

    list.appendChild(b);
    cards.push(b);
  });

  /* kartu muncul saat di-scroll */
  function reveal(el, delay) {
    setTimeout(function () {
      el.classList.add('in');
      setTimeout(function () {
        el.classList.add('done');
      }, 900);
    }, delay || 0);
  }

  if (reduce || !('IntersectionObserver' in window)) {
    cards.forEach(function (c) {
      c.classList.add('in', 'done');
    });
  } else {
    var seen = 0;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        reveal(en.target, (seen++ % 3) * 90);
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });

    cards.forEach(function (c) {
      io.observe(c);
    });
  }

  /* detail project */
  function openWork(i) {
  var w = WORKS[i];

  mIn.replaceChildren();

  var h = document.createElement('h3');
  h.textContent = w.title;

  var meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = w.cat + ', ' + w.year;

  var p = document.createElement('p');
  p.textContent = w.desc;

  mIn.append(h, meta, p);

  // Buka modal terlebih dahulu agar animasi tidak tertahan rendering media
  modal.classList.add('on');
  modal.setAttribute('aria-hidden', 'false');
  mIn.scrollTop = 0;
  document.body.style.overflow = 'hidden';

  modal.dataset.workIndex = String(i);

  $('#close').focus({ preventScroll: true });

  // Render media setelah popup mulai terbuka
  window.setTimeout(function () {
    if (!modal.classList.contains('on') ||
        modal.dataset.workIndex !== String(i)) return;

    (w.media || []).forEach(function (m, k) {
      var box = document.createElement('div');
      box.className = 'm';
      box.appendChild(media(m, i + k, true));
      mIn.appendChild(box);
    });

    if (w.drive) {
      addDrive(w.drive);
    }
  }, 100);
}

  function closeWork() {
    if (!modal.classList.contains('on')) return;

    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
    sheet.style.transform = '';
    document.body.style.overflow = '';

    modal.querySelectorAll('video').forEach(function (v) {
      v.pause();
    });

    // Hapus iframe Drive langsung ketika popup ditutup.
    modal.querySelectorAll('iframe').forEach(function (f) {
      f.src = 'about:blank';
      f.remove();
    });
  }

  $('#close').addEventListener('click', closeWork);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeWork();
  });

  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeWork();
  });

  /* geser ke bawah untuk menutup (HP / iPad) */
  (function () {
    var y0 = null, dy = 0;

    sheet.addEventListener('touchstart', function (e) {
      if (mIn.scrollTop <= 0 && innerWidth < 900) {
        y0 = e.touches[0].clientY;
        dy = 0;
        sheet.style.transition = 'none';
      }
    }, { passive: true });

    sheet.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) sheet.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });

    sheet.addEventListener('touchend', function () {
      if (y0 === null) return;

      sheet.style.transition = '';
      if (dy > 110) closeWork();
      else sheet.style.transform = '';

      y0 = null;
    });
  })();

  /* pindah halaman dengan tirai kaca */
  var LABEL = { order: 'Order', leaderboard: 'Leaderboard', portofolio: 'Portofolio' };
  function swap(name) {
    document.querySelectorAll('.view').forEach(function (v) {
      v.classList.toggle('on', v.id === name);
    });
    scrollTo(0, 0);
    window.dispatchEvent(new CustomEvent('bx:view', { detail: name }));
  }

  function show(name, instant, noPush) {
    if (!noPush && location.hash !== '#' + name) {
      history.pushState(null, '', '#' + name);
    }

    if (instant || reduce) {
      swap(name);
      return;
    }

    curtain.classList.remove('out');
    curtain.classList.add('in');
    count.textContent = LABEL[name] || 'BLOXAVEZ';

    setTimeout(function () {
      swap(name);
      curtain.classList.add('out');
      curtain.classList.remove('in');
    }, 420);
  }

  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) {
      closeWork();
      show(g.dataset.go);
      return;
    }

    var s = e.target.closest('[data-scroll]');
    if (s) {
      var go = function () {
        document.getElementById(s.dataset.scroll).scrollIntoView({
          behavior: reduce ? 'auto' : 'smooth'
        });
      };

      if ($('#home').classList.contains('on')) {
        go();
      } else {
        show('home', true);
        setTimeout(go, 60);
      }
    }
  });

  function fromHash() {
    var h = location.hash.slice(1);
    return (h === 'order' || h === 'leaderboard' || h === 'portofolio') ? h : 'home';
  }

  addEventListener('popstate', function () {
    closeWork();
    show(fromHash(), true, true);
  });

  if (fromHash() !== 'home') swap(fromHash());

  /* form order */
  $('#discordLink').href = CONFIG.discordInvite;

  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();

    var f = e.target, d = new FormData(f), st = $('#status');
    st.className = 'status on';

    if (!d.get('nama').trim() ||
        !d.get('discord').trim() ||
        !d.get('desc').trim()) {
      st.classList.add('err');
      st.textContent = 'Nama, username Discord, dan deskripsi wajib diisi.';
      return;
    }

    var svc = d.getAll('svc').join(', ') || 'Belum dipilih';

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

    /* order dikirim lewat API */
    if (CONFIG.orderApi) {
      fetch(CONFIG.orderApi, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nama: d.get('nama'),
          discord: d.get('discord'),
          svc: svc,
          budget: d.get('budget'),
          deadline: d.get('deadline'),
          desc: d.get('desc')
        })
      }).then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || !j.ok) throw new Error('bad');
          return j;
        });
      }).then(function (j) {
        st.textContent = 'Terkirim dengan nomor order ' + j.id + '. Aku akan balas lewat Discord.';
        f.reset();
      }).catch(function () {
        st.classList.add('err');
        st.textContent = 'Gagal mengirim. Coba lagi, atau chat langsung lewat Discord.';
      });

      return;
    }

    /* cadangan: salin pesan lalu buka Discord */
    function openDiscord(text) {
      st.textContent = text;
      window.open(CONFIG.discordInvite, '_blank', 'noopener');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(
        function () {
          openDiscord('Pesan sudah disalin. Discord terbuka di tab baru, tinggal tempel dan kirim.');
        },
        function () {
          openDiscord('Discord terbuka di tab baru. Salin pesanmu sendiri lalu kirim di sana.');
        }
      );
    } else {
      openDiscord('Discord terbuka di tab baru. Salin pesanmu sendiri lalu kirim di sana.');
    }
  });
})();
