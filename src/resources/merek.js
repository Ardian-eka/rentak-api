// Resource Ardian: merek mobil
module.exports = {
  path: '/merek',
  table: 'merek',
  alias: 'mr',
  label: 'Merek',
  fields: {
    nama: { type: 'string', label: 'Nama merek', required: true, max: 60 },
    negara_asal: { type: 'string', label: 'Negara asal', required: true, max: 60 },
    deskripsi: { type: 'text', label: 'Deskripsi', max: 1000 },
  },
  select: `SELECT mr.*,
             (SELECT COUNT(*)::int FROM mobil m WHERE m.merek_id = mr.id) AS jumlah_mobil
           FROM merek mr`,
  searchable: ['mr.nama', 'mr.negara_asal'],
};
