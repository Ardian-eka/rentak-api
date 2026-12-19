const express = require('express');
const foto = require('../data/foto_mobil.json');
const { ok } = require('../utils/response');

const router = express.Router();

// GET /api/gambar -> foto mobil asli (Wikimedia Commons) untuk dipilih di form mobil.
// Setiap foto menyertakan sumber, pembuat, dan lisensinya.
router.get('/', (req, res) => {
  ok(res, foto, { meta: { total: foto.length } });
});

module.exports = router;
