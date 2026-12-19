// Data awal (dummy) Rentak. Dijalankan sekali saat tabel users masih kosong.
const bcrypt = require('bcryptjs');
const { hitungBiaya, dendaPerJamBawaan } = require('../services/biaya');
const fotoMobil = require('../data/foto_mobil.json');

const urlFoto = Object.fromEntries(fotoMobil.map((f) => [f.kunci, f.url]));

const PASSWORD_UJI = 'rentak123';

const users = [
  ['Ardian Eka Pradana', 'ardian@rentak.id'],
  ['Muhammad Rafi Teugeuh', 'rafi@rentak.id'],
  ['Ayesha Al Sidiq', 'ayesha@rentak.id'],
];

const merek = [
  ['Toyota', 'Jepang', 'Produsen mobil terlaris di Indonesia, suku cadang mudah dicari.'],
  ['Daihatsu', 'Jepang', 'Fokus pada mobil keluarga dan city car yang irit.'],
  ['Honda', 'Jepang', 'Dikenal dengan mesin responsif dan desain sporty.'],
  ['Suzuki', 'Jepang', 'Mobil ringan dan efisien, populer untuk niaga.'],
  ['Mitsubishi', 'Jepang', 'Kuat di segmen MPV, SUV, dan kendaraan niaga.'],
  ['Nissan', 'Jepang', 'Menawarkan MPV dan crossover dengan kabin lega.'],
  ['Hyundai', 'Korea Selatan', 'Pelopor mobil listrik di pasar Indonesia.'],
  ['Wuling', 'Tiongkok', 'Harga terjangkau dengan fitur lengkap.'],
  ['Isuzu', 'Jepang', 'Spesialis mesin diesel dan kendaraan niaga.'],
  ['Mazda', 'Jepang', 'Desain elegan dengan teknologi Skyactiv.'],
  ['Kia', 'Korea Selatan', 'Desain modern dengan garansi panjang.'],
  ['Chery', 'Tiongkok', 'SUV modern dengan fitur keselamatan lengkap.'],
];

const kategori = [
  ['MPV', 'Mobil keluarga 7 penumpang, cocok untuk mudik dan wisata.'],
  ['SUV', 'Ground clearance tinggi, nyaman untuk jalan rusak dan pegunungan.'],
  ['Hatchback', 'Ringkas dan lincah untuk perjalanan dalam kota.'],
  ['Sedan', 'Nyaman dan elegan untuk perjalanan bisnis.'],
  ['City Car', 'Mobil kecil yang hemat bahan bakar dan mudah parkir.'],
  ['Minibus', 'Kapasitas besar untuk rombongan 10-16 orang.'],
  ['Pick-up', 'Mobil bak terbuka untuk angkut barang dan pindahan.'],
  ['Mobil Listrik', 'Tanpa emisi gas buang, dilengkapi kabel pengisian daya.'],
];

const cabang = [
  ['Rentak Bandung Dago', 'Bandung', 'Jl. Ir. H. Juanda No. 120, Coblong', '022-2501234', '07.00 - 22.00'],
  ['Rentak Bandung Buah Batu', 'Bandung', 'Jl. Terusan Buah Batu No. 45, Bojongsoang', '022-7561234', '07.00 - 21.00'],
  ['Rentak Jakarta Selatan', 'Jakarta', 'Jl. Fatmawati Raya No. 88, Cilandak', '021-7651234', '24 jam'],
  ['Rentak Jakarta Timur', 'Jakarta', 'Jl. Raya Bekasi No. 17, Cakung', '021-4601234', '08.00 - 21.00'],
  ['Rentak Bogor', 'Bogor', 'Jl. Pajajaran No. 210, Bogor Tengah', '0251-8321234', '08.00 - 20.00'],
  ['Rentak Yogyakarta', 'Yogyakarta', 'Jl. Kaliurang Km 5 No. 12, Sleman', '0274-561234', '07.00 - 21.00'],
  ['Rentak Surabaya', 'Surabaya', 'Jl. Raya Darmo No. 99, Wonokromo', '031-5671234', '08.00 - 21.00'],
  ['Rentak Bekasi', 'Bekasi', 'Jl. Ahmad Yani No. 30, Bekasi Selatan', '021-8851234', '08.00 - 20.00'],
];

