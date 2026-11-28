// Halaman "Portofolio Developer" masih PRIVAT: hanya akun owner yang dapat datanya.
// Isi portofolio ada di api/_portfolio.js (tidak pernah ikut terkirim ke pengunjung lain).
// Untuk membuka ke publik nanti: Vercel > Settings > Environment Variables > PORTFOLIO_PUBLIC = 1, lalu redeploy.
const L = require('./_lib');
const DATA = require('./_portfolio');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  const open = process.env.PORTFOLIO_PUBLIC === '1';
  if (!open && !L.isOwner(L.user(req))) return res.status(200).json({ ok: false }); // bukan owner: tanpa data
  res.status(200).json({ ok: true, public: open, data: DATA });
};
