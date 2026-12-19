import { memo, useState } from "react";

// memo: baris tidak dirender ulang kalau props-nya tidak berubah (mis. saat mengetik di kolom cari)
function BarisManga({ nomor, manga, terpilih, onPilih }) {
  const [gagal, setGagal] = useState(false);
  return (
    <tr className={terpilih ? "terpilih" : ""} onClick={() => onPilih(manga.id)}>
      <td>{nomor}</td>
      <td>
        {manga.image && !gagal ? (
          <img
            src={manga.image}
            alt={manga.judul}
            className="cover"
            width="64"
            height="90"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setGagal(true)}
          />
        ) : (
          <div className="cover kosong">Tanpa gambar</div>
        )}
      </td>
      <td>{manga.judul}</td>
      <td>{manga.genre}</td>
      <td>
        <div className="deskripsi">{manga.description}</div>
      </td>
    </tr>
  );
}

export default memo(BarisManga);
