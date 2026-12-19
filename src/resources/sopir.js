// Resource Rafi: sopir yang bisa disewa bersama mobil
const TELEPON_RE = /^[0-9+()\- ]{6,20}$/;

module.exports = {
  path: '/sopir',
  table: 'sopir',
  alias: 's',
  label: 'Sopir',
  fields: {
    nama: { type: 'string', label: 'Nama', required: true, max: 100 },
    telepon: {
      type: 'string',
      label: 'Telepon',
      required: true,
      pattern: TELEPON_RE,
      patternMessage: 'Telepon hanya boleh angka, spasi, +, - (6-20 karakter)',
    },
    no_sim: {
      type: 'string',
      label: 'Nomor SIM',
      required: true,
      pattern: /^\d{12,16}$/,
      patternMessage: 'Nomor SIM harus 12-16 digit angka',
    },
    tarif_per_hari: { type: 'int', label: 'Tarif per hari', required: true, min: 0 },
    pengalaman_tahun: { type: 'int', label: 'Pengalaman (tahun)', required: true, min: 0, max: 60, default: 0 },
    status: {
      type: 'enum',
      label: 'Status',
      required: true,
      values: ['Tersedia', 'Bertugas', 'Cuti'],
      default: 'Tersedia',
    },
  },
  select: `SELECT s.*,
             (SELECT COUNT(*)::int FROM penyewaan py WHERE py.sopir_id = s.id) AS jumlah_tugas
           FROM sopir s`,
  searchable: ['s.nama', 's.telepon', 's.no_sim'],
  filters: { status: 's.status' },
};
