const redis = require('./_redis');
const L = require('./_lib');
const MAX = 5, WIN = 900; // 5 gagal per 15 menit, per akun dan per IP

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const o = req.headers.origin;
  try { if (o && new URL(o).host !== req.headers.host) return res.status(403).json({ ok: false }); } catch (e) { return res.status(403).json({ ok: false }); }
  const b = L.body(req), ip = L.ip(req);
  const name = String(b.username || '').trim().toLowerCase(), pw = String(b.password || '');
  try {
    if (b.action === 'me') {
      const u = L.user(req);
      return u ? res.json({ ok: true, username: u, owner: L.isOwner(u), token: L.sign(u) }) : res.status(401).json({ ok: false }); // token baru: sesi diperpanjang selama masih dipakai
    }
    if (!/^[a-z0-9_]{3,20}$/.test(name)) return res.status(400).json({ ok: false, error: 'Username 3-20 karakter: huruf kecil, angka, underscore.' });
    if (pw.length < 8 || pw.length > 72) return res.status(400).json({ ok: false, error: 'Password 8-72 karakter.' });

    if (b.action === 'register') {
      if (await L.hit('rl:reg:' + ip, 3600) > 5) return res.status(429).json({ ok: false, error: 'Terlalu banyak pendaftaran, coba lagi nanti.' });
      const r = await redis([['SETNX', 'user:' + name, JSON.stringify({ h: L.hash(pw), at: Date.now() })]]);
      if (!r[0].result) return res.status(409).json({ ok: false, error: 'Username sudah dipakai.' });
      return res.json({ ok: true, token: L.sign(name), username: name, owner: L.isOwner(name) });
    }
    if (b.action === 'login') {
      const ku = 'rl:u:' + name, ki = 'rl:i:' + ip;
      if ((await L.count(ku)) >= MAX || (await L.count(ki)) >= MAX * 4)
        return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });
      const raw = (await redis([['GET', 'user:' + name]]))[0].result;
      const rec = raw ? JSON.parse(raw) : null;
      const ok = L.verify(pw, rec ? rec.h : '0:0'); // tetap hitung hash agar waktu respons seragam
      if (!rec || !ok) { await L.hit(ku, WIN); await L.hit(ki, WIN); return res.status(401).json({ ok: false, error: 'Username atau password salah.' }); }
      await L.clear([ku]);
      return res.json({ ok: true, token: L.sign(name), username: name, owner: L.isOwner(name) });
    }
    res.status(400).json({ ok: false });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false, error: 'Server belum dikonfigurasi.' }); }
};
