# Manga Sheva — Frontend (React + Vite)

**Nama proyek:** Manga Sheva (`pw_projek_103022400103`)
**Deskripsi:** Aplikasi web koleksi daftar manga: cari, tambah, ubah, dan hapus manga. Frontend ini memanggil REST API backend (repo `manga-backend`, NestJS + PostgreSQL + Prisma), sehingga data tersimpan permanen.

## Teknologi
React 19 · Vite · react-router-dom

## Menjalankan
```bash
npm install
cp .env.example .env      # isi VITE_API_URL sesuai alamat backend
npm run dev               # http://localhost:5173
```
**Backend harus sudah berjalan** (default `http://localhost:3000`), lihat README repo `manga-backend`.

## Struktur singkat
```
src/
  api/mangaApi.js     # fungsi fetch ke REST API (CRUD)
  api/mangadexApi.js  # fungsi fetch ke /mangadex/* di backend
  App.jsx             # state daftar manga + load/tambah/ubah/hapus via API
  pages/              # Homepage, Tambahpage, UpdatePage, DetailPage (detail + chapter MangaDex)
  components/         # Header, SearchBar, TabelManga, BarisManga, FormManga
```

## Fitur MangaDex
- **Tambah/Update:** cari judul di MangaDex, pilih hasilnya, dan form terisi otomatis (judul, genre, gambar, deskripsi) beserta `mangadexId`.
- **Detail:** pilih manga di tabel lalu klik **Detail** untuk melihat info lengkap dan daftar chapter (bisa ganti bahasa dan urutan). Chapter dibaca di MangaDex.

## Screenshot
Simpan di `docs/screenshots/`: tampilan **desktop** dan **mobile** (DevTools → toggle device toolbar) untuk halaman daftar, tambah, dan update.

## Testing & Performa (Tugas 12)
```bash
npm test      # Vitest: 15 test untuk fungsi di src/utils/manga.js
```
Detail kontrak fungsi, hasil audit Lighthouse sebelum/sesudah, dan daftar optimisasi ada di [`docs/TUGAS-12-testing-performa.md`](docs/TUGAS-12-testing-performa.md).
