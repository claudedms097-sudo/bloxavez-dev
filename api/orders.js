const redis = require('./_redis');
const L = require('./_lib');
const ST = ['Menunggu', 'Diskusi', 'Dikerjakan', 'Revisi', 'Selesai'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    // publik: jumlah terjual per project
    if (req.method === 'GET' && req.query.stats) {
      const r = (await redis([['HGETALL', 'sold']]))[0].result || [];
      const sold = {}; for (let i = 0; i < r.length; i += 2) sold[r[i]] = Number(r[i + 1]);
      res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
      return res.json({ ok: true, sold });
    }
    const u = L.user(req);
    if (!u) return res.status(401).json({ ok: false });
    const owner = L.isOwner(u);

    if (req.method === 'GET') {
      const lim = owner && req.query && req.query.all ? '499' : '99'; // ?all=1 (owner): sampai 500 order untuk analitik
      const ids = (await redis([['LRANGE', owner ? 'orders:all' : 'orders:u:' + u, '0', lim]]))[0].result || [];
      if (!ids.length) return res.json({ ok: true, owner, items: [] });
      const rows = await redis(ids.map((i) => ['GET', 'order:' + i]));
      const items = rows.map((r) => { try { return JSON.parse(r.result); } catch (e) { return null; } }).filter(Boolean);
      return res.json({ ok: true, owner, items });
    }
    // hanya owner: ubah progress
    if (req.method === 'POST' && owner) {
      const b = L.body(req), id = String(b.id || '').slice(0, 20);
      const o = JSON.parse((await redis([['GET', 'order:' + id]]))[0].result || 'null');
      if (!o) return res.status(404).json({ ok: false });
      const wasDone = o.status === 'Selesai';
      if (ST.includes(b.status)) o.status = b.status;
      o.progress = o.status === 'Selesai' ? 100 : Math.max(0, Math.min(100, parseInt(b.progress, 10) || 0));
      o.note = String(b.note || '').slice(0, 300);
      o.updated = Date.now();
      const cmds = [['SET', 'order:' + id, JSON.stringify(o)]];
      if (o.status === 'Selesai' && !wasDone && o.project) cmds.push(['HINCRBY', 'sold', o.project, '1']); // dihitung terjual saat selesai
      await redis(cmds);
      return res.json({ ok: true, item: o });
    }
    res.status(405).json({ ok: false });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false }); }
};
