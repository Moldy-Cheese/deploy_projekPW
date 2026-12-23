import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

// CORS_ORIGIN = origin frontend (tanpa path), boleh lebih dari satu dipisah koma.
// Contoh: https://manga-sheva.vercel.app
function originDiizinkan(): string[] {
  const daftar = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, '')) // buang "/" di akhir: origin tidak pernah diakhiri "/"
    .filter(Boolean);

  if (daftar.length > 0) return daftar;
  if (process.env.NODE_ENV === 'production') {
    // Gagal cepat dan jelas, daripada server hidup tetapi semua request browser ditolak CORS
    throw new Error('CORS_ORIGIN belum diisi (origin frontend untuk CORS)');
  }
  return ['http://localhost:5173', 'http://localhost:4173']; // default khusus pengembangan lokal
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet()); // header keamanan standar

  // Izinkan frontend (origin dari environment variable) memanggil API ini
  app.enableCors({
    origin: originDiizinkan(),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'], // Authorization dipakai endpoint /ai (JWT)
    maxAge: 86400, // browser boleh cache hasil preflight 24 jam
  });

  // Validasi otomatis body request berdasarkan DTO
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  const port = Number(process.env.PORT ?? 3001); // hosting menyuntikkan PORT sendiri
  await app.listen(port, '0.0.0.0'); // 0.0.0.0 agar bisa dijangkau dari luar container
  console.log(`API berjalan di port ${port}`);
}
bootstrap();