// Harga sewa lepas kunci per 24 jam, disesuaikan dengan kisaran pasar rental 2025-2026
// (Carmudi, GridOto, Autofun, tiket.com). Denda telat per jam = 10% harga per hari.
// Foto: Wikimedia Commons (lihat src/data/foto_mobil.json untuk pembuat dan lisensi).
// [nama, merek, kategori, cabang, plat, tahun, warna, transmisi, kapasitas, bbm, harga, status, foto, deskripsi]
const mobil = [
  ['Avanza 1.5 G', 'Toyota', 'MPV', 1, 'D 1201 RTK', 2023, 'Silver', 'Otomatis', 7, 'Bensin', 400000, 'Tersedia', 'avanza', 'MPV keluarga paling populer di Indonesia, irit dan mudah dikendarai.'],
  ['Innova Zenix 2.0 V Hybrid', 'Toyota', 'MPV', 3, 'B 1202 RTK', 2024, 'Silver', 'Otomatis', 7, 'Hybrid', 900000, 'Tersedia', 'innova', 'MPV premium hybrid, kabin luas dan senyap untuk perjalanan jauh.'],
  ['Fortuner 2.8 VRZ GR Sport', 'Toyota', 'SUV', 3, 'B 1203 RTK', 2023, 'Abu-abu', 'Otomatis', 7, 'Solar', 1200000, 'Disewa', 'fortuner', 'SUV diesel tangguh untuk luar kota dan medan menanjak.'],
  ['Rush 1.5 TRD Sportivo', 'Toyota', 'SUV', 2, 'D 1204 RTK', 2022, 'Silver', 'Otomatis', 7, 'Bensin', 450000, 'Tersedia', 'rush', 'SUV 7 penumpang dengan ground clearance tinggi.'],
  ['Agya 1.2 GR Sport', 'Toyota', 'City Car', 1, 'D 1205 RTK', 2024, 'Putih', 'Otomatis', 5, 'Bensin', 300000, 'Tersedia', 'agya', 'City car lincah dan irit untuk keliling kota.'],
  ['HiAce Premio 2.8', 'Toyota', 'Minibus', 3, 'B 1206 RTK', 2023, 'Silver', 'Manual', 14, 'Solar', 1300000, 'Tersedia', 'hiace', 'Minibus 14 kursi untuk rombongan wisata dan acara kantor.'],
  ['Xenia 1.3 R ADS', 'Daihatsu', 'MPV', 2, 'D 1207 RTK', 2022, 'Abu-abu', 'Manual', 7, 'Bensin', 350000, 'Tersedia', 'xenia', 'MPV ekonomis dengan kabin lega.'],
  ['Terios 1.5 R Deluxe', 'Daihatsu', 'SUV', 5, 'F 1208 RTK', 2022, 'Putih', 'Otomatis', 7, 'Bensin', 450000, 'Perawatan', 'terios', 'SUV kompak untuk jalan menanjak di Bogor dan Puncak.'],
  ['Sigra 1.0 D', 'Daihatsu', 'MPV', 8, 'B 1209 RTK', 2021, 'Silver', 'Manual', 7, 'Bensin', 300000, 'Tersedia', 'sigra', 'MPV murah untuk keluarga besar.'],
  ['Gran Max Pick-up 1.5', 'Daihatsu', 'Pick-up', 4, 'B 1210 RTK', 2022, 'Putih', 'Manual', 2, 'Bensin', 350000, 'Tersedia', 'granmax', 'Bak luas untuk pindahan dan angkut barang.'],
  ['Brio RS CVT', 'Honda', 'City Car', 2, 'D 1211 RTK', 2023, 'Putih', 'Otomatis', 5, 'Bensin', 350000, 'Tersedia', 'brio', 'City car sporty dan hemat bahan bakar.'],
  ['HR-V 1.5 SE', 'Honda', 'SUV', 1, 'D 1212 RTK', 2023, 'Putih', 'Otomatis', 5, 'Bensin', 650000, 'Disewa', 'hrv', 'Crossover modern dengan fitur Honda Sensing.'],
  ['City Hatchback RS', 'Honda', 'Hatchback', 6, 'AB 1213 RTK', 2022, 'Abu-abu', 'Otomatis', 5, 'Bensin', 450000, 'Tersedia', 'city', 'Hatchback bertenaga dengan bagasi fleksibel.'],
  ['Civic RS', 'Honda', 'Sedan', 3, 'B 1214 RTK', 2023, 'Silver', 'Otomatis', 5, 'Bensin', 1000000, 'Tersedia', 'civic', 'Sedan turbo yang nyaman untuk perjalanan bisnis.'],
  ['Ertiga Hybrid GX', 'Suzuki', 'MPV', 7, 'L 1215 RTK', 2023, 'Silver', 'Otomatis', 7, 'Hybrid', 400000, 'Tersedia', 'ertiga', 'MPV hybrid irit untuk keluarga.'],
  ['Carry Pick-up 1.5', 'Suzuki', 'Pick-up', 8, 'B 1216 RTK', 2022, 'Putih', 'Manual', 2, 'Bensin', 300000, 'Tersedia', 'carry', 'Pick-up andalan untuk usaha dan logistik.'],
  ['Xpander Ultimate', 'Mitsubishi', 'MPV', 1, 'D 1217 RTK', 2023, 'Abu-abu', 'Otomatis', 7, 'Bensin', 500000, 'Tersedia', 'xpander', 'MPV bergaya SUV dengan suspensi nyaman.'],
  ['Pajero Sport Dakar 4x2', 'Mitsubishi', 'SUV', 7, 'L 1218 RTK', 2023, 'Putih', 'Otomatis', 7, 'Solar', 1200000, 'Tersedia', 'pajero', 'SUV diesel bertenaga untuk perjalanan luar kota.'],
  ['Livina VL', 'Nissan', 'MPV', 4, 'B 1219 RTK', 2022, 'Abu-abu', 'Otomatis', 7, 'Bensin', 400000, 'Tersedia', 'livina', 'MPV dengan kabin senyap dan nyaman.'],
  ['Ioniq 5 Signature', 'Hyundai', 'Mobil Listrik', 3, 'B 1220 RTK', 2024, 'Silver', 'Otomatis', 5, 'Listrik', 1500000, 'Tersedia', 'ioniq5', 'Mobil listrik dengan jarak tempuh hingga 450 km.'],
  ['Creta Prime', 'Hyundai', 'SUV', 2, 'D 1221 RTK', 2024, 'Abu-abu', 'Otomatis', 5, 'Bensin', 550000, 'Tersedia', 'creta', 'SUV kompak dengan fitur keselamatan lengkap.'],
  ['Air ev Long Range', 'Wuling', 'Mobil Listrik', 1, 'D 1222 RTK', 2024, 'Putih', 'Otomatis', 4, 'Listrik', 500000, 'Tersedia', 'airev', 'Mobil listrik mungil, ideal untuk dalam kota.'],
  ['Elf NLR Microbus', 'Isuzu', 'Minibus', 6, 'AB 1223 RTK', 2021, 'Silver', 'Manual', 16, 'Solar', 1000000, 'Disewa', 'elf', 'Microbus 16 kursi untuk study tour dan rombongan.'],
  ['Mazda 3 Sedan', 'Mazda', 'Sedan', 7, 'L 1224 RTK', 2022, 'Abu-abu', 'Otomatis', 5, 'Bensin', 900000, 'Tersedia', 'mazda3', 'Sedan elegan dengan interior premium.'],
];

