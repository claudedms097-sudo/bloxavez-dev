/* audio.js: Audio tools. Semua diproses di browser, file tidak diunggah ke server. */
(function () {
  'use strict';
  var LAME = 'https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js';
  var FX = [
    ['pitch', 'Pitch (ikut mengubah kecepatan)', -12, 12, 0.5, 0, ' st'],
    ['bass', 'Bass', -15, 15, 1, 0, ' dB'],
    ['treble', 'Treble', -15, 15, 1, 0, ' dB'],
    ['reverb', 'Reverb', 0, 100, 1, 0, '%'],
    ['echo', 'Echo', 0, 100, 1, 0, '%'],
    ['volume', 'Volume', 0, 200, 1, 100, '%']
  ];
  /* isi slider mengikuti knob: --f = posisi 0..1 */
  function paint(r) { r.style.setProperty('--f', ((r.value - r.min) / (r.max - r.min)).toFixed(4)); }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function impulse(ctx) {
    var sr = ctx.sampleRate, len = Math.floor(sr * 2.5), b = ctx.createBuffer(2, len, sr);
    for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return b;
  }
  function graph(ctx, buf) {
    var s = ctx.createBufferSource(); s.buffer = buf;
    var lo = ctx.createBiquadFilter(), hi = ctx.createBiquadFilter(), cv = ctx.createConvolver();
    lo.type = 'lowshelf'; lo.frequency.value = 120; hi.type = 'highshelf'; hi.frequency.value = 6000; cv.buffer = impulse(ctx);
    var dry = ctx.createGain(), wet = ctx.createGain(), dl = ctx.createDelay(1), fb = ctx.createGain(), ew = ctx.createGain(), out = ctx.createGain();
    dl.delayTime.value = 0.32; fb.gain.value = 0.4;
    s.connect(lo); lo.connect(hi); hi.connect(dry); hi.connect(cv); cv.connect(wet); hi.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(ew);
    dry.connect(out); wet.connect(out); ew.connect(out);
    return {
      s: s, out: out,
      set: function (p, sm) {
        function put(a, v) { if (sm) a.setTargetAtTime(v, ctx.currentTime, 0.02); else a.value = v; }
        put(s.playbackRate, Math.pow(2, p.pitch / 12)); put(lo.gain, p.bass); put(hi.gain, p.treble);
        put(wet.gain, p.reverb / 100); put(ew.gain, p.echo / 100); put(out.gain, p.volume / 100);
      }
    };
  }

  function wavBlob(ab) {
    var ch = ab.numberOfChannels, n = ab.length, dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
    function str(o, t) { for (var i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); }
    str(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, ch, true); dv.setUint32(24, ab.sampleRate, true); dv.setUint32(28, ab.sampleRate * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    var d = [], o = 44, i, c; for (c = 0; c < ch; c++) d.push(ab.getChannelData(c));
    for (i = 0; i < n; i++) for (c = 0; c < ch; c++) { var v = Math.max(-1, Math.min(1, d[c][i])); dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
    return new Blob([dv], { type: 'audio/wav' });
  }
  function loadLame() {
    return window.lamejs ? Promise.resolve() : new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = LAME; s.onload = ok; s.onerror = function () { bad(new Error('Encoder MP3 gagal dimuat.')); }; document.head.appendChild(s);
    });
  }
  function mp3Blob(ab, kbps) {
    var ch = Math.min(2, ab.numberOfChannels), enc = new lamejs.Mp3Encoder(ch, ab.sampleRate, kbps), out = [], N = 1152, i, c;
    var pcm = []; for (c = 0; c < ch; c++) { var f = ab.getChannelData(c), a = new Int16Array(f.length); for (i = 0; i < f.length; i++) { var v = Math.max(-1, Math.min(1, f[i])); a[i] = v < 0 ? v * 0x8000 : v * 0x7fff; } pcm.push(a); }
    for (i = 0; i < ab.length; i += N) {
      var b = ch === 1 ? enc.encodeBuffer(pcm[0].subarray(i, i + N)) : enc.encodeBuffer(pcm[0].subarray(i, i + N), pcm[1].subarray(i, i + N));
      if (b.length) out.push(new Uint8Array(b));
    }
    var e = enc.flush(); if (e.length) out.push(new Uint8Array(e));
    return new Blob(out, { type: 'audio/mpeg' });
  }

  window.openAudio = function (host) {
    var P = {}, buf = null, ctx = null, cur = null, name = 'audio';
    FX.forEach(function (f) { P[f[0]] = f[5]; });
    var raf = 0;
    var d = el('div', 'dlg wide'), b = el('div', 'box nob'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.appendChild(b); if (host) host.appendChild(b); else document.body.appendChild(d);
    function close() { stop(); d.classList.remove('on'); setTimeout(function () { d.remove(); if (ctx) ctx.close(); }, 400); }
    d.addEventListener('click', function (e) { if (e.target === d) close(); });

    var file = el('input'); file.type = 'file'; file.accept = 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac';
    var wave = el('canvas', 'wave'); wave.width = 700; wave.height = 90;
    var info = el('p', 'msg2', 'Pilih file audio (maks 60 MB). Diproses di perangkatmu, tidak diunggah.');
    var play = el('button', 'btn', 'Putar'), reset = el('button', 'btn ghost', 'Reset'), row = el('div', 'row'); play.disabled = true;
    row.append(play, reset);
    var grid = el('div', 'fx'), outs = {};
    FX.forEach(function (f) {
      var w = el('div'), l = el('label', '', f[1]), v = el('b', '', f[5] + f[6]), r = el('input'); r.type = 'range'; r.min = f[2]; r.max = f[3]; r.step = f[4]; r.value = f[5]; paint(r);
      l.appendChild(v); outs[f[0]] = [r, v, f];
      r.oninput = function () { paint(r); P[f[0]] = +r.value; v.textContent = r.value + f[6]; if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (cur) cur.set(P, true); }); };
      w.append(l, r); grid.appendChild(w);
    });
    var fmt = el('select'); [['wav', 'WAV 16-bit'], ['mp3-128', 'MP3 128 kbps'], ['mp3-192', 'MP3 192 kbps'], ['mp3-320', 'MP3 320 kbps']].forEach(function (o) { var x = el('option', '', o[1]); x.value = o[0]; fmt.appendChild(x); });
    var exp = el('button', 'btn', 'Ekspor'), st = el('div', 'msg2'), shut = el('button', 'btn ghost', 'Tutup'), r2 = el('div', 'row'); exp.disabled = true;
    r2.append(fmt, exp);
    var lf = el('label', '', 'File audio'), lf2 = el('label', '', 'Format ekspor');
    b.append(el('h4', '', 'Audio tools'), lf, file, wave, info, grid, row, lf2, r2, st, shut);

    function draw() {
      var g = wave.getContext('2d'), w = wave.width, h = wave.height; g.clearRect(0, 0, w, h); if (!buf) return;
      var data = buf.getChannelData(0), step = Math.floor(data.length / w) || 1; g.fillStyle = '#ff9a4d';
      for (var x = 0; x < w; x++) { var mx = 0; for (var i = 0; i < step; i += 8) { var a = Math.abs(data[x * step + i] || 0); if (a > mx) mx = a; } g.fillRect(x, h / 2 - mx * h / 2, 1, Math.max(1, mx * h)); }
    }
    file.onchange = function () {
      var f = file.files[0]; if (!f) return; stop();
      if (f.size > 60 * 1048576) { info.textContent = 'File terlalu besar (maks 60 MB).'; return; }
      info.textContent = 'Membaca audio…'; name = f.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'audio';
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      f.arrayBuffer().then(function (ab) { return ctx.decodeAudioData(ab); }).then(function (a) {
        buf = a; play.disabled = exp.disabled = false; info.textContent = f.name + ' · ' + a.duration.toFixed(1) + ' detik · ' + a.numberOfChannels + ' kanal · ' + a.sampleRate + ' Hz'; draw();
      }).catch(function () { info.textContent = 'Format ini tidak bisa dibaca browser. Coba mp3, wav, atau ogg.'; });
    };
    function stop() { if (cur) { try { cur.s.onended = null; cur.s.stop(); } catch (e) {} cur = null; } play.textContent = 'Putar'; }
    play.onclick = function () {
      if (cur) return stop();
      if (ctx.state === 'suspended') ctx.resume();
      cur = graph(ctx, buf); cur.set(P); cur.out.connect(ctx.destination); cur.s.onended = stop; cur.s.start(); play.textContent = 'Berhenti';
    };
    reset.onclick = function () { FX.forEach(function (f) { var o = outs[f[0]]; o[0].value = f[5]; o[0].oninput(); }); };

    exp.onclick = function () {
      if (!buf) return; stop(); exp.disabled = true; st.textContent = 'Memproses…';
      var rate = Math.pow(2, P.pitch / 12), len = Math.ceil((buf.duration / rate + 3) * buf.sampleRate);
      var off = new OfflineAudioContext(2, len, buf.sampleRate), g = graph(off, buf);
      g.set(P); g.out.connect(off.destination); g.s.start();
      off.startRendering().then(function (ab) {
        var kind = fmt.value.split('-'), p = kind[0] === 'mp3' ? loadLame().then(function () { return mp3Blob(ab, +kind[1]); }) : Promise.resolve(wavBlob(ab));
        return p.then(function (blob) {
          var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name + '-edit.' + kind[0]; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); window.bxTrack && bxTrack('audio'); st.textContent = 'Selesai: ' + a.download + ' (' + (blob.size / 1048576).toFixed(1) + ' MB)';
        });
      }).catch(function (e) { st.textContent = 'Gagal: ' + (e && e.message || 'coba file lain'); }).then(function () { exp.disabled = false; });
    };
    shut.onclick = close; if (host) shut.style.display = 'none';
    requestAnimationFrame(function () { d.classList.add('on'); });
  };
})();
