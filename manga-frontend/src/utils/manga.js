// Fungsi murni (tanpa React/DOM) yang dipakai di beberapa komponen, supaya mudah dites.

/**
 * Ambil teks sebelum pemisah "---" (biasanya setelahnya berisi daftar link)
 * lalu batasi panjangnya.
 * Kontrak:
 *  - input bukan string / kosong -> ""
 *  - teks setelah baris "---" dibuang
 *  - hasil dipotong maksimal `batas` karakter, diakhiri "…" bila terpotong
 */
export function ringkas(teks = "", batas = 600) {
  if (typeof teks !== "string") return "";
  const bersih = teks.split(/\n\s*---/)[0].trim();
  return bersih.length > batas ? `${bersih.slice(0, batas).trim()}…` : bersih;
}

/**
 * Filter daftar manga berdasarkan judul (tidak peka huruf besar/kecil).
 * Kontrak:
 *  - kata kunci kosong / hanya spasi -> semua data dikembalikan
 *  - tidak mengubah array asli
 *  - data tanpa judul tidak membuat error (dianggap tidak cocok)
 */
export function filterManga(daftar = [], kataKunci = "") {
  const kunci = String(kataKunci ?? "").trim().toLowerCase();
  if (!kunci) return daftar;
  return daftar.filter((m) => (m?.judul ?? "").toLowerCase().includes(kunci));
}

/**
 * Validasi form manga.
 * Kontrak: mengembalikan { valid, pesan }.
 *  - judul wajib diisi (spasi saja dianggap kosong)
 *  - URL gambar bila diisi harus diawali http:// atau https://
 */
export function validasiManga({ judul, image } = {}) {
  if (!judul || !judul.trim()) {
    return { valid: false, pesan: "Judul tidak boleh kosong" };
  }
  if (image && !/^https?:\/\//i.test(image.trim())) {
    return { valid: false, pesan: "URL gambar harus diawali http:// atau https://" };
  }
  return { valid: true, pesan: "" };
}

/**
 * Ambil `halaman` * `ukuran` data pertama (pola "muat lebih banyak").
 * Kontrak: halaman < 1 diperlakukan sebagai 1; tidak mengubah array asli.
 */
export function ambilHalaman(daftar = [], halaman = 1, ukuran = 20) {
  const n = Math.max(1, halaman) * ukuran;
  return daftar.slice(0, n);
}
