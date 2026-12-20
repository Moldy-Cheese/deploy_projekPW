import { useState } from "react";
import { ambilToken, ambilUsername, buatDrafManga, hapusToken, masuk } from "../api/aiApi";

// Human-in-the-loop: komponen ini HANYA memanggil onDraft(draf) untuk mengisi field form.
// Tidak ada pemanggilan simpan di sini; penyimpanan tetap lewat tombol "Simpan" milik form.
function AiDraft({ onDraft }) {
  const [login, setLogin] = useState(Boolean(ambilToken()));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [teks, setTeks] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  const [info, setInfo] = useState("");

  const auth = async (mode) => {
    setSibuk(true);
    setGalat("");
    try {
      await masuk(mode, username.trim(), password);
      setLogin(true);
      setPassword("");
    } catch (e) {
      setGalat(e.message);
    } finally {
      setSibuk(false);
    }
  };

  const isi = async () => {
    setSibuk(true);
    setGalat("");
    setInfo("");
    try {
      const { draft, fallbackFields } = await buatDrafManga(teks);
      onDraft(draft);
      setInfo(
        fallbackFields.length
          ? `Draf terisi sebagian (field kosong: ${fallbackFields.join(", ")}). Lengkapi manual.`
          : "Draf terisi. Periksa dulu, lalu tekan Simpan jika sudah benar."
      );
    } catch (e) {
      if (e.status === 401) {
        hapusToken();
        setLogin(false);
      }
      setGalat(e.message);
    } finally {
      setSibuk(false);
    }
  };

  const keluar = () => {
    hapusToken();
    setLogin(false);
    setInfo("");
    setGalat("");
  };

  return (
    <div className="mdx-cari ai-draf">
      {!login ? (
        <>
          <strong>Isi form dengan AI (draft)</strong>
          <small>Login dulu untuk memakai fitur AI.</small>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
          <div className="ai-aksi">
            <button type="button" disabled={sibuk} onClick={() => auth("login")}>Masuk</button>
            <button type="button" disabled={sibuk} onClick={() => auth("register")}>Daftar</button>
          </div>
        </>
      ) : (
        <>
          <div className="ai-kepala">
            <strong>Isi form dengan AI (draft)</strong>
            <span className="ai-user" title={ambilUsername()}>{ambilUsername()}</span>
          </div>
          <textarea
            maxLength={2000}
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder="Tempel sinopsis / catatan bebas terkait manga di sini (minimal 10 karakter)."
          />
          <div className="ai-aksi">
            <button type="button" disabled={sibuk || teks.trim().length < 10} onClick={isi}>
              {sibuk ? "Memproses..." : "Isi dengan AI"}
            </button>
            <button type="button" onClick={keluar}>Keluar</button>
          </div>
        </>
      )}
      {galat && <p className="mdx-galat">{galat}</p>}
      {info && <p className="mdx-terhubung">{info}</p>}
    </div>
  );
}

export default AiDraft;