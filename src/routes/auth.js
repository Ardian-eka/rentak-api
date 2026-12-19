const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { signToken, requireAuth } = require('../middleware/auth');
const { validate } = require('../utils/validate');
const { ok, HttpError } = require('../utils/response');
const { jwtExpiresIn } = require('../config');

const router = express.Router();

const loginFields = {
  email: { type: 'email', label: 'Email', required: true },
  password: { type: 'string', label: 'Password', required: true },
};

const registerFields = {
  nama: { type: 'string', label: 'Nama', required: true, max: 100 },
  email: { type: 'email', label: 'Email', required: true },
  password: { type: 'string', label: 'Password', required: true, min: 6, max: 72 },
};

function publicUser(user) {
  return { id: user.id, nama: user.nama, email: user.email };
}

function tokenResponse(user) {
  return {
    token: signToken(user),
    token_type: 'Bearer',
    expires_in: jwtExpiresIn,
    user: publicUser(user),
  };
}

// POST /api/auth/login  { email, password }
router.post('/login', async (req, res) => {
  const { data, errors } = validate(loginFields, req.body, false);
  if (errors) throw new HttpError(422, 'Email dan password wajib diisi', errors);

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [data.email]);
  const user = rows[0];
  const cocok = user && (await bcrypt.compare(data.password, user.password_hash));
  if (!cocok) throw new HttpError(401, 'Email atau password salah');

  ok(res, tokenResponse(user), { message: 'Login berhasil' });
});

// POST /api/auth/register  { nama, email, password }
router.post('/register', async (req, res) => {
  const { data, errors } = validate(registerFields, req.body, false);
  if (errors) throw new HttpError(422, 'Data tidak valid', errors);

  const hash = await bcrypt.hash(data.password, 10);
  const { rows } = await pool.query(
    'INSERT INTO users (nama, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
    [data.nama, data.email, hash],
  );

  ok(res, tokenResponse(rows[0]), { status: 201, message: 'Registrasi berhasil' });
});

// GET /api/auth/me  (butuh token) -> data user yang sedang login
router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0]) throw new HttpError(401, 'Akun tidak ditemukan, silakan login ulang');
  ok(res, publicUser(rows[0]));
});

// POST /api/auth/refresh  (butuh token yang masih berlaku) -> token baru
router.post('/refresh', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0]) throw new HttpError(401, 'Akun tidak ditemukan, silakan login ulang');
  ok(res, tokenResponse(rows[0]), { message: 'Token diperbarui' });
});

// POST /api/auth/logout  (butuh token)
// Token JWT tidak disimpan di server, jadi logout cukup menghapus token di aplikasi.
router.post('/logout', requireAuth, (req, res) => {
  ok(res, null, { message: 'Logout berhasil, hapus token di aplikasi' });
});

module.exports = router;
