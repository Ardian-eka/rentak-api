// Resource Ayesha: transaksi penyewaan mobil
const pool = require('../db/pool');
const { hitungBiaya } = require('../services/biaya');
const { absoluteUrl } = require('../utils/url');

module.exports = {
  path: '/penyewaan',
  table: 'penyewaan',
  alias: 'py',
  label: 'Penyewaan',
  fields: {
    pelanggan_id: { type: 'ref', label: 'Pelanggan', table: 'pelanggan', required: true },
    mobil_id: { type: 'ref', label: 'Mobil', table: 'mobil', required: true },
    sopir_id: { type: 'ref', label: 'Sopir', table: 'sopir' },
    promo_id: { type: 'ref', label: 'Promo', table: 'promo' },
    tanggal_mulai: { type: 'date', label: 'Tanggal mulai', required: true },
    tanggal_selesai: { type: 'date', label: 'Tanggal selesai', required: true },
    status: {
      type: 'enum',
      label: 'Status',
      required: true,
      values: ['Dipesan', 'Berjalan', 'Selesai', 'Dibatalkan'],
      default: 'Dipesan',
    },
    // Diisi saat mobil dikembalikan terlambat (jam). Denda dihitung server.
    jam_terlambat: { type: 'int', label: 'Jam terlambat', required: true, min: 0, max: 720, default: 0 },
    catatan: { type: 'text', label: 'Catatan', max: 1000 },
  },
  select: `SELECT py.*,
             pl.nama AS pelanggan_nama,
             pl.telepon AS pelanggan_telepon,
             m.nama AS mobil_nama,
             m.plat_nomor AS mobil_plat_nomor,
             m.gambar AS mobil_gambar,
             m.harga_per_hari AS mobil_harga_per_hari,
             m.denda_per_jam AS mobil_denda_per_jam,
             s.nama AS sopir_nama,
             s.tarif_per_hari AS sopir_tarif_per_hari,
             pr.kode AS promo_kode,
             pr.diskon_persen AS promo_diskon_persen,
             COALESCE((SELECT SUM(pb.jumlah)::int FROM pembayaran pb
                       WHERE pb.penyewaan_id = py.id AND pb.status = 'Lunas'), 0) AS total_dibayar
           FROM penyewaan py
           JOIN pelanggan pl ON pl.id = py.pelanggan_id
           JOIN mobil m ON m.id = py.mobil_id
           LEFT JOIN sopir s ON s.id = py.sopir_id
           LEFT JOIN promo pr ON pr.id = py.promo_id`,
  searchable: ['py.kode', 'pl.nama', 'm.nama', 'm.plat_nomor'],
  filters: {
    status: 'py.status',
    pelanggan_id: 'py.pelanggan_id',
    mobil_id: 'py.mobil_id',
  },
  // lama_hari, subtotal, diskon, denda, dan total_biaya selalu dihitung server
  beforeSave: (data, existing) => hitungBiaya(pool, data, existing),
  present: (row, req) => ({
    ...row,
    mobil_gambar: absoluteUrl(req, row.mobil_gambar),
    sisa_tagihan: Math.max(0, row.total_biaya - row.total_dibayar),
  }),
};
