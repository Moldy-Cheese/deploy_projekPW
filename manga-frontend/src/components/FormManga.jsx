import { useState } from "react";
import { cariMangadex } from "../api/mangadexApi";
import { ringkas, validasiManga } from "../utils/manga";
import AiDraft from "./AiDraft";

// Pratinjau gambar; disembunyikan kalau URL tidak bisa dimuat (key={url} mereset status)
function Pratinjau({ url }) {
  const [gagal, setGagal] = useState(false);
  if (!url || !/^https?:\/\//i.test(url.trim())) return null;
  if (gagal) return <small className="mdx-galat">Gambar tidak bisa dimuat dari URL ini</small>;
  return (
    <img
      src={url.trim()}
      alt="Pratinjau"
      referrerPolicy="no-referrer"
      onError={() => setGagal(true)}
      style={{ width: 96, height: 135, objectFit: "cover", marginTop: 6, display: "block" }}
    />
  );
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
    // gambar yang sudah diisi user tidak ditimpa; MangaDex hanya mengisi kalau masih kosong
    setImage((lama) => (lama.trim() ? lama : m.cover));
    setDescription(ringkas(m.description));
    setMangadexId(m.id);
    setHasil([]);
    setGalat("");
  };

  // Hasil AI hanya mengisi field sebagai DRAF (field kosong dari AI tidak menimpa isian pengguna).
  const terapkanDraf = (d) => {
    if (d.judul) setJudul(d.judul);
    if (d.genre) setGenre(d.genre);
    if (d.description) setDescription(d.description);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cek = validasiManga({ judul, image });
    if (!cek.valid) {
      alert(cek.pesan);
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
                {m.cover ? <img src={m.cover} alt="" loading="lazy" decoding="async" /> : <img alt="" />}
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

      <AiDraft onDraft={terapkanDraf} />

      <label>
        Judul
        <input value={judul} onChange={(e) => setJudul(e.target.value)} />
      </label>
      <label>
        Genre
        <input value={genre} onChange={(e) => setGenre(e.target.value)} />
      </label>
      <label>
        URL gambar (bebas, tidak harus dari MangaDex)
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
        <Pratinjau key={image} url={image} />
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
