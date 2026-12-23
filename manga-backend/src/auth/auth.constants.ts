// Dibaca lewat fungsi (bukan konstanta top-level) agar .env sudah dimuat ConfigModule.
// Sengaja tanpa fallback: secret bawaan di repo bisa dipakai siapa pun untuk memalsukan token.
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET belum diisi');
  return secret;
}
