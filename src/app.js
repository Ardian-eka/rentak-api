const express = require('express');
const cors = require('cors');

const pool = require('./db/pool');
const { ensureDatabase } = require('./db/migrate');
const { requireAuth } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { createCrudRouter } = require('./resources/crudRouter');
const resources = require('./resources');
const authRoutes = require('./routes/auth');
const galeriRoutes = require('./routes/galeri');
const katalogRoutes = require('./routes/katalog');
const { ok } = require('./utils/response');

const app = express();

app.set('trust proxy', true);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Info API (tanpa token)
app.get(['/', '/api'], (req, res) => {
  ok(res, {
    nama: 'Rentak API',
    deskripsi: 'REST API penyewaan mobil untuk tugas besar Pemrograman Perangkat Bergerak',
    login: 'POST /api/auth/login',
    katalog_publik: 'GET /api/katalog (tanpa token)',
    resource: resources.map(({ pemilik, def }) => ({ endpoint: `/api${def.path}`, pemilik })),
  });
});

// Semua endpoint /api di bawah ini butuh database yang sudah siap
app.use('/api', async (req, res, next) => {
  await ensureDatabase();
  next();
});

app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  ok(res, { status: 'ok', waktu: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);

// Katalog untuk pelanggan: publik, tanpa token
app.use('/api/katalog', katalogRoutes);

// Semua resource butuh header Authorization: Bearer <token>
app.use('/api/gambar', requireAuth, galeriRoutes);
for (const { def } of resources) {
  app.use(`/api${def.path}`, requireAuth, createCrudRouter(def));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
