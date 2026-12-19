// Menghapus semua tabel lalu mengisi ulang data awal.
// Pakai sebelum demo kalau data sudah berantakan:
//   DATABASE_URL="postgres://..." npm run db:reset
const pool = require('../src/db/pool');
const { migrate } = require('../src/db/migrate');

migrate({ reset: true })
  .then(() => console.log('Database berhasil di-reset dan diisi data awal.'))
  .catch((err) => {
    console.error('Gagal reset database:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
