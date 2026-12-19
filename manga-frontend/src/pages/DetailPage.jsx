import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import Header from "../components/Header";
import { getChapterMangadex, getDetailMangadex } from "../api/mangadexApi";

const namaBahasa = (kode) => {
  try {
    return new Intl.DisplayNames(["id"], { type: "language" }).of(kode) ?? kode;
  } catch {
    return kode;
  }
};

// Gambar bebas dari user (manga.image) diprioritaskan; MangaDex hanya cadangan.
// Coba sumber gambar satu per satu; kalau gagal dimuat, pindah ke sumber berikutnya
function Cover({ sumber, alt }) {
  const [gagal, setGagal] = useState([]);
  const url = sumber.find((u) => u && !gagal.includes(u));
  if (!url) return <div className="detail-cover kosong">Tanpa gambar</div>;
  return (
    <img
      className="detail-cover"
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setGagal((g) => [...g, url])}
    />
  );
}

const labelStatus = { ongoing: "Berjalan", completed: "Tamat", hiatus: "Hiatus", cancelled: "Dibatalkan" };

function DetailPage({ daftarManga, memuat }) {
  const [, navigate] = useLocation();
  const { id } = useParams();
  const manga = daftarManga.find((m) => m.id === Number(id));
  const mdxId = manga?.mangadexId ?? "";

  const [det, setDet] = useState({ id: "", data: null, galat: "" });
  const [langPilihan, setLangPilihan] = useState(null);
  const [order, setOrder] = useState("asc");
  const [ch, setCh] = useState({ kunci: "", data: [], total: 0, offset: 0, galat: "" });
  const [memuatLagi, setMemuatLagi] = useState(false);

  // Detail manga dari MangaDex
  useEffect(() => {
    if (!mdxId) return;
    let batal = false;
    getDetailMangadex(mdxId)
      .then((data) => !batal && setDet({ id: mdxId, data, galat: "" }))
      .catch((e) => !batal && setDet({ id: mdxId, data: null, galat: e.message }));
    return () => {
      batal = true;
    };
  }, [mdxId]);

  const detail = det.id === mdxId ? det.data : null;
  const memuatDetail = Boolean(mdxId) && det.id !== mdxId;
  const bahasa = detail?.availableLanguages ?? [];
  const lang = langPilihan ?? (["en", "id"].find((l) => bahasa.includes(l)) || bahasa[0] || "");
  const kunci = `${mdxId}|${lang}|${order}`;

  // Chapter (halaman pertama) setiap kali manga / bahasa / urutan berubah
  useEffect(() => {
    if (!mdxId || !lang) return;
    let batal = false;
    getChapterMangadex(mdxId, { lang, order, offset: 0 })
      .then((r) => !batal && setCh({ kunci, data: r.data, total: r.total, offset: r.offset + r.count, galat: "" }))
      .catch((e) => !batal && setCh({ kunci, data: [], total: 0, offset: 0, galat: e.message }));
    return () => {
      batal = true;
    };
  }, [mdxId, lang, order, kunci]);

  const memuatChapter = Boolean(lang) && ch.kunci !== kunci;
  const adaLagi = ch.kunci === kunci && ch.offset < ch.total;

  const muatLagi = async () => {
    setMemuatLagi(true);
    try {
      const r = await getChapterMangadex(mdxId, { lang, order, offset: ch.offset });
      setCh((lama) => {
        const sudah = new Set(lama.data.map((c) => c.id));
        const tambahan = r.data.filter((c) => !sudah.has(c.id));
        return { ...lama, data: [...lama.data, ...tambahan], total: r.total, offset: r.offset + r.count };
      });
    } catch (e) {
      alert(e.message);
    } finally {
      setMemuatLagi(false);
    }
  };

  if (!manga) {
    return (
      <div className="halaman">
        <Header judul="Detail Manga" subjudul={memuat ? "Memuat data..." : "Data tidak ditemukan"} />
        <button className="tombol-solo" onClick={() => navigate("/")}>Kembali</button>
      </div>
    );
  }

  const deskripsi = detail?.description || manga.description;
  const chapterGalat = ch.kunci === kunci ? ch.galat : "";

  return (
    <div className="halaman">
      <Header judul={manga.judul} subjudul="Detail Manga" />

      <div className="detail">
        <Cover sumber={[manga.image, detail?.coverLarge, detail?.cover]} alt={manga.judul} />

        <div className="detail-info">
          <dl className="detail-meta">
            <dt>Genre</dt>
            <dd>{manga.genre || "-"}</dd>
            {detail && (
              <>
                <dt>Status</dt>
                <dd>{labelStatus[detail.status] ?? detail.status ?? "-"}</dd>
                <dt>Tahun</dt>
                <dd>{detail.year ?? "-"}</dd>
                <dt>Penulis</dt>
                <dd>{detail.authors.join(", ") || "-"}</dd>
                <dt>Artis</dt>
                <dd>{detail.artists.join(", ") || "-"}</dd>
                <dt>Bahasa asli</dt>
                <dd>{detail.originalLanguage ? namaBahasa(detail.originalLanguage) : "-"}</dd>
              </>
            )}
          </dl>

          {detail?.tags.length > 0 && (
            <div className="tags">
              {detail.tags.map((t) => (
                <span className="tag" key={t.name}>{t.name}</span>
              ))}
            </div>
          )}

          <p className="detail-desc">{deskripsi || "Belum ada deskripsi."}</p>
          {memuatDetail && <p className="catatan">Memuat detail dari MangaDex...</p>}
          {det.id === mdxId && det.galat && <p className="mdx-galat">Gagal memuat MangaDex: {det.galat}</p>}
        </div>
      </div>

      {!mdxId && (
        <p className="catatan">
          Manga ini belum terhubung ke MangaDex. Buka Update, cari judulnya di MangaDex, lalu simpan untuk
          menampilkan detail lengkap dan daftar chapter.
        </p>
      )}

      {mdxId && detail && (
        <section className="chapter-bagian">
          <div className="chapter-kontrol">
            <h2>Chapter {ch.kunci === kunci && ch.total > 0 ? `(${ch.total})` : ""}</h2>
            {bahasa.length > 0 && (
              <select value={lang} onChange={(e) => setLangPilihan(e.target.value)} aria-label="Bahasa chapter">
                {bahasa.map((b) => (
                  <option key={b} value={b}>{namaBahasa(b)}</option>
                ))}
              </select>
            )}
            <button onClick={() => setOrder(order === "asc" ? "desc" : "asc")}>
              {order === "asc" ? "Terlama dulu" : "Terbaru dulu"}
            </button>
          </div>

          {!lang && <p className="catatan">Belum ada chapter terjemahan di MangaDex.</p>}
          {memuatChapter && <p className="catatan">Memuat chapter...</p>}
          {chapterGalat && <p className="mdx-galat">{chapterGalat}</p>}
          {ch.kunci === kunci && !chapterGalat && lang && ch.data.length === 0 && (
            <p className="catatan">Tidak ada chapter untuk bahasa ini.</p>
          )}

          {ch.kunci === kunci && ch.data.length > 0 && (
            <ul className="chapter-daftar">
              {ch.data.map((c) => (
                <li key={c.id}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    <span className="chapter-judul">
                      {c.volume ? `Vol. ${c.volume} ` : ""}
                      {c.chapter ? `Ch. ${c.chapter}` : "Oneshot"}
                      {c.title ? ` — ${c.title}` : ""}
                    </span>
                    <span className="chapter-sub">
                      {c.group && <>{c.group} · </>}
                      {c.pages > 0 && <>{c.pages} hlm · </>}
                      {c.publishAt ? new Date(c.publishAt).toLocaleDateString("id-ID") : ""}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          {adaLagi && (
            <button className="tombol-solo" style={{ marginTop: 12 }} onClick={muatLagi} disabled={memuatLagi}>
              {memuatLagi ? "Memuat..." : "Muat lebih banyak"}
            </button>
          )}
          <p className="catatan">Chapter dibaca di MangaDex (membuka tab baru). Data dari api.mangadex.org.</p>
        </section>
      )}

      <div className="aksi detail-aksi">
        <button onClick={() => navigate("/")}>Kembali</button>
        <button onClick={() => navigate(`/update/${manga.id}`)}>Update</button>
      </div>
    </div>
  );
}

export default DetailPage;
