const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// Semua request ke MangaDex lewat backend (/mangadex/*), bukan langsung dari browser (CORS)
async function get(path, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}/mangadex${path}${qs ? `?${qs}` : ""}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const pesan = Array.isArray(err.message) ? err.message.join(", ") : err.message;
    throw new Error(pesan || `Request gagal (${res.status})`);
  }
  return res.json();
}

export const cariMangadex = (title) => get("/search", { title, limit: 8 });
export const getDetailMangadex = (id) => get(`/manga/${id}`);
export const getChapterMangadex = (id, { lang = "en", order = "asc", offset = 0, limit = 100 } = {}) =>
  get(`/manga/${id}/chapters`, { lang, order, offset, limit });
