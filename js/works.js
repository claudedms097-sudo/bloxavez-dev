/* ===== DAFTAR PROJECT, EDIT FILE INI =====
   Tiap project:
     title   : judul
     cat     : kategori (dipakai juga untuk tombol filter)
     year    : tahun
     desc    : deskripsi
     thumb   : link gambar thumbnail kartu (opsional). Kosong = pakai gambar pertama dari folder Drive
     preview : link video langsung (.mp4) yang diputar saat kursor di atas kartu (opsional).
               Kosong = pakai video pertama dari folder Drive. Disarankan mp4 pendek 5 sampai 10 detik
     drive   : ID folder Google Drive berisi video/foto showcase (opsional)
               ID = teks setelah /folders/ pada link folder, sebelum tanda ?
     media   : foto/video manual (opsional), contoh
               { t:'img',   src:'assets/foto.jpg' }
               { t:'video', src:'assets/video.mp4' }
   Folder Drive harus dibagikan sebagai "Siapa saja yang memiliki link: Viewer".
   Untuk menambah project, salin satu blok { ... }, lalu beri koma di antaranya. */
var WORKS = [
  { title: 'Fishing System V1', cat: 'Sistem game', year: 2026,
    desc: 'Sistem memancing lengkap: casting dengan power bar, minigame, auto fishing, rod shop, buff luck lintas server, panel admin, dan penyimpanan data permanen.',
    thumb: 'https://i.postimg.cc/bwVwjFNB/FISHING-V1.png', preview: '',
    drive: '1zQt4kA7YOXftR7-COKJ5k7SVAPEZ5xdR' },
  { title: 'Advanced Mining System', cat: 'Sistem game', year: 2026,
    desc: 'Sistem mining dengan minigame tap-timing, luck dan buff, mutasi ore langka, panel admin, inventory, dan efek visual.',
    thumb: 'https://i.postimg.cc/QM5Gn6Bf/Chat-GPT-Image-Aug-24-2026-02-56-40-AM.png', preview: '',
    drive: '1_YxHdHNLHf8fum_L7J64tRhxZNVi-pyY' },
  { title: 'Avxsed Pet System', cat: 'Sistem game', year: 2026,
    desc: 'Gacha pet berbasis capsule dengan reveal sinematik, rarity berbobot 7 tingkat, koleksi pet, dan pet yang mengikuti pemain.',
    thumb: 'https://i.postimg.cc/pXGH95by/Chat-GPT-Image-Sep-26-2026-10-36-48-AM.png', preview: '',
    drive: '1oDTzApDbWXWQFZO8UIr52H55cOoF_NlB' },
  { title: 'MOSC Kit V1', cat: 'Framework club', year: 2026,
    desc: 'Paket framework club dan hangout: music, dance, donasi, Saweria, transfer Robux, leaderboard, kamera sinematik, VIP, dan server list dalam satu paket.',
    thumb: 'https://i.postimg.cc/mDvcWpjv/Chat-GPT-Image-Jul-9-2026-04-01-24-AM.png', preview: '',
    drive: '13thOR4xAaiUxeSSJ5fefRW1_-L8CdZlv' },
  { title: 'Avez Glight V1.2', cat: 'Lighting', year: 2026,
    desc: 'Sistem lighting dan show control untuk club dan konser: gerakan pan tilt, efek warna, mode audio-reactive, preset, dan panel kontrol modern.',
    thumb: 'https://i.postimg.cc/vm1H8L4n/Chat-GPT-Image-Sep-8-2026-11-19-35-PM.png', preview: '',
    drive: '1JB-YOUP8WTncpK04E8TBLc1xOTBtJdcL' },
  { title: 'Ultimate Camera Cinematic', cat: 'Cinematic', year: 2026,
    desc: 'Kontrol kamera sinematik dengan preset, efek handheld, dan pengaturan real-time. Cocok untuk event, konser, dan photo spot.',
    thumb: 'https://i.postimg.cc/Yq3SdScv/Chat-GPT-Image-Aug-15-2026-04-03-04-AM.png', preview: '',
    drive: '1_vvkzCW-lvtFsAPzORY_QgCQ9hx5swNt' },
  { title: 'Global Announcement System', cat: 'Sistem staff', year: 2026,
    desc: 'Pengumuman per server atau lintas server dengan 3 gaya tampilan, izin berdasarkan role, filter teks, dan animasi halus.',
    thumb: 'https://i.postimg.cc/j5mfdSqs/download-(3).webp', preview: '',
    drive: '1Uaj10F3Zx5xUtpe9enMh1u3nQs62Caxo' },
  { title: 'Bartender System', cat: 'Roleplay', year: 2026,
    desc: 'Menu minuman interaktif dengan kepemilikan permanen, minuman edisi terbatas, rarity, dan efek mabuk berupa blur, color correction, dan depth of field.',
    thumb: 'https://i.postimg.cc/0N3j7XTv/download-(2).webp', preview: '',
    drive: '1EpPrquwDoy17f-0e416UoaGD7NXUp31L' },
  { title: 'Balap Karung', cat: 'Minigame', year: 2026,
    desc: 'Minigame balap karung lengkap: countdown, deteksi finish, skin karung, toko, reward koin, leaderboard, dan map yang bisa diedit.',
    thumb: 'https://i.postimg.cc/2y9K5vqK/Chat-GPT-Image-May-20-2026-03-24-22-AM.png', preview: '',
    drive: '16ac3kUOkfiidxMWVrbVN5UjklIXjMPJk' },
  { title: 'Daily Notes Board', cat: 'Sistem sosial', year: 2026,
    desc: 'Dinding sticky notes interaktif: pemain menulis catatan lewat ProximityPrompt, bisa dipreview, dan diberi reaksi emoji. Ada filter teks dan batas harian.',
    thumb: 'https://i.postimg.cc/j5F5QgBD/Notes-Board-System-V1.png', preview: '',
    drive: '1_4-X8WBRBSog4ZlIO3y5hFlyeEhgdZkb' },
  { title: 'Trending Dance Pack', cat: 'Animasi', year: 2026,
    desc: 'Tiga animasi dance yang sedang tren: Brazil Dance, Kicau Mania, dan Thousand Years. Ringan dan mudah diganti ID animasinya.',
    thumb: 'https://i.postimg.cc/gkJ9PcwC/download-(4).webp', preview: '',
    drive: '1kBAD0PfqVd1X0RDa8zcw2zlMjgpmjyZA' }
];
