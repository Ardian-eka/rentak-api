require('dotenv').config({ quiet: true });

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

module.exports = {
  isProduction,
  port: Number(process.env.PORT) || 3000,
  // Vercel + Neon mengisi DATABASE_URL (atau POSTGRES_URL) secara otomatis
  databaseUrl:
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    'postgres://postgres:postgres@localhost:5432/rentak',
  // Wajib diisi di hosting. Nilai cadangan hanya untuk menjalankan di laptop.
  jwtSecret: process.env.JWT_SECRET || (isProduction ? null : 'rahasia-lokal-jangan-dipakai-di-hosting'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  autoSeed: process.env.AUTO_SEED !== 'false',
  // Opsional: paksa base URL untuk link gambar, misalnya https://rentak-api.vercel.app
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
};
