// Vercel Serverless Function: menerima order dari web lalu mengirimnya ke DM Discord pemilik.
// Token bot TIDAK boleh ditulis di sini. Isi lewat Vercel > Settings > Environment Variables:
//   DISCORD_BOT_TOKEN  = token bot
//   DISCORD_OWNER_ID   = ID Discord kamu (angka)

const API = 'https://discord.com/api/v10';
let dmChannel = null;
const hits = new Map();

function clip(t, n) {
  t = String(t == null ? '' : t).trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 500) hits.clear();
  return arr.length > 5; // maksimal 5 order per 10 menit per IP
}

async function discord(path, body, token) {
  const r = await fetch(API + path, {
    method: 'POST',
    headers: { Authorization: 'Bot ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  let json = null;
  try { json = await r.json(); } catch (e) {}
  return { ok: r.ok, status: r.status, json };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

  const token = process.env.DISCORD_BOT_TOKEN;
  const owner = process.env.DISCORD_OWNER_ID;
  if (!token || !owner) return res.status(500).json({ ok: false, error: 'not_configured' });

  // hanya terima dari web ini sendiri
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) return res.status(403).json({ ok: false, error: 'origin' });
    } catch (e) { return res.status(403).json({ ok: false, error: 'origin' }); }
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'rate_limit' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  const nama = clip(b.nama, 200), user = clip(b.discord, 100), desc = clip(b.desc, 1000);
  if (!nama || !user || !desc) return res.status(400).json({ ok: false, error: 'invalid' });

  const id = 'BLX-' + Date.now().toString(36).toUpperCase().slice(-5);
  const unix = Math.floor(Date.now() / 1000);
  const message = {
    allowed_mentions: { parse: [] },
    embeds: [{
      title: 'Order baru ' + id,
      color: 16739347,
      fields: [
        { name: 'Nama', value: nama, inline: true },
        { name: 'Username Discord', value: user, inline: true },
        { name: 'Waktu order', value: '<t:' + unix + ':F>\n<t:' + unix + ':R>' },
        { name: 'Layanan', value: clip(b.svc, 200) || '-', inline: true },
        { name: 'Budget', value: clip(b.budget, 100) || '-', inline: true },
        { name: 'Deadline', value: clip(b.deadline, 100) || '-', inline: true },
        { name: 'Deskripsi project', value: desc }
      ],
      footer: { text: 'BLOXAVEZ DEV' },
      timestamp: new Date().toISOString()
    }]
  };

  try {
    if (!dmChannel) {
      const c = await discord('/users/@me/channels', { recipient_id: owner }, token);
      if (!c.ok || !c.json || !c.json.id) {
        console.error('DM channel gagal', c.status, c.json && c.json.code);
        return res.status(502).json({ ok: false, error: 'dm_failed' });
      }
      dmChannel = c.json.id;
    }
    let m = await discord('/channels/' + dmChannel + '/messages', message, token);
    if (!m.ok && m.status === 404) { dmChannel = null; }
    if (!m.ok) {
      console.error('Kirim DM gagal', m.status, m.json && m.json.code);
      return res.status(502).json({ ok: false, error: 'send_failed' });
    }
    return res.status(200).json({ ok: true, id });
  } catch (e) {
    console.error('Error', e && e.message);
    return res.status(502).json({ ok: false, error: 'network' });
  }
};
