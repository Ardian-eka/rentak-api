# Rentak API

REST API untuk aplikasi penyewaan mobil **Rentak**, dibuat sebagai backend tugas besar Pemrograman Perangkat Bergerak (Kelompok Rentak, kelas 49-03).

- **Teknologi:** Node.js, Express 5, PostgreSQL, JWT (Bearer token), bcrypt
- **Hosting:** Vercel (serverless) + Neon (PostgreSQL)
- **Aplikasi web (Flutter, untuk admin):** https://rentak-api.vercel.app
- **Katalog untuk pelanggan (tanpa login):** https://rentak-api.vercel.app/katalog. Tombol **Booking** langsung membuka WhatsApp admin (0813-2509-0376) dengan pesan yang sudah terisi; nomornya diatur di konstanta `NOMOR_WA` pada `public/katalog/index.html`.
- **Base URL:** `https://rentak-api.vercel.app/api` (cek: [/api/health](https://rentak-api.vercel.app/api/health))

## Anggota dan resource

| Anggota | NIM | GitHub | Resource |
|---|---|---|---|
| Ardian Eka Pradana (ketua) | 607012300023 | Ardian-eka | `mobil`, `merek`, `kategori` |
| Muhammad Rafi Teugeuh | 607012400071 | 444rapz | `pelanggan`, `sopir`, `cabang` |
| Ayesha Al Sidiq | 607012400029 | Ayeshaalsidiq | `penyewaan`, `pembayaran`, `promo` |

## Akun uji

Password semua akun: `rentak123`

| Nama | Email |
|---|---|
| Ardian Eka Pradana | `ardian@rentak.id` |
| Muhammad Rafi Teugeuh | `rafi@rentak.id` |
| Ayesha Al Sidiq | `ayesha@rentak.id` |

## Alur login dan token

1. Aplikasi mengirim `POST /api/auth/login` dengan body `{ "email": "...", "password": "..." }`.
2. Server mengecek password (bcrypt), lalu mengembalikan token JWT yang berlaku 7 hari.
3. Aplikasi menyimpan token di perangkat dan mengirimnya di setiap request:
   `Authorization: Bearer <token>`
4. Kalau token tidak ada, salah, atau kedaluwarsa, server membalas **401**. Aplikasi harus menghapus token dan kembali ke halaman login.
5. Logout cukup menghapus token di aplikasi (`POST /api/auth/logout` tersedia untuk konfirmasi).

Contoh respons login:

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "Bearer",
    "expires_in": "7d",
    "user": { "id": 1, "nama": "Ardian Eka Pradana", "email": "ardian@rentak.id" }
  }
}
```

## Format respons

Semua endpoint memakai format yang sama.

```jsonc
// Berhasil
{ "success": true, "message": "Mobil berhasil ditambahkan", "data": { ... }, "meta": { ... } }

// Gagal
{ "success": false, "message": "Data tidak valid", "errors": { "plat_nomor": "Plat nomor wajib diisi" } }
```

| Kode | Arti |
|---|---|
| 200 | Berhasil (GET, PUT, PATCH, DELETE) |
| 201 | Data berhasil dibuat (POST) |
| 400 | Body bukan JSON yang valid |
| 401 | Belum login, token salah, atau token kedaluwarsa |
| 404 | Data atau endpoint tidak ditemukan |
| 409 | Data bentrok (misalnya plat nomor sudah ada, atau data masih dipakai data lain saat dihapus) |
| 422 | Validasi gagal, detail per field ada di `errors` |
| 500/503 | Kesalahan server atau database |

## Daftar endpoint

### Autentikasi

| Method | Endpoint | Token | Keterangan |
|---|---|---|---|
| POST | `/api/auth/login` | Tidak | Login, mengembalikan token |
| POST | `/api/auth/register` | Tidak | Daftar akun baru (`nama`, `email`, `password` min 6) |
| GET | `/api/auth/me` | Ya | Data user yang sedang login |
| POST | `/api/auth/refresh` | Ya | Tukar token yang masih berlaku dengan token baru |
| POST | `/api/auth/logout` | Ya | Logout (token dihapus di aplikasi) |

### Lainnya

| Method | Endpoint | Token | Keterangan |
|---|---|---|---|
| GET | `/api` | Tidak | Info API dan daftar resource |
| GET | `/api/health` | Tidak | Cek API dan database |
| GET | `/api/katalog` | Tidak | Data publik untuk halaman katalog pelanggan: mobil (tanpa plat nomor), kategori, cabang (tanpa telepon), promo aktif, tarif sopir, aturan denda |
| GET | `/api/gambar` | Ya | 24 foto mobil asli (Wikimedia Commons) beserta pembuat dan lisensinya, untuk dipilih di form |

### CRUD resource (semua butuh token)

Setiap resource punya 6 endpoint yang sama:

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/{resource}` | Daftar data, terbaru di atas |
| GET | `/api/{resource}/{id}` | Detail satu data |
| POST | `/api/{resource}` | Tambah data |
| PUT | `/api/{resource}/{id}` | Ubah data, **semua field wajib dikirim** |
| PATCH | `/api/{resource}/{id}` | Ubah sebagian field saja |
| DELETE | `/api/{resource}/{id}` | Hapus data |

