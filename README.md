# Portofolio Web Interaktif (Edit Lokal + Online 24/7 via GitHub Pages)

Aplikasi web portofolio modern yang dapat Anda edit langsung dari browser di laptop (`http://127.0.0.1:3456`) dan dipublikasikan **100% gratis & online 24/7** lewat **GitHub Pages** (`https://username.github.io`) meskipun laptop Anda mati.

## Cara Kerja
1. **Edit di Laptop (`npm start`)**:
   - Server lokal menjalankan editor lengkap yang terlindungi akun pemilik (`data/auth.json` tidak ikut di-push ke GitHub).
   - Setiap kali Anda menyimpan perubahan atau mengunggah gambar, server otomatis memperbarui folder `docs/` agar siap di-push ke GitHub Pages.
2. **Publikasi ke GitHub Pages**:
   - Folder `docs/` berisi versi statis portofolio Anda (`index.html`, `styles.css`, `app.js`, `portfolio.json`, `uploads/`, `.nojekyll`).
   - Di GitHub Pages, tombol login/editor disembunyikan otomatis sehingga pengunjung hanya melihat portofolio publik yang rapi.

## Langkah Setup Pertama Kali ke GitHub Pages
Jalankan di folder proyek ini:

```bash
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO_ANDA.git
git push -u origin main
```

Lalu buka repository Anda di GitHub:
1. Masuk ke **Settings** → **Pages**.
2. Pada **Build and deployment** → **Source**, pilih **Deploy from a branch**.
3. Pilih Branch **`main`** dan folder **`/docs`**, lalu klik **Save**.
4. Tunggu sekitar 1 menit; portofolio Anda akan online di `https://USERNAME.github.io/REPO_ANDA/` (atau `https://USERNAME.github.io/` jika nama repo `USERNAME.github.io`).

## Alur Update Portofolio Kapan Saja
1. Jalankan `npm start` di laptop, buka `http://127.0.0.1:3456`, lalu klik **Masuk Pemilik** dan edit portofolio Anda.
2. Jalankan perintah berikut untuk memperbarui situs online Anda:
```bash
git add .
git commit -m "Update portofolio"
git push
```
*(Jika Anda mengedit file `data/portfolio.json` secara manual tanpa lewat browser, jalankan `npm run build` terlebih dahulu sebelum `git push`).*
