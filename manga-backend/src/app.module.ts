import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { MangaModule } from './manga/manga.module';
import { MangadexModule } from './mangadex/mangadex.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';

@Module({
  // ConfigModule memuat .env ke process.env (JWT_SECRET, GROQ_API_KEY)
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, MangaModule, MangadexModule, AuthModule, AiModule],
})
export class AppModule {}
