/* ===== DAFTAR PROJECT, EDIT FILE INI =====
   Tiap project:
     title : judul
     cat   : kategori
     year  : tahun
     desc  : deskripsi
     media : daftar foto/video
             { t:'img',   src:'assets/nama-foto.jpg' }
             { t:'video', src:'assets/nama-video.mp4' }
             src dikosongkan ('') = tampil kotak placeholder orange
   Media pertama dipakai juga untuk cuplikan saat hover.
   Untuk menambah project, salin satu blok { ... }, lalu beri koma di antaranya. */
var WORKS = [
  {
    title: 'Fishing system',
    cat: 'Sistem game',
    year: 2026,
    desc: 'Sistem memancing lengkap: level dan XP, luck, hotspot, bobber, umpan, dan pasar harga ikan yang bergerak.',
    media: [ { t:'img', src:'' }, { t:'video', src:'' } ]
  },
  {
    title: 'Mining game',
    cat: 'Game penuh',
    year: 2026,
    desc: 'Game mining yang dibuat dari nol, dengan sistem ore, pickaxe, index koleksi, dan toko.',
    media: [ { t:'img', src:'' } ]
  },
  {
    title: 'Breaking news',
    cat: 'Cinematic',
    year: 2026,
    desc: 'Sinematik berita yang muncul saat ada donasi besar, lengkap dengan kamera dan animasi UI.',
    media: [ { t:'video', src:'' } ]
  },
  {
    title: 'Donation and leaderboard',
    cat: 'UI dan sistem',
    year: 2026,
    desc: 'Sistem donasi Robux dan Saweria dengan podium top 3, notifikasi, dan leaderboard di dunia game.',
    media: [ { t:'img', src:'' } ]
  }
];
