# Tugas 12 — Testing + Optimisasi Performa (Manga Sheva)

## 1. Fungsi yang dites dan kontraknya
File: `src/utils/manga.js` (diekstrak dari komponen supaya murni dan mudah dites)

| Fungsi | Seharusnya | Tidak seharusnya |
|---|---|---|
| `ringkas(teks, batas=600)` | Mengambil teks sebelum `---`, memotong sampai `batas` karakter dan menambah `…` | Error pada input `null`/bukan string; membawa daftar link setelah `---` |
| `filterManga(daftar, kata)` | Mencocokkan judul tanpa peka huruf besar/kecil; kata kosong → semua data | Mengubah array asli; error saat data tidak punya `judul` |
| `validasiManga({judul, image})` | `{valid, pesan}`; judul wajib, URL gambar (jika ada) harus `http(s)://` | Menerima judul kosong/spasi saja atau URL gambar tanpa protokol |
| `ambilHalaman(daftar, halaman, ukuran)` | Mengembalikan `halaman × ukuran` data pertama | Error pada halaman ≤ 0 (dianggap 1) |

## 2–3. Test (Vitest, pola Arrange-Act-Assert)
File: `src/utils/manga.test.js` — 15 test case (happy path + edge case per fungsi).
```bash
npm test
```
Screenshot hasil: `docs/screenshots/unit-test.png`

## 4. Audit Lighthouse sebelum optimisasi
Jalankan pada build produksi: `npm run build && npm run preview`, buka di Chrome (mode Incognito) → DevTools → Lighthouse → Mobile → Performance.
- Skor Performance: _isi_
- Rekomendasi teratas: _isi 2–3 item_
Screenshot: `docs/screenshots/lighthouse-before.png`

## 5. Optimisasi yang diterapkan
1. **Debounce pencarian** (`src/hooks/useDebounce.js`, dipakai di `Homepage.jsx`) — filter diproses 300 ms setelah berhenti mengetik.
2. **Pagination "Muat lebih banyak"** (`ambilHalaman`, `TabelManga.jsx`) — hanya 20 baris dirender per halaman.
3. **Lazy-loading gambar** (`BarisManga.jsx`, `FormManga.jsx`) — `loading="lazy"`, `decoding="async"`, dan `width`/`height` eksplisit agar tidak ada layout shift (CLS).
4. **`React.memo` + `useMemo`** — baris tabel tidak dirender ulang saat mengetik, dan hasil filter hanya dihitung ulang bila data/kata kunci berubah.
5. **Header tampil langsung, loading hanya di tabel** (`App.jsx`) — sebelumnya seluruh aplikasi menunggu respons API sehingga elemen LCP (`<h1>`) baru tampil setelah ~3 detik (element render delay 3.130 ms di audit awal).
6. **Code splitting** (`React.lazy` + `Suspense`) — halaman Tambah/Update/Detail dimuat saat dibutuhkan, bundle awal lebih kecil (mengurangi unused JavaScript dan waktu eksekusi script).
7. **CSS di-inline** (plugin kecil di `vite.config.js`) — menghilangkan request CSS yang memblokir render (audit awal: render-blocking requests, estimasi hemat 360 ms).
8. **Preload data API + tanpa preflight CORS** — `<link rel="preload" as="fetch">` untuk `/manga` memutus rantai JS → API (network dependency tree), dan header `Content-Type` hanya dikirim bila ada body sehingga GET tidak memicu request OPTIONS.
9. **Ganti selector `:has()` dengan class `.halaman-form`** — mengurangi biaya style recalculation.
10. **React → Preact (alias `preact/compat`) dan React Router → wouter** — bundle JS awal turun dari 264 KB (84 KB gzip) menjadi 38 KB (15 KB gzip), sehingga waktu evaluasi script dan Total Blocking Time turun (audit kedua: Script Evaluation ±840 ms, TBT 1.250 ms).
11. **Tabel responsif dan mudah digeser di mobile** — `table-layout: fixed` dengan lebar kolom tetap (layout lebih murah), kontainer `overflow: auto` dengan `overscroll-behavior-x: contain`, scrollbar tebal, dan petunjuk "Geser tabel…" khusus layar ≤ 860px. Deskripsi di tabel dibatasi 6 baris (teks lengkap ada di halaman Detail).
12. **Render baris bertahap + halaman 10 baris** (`src/hooks/useBertahap.js`, `Homepage.jsx`) — saat data tiba, baris dirender 5 per task (bukan sekaligus) dan "Muat lebih banyak" menambah 10 baris, sehingga tidak ada satu long task besar (Total Blocking Time lebih kecil).

> Catatan pengukuran: bandingkan skor sebelum/sesudah hanya dengan pengaturan Lighthouse yang sama (perangkat Mobile/Desktop, throttling, jumlah data) dan jendela Incognito tanpa ekstensi.

## 6. Audit setelah optimisasi
| Metrik | Sebelum | Sesudah |
|---|---|---|
| Performance | _isi_ | _isi_ |
| LCP | _isi_ | _isi_ |
| CLS | _isi_ | _isi_ |
| TBT | _isi_ | _isi_ |

Penjelasan: _tulis dengan kata sendiri; lihat catatan "Kenapa berdampak" di balasan chat._
Screenshot: `docs/screenshots/lighthouse-after.png`
