const redis = require('./_redis');
const L = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const u = L.user(req);
  if (!u) return res.status(401).json({ ok: false });
  try {
    if (req.method === 'POST') {
      const b = L.body(req);
      if (b.track === 'audio') {
        if (await L.hit('rl:trk:' + u, 60) > 20) return res.status(429).json({ ok: false });
        await redis([['HINCRBY', 'stats:u:' + u, 'audio', '1']]);
        return res.json({ ok: true });
      }
      if (typeof b.avatar === 'string') {
        if (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(b.avatar) || b.avatar.length > 70000) return res.status(400).json({ ok: false, error: 'Foto tidak valid.' });
        await redis([['SET', 'avatar:' + u, b.avatar]]);
        return res.json({ ok: true });
      }
      return res.status(400).json({ ok: false });
    }
    if (req.method !== 'GET') return res.status(405).json({ ok: false });
    const r = await redis([['GET', 'avatar:' + u], ['HGET', 'stats:u:' + u, 'audio'], ['LRANGE', 'orders:u:' + u, '0', '99']]);
    const ids = r[2].result || []; let wait = 0, work = 0, done = 0;
    if (ids.length) {
      (await redis(ids.map((i) => ['GET', 'order:' + i]))).forEach((x) => {
        try { const o = JSON.parse(x.result); if (o.status === 'Selesai') done++; else if (o.status === 'Dikerjakan' || o.status === 'Revisi') work++; else wait++; } catch (e) {}
      });
    }
    res.json({ ok: true, username: u, owner: L.isOwner(u), avatar: r[0].result || '', audio: Number(r[1].result || 0), orders: { total: ids.length, wait, work, done } });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false }); }
};
