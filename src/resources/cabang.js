// Resource Rafi: cabang/lokasi rental
const TELEPON_RE = /^[0-9+()\- ]{6,20}$/;

module.exports = {
  path: '/cabang',
  table: 'cabang',
  alias: 'c',
  label: 'Cabang',
  fields: {
    nama: { type: 'string', label: 'Nama cabang', required: true, max: 100 },
    kota: { type: 'string', label: 'Kota', required: true, max: 60 },
    alamat: { type: 'text', label: 'Alamat', required: true, max: 500 },
    telepon: {
      type: 'string',
      label: 'Telepon',
      required: true,
      pattern: TELEPON_RE,
      patternMessage: 'Telepon hanya boleh angka, spasi, +, - (6-20 karakter)',
    },
    jam_buka: { type: 'string', label: 'Jam buka', required: true, max: 40, default: '08.00 - 21.00' },
  },
  select: `SELECT c.*,
             (SELECT COUNT(*)::int FROM mobil m WHERE m.cabang_id = c.id) AS jumlah_mobil
           FROM cabang c`,
  searchable: ['c.nama', 'c.kota', 'c.alamat'],
  filters: { kota: 'c.kota' },
};
