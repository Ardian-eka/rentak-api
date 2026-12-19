const { HttpError } = require('../utils/response');

const SATU_HARI = 24 * 60 * 60 * 1000;

// Aturan keterlambatan (mengikuti kebiasaan rental mobil di Indonesia):
// - denda per jam = 10% dari harga sewa per hari
// - telat 6 jam atau lebih dihitung 1 hari sewa penuh
const PERSEN_DENDA_PER_JAM = 10;
const BATAS_JAM_HARI_PENUH = 6;

function hitungLamaHari(mulai, selesai) {
  return Math.max(1, Math.round((Date.parse(selesai) - Date.parse(mulai)) / SATU_HARI));
}

/** Denda per jam bawaan: 10% harga per hari, dibulatkan ke atas ke ribuan. */
function dendaPerJamBawaan(hargaPerHari) {
  return Math.ceil((hargaPerHari * PERSEN_DENDA_PER_JAM) / 100 / 1000) * 1000;
}

/**
 * Denda keterlambatan pengembalian mobil.
 * Contoh harga Rp1.200.000/hari, denda Rp120.000/jam:
 *   telat 3 jam  -> 3 x 120.000 = Rp360.000
 *   telat 7 jam  -> dihitung 1 hari = Rp1.200.000
 *   telat 26 jam -> 1 hari + 2 jam = Rp1.440.000
 */
function hitungDenda(hargaPerHari, dendaPerJam, jamTerlambat) {
  const jam = Math.max(0, jamTerlambat || 0);
  const hariPenuh = Math.floor(jam / 24);
  const sisaJam = jam % 24;
  let denda = hariPenuh * hargaPerHari;
  denda += sisaJam >= BATAS_JAM_HARI_PENUH ? hargaPerHari : sisaJam * dendaPerJam;
  return denda;
}

/**
 * Menghitung biaya penyewaan di server supaya tidak bisa diakali dari aplikasi:
 *   subtotal = (harga mobil + tarif sopir) x lama hari
 *   diskon   = subtotal x persen promo
 *   denda    = denda keterlambatan (lihat hitungDenda)
 *   total    = subtotal - diskon + denda
 *
 * @param db       pool atau client PostgreSQL
 * @param data     data penyewaan (sudah digabung dengan data lama saat ubah)
 * @param existing data lama (null saat tambah)
 */
async function hitungBiaya(db, data, existing = null) {
  if (data.tanggal_selesai < data.tanggal_mulai) {
    throw new HttpError(422, 'Data tidak valid', {
      tanggal_selesai: 'Tanggal selesai tidak boleh sebelum tanggal mulai',
    });
  }

  const lamaHari = hitungLamaHari(data.tanggal_mulai, data.tanggal_selesai);

  const { rows: mobilRows } = await db.query(
    'SELECT harga_per_hari, denda_per_jam FROM mobil WHERE id = $1',
    [data.mobil_id],
  );
  const mobil = mobilRows[0];
  let perHari = mobil.harga_per_hari;

  if (data.sopir_id) {
    const { rows } = await db.query('SELECT tarif_per_hari FROM sopir WHERE id = $1', [data.sopir_id]);
    perHari += rows[0].tarif_per_hari;
  }

  const subtotal = perHari * lamaHari;
  let diskon = 0;

  if (data.promo_id) {
    const { rows } = await db.query('SELECT * FROM promo WHERE id = $1', [data.promo_id]);
    const promo = rows[0];
    const promoBerubah =
      !existing ||
      existing.promo_id !== data.promo_id ||
      existing.tanggal_mulai !== data.tanggal_mulai;

    if (promoBerubah) {
      const berlaku =
        promo.aktif && data.tanggal_mulai >= promo.berlaku_mulai && data.tanggal_mulai <= promo.berlaku_sampai;
      if (!berlaku) {
        throw new HttpError(422, 'Data tidak valid', {
          promo_id: `Promo ${promo.kode} hanya berlaku ${promo.berlaku_mulai} s.d. ${promo.berlaku_sampai}` +
            (promo.aktif ? '' : ' dan sedang tidak aktif'),
        });
      }
    }
    diskon = Math.round((subtotal * promo.diskon_persen) / 100);
  }

  const dendaPerJam = mobil.denda_per_jam || dendaPerJamBawaan(mobil.harga_per_hari);
  const denda = hitungDenda(mobil.harga_per_hari, dendaPerJam, data.jam_terlambat);

  return {
    lama_hari: lamaHari,
    subtotal,
    diskon,
    denda,
    total_biaya: subtotal - diskon + denda,
  };
}

module.exports = {
  hitungBiaya,
  hitungDenda,
  hitungLamaHari,
  dendaPerJamBawaan,
  BATAS_JAM_HARI_PENUH,
};
