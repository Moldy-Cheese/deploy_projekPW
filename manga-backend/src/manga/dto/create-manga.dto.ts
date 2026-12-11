import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateMangaDto {
  @IsString()
  @IsNotEmpty({ message: 'judul tidak boleh kosong' })
  judul: string;

  @IsOptional()
  @IsString()
  genre?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  description?: string;

  // id manga di MangaDex (UUID); null = tidak terhubung
  @IsOptional()
  @IsUUID()
  mangadexId?: string | null;
}
