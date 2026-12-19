const express = require('express');
const pool = require('../db/pool');
const foto = require('../data/foto_mobil.json');
const { ok } = require('../utils/response');
const { absoluteUrl } = require('../utils/url');
const { dendaPerJamBawaan, BATAS_JAM_HARI_PENUH } = require('../services/biaya');

const router = express.Router();
const kreditFoto = Object.fromEntries(foto.map((f) => [f.url, f]));

// GET /api/katalog (TANPA token) -> data untuk halaman katalog pelanggan.
// Hanya informasi yang aman untuk umum: tanpa plat nomor, data pelanggan, atau nomor telepon.
router.get('/', async (req, res) => {
  const [mobil, kategori, cabang, promo, sopir] = await Promise.all([
    pool.query(`SELECT m.id, m.nama, m.tahun, m.warna, m.transmisi, m.kapasitas, m.bahan_bakar,
                       m.harga_per_hari, m.denda_per_jam, m.status, m.gambar, m.deskripsi,
                       mr.nama AS merek, k.nama AS kategori, c.nama AS cabang, c.kota
                FROM mobil m
                JOIN merek mr ON mr.id = m.merek_id
                JOIN kategori k ON k.id = m.kategori_id
                LEFT JOIN cabang c ON c.id = m.cabang_id
                ORDER BY m.harga_per_hari, m.nama`),
    pool.query(`SELECT k.nama, COUNT(m.id)::int AS jumlah_mobil
                FROM kategori k LEFT JOIN mobil m ON m.kategori_id = k.id
                GROUP BY k.id HAVING COUNT(m.id) > 0 ORDER BY k.nama`),
    pool.query('SELECT nama, kota, alamat, jam_buka FROM cabang ORDER BY kota, nama'),
    pool.query(`SELECT kode, nama, diskon_persen, berlaku_mulai, berlaku_sampai, deskripsi
                FROM promo
                WHERE aktif AND CURRENT_DATE BETWEEN berlaku_mulai AND berlaku_sampai
                ORDER BY diskon_persen DESC`),
    pool.query(`SELECT MIN(tarif_per_hari)::int AS mulai FROM sopir WHERE status <> 'Cuti'`),
  ]);

  res.set('Cache-Control', 'public, max-age=0, s-maxage=60');
  ok(res, {
    mobil: mobil.rows.map((m) => {
      const kredit = kreditFoto[m.gambar];
      return {
        ...m,
        gambar: absoluteUrl(req, m.gambar),
        denda_per_jam: m.denda_per_jam || dendaPerJamBawaan(m.harga_per_hari),
        foto_kredit: kredit ? `${kredit.pembuat}, ${kredit.lisensi}, Wikimedia Commons` : null,
        foto_sumber: kredit ? kredit.sumber : null,
      };
    }),
    kategori: kategori.rows,
    cabang: cabang.rows,
    promo: promo.rows,
    sopir_mulai_per_hari: sopir.rows[0].mulai,
    aturan_denda: {
      persen_per_jam: 10,
      batas_jam_hari_penuh: BATAS_JAM_HARI_PENUH,
      keterangan: `Denda telat 10% harga sewa per jam. Telat ${BATAS_JAM_HARI_PENUH} jam atau lebih dihitung 1 hari.`,
    },
  });
});

module.exports = router;
