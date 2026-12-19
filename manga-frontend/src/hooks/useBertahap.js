import { useEffect, useState } from "react";

/**
 * Menampilkan `daftar` secara bertahap: `awal` item dulu, lalu `langkah` item per tugas (setTimeout 0).
 * Render 10-20 baris sekaligus = satu long task; dipecah jadi beberapa task pendek
 * supaya main thread tidak terblokir (Total Blocking Time lebih kecil).
 * `kunci` berubah (mis. hasil filter baru) -> mulai lagi dari `awal`.
 * Menambah item di `daftar` dengan `kunci` yang sama ("Muat lebih banyak") tidak mengosongkan baris yang sudah tampil.
 */
export function useBertahap(daftar, kunci, awal = 5, langkah = 5) {
  const [st, setSt] = useState({ kunci, jumlah: awal });
  const jumlah = st.kunci === kunci ? st.jumlah : awal;

  useEffect(() => {
    if (jumlah >= daftar.length) return;
    const t = setTimeout(() => setSt({ kunci, jumlah: jumlah + langkah }), 0);
    return () => clearTimeout(t);
  }, [daftar.length, jumlah, kunci, langkah]);

  return jumlah >= daftar.length ? daftar : daftar.slice(0, jumlah);
}
