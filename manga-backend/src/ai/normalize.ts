// Lapisan pertahanan terakhir: apa pun yang dibalas model dianggap TIDAK TERPERCAYA.
// Setiap field divalidasi ulang; bila tidak sesuai format -> nilai fallback.

export interface MangaDraft {
  judul: string;
  genre: string;
  description: string;
}
export interface NormalizedResult {
  draft: MangaDraft;
  fallbackFields: (keyof MangaDraft)[]; // field yang memakai fallback (info untuk UI)
}

const LIMIT = { judul: 150, genre: 100, description: 600 };

// buang karakter kontrol & tag HTML, rapikan spasi, potong sesuai batas
function bersihkan(v: unknown, batas: number): string {
  if (typeof v !== 'string') return '';
  return v
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, batas);
}

// Ambil objek JSON dari balasan mentah (boleh terbungkus ```json ... ```)
function parse(mentah: unknown): Record<string, unknown> | null {
  if (mentah && typeof mentah === 'object' && !Array.isArray(mentah)) {
    return mentah as Record<string, unknown>;
  }
  if (typeof mentah !== 'string') return null;
  const teks = mentah.replace(/```json|```/gi, '').trim();
  try {
    const obj = JSON.parse(teks);
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : null;
  } catch {
    return null;
  }
}

export function normalize(mentah: unknown): NormalizedResult {
  const obj = parse(mentah) ?? {};
  const fallbackFields: (keyof MangaDraft)[] = [];

  const judul = bersihkan(obj.judul, LIMIT.judul);

  // genre boleh array ["Aksi","Fantasi"] atau string "Aksi, Fantasi"; maksimal 3 genre
  const daftarGenre = Array.isArray(obj.genre)
    ? obj.genre
    : typeof obj.genre === 'string'
      ? obj.genre.split(',')
      : [];
  const genre = daftarGenre
    .map((g) => bersihkan(g, 30))
    .filter(Boolean)
    .slice(0, 3)
    .join(', ')
    .slice(0, LIMIT.genre);

  const description = bersihkan(obj.description, LIMIT.description);

  const draft = { judul, genre, description };
  (Object.keys(draft) as (keyof MangaDraft)[]).forEach((k) => {
    if (!draft[k]) fallbackFields.push(k); // kosong = fallback (string kosong, bukan data palsu)
  });
  return { draft, fallbackFields };
}
