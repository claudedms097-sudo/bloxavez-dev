// ISI PORTOFOLIO KAMU. Edit file ini saja, lalu push ke GitHub.
// File ini hanya dibaca server (api/portfolio.js) dan hanya dikirim ke akun owner,
// jadi pengunjung lain tidak bisa melihat isinya sebelum kamu buka ke publik.
//
// Teks bertanda "GANTI:" adalah contoh. Hapus bagian yang tidak perlu (array boleh kosong []).
module.exports = {
  name: 'ARDHES',
  alias: 'BLOXAVEZ DEV',
  role: 'Roblox Developer',
  tagline: 'Sistem game, UI, dan cinematic yang dibangun rapi, dikerjakan satu orang dari awal sampai selesai.',
  status: 'Terbuka untuk order',
  location: 'Indonesia',
  since: 2022, // GANTI: tahun mulai jadi developer, dipakai untuk "tahun pengalaman"

  about: [
    'Aku Roblox developer yang fokus pada sistem game siap pakai: fishing, mining, gacha, club kit, lighting, sampai kontrol kamera sinematik.',
    'Setiap sistem dibuat modular, punya panel admin, dan menyimpan data dengan aman, jadi mudah dikembangkan oleh pemilik map.'
  ],

  // Bidang yang dikuasai
  fields: [
    { title: 'Sistem game', desc: 'Fishing, mining, gacha, ekonomi, shop, quest, dan penyimpanan data permanen yang aman.', tags: ['Luau', 'DataStore', 'Remote'] },
    { title: 'UI dan UX', desc: 'Antarmuka rapi di HP, tablet, dan PC, lengkap dengan animasi yang halus.', tags: ['UI Tween', 'Responsive', 'Mobile'] },
    { title: 'Cinematic', desc: 'Kamera sinematik, cutscene, dan urutan adegan untuk event dan konser.', tags: ['Camera', 'Cutscene', 'Animation'] },
    { title: 'Lighting dan show', desc: 'Show control, efek warna, mode audio-reactive, dan preset untuk club.', tags: ['Lighting', 'Audio', 'Effects'] },
    { title: 'Optimasi', desc: 'Merapikan script lambat dan sistem lama supaya ringan di perangkat murah.', tags: ['Profiling', 'Refactor', 'Memory'] }
  ],

  // Skill dan tools. level 0-100 (perkiraan jujur lebih baik daripada 100 semua)
  skills: [
    { group: 'Bahasa dan engine', items: [['Luau', 92], ['Roblox Studio', 94], ['OOP dan modul', 85], ['DataStore', 88]] },
    { group: 'Desain dan konten', items: [['UI/UX game', 86], ['Animasi dan tween', 82], ['Kamera sinematik', 84], ['Lighting', 80]] },
    { group: 'Alat bantu', items: [['Git dan GitHub', 70], ['Rojo / VS Code', 68], ['Figma', 60], ['Web (HTML, CSS, JS)', 65]] }
  ],

  // Pita skill yang berjalan di bawah hero
  ribbon: ['Luau', 'Roblox Studio', 'DataStore', 'UI/UX', 'Cinematic', 'Lighting', 'Gacha', 'Fishing', 'Mining', 'Club Kit', 'Optimasi', 'Remote Events'],

  education: [
    { title: 'GANTI: Nama sekolah / kampus', place: 'GANTI: Jurusan', period: '2021 - sekarang', note: 'GANTI: Catatan singkat, misalnya fokus pelajaran atau organisasi.' },
    { title: 'GANTI: Sekolah sebelumnya', place: 'GANTI: Jurusan', period: '2018 - 2021', note: '' }
  ],

  experience: [
    { title: 'Roblox Developer Freelance', place: 'BLOXAVEZ DEV', period: '2024 - sekarang', note: 'Menjual dan membuat sistem game siap pakai, menerima order custom lewat Discord.' },
    { title: 'GANTI: Pengalaman lain', place: 'GANTI: Tempat / komunitas', period: '2022 - 2024', note: 'GANTI: Apa yang dikerjakan di sana.' }
  ],

  // Sertifikat. image: nama file di folder assets/ (contoh 'assets/sertifikat-1.jpg'), boleh dikosongkan.
  certificates: [
    { title: 'GANTI: Nama sertifikat', issuer: 'GANTI: Penerbit', date: '2025', image: '', url: '' },
    { title: 'GANTI: Nama sertifikat kedua', issuer: 'GANTI: Penerbit', date: '2024', image: '', url: '' },
    { title: 'GANTI: Nama sertifikat ketiga', issuer: 'GANTI: Penerbit', date: '2023', image: '', url: '' }
  ],

  // Tombol kontak. Discord otomatis diambil dari js/config.js
  links: [
    { label: 'Saweria', url: 'https://saweria.co/BloxavezDev' }
  ]
};
