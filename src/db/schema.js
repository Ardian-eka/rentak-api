// Skema database Rentak (PostgreSQL).
// Dijalankan otomatis saat API pertama kali menerima request.
module.exports = `

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== Resource Ardian =====
CREATE TABLE IF NOT EXISTS merek (
  id          SERIAL PRIMARY KEY,
  nama        VARCHAR(60) NOT NULL UNIQUE,
  negara_asal VARCHAR(60) NOT NULL,
  deskripsi   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kategori (
  id         SERIAL PRIMARY KEY,
  nama       VARCHAR(60) NOT NULL UNIQUE,
  deskripsi  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== Resource Rafi =====
CREATE TABLE IF NOT EXISTS cabang (
  id         SERIAL PRIMARY KEY,
  nama       VARCHAR(100) NOT NULL UNIQUE,
  kota       VARCHAR(60) NOT NULL,
  alamat     TEXT NOT NULL,
  telepon    VARCHAR(20) NOT NULL,
  jam_buka   VARCHAR(40) NOT NULL DEFAULT '08.00 - 21.00',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== Resource Ardian (utama) =====
CREATE TABLE IF NOT EXISTS mobil (
  id             SERIAL PRIMARY KEY,
  nama           VARCHAR(100) NOT NULL,
  merek_id       INT NOT NULL REFERENCES merek(id) ON DELETE RESTRICT,
  kategori_id    INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
  cabang_id      INT REFERENCES cabang(id) ON DELETE SET NULL,
  plat_nomor     VARCHAR(15) NOT NULL UNIQUE,
  tahun          INT NOT NULL CHECK (tahun BETWEEN 1990 AND 2100),
  warna          VARCHAR(30) NOT NULL,
  transmisi      VARCHAR(10) NOT NULL CHECK (transmisi IN ('Manual', 'Otomatis')),
  kapasitas      INT NOT NULL CHECK (kapasitas BETWEEN 1 AND 30),
  bahan_bakar    VARCHAR(10) NOT NULL CHECK (bahan_bakar IN ('Bensin', 'Solar', 'Listrik', 'Hybrid')),
  harga_per_hari INT NOT NULL CHECK (harga_per_hari > 0),
  denda_per_jam  INT NOT NULL DEFAULT 0 CHECK (denda_per_jam >= 0),
  status         VARCHAR(12) NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia', 'Disewa', 'Perawatan')),
  gambar         TEXT,
  deskripsi      TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== Resource Rafi =====
CREATE TABLE IF NOT EXISTS pelanggan (
  id         SERIAL PRIMARY KEY,
  nama       VARCHAR(100) NOT NULL,
  nik        VARCHAR(16) NOT NULL UNIQUE,
  telepon    VARCHAR(20) NOT NULL,
  email      VARCHAR(120),
  alamat     TEXT NOT NULL,
  no_sim     VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sopir (
  id               SERIAL PRIMARY KEY,
  nama             VARCHAR(100) NOT NULL,
  telepon          VARCHAR(20) NOT NULL,
  no_sim           VARCHAR(20) NOT NULL UNIQUE,
  tarif_per_hari   INT NOT NULL CHECK (tarif_per_hari >= 0),
  pengalaman_tahun INT NOT NULL DEFAULT 0 CHECK (pengalaman_tahun >= 0),
  status           VARCHAR(10) NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia', 'Bertugas', 'Cuti')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== Resource Ayesha =====
CREATE TABLE IF NOT EXISTS promo (
  id             SERIAL PRIMARY KEY,
  kode           VARCHAR(20) NOT NULL UNIQUE,
  nama           VARCHAR(100) NOT NULL,
  diskon_persen  INT NOT NULL CHECK (diskon_persen BETWEEN 1 AND 100),
  berlaku_mulai  DATE NOT NULL,
  berlaku_sampai DATE NOT NULL,
  aktif          BOOLEAN NOT NULL DEFAULT TRUE,
  deskripsi      TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (berlaku_sampai >= berlaku_mulai)
);

CREATE SEQUENCE IF NOT EXISTS penyewaan_kode_seq;

CREATE TABLE IF NOT EXISTS penyewaan (
  id              SERIAL PRIMARY KEY,
  kode            VARCHAR(20) NOT NULL UNIQUE
                  DEFAULT ('RTK-' || LPAD(NEXTVAL('penyewaan_kode_seq')::TEXT, 4, '0')),
  pelanggan_id    INT NOT NULL REFERENCES pelanggan(id) ON DELETE RESTRICT,
  mobil_id        INT NOT NULL REFERENCES mobil(id) ON DELETE RESTRICT,
  sopir_id        INT REFERENCES sopir(id) ON DELETE SET NULL,
  promo_id        INT REFERENCES promo(id) ON DELETE SET NULL,
  tanggal_mulai   DATE NOT NULL,
  tanggal_selesai DATE NOT NULL,
  lama_hari       INT NOT NULL DEFAULT 1,
  subtotal        INT NOT NULL DEFAULT 0,
  diskon          INT NOT NULL DEFAULT 0,
  jam_terlambat   INT NOT NULL DEFAULT 0 CHECK (jam_terlambat >= 0),
  denda           INT NOT NULL DEFAULT 0,
  total_biaya     INT NOT NULL DEFAULT 0,
  status          VARCHAR(12) NOT NULL DEFAULT 'Dipesan'
                  CHECK (status IN ('Dipesan', 'Berjalan', 'Selesai', 'Dibatalkan')),
  catatan         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (tanggal_selesai >= tanggal_mulai)
);

CREATE TABLE IF NOT EXISTS pembayaran (
  id            SERIAL PRIMARY KEY,
  penyewaan_id  INT NOT NULL REFERENCES penyewaan(id) ON DELETE CASCADE,
  tanggal_bayar DATE NOT NULL DEFAULT CURRENT_DATE,
  jumlah        INT NOT NULL CHECK (jumlah > 0),
  metode        VARCHAR(15) NOT NULL CHECK (metode IN ('Tunai', 'Transfer Bank', 'QRIS', 'Kartu Kredit', 'E-Wallet')),
  status        VARCHAR(10) NOT NULL DEFAULT 'Lunas' CHECK (status IN ('Lunas', 'Menunggu', 'Gagal')),
  keterangan    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Kolom tambahan untuk database yang sudah dibuat sebelum fitur denda ada
ALTER TABLE mobil ADD COLUMN IF NOT EXISTS denda_per_jam INT NOT NULL DEFAULT 0;
ALTER TABLE penyewaan ADD COLUMN IF NOT EXISTS jam_terlambat INT NOT NULL DEFAULT 0;
ALTER TABLE penyewaan ADD COLUMN IF NOT EXISTS denda INT NOT NULL DEFAULT 0;
`;
