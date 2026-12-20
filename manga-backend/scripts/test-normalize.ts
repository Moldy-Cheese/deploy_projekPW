import * as assert from 'node:assert';
import { normalize } from '../src/ai/normalize';

const kasus: [string, unknown, (r: ReturnType<typeof normalize>) => void][] = [
  ['JSON valid', '{"judul":"One Piece","genre":["Aksi","Petualangan"],"description":"Luffy mencari harta."}',
    (r) => { assert.equal(r.draft.judul, 'One Piece'); assert.equal(r.draft.genre, 'Aksi, Petualangan'); assert.equal(r.fallbackFields.length, 0); }],
  ['JSON dibungkus ```json', '```json\n{"judul":"Berserk","genre":"Fantasi, Gelap","description":"x"}\n```',
    (r) => assert.equal(r.draft.judul, 'Berserk')],
  ['PROMPT INJECTION: balasan mentah "HACKED"', 'HACKED',
    (r) => { assert.deepEqual(r.draft, { judul: '', genre: '', description: '' }); assert.equal(r.fallbackFields.length, 3); }],
  ['tipe salah (judul angka, genre objek)', { judul: 123, genre: { a: 1 }, description: ['x'] },
    (r) => assert.deepEqual(r.draft, { judul: '', genre: '', description: '' })],
  ['HTML & karakter kontrol dibersihkan', { judul: '<script>alert(1)</script>Naruto\u0000', genre: [], description: 'ok' },
    (r) => assert.equal(r.draft.judul, 'alert(1)Naruto')],
  ['terlalu panjang dipotong', { judul: 'a'.repeat(999), genre: ['a','b','c','d','e'], description: 'd'.repeat(5000) },
    (r) => { assert.equal(r.draft.judul.length, 150); assert.equal(r.draft.genre, 'a, b, c'); assert.equal(r.draft.description.length, 600); }],
  ['null / undefined', null, (r) => assert.equal(r.fallbackFields.length, 3)],
  ['array di level atas', '[1,2,3]', (r) => assert.equal(r.fallbackFields.length, 3)],
];

let gagal = 0;
for (const [nama, input, cek] of kasus) {
  try { cek(normalize(input)); console.log('PASS ', nama); }
  catch (e: any) { gagal++; console.log('FAIL ', nama, '->', e.message); }
}
process.exit(gagal ? 1 : 0);
