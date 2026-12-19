const express = require('express');
const pool = require('../db/pool');
const { validate } = require('../utils/validate');
const { ok, HttpError } = require('../utils/response');

// Membuat 6 endpoint CRUD dari satu definisi resource:
//   GET    /            daftar (?q= cari, ?page=&limit= halaman, filter per resource)
//   GET    /:id         detail
//   POST   /            tambah
//   PUT    /:id         ubah semua field (field wajib harus dikirim)
//   PATCH  /:id         ubah sebagian field
//   DELETE /:id         hapus
function createCrudRouter(def) {
  const router = express.Router();
  const { table, alias, label } = def;
  const present = (row, req) => (def.present ? def.present(row, req) : row);

  function parseId(raw) {
    const id = Number(raw);
    if (!Number.isInteger(id) || id < 1) throw new HttpError(404, `${label} tidak ditemukan`);
    return id;
  }

  async function findOne(id) {
    const { rows } = await pool.query(`${def.select} WHERE ${alias}.id = $1`, [id]);
    return rows[0];
  }

  // Pastikan id relasi (misalnya merek_id) memang ada, supaya pesan errornya jelas
  async function checkRefs(data) {
    const errors = {};
    for (const [name, field] of Object.entries(def.fields)) {
      if (field.type !== 'ref' || data[name] === null || data[name] === undefined) continue;
      const { rowCount } = await pool.query(`SELECT 1 FROM ${field.table} WHERE id = $1`, [data[name]]);
      if (!rowCount) errors[name] = `${field.label} dengan id ${data[name]} tidak ditemukan`;
    }
    if (Object.keys(errors).length) throw new HttpError(422, 'Data tidak valid', errors);
  }

  function validateBody(body, partial) {
    const { data, errors } = validate(def.fields, body, partial);
    if (errors) throw new HttpError(422, 'Data tidak valid', errors);
    return data;
  }

  router.get('/', async (req, res) => {
    const where = [];
    const params = [];

    const q = String(req.query.q || '').trim();
    if (q && def.searchable) {
      params.push(`%${q}%`);
      where.push(`(${def.searchable.map((col) => `${col} ILIKE $${params.length}`).join(' OR ')})`);
    }

    for (const [param, column] of Object.entries(def.filters || {})) {
      const value = req.query[param];
      if (value === undefined || value === '') continue;
      params.push(String(value));
      where.push(`${column}::text = $${params.length}`);
    }

    const baseSql = `${def.select}${where.length ? ` WHERE ${where.join(' AND ')}` : ''}`;
    const { rows: countRows } = await pool.query(`SELECT COUNT(*)::int AS total FROM (${baseSql}) AS t`, params);
    const total = countRows[0].total;

    let sql = `${baseSql} ORDER BY ${alias}.id DESC`;
    let meta = { total };
    if (req.query.page !== undefined || req.query.limit !== undefined) {
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      sql += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
      meta = { total, page, limit, total_pages: Math.ceil(total / limit) };
    }

    const { rows } = await pool.query(sql, params);
    ok(res, rows.map((row) => present(row, req)), { meta });
  });

  router.get('/:id', async (req, res) => {
    const row = await findOne(parseId(req.params.id));
    if (!row) throw new HttpError(404, `${label} tidak ditemukan`);
    ok(res, present(row, req));
  });

  router.post('/', async (req, res) => {
    const data = validateBody(req.body, false);
    await checkRefs(data);
    const extra = def.beforeSave ? await def.beforeSave(data, null) : {};
    const row = { ...data, ...extra };
    const cols = Object.keys(row);

    const { rows } = await pool.query(
      `INSERT INTO ${table} (${cols.join(', ')})
       VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`,
      cols.map((col) => row[col]),
    );

    const created = await findOne(rows[0].id);
    ok(res, present(created, req), { status: 201, message: `${label} berhasil ditambahkan` });
  });

  async function update(req, res, partial) {
    const id = parseId(req.params.id);
    const { rows } = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
    const existing = rows[0];
    if (!existing) throw new HttpError(404, `${label} tidak ditemukan`);

    const data = validateBody(req.body, partial);
    if (!Object.keys(data).length) throw new HttpError(422, 'Tidak ada data yang dikirim untuk diubah');
    await checkRefs(data);

    const extra = def.beforeSave ? await def.beforeSave({ ...existing, ...data }, existing) : {};
    const row = { ...data, ...extra };
    const cols = Object.keys(row);

    await pool.query(
      `UPDATE ${table}
       SET ${cols.map((col, i) => `${col} = $${i + 1}`).join(', ')}, updated_at = NOW()
       WHERE id = $${cols.length + 1}`,
      [...cols.map((col) => row[col]), id],
    );

    ok(res, present(await findOne(id), req), { message: `${label} berhasil diubah` });
  }

  router.put('/:id', (req, res) => update(req, res, false));
  router.patch('/:id', (req, res) => update(req, res, true));

  router.delete('/:id', async (req, res) => {
    const id = parseId(req.params.id);
    const row = await findOne(id);
    if (!row) throw new HttpError(404, `${label} tidak ditemukan`);
    await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
    ok(res, present(row, req), { message: `${label} berhasil dihapus` });
  });

  return router;
}

module.exports = { createCrudRouter };
