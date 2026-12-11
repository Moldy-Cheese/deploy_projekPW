# Integrasi MangaDex API

Backend ini bertindak sebagai **perantara (proxy)** antara frontend dan `https://api.mangadex.org`.

```
React ──► NestJS /mangadex/*  ──► api.mangadex.org
 (5173)        (3000)                 (publik, tanpa API key untuk data baca)
```

## Mengapa lewat backend?
- API MangaDex tidak mengizinkan pemanggilan langsung dari browser di domain lain (masalah CORS).
- Backend mengirim header `User-Agent` yang jelas (diminta MangaDex), menangani error (404/429/timeout), dan menyimpan **cache 5 menit** agar tidak melewati rate limit.
- Data dirapikan sehingga frontend menerima JSON sederhana.

## Endpoint
| Method | URL | Keterangan |
|---|---|---|
| GET | `/mangadex/search?title=...&limit=8` | Cari manga (judul, cover, tahun, status, tag) |
| GET | `/mangadex/manga/:id` | Detail: deskripsi, status, tahun, penulis, artis, tag, cover, bahasa tersedia |
| GET | `/mangadex/manga/:id/chapters?lang=en&order=asc&limit=100&offset=0` | Daftar chapter (volume, nomor, judul, halaman, tanggal, grup, link baca) |

`:id` adalah UUID manga di MangaDex.

## Keterhubungan dengan data lokal
Tabel `manga` punya kolom `mangadexId` (opsional). Di form Tambah/Update, hasil pencarian MangaDex dapat dipilih; judul, genre, gambar, dan deskripsi terisi otomatis dan `mangadexId` ikut disimpan. Halaman **Detail** di frontend memakai `mangadexId` itu untuk menampilkan detail lengkap dan daftar chapter.

## Catatan
- Chapter dibaca di situs MangaDex (link membuka tab baru); aplikasi ini hanya menampilkan daftar chapter, tidak menyalin gambar halaman.
- Konten dibatasi `safe` dan `suggestive`.