Parameter opsional untuk daftar:
- `?q=kata` untuk pencarian
- `?page=1&limit=10` untuk pagination (tanpa parameter ini semua data dikirim)
- Filter per resource, misalnya `/api/mobil?status=Tersedia`

Contoh `GET /api/mobil?page=1&limit=1`:

```json
{
  "success": true,
  "data": [
    {
      "id": 24,
      "nama": "Mazda 3 Sedan",
      "merek_id": 10,
      "kategori_id": 4,
      "cabang_id": 7,
      "plat_nomor": "L 1224 RTK",
      "tahun": 2022,
      "warna": "Abu-abu",
      "transmisi": "Otomatis",
      "kapasitas": 5,
      "bahan_bakar": "Bensin",
      "harga_per_hari": 900000,
      "denda_per_jam": 90000,
      "status": "Tersedia",
      "gambar": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Mazda_3_Sedan_2.0_S_2020.jpg/960px-Mazda_3_Sedan_2.0_S_2020.jpg",
      "deskripsi": "Sedan elegan dengan interior premium.",
      "created_at": "2026-12-18T02:16:18.151Z",
      "updated_at": "2026-12-18T02:16:18.151Z",
      "merek_nama": "Mazda",
      "kategori_nama": "Sedan",
      "cabang_nama": "Rentak Surabaya",
      "cabang_kota": "Surabaya"
    }
  ],
  "meta": { "total": 24, "page": 1, "limit": 1, "total_pages": 24 }
}
```

Data awal: 24 mobil, 12 merek, 8 kategori, 20 pelanggan, 15 sopir, 8 cabang, 20 penyewaan, 20 pembayaran, dan 10 promo.

### Field setiap resource

Field tambahan di respons (misalnya `merek_nama`, `jumlah_mobil`, `total_dibayar`) hanya untuk dibaca dan tidak perlu dikirim.

#### Mobil — `/api/mobil` (Ardian)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `nama` | teks | Ya | maks 100 karakter |
| `merek_id` | id merek | Ya |  |
| `kategori_id` | id kategori | Ya |  |
| `cabang_id` | id cabang | Tidak |  |
| `plat_nomor` | teks | Ya | maks 15 karakter; Plat nomor harus seperti "D 1234 ABC" |
| `tahun` | angka | Ya | min 1990, maks 2100 |
| `warna` | teks | Ya | maks 30 karakter |
| `transmisi` | Manual / Otomatis | Ya |  |
| `kapasitas` | angka | Ya | min 1, maks 30 |
| `bahan_bakar` | Bensin / Solar / Listrik / Hybrid | Ya |  |
| `harga_per_hari` | angka | Ya | min 1 |
| `denda_per_jam` | angka | Tidak | min 0; kosong = otomatis 10% harga per hari |
| `status` | Tersedia / Disewa / Perawatan | Tidak | default: Tersedia |
| `gambar` | URL gambar | Tidak |  |
| `deskripsi` | teks | Tidak | maks 2000 karakter |

Cari (`?q=`): nama, plat_nomor, warna, nama merek, nama kategori. Filter: `?status=`, `?transmisi=`, `?merek_id=`, `?kategori_id=`, `?cabang_id=`.

