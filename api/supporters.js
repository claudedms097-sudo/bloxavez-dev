const redis = require('./_redis');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  try {
    const r = await redis([['LRANGE', 'sw:list', '0', '299']]);
    const items = (r[0].result || []).map((s) => {
      try { return JSON.parse(s); } catch (e) { return null; }
    }).filter(Boolean).map(({ name, amount, message, at }) => ({ name, amount, message, at }));
    res.status(200).json({ ok: true, items });
  } catch (e) {
    res.status(500).json({ ok: false, items: [] });
  }
};
