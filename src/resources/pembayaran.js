// Resource Ayesha: pembayaran untuk penyewaan
const today = () => new Date().toISOString().slice(0, 10);

module.exports = {
  path: '/pembayaran',
  table: 'pembayaran',
  alias: 'pb',
  label: 'Pembayaran',
  fields: {
    penyewaan_id: { type: 'ref', label: 'Penyewaan', table: 'penyewaan', required: true },
    tanggal_bayar: { type: 'date', label: 'Tanggal bayar', required: true, default: today },
    jumlah: { type: 'int', label: 'Jumlah', required: true, min: 1 },
    metode: {
      type: 'enum',
      label: 'Metode',
      required: true,
      values: ['Tunai', 'Transfer Bank', 'QRIS', 'Kartu Kredit', 'E-Wallet'],
    },
    status: {
      type: 'enum',
      label: 'Status',
      required: true,
      values: ['Lunas', 'Menunggu', 'Gagal'],
      default: 'Lunas',
    },
    keterangan: { type: 'text', label: 'Keterangan', max: 1000 },
  },
  select: `SELECT pb.*,
             py.kode AS penyewaan_kode,
             py.total_biaya AS penyewaan_total_biaya,
             pl.nama AS pelanggan_nama,
             m.nama AS mobil_nama
           FROM pembayaran pb
           JOIN penyewaan py ON py.id = pb.penyewaan_id
           JOIN pelanggan pl ON pl.id = py.pelanggan_id
           JOIN mobil m ON m.id = py.mobil_id`,
  searchable: ['py.kode', 'pl.nama', 'pb.metode'],
  filters: {
    status: 'pb.status',
    metode: 'pb.metode',
    penyewaan_id: 'pb.penyewaan_id',
  },
};
