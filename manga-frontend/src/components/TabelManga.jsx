import BarisManga from "./BarisManga";

function TabelManga({ daftar, idTerpilih, onPilih, totalData, memuat, adaLagi, onMuatLagi }) {
  return (
    <>
    <p className="petunjuk-geser">Geser tabel ke kiri/kanan untuk melihat kolom lain →</p>
    <div className="tabel-wrap" tabIndex={0} role="region" aria-label="Tabel manga, bisa digeser">
      <table>
        <colgroup>
          <col className="k-no" />
          <col className="k-img" />
          <col className="k-judul" />
          <col className="k-genre" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th>No</th>
            <th>Image</th>
            <th>Judul</th>
            <th>Genre</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((manga, index) => (
            <BarisManga
              key={manga.id}
              nomor={index + 1}
              manga={manga}
              terpilih={manga.id === idTerpilih}
              onPilih={onPilih}
            />
          ))}
        </tbody>
      </table>

      {daftar.length === 0 && (
        <p className="kosong-teks">
          {memuat ? "Memuat data..." : totalData === 0 ? "Belum ada data manga" : "Manga dengan judul tersebut tidak ditemukan"}
        </p>
      )}

      {adaLagi && (
        <button className="tombol-solo muat-lagi" onClick={onMuatLagi}>
          Muat lebih banyak
        </button>
      )}
    </div>
    </>
  );
}

export default TabelManga;