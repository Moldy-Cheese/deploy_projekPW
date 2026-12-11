import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';

const BASE = 'https://api.mangadex.org';
const COVER_BASE = 'https://uploads.mangadex.org/covers';
const HEADERS = { 'User-Agent': 'MangaSheva/1.0 (tugas kuliah)', Accept: 'application/json' };
const TTL_MS = 5 * 60 * 1000; // cache 5 menit agar hemat request (MangaDex punya rate limit)

type Param = [string, string];

@Injectable()
export class MangadexService {
  private cache = new Map<string, { exp: number; data: any }>();

  // ---------- pemanggil API ----------
  private async get(path: string, params: Param[] = []) {
    const qs = new URLSearchParams(params).toString();
    const url = `${BASE}${path}${qs ? `?${qs}` : ''}`;

    const hit = this.cache.get(url);
    if (hit && hit.exp > Date.now()) return hit.data;

    let res: Response;
    try {
      res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
    } catch {
      throw new BadGatewayException('Tidak dapat menghubungi MangaDex');
    }
    if (res.status === 404) throw new NotFoundException('Data tidak ditemukan di MangaDex');
    if (res.status === 429) {
      throw new BadGatewayException('Terlalu banyak permintaan ke MangaDex, coba lagi sebentar');
    }
    if (!res.ok) throw new BadGatewayException(`MangaDex membalas status ${res.status}`);

    const data = await res.json();
    if (this.cache.size > 200) this.cache.clear();
    this.cache.set(url, { exp: Date.now() + TTL_MS, data });
    return data;
  }

  // ---------- helper pemetaan ----------
  private pick(obj?: Record<string, string>, prefer = ['en', 'id']): string {
    if (!obj) return '';
    for (const k of prefer) if (obj[k]) return obj[k];
    return Object.values(obj)[0] ?? '';
  }

  private cover(m: any, size: 256 | 512 = 256): string {
    const rel = m.relationships?.find((r: any) => r.type === 'cover_art');
    const file = rel?.attributes?.fileName;
    return file ? `${COVER_BASE}/${m.id}/${file}.${size}.jpg` : '';
  }

  private names(m: any, type: 'author' | 'artist'): string[] {
    const list = (m.relationships ?? [])
      .filter((r: any) => r.type === type && r.attributes?.name)
      .map((r: any) => r.attributes.name as string);
    return [...new Set<string>(list)];
  }

  private mapManga(m: any) {
    const a = m.attributes ?? {};
    return {
      id: m.id as string,
      judul: this.pick(a.title),
      description: this.pick(a.description),
      status: a.status ?? null,
      year: a.year ?? null,
      contentRating: a.contentRating ?? null,
      originalLanguage: a.originalLanguage ?? null,
      lastChapter: a.lastChapter ?? null,
      availableLanguages: (a.availableTranslatedLanguages ?? []).filter(Boolean) as string[],
      tags: (a.tags ?? []).map((t: any) => ({
        name: this.pick(t.attributes?.name),
        group: t.attributes?.group as string,
      })),
      authors: this.names(m, 'author'),
      artists: this.names(m, 'artist'),
      cover: this.cover(m, 256),
      coverLarge: this.cover(m, 512),
    };
  }

  // ---------- fitur ----------
  async search(title: string, limit = 10) {
    const json = await this.get('/manga', [
      ['title', title],
      ['limit', String(limit)],
      ['includes[]', 'cover_art'],
      ['contentRating[]', 'safe'],
      ['contentRating[]', 'suggestive'],
      ['order[relevance]', 'desc'],
    ]);
    return { total: json.total as number, data: (json.data ?? []).map((m: any) => this.mapManga(m)) };
  }

  async detail(id: string) {
    const json = await this.get(`/manga/${id}`, [
      ['includes[]', 'cover_art'],
      ['includes[]', 'author'],
      ['includes[]', 'artist'],
    ]);
    return this.mapManga(json.data);
  }

  async chapters(id: string, o: { lang: string; order: 'asc' | 'desc'; limit: number; offset: number }) {
    const json = await this.get(`/manga/${id}/feed`, [
      ['translatedLanguage[]', o.lang],
      ['limit', String(o.limit)],
      ['offset', String(o.offset)],
      ['order[volume]', o.order],
      ['order[chapter]', o.order],
      ['includes[]', 'scanlation_group'],
      ['contentRating[]', 'safe'],
      ['contentRating[]', 'suggestive'],
    ]);

    const mentah: any[] = json.data ?? [];
    const terlihat = new Set<string>();
    const data: any[] = [];
    for (const c of mentah) {
      const a = c.attributes ?? {};
      // satu chapter bisa diunggah beberapa grup: tampilkan yang pertama saja per nomor chapter
      const kunci = a.chapter != null ? `${a.volume ?? ''}|${a.chapter}` : c.id;
      if (terlihat.has(kunci)) continue;
      terlihat.add(kunci);

      const grup = (c.relationships ?? []).find((r: any) => r.type === 'scanlation_group');
      data.push({
        id: c.id as string,
        volume: a.volume ?? null,
        chapter: a.chapter ?? null,
        title: a.title ?? '',
        pages: a.pages ?? 0,
        publishAt: a.publishAt ?? null,
        language: a.translatedLanguage ?? o.lang,
        group: grup?.attributes?.name ?? '',
        // chapter eksternal (mis. penerbit resmi) punya externalUrl, selain itu dibaca di mangadex.org
        url: (a.externalUrl as string) || `https://mangadex.org/chapter/${c.id}`,
      });
    }
    return {
      total: json.total as number, // total chapter mentah di MangaDex
      offset: o.offset,
      count: mentah.length, // jumlah mentah pada halaman ini (dipakai untuk offset berikutnya)
      data,
    };
  }
}
