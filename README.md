# BLOXAVEZ DEV

Web portofolio Roblox developer. Statis (HTML, CSS, JS), tanpa build, tanpa framework.

## Struktur
```
bloxavez-dev/
  index.html
  favicon.svg
  vercel.json
  css/style.css     (warna, tampilan, animasi)
  js/config.js      (link Discord, webhook)
  js/works.js       (daftar project, foto, video)
  js/main.js        (logika, jangan diubah kalau tidak perlu)
  assets/           (taruh foto dan video project di sini)
```

## Mengubah isi
- Link Discord: `js/config.js`
- Project, deskripsi, foto, video: `js/works.js`
- Warna: bagian `:root` di `css/style.css` (`--orange`, `--black`, `--white`)
- Teks layanan dan kalimat lain: `index.html`

## Jalan di komputer sendiri
Buka folder di VS Code, install ekstensi Live Server, klik kanan `index.html`, pilih Open with Live Server.

## Upload ke GitHub
```
git init
git add .
git commit -m "portfolio pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/bloxavez-dev.git
git push -u origin main
```

## Deploy ke Vercel
1. Login ke vercel.com dengan akun GitHub
2. Add New, lalu Project, pilih repo `bloxavez-dev`
3. Framework Preset: Other. Biarkan Build Command dan Output Directory kosong
4. Klik Deploy

Setelah itu, tiap `git push` akan otomatis deploy ulang.