const pelanggan = [
  ['Rizky Ramadhan', '3273010101950001', '0812-1100-2201', 'rizky.ramadhan@contoh.id', 'Jl. Dipatiukur No. 12, Bandung', '950101010001'],
  ['Nabila Putri Azzahra', '3273024502980002', '0813-2200-3302', 'nabila.azzahra@contoh.id', 'Jl. Sukabirus No. 7, Bandung', '980245020002'],
  ['Fajar Nugraha', '3204031203970003', '0821-3300-4403', 'fajar.nugraha@contoh.id', 'Jl. Sukapura No. 21, Bandung', '970312030003'],
  ['Salsabila Rahma', '3174046606990004', '0857-4400-5504', 'salsabila.rahma@contoh.id', 'Jl. Kemang Raya No. 5, Jakarta', '990666060004'],
  ['Dimas Aditya', '3175051507960005', '0819-5500-6605', 'dimas.aditya@contoh.id', 'Jl. Pemuda No. 40, Jakarta', '960715070005'],
  ['Aulia Rahmawati', '3271066808950006', '0838-6600-7706', 'aulia.rahmawati@contoh.id', 'Jl. Pandu Raya No. 9, Bogor', '950868080006'],
  ['Bagas Prasetyo', '3404071909940007', '0812-7700-8807', 'bagas.prasetyo@contoh.id', 'Jl. Kaliurang Km 7, Sleman', '940919090007'],
  ['Citra Maharani', '3578084210970008', '0813-8800-9908', 'citra.maharani@contoh.id', 'Jl. Manyar No. 16, Surabaya', '971042100008'],
  ['Eko Saputra', '3275090511930009', '0821-9900-1109', 'eko.saputra@contoh.id', 'Jl. Kalimalang No. 3, Bekasi', '931105110009'],
  ['Farah Annisa', '3273105012000010', '0857-1010-2210', 'farah.annisa@contoh.id', 'Jl. Cisitu Lama No. 8, Bandung', '001250120010'],
  ['Gilang Ramadhan', '3204110301990011', '0819-1111-3311', 'gilang.ramadhan@contoh.id', 'Jl. Telekomunikasi No. 1, Bandung', '990103010011'],
  ['Hana Kartika', '3174125402960012', '0838-1212-4412', 'hana.kartika@contoh.id', 'Jl. Tebet Barat No. 14, Jakarta', '960254020012'],
  ['Ilham Maulana', '3273130703980013', '0812-1313-5513', 'ilham.maulana@contoh.id', 'Jl. Setiabudi No. 55, Bandung', '980307030013'],
  ['Jihan Safitri', '3578145804970014', '0813-1414-6614', 'jihan.safitri@contoh.id', 'Jl. Gubeng No. 23, Surabaya', '970458040014'],
  ['Kevin Wijaya', '3171151105950015', '0821-1515-7715', 'kevin.wijaya@contoh.id', 'Jl. Sudirman No. 101, Jakarta', '950511050015'],
  ['Laras Ayuningtyas', '3404166206990016', '0857-1616-8816', 'laras.ayu@contoh.id', 'Jl. Gejayan No. 30, Yogyakarta', '990662060016'],
  ['Muhammad Iqbal', '3271171507940017', '0819-1717-9917', 'muhammad.iqbal@contoh.id', 'Jl. Merdeka No. 11, Bogor', '940715070017'],
  ['Nadia Paramitha', '3275186408980018', '0838-1818-1118', 'nadia.paramitha@contoh.id', 'Jl. Juanda No. 19, Bekasi', '980864080018'],
  ['Oki Firmansyah', '3273192009970019', '0812-1919-2219', 'oki.firmansyah@contoh.id', 'Jl. Gegerkalong No. 6, Bandung', '970920090019'],
  ['Putri Lestari', '3204206510000020', '0813-2020-3320', 'putri.lestari@contoh.id', 'Jl. Bojongsoang No. 77, Bandung', '001065100020'],
];

