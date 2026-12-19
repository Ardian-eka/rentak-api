// Resource Ardian: kategori/tipe mobil (MPV, SUV, ...)
module.exports = {
  path: '/kategori',
  table: 'kategori',
  alias: 'k',
  label: 'Kategori',
  fields: {
    nama: { type: 'string', label: 'Nama kategori', required: true, max: 60 },
    deskripsi: { type: 'text', label: 'Deskripsi', max: 1000 },
  },
  select: `SELECT k.*,
             (SELECT COUNT(*)::int FROM mobil m WHERE m.kategori_id = k.id) AS jumlah_mobil
           FROM kategori k`,
  searchable: ['k.nama', 'k.deskripsi'],
};
