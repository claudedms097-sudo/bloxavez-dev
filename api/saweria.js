const crypto = require('crypto');
const redis = require('./_redis');

const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const key = process.env.SAWERIA_STREAM_KEY;
  if (!key) return res.status(500).json({ ok: false });

  const sig = String(req.headers['saweria-callback-signature'] || '');
  if (!sig) return res.status(403).end();

  const b = req.body || {};
  const base = `${b.version}${b.id}${b.amount_raw}${b.donator_name}${b.donator_email}`;
  const exp = crypto.createHmac('sha256', key).update(base).digest('hex');
  const A = Buffer.from(sig), B = Buffer.from(exp);
  if (A.length !== B.length || !crypto.timingSafeEqual(A, B)) return res.status(401).end();

  if (b.type !== 'donation') return res.status(200).json({ ok: true, skipped: true });

  try {
    /* cegah data ganda kalau Saweria mengirim ulang */
    const dup = await redis([['SET', 'sw:' + b.id, '1', 'NX', 'EX', '2592000']]);
    if (dup[0].result !== 'OK') return res.status(200).json({ ok: true, dup: true });

    const item = {
      name: clean(b.donator_name, 40) || 'Anonim',
      amount: Math.round(Number(b.amount_raw)) || 0,
      message: clean(b.message, 140),
      at: b.created_at || new Date().toISOString()
    };
    await redis([['LPUSH', 'sw:list', JSON.stringify(item)], ['LTRIM', 'sw:list', '0', '299']]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
};
