const crypto = require('crypto');
const redis = require('./_redis');
const SECRET = process.env.AUTH_SECRET || '';
const b64 = (b) => Buffer.from(b).toString('base64url');

exports.ip = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
exports.body = (req) => { let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } } return b || {}; };

exports.hash = (pw) => {
  const salt = crypto.randomBytes(16);
  return salt.toString('hex') + ':' + crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
};
exports.verify = (pw, stored) => {
  const [s, h] = String(stored || '').split(':');
  if (!s || !h) return false;
  const a = crypto.scryptSync(pw, Buffer.from(s, 'hex'), 64, { N: 16384, r: 8, p: 1 });
  const b = Buffer.from(h, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
exports.sign = (u) => {
  if (SECRET.length < 32) throw new Error('AUTH_SECRET belum diisi (min 32 karakter)');
  const p = b64(JSON.stringify({ u, exp: Date.now() + 7 * 864e5 }));
  return p + '.' + crypto.createHmac('sha256', SECRET).update(p).digest('base64url');
};
exports.user = (req) => {
  const t = String(req.headers.authorization || '').replace(/^Bearer /, '');
  const [p, s] = t.split('.');
  if (!p || !s || SECRET.length < 32) return null;
  const want = crypto.createHmac('sha256', SECRET).update(p).digest('base64url');
  if (s.length !== want.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want))) return null;
  try { const d = JSON.parse(Buffer.from(p, 'base64url')); return d.exp > Date.now() ? d.u : null; } catch (e) { return null; }
};
exports.isOwner = (u) => !!u && u === String(process.env.OWNER_USERNAME || '').toLowerCase();

// penghitung dengan kedaluwarsa; dipakai untuk anti brute force
exports.hit = async (key, ttl) => {
  const r = await redis([['INCR', key], ['EXPIRE', key, String(ttl), 'NX']]);
  return Number(r[0].result);
};
exports.count = async (key) => Number((await redis([['GET', key]]))[0].result || 0);
exports.clear = (keys) => redis(keys.map((k) => ['DEL', k]));
