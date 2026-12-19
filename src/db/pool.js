const { Pool, types } = require('pg');
const { databaseUrl } = require('../config');

// Kolom DATE dikembalikan apa adanya ("2026-12-20"), bukan objek Date,
// supaya tidak bergeser karena zona waktu.
types.setTypeParser(1082, (value) => value);

function buildConnection(url) {
  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url);
  if (isLocal) return { connectionString: url, ssl: false };

  // Parameter SSL di URL diganti pengaturan ssl di bawah (Neon, Supabase, dll.)
  const parsed = new URL(url);
  parsed.searchParams.delete('sslmode');
  parsed.searchParams.delete('channel_binding');
  return { connectionString: parsed.toString(), ssl: { rejectUnauthorized: false } };
}

const pool = new Pool({
  ...buildConnection(databaseUrl),
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
});

module.exports = pool;
