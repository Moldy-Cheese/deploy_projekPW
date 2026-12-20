import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: AuthDto) {
    const ada = await this.prisma.user.findUnique({ where: { username: dto.username } });
    if (ada) throw new ConflictException('Username sudah dipakai');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({ data: { username: dto.username, passwordHash } });
    return this.token(user.id, user.username);
  }

  async login(dto: AuthDto) {
    const user = await this.prisma.user.findUnique({ where: { username: dto.username } });
    // pesan sama untuk "user tidak ada" dan "password salah" agar akun tidak bisa ditebak
    const cocok = user && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!user || !cocok) throw new UnauthorizedException('Username atau password salah');
    return this.token(user.id, user.username);
  }

  private async token(id: number, username: string) {
    return { accessToken: await this.jwt.signAsync({ sub: id, username }), username };
  }
}
