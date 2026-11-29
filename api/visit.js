// Pencatatan pengunjung.
//   POST /api/visit   publik: { vid, name, page, idToken? }  catat kunjungan (maks 1x per 30 menit per pengunjung)
//   GET  /api/visit   hanya owner: daftar pengunjung + ringkasan + grafik harian
//
// Yang disimpan: nama (yang diketik / username / nama Google), perangkat (jenis + browser), waktu, jumlah kunjungan.
// Email dan foto HANYA tersimpan kalau pengunjung sendiri memilih "Masuk dengan Google" (token diverifikasi ke Google).
// Browser tidak pernah membuka email/foto profil Chrome atau Safari secara otomatis, jadi tidak bisa diambil tanpa izin.
// Alamat IP tidak disimpan.
//
// Env (Vercel): GOOGLE_CLIENT_ID = OAuth Client ID (Web) yang sama dengan googleClientId di js/config.js
const redis = require('./_redis');
const L = require('./_lib');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const DAY = 864e5, WIB = 7 * 36e5, GAP = 30 * 60 * 1000, KEEP = 2000;
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const jp = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };
const dayKey = (t) => new Date(t + WIB).toISOString().slice(0, 10);

function device(ua) {
  ua = String(ua || '');
  const os = /iPad/.test(ua) ? 'iPad' : /iPhone|iPod/.test(ua) ? 'iPhone' : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android HP' : 'Android Tablet')
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux' : 'Lainnya';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return os + ' · ' + br;
}

// verifikasi ID token Google ke server Google (tidak percaya data dari browser)
async function google(token) {
  if (!CLIENT_ID || !token || String(token).length > 4000) return null;
  try {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const j = await r.json();
    if (j.aud !== CLIENT_ID || !j.sub || String(j.email_verified) !== 'true') return null;
    if (Number(j.exp) * 1000 < Date.now()) return null;
    const pic = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(j.picture || '') ? String(j.picture).slice(0, 300) : '';
    return { gid: String(j.sub).slice(0, 30), name: clip(j.name || j.given_name, 40), email: clip(j.email, 80), pic };
  } catch (e) { return null; }
}

async function record(req, res) {
  const o = req.headers.origin;
  try { if (o && new URL(o).host !== req.headers.host) return res.status(403).json({ ok: false }); } catch (e) { return res.status(403).json({ ok: false }); }
  if (await L.hit('rl:vis:' + L.ip(req), 60) > 40) return res.status(429).json({ ok: false });

  const b = L.body(req), vid = String(b.vid || '');
  if (!/^[A-Za-z0-9-]{8,48}$/.test(vid)) return res.status(400).json({ ok: false });
  if (b.action === 'forget') { // pengunjung minta datanya dihapus
    await redis([['HDEL', 'vis:who', vid], ['ZREM', 'vis:last', vid], ['SREM', 'vis:g', vid]]);
    return res.json({ ok: true, forgotten: true });
  }
  const now = Date.now(), user = L.user(req), g = await google(b.idToken);

  const old = jp((await redis([['HGET', 'vis:who', vid]]))[0].result);
  const rec = old || { first: now, count: 0, last: 0 };
  const isNew = !old, again = now - (rec.last || 0) > GAP;

  const typed = clip(b.name, 30);
  rec.name = (g && g.name) || typed || user || rec.name || 'Tamu';
  if (user) rec.user = user;
  if (g) { rec.email = g.email; rec.pic = g.pic; rec.gid = g.gid; }
  rec.dev = device(req.headers['user-agent']);
  rec.page = clip(b.page, 30) || rec.page || 'home';
  rec.lang = b.lang === 'en' ? 'en' : 'id';
  if (again) rec.count = (rec.count || 0) + 1;
  rec.last = now;

  const d = dayKey(now), cmds = [['HSET', 'vis:who', vid, JSON.stringify(rec)], ['ZADD', 'vis:last', String(now), vid]];
  if (again) {
    cmds.push(['HINCRBY', 'vis:days', d, '1'], ['HINCRBY', 'vis:tot', 'visits', '1'], ['PFADD', 'vis:u:' + d, vid], ['EXPIRE', 'vis:u:' + d, String(45 * 86400)]);
  }
  if (g) cmds.push(['SADD', 'vis:g', vid]);
  await redis(cmds);

  // batasi jumlah data tersimpan
  if (isNew) {
    try {
      const n = Number((await redis([['ZCARD', 'vis:last']]))[0].result || 0);
      if (n > KEEP) {
        const old2 = (await redis([['ZRANGE', 'vis:last', '0', String(n - KEEP + 99)]]))[0].result || [];
        if (old2.length) await redis([['HDEL', 'vis:who', ...old2], ['ZREM', 'vis:last', ...old2]]);
      }
    } catch (e) {}
  }
  res.json({ ok: true, name: rec.name, google: !!g, pic: g ? g.pic : '' });
}

async function list(res) {
  const now = Date.now(), days = [];
  for (let i = 13; i >= 0; i--) days.push(dayKey(now - i * DAY));
  const a = (await redis([
    ['ZREVRANGE', 'vis:last', '0', '149'],
    ['HGETALL', 'vis:days'],
    ['HGET', 'vis:tot', 'visits'],
    ['ZCARD', 'vis:last'],
    ['SCARD', 'vis:g'],
    ['ZCOUNT', 'vis:last', String(now - 5 * 60 * 1000), '+inf'],
    ...days.map((d) => ['PFCOUNT', 'vis:u:' + d])
  ])).map((x) => x.result);

  const ids = a[0] || [];
  const rows = ids.length ? (await redis([['HMGET', 'vis:who', ...ids]]))[0].result || [] : [];
  const items = ids.map((id, i) => { const r = jp(rows[i]); return r ? Object.assign({ id: id.slice(0, 8) }, r) : null; }).filter(Boolean);

  const flat = a[1] || [], map = {};
  for (let i = 0; i < flat.length; i += 2) map[flat[i]] = Number(flat[i + 1]);
  const chart = days.map((d, i) => ({ d, visits: map[d] || 0, unique: Number(a[6 + i] || 0) }));
  const today = chart[chart.length - 1], week = chart.slice(-7);
  res.json({
    ok: true, now, items, chart,
    stats: {
      today: today.visits, todayUnique: today.unique,
      week: week.reduce((s, x) => s + x.visits, 0), weekUnique: week.reduce((s, x) => s + x.unique, 0),
      visits: Number(a[2] || 0), unique: Number(a[3] || 0), google: Number(a[4] || 0), live: Number(a[5] || 0)
    },
    google: !!CLIENT_ID
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') return await record(req, res);
    if (req.method === 'GET') {
      const u = L.user(req);
      if (!u) return res.status(401).json({ ok: false });
      if (!L.isOwner(u)) return res.status(403).json({ ok: false });
      return await list(res);
    }
    res.status(405).json({ ok: false });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false }); }
};
