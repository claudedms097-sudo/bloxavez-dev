/* ===== PENGATURAN UTAMA, EDIT FILE INI ===== */
var CONFIG = {
  // Link invite server Discord, atau link profil Discord kamu
  discordInvite: 'https://discord.gg/aUrFAbsKJ',

  // Link logo (persegi tidak masalah, otomatis dipotong jadi lingkaran)
  logo: 'Bloxavez Metallic Development Logo.png',

  // API key Google Drive agar video di folder tampil otomatis. Kosongkan ('') untuk pakai tampilan folder biasa.
  driveApiKey: 'AIzaSyCuNEAA2fxm45NUlqlcT9a11yf0oGt9z9I',

  // Order dikirim lewat server. Webhook Discord disimpan di server, bukan di file ini.
  orderApi: '/api/order',

  // Di HP, video preview main otomatis saat kartu ada di tengah layar
  mobileAutoplay: true,

  // OPSIONAL: Google OAuth Client ID (Web) supaya pengunjung bisa memilih "Masuk dengan Google".
  // Kalau diisi, nama + email + foto Google pengunjung tampil di dashboard owner (hanya jika pengunjung setuju).
  // Kosongkan ('') untuk mematikan. Client ID yang sama juga harus diisi di Vercel sebagai GOOGLE_CLIENT_ID.
  googleClientId: '430197702749-m78glern7694v2b5c0ku81ehk7ejer82.apps.googleusercontent.com'
};
