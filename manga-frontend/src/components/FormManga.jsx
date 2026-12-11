import { useState } from "react";
import { cariMangadex } from "../api/mangadexApi";

// Ambil teks sebelum pemisah "---" (biasanya setelahnya berisi daftar link) dan batasi panjangnya
function ringkas(teks = "") {
  const bersih = teks.split(/\n\s*---/)[0].trim();
  return bersih.length > 600 ? `${bersih.slice(0, 600).trim()}…` : bersih;
}

function FormManga({ nilaiAwal, labelTombol, onSimpan, onBatal }) {
  const [judul, setJudul] = useState(nilaiAwal?.judul ?? "");
  const [genre, setGenre] = useState(nilaiAwal?.genre ?? "");
  const [image, setImage] = useState(nilaiAwal?.image ?? "");
  const [description, setDescription] = useState(nilaiAwal?.description ?? "");
  const [mangadexId, setMangadexId] = useState(nilaiAwal?.mangadexId ?? "");

  const [kata, setKata] = useState("");
  const [hasil, setHasil] = useState([]);
  const [mencari, setMencari] = useState(false);
  const [galat, setGalat] = useState("");

  const cari = async () => {
    if (!kata.trim()) return;
    setMencari(true);
    setGalat("");
    try {
      const res = await cariMangadex(kata.trim());
      setHasil(res.data);
      if (res.data.length === 0) setGalat("Tidak ada hasil di MangaDex");
    } catch (e) {
      setHasil([]);
      setGalat(e.message);
    } finally {
      setMencari(false);
    }
  };

  const pilih = (m) => {
    setJudul(m.judul);
    setGenre(
      m.tags
        .filter((t) => t.group === "genre")
        .slice(0, 3)
        .map((t) => t.name)
        .join(", ")
    );
    setImage(m.cover);
    setDescription(ringkas(m.description));
    setMangadexId(m.id);
    setHasil([]);
    setGalat("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!judul.trim()) {
      alert("Judul tidak boleh kosong");
      return;
    }
    onSimpan({ judul: judul.trim(), genre, image, description, mangadexId: mangadexId || null });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="mdx-cari">
        <label>
          Cari di MangaDex (opsional, mengisi form otomatis)
          <div className="mdx-baris">
            <input
              value={kata}
              onChange={(e) => setKata(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  cari();
                }
              }}
              placeholder="mis. One Piece"
            />
            <button type="button" onClick={cari} disabled={mencari}>
              {mencari ? "Mencari..." : "Cari"}
            </button>
          </div>
        </label>
        {galat && <p className="mdx-galat">{galat}</p>}
        {hasil.length > 0 && (
          <ul className="mdx-hasil">
            {hasil.map((m) => (
              <li key={m.id}>
                {m.cover ? <img src={m.cover} alt="" /> : <img alt="" />}
                <div>
                  <strong>{m.judul}</strong>
                  <small>
                    {m.year ?? "-"} · {m.status ?? "-"}
                  </small>
                </div>
                <button type="button" onClick={() => pilih(m)}>
                  Pilih
                </button>
              </li>
            ))}
          </ul>
        )}
        {mangadexId && (
          <p className="mdx-terhubung">
            Terhubung ke MangaDex
            <button type="button" onClick={() => setMangadexId("")}>
              Lepas
            </button>
          </p>
        )}
      </div>

      <label>
        Judul
        <input value={judul} onChange={(e) => setJudul(e.target.value)} />
      </label>
      <label>
        Genre
        <input value={genre} onChange={(e) => setGenre(e.target.value)} />
      </label>
      <label>
        URL gambar
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
      </label>
      <label>
        Description
        <textarea rows="4" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <div className="aksi">
        <button type="submit">{labelTombol}</button>
        <button type="button" onClick={onBatal}>Batal</button>
      </div>
    </form>
  );
}

export default FormManga;
