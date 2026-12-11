import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { MangaModule } from './manga/manga.module';
import { MangadexModule } from './mangadex/mangadex.module';

@Module({
  imports: [PrismaModule, MangaModule, MangadexModule],
})
export class AppModule {}
