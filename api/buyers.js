// Leaderboard Top Buyer.
//   GET  /api/buyers            publik: daftar pembeli (diurutkan)
//   POST /api/buyers            hanya owner: { action:'save', name, count, amount, note } atau { action:'delete', name }
const redis = require('./_redis');
const L = require('./_lib');
const SEED = require('./_buyersSeed');

const KEY = 'buyers';
const MAX_BUYERS = 500;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const num = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

function parse(flat) {
  // data awal dari _buyersSeed.js, lalu ditimpa data dari dashboard (Redis)
  const map = new Map();
  SEED.forEach(([name, count], i) => map.set(name.toLowerCase(), { name, count, amount: 0, note: '', at: 1e6 - i }));
  for (let i = 0; i < flat.length; i += 2) {
    try {
      const o = JSON.parse(flat[i + 1]);
      if (o.hidden) map.delete(flat[i]);
      else map.set(flat[i], { name: o.name, count: o.count || 0, amount: o.amount || 0, note: o.note || '', at: o.at || 0 });
    } catch (e) {}
  }
  // terbanyak belanja dulu; kalau nominal sama (atau kosong), urut jumlah pembelian
  return [...map.values()].sort((a, b) => (b.amount - a.amount) || (b.count - a.count) || (b.at - a.at));
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      // owner meminta data segar (tanpa cache) lewat ?fresh=1
      res.setHeader('Cache-Control', req.query && req.query.fresh ? 'no-store' : 's-maxage=30, stale-while-revalidate=120');
      const flat = (await redis([['HGETALL', KEY]]))[0].result || [];
      return res.status(200).json({ ok: true, items: parse(flat) });
    }

    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return res.status(405).json({ ok: false });
    const u = L.user(req);
    if (!u) return res.status(401).json({ ok: false });
    if (!L.isOwner(u)) return res.status(403).json({ ok: false });

    const b = L.body(req);
    const name = clean(b.name, 40);
    if (!name) return res.status(400).json({ ok: false, error: 'Nama pembeli wajib diisi.' });
    const field = name.toLowerCase();

    if (b.action === 'delete') {
      if (SEED.some((x) => x[0].toLowerCase() === field)) await redis([['HSET', KEY, field, JSON.stringify({ hidden: true })]]); // sembunyikan data awal
      else await redis([['HDEL', KEY, field]]);
      return res.json({ ok: true });
    }
    if (b.action === 'save') {
      const exists = (await redis([['HEXISTS', KEY, field], ['HLEN', KEY]]));
      if (!exists[0].result && Number(exists[1].result) >= MAX_BUYERS) return res.status(400).json({ ok: false, error: 'Data pembeli sudah penuh (' + MAX_BUYERS + ').' });
      const item = { name, count: num(b.count, 100000), amount: num(b.amount, 1e10), note: clean(b.note, 80), at: Date.now() };
      await redis([['HSET', KEY, field, JSON.stringify(item)]]);
      return res.json({ ok: true, item });
    }
    res.status(400).json({ ok: false });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false }); }
};
