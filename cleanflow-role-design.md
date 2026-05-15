# Cleanflow POS Laundry — Rancangan Role, Fitur & Batasan

> Dokumen ini menjabarkan struktur role lengkap untuk aplikasi POS laundry **Cleanflow**, mencakup hierarki, fitur tiap role, batasan akses, dan alur approval.

---

## Daftar Isi

1. [Hierarki Role](#1-hierarki-role)
2. [Owner (Pemilik)](#2-owner-pemilik)
3. [Manager](#3-manager)
4. [Kepala Shift](#4-kepala-shift)
5. [Kasir](#5-kasir)
6. [Kurir / Driver](#6-kurir--driver)
7. [Tabel Perbandingan Fitur](#7-tabel-perbandingan-fitur)
8. [Tabel Alur Approval](#8-tabel-alur-approval)
9. [Rekomendasi Pengembangan](#9-rekomendasi-pengembangan)

---

## 1. Hierarki Role

```
Owner (Pemilik)
├── Manager
│   ├── Kepala Shift
│   │   ├── Kasir
│   │   └── Kurir / Driver
│   └── Kepala Shift
│       ├── Kasir
│       └── Kurir / Driver
```

- **Owner** → mengawasi semua cabang dan semua role
- **Manager** → bertanggung jawab atas satu cabang
- **Kepala Shift** → koordinasi operasional harian dalam satu shift
- **Kasir** → input transaksi dan pelayanan pelanggan
- **Kurir / Driver** → eksekusi antar-jemput laundry

---

## 2. Owner (Pemilik)

### Deskripsi
Role tertinggi dengan akses penuh tanpa batasan. Owner dapat melihat dan mengelola semua cabang sekaligus dari satu dashboard terpusat.

### Fitur

#### Dashboard & Laporan
- Dashboard ringkasan semua cabang (omzet, order, karyawan aktif)
- Laporan keuangan lengkap: harian, mingguan, bulanan, tahunan
- Laporan per cabang dan perbandingan antar cabang
- Laporan kinerja karyawan per role
- Ekspor data ke Excel / PDF
- Grafik tren pendapatan dan volume order

#### Manajemen User & Role
- Tambah, edit, nonaktifkan akun karyawan
- Assign dan ubah role karyawan
- Reset password karyawan
- Lihat log aktivitas semua user (audit trail)

#### Pengaturan Sistem
- Kelola daftar paket & harga layanan laundry
- Atur batas maksimal diskon per role
- Konfigurasi metode pembayaran (tunai, QRIS, transfer)
- Pengaturan notifikasi (WhatsApp, SMS, email)
- Backup dan restore data

#### Manajemen Cabang
- Tambah dan kelola cabang baru
- Setting operasional per cabang (jam buka, kapasitas mesin)
- Transfer data antar cabang

#### Transaksi
- Lihat, edit, void, dan hapus transaksi apapun
- Approve retur dan komplain pelanggan
- Override keputusan di bawahnya

### Batasan
- **Tidak ada batasan** — ini adalah role dengan privilege tertinggi.

---

## 3. Manager

### Deskripsi
Bertanggung jawab atas operasional harian **satu cabang**. Manager adalah penghubung antara Owner dan tim operasional. Dapat mengambil keputusan tingkat cabang tanpa harus selalu eskalasi ke Owner.

### Fitur

#### Dashboard & Laporan
- Dashboard cabang sendiri (omzet hari ini, order aktif, karyawan hadir)
- Laporan keuangan cabang: harian, mingguan, bulanan
- Laporan kinerja kasir dan kurir di cabangnya
- Rekap laporan shift dari Kepala Shift
- Ekspor laporan cabang ke Excel / PDF

#### Manajemen Karyawan
- Lihat daftar karyawan cabang
- Kelola jadwal kerja (shift) karyawan
- Approve atau tolak pengajuan cuti karyawan
- Catat kehadiran karyawan

#### Operasional
- Monitor status mesin laundry (aktif, antri, selesai)
- Kelola antrian order dan prioritas mesin
- Monitor stok bahan (deterjen, pewangi, plastik pembungkus)
- Input pembelian stok bahan
- Lihat dan kelola seluruh order di cabangnya

#### Transaksi & Pelanggan
- Approve diskon di luar batas kasir (misal > 10% s/d 30%)
- Approve void transaksi dengan nominal besar
- Approve retur dan pengembalian uang
- Lihat data dan riwayat pelanggan
- Tangani komplain pelanggan

#### Koordinasi Kurir
- Lihat semua jadwal pickup dan pengiriman
- Assign atau reassign kurir ke order

### Batasan
- Tidak bisa melihat data cabang lain
- Tidak bisa mengubah harga / paket layanan (hanya Owner)
- Tidak bisa menambah atau menghapus akun user
- Tidak bisa mengakses pengaturan sistem global
- Tidak bisa melihat laporan konsolidasi semua cabang

---

## 4. Kepala Shift

### Deskripsi
Role **penghubung** antara Manager dan staf lapangan (Kasir & Kurir). Kepala Shift memastikan operasional berjalan lancar dalam satu periode shift tanpa harus merepotkan Manager untuk hal-hal teknis harian.

### Fitur

#### Manajemen Shift
- Buka shift (input saldo awal kas)
- Tutup shift (rekap transaksi, cetak laporan shift)
- Lihat daftar kasir dan kurir yang bertugas di shiftnya
- Monitor aktivitas kasir secara real-time

#### Approval & Override
- Approve void transaksi dengan nominal kecil (batas ditentukan Manager/Owner, misal ≤ Rp 100.000)
- Approve diskon di luar batas kasir (misal 10%–20%)
- Override antrian mesin jika ada order prioritas
- Tandai order sebagai "urgent" atau prioritas

#### Koordinasi Kurir
- Lihat semua order yang butuh pickup / pengiriman
- Assign kurir ke order tertentu
- Monitor status pengiriman kurir aktif
- Konfirmasi order sudah diterima pelanggan

#### Operasional
- Cek dan update status mesin laundry
- Catat kerusakan atau kendala mesin
- Lihat stok bahan (tidak bisa input pembelian)

#### Laporan
- Cetak / ekspor rekap laporan shift (untuk diserahkan ke Manager)
- Lihat ringkasan transaksi shift berjalan

### Batasan
- Tidak bisa melihat laporan keuangan cabang secara keseluruhan
- Tidak bisa mengubah harga atau paket layanan
- Void transaksi hanya sampai nominal yang diizinkan (misal ≤ Rp 100.000)
- Tidak bisa approve retur / pengembalian uang (eskalasi ke Manager)
- Tidak bisa kelola jadwal karyawan
- Tidak bisa lihat data cabang lain

---

## 5. Kasir

### Deskripsi
Ujung tombak pelayanan pelanggan. Kasir menangani semua interaksi langsung dengan pelanggan mulai dari penerimaan, pembayaran, hingga penyerahan laundry.

### Fitur

#### Penerimaan Order
- Input order baru (nama pelanggan, nomor HP, jenis pakaian, berat, catatan khusus)
- Pilih jenis layanan (reguler, express, dry clean, setrika saja, dll.)
- Cetak label / tag order untuk pakaian
- Input order antar-jemput (koordinat / alamat pelanggan)

#### Pembayaran
- Terima pembayaran: tunai, QRIS, transfer bank
- Hitung kembalian otomatis
- Terapkan diskon dalam batas yang diizinkan (misal maks 10%)
- Input kode promo / voucher
- Cetak struk / nota pembayaran
- Kirim struk digital via WhatsApp

#### Tracking & Status
- Lihat dan update status order: Diterima → Dicuci → Dikeringkan → Disetrika → Siap Diambil → Selesai
- Notifikasi ke pelanggan saat laundry selesai (WhatsApp/SMS)
- Lihat riwayat order pelanggan yang sedang dilayani
- Cek estimasi waktu selesai

#### Pelanggan
- Cari data pelanggan (by nama atau nomor HP)
- Lihat riwayat transaksi pelanggan (hanya untuk keperluan pelayanan)
- Tambah pelanggan baru ke database

### Batasan
- Tidak bisa void transaksi sendiri — harus minta approve Kepala Shift atau Manager
- Tidak bisa memberikan diskon melebihi batas yang diizinkan
- Tidak bisa melihat laporan keuangan
- Tidak bisa melihat data karyawan lain
- Tidak bisa mengubah harga atau paket layanan
- Tidak bisa melihat data cabang lain
- Tidak bisa mengakses pengaturan sistem

---

## 6. Kurir / Driver

### Deskripsi
Role ringan yang difokuskan hanya pada eksekusi tugas antar-jemput laundry. Kurir hanya bisa melihat order yang memang di-assign ke dirinya.

### Fitur

#### Daftar Tugas
- Lihat daftar order pickup yang di-assign ke dirinya (hari ini)
- Lihat daftar order pengiriman (antar ke pelanggan) hari ini
- Detail order: nama pelanggan, alamat, nomor HP, catatan khusus

#### Update Status
- Update status: Menuju lokasi → Tiba di lokasi → Laundry diambil → Dalam perjalanan → Terkirim
- Konfirmasi selesai pickup (laundry sudah dibawa ke toko)
- Konfirmasi selesai antar (laundry sudah diterima pelanggan)

#### Dokumentasi
- Upload foto bukti pengiriman (foto laundry diterima pelanggan)
- Upload foto saat pickup (kondisi laundry sebelum dibawa)
- Catat catatan kendala (misal pelanggan tidak ada di rumah)

#### Navigasi
- Buka alamat di Google Maps / navigasi langsung dari aplikasi
- Lihat nomor HP pelanggan (untuk dihubungi)

#### Riwayat
- Lihat riwayat tugas harian milik sendiri
- Lihat total order selesai hari ini

### Batasan
- Hanya bisa melihat order yang di-assign ke dirinya sendiri
- Tidak bisa melihat data keuangan sama sekali
- Tidak bisa input, ubah, atau batal order
- Tidak bisa melihat data karyawan lain
- Tidak bisa akses laporan apapun
- Tidak bisa akses pengaturan sistem

---

## 7. Tabel Perbandingan Fitur

| Fitur | Owner | Manager | Kepala Shift | Kasir | Kurir |
|---|:---:|:---:|:---:|:---:|:---:|
| Dashboard semua cabang | ✅ | ❌ | ❌ | ❌ | ❌ |
| Dashboard cabang sendiri | ✅ | ✅ | Sebagian | ❌ | ❌ |
| Laporan keuangan penuh | ✅ | Cabang | ❌ | ❌ | ❌ |
| Rekap laporan shift | ✅ | ✅ | ✅ | ❌ | ❌ |
| Ekspor data (Excel/PDF) | ✅ | Cabang | Shift | ❌ | ❌ |
| Kelola user & role | ✅ | ❌ | ❌ | ❌ | ❌ |
| Kelola jadwal karyawan | ✅ | ✅ | ❌ | ❌ | ❌ |
| Buka / tutup shift | ✅ | ✅ | ✅ | ❌ | ❌ |
| Input order baru | ✅ | ✅ | ✅ | ✅ | ❌ |
| Terima pembayaran | ✅ | ✅ | ✅ | ✅ | ❌ |
| Cetak struk | ✅ | ✅ | ✅ | ✅ | ❌ |
| Diskon ≤ 10% | ✅ | ✅ | ✅ | ✅ | ❌ |
| Diskon 10%–30% | ✅ | ✅ | ✅ | ❌ | ❌ |
| Diskon > 30% | ✅ | ✅ | ❌ | ❌ | ❌ |
| Void transaksi kecil | ✅ | ✅ | ✅ | ❌ | ❌ |
| Void transaksi besar | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve retur / refund | ✅ | ✅ | ❌ | ❌ | ❌ |
| Kelola paket & harga | ✅ | ❌ | ❌ | ❌ | ❌ |
| Monitor stok bahan | ✅ | ✅ | Lihat saja | ❌ | ❌ |
| Input pembelian stok | ✅ | ✅ | ❌ | ❌ | ❌ |
| Monitor mesin laundry | ✅ | ✅ | ✅ | ❌ | ❌ |
| Assign kurir ke order | ✅ | ✅ | ✅ | ❌ | ❌ |
| Lihat tugas kurir sendiri | ✅ | ✅ | ✅ | ❌ | ✅ |
| Update status pengiriman | ✅ | ✅ | ✅ | ❌ | ✅ |
| Upload foto bukti kirim | ❌ | ❌ | ❌ | ❌ | ✅ |
| Audit log aktivitas | ✅ | ❌ | ❌ | ❌ | ❌ |
| Backup & restore data | ✅ | ❌ | ❌ | ❌ | ❌ |
| Kelola multi-cabang | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 8. Tabel Alur Approval

| Aksi | Kasir | Kepala Shift | Manager | Owner |
|---|:---:|:---:|:---:|:---:|
| Input order baru | ✅ Langsung | ✅ Langsung | ✅ Langsung | ✅ Langsung |
| Diskon ≤ 10% | ✅ Langsung | ✅ Langsung | ✅ Langsung | ✅ Langsung |
| Diskon 10%–30% | ⚠️ Minta approve | ✅ Langsung | ✅ Langsung | ✅ Langsung |
| Diskon > 30% | ⚠️ Minta approve | ⚠️ Minta approve | ✅ Langsung | ✅ Langsung |
| Void ≤ Rp 100.000 | ⚠️ Minta approve | ✅ Langsung | ✅ Langsung | ✅ Langsung |
| Void > Rp 100.000 | ⚠️ Minta approve | ⚠️ Minta approve | ✅ Langsung | ✅ Langsung |
| Retur / Refund | ⚠️ Minta approve | ⚠️ Minta approve | ✅ Langsung | ✅ Langsung |
| Tutup shift | ❌ Tidak bisa | ✅ Langsung | ✅ Langsung | ✅ Langsung |
| Ubah harga/paket | ❌ Tidak bisa | ❌ Tidak bisa | ❌ Tidak bisa | ✅ Langsung |
| Tambah / hapus user | ❌ Tidak bisa | ❌ Tidak bisa | ❌ Tidak bisa | ✅ Langsung |

> **Keterangan:**
> - ✅ **Langsung** = bisa dilakukan tanpa persetujuan siapapun
> - ⚠️ **Minta approve** = perlu persetujuan role di atasnya sebelum bisa dieksekusi
> - ❌ **Tidak bisa** = tidak memiliki akses sama sekali

---

## 9. Rekomendasi Pengembangan

### Notifikasi & Komunikasi
- Integrasi WhatsApp API untuk notifikasi otomatis ke pelanggan (order diterima, sedang diproses, siap diambil)
- Notifikasi in-app untuk Kepala Shift saat ada permintaan approval dari Kasir
- Alert ke Manager jika stok bahan hampir habis

### Sistem Poin & Loyalitas
- Kasir bisa input poin reward untuk pelanggan
- Pelanggan bisa redeem poin sebagai diskon (dengan batas yang diatur Manager/Owner)

### Aplikasi Mobile Kurir
- Aplikasi terpisah (mobile-first) untuk role Kurir
- GPS tracking real-time posisi kurir (opsional, bisa diaktifkan Owner)

### Laporan Otomatis
- Laporan shift otomatis dikirim ke Manager via WhatsApp/email saat shift ditutup
- Laporan harian cabang otomatis ke Owner setiap pukul 23.00

### Audit & Keamanan
- Setiap aksi kritis (void, diskon besar, ubah harga) tercatat di audit log beserta timestamp dan user yang melakukan
- Batas waktu sesi login otomatis (auto-logout setelah tidak aktif)
- PIN konfirmasi untuk aksi sensitif (void, refund)

---

*Dokumen ini dibuat sebagai rancangan awal. Nominal batas diskon dan void (contoh: Rp 100.000, 10%, 30%) bersifat contoh dan dapat disesuaikan dengan kebijakan bisnis Cleanflow.*
