const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const KUNCI = "manga_token";
const KUNCI_USER = "manga_user";

// Token disimpan di sessionStorage (hilang saat tab ditutup). Tidak ada API key AI di frontend:
// frontend hanya memegang token login milik pengguna.
export const ambilToken = () => sessionStorage.getItem(KUNCI);
export const ambilUsername = () => sessionStorage.getItem(KUNCI_USER) ?? "";
export const hapusToken = () => {
  sessionStorage.removeItem(KUNCI);
  sessionStorage.removeItem(KUNCI_USER);
};

async function post(path, body, token) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const pesan = Array.isArray(data.message) ? data.message.join(", ") : data.message;
    const err = new Error(pesan || `Request gagal (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function masuk(mode, username, password) {
  const data = await post(`/auth/${mode}`, { username, password }); // mode: "login" | "register"
  sessionStorage.setItem(KUNCI, data.accessToken);
  sessionStorage.setItem(KUNCI_USER, data.username);
  return data.username;
}

export const buatDrafManga = (teks) => post("/ai/manga-draft", { teks }, ambilToken());