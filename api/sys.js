// Monitor System.
//   POST /api/sys?a=ping   dari script Roblox (pakai license key), tanpa login
//   GET  /api/sys          owner: ringkasan semua map, server, pemain
//   POST /api/sys          owner: { action:'create'|'toggle'|'delete', ... } untuk license
const crypto = require('crypto');
const redis = require('./_redis');
const L = require('./_lib');

const TTL = 150, DAY = 864e5, BUCKET = 18e5;
const num = (v, m) => Math.max(0, Math.min(m, Math.round(Number(v) || 0)));
const txt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const jp = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };
const res_ = (r) => r.map((x) => x.result);

// info map dari API publik Roblox (hanya bisa dari server, tidak dari dalam game)
async function enrich(unis) {
  const u = [...new Set(unis.filter(Boolean))].slice(0, 30);
  if (!u.length) return {};
  const get = (url) => fetch(url, { signal: AbortSignal.timeout(4000) }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  const [g, t] = await Promise.all([
    get('https://games.roblox.com/v1/games?universeIds=' + u.join(',')),
    get('https://thumbnails.roblox.com/v1/games/icons?universeIds=' + u.join(',') + '&size=256x256&format=Png&isCircular=false')
  ]);
  const icon = {}; (t.data || []).forEach((x) => { icon[x.targetId] = x.imageUrl; });
  const out = {};
  (g.data || []).forEach((x) => {
    out[x.id] = { name: x.name, owner: x.creator ? { id: x.creator.id, name: x.creator.name, type: x.creator.type } : null,
      playing: x.playing, visits: x.visits, fav: x.favoritedCount, max: x.maxPlayers, created: x.created, updated: x.updated, icon: icon[x.id] || '' };
  });
  return out;
}

async function ping(req, res) {
  const b = L.body(req), key = txt(b.key, 60), now = Date.now();
  const placeId = num(b.placeId, 1e13), jobId = txt(b.jobId, 64);
  if (!key || !placeId || !jobId) return res.status(400).json({ ok: false });
  if (await L.hit('rl:ping:' + L.ip(req), 60) > 120) return res.status(429).json({ ok: false });

  const lic = jp((await redis([['HGET', 'lics', key]]))[0].result);
  if (!lic || (lic.places && lic.places.length && !lic.places.includes(placeId))) {
    // key salah atau dipakai di map yang tidak diizinkan: catat sebagai peringatan
    await redis([['ZADD', 'bad', String(now), JSON.stringify({ t: now, p: placeId, k: key.slice(0, 8), r: lic ? 'place' : 'key', n: txt(b.mapName, 60) })], ['ZREMRANGEBYRANK', 'bad', '0', '-101']]);
    return res.status(403).json({ ok: false });
  }
  if (lic.off) return res.json({ ok: true, kill: true });
  const sys = lic.sys;
  if (b.event === 'stop') { await redis([['DEL', 'srv:' + sys + ':' + jobId], ['ZREM', 'act:' + sys, placeId + ':' + jobId]]); return res.json({ ok: true }); }

  const players = (Array.isArray(b.players) ? b.players : []).slice(0, 60).map((p) => ({ id: num(p && p.id, 1e13), n: txt(p && p.n, 24) }));
  const srv = { p: placeId, sys, ver: txt(b.ver, 16), n: players.length, max: num(b.max, 500), priv: !!b.isPrivate, pl: players, at: now, up: num(b.uptime, 1e8) };
  const bk = Math.floor(now / BUCKET), mk = 'map:' + placeId;
  const r = await redis([
    ['SET', 'srv:' + sys + ':' + jobId, JSON.stringify(srv), 'EX', String(TTL)],
    ['ZADD', 'act:' + sys, String(now), placeId + ':' + jobId],
    ['HSETNX', mk, 'first', String(now)],
    ['HSET', mk, 'name', txt(b.mapName, 80), 'uni', String(num(b.universeId, 1e13)), 'cid', String(num(b.creatorId, 1e13)), 'ct', txt(b.creatorType, 8), 'last', String(now), 'v:' + sys, srv.ver, 'c:' + sys, lic.client || ''],
    ['ZADD', 'seen', String(now), String(placeId)],
    ['ZADD', 'peak', 'GT', String(players.length), String(placeId)],
    ['HSET', 'pb:' + bk, jobId, placeId + ':' + players.length],
    ['EXPIRE', 'pb:' + bk, '93600']
  ]);
  if (r[2].result) await redis([['ZADD', 'fresh', String(now), String(placeId)]]); // map baru pertama kali terlihat
  return res.json({ ok: true, kill: false, every: 60 });
}

async function overview(res) {
  const now = Date.now(), cut = now - TTL * 1000, cur = Math.floor(now / BUCKET), bks = [];
  for (let i = 47; i >= 0; i--) bks.push(cur - i);
  const a = res_(await redis([
    ['HGETALL', 'lics'], ['ZRANGEBYSCORE', 'seen', String(now - 7 * DAY), '+inf'], ['ZRANGE', 'bad', '0', '-1'],
    ['ZRANGEBYSCORE', 'fresh', String(now - DAY), '+inf'], ['ZRANGE', 'peak', '0', '-1', 'WITHSCORES'],
    ...bks.map((k) => ['HVALS', 'pb:' + k])
  ]));
  const lics = [];
  for (let i = 0; i < (a[0] || []).length; i += 2) { const o = jp(a[0][i + 1]); if (o) lics.push(Object.assign({ key: a[0][i] }, o)); }
  const sysIds = [...new Set(lics.map((l) => l.sys))], places = a[1] || [], peak = {};
  for (let i = 0; i < (a[4] || []).length; i += 2) peak[a[4][i]] = Number(a[4][i + 1]);
  const hist = bks.map((k, i) => { const v = (a[5 + i] || []).map((s) => s.split(':')); return { t: k * BUCKET, players: v.reduce((s, x) => s + Number(x[1]), 0), maps: new Set(v.map((x) => x[0])).size }; });

  const b = res_(await redis([
    ...sysIds.flatMap((s) => [['ZREMRANGEBYSCORE', 'act:' + s, '0', String(cut)], ['ZRANGE', 'act:' + s, '0', '-1']]),
    ...places.map((p) => ['HGETALL', 'map:' + p])
  ]));
  const act = []; sysIds.forEach((s, i) => (b[i * 2 + 1] || []).forEach((m) => act.push([s, m])));
  const maps = {};
  places.forEach((p, i) => { const f = b[sysIds.length * 2 + i] || [], h = {}; for (let j = 0; j < f.length; j += 2) h[f[j]] = f[j + 1]; maps[p] = h; });
  const sv = act.length ? res_(await redis([['MGET', ...act.map((x) => 'srv:' + x[0] + ':' + x[1].split(':')[1])]]))[0] : [];

  // perbarui info Roblox yang sudah lebih dari 10 menit (maks 20 map per permintaan)
  const stale = places.filter((p) => !maps[p].rbx || now - Number(maps[p].rbxAt || 0) > 6e5).slice(0, 20);
  if (stale.length) {
    const info = await enrich(stale.map((p) => Number(maps[p].uni)));
    const w = [];
    stale.forEach((p) => { const r = info[maps[p].uni]; if (r) { maps[p].rbx = JSON.stringify(r); maps[p].rbxAt = String(now); w.push(['HSET', 'map:' + p, 'rbx', maps[p].rbx, 'rbxAt', String(now)]); } });
    if (w.length) await redis(w);
  }

  const servers = {};
  act.forEach((x, i) => { const o = jp(sv[i]); if (o) (servers[o.p] = servers[o.p] || []).push(Object.assign({ jobId: x[1].split(':')[1] }, o)); });
  const out = places.map((p) => {
    const h = maps[p], r = jp(h.rbx), sl = servers[p] || [];
    const systems = Object.keys(h).filter((k) => k.startsWith('v:')).map((k) => ({ id: k.slice(2), ver: h[k], client: h['c:' + k.slice(2)] || '' }));
    return { id: Number(p), uni: Number(h.uni) || 0, name: (r && r.name) || h.name || 'Map ' + p,
      owner: (r && r.owner) || { id: Number(h.cid) || 0, name: '', type: h.ct || 'User' }, icon: (r && r.icon) || '', rbx: r,
      first: Number(h.first) || 0, last: Number(h.last) || 0, peak: peak[p] || 0, systems, servers: sl, online: sl.length > 0 };
  });
  res.json({ ok: true, now, lics, maps: out, hist, bad: (a[2] || []).map(jp).filter(Boolean).reverse(), fresh: (a[3] || []).map(Number) });
}

async function admin(req, res) {
  const b = L.body(req);
  if (b.action === 'create') {
    const sys = txt(b.sys, 30).toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!sys) return res.status(400).json({ ok: false, error: 'ID system wajib diisi (huruf kecil, angka, - atau _).' });
    const key = ('BLX-' + crypto.randomBytes(8).toString('hex').toUpperCase().replace(/(.{4})/g, '$1-')).slice(0, -1);
    const places = String(b.places || '').split(/[\s,]+/).map(Number).filter((n) => n > 0);
    const rec = { sys, client: txt(b.client, 40), places, off: false, at: Date.now() };
    await redis([['HSET', 'lics', key, JSON.stringify(rec)]]);
    return res.json({ ok: true, key, rec });
  }
  const key = txt(b.key, 60);
  if (!key) return res.status(400).json({ ok: false });
  if (b.action === 'delete') { await redis([['HDEL', 'lics', key]]); return res.json({ ok: true }); }
  if (b.action === 'toggle') {
    const rec = jp((await redis([['HGET', 'lics', key]]))[0].result);
    if (!rec) return res.status(404).json({ ok: false });
    rec.off = !!b.off; await redis([['HSET', 'lics', key, JSON.stringify(rec)]]);
    return res.json({ ok: true });
  }
  res.status(400).json({ ok: false });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.query && req.query.a === 'ping') return req.method === 'POST' ? ping(req, res) : res.status(405).json({ ok: false });
    const u = L.user(req);
    if (!u) return res.status(401).json({ ok: false });
    if (!L.isOwner(u)) return res.status(403).json({ ok: false });
    if (req.method === 'GET') return await overview(res);
    if (req.method === 'POST') return await admin(req, res);
    res.status(405).json({ ok: false });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false }); }
};
