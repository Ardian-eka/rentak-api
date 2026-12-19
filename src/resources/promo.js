// Resource Ayesha: kode promo diskon
const { HttpError } = require('../utils/response');

module.exports = {
  path: '/promo',
  table: 'promo',
  alias: 'p',
  label: 'Promo',
  fields: {
    kode: {
      type: 'string',
      label: 'Kode promo',
      required: true,
      transform: (v) => v.toUpperCase(),
      pattern: /^[A-Z0-9]{3,20}$/,
      patternMessage: 'Kode promo 3-20 huruf/angka tanpa spasi',
    },
    nama: { type: 'string', label: 'Nama promo', required: true, max: 100 },
    diskon_persen: { type: 'int', label: 'Diskon (%)', required: true, min: 1, max: 100 },
    berlaku_mulai: { type: 'date', label: 'Berlaku mulai', required: true },
    berlaku_sampai: { type: 'date', label: 'Berlaku sampai', required: true },
    aktif: { type: 'bool', label: 'Aktif', required: true, default: true },
    deskripsi: { type: 'text', label: 'Deskripsi', max: 1000 },
  },
  select: `SELECT p.*,
             (p.aktif AND CURRENT_DATE BETWEEN p.berlaku_mulai AND p.berlaku_sampai) AS berlaku_sekarang,
             (SELECT COUNT(*)::int FROM penyewaan py WHERE py.promo_id = p.id) AS jumlah_dipakai
           FROM promo p`,
  searchable: ['p.kode', 'p.nama'],
  filters: { aktif: 'p.aktif' },
  beforeSave: async (data) => {
    if (data.berlaku_sampai < data.berlaku_mulai) {
      throw new HttpError(422, 'Data tidak valid', {
        berlaku_sampai: 'Tanggal berakhir tidak boleh sebelum tanggal mulai',
      });
    }
    return {};
  },
};
