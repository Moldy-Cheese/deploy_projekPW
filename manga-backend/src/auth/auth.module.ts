import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { getJwtSecret } from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

// @Global + export JwtModule agar JwtAuthGuard bisa dipakai di module lain (mis. AiModule)
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        return { secret: getJwtSecret(), signOptions: { expiresIn: '2h' } };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [JwtModule, JwtAuthGuard],
})
export class AuthModule {}
