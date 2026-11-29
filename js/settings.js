/* settings.js: tombol di ujung layar untuk ganti bahasa (ID / EN) dan tema (Gelap / Terang).
   Default: Indonesia + Gelap. Pilihan disimpan di browser.
   Terjemahan EN memakai kamus + pola; teks yang dibuat script belakangan ikut diterjemahkan otomatis. */
(function () {
  'use strict';
  var KL = 'bx_lang', KT = 'bx_theme';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  var lang = ls(KL) === 'en' ? 'en' : 'id';
  var theme = ls(KT) === 'light' ? 'light' : 'dark';
  var root = document.documentElement;

  /* ---------- tema ---------- */
  function applyTheme() {
    root.setAttribute('data-theme', theme);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = theme === 'light' ? '#f4f1ec' : '#07070a';
    root.style.colorScheme = theme;
  }
  applyTheme();

  /* ---------- kamus ID -> EN ---------- */
  var D = {
    /* navigasi + beranda */
    'Ke beranda': 'Go home', 'Navigasi utama': 'Main navigation', 'Project': 'Projects', 'Layanan': 'Services', 'Order': 'Order', 'QRIS': 'QRIS',
    'Terima order lewat Discord': 'Taking orders via Discord', 'Roblox developer.': 'Roblox developer.',
    'Sistem game, UI, dan cinematic yang dibangun rapi, dikerjakan satu orang dari awal sampai selesai.': 'Game systems, UI, and cinematics built cleanly, handled by one person from start to finish.',
    'Mulai order': 'Start an order', 'Lihat project': 'View projects', 'Dukung kami': 'Support us', 'Kategori': 'Categories', 'Developer': 'Developer', 'Semua': 'All',
    'Not for sale': 'Not for sale', 'Sistem spesial yang hanya ditampilkan di sini. Tidak dijual dan tidak bisa dibeli.': 'Special systems shown only here. Not for sale and cannot be purchased.',
    'Ketuk atau klik sebuah kartu untuk melihat foto, video, dan penjelasannya.': 'Tap or click a card to see its photos, video, and description.',
    'Yang bisa aku kerjakan': 'What I can build', 'Sistem game': 'Game systems', 'UI dan UX': 'UI and UX', 'Cinematic': 'Cinematic', 'Perbaikan dan optimasi': 'Fixes and optimization', 'Perbaikan': 'Fixes',
    'Fishing, mining, shop, quest, ekonomi, dan data store. Dibuat modular supaya mudah dikembangkan.': 'Fishing, mining, shop, quest, economy, and data store. Built modular so they are easy to extend.',
    'Tampilan rapi di laptop maupun HP, lengkap dengan animasi yang halus.': 'Clean layouts on laptop and phone, with smooth animations.',
    'Cutscene, kamera, dan urutan adegan untuk momen spesial di mapmu.': 'Cutscenes, cameras, and scene sequences for special moments in your map.',
    'Script lambat, bug, atau sistem lama yang perlu dirapikan.': 'Slow scripts, bugs, or old systems that need cleaning up.',
    'Punya ide untuk game-mu?': 'Got an idea for your game?',
    'Fitur': 'Features', 'Yang bisa kamu lakukan di sini': 'What you can do here', 'Semua fitur gratis dipakai. Cukup buat akun, lalu masuk kapan saja.': 'All features are free. Just create an account, then sign in anytime.',
    'Beli project': 'Buy a project', 'Pilih dari sistem game siap pakai, lihat berapa yang sudah terjual, lalu beli langsung.': 'Pick a ready-made game system, see how many were sold, then buy directly.',
    'Order custom': 'Custom order', 'Ceritakan kebutuhanmu. Data order tersimpan dan bisa dilihat lagi kapan saja.': 'Tell me what you need. Your order is saved and can be viewed anytime.',
    'Buat order': 'Create order', 'Pantau progress': 'Track progress', 'Lihat order sudah sampai mana, lengkap dengan persen dan catatan dari developer.': 'See how far your order has come, with percentage and notes from the developer.',
    'Cek progress': 'Check progress', 'Audio tools': 'Audio tools', 'Ubah pitch, bass, treble, reverb, dan echo. Ekspor ke WAV atau MP3. Diproses di perangkatmu.': 'Change pitch, bass, treble, reverb, and echo. Export to WAV or MP3. Processed on your device.',
    'Buka tools': 'Open tools', 'Dashboard dan profil': 'Dashboard and profile', 'Foto profil, grafik aktivitas, jumlah audio yang kamu olah, dan order-mu.': 'Profile photo, activity chart, audio you processed, and your orders.', 'Buka dashboard': 'Open dashboard',
    'Terlaris': 'Best sellers', 'Top Most Popular': 'Top Most Popular', 'Sistem dengan pembelian terbanyak, diurutkan dari yang paling laris.': 'Systems with the most purchases, ranked from best selling.',
    'terjual': 'sold', 'Baru': 'New', 'Dukungan': 'Support', 'Dukung BLOXAVEZ DEV': 'Support BLOXAVEZ DEV',
    'Kalau karyaku bermanfaat, dukunganmu lewat Saweria membantu aku terus mengembangkan project berikutnya.': 'If my work helps you, your support through Saweria helps me keep building the next projects.',
    'Sawer lewat Saweria': 'Support via Saweria', 'PENDUKUNG': 'SUPPORTERS', 'Terbaru': 'Latest', 'Teratas': 'Top', 'Memuat...': 'Loading...', 'Memuat…': 'Loading…',
    'Belum ada dukungan. Jadilah yang pertama!': 'No support yet. Be the first!', 'Daftar pendukung belum tersedia.': 'Supporter list is not available yet.', 'Lihat semua': 'See all', 'Ringkas': 'Collapse',
    /* welcome */
    'Selamat pagi': 'Good morning', 'Selamat siang': 'Good afternoon', 'Selamat sore': 'Good evening', 'Selamat malam': 'Good night',
    'Selamat datang di BLOXAVEZ DEV. Lihat sistem, UI, dan cinematic Roblox pilihan.': 'Welcome to BLOXAVEZ DEV. Explore selected Roblox systems, UI, and cinematics.',
    'Nama kamu (opsional)': 'Your name (optional)', 'Nama kamu': 'Your name', 'Langsung order': 'Order right away', 'Nyalakan volume untuk pengalaman terbaik': 'Turn the volume on for the best experience',
    'Nama dan waktu kunjungan dicatat untuk statistik. Email dan foto hanya tersimpan jika kamu memilih masuk dengan Google.': 'Your name and visit time are recorded for statistics. Email and photo are saved only if you choose to continue with Google.',
    'Roblox developer': 'Roblox developer',
    /* exclusive */
    'Lihat showcase': 'View showcase', 'Exclusive': 'Exclusive', 'Tutup': 'Close', 'Buka video di Google Drive': 'Open video on Google Drive', 'Video belum bisa diputar di perangkat ini.': 'This video cannot be played on this device yet.',
    'System exclusive, tidak dijual. ': 'System exclusive, not for sale. ', 'Hanya ditampilkan sebagai showcase dan tidak tersedia untuk dibeli.': 'Shown only as a showcase and not available for purchase.',
    '🔊 Suara aktif': '🔊 Sound on', '🔇 Aktifkan suara': '🔇 Turn sound on',
    'Cinematic bertema romansa: kamera lembut, warna hangat, dan momen yang terasa seperti adegan film.': 'Romance-themed cinematic: soft camera, warm colors, and moments that feel like a film scene.',
    'Cinematic bertema SOMEBODY PLEASURE dengan transisi kamera yang halus dan pewarnaan sinematik.': 'SOMEBODY PLEASURE themed cinematic with smooth camera transitions and cinematic color grading.',
    'Cinematic bertema Perfect dengan transisi kamera yang halus dan pewarnaan sinematik.': 'Perfect themed cinematic with smooth camera transitions and cinematic color grading.',
    'Cinematic bertema Dunia Yang Nanti dengan suasana tenang dan pengambilan gambar yang emosional.': 'Dunia Yang Nanti themed cinematic with a calm mood and emotional shots.',
    'Cinematic bertema Butiran Debu dengan nuansa hangat dan sentuhan cahaya yang lembut.': 'Butiran Debu themed cinematic with a warm tone and soft light.',
    /* order */
    'Ceritakan project-mu.': 'Tell me about your project.', 'Isi semua kolom dengan jelas. Setelah dikirim, pesanmu masuk ke Discord dan aku balas di sana untuk bahas detail dan harga.': 'Fill in every field clearly. After sending, your message goes to Discord and I reply there to discuss details and price.',
    'Isi form': 'Fill the form', 'Semua kolom wajib diisi supaya aku langsung paham kebutuhanmu.': 'Every field is required so I understand your needs right away.',
    'Pesan masuk ke Discord': 'Message goes to Discord', 'Kamu dapat nomor order sebagai bukti.': 'You get an order number as proof.', 'Diskusi dan harga': 'Discussion and price', 'Detail, estimasi, dan harga dibahas lewat Discord.': 'Details, estimates, and price are discussed on Discord.',
    'Atau chat langsung di Discord': 'Or chat directly on Discord', 'Form order': 'Order form', 'Nama': 'Name', 'Username Discord': 'Discord username', 'Diawali @, tanpa spasi.': 'Starts with @, no spaces.', 'Jenis layanan': 'Service type',
    'Budget': 'Budget', 'Pilih budget': 'Choose budget', 'Belum tahu': 'Not sure yet', 'Di bawah Rp100.000': 'Under Rp100,000', 'Rp100.000 sampai Rp500.000': 'Rp100,000 to Rp500,000', 'Rp500.000 sampai Rp1.000.000': 'Rp500,000 to Rp1,000,000', 'Di atas Rp1.000.000': 'Over Rp1,000,000',
    'Deadline': 'Deadline', 'contoh: 2 minggu': 'e.g. 2 weeks', '1 minggu': '1 week', '2 minggu': '2 weeks', '1 bulan': '1 month', 'Fleksibel': 'Flexible', 'Deskripsi project': 'Project description',
    'Apa yang ingin dibuat, fitur utama, referensi, dan hal penting lainnya (minimal 30 karakter)': 'What you want built, main features, references, and anything important (at least 30 characters)',
    'Aku paham harga dan detail dibahas lewat Discord setelah order dikirim.': 'I understand price and details are discussed on Discord after the order is sent.', 'Kirim ke Discord': 'Send to Discord', 'Mengirim...': 'Sending...',
    'Order terkirim': 'Order sent', 'Kirim order lain': 'Send another order', 'Nama wajib diisi.': 'Name is required.', 'Nama minimal 2 karakter.': 'Name must be at least 2 characters.', 'Nama hanya boleh huruf, angka, dan spasi.': 'Name may only contain letters, numbers, and spaces.',
    'Username Discord wajib diisi.': 'Discord username is required.', 'Username harus diawali @, contoh @avxsed.': 'Username must start with @, e.g. @avxsed.', 'Pilih minimal satu layanan.': 'Pick at least one service.', 'Pilih perkiraan budget.': 'Pick an estimated budget.',
    'Deskripsi project wajib diisi.': 'Project description is required.', 'Centang untuk melanjutkan.': 'Tick to continue.', 'Masih ada isian yang belum benar. Cek kolom yang ditandai merah.': 'Some fields are not right yet. Check the ones marked red.',
    'Gagal mengirim. Coba lagi, atau chat langsung lewat Discord.': 'Failed to send. Try again, or chat directly on Discord.',
    /* footer */
    'Jelajahi': 'Explore', 'Beranda': 'Home', 'Leaderboard': 'Leaderboard', 'Akun': 'Account', 'Dashboard': 'Dashboard', 'Progress order': 'Order progress', 'Discord': 'Discord', 'Saweria': 'Saweria',
    'Roblox developer: sistem game, UI, dan cinematic. Terima order lewat Discord.': 'Roblox developer: game systems, UI, and cinematics. Orders via Discord.', 'Seluruh hak cipta dilindungi undang-undang.': 'All rights reserved.', 'Hak cipta ©': 'Copyright ©', 'Indonesia': 'Indonesia',
    'Portofolio': 'Portfolio', 'Detail project': 'Project detail',
    /* menu + akun */
    'Buka menu': 'Open menu', 'Menu': 'Menu', 'Keluar': 'Log out', 'Masuk / Daftar': 'Sign in / Sign up', 'Masuk': 'Sign in', 'Daftar': 'Sign up', 'Akun': 'Account',
    'Buat akun': 'Create account', 'Sudah punya akun': 'Already have an account', 'Belum punya akun? ': "Don't have an account? ", 'Sudah punya akun? ': 'Already have an account? ', 'Daftar sekarang': 'Sign up now', 'Masuk di sini': 'Sign in here',
    'Username': 'Username', 'Password': 'Password', 'Ulangi password': 'Repeat password', 'username kamu': 'your username', 'password kamu': 'your password', 'pilih username': 'choose a username', 'minimal 8 karakter': 'at least 8 characters', 'ulangi password': 'repeat password',
    'Gratis dan cepat. Cukup username dan password.': 'Free and quick. Just a username and password.', 'Masuk untuk membuat order, memantau progress, dan memakai audio tools.': 'Sign in to create orders, track progress, and use the audio tools.',
    'Masuk dulu supaya order kamu tersimpan dan progress-nya bisa dipantau.': 'Sign in first so your order is saved and its progress can be tracked.',
    'Username: 3-20 karakter, huruf kecil, angka, atau underscore.': 'Username: 3-20 characters, lowercase letters, numbers, or underscore.', 'Lupa password? Hubungi owner lewat Discord.': 'Forgot password? Contact the owner on Discord.',
    'Tampilkan password': 'Show password', 'Sembunyikan password': 'Hide password',
    'Username 3-20 karakter: huruf kecil, angka, underscore.': 'Username 3-20 characters: lowercase letters, numbers, underscore.', 'Password minimal 8 karakter.': 'Password must be at least 8 characters.', 'Kedua password belum sama.': 'The two passwords do not match.',
    'Username atau password salah.': 'Wrong username or password.', 'Username sudah dipakai.': 'Username is already taken.', 'Koneksi gagal. Periksa internet lalu coba lagi.': 'Connection failed. Check your internet and try again.', 'Koneksi gagal.': 'Connection failed.',
    'Memeriksa akun…': 'Checking your account…', 'Membuat akunmu…': 'Creating your account…', 'Berhasil masuk!': 'Signed in!', 'Akun berhasil dibuat!': 'Account created!', 'Berhasil keluar': 'Signed out', 'Sampai jumpa lagi!': 'See you again!', 'Sebentar…': 'One moment…',
    'Keluar dari akun?': 'Log out of your account?', 'Kamu perlu masuk lagi untuk membuat order, melihat progress, dan memakai dashboard.': 'You will need to sign in again to create orders, see progress, and use the dashboard.', 'Ya, keluar': 'Yes, log out', 'Batal': 'Cancel',
    'Sesi kamu berakhir. Silakan masuk lagi.': 'Your session has ended. Please sign in again.', 'Kamu sudah keluar. Sampai jumpa lagi!': 'You are logged out. See you again!', 'Order terkirim. Pantau progress-nya di Dashboard.': 'Order sent. Track its progress in the Dashboard.',
    'Terlalu banyak percobaan. Coba lagi 15 menit lagi.': 'Too many attempts. Try again in 15 minutes.',
    /* dashboard */
    'Ringkasan': 'Overview', 'Order dan progress': 'Orders and progress', 'Order dan analitik': 'Orders and analytics', 'Profil': 'Profile', 'Pengunjung': 'Visitors', 'Monitor system': 'System monitor', 'Data pembeli': 'Buyer data', 'Kembali ke web': 'Back to website',
    'Ringkasan aktivitasmu di BLOXAVEZ DEV.': 'Your activity summary on BLOXAVEZ DEV.', 'Aktivitas': 'Activity', 'aktivitas': 'activity', 'Order terbaru': 'Latest orders', 'Audio diolah': 'Audio processed', 'Order berjalan': 'Orders in progress', 'Order selesai': 'Orders done', 'Total order': 'Total orders',
    'Pantau tiap order sampai selesai.': 'Follow every order until it is done.', 'Belum ada order.': 'No orders yet.', 'Gagal memuat.': 'Failed to load.', 'Semua order (owner)': 'All orders (owner)', 'Order saya': 'My orders',
    'Belum ada order. Pilih project di beranda atau buat order custom.': 'No orders yet. Pick a project on the home page or create a custom order.', 'Diproses di perangkatmu, file tidak diunggah.': 'Processed on your device, files are not uploaded.',
    'Foto profil': 'Profile photo', 'Ganti': 'Change', 'Klik foto untuk mengganti. Gambar otomatis dipotong persegi.': 'Click the photo to change it. The image is cropped square automatically.', 'Foto tersimpan.': 'Photo saved.', 'Owner': 'Owner', 'Member': 'Member', 'Menyimpan…': 'Saving…',
    'Menunggu': 'Waiting', 'Diskusi': 'Discussion', 'Dikerjakan': 'In progress', 'Revisi': 'Revision', 'Selesai': 'Done', 'Simpan': 'Save', 'Tersimpan': 'Saved', 'Catatan untuk pelanggan': 'Note for customer',
    'Catatan: ': 'Note: ', 'Custom': 'Custom',
    /* analitik order */
    'Live': 'Live', 'Terputus': 'Disconnected', 'Muat ulang': 'Reload', '7 hari': '7 days', '14 hari': '14 days', '30 hari': '30 days', 'Semua order masuk, diperbarui otomatis tiap 10 detik.': 'All incoming orders, refreshed automatically every 10 seconds.',
    'Baru (menunggu)': 'New (waiting)', 'Sedang berjalan': 'Running', 'Selesai ': 'Done ', 'Hari ini': 'Today', 'Rata-rata progress': 'Average progress', 'belum ada yang telat': 'none overdue', 'sedang dikerjakan': 'being worked on', 'belum diproses': 'not processed yet', 'milikmu': 'yours',
    'Status order': 'Order status', 'komposisi saat ini': 'current breakdown', 'Order per hari': 'Orders per day', 'Pertumbuhan order': 'Order growth', 'total kumulatif': 'cumulative total', 'Alur pekerjaan': 'Workflow', 'dari masuk sampai selesai': 'from received to done',
    'Project terlaris': 'Best selling projects', 'berdasarkan jumlah order': 'by number of orders', 'Jenis layanan': 'Service types', 'yang paling dicari': 'most requested', 'Jam tersibuk': 'Busiest hours', 'Makin terang, makin banyak order masuk.': 'The brighter, the more orders came in.',
    'Budget pelanggan': 'Customer budget', 'perkiraan dari form': 'estimated from the form', 'Perlu perhatian': 'Needs attention', 'semua aman': 'all good', 'Tidak ada order yang menunggu lebih dari 24 jam.': 'No order has been waiting more than 24 hours.',
    'Aktivitas terbaru': 'Latest activity', 'order yang baru berubah': 'recently changed orders', 'Kelola order': 'Manage orders', 'Daftar order': 'Order list', 'Cari ID, project, nama, atau Discord': 'Search ID, project, name, or Discord', 'Tidak ada order yang cocok.': 'No matching orders.',
    'Belum ada order': 'No orders yet', 'Begitu ada order masuk, grafik dan angka di sini terisi otomatis.': 'As soon as an order comes in, the charts and numbers here fill in automatically.', 'Belum ada data.': 'No data yet.', 'Cari order': 'Search orders',
    'Sesi berakhir. Masuk lagi.': 'Session ended. Sign in again.', 'Koneksi gagal. Mencoba lagi otomatis.': 'Connection failed. Retrying automatically.',
    /* pengunjung */
    'Siapa yang membuka web kamu dan kapan. Diperbarui otomatis tiap 15 detik.': 'Who opens your website and when. Refreshed automatically every 15 seconds.', 'Unduh CSV': 'Download CSV', 'Aktif sekarang': 'Active now', '5 menit terakhir': 'last 5 minutes',
    'Pengunjung unik': 'Unique visitors', 'sejak pencatatan dimulai': 'since tracking started', 'Total kunjungan': 'Total visits', 'tiap 30 menit dihitung 1': 'every 30 minutes counts as 1', 'Masuk dengan Google': 'Signed in with Google', 'email dan foto tersimpan': 'email and photo saved', 'belum diaktifkan': 'not enabled yet',
    'Kunjungan per hari': 'Visits per day', 'Jenis pengunjung': 'Visitor types', 'Daftar pengunjung': 'Visitor list', 'Cari nama, email, atau perangkat': 'Search name, email, or device', 'Cari pengunjung': 'Search visitors', 'Akun login': 'Logged-in account', 'Tamu': 'Guest', 'Google': 'Google',
    'Tidak ada pengunjung yang cocok.': 'No matching visitors.', 'Belum ada pengunjung tercatat. Data mulai terisi setelah file api/visit.js aktif dan ada yang membuka web.': 'No visitors recorded yet. Data starts filling in once api/visit.js is active and someone opens the site.',
    'Nama berasal dari yang diketik pengunjung, akun login, atau akun Google. Email dan foto hanya muncul jika pengunjung sendiri memilih masuk dengan Google. Browser tidak membuka email atau foto profil Chrome/Safari secara otomatis, dan alamat IP tidak disimpan.': 'Names come from what the visitor typed, a login account, or a Google account. Email and photo only appear if the visitor chooses to continue with Google. Browsers do not expose Chrome/Safari profile email or photo automatically, and IP addresses are not stored.',
    /* monitor */
    'Peringatan': 'Warnings', 'Lihat detail map': 'View map details', 'Pemakaian tidak sah': 'Unauthorized use', 'Pemilik license (sah)': 'License owner (valid)', 'Yang memakai (map ini)': 'Used by (this map)', 'Cabut license ini': 'Revoke this license', 'Tidak diketahui': 'Unknown',
    'License dipakai di map milik owner lain': 'License used on a map owned by someone else', 'License dipakai di map yang tidak diizinkan': 'License used on a map that is not allowed',
    'Klik sebuah peringatan untuk melihat detail map-nya, sama seperti membuka map yang sedang aktif.': 'Click a warning to see that map\'s details, just like opening an active map.',
    'Terdeteksi pertama': 'First detected', 'Terakhir': 'Last seen', 'Jumlah percobaan': 'Attempts', 'System': 'System', 'Client terdaftar': 'Registered client', 'License ini sudah dicabut.': 'This license has already been revoked.',
    /* leaderboard + portofolio */
    'Peringkat': 'Ranking', 'Pendukung dan pembeli terbaik BLOXAVEZ DEV. Terima kasih sudah ikut membuat project ini terus berjalan.': 'The best supporters and buyers of BLOXAVEZ DEV. Thank you for keeping this project going.', 'Top Buyer': 'Top Buyer', 'Lihat lebih banyak': 'See more', 'Dukung lewat Saweria': 'Support via Saweria',
    'Portofolio Developer': 'Developer Portfolio', 'Keahlian': 'Expertise', 'Bidang yang dikuasai': 'Fields of expertise', 'Kemampuan': 'Skills', 'Skill dan tools': 'Skills and tools', 'Perjalanan': 'Journey', 'Sekolah dan pengalaman': 'Education and experience', 'Pendidikan': 'Education', 'Pengalaman': 'Experience',
    'Bukti': 'Proof', 'Sertifikat': 'Certificates', 'Karya': 'Work', 'Project pilihan': 'Selected projects', 'Kontak': 'Contact', 'Punya ide? Ayo ngobrol.': 'Got an idea? Let\'s talk.', 'Hubungi lewat Discord': 'Contact via Discord', 'Chat di Discord': 'Chat on Discord', 'Tahun berkarya': 'Years of work',
    'Mode privat: hanya akun owner yang bisa membuka halaman ini.': 'Private mode: only the owner account can open this page.', 'Terbuka untuk order': 'Open for orders', 'Terjual': 'Sold',
    'Luau': 'Luau', 'Bahasa dan engine': 'Language and engine', 'Desain dan konten': 'Design and content', 'Alat bantu': 'Tools', 'Kamera sinematik': 'Cinematic camera', 'Animasi dan tween': 'Animation and tween', 'OOP dan modul': 'OOP and modules',
    'Lighting dan show': 'Lighting and shows', 'Optimasi': 'Optimization',
    /* QRIS + audio */
    'Bayar lewat QRIS': 'Pay via QRIS', 'Scan memakai e-wallet atau m-banking.': 'Scan with an e-wallet or mobile banking.', 'Buka gambar penuh': 'Open full image', 'Tampilkan QRIS': 'Show QRIS',
    'Putar': 'Play', 'Berhenti': 'Stop', 'Reset': 'Reset', 'Ekspor': 'Export', 'File audio': 'Audio file', 'Format ekspor': 'Export format', 'Memproses…': 'Processing…', 'Membaca audio…': 'Reading audio…', 'Pitch (ikut mengubah kecepatan)': 'Pitch (also changes speed)',
    'Pilih file audio (maks 60 MB). Diproses di perangkatmu, tidak diunggah.': 'Choose an audio file (max 60 MB). Processed on your device, not uploaded.',
    /* pengaturan */
    'Pengaturan tampilan': 'Display settings', 'Bahasa': 'Language', 'Tema': 'Theme', 'Gelap': 'Dark', 'Terang': 'Light', 'Default (gelap)': 'Default (dark)', 'Tutup pengaturan': 'Close settings', 'Buka pengaturan': 'Open settings', 'Indonesia ': 'Indonesian '
  };
  var PAT = [
    [/^(\d+) terjual$/, '$1 sold'],
    [/^(\d+) mnt lalu$/, '$1 min ago'], [/^(\d+) jam lalu$/, '$1 h ago'], [/^(\d+) hari lalu$/, '$1 d ago'], [/^(\d+) dtk lalu$/, '$1 s ago'], [/^(\d+) bln lalu$/, '$1 mo ago'], [/^baru saja$/, 'just now'],
    [/^Selamat datang kembali, (.+)!$/, 'Welcome back, $1!'], [/^Akun dibuat\. Selamat datang, (.+)!$/, 'Account created. Welcome, $1!'], [/^Halo, (.+)$/, 'Hello, $1'], [/^Welcome, (.+)$/, 'Welcome, $1'],
    [/^Terkirim dengan nomor order (.+)\. Aku akan balas lewat Discord\.$/, 'Sent with order number $1. I will reply on Discord.'], [/^Nomor order kamu (.+)\. Aku akan balas lewat Discord \((.+)\)\.$/, 'Your order number is $1. I will reply on Discord ($2).'],
    [/^Order baru masuk dari (.+)\.$/, 'New order from $1.'], [/^(\d+) order baru masuk\.$/, '$1 new orders came in.'],
    [/^(\d+) dalam 7 hari$/, '$1 in the last 7 days'], [/^(\d+) lebih dari 24 jam$/, '$1 over 24 hours'], [/^(\d+) order menunggu > 24 jam$/, '$1 orders waiting > 24 hours'], [/^(\d+)% dari semua order$/, '$1% of all orders'], [/^order masuk hari ini$/, 'orders received today'],
    [/^order yang belum selesai \(%\)$/, 'unfinished orders (%)'], [/^Rata-rata waktu selesai: (.+) hari$/, 'Average time to finish: $1 days'], [/^Belum ada order selesai untuk dihitung waktunya\.$/, 'No finished orders yet to measure time.'],
    [/^(\d+) hari terakhir$/, 'last $1 days'], [/^(\d+) order$/, '$1 orders'], [/^(\d+) pengunjung unik$/, '$1 unique visitors'], [/^(\d+) unik \(jumlah per hari\)$/, '$1 unique (sum per day)'],
    [/^kunjungan ke-(\d+)$/, 'visit #$1'], [/^halaman (.+)$/, 'page $1'], [/^Diperbarui (.+) · (\d+) order$/, 'Updated $1 · $2 orders'], [/^Diperbarui (.+)$/, 'Updated $1'], [/^(\d+) dari (\d+) terbaru$/, '$1 of $2 latest'], [/^Pertama datang: (.+)$/, 'First visit: $1'],
    [/^Hanya (\d+) terakhir$/, 'Only the last $1'], [/^Menampilkan 60 order terbaru\. Persempit dengan pencarian\.$/, 'Showing the latest 60 orders. Narrow down with search.'],
    [/^(\d+) percobaan$/, '$1 attempts'], [/^Terhubung dengan Google sebagai (.+)\.$/, 'Connected with Google as $1.'], [/^Buka project (.+)$/, 'Open project $1'], [/^Peringkat (\d+): (.+), (\d+) terjual$/, 'Rank $1: $2, $3 sold'],
    [/^Putar video (.+)$/, 'Play video $1'], [/^Buka (.+) \(exclusive, tidak dijual\)$/, 'Open $1 (exclusive, not for sale)'], [/^Keluar \((.+)\)$/, 'Log out ($1)'], [/^Jelaskan lebih detail, minimal 30 karakter \((\d+)\/30\)\.$/, 'Add more detail, at least 30 characters ($1/30).'],
    [/^Tunggu (\d+) detik sebelum mengirim lagi\.$/, 'Wait $1 seconds before sending again.'], [/^(\d+) pembelian$/, '$1 purchases'], [/^(\d+) dukungan$/, '$1 supports'], [/^(\d+) pemain$/, '$1 players'], [/^Aktif · (.+)$/, 'Active · $1'], [/^Offline · terakhir (.+)$/, 'Offline · last $1'],
    [/^Diskusi (\d+) · Kerja (\d+) · Revisi (\d+)$/, 'Discussion $1 · Working $2 · Revision $3'], [/^(.+) · masuk (.+)$/, '$1 · received $2']
  ];

  /* ---------- penerjemah DOM ---------- */
  var orig = new WeakMap(), busy = false, mo = null;
  function tr(s) {
    var t = s.trim(); if (!t) return s;
    var out = D[t];
    if (out == null) for (var i = 0; i < PAT.length; i++) { if (PAT[i][0].test(t)) { out = t.replace(PAT[i][0], PAT[i][1]); break; } }
    if (out == null) return s;
    var a = s.match(/^\s*/)[0], b = s.match(/\s*$/)[0];
    return a + out + b;
  }
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|SVG|NOSCRIPT)$/;
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function textNode(n) {
    if (n.parentNode && (SKIP.test(n.parentNode.nodeName) || (n.parentNode.closest && n.parentNode.closest('[data-i18n-skip]')))) return;
    var rec = orig.get(n);
    if (lang === 'en') {
      var src = rec && n.nodeValue === rec.en ? rec.id : n.nodeValue, en = tr(src);
      if (en !== src || rec) { if (en !== n.nodeValue) { orig.set(n, { id: src, en: en }); n.nodeValue = en; } else if (!rec) orig.set(n, { id: src, en: en }); }
    } else if (rec && n.nodeValue === rec.en) n.nodeValue = rec.id;
  }
  function attrs(e) {
    if (!e.getAttribute || (e.closest && e.closest('[data-i18n-skip]'))) return;
    ATTRS.forEach(function (a) {
      if (!e.hasAttribute(a)) return;
      var key = 'i18n-' + a, v = e.getAttribute(a), saved = e.getAttribute('data-' + key + '-id'), savedEn = e.getAttribute('data-' + key + '-en');
      if (lang === 'en') {
        var src = (saved != null && v === savedEn) ? saved : v, en = tr(src);
        if (en !== v) { e.setAttribute('data-' + key + '-id', src); e.setAttribute('data-' + key + '-en', en); e.setAttribute(a, en); }
      } else if (saved != null && v === savedEn) { e.setAttribute(a, saved); }
    });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1 || SKIP.test(root.nodeName)) return;
    attrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) textNode(n); else if (!SKIP.test(n.nodeName)) attrs(n); }
  }
  function run(fn) { busy = true; try { fn(); } finally { busy = false; if (mo) mo.takeRecords(); } }
  function setLang(l, silent) {
    lang = l === 'en' ? 'en' : 'id'; ls(KL, lang); root.lang = lang;
    run(function () { walk(document.body); document.title = lang === 'en' ? 'BLOXAVEZ DEV | Roblox Developer' : 'BLOXAVEZ DEV | Roblox Developer'; });
    paint(); if (!silent) dispatchEvent(new Event('bx:lang'));
  }
  function observe() {
    mo = new MutationObserver(function (ms) {
      if (busy || lang !== 'en') return;
      run(function () {
        ms.forEach(function (m) {
          if (m.type === 'characterData') textNode(m.target);
          else if (m.type === 'attributes') { if (!/^data-/.test(m.attributeName)) attrs(m.target); }
          else m.addedNodes.forEach(function (n) { walk(n); });
        });
      });
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ---------- tombol di ujung layar ---------- */
  var dock = el('div', 'bx-set'), fab = el('button', 'bx-set-fab'), pan = el('div', 'bx-set-pan');
  dock.setAttribute('data-i18n-skip', '');
  fab.type = 'button'; fab.setAttribute('aria-haspopup', 'true'); fab.setAttribute('aria-expanded', 'false');
  var NSV = 'http://www.w3.org/2000/svg';
  fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  pan.setAttribute('role', 'group');
  function seg(label, opts, get, set) {
    var row = el('div', 'bx-set-row'), sg = el('div', 'bx-seg');
    row.appendChild(el('span', 'bx-set-l', label));
    opts.forEach(function (o) {
      var b = el('button', '', o[1]); b.type = 'button'; b.dataset.v = o[0]; b.setAttribute('aria-pressed', String(get() === o[0]));
      b.onclick = function () { set(o[0]); };
      sg.appendChild(b);
    });
    row.appendChild(sg); return row;
  }
  var rowLang, rowTheme;
  function build() {
    pan.replaceChildren();
    var h = el('div', 'bx-set-h'); h.appendChild(el('b', '', lang === 'en' ? 'Display settings' : 'Pengaturan tampilan'));
    var x = el('button', 'bx-set-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', lang === 'en' ? 'Close settings' : 'Tutup pengaturan'); x.onclick = function () { open(false); }; h.appendChild(x);
    rowLang = seg(lang === 'en' ? 'Language' : 'Bahasa', [['id', 'ID'], ['en', 'EN']], function () { return lang; }, function (v) { setLang(v); });
    rowTheme = seg(lang === 'en' ? 'Theme' : 'Tema', [['dark', lang === 'en' ? 'Dark' : 'Gelap'], ['light', lang === 'en' ? 'Light' : 'Terang']], function () { return theme; }, function (v) { theme = v; ls(KT, v); applyTheme(); paint(); });
    var gRow = null;
    if (window.bxVisit && bxVisit.enabled()) { gRow = el('div', 'bx-set-g'); gRow.appendChild(el('span', 'bx-set-l', lang === 'en' ? 'Google' : 'Google')); var gb = el('div', 'bx-gbtn'); gRow.appendChild(gb); setTimeout(function () { bxVisit.mountGoogle(gb); }, 0); }
    pan.append.apply(pan, [h, rowLang, rowTheme].concat(gRow ? [gRow] : []));
    pan.append( el('small', 'bx-set-n', lang === 'en' ? 'Default: Indonesian + dark. Saved on this device.' : 'Default: Indonesia + gelap. Tersimpan di perangkat ini.'));
    fab.setAttribute('aria-label', lang === 'en' ? 'Open settings' : 'Buka pengaturan');
  }
  function paint() {
    build();
    var tag = el('span', 'bx-set-tag', lang.toUpperCase()); fab.querySelector('.bx-set-tag') && fab.querySelector('.bx-set-tag').remove(); fab.appendChild(tag);
  }
  function open(v) {
    dock.classList.toggle('open', v); fab.setAttribute('aria-expanded', String(v));
    if (v) { var f = pan.querySelector('.bx-seg button[aria-pressed="true"]'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 120); }
  }
  fab.onclick = function (e) { e.stopPropagation(); open(!dock.classList.contains('open')); };
  document.addEventListener('click', function (e) { if (e.target.isConnected && dock.classList.contains('open') && !dock.contains(e.target)) open(false); }); /* isConnected: tombol yang baru dirender ulang tidak dianggap klik di luar */
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dock.classList.contains('open')) { open(false); fab.focus(); } });
  dock.append(pan, fab); document.body.appendChild(dock);
  /* sembunyi saat dashboard / dialog penuh terbuka agar tidak menutupi */
  fab.querySelector('svg'); paint();

  /* dashboard penuh punya sidebar sendiri: tombol tetap ada tapi bergeser agar tidak menimpa konten */
  new MutationObserver(function () { dock.classList.toggle('in-app', document.body.classList.contains('in-app')); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  observe();
  if (lang === 'en') { root.lang = 'en'; setTimeout(function () { setLang('en', true); }, 0); setTimeout(function () { setLang('en', true); }, 1800); }
  window.bxSettings = { lang: function () { return lang; }, theme: function () { return theme; }, setLang: setLang };
})();
