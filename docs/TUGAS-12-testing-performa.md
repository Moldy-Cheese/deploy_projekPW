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

## 6. Audit setelah optimisasi
| Metrik | Sebelum | Sesudah |
|---|---|---|
| Performance | _isi_ | _isi_ |
| LCP | _isi_ | _isi_ |
| CLS | _isi_ | _isi_ |
| TBT | _isi_ | _isi_ |

Penjelasan: _tulis dengan kata sendiri; lihat catatan "Kenapa berdampak" di balasan chat._
Screenshot: `docs/screenshots/lighthouse-after.png`
