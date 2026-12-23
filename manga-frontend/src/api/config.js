// Satu-satunya tempat alamat backend ditentukan. Nilai berasal dari environment variable
// VITE_API_URL yang ditanam saat build (bukan saat aplikasi berjalan).
// Fallback localhost hanya untuk pengembangan; build production ditolak di vite.config.js bila kosong.
export const API_BASE = (import.meta.env.VITE_API_URL ?? "http://localhost:3001").replace(/\/+$/, "");
