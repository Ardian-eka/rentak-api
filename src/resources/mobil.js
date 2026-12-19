// Resource Ardian: armada mobil (data utama untuk ListView dan GridView)
const { absoluteUrl } = require('../utils/url');
const { dendaPerJamBawaan } = require('../services/biaya');

const PLAT_RE = /^[A-Z]{1,2} \d{1,4}( [A-Z]{1,3})?$/;

module.exports = {
  path: '/mobil',
  table: 'mobil',
  alias: 'm',
  label: 'Mobil',
  fields: {
    nama: { type: 'string', label: 'Nama mobil', required: true, max: 100 },
    merek_id: { type: 'ref', label: 'Merek', table: 'merek', required: true },
    kategori_id: { type: 'ref', label: 'Kategori', table: 'kategori', required: true },
    cabang_id: { type: 'ref', label: 'Cabang', table: 'cabang' },
    plat_nomor: {
      type: 'string',
      label: 'Plat nomor',
      required: true,
      max: 15,
      transform: (v) => v.toUpperCase().replace(/\s+/g, ' '),
      pattern: PLAT_RE,
      patternMessage: 'Plat nomor harus seperti "D 1234 ABC"',
    },
    tahun: { type: 'int', label: 'Tahun', required: true, min: 1990, max: 2100 },
    warna: { type: 'string', label: 'Warna', required: true, max: 30 },
    transmisi: { type: 'enum', label: 'Transmisi', required: true, values: ['Manual', 'Otomatis'] },
    kapasitas: { type: 'int', label: 'Kapasitas penumpang', required: true, min: 1, max: 30 },
    bahan_bakar: { type: 'enum', label: 'Bahan bakar', required: true, values: ['Bensin', 'Solar', 'Listrik', 'Hybrid'] },
    harga_per_hari: { type: 'int', label: 'Harga per hari', required: true, min: 1 },
    // Kosongkan untuk memakai bawaan 10% dari harga per hari
    denda_per_jam: { type: 'int', label: 'Denda telat per jam', min: 0 },
    status: {
      type: 'enum',
      label: 'Status',
      required: true,
      values: ['Tersedia', 'Disewa', 'Perawatan'],
      default: 'Tersedia',
    },
    gambar: { type: 'url', label: 'Gambar' },
    deskripsi: { type: 'text', label: 'Deskripsi', max: 2000 },
  },
  select: `SELECT m.*,
             mr.nama AS merek_nama,
             k.nama AS kategori_nama,
             c.nama AS cabang_nama,
             c.kota AS cabang_kota
           FROM mobil m
           JOIN merek mr ON mr.id = m.merek_id
           JOIN kategori k ON k.id = m.kategori_id
           LEFT JOIN cabang c ON c.id = m.cabang_id`,
  searchable: ['m.nama', 'm.plat_nomor', 'm.warna', 'mr.nama', 'k.nama'],
  filters: {
    status: 'm.status',
    transmisi: 'm.transmisi',
    merek_id: 'm.merek_id',
    kategori_id: 'm.kategori_id',
    cabang_id: 'm.cabang_id',
  },
  // Denda per jam kosong -> isi otomatis 10% harga per hari
  beforeSave: async (data) => {
    if (data.denda_per_jam === null || data.denda_per_jam === undefined) {
      return { denda_per_jam: dendaPerJamBawaan(data.harga_per_hari) };
    }
    return {};
  },
  present: (row, req) => ({ ...row, gambar: absoluteUrl(req, row.gambar) }),
};