#### Merek — `/api/merek` (Ardian)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `nama` | teks | Ya | maks 60 karakter |
| `negara_asal` | teks | Ya | maks 60 karakter |
| `deskripsi` | teks | Tidak | maks 1000 karakter |

Cari (`?q=`): nama, negara_asal.

#### Kategori — `/api/kategori` (Ardian)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `nama` | teks | Ya | maks 60 karakter |
| `deskripsi` | teks | Tidak | maks 1000 karakter |

Cari (`?q=`): nama, deskripsi.

#### Pelanggan — `/api/pelanggan` (Muhammad)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `nama` | teks | Ya | maks 100 karakter |
| `nik` | teks | Ya | NIK harus 16 digit angka |
| `telepon` | teks | Ya | Telepon hanya boleh angka, spasi, +, - (6-20 karakter) |
| `email` | email | Tidak |  |
| `alamat` | teks | Ya | maks 500 karakter |
| `no_sim` | teks | Tidak | Nomor SIM harus 12-16 digit angka |

Cari (`?q=`): nama, nik, telepon, email.

#### Sopir — `/api/sopir` (Muhammad)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `nama` | teks | Ya | maks 100 karakter |
| `telepon` | teks | Ya | Telepon hanya boleh angka, spasi, +, - (6-20 karakter) |
| `no_sim` | teks | Ya | Nomor SIM harus 12-16 digit angka |
| `tarif_per_hari` | angka | Ya | min 0 |
| `pengalaman_tahun` | angka | Tidak | default: 0; min 0, maks 60 |
| `status` | Tersedia / Bertugas / Cuti | Tidak | default: Tersedia |

Cari (`?q=`): nama, telepon, no_sim. Filter: `?status=`.

#### Cabang — `/api/cabang` (Muhammad)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `nama` | teks | Ya | maks 100 karakter |
| `kota` | teks | Ya | maks 60 karakter |
| `alamat` | teks | Ya | maks 500 karakter |
| `telepon` | teks | Ya | Telepon hanya boleh angka, spasi, +, - (6-20 karakter) |
| `jam_buka` | teks | Tidak | default: 08.00 - 21.00; maks 40 karakter |

Cari (`?q=`): nama, kota, alamat. Filter: `?kota=`.

#### Penyewaan — `/api/penyewaan` (Ayesha)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `pelanggan_id` | id pelanggan | Ya |  |
| `mobil_id` | id mobil | Ya |  |
| `sopir_id` | id sopir | Tidak |  |
| `promo_id` | id promo | Tidak |  |
| `tanggal_mulai` | YYYY-MM-DD | Ya |  |
| `tanggal_selesai` | YYYY-MM-DD | Ya |  |
| `status` | Dipesan / Berjalan / Selesai / Dibatalkan | Tidak | default: Dipesan |
| `jam_terlambat` | angka | Tidak | default: 0; min 0, maks 720 |
| `catatan` | teks | Tidak | maks 1000 karakter |

Cari (`?q=`): kode, nama pelanggan, nama mobil, plat_nomor mobil. Filter: `?status=`, `?pelanggan_id=`, `?mobil_id=`.

#### Pembayaran — `/api/pembayaran` (Ayesha)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `penyewaan_id` | id penyewaan | Ya |  |
| `tanggal_bayar` | YYYY-MM-DD | Tidak | default: hari ini |
| `jumlah` | angka | Ya | min 1 |
| `metode` | Tunai / Transfer Bank / QRIS / Kartu Kredit / E-Wallet | Ya |  |
| `status` | Lunas / Menunggu / Gagal | Tidak | default: Lunas |
| `keterangan` | teks | Tidak | maks 1000 karakter |

Cari (`?q=`): kode penyewaan, nama pelanggan, metode. Filter: `?status=`, `?metode=`, `?penyewaan_id=`.

#### Promo — `/api/promo` (Ayesha)

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `kode` | teks | Ya | Kode promo 3-20 huruf/angka tanpa spasi |
| `nama` | teks | Ya | maks 100 karakter |
| `diskon_persen` | angka | Ya | min 1, maks 100 |
| `berlaku_mulai` | YYYY-MM-DD | Ya |  |
| `berlaku_sampai` | YYYY-MM-DD | Ya |  |
| `aktif` | true/false | Tidak | default: true |
| `deskripsi` | teks | Tidak | maks 1000 karakter |

