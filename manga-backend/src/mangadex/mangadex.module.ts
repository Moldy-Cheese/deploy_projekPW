import { Module } from '@nestjs/common';
import { MangadexController } from './mangadex.controller';
import { MangadexService } from './mangadex.service';

@Module({
  controllers: [MangadexController],
  providers: [MangadexService],
})
export class MangadexModule {}
