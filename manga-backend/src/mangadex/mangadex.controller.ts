import {
  BadRequestException,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { MangadexService } from './mangadex.service';

@Controller('mangadex')
export class MangadexController {
  constructor(private readonly mangadex: MangadexService) {}

  // GET /mangadex/search?title=one piece&limit=8
  @Get('search')
  search(
    @Query('title') title?: string,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit = 10,
  ) {
    if (!title?.trim()) throw new BadRequestException('Parameter title wajib diisi');
    return this.mangadex.search(title.trim(), Math.min(Math.max(limit, 1), 20));
  }

  // GET /mangadex/manga/:id  -> detail lengkap
  @Get('manga/:id')
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.mangadex.detail(id);
  }

  // GET /mangadex/manga/:id/chapters?lang=en&order=asc&limit=100&offset=0
  @Get('manga/:id/chapters')
  chapters(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('lang') lang = 'en',
    @Query('order') order = 'asc',
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit = 100,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset = 0,
  ) {
    if (!/^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(lang)) throw new BadRequestException('Kode bahasa tidak valid');
    if (order !== 'asc' && order !== 'desc') throw new BadRequestException('order harus asc atau desc');
    return this.mangadex.chapters(id, {
      lang,
      order,
      limit: Math.min(Math.max(limit, 1), 100),
      offset: Math.max(offset, 0),
    });
  }
}
