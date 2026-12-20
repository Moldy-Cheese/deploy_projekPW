import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { DraftMangaDto } from './dto/draft-manga.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard) // hanya pengguna yang sudah login
export class AiController {
  constructor(private readonly ai: AiService) {}

  // POST /ai/manga-draft  { "teks": "..." } -> { draft: {judul, genre, description}, fallbackFields: [] }
  // Hanya MENGEMBALIKAN draf; tidak menyimpan apa pun ke database.
  @Post('manga-draft')
  draft(@Body() dto: DraftMangaDto) {
    return this.ai.draftManga(dto.teks);
  }
}
