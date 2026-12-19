// Format respons yang sama untuk semua endpoint:
// sukses -> { success: true, message?, data, meta? }
// gagal  -> { success: false, message, errors? }

class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function ok(res, data, { message, status = 200, meta } = {}) {
  const body = { success: true };
  if (message) body.message = message;
  body.data = data;
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

function fail(res, status, message, errors) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
}

module.exports = { HttpError, ok, fail };