const sopir = [
  ['Asep Sunandar', '0812-3001-0001', '781203010001', 200000, 12, 'Tersedia'],
  ['Budi Santoso', '0813-3002-0002', '800415020002', 175000, 8, 'Bertugas'],
  ['Cecep Hidayat', '0821-3003-0003', '850720030003', 175000, 6, 'Tersedia'],
  ['Dadang Supriatna', '0857-3004-0004', '770308040004', 225000, 15, 'Tersedia'],
  ['Endang Kurniawan', '0819-3005-0005', '820911050005', 200000, 10, 'Cuti'],
  ['Hendra Gunawan', '0838-3006-0006', '880102060006', 150000, 4, 'Tersedia'],
  ['Iwan Setiawan', '0812-3007-0007', '790625070007', 225000, 14, 'Bertugas'],
  ['Joko Widodo Saputro', '0813-3008-0008', '860517080008', 175000, 7, 'Tersedia'],
  ['Komarudin', '0821-3009-0009', '750830090009', 250000, 20, 'Tersedia'],
  ['Lukman Hakim', '0857-3010-0010', '900214100010', 150000, 3, 'Tersedia'],
  ['Maman Suherman', '0819-3011-0011', '810409110011', 200000, 11, 'Tersedia'],
  ['Nanang Kosim', '0838-3012-0012', '870722120012', 175000, 6, 'Tersedia'],
  ['Opik Taufik', '0812-3013-0013', '920115130013', 150000, 2, 'Tersedia'],
  ['Rudi Hartono', '0813-3014-0014', '830926140014', 200000, 9, 'Bertugas'],
  ['Slamet Riyadi', '0821-3015-0015', '760603150015', 250000, 18, 'Tersedia'],
];

