const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config');
const { HttpError } = require('../utils/response');

function getSecret() {
  if (!jwtSecret) throw new HttpError(500, 'JWT_SECRET belum diatur di environment variable server');
  return jwtSecret;
}

function signToken(user) {
  return jwt.sign({ sub: user.id, nama: user.nama, email: user.email }, getSecret(), {
    expiresIn: jwtExpiresIn,
  });
}

// Middleware: wajib ada header "Authorization: Bearer <token>"
function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Token tidak ditemukan. Kirim header Authorization: Bearer <token>');
  }

  try {
    const payload = jwt.verify(token, getSecret());
    req.user = { id: payload.sub, nama: payload.nama, email: payload.email };
    next();
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (err.name === 'TokenExpiredError') {
      throw new HttpError(401, 'Token kedaluwarsa, silakan login ulang');
    }
    throw new HttpError(401, 'Token tidak valid, silakan login ulang');
  }
}

module.exports = { signToken, requireAuth };
