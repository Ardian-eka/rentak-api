const { HttpError, fail } = require('../utils/response');

// Ambil nama kolom dari pesan PostgreSQL, misalnya "Key (plat_nomor)=(D 1 AB) already exists."
function columnFromDetail(detail = '') {
  const match = detail.match(/Key \(([^)]+)\)/);
  return match ? match[1] : null;
}

function tableFromDetail(detail = '') {
  const match = detail.match(/from table "([^"]+)"/);
  return match ? match[1] : null;
}

function notFound(req, res) {
  return fail(res, 404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return fail(res, err.status, err.message, err.errors);
  }

  // Body bukan JSON yang valid
  if (err.type === 'entity.parse.failed') {
    return fail(res, 400, 'Body request harus berupa JSON yang valid');
  }

  // Error dari PostgreSQL
  switch (err.code) {
    case '23505': {
      const column = columnFromDetail(err.detail);
      return fail(res, 409, `Data dengan ${column || 'nilai tersebut'} yang sama sudah ada`, column
        ? { [column]: `${column} sudah dipakai data lain` }
        : undefined);
    }
    case '23503': {
      const table = tableFromDetail(err.detail);
      if (table) {
        return fail(res, 409, `Data tidak bisa dihapus karena masih dipakai di data ${table}`);
      }
      return fail(res, 422, 'Data relasi yang dipilih tidak ditemukan');
    }
    case '23514':
    case '22P02':
    case '22003':
      return fail(res, 422, 'Ada nilai yang tidak valid');
    case 'ECONNREFUSED':
    case 'ENOTFOUND':
    case '28P01':
    case '3D000':
      console.error(err);
      return fail(res, 503, 'Database tidak bisa dihubungi. Periksa DATABASE_URL di server');
    default:
      console.error(err);
      return fail(res, 500, 'Terjadi kesalahan di server');
  }
}

module.exports = { notFound, errorHandler };