const promo = [
  ['AKHIRTAHUN', 'Diskon Akhir Tahun', 15, '2026-12-01', '2026-12-31', true, 'Diskon 15% untuk penyewaan selama Desember.'],
  ['TAHUNBARU27', 'Promo Tahun Baru 2027', 20, '2026-12-25', '2027-01-10', true, 'Rayakan tahun baru dengan diskon 20%.'],
  ['MAHASISWA', 'Promo Mahasiswa', 10, '2026-09-01', '2027-06-30', true, 'Tunjukkan KTM untuk diskon 10%.'],
  ['LIBURAN25', 'Liburan Sekolah', 25, '2026-12-15', '2027-01-05', true, 'Diskon 25% untuk liburan sekolah.'],
  ['WEEKEND10', 'Weekend Ceria', 10, '2026-11-01', '2027-03-31', true, 'Diskon 10% untuk sewa akhir pekan.'],
  ['MUDIK2027', 'Mudik Lebaran 2027', 15, '2027-03-01', '2027-03-31', true, 'Diskon 15% untuk mudik lebaran.'],
  ['SEWALAMA', 'Sewa Lama Lebih Hemat', 20, '2026-10-01', '2027-02-28', true, 'Diskon 20% untuk sewa minimal 5 hari.'],
  ['EVHIJAU', 'Promo Mobil Listrik', 30, '2026-11-15', '2027-02-15', true, 'Diskon 30% khusus mobil listrik.'],
  ['MERDEKA81', 'HUT RI ke-81', 17, '2026-08-01', '2026-08-31', false, 'Promo kemerdekaan (sudah berakhir).'],
  ['PELANGGANBARU', 'Pelanggan Baru', 12, '2026-07-01', '2027-06-30', true, 'Diskon 12% untuk penyewaan pertama.'],
];

