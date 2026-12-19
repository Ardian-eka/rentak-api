require('dotenv').config({ quiet: true });
const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

function buatKunciDariDatabase() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) return crypto.createHash('sha256').update(`rentak-jwt:${url}`).digest('hex');
  return isProduction ? null : 'rahasia-lokal-jangan-dipakai-di-hosting';
}

module.exports = {
  isProduction,
  port: Number(process.env.PORT) || 3000,
  // Vercel + Neon mengisi DATABASE_URL (atau POSTGRES_URL) secara otomatis
  databaseUrl:
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    'postgres://postgres:postgres@localhost:5432/rentak',
  // Kunci untuk menandatangani token JWT. Kalau JWT_SECRET tidak diisi di hosting,
  // kunci dibuat otomatis dari DATABASE_URL (yang juga rahasia), jadi tetap aman.
  jwtSecret: process.env.JWT_SECRET || buatKunciDariDatabase(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  autoSeed: process.env.AUTO_SEED !== 'false',
  // Opsional: paksa base URL untuk link gambar, misalnya https://rentak-api.vercel.app
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
};
