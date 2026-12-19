// Resource Rafi: pelanggan penyewa
const TELEPON_RE = /^[0-9+()\- ]{6,20}$/;

module.exports = {
  path: '/pelanggan',
  table: 'pelanggan',
  alias: 'pl',
  label: 'Pelanggan',
  fields: {
    nama: { type: 'string', label: 'Nama', required: true, max: 100 },
    nik: {
      type: 'string',
      label: 'NIK',
      required: true,
      pattern: /^\d{16}$/,
      patternMessage: 'NIK harus 16 digit angka',
    },
    telepon: {
      type: 'string',
      label: 'Telepon',
      required: true,
      pattern: TELEPON_RE,
      patternMessage: 'Telepon hanya boleh angka, spasi, +, - (6-20 karakter)',
    },
    email: { type: 'email', label: 'Email' },
    alamat: { type: 'text', label: 'Alamat', required: true, max: 500 },
    no_sim: {
      type: 'string',
      label: 'Nomor SIM',
      pattern: /^\d{12,16}$/,
      patternMessage: 'Nomor SIM harus 12-16 digit angka',
    },
  },
  select: `SELECT pl.*,
             (SELECT COUNT(*)::int FROM penyewaan py WHERE py.pelanggan_id = pl.id) AS jumlah_penyewaan
           FROM pelanggan pl`,
  searchable: ['pl.nama', 'pl.nik', 'pl.telepon', 'pl.email'],
};
