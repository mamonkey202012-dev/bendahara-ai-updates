# 🔐 Panduan Sistem Lisensi & Kunci Perangkat (Bendahara AI)

Folder ini adalah **Master License Manager** milik Anda (Developer). Folder ini **TIDAK BOLEH** dibagikan atau dikirim ke klien/pembeli.

---

## 🚀 Cara Membuat Kunci Lisensi untuk Klien:

1. **Klik Ganda**:
   👉 `BUAT_LISENSI.bat`
2. **Masukkan Data**:
   - Masukkan **Kode Mesin Klien** yang dikirim pembeli (contoh: `BND-882A-91FC-102C`).
   - Masukkan **Nama Sekolah / Klien** (contoh: `SMP Negeri 1 Surabaya`).
   - Pilih **Masa Berlaku** (1 Tahun, 2 Tahun, atau Permanen).
3. **Kirim Kunci**:
   - Kunci aktivasi akan otomatis tersalin ke Clipboard.
   - Buka WhatsApp / Email dan tekan `Ctrl + V` untuk mengirimkan kunci ke klien.

---

## 🔒 Cara Kerja Algoritma (Kriptografi HMAC-SHA256):

1. **Identitas Mesin Unik (*Hardware Machine ID*)**:
   Menggabungkan UUID Motherboard, Serial BIOS, dan arsitektur CPU menjadi kode unik yang tidak bisa dipalsukan.
2. **Tanda Tangan Kriptografis (*Digital Signature*)**:
   Setiap lisensi ditandatangani menggunakan fungsi hash satu arah `HMAC-SHA256` dengan `MASTER_SECRET_KEY` milik Anda. Klien tidak bisa memodifikasi tanggal kedaluwarsa atau nama sekolah tanpa merusak tanda tangan lisensi.
3. **Penyimpanan di Klien**:
   Saat klien memasukkan kunci, aplikasi menyimpan file `backend/license.key`.

---

## ⚙️ Kustomisasi & Upgrade Masa Depan:

Jika suatu saat Anda ingin mengganti Master Secret Key:
1. Buka file `license_manager/license_engine.py`.
2. Ubah variabel `DEFAULT_MASTER_SECRET` dengan kalimat rahasia baru Anda, atau atur variabel lingkungan `BENDAHARA_MASTER_SECRET` di file `backend/.env`.
3. Seluruh lisensi baru akan menggunakan kunci tanda tangan baru tersebut.
