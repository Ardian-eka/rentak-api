// Validasi body request berdasarkan definisi field tiap resource.
//
// Contoh definisi:
//   nama:   { type: 'string', label: 'Nama', required: true, max: 100 }
//   tahun:  { type: 'int', label: 'Tahun', required: true, min: 1990, max: 2100 }
//   status: { type: 'enum', label: 'Status', values: ['Tersedia', 'Disewa'], default: 'Tersedia' }
//   merek_id: { type: 'ref', label: 'Merek', table: 'merek', required: true }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function defaultOf(field) {
  return typeof field.default === 'function' ? field.default() : field.default;
}

function isEmpty(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

function convert(field, raw) {
  const label = field.label;
  switch (field.type) {
    case 'string':
    case 'text': {
      if (typeof raw !== 'string' && typeof raw !== 'number') return { error: `${label} harus berupa teks` };
      let value = String(raw).trim();
      if (field.transform) value = field.transform(value);
      if (field.min && value.length < field.min) return { error: `${label} minimal ${field.min} karakter` };
      if (field.max && value.length > field.max) return { error: `${label} maksimal ${field.max} karakter` };
      if (field.pattern && !field.pattern.test(value)) return { error: field.patternMessage || `Format ${label} tidak valid` };
      return { value };
    }
    case 'email': {
      const value = String(raw).trim().toLowerCase();
      if (!EMAIL_RE.test(value)) return { error: `Format ${label} tidak valid` };
      return { value };
    }
    case 'int':
    case 'ref': {
      const value = typeof raw === 'string' ? Number(raw.trim()) : raw;
      if (!Number.isInteger(value)) return { error: `${label} harus berupa angka bulat` };
      if (field.type === 'ref' && value < 1) return { error: `${label} tidak valid` };
      if (field.min !== undefined && value < field.min) return { error: `${label} minimal ${field.min}` };
      if (field.max !== undefined && value > field.max) return { error: `${label} maksimal ${field.max}` };
      return { value };
    }
    case 'bool': {
      if (raw === true || raw === 'true' || raw === 1 || raw === '1') return { value: true };
      if (raw === false || raw === 'false' || raw === 0 || raw === '0') return { value: false };
      return { error: `${label} harus true atau false` };
    }
    case 'date': {
      const value = String(raw).trim().slice(0, 10);
      if (!DATE_RE.test(value) || Number.isNaN(Date.parse(value))) {
        return { error: `${label} harus berformat YYYY-MM-DD` };
      }
      return { value };
    }
    case 'enum': {
      const value = String(raw).trim();
      if (!field.values.includes(value)) return { error: `${label} harus salah satu dari: ${field.values.join(', ')}` };
      return { value };
    }
    case 'url': {
      const value = String(raw).trim();
      if (!/^https?:\/\/\S+$/.test(value) && !/^\/images\/\S+$/.test(value)) {
        return { error: `${label} harus berupa URL (http/https)` };
      }
      return { value };
    }
    default:
      return { error: `Tipe field ${field.type} tidak dikenal` };
  }
}

/**
 * @param {object} fields  definisi field resource
 * @param {object} body    isi request
 * @param {boolean} partial true untuk PUT/PATCH (field yang tidak dikirim dibiarkan)
 * @returns {{ data: object, errors: object|null }}
 */
function validate(fields, body, partial) {
  const data = {};
  const errors = {};
  const input = body && typeof body === 'object' ? body : {};

  for (const [name, field] of Object.entries(fields)) {
    const sent = Object.prototype.hasOwnProperty.call(input, name);
    if (partial && !sent) continue;

    const raw = input[name];
    if (isEmpty(raw)) {
      if (field.required) {
        if (!partial && field.default !== undefined) data[name] = defaultOf(field);
        else errors[name] = `${field.label} wajib diisi`;
      } else if (!partial && field.default !== undefined) {
        data[name] = defaultOf(field);
      } else {
        data[name] = null;
      }
      continue;
    }

    const result = convert(field, raw);
    if (result.error) errors[name] = result.error;
    else data[name] = result.value;
  }

  return { data, errors: Object.keys(errors).length ? errors : null };
}

module.exports = { validate };