Cari (`?q=`): kode, nama. Filter: `?aktif=`.

**Catatan penyewaan:** `kode` (RTK-0001), `lama_hari`, `subtotal`, `diskon`, `denda`, dan `total_biaya` dihitung server:
`subtotal = (harga mobil + tarif sopir) × lama hari`, lalu `total = subtotal − diskon promo + denda telat`.
Promo hanya bisa dipakai kalau aktif dan tanggal mulai sewa masih dalam masa berlakunya.
Respons penyewaan juga berisi `total_dibayar` dan `sisa_tagihan`.

**Aturan hapus:** merek, kategori, pelanggan, dan mobil yang masih dipakai data lain tidak bisa dihapus (409).
Menghapus penyewaan ikut menghapus pembayarannya. Menghapus cabang, sopir, atau promo mengosongkan relasinya.

## Harga sewa dan denda keterlambatan

Harga di data awal adalah harga **lepas kunci per 24 jam**, disesuaikan dengan kisaran pasar rental mobil di Indonesia (2025-2026). Contoh: Fortuner Rp800 ribu–Rp1,5 juta per hari, Brio sekitar Rp345–400 ribu per hari, Innova Zenix Rp800–900 ribu per hari, HiAce Premio Rp1–1,5 juta per hari. Sumber: Carmudi, GridOto, Autofun, tiket.com. Harga asli di lapangan berbeda-beda per kota dan rental.

**Aturan denda telat** (umum dipakai rental di Indonesia):
- Denda per jam = **10% harga sewa per hari** (bisa diubah per mobil lewat `denda_per_jam`).
- Telat **6 jam atau lebih** dihitung **1 hari sewa penuh**.
- Telat lebih dari 24 jam: setiap 24 jam dihitung 1 hari, sisanya dihitung dengan aturan di atas.

| Mobil | Sewa / hari | Denda / jam | Telat 3 jam | Telat 6 jam ke atas |
|---|---|---|---|---|
| Fortuner 2.8 VRZ GR Sport | Rp1.200.000 | Rp120.000 | Rp360.000 | Rp1.200.000 |
| Pajero Sport Dakar | Rp1.200.000 | Rp120.000 | Rp360.000 | Rp1.200.000 |
| Innova Zenix Hybrid | Rp900.000 | Rp90.000 | Rp270.000 | Rp900.000 |
| Avanza 1.5 G | Rp400.000 | Rp40.000 | Rp120.000 | Rp400.000 |
| Brio RS CVT | Rp350.000 | Rp35.000 | Rp105.000 | Rp350.000 |
| Agya 1.2 GR Sport | Rp300.000 | Rp30.000 | Rp90.000 | Rp300.000 |

Cara mencatat keterlambatan: ubah penyewaan dengan `PATCH /api/penyewaan/{id}` body `{ "status": "Selesai", "jam_terlambat": 3 }`. Server menghitung `denda` dan menambahkannya ke `total_biaya`.

## Struktur folder

```
rentak-api/
├── api/index.js              # entry point Vercel
├── src/
│   ├── app.js                # rangkaian middleware dan route
│   ├── server.js             # menjalankan server di laptop
│   ├── config.js             # membaca environment variable
│   ├── db/                   # koneksi, skema, migrasi, data awal
│   ├── middleware/           # cek token (auth) dan penanganan error
│   ├── resources/            # definisi 9 resource + router CRUD generik
│   ├── routes/               # login/register dan galeri foto
│   ├── data/foto_mobil.json  # daftar foto mobil + kredit
│   ├── services/biaya.js     # perhitungan biaya dan denda telat
│   └── utils/                # validasi, format respons, URL gambar
├── postman/                  # koleksi Postman
├── public/                   # hasil `flutter build web` aplikasi Rentak (dibuka di alamat utama)
└── scripts/reset-db.js       # reset data ke kondisi awal
```

## Memperbarui aplikasi web

Aplikasi Flutter versi web disajikan dari folder `public/`. Setelah kode Flutter berubah:

```bash
cd rentak && flutter build web --release
# salin isi build/web ke folder public/ di repo ini (tanpa file *.symbols), lalu commit dan push
```

## Menjalankan di laptop

