const pool = require('./pool');
const { autoSeed } = require('../config');
const { seed } = require('./seed');

const schemaSql = require('./schema');

// Membuat tabel (kalau belum ada) dan mengisi data awal (kalau masih kosong).
// Advisory lock mencegah dua instance serverless mengisi data bersamaan.
async function migrate({ reset = false } = {}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(724501)');
    if (reset) {
      await client.query(`DROP TABLE IF EXISTS pembayaran, penyewaan, promo, sopir, pelanggan,
        mobil, cabang, kategori, merek, users CASCADE`);
      await client.query('DROP SEQUENCE IF EXISTS penyewaan_kode_seq');
    }
    await client.query(schemaSql);
    const { rows } = await client.query('SELECT COUNT(*)::int AS jumlah FROM users');
    if (rows[0].jumlah === 0 && (autoSeed || reset)) {
      await seed(client);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

let ready = null;

// Dipanggil di setiap request, tetapi migrasi hanya berjalan sekali per instance.
function ensureDatabase() {
  if (!ready) {
    ready = migrate().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

module.exports = { migrate, ensureDatabase };
