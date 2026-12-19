// Menjalankan API di laptop: npm start
const app = require('./app');
const { port } = require('./config');
const { ensureDatabase } = require('./db/migrate');

ensureDatabase()
  .then(() => {
    app.listen(port, () => console.log(`Rentak API berjalan di http://localhost:${port}`));
  })
  .catch((err) => {
    console.error('Gagal menyiapkan database:', err.message);
    process.exit(1);
  });
