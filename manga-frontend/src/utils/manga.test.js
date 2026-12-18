import { describe, it, expect } from "vitest";
import { ringkas, filterManga, validasiManga, ambilHalaman } from "./manga";

describe("ringkas", () => {
  it("happy path: teks pendek dikembalikan apa adanya", () => {
    // Arrange
    const teks = "Bajak laut mencari harta karun.";
    // Act
    const hasil = ringkas(teks);
    // Assert
    expect(hasil).toBe(teks);
  });

  it("membuang bagian setelah pemisah ---", () => {
    const hasil = ringkas("Sinopsis\n---\n[Link MAL](https://mal.net)");
    expect(hasil).toBe("Sinopsis");
  });

  it("edge: teks lebih panjang dari batas dipotong dan diakhiri …", () => {
    const hasil = ringkas("a".repeat(700), 600);
    expect(hasil).toHaveLength(601); // 600 karakter + "…"
    expect(hasil.endsWith("…")).toBe(true);
  });

  it("edge: input bukan string / kosong -> string kosong", () => {
    expect(ringkas(null)).toBe("");
    expect(ringkas(123)).toBe("");
    expect(ringkas()).toBe("");
  });
});

describe("filterManga", () => {
  const data = [
    { id: 1, judul: "One Piece" },
    { id: 2, judul: "Naruto" },
    { id: 3, judul: "One Punch Man" },
  ];

  it("happy path: cocok sebagian judul, tanpa peka huruf besar/kecil", () => {
    const hasil = filterManga(data, "ONE");
    expect(hasil.map((m) => m.id)).toEqual([1, 3]);
  });

  it("edge: kata kunci kosong atau spasi -> semua data", () => {
    expect(filterManga(data, "")).toHaveLength(3);
    expect(filterManga(data, "   ")).toHaveLength(3);
  });

  it("edge: tidak ada yang cocok -> array kosong", () => {
    expect(filterManga(data, "bleach")).toEqual([]);
  });

  it("edge: data tanpa judul tidak menyebabkan error dan array asli tidak berubah", () => {
    const kotor = [{ id: 9 }, { id: 10, judul: "Bleach" }];
    const salinan = [...kotor];
    expect(filterManga(kotor, "bleach")).toEqual([{ id: 10, judul: "Bleach" }]);
    expect(kotor).toEqual(salinan);
  });
});

describe("validasiManga", () => {
  it("happy path: judul terisi dan URL valid", () => {
    const hasil = validasiManga({ judul: "Naruto", image: "https://x.com/a.jpg" });
    expect(hasil).toEqual({ valid: true, pesan: "" });
  });

  it("happy path: gambar boleh kosong", () => {
    expect(validasiManga({ judul: "Naruto", image: "" }).valid).toBe(true);
  });

  it("edge: judul kosong atau hanya spasi ditolak", () => {
    expect(validasiManga({ judul: "" }).valid).toBe(false);
    const hasil = validasiManga({ judul: "   " });
    expect(hasil.valid).toBe(false);
    expect(hasil.pesan).toMatch(/judul/i);
  });

  it("edge: URL gambar tanpa http(s) ditolak; tanpa argumen tidak error", () => {
    expect(validasiManga({ judul: "A", image: "ftp://x.com/a.jpg" }).valid).toBe(false);
    expect(validasiManga().valid).toBe(false);
  });
});

describe("ambilHalaman", () => {
  const data = Array.from({ length: 45 }, (_, i) => i + 1);

  it("happy path: halaman 1 -> 20 data pertama", () => {
    expect(ambilHalaman(data, 1, 20)).toHaveLength(20);
  });

  it("halaman 3 -> 45 data (tidak melebihi total)", () => {
    expect(ambilHalaman(data, 3, 20)).toHaveLength(45);
  });

  it("edge: halaman 0 / negatif diperlakukan sebagai halaman 1", () => {
    expect(ambilHalaman(data, 0, 20)).toHaveLength(20);
    expect(ambilHalaman(data, -5, 20)).toHaveLength(20);
  });
});
