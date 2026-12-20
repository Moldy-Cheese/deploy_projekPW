import { IsString, MaxLength, MinLength } from 'class-validator';

// Validasi input SEBELUM teks dikirim ke model: batasi panjang agar biaya/abuse terkendali.
export class DraftMangaDto {
  @IsString({ message: 'teks harus berupa string' })
  @MinLength(10, { message: 'teks minimal 10 karakter' })
  @MaxLength(2000, { message: 'teks maksimal 2000 karakter' })
  teks: string;
}
