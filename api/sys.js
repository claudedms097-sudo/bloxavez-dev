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

// semua pemanggilan API publik Roblox hanya bisa dari server (tidak dari dalam game)
const get = (url, opt) => fetch(url, Object.assign({ signal: AbortSignal.timeout(4000) }, opt)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

// foto profil user / ikon group, di-cache di Redis (hash "av") selama 7 hari
async function faces(users, groups) {
  const ks = [...new Set([...users.map((i) => 'u:' + i), ...groups.map((i) => 'g:' + i)])].slice(0, 100);
  if (!ks.length) return {};
  let c = []; try { c = (await redis([['HMGET', 'av', ...ks]]))[0].result || []; } catch (e) {}
  const out = {}, miss = [];
  ks.forEach((k, i) => (c[i] ? (out[k] = c[i]) : miss.push(k)));
  if (miss.length) {
    const U = miss.filter((k) => k[0] === 'u').map((k) => k.slice(2)), G = miss.filter((k) => k[0] === 'g').map((k) => k.slice(2));
    const [a, b] = await Promise.all([
      U.length ? get('https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=' + U.join(',') + '&size=150x150&format=Png&isCircular=false') : {},
      G.length ? get('https://thumbnails.roblox.com/v1/groups/icons?groupIds=' + G.join(',') + '&size=150x150&format=Png&isCircular=false') : {}
    ]);
    const w = [];
    (a.data || []).forEach((x) => { if (x.imageUrl && x.state === 'Completed') { out['u:' + x.targetId] = x.imageUrl; w.push('u:' + x.targetId, x.imageUrl); } });
    (b.data || []).forEach((x) => { if (x.imageUrl && x.state === 'Completed') { out['g:' + x.targetId] = x.imageUrl; w.push('g:' + x.targetId, x.imageUrl); } });
    if (w.length) { try { await redis([['HSET', 'av', ...w], ['EXPIRE', 'av', '604800']]); } catch (e) {} }
  }
  return out;
}

// info map: nama, owner, statistik, ikon, gambar sampul
async function enrich(unis) {
  const u = [...new Set(unis.filter(Boolean))].slice(0, 30);
  if (!u.length) return {};
  const ids = u.join(',');
  const [g, t, cv] = await Promise.all([
    get('https://games.roblox.com/v1/games?universeIds=' + ids),
    get('https://thumbnails.roblox.com/v1/games/icons?universeIds=' + ids + '&size=256x256&format=Png&isCircular=false'),
    get('https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=' + ids + '&countPerUniverse=1&size=768x432&format=Png&isCircular=false')
  ]);
  const icon = {}, cover = {};
  (t.data || []).forEach((x) => { icon[x.targetId] = x.imageUrl; });
  (cv.data || []).forEach((x) => { const h = x.thumbnails && x.thumbnails[0]; if (h && h.state === 'Completed') cover[x.universeId] = h.imageUrl; });
  const cr = (g.data || []).map((x) => x.creator).filter(Boolean);
  const fc = await faces(cr.filter((c) => c.type !== 'Group').map((c) => c.id), cr.filter((c) => c.type === 'Group').map((c) => c.id));
  const out = {};
  (g.data || []).forEach((x) => {
    const c = x.creator;
    out[x.id] = { pid: x.rootPlaceId, name: x.name, owner: c ? { id: c.id, name: c.name, type: c.type, img: fc[(c.type === 'Group' ? 'g:' : 'u:') + c.id] || '' } : null,
      playing: x.playing, visits: x.visits, fav: x.favoritedCount, max: x.maxPlayers, created: x.created, updated: x.updated, icon: icon[x.id] || '', cover: cover[x.id] || '' };
  });
  return out;
}

// sama seperti enrich(), tapi hasilnya di-cache 10 menit di Redis (hash "rbxc") supaya dashboard tetap ringan
async function enrichCached(unis) {
  const u = [...new Set(unis.filter(Boolean))].slice(0, 20);
  if (!u.length) return {};
  let c = []; try { c = (await redis([['HMGET', 'rbxc', ...u.map(String)]]))[0].result || []; } catch (e) {}
  const out = {}, miss = [];
  u.forEach((id, i) => { const o = jp(c[i]); if (o && Date.now() - o.at < 6e5) out[id] = o.d; else miss.push(id); });
  if (miss.length) {
    const info = await enrich(miss), w = [];
    Object.keys(info).forEach((k) => { out[k] = info[k]; w.push(k, JSON.stringify({ at: Date.now(), d: info[k] })); });
    if (w.length) { try { await redis([['HSET', 'rbxc', ...w], ['EXPIRE', 'rbxc', '3600']]); } catch (e) {} }
  }
  return out;
}

async function ping(req, res) {
  const b = L.body(req), key = txt(b.key, 60), now = Date.now();
  const placeId = num(b.placeId, 1e13), jobId = txt(b.jobId, 64);
  if (!key || !placeId || !jobId) return res.status(400).json({ ok: false });
  if (await L.hit('rl:ping:' + L.ip(req), 60) > 120) return res.status(429).json({ ok: false });

  const lic = jp((await redis([['HGET', 'lics', key]]))[0].result);
  // license terikat ke owner/creator game (ID dari game.CreatorId), PlaceId hanya pembatas tambahan
  const cid = num(b.creatorId, 1e13), ct = txt(b.creatorType, 8);
  let why = '';
  if (!lic) why = 'key';
  else if (lic.ownerId && (cid !== lic.ownerId || (lic.ownerType && ct !== lic.ownerType))) why = 'owner';
  else if (lic.places && lic.places.length && !lic.places.includes(placeId)) why = 'place';
  if (why) {
    // simpan detail server pelanggar supaya bisa dibuka seperti map aktif di dashboard
    const bpl = (Array.isArray(b.players) ? b.players : []).slice(0, 30).map((p) => ({ id: num(p && p.id, 1e13), n: txt(p && p.n, 24) }));
    const rec = { t: now, p: placeId, c: cid, ct, k: key.slice(0, 8), r: why, n: txt(b.mapName, 60), u: num(b.universeId, 1e13), j: jobId,
      cnt: Math.max(bpl.length, num(b.count, 500)), max: num(b.max, 500), priv: !!b.isPrivate, ver: txt(b.ver, 16), up: num(b.uptime, 1e8), pl: bpl };
    await redis([['ZADD', 'bad', String(now), JSON.stringify(rec)], ['ZREMRANGEBYRANK', 'bad', '0', '-301']]);
    return res.status(403).json({ ok: false });
  }
  if (lic.off) return res.json({ ok: true, kill: true });
  const sys = lic.sys;
  if (b.event === 'stop') { await redis([['DEL', 'srv:' + sys + ':' + jobId], ['ZREM', 'act:' + sys, placeId + ':' + jobId]]); return res.json({ ok: true }); }

  const players = (Array.isArray(b.players) ? b.players : []).slice(0, 60).map((p) => ({ id: num(p && p.id, 1e13), n: txt(p && p.n, 24) }));
  const cnt = Math.max(players.length, num(b.count, 500)); // jumlah pemain tetap terhitung walau nama tidak dikirim
  const srv = { p: placeId, sys, ver: txt(b.ver, 16), n: cnt, max: num(b.max, 500), priv: !!b.isPrivate, pl: players, at: now, up: num(b.uptime, 1e8) };
  const bk = Math.floor(now / BUCKET), mk = 'map:' + placeId;
  const r = await redis([
    ['SET', 'srv:' + sys + ':' + jobId, JSON.stringify(srv), 'EX', String(TTL)],
    ['ZADD', 'act:' + sys, String(now), placeId + ':' + jobId],
    ['HSETNX', mk, 'first', String(now)],
    ['HSET', mk, 'name', txt(b.mapName, 80), 'uni', String(num(b.universeId, 1e13)), 'cid', String(num(b.creatorId, 1e13)), 'ct', txt(b.creatorType, 8), 'last', String(now), 'v:' + sys, srv.ver, 'c:' + sys, lic.client || ''],
    ['ZADD', 'seen', String(now), String(placeId)],
    ['ZADD', 'peak', 'GT', String(cnt), String(placeId)],
    ['HSET', 'pb:' + bk, jobId, placeId + ':' + cnt],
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
  // foto pemain dan pemilik license
  const pu = [];
  Object.keys(servers).forEach((p) => servers[p].forEach((sv2) => sv2.pl.forEach((x) => { if (x.id && pu.indexOf(x.id) < 0) pu.push(x.id); })));
  const lu = lics.filter((l) => l.ownerId && l.ownerType !== 'Group').map((l) => l.ownerId), lg = lics.filter((l) => l.ownerId && l.ownerType === 'Group').map((l) => l.ownerId);
  const fc = await faces([...lu, ...pu.slice(0, 60)], lg);
  lics.forEach((l) => { if (l.ownerId) l.img = fc[(l.ownerType === 'Group' ? 'g:' : 'u:') + l.ownerId] || ''; });
  Object.keys(servers).forEach((p) => servers[p].forEach((sv2) => sv2.pl.forEach((x) => { x.img = fc['u:' + x.id] || ''; })));
  const out = places.map((p) => {
    const h = maps[p], r = jp(h.rbx), sl = servers[p] || [];
    const systems = Object.keys(h).filter((k) => k.startsWith('v:')).map((k) => ({ id: k.slice(2), ver: h[k], client: h['c:' + k.slice(2)] || '' }));
    return { id: Number(p), uni: Number(h.uni) || 0, name: (r && r.name) || h.name || 'Map ' + p,
      owner: (r && r.owner) || { id: Number(h.cid) || 0, name: '', type: h.ct || 'User' }, icon: (r && r.icon) || '', cover: (r && r.cover) || '', rbx: r,
      first: Number(h.first) || 0, last: Number(h.last) || 0, peak: peak[p] || 0, systems, servers: sl, online: sl.length > 0 };
  });
  res.json({ ok: true, now, lics, maps: out, hist, bad: await violations(a[2] || [], lics, now), fresh: (a[3] || []).map(Number) });
}

// kelompokkan pelanggaran per map + license + alasan, lalu lengkapi dengan info map dari Roblox
async function violations(raw, lics, now) {
  const rows = raw.map(jp).filter(Boolean).reverse(), G = {};
  rows.forEach((x) => {
    const id = x.p + ':' + x.k + ':' + x.r, g = G[id] || (G[id] = { t: x.t, first: x.t, hits: 0, p: x.p, c: x.c, ct: x.ct || '', k: x.k, r: x.r, n: x.n, u: x.u || 0, peak: 0, srv: {} });
    g.hits++; g.first = Math.min(g.first, x.t); g.peak = Math.max(g.peak, x.cnt || 0);
    if (x.t >= g.t) { g.t = x.t; g.n = x.n || g.n; g.u = x.u || g.u; g.c = x.c; g.ct = x.ct || g.ct; }
    if (x.j && (!g.srv[x.j] || x.t >= g.srv[x.j].t)) g.srv[x.j] = x;
  });
  const gs = Object.keys(G).map((k) => G[k]).sort((a, b) => b.t - a.t).slice(0, 12);
  if (!gs.length) return [];
  let info = {}; try { info = await enrichCached(gs.map((g) => g.u)); } catch (e) {}
  const pu = [], cu = [], cg = [];
  gs.forEach((g) => {
    Object.keys(g.srv).forEach((j) => (g.srv[j].pl || []).forEach((q) => { if (q.id && pu.indexOf(q.id) < 0) pu.push(q.id); }));
    const o = info[g.u] && info[g.u].owner; if (!o && g.c) (g.ct === 'Group' ? cg : cu).push(g.c);
  });
  const fc = await faces([...cu, ...pu.slice(0, 40)], cg);
  return gs.map((g) => {
    const r = info[g.u] || null, o = (r && r.owner) || { id: g.c, name: '', type: g.ct === 'Group' ? 'Group' : 'User', img: fc[(g.ct === 'Group' ? 'g:' : 'u:') + g.c] || '' };
    const lic = lics.filter((l) => l.key.slice(0, 8) === g.k)[0] || null;
    const servers = Object.keys(g.srv).map((j) => g.srv[j]).filter((x) => now - x.t < 10 * 60 * 1000).map((x) => ({
      jobId: x.j, sys: lic ? lic.sys : '', ver: x.ver || '', n: x.cnt || 0, max: x.max || 0, priv: !!x.priv, at: x.t, up: x.up || 0, p: g.p,
      pl: (x.pl || []).map((q) => ({ id: q.id, n: q.n, img: fc['u:' + q.id] || '' }))
    }));
    return {
      t: g.t, first: g.first, hits: g.hits, p: g.p, c: g.c, k: g.k, r: g.r, n: g.n,
      lic: lic ? { key: lic.key, sys: lic.sys, client: lic.client || '', ownerId: lic.ownerId || 0, ownerName: lic.ownerName || '', ownerType: lic.ownerType || '', img: lic.img || '', off: !!lic.off } : null,
      map: { id: g.p, uni: g.u, name: (r && r.name) || g.n || 'Map ' + g.p, owner: o, icon: (r && r.icon) || '', cover: (r && r.cover) || '', rbx: r,
        first: g.first, last: g.t, peak: g.peak, systems: lic ? [{ id: lic.sys, ver: (servers[0] && servers[0].ver) || '', client: lic.client || '' }] : [],
        servers, online: now - g.t < TTL * 1000, violation: true }
    };
  });
}

async function admin(req, res) {
  const b = L.body(req);
  if (b.action === 'create') {
    const sys = txt(b.sys, 30).toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!sys) return res.status(400).json({ ok: false, error: 'ID system wajib diisi (huruf kecil, angka, - atau _).' });
    const ot = b.ownerType === 'Group' ? 'Group' : 'User', oi = txt(b.owner, 40);
    const places = String(b.places || '').split(/[\s,]+/).map(Number).filter((n) => n > 0);
    let ownerId = 0, ownerName = '';
    if (oi) {
      if (ot === 'Group') {
        if (!/^\d+$/.test(oi)) return res.status(400).json({ ok: false, error: 'Untuk group, isi ID group (angka).' });
        const g = await get('https://groups.roblox.com/v1/groups/' + oi);
        if (!g.id) return res.status(400).json({ ok: false, error: 'Group tidak ditemukan.' });
        ownerId = g.id; ownerName = g.name;
      } else if (/^\d+$/.test(oi)) {
        const u = await get('https://users.roblox.com/v1/users/' + oi);
        if (!u.id) return res.status(400).json({ ok: false, error: 'User ID tidak ditemukan.' });
        ownerId = u.id; ownerName = u.name;
      } else {
        const r = await get('https://users.roblox.com/v1/usernames/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ usernames: [oi], excludeBannedUsers: false }) });
        const u = r.data && r.data[0];
        if (!u) return res.status(400).json({ ok: false, error: 'Username tidak ditemukan.' });
        ownerId = u.id; ownerName = u.name;
      }
    }
    if (!ownerId && !places.length) return res.status(400).json({ ok: false, error: 'Isi username/ID owner game, atau minimal satu PlaceId.' });
    const key = ('BLX-' + crypto.randomBytes(8).toString('hex').toUpperCase().replace(/(.{4})/g, '$1-')).slice(0, -1);
    const rec = { sys, client: txt(b.client, 40), ownerId, ownerName, ownerType: ownerId ? ot : '', places, off: false, at: Date.now() };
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

// data contoh dengan gambar asli Roblox (game populer + akun publik), hanya untuk preview dashboard
async function demoData(res) {
  const info = await enrich([383310974, 1685831367, 994732206, 703124385, 245662005, 66654135, 3317771874, 5750914919]);
  const maps = Object.keys(info).map((k) => { const r = info[k]; return { uni: Number(k), id: r.pid, name: r.name, owner: r.owner || { id: 0, name: '', type: 'User', img: '' }, icon: r.icon, cover: r.cover,
    rbx: { playing: r.playing, visits: r.visits, fav: r.fav, max: r.max, created: r.created, updated: r.updated } }; }).filter((m) => m.id);
  const cand = [...new Set([...maps.filter((m) => m.owner.type === 'User' && m.owner.id).map((m) => m.owner.id), 1, 156, 261, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20])].slice(0, 40);
  const us = await get('https://users.roblox.com/v1/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userIds: cand, excludeBannedUsers: true }) });
  const fc = await faces((us.data || []).map((u) => u.id), []);
  const players = (us.data || []).filter((u) => fc['u:' + u.id]).map((u) => ({ id: u.id, n: u.name, img: fc['u:' + u.id] }));
  res.json({ ok: true, maps, players });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.query && req.query.a === 'ping') return req.method === 'POST' ? ping(req, res) : res.status(405).json({ ok: false });
    const u = L.user(req);
    if (!u) return res.status(401).json({ ok: false });
    if (!L.isOwner(u)) return res.status(403).json({ ok: false });
    if (req.method === 'GET' && req.query && req.query.a === 'demo') return await demoData(res);
    if (req.method === 'GET') return await overview(res);
    if (req.method === 'POST') return await admin(req, res);
    res.status(405).json({ ok: false });
  } catch (e) { console.error(e && e.message); res.status(500).json({ ok: false }); }
};