// [pelanggan, mobil, sopir|null, promo kode|null, mulai, selesai, status, catatan, jam terlambat]
const penyewaan = [
  [1, 1, null, 'AKHIRTAHUN', '2026-12-02', '2026-12-05', 'Selesai', 'Liburan keluarga ke Pangandaran.', 0],
  [2, 5, null, 'MAHASISWA', '2026-12-04', '2026-12-06', 'Selesai', null, 2],
  [3, 3, 4, null, '2026-12-05', '2026-12-08', 'Selesai', 'Perjalanan dinas ke Cirebon. Kembali telat 3 jam.', 3],
  [4, 2, 2, 'AKHIRTAHUN', '2026-12-07', '2026-12-10', 'Selesai', null, 0],
  [5, 6, 9, null, '2026-12-08', '2026-12-09', 'Selesai', 'Outing kantor ke Puncak.', 0],
  [6, 8, null, 'WEEKEND10', '2026-12-11', '2026-12-13', 'Selesai', 'Kembali telat 7 jam, dihitung 1 hari.', 7],
  [7, 13, null, 'MAHASISWA', '2026-12-12', '2026-12-14', 'Selesai', null, 0],
  [8, 15, null, null, '2026-12-13', '2026-12-16', 'Selesai', 'Antar jemput saudara.', 1],
  [9, 10, 6, null, '2026-12-14', '2026-12-14', 'Selesai', 'Pindahan kos.', 0],
  [10, 11, null, 'LIBURAN25', '2026-12-15', '2026-12-17', 'Selesai', null, 0],
  [11, 12, null, 'MAHASISWA', '2026-12-16', '2026-12-20', 'Berjalan', null, 0],
  [12, 3, 7, 'LIBURAN25', '2026-12-17', '2026-12-21', 'Berjalan', 'Liburan ke Yogyakarta.', 0],
  [13, 23, 14, null, '2026-12-18', '2026-12-19', 'Berjalan', 'Study tour SMA.', 0],
  [14, 24, null, 'AKHIRTAHUN', '2026-12-20', '2026-12-23', 'Dipesan', null, 0],
  [15, 14, null, 'SEWALAMA', '2026-12-22', '2026-12-28', 'Dipesan', 'Kunjungan klien di Jakarta.', 0],
  [16, 20, null, 'EVHIJAU', '2026-12-24', '2026-12-26', 'Dipesan', null, 0],
  [17, 18, 1, 'TAHUNBARU27', '2026-12-28', '2027-01-02', 'Dipesan', 'Tahun baru di Bali via darat.', 0],
  [18, 7, null, 'WEEKEND10', '2027-01-02', '2027-01-04', 'Dipesan', null, 0],
  [19, 17, null, 'PELANGGANBARU', '2027-01-05', '2027-01-08', 'Dipesan', null, 0],
  [20, 22, null, 'TAHUNBARU27', '2026-12-26', '2026-12-27', 'Dibatalkan', 'Dibatalkan pelanggan.', 0],
];

// [penyewaan ke-, tanggal, metode, status, porsi: 'full' | 'dp' | angka]
const pembayaran = [
  [1, '2026-12-02', 'Transfer Bank', 'Lunas', 'full'],
  [2, '2026-12-04', 'QRIS', 'Lunas', 'full'],
  [3, '2026-12-05', 'Kartu Kredit', 'Lunas', 'full'],
  [4, '2026-12-07', 'Transfer Bank', 'Lunas', 'full'],
  [5, '2026-12-08', 'Transfer Bank', 'Lunas', 'full'],
  [6, '2026-12-11', 'E-Wallet', 'Lunas', 'full'],
  [7, '2026-12-12', 'QRIS', 'Lunas', 'full'],
  [8, '2026-12-13', 'Tunai', 'Lunas', 'full'],
  [9, '2026-12-14', 'Tunai', 'Lunas', 'full'],
  [10, '2026-12-15', 'E-Wallet', 'Lunas', 'full'],
  [11, '2026-12-15', 'Transfer Bank', 'Lunas', 'dp'],
  [11, '2026-12-20', 'Transfer Bank', 'Menunggu', 'sisa'],
  [12, '2026-12-17', 'Kartu Kredit', 'Lunas', 'full'],
  [13, '2026-12-16', 'Transfer Bank', 'Lunas', 'dp'],
  [14, '2026-12-18', 'QRIS', 'Lunas', 'dp'],
  [15, '2026-12-18', 'Transfer Bank', 'Menunggu', 'dp'],
  [16, '2026-12-18', 'E-Wallet', 'Lunas', 'dp'],
  [17, '2026-12-17', 'Transfer Bank', 'Lunas', 'dp'],
  [18, '2026-12-18', 'QRIS', 'Gagal', 'dp'],
  [19, '2026-12-18', 'Transfer Bank', 'Menunggu', 'dp'],
];