Butuh Node.js 18+ dan PostgreSQL.

```bash
npm install
cp .env.example .env       # isi DATABASE_URL
createdb rentak
npm start                  # http://localhost:3000/api
```

Tabel dan data awal dibuat otomatis saat server pertama kali jalan.

## Deploy ke Vercel + Neon (gratis)

1. **Upload kode ke GitHub.** Buat repositori baru, misalnya `rentak-api`, lalu upload isi folder ini (tanpa `node_modules` dan `.env`).
2. **Import ke Vercel.** Login di [vercel.com](https://vercel.com) dengan akun GitHub, pilih **Add New → Project**, lalu import repo `rentak-api`. Framework Preset: **Other**. Klik **Deploy**.
3. **Buat database.** Di project Vercel, buka tab **Storage → Create Database → Neon (Serverless Postgres)**. Pilih region **Singapore**, lalu sambungkan ke project. `DATABASE_URL` akan terisi otomatis.
4. **JWT_SECRET (opsional).** Kalau tidak diisi, API membuat kunci token sendiri dari `DATABASE_URL`. Kalau mau mengisi sendiri: **Settings → Environment Variables**, tambahkan `JWT_SECRET` berisi teks acak panjang (`openssl rand -hex 32`).
5. **Samakan region (disarankan).** Di **Settings → Functions → Function Region**, pilih **Singapore (sin1)** supaya dekat dengan database.
6. **Redeploy.** Buka **Deployments**, klik titik tiga di deployment terakhir, lalu **Redeploy**.
7. **Cek.** Buka `https://<nama-project>.vercel.app/api/health`. Kalau muncul `"status": "ok"`, API siap. Tabel dan data awal terisi otomatis pada request pertama.

## Reset data sebelum demo

Kalau data sudah berantakan setelah latihan:

```bash
DATABASE_URL="<connection string dari Neon>" npm run db:reset
```

Semua tabel dihapus lalu diisi ulang dengan data awal.

## Postman

Import `postman/rentak-api.postman_collection.json`, ubah variabel `base_url` ke URL Vercel, lalu jalankan **Auth → Login**. Token otomatis tersimpan dan dipakai request lain.

## Kredit foto

Foto mobil diambil dari [Wikimedia Commons](https://commons.wikimedia.org) dengan lisensi bebas (Creative Commons / CC0) dan ditampilkan langsung dari server Wikimedia. Klik nama pembuat untuk melihat halaman foto dan lisensinya.

| Model | Pembuat | Lisensi |
|---|---|---|
| Toyota Avanza | [オーバードライブ83](https://commons.wikimedia.org/wiki/File:2022_Toyota_Avanza_1.5_G_Toyota_Safety_Sense_W101RE_(20220403).jpg) | CC BY-SA 4.0 |
| Toyota Innova Zenix | [M 93](https://commons.wikimedia.org/wiki/File:Toyota_Innova_Zenix_2.0_V_(III)_%E2%80%93_f_22032025.jpg) | CC BY-SA 3.0 de |
| Toyota Fortuner | [オーバードライブ83](https://commons.wikimedia.org/wiki/File:2022_Toyota_Fortuner_2.8_VRZ_GR_Sport_4x2_GUN166R_(20230704).jpg) | CC BY-SA 4.0 |
| Toyota Rush | [Wilzz99](https://commons.wikimedia.org/wiki/File:2018_Toyota_Rush_1.5_TRD_Sportivo_wagon_(F800RE;_12-09-2018),_South_Tangerang.jpg) | CC BY-SA 4.0 |
| Toyota Agya | [Andra Febrian](https://commons.wikimedia.org/wiki/File:2023_Toyota_Agya_GR_Sport_(Indonesia)_front_view.jpg) | CC BY-SA 4.0 |
| Toyota HiAce Premio | [オーバードライブ83](https://commons.wikimedia.org/wiki/File:2019_Toyota_HiAce_Premio_2.8_GDH322R_(20190722).jpg) | CC BY-SA 4.0 |
| Daihatsu Xenia | [Andra Febrian](https://commons.wikimedia.org/wiki/File:2021_Daihatsu_Xenia_1.3_R_ADS_(Indonesia)_front_view_01.jpg) | CC BY-SA 4.0 |
| Daihatsu Terios | [Wilzz99](https://commons.wikimedia.org/wiki/File:2018_Daihatsu_Terios_1.5_R_Deluxe_wagon_(F800RG;_01-12-2019),_South_Tangerang.jpg) | CC BY-SA 4.0 |
| Daihatsu Sigra | [Wilzz99](https://commons.wikimedia.org/wiki/File:2018_Daihatsu_Sigra_1.0_D_wagon_(B400RS;_01-12-2019),_South_Tangerang.jpg) | CC BY-SA 4.0 |
| Daihatsu Gran Max Pick-up | [RichardSummersault](https://commons.wikimedia.org/wiki/File:Daihatsu_Gran_Max_Pick_Up_(Front),_Jakarta,_Indonesia.jpg) | CC0 |
| Honda Brio | [Andra Febrian](https://commons.wikimedia.org/wiki/File:2023_Honda_Brio_RS_(Indonesia)_front_view.jpg) | CC BY-SA 4.0 |
| Honda HR-V | [Vauxford](https://commons.wikimedia.org/wiki/File:2023_Honda_HR-V_Advance_i-MMD_CVT_1.5.jpg) | CC BY-SA 4.0 |
| Honda City Hatchback | [Ethan Llamas](https://commons.wikimedia.org/wiki/File:Honda_City_GN5_1.5_RS_Hatchback_Sonic_Gray_-_front.jpg) | CC BY-SA 4.0 |
| Honda Civic | [Elise240SX](https://commons.wikimedia.org/wiki/File:2022_Honda_Civic_Touring_in_Lunar_Silver_Metallic,_Front_Left,_05-10-2022.jpg) | CC BY-SA 4.0 |
| Suzuki Ertiga | [Ethan Llamas](https://commons.wikimedia.org/wiki/File:Suzuki_Ertiga_NC_FL_1.5_GLX_Hybrid_Snow_White_Pearl.jpg) | CC BY-SA 4.0 |
| Suzuki Carry Pick-up | [F1fans](https://commons.wikimedia.org/wiki/File:Suzuki_New_Carry_Pickup_2.jpg) | CC BY 3.0 |
| Mitsubishi Xpander | [オーバードライブ83](https://commons.wikimedia.org/wiki/File:2018_Mitsubishi_Xpander_Ultimate_1.5_NC1W_(20190623).jpg) | CC BY-SA 4.0 |
| Mitsubishi Pajero Sport | [Andra Febrian](https://commons.wikimedia.org/wiki/File:2021_Mitsubishi_Pajero_Sport_2.4_Dakar_4x2_(Indonesia)_front_view_01.jpg) | CC BY-SA 4.0 |
| Nissan Livina | [オーバードライブ83](https://commons.wikimedia.org/wiki/File:2019_Nissan_Livina_VL_1.5_ND1W_(20200228).jpg) | CC BY-SA 4.0 |
| Hyundai Ioniq 5 | [M 93](https://commons.wikimedia.org/wiki/File:Hyundai_Ioniq_5_AWD_Techniq-Paket_%E2%80%93_f_31122024.jpg) | CC BY-SA 3.0 de |
| Hyundai Creta | [Andra Febrian](https://commons.wikimedia.org/wiki/File:2022_Hyundai_Creta_Prime_(Indonesia)_front_view.jpg) | CC BY-SA 4.0 |
| Wuling Air ev | [Chanokchon](https://commons.wikimedia.org/wiki/File:2023_Wuling_Air_EV_Standard_Range.jpg) | CC BY-SA 4.0 |
| Isuzu Elf Microbus | [Celica21gtfour](https://commons.wikimedia.org/wiki/File:Isuzu_NKR55_microbus_in_Jakarta_20110324.jpg) | CC BY-SA 3.0 |
| Mazda 3 Sedan | [RL GNZLZ](https://commons.wikimedia.org/wiki/File:Mazda_3_Sedan_2.0_S_2020.jpg) | CC BY-SA 4.0 |

## Penggunaan AI

Kode API ini dibuat dengan bantuan AI (Claude). Setiap anggota mempelajari bagian resource miliknya. Harga sewa disesuaikan dari riset harga pasar, dan foto mobil berasal dari Wikimedia Commons (lihat Kredit foto).
