# 💼 Bendahara AI Pro — Sistem Kas, BKU & SPJ Digital Terpadu

Aplikasi modern pengelolaan Kas Buku Kas Umum (BKU), Laporan Pertanggungjawaban (SPJ Kontrol), Pajak Daerah/Nasional, dan Form Usul KIB (Kartu Inventaris Barang) berbasis AI dengan Web Dashboard interaktif dan Bot Telegram.

---

## 📑 Daftar Isi
1. [📥 Cara Mendownload / Distribusi Aplikasi](#-cara-mendownload--distribusi-aplikasi)
   - [Untuk Pemilik / Developer (Git Clone)](#1-untuk-pemilik--developer-source-code-penuh)
   - [Untuk Klien / Sekolah (Paket ZIP Siap Pakai)](#2-untuk-klien--sekolah-paket-siap-pakai-zip)
2. [👑 Panduan untuk PEMILIK / DEVELOPER](#-bagian-1-panduan-untuk-pemilik--developer)
   - [Persiapan Lingkungan](#1-persiapan-lingkungan-development)
   - [Menjalankan Aplikasi (Mode Dev)](#2-menjalankan-aplikasi-mode-developer)
   - [Cara Membuat Kunci Lisensi Klien](#3-cara-membuat-kunci-lisensi-untuk-klien-baru)
   - [Cara Membuat Paket Distribusi Klien](#4-cara-membuat-paket-distribusi-siap-kirim-ke-klien)
3. [🏫 Panduan untuk KLIEN / PENGGUNA AKHIR](#-bagian-2-panduan-untuk-klien--pengguna-akhir-sekolahbendahara)
   - [Persyaratan Perangkat](#1-persyaratan-perangkat-klien)
   - [Instalasi Pertama Kali](#2-instalasi-pertama-kali-hanya-1x)
   - [Menjalankan Aplikasi Sehari-hari](#3-menjalankan-aplikasi-sehari-hari)
   - [Cara Aktivasi Lisensi Aplikasi](#4-cara-aktivasi-lisensi-aplikasi)
   - [Pencadangan Data & Perbaikan Darurat](#5-pencadangan-data--pemulihan-darurat)
4. [🌐 Panduan Deployment Server (Produksi)](#-bagian-3-panduan-deployment-server-opsional)
   - [Opsi Docker (Lintas OS)](#opsi-1-docker--docker-compose-rekomendasi)
   - [Opsi Linux Server (Systemd + Gunicorn)](#opsi-2-linux-server-ubuntudebian)
   - [Opsi Windows Server](#opsi-3-windows-server)
5. [🤖 Konfigurasi Bot Telegram (Opsional)](#-bagian-4-konfigurasi-bot-telegram-opsional)
6. [📂 Struktur Direktori Proyek](#-bagian-5-struktur-direktori-proyek)

---

## 📥 CARA MENDOWNLOAD / DISTRIBUSI APLIKASI

Cara memperoleh atau mendownload aplikasi ini dibedakan sesuai peran pengguna:

### 1. Untuk PEMILIK / DEVELOPER (Source Code Penuh)
Jika Anda ingin mendownload seluruh kode sumber proyek dari repositori Git/GitHub:
```bash
# Clone repositori ke komputer lokal Anda
git clone https://github.com/mamonkey202012-dev/app-bendahara-ai.git

# Masuk ke direktori proyek
cd app-bendahara-ai
```

---

### 2. Untuk KLIEN / SEKOLAH (Paket Siap Pakai)

> [!IMPORTANT]
> **Klien TIDAK PERLU / TIDAK BOLEH mendownload dari GitHub**, karena repositori GitHub berisi modul rahasia pembuat lisensi (`license_manager/`) dan kode mentah.

**Alur Distribusi & Download untuk Klien:**
1. **Pemilik Menyiapkan File Siap Pakai**:
   - **🌟 Opsi Terbaik (100% Tanpa Instalasi Apapun)**: Klik ganda file `BUAT_PAKET_EXE_KLIEN.bat`. Otomatis membuat arsip **`BendaharaAI_SiapPakai_Portable.zip`**. Pada paket ini klien **sama sekali tidak perlu instal Python maupun Node.js**, tinggal klik langsung jalan!
   - **Opsi Standar (Script Python)**: Klik ganda file `EKSPOR_PAKET_KLIEN.bat`. Membuat arsip `BendaharaAI_SiapPakai.zip`.
2. **Pemilik Mengunggah ke Cloud Storage**:
   - Unggah file ZIP hasil ekspor ke **Google Drive / MediaFire / Dropbox / OneDrive**.
   - Dapatkan link unduhan publik (contoh: link Google Drive).
3. **Klien Mendownload & Membuka**:
   - Klien membuka link download yang diberikan oleh Pemilik/Developer.
   - Klien klik tombol **Download / Unduh** file ZIP.
   - Klien mengekstrak file ZIP tersebut ke folder di komputernya (contoh: `D:\BendaharaAI`).
   - Klien cukup klik ganda **`KLIK_UNTUK_MEMBUKA_APLIKASI.bat`** (atau `BendaharaAI.exe`). Aplikasi langsung terbuka di browser!

---

## 👑 BAGIAN 1: Panduan untuk PEMILIK / DEVELOPER

Bagian ini ditujukan untuk **Anda sebagai Pemilik/Pengembang** yang mengelola kode sumber, membuat lisensi, dan menyiapkan paket rilis untuk klien.

### 1. Persiapan Lingkungan Development
Pastikan komputer Anda telah terpasang:
- **Python 3.10+** (Centang *"Add Python to PATH"* saat instalasi)
- **Node.js 18+** (Disarankan LTS)
- **Git**

Clone atau buka folder proyek ini:
```bash
cd app-bendahara-ai
```

### 2. Menjalankan Aplikasi (Mode Developer)
Untuk memulai server backend dan antarmuka frontend:
```bash
# Terminal 1 - Backend API & Database
cd backend
pip install -r requirements.txt
python api.py

# Terminal 2 - Frontend UI (Hot-reload)
cd frontend
npm install
npm run dev
```
Akses di browser: `http://localhost:5173` (Frontend) & `http://localhost:5000` (Backend API).

> [!NOTE]
> **✨ Bebas Lisensi untuk Pemilik (Developer Bypass):**
> Pada komputer Anda sebagai Pemilik/Pengembang, sistem otomatis mendeteksi lingkungan kerja dan mengaktifkan **Mode Pengembang (Akses Penuh Tanpa Batas & Seumur Hidup)**. Anda **tidak perlu** memasukkan kunci lisensi apa pun.

---

### 3. Cara Membuat Kunci Lisensi untuk Klien Baru

Aplikasi dilengkapi modul keamanan terenkripsi **HMAC-SHA256** yang mengunci aplikasi ke ID Hardware mesin klien (Motherboard/BIOS/CPU).

> [!CAUTION]
> **PENTING:** Folder `license_manager/` bersifat **RAHASIA** milik Anda sendiri dan **JANGAN PERNAH** dibagikan/dikirim ke klien.

#### Langkah Pembuatan Lisensi:
1. Minta klien mengirimkan **Kode Mesin Klien** dari komputer mereka (contoh: `BND-882A-91FC-102C`).
2. Di folder proyek Anda, klik ganda file:
   ```cmd
   license_manager\BUAT_LISENSI.bat
   ```
3. Masukkan data:
   - **Kode Mesin Klien** (tempelkan kode yang dikirim klien)
   - **Nama Sekolah / Klien** (contoh: `SMP Negeri 1 Surabaya`)
   - **Masa Berlaku** (Pilih: `1 Tahun`, `2 Tahun`, atau `Permanen`)
4. Kunci Lisensi otomatis ter-generate dan **tersalin ke Clipboard** Anda (contoh: `LIC-eyJjIjoi...29A1`).
5. Kirim Kunci Lisensi tersebut ke Klien via WhatsApp/Email.

---

### 4. Cara Membuat Paket Distribusi Siap Kirim ke Klien

Anda tidak perlu menyalin folder manual atau khawatir file rahasia ikut terkirim. Cukup gunakan skrip ekspor otomatis:

1. Klik ganda file:
   ```cmd
   EKSPOR_PAKET_KLIEN.bat
   ```
2. Skrip otomatis bekerja:
   - Membangun (*build*) antarmuka frontend produksi yang optimal.
   - Membersihkan cache Python (`__pycache__`), log, dan database transaksi lama.
   - **Menghapus folder `license_manager/` dan `.git`** secara aman agar sistem lisensi terlindungi.
   - Mengompres seluruh paket menjadi file siap kirim: **`BendaharaAI_SiapPakai.zip`**.
3. **Kirimkan file `BendaharaAI_SiapPakai.zip`** tersebut ke Klien Anda (atau unggah ke Google Drive).

---

## 🏫 BAGIAN 2: Panduan untuk KLIEN / PENGGUNA AKHIR (Sekolah/Bendahara)

Bagian ini adalah panduan yang dapat Anda bagikan langsung kepada **Klien/Pengguna Sekolah**.

### 1. Persyaratan Perangkat Klien
- Komputer / Laptop dengan **Windows 10 / 11** (atau Linux).
- Telah terpasang:
  - **Python 3.10 ke atas** ([Unduh Python](https://www.python.org/downloads/)) — *Wajib centang opsi "Add Python to PATH" saat instalasi*.
- Browser modern (Google Chrome, Microsoft Edge, atau Mozilla Firefox).
- *(Catatan: Klien **TIDAK PERLU** menginstal Node.js / NPM karena dashboard visual sudah dikompilasi siap saji).*

---

### 2. Instalasi Pertama Kali (Hanya 1x)
1. Ekstrak file **`BendaharaAI_SiapPakai.zip`** ke folder komputer Anda (misal di `D:\BendaharaAI` atau `C:\BendaharaAI`).
2. Masuk ke folder hasil ekstrak, lalu **klik ganda (double click)** file:
   ```cmd
   INSTALASI_PERTAMA_KALI.bat
   ```
3. Tunggu hingga proses instalasi komponen selesai 100% dan muncul pesan konfirmasi sukses.

---

### 3. Menjalankan Aplikasi Sehari-hari
Setiap kali Anda ingin menggunakan aplikasi:
1. **Klik ganda** file:
   ```cmd
   JALANKAN_APLIKASI.bat
   ```
2. Aplikasi akan otomatis mengaktifkan server di latar belakang dan **membuka browser ke alamat `http://localhost:5000`**.
3. Jika selesai bekerja, Anda cukup menutup jendela launcher atau browser.

---

### 4. Cara Aktivasi Lisensi Aplikasi (Hanya 1x di Awal)
Aktivasi lisensi resmi ini **hanya perlu dilakukan 1 KALI SAJA** saat pertama kali aplikasi dipasang:

```mermaid
sequenceDiagram
    autonumber
    actor Klien as 🏫 Klien (Sekolah)
    actor Pemilik as 👑 Pemilik (Developer)
    Klien->>Klien: Buka Aplikasi (Pertama Kali) & Salin "Kode Mesin" (BND-XXXX)
    Klien->>Pemilik: Kirim Kode Mesin via WhatsApp / Email
    Pemilik->>Pemilik: Jalankan BUAT_LISENSI.bat & Masukkan Data
    Pemilik->>Klien: Kirim "Kunci Lisensi" (LIC-XXXX)
    Klien->>Klien: Tempel Kunci Lisensi di Aplikasi & Klik "Aktivasi"
    Klien-->>Klien: 🎉 Sukses! Tersimpan di license.key (Tidak perlu aktivasi lagi)
```

1. Buka menu **Pengaturan / Lisensi** di Dashboard.
2. Salin **Kode Mesin Komputer** Anda (contoh: `BND-882A-91FC-102C`).
3. Kirim kode tersebut ke Pengembang/Penyedia Aplikasi.
4. Anda akan menerima **Kunci Lisensi** (contoh: `LIC-xxxx.xxxx`).
5. Tempelkan Kunci Lisensi pada kolom aktivasi, lalu klik **Aktivasi Sekarang**.
6. Kunci tersimpan otomatis ke file sistem. **Setiap kali membuka aplikasi berikutnya, aplikasi langsung aktif otomatis tanpa meminta lisensi lagi.**

---

### 5. Pencadangan Data & Pemulihan Darurat

| Fitur | File Eksekusi | Keterangan |
| :--- | :--- | :--- |
| **💾 Backup Database** | `BACKUP_DATABASE.bat` | Mencadangkan seluruh transaksi BKU, referensi rekening, dan pengaturan ke folder `backup/backup_tanggal_jam`. Lakukan secara berkala! |
| **🛡️ Pulihkan Aplikasi** | `PULIHKAN_APLIKASI_DARI_CRASH.bat` | Memperbaiki file sistem secara instan jika ada error/gangguan tanpa menghilangkan data transaksi kas Anda. |

---

## 🌐 BAGIAN 3: Panduan Deployment Server (Opsional)

Jika ingin menjalankan aplikasi ini di server terpusat/VPS agar bisa diakses oleh banyak pengguna melalui jaringan LAN atau Internet:

### OPSI 1: Docker & Docker Compose (Rekomendasi)
Paling praktis karena semua dependensi (Python, Node.js, SQLite, Gunicorn) sudah terisolasi otomatis.

```bash
# 1. Salin konfigurasi environment
cp backend/.env.example backend/.env

# 2. Build dan jalankan container
docker compose up -d --build
```
Aplikasi berjalan stabil pada port `5000`.

---

### OPSI 2: Linux Server (Ubuntu/Debian)
1. **Jalankan Skrip:**
   ```bash
   chmod +x start_linux.sh
   ./start_linux.sh
   ```
2. **Jadikan Layanan Otomatis (Systemd Service):**
   Buat file `/etc/systemd/system/bendahara.service`:
   ```ini
   [Unit]
   Description=Bendahara AI Production Service
   After=network.target

   [Service]
   User=root
   WorkingDirectory=/var/www/app-bendahara-ai/backend
   ExecStart=/usr/local/bin/gunicorn --workers 3 --bind 0.0.0.0:5000 api:app
   Restart=always
   RestartSec=5
   EnvironmentFile=/var/www/app-bendahara-ai/backend/.env

   [Install]
   WantedBy=multi-user.target
   ```
   Aktifkan service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now bendahara.service
   ```

---

### OPSI 3: Windows Server
Cukup jalankan file `start_windows.bat` atau konfigurasikan `JALANKAN_APLIKASI.bat` di Task Scheduler Windows saat sistem startup.

---

## 🤖 BAGIAN 4: Konfigurasi Bot Telegram (Opsional)

Aplikasi memiliki asisten AI yang dapat menerima input transaksi dan kueri BKU langsung melalui Telegram.

1. Buka Telegram dan buat bot baru melalui `@BotFather`.
2. Dapatkan **Bot Token**.
3. Buka file `backend/.env` dan isi token Anda:
   ```env
   TELEGRAM_BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRstuVWXyz
   ADMIN_CHAT_ID=123456789
   ```
4. Saat `JALANKAN_APLIKASI.bat` atau Docker dijalankan, bot Telegram akan otomatis aktif melayani instruksi keuangan Anda.

---

## 📂 BAGIAN 5: Struktur Direktori Proyek

```text
app-bendahara-ai/
├── backend/                       # REST API Flask, SQLite & Bot Telegram
│   ├── api.py                    # Entrypoint REST API Backend
│   ├── app.py                    # Layanan Bot Telegram
│   ├── database.py               # Schema Database SQLite & Transaksi BKU
│   ├── license_service.py        # Verifikator Kriptografi Lisensi Klien
│   ├── laporan/                  # Modul Export Excel/PDF, Rekening & KIB
│   └── requirements.txt          # Dependensi Pustaka Python
├── frontend/                      # Web Dashboard React + Vite + Tailwind/CSS
│   ├── src/                      # Komponen, Halaman Kas, Pajak & Laporan
│   └── package.json              # Dependensi Frontend
├── license_manager/               # [KHUSUS DEVELOPER] Generator Lisensi HMAC
│   ├── BUAT_LISENSI.bat          # Launcher GUI Generator Kunci Klien
│   └── generate_cli.py           # Engine Pembuat Kunci Lisensi
├── BACKUP_DATABASE.bat           # Skrip Pencadangan Data 1-Klik
├── EKSPOR_PAKET_KLIEN.bat        # Skrip Pembuat Paket ZIP Distribusi Klien
├── INSTALASI_PERTAMA_KALI.bat    # Skrip Setup Dependensi Awal Klien
├── JALANKAN_APLIKASI.bat         # Launcher Utama Aplikasi
├── PULIHKAN_APLIKASI_DARI_CRASH.bat # Skrip Perbaikan Cepat Sistem
├── Dockerfile                    # Image Builder Multi-stage
├── docker-compose.yml             # Orchestrator Container
├── start_windows.bat             # Launcher Alternatif Windows
├── start_linux.sh                # Launcher Alternatif Linux
└── README.md                     # Dokumentasi Lengkap Proyek
```

---

## 📄 Lisensi & Hak Cipta
Hak Cipta © 2026 **Bendahara AI Pro**. Seluruh hak cipta dilindungi undang-undang.