async function insertMany(client, table, columns, rows) {
  const ids = [];
  for (const row of rows) {
    const placeholders = row.map((_, i) => `$${i + 1}`).join(', ');
    const { rows: result } = await client.query(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders}) RETURNING id`,
      row,
    );
    ids.push(result[0].id);
  }
  return ids;
}

async function seed(client) {
  const hash = await bcrypt.hash(PASSWORD_UJI, 10);
  await insertMany(client, 'users', ['nama', 'email', 'password_hash'], users.map((u) => [...u, hash]));

  const merekIds = await insertMany(client, 'merek', ['nama', 'negara_asal', 'deskripsi'], merek);
  const kategoriIds = await insertMany(client, 'kategori', ['nama', 'deskripsi'], kategori);
  const cabangIds = await insertMany(client, 'cabang', ['nama', 'kota', 'alamat', 'telepon', 'jam_buka'], cabang);
  const merekId = Object.fromEntries(merek.map((m, i) => [m[0], merekIds[i]]));
  const kategoriId = Object.fromEntries(kategori.map((k, i) => [k[0], kategoriIds[i]]));

  const mobilIds = await insertMany(
    client,
    'mobil',
    ['nama', 'merek_id', 'kategori_id', 'cabang_id', 'plat_nomor', 'tahun', 'warna', 'transmisi',
      'kapasitas', 'bahan_bakar', 'harga_per_hari', 'status', 'gambar', 'deskripsi', 'denda_per_jam'],
    mobil.map(([nama, mk, kt, cb, plat, tahun, warna, transmisi, kapasitas, bbm, harga, status, foto, deskripsi]) => [
      nama, merekId[mk], kategoriId[kt], cabangIds[cb - 1], plat, tahun, warna, transmisi,
      kapasitas, bbm, harga, status, urlFoto[foto], deskripsi, dendaPerJamBawaan(harga),
    ]),
  );

  const pelangganIds = await insertMany(client, 'pelanggan',
    ['nama', 'nik', 'telepon', 'email', 'alamat', 'no_sim'], pelanggan);
  const sopirIds = await insertMany(client, 'sopir',
    ['nama', 'telepon', 'no_sim', 'tarif_per_hari', 'pengalaman_tahun', 'status'], sopir);
  const promoIds = await insertMany(client, 'promo',
    ['kode', 'nama', 'diskon_persen', 'berlaku_mulai', 'berlaku_sampai', 'aktif', 'deskripsi'], promo);
  const promoId = Object.fromEntries(promo.map((p, i) => [p[0], promoIds[i]]));

  const penyewaanRows = [];
  for (const [pl, mb, sp, kode, mulai, selesai, status, catatan, jamTerlambat] of penyewaan) {
    const data = {
      pelanggan_id: pelangganIds[pl - 1],
      mobil_id: mobilIds[mb - 1],
      sopir_id: sp ? sopirIds[sp - 1] : null,
      promo_id: kode ? promoId[kode] : null,
      tanggal_mulai: mulai,
      tanggal_selesai: selesai,
      status,
      catatan,
      jam_terlambat: jamTerlambat,
    };
    const biaya = await hitungBiaya(client, data);
    penyewaanRows.push({ ...data, ...biaya });
  }
  const penyewaanCols = Object.keys(penyewaanRows[0]);
  const penyewaanIds = await insertMany(client, 'penyewaan', penyewaanCols,
    penyewaanRows.map((row) => penyewaanCols.map((col) => row[col])));

  const pembayaranRows = pembayaran.map(([idx, tanggal, metode, status, porsi]) => {
    const total = penyewaanRows[idx - 1].total_biaya;
    const dp = Math.round(total * 0.3 / 1000) * 1000;
    const jumlah = porsi === 'full' ? total : porsi === 'dp' ? dp : total - dp;
    const keterangan = porsi === 'full' ? 'Pelunasan' : porsi === 'dp' ? 'Uang muka 30%' : 'Pelunasan sisa';
    return [penyewaanIds[idx - 1], tanggal, jumlah, metode, status, keterangan];
  });
  await insertMany(client, 'pembayaran',
    ['penyewaan_id', 'tanggal_bayar', 'jumlah', 'metode', 'status', 'keterangan'], pembayaranRows);
}

module.exports = { seed, PASSWORD_UJI };
