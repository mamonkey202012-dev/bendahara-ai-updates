# 💼 Bendahara AI Pro — Developer & Owner Guide

Sistem Manajemen Keuangan Terpadu untuk Buku Kas Umum (BKU), Laporan Pertanggungjawaban (SPJ Kontrol), Pajak Daerah/Nasional, dan Usulan Kartu Inventaris Barang (KIB) berbasis AI.

Dokumentasi ini disusun khusus untuk **Developer / Pemilik Repositori** yang mengelola kode sumber, melakukan pengembangan (*development*), mengontrol lisensi klien, dan menerbitkan paket rilis.

---

## 📑 Daftar Isi
1. [Prasyarat Sistem](#-1-prasyarat-sistem)
2. [Instalasi & Setup Awal](#-2-instalasi--setup-awal)
3. [Menjalankan Aplikasi (Mode Development)](#-3-menjalankan-aplikasi-mode-development)
4. [Manajemen Lisensi Klien (HMAC Security)](#-4-manajemen-lisensi-klien-hmac-security)
5. [Menerbitkan Paket Rilis Klien (Distribusi)](#-5-menerbitkan-paket-rilis-klien-distribusi)
6. [Deployment Server / Produksi (Opsional)](#-6-deployment-server--produksi-opsional)
7. [Manajemen Database & Pencadangan](#-7-manajemen-database--pencadangan)
8. [Struktur Direktori Proyek](#-8-struktur-direktori-proyek)

---

## 💻 1. Prasyarat Sistem

Sebelum memulai instalasi, pastikan lingkungan kerja telah terpasang:

| Perangkat Lunak | Versi Minimal | Fungsi |
| :--- | :--- | :--- |
| **Git** | Versi terbaru | Manajemen versi & clone repositori |
| **Python** | 3.10 ke atas | Runtime backend REST API, database, & bot |
| **Node.js & NPM** | Node.js 18+ (LTS) | Tooling build & hot-reload frontend (Vite + React) |

> [!IMPORTANT]
> Saat menginstal Python di Windows, pastikan opsi **"Add Python to PATH"** dicentang.

---

## 🚀 2. Instalasi & Setup Awal

Ikuti langkah-langkah berikut secara berurutan untuk menyiapkan seluruh lingkungan kerja:

### Langkah 1: Clone Repositori
```bash
git clone https://github.com/mamonkey202012-dev/app-bendahara-ai.git
cd app-bendahara-ai
```

### Langkah 2: Setup Lingkungan Backend (Python)
Sangat disarankan menggunakan virtual environment (*venv*) agar dependensi terisolasi:

```bash
# 1. Masuk ke direktori backend
cd backend

# 2. Buat dan aktifkan virtual environment (Opsional tapi disarankan)
# Windows:
python -m venv venv
venv\Scripts\activate
# Linux/macOS:
# python3 -m venv venv && source venv/bin/activate

# 3. Instal semua dependensi pustaka
pip install -r requirements.txt

# 4. Salin file konfigurasi environment
copy .env.example .env   # (Windows)
# cp .env.example .env   # (Linux/macOS)
```

> [!NOTE]
> Buka file `backend/.env` untuk menyesuaikan port, token Telegram (jika menggunakan bot), atau path kustom database.

### Langkah 3: Setup Lingkungan Frontend (Node.js)
```bash
# Dari root proyek, masuk ke direktori frontend
cd ../frontend

# Instal seluruh dependensi JavaScript
npm install

# Buat build statis awal (untuk integrasi server backend)
npm run build
```

Setelah langkah ini selesai, seluruh basis data SQLite (`bendahara.db`) dan dependensi telah siap digunakan.

---

## 🛠️ 3. Menjalankan Aplikasi (Mode Development)

Tersedia beberapa cara untuk menjalankan aplikasi sesuai kebutuhan pengujian:

### Opsi A: Mode Fullstack Dev (Disarankan saat Coding)
Gunalan dua terminal terpisah agar frontend mendukung *Hot Module Replacement (HMR)*:

- **Terminal 1 (Backend API - Port 5000):**
  ```bash
  cd backend
  python api.py
  ```
- **Terminal 2 (Frontend React Vite - Port 5173):**
  ```bash
  cd frontend
  npm run dev
  ```
*Buka browser di `http://localhost:5173` untuk melihat perubahan UI secara instan.*

### Opsi B: Mode Standalone Terintegrasi (Single Port)
Frontend statis yang telah dibuild akan disajikan langsung oleh server backend Python (Waitress/Flask):
```bash
# Dari root proyek (atau klik ganda JALANKAN_APLIKASI.bat di Windows)
python launcher.py
```
*Aplikasi otomatis terbuka di browser pada `http://localhost:5000`.*

### Opsi C: Menjalankan Bot Telegram (Opsional)
Jika ingin mengaktifkan layanan bot Telegram:
```bash
cd backend
python app.py
```

> [!TIP]
> **Developer License Bypass:** Pada mesin Anda sebagai pemilik repositori (adanya folder `license_manager/` dan konfigurasi dev), sistem keamanan otomatis mengaktifkan status **Developer Mode (Akses Penuh & Permanen)** tanpa perlu memasukkan serial lisensi.

---

## 🔐 4. Manajemen Lisensi Klien (HMAC Security)

Aplikasi diproteksi dengan sistem kriptografi **HMAC-SHA256** yang mengunci lisensi ke Machine ID (Hardware UUID / Motherboard) perangkat klien.

> [!CAUTION]
> Folder `license_manager/` bersifat **RAHASIA** milik Anda sendiri dan **JANGAN PERNAH** dikirimkan kepada klien/publik.

### Alur Penerbitan Lisensi Klien:
1. Klien membuka aplikasi pada komputernya, membuka menu **Pengaturan / Lisensi**, lalu menyalin **Kode Mesin** (contoh: `BND-A82F-9C10-33EE`).
2. Di komputer Anda, buka generator lisensi:
   - **Mode GUI/Batch:** Klik ganda `license_manager\BUAT_LISENSI.bat`
   - **Mode CLI:**
     ```bash
     python license_manager/generate_cli.py
     ```
3. Masukkan data:
   - **Machine ID**: Tempelkan kode mesin dari klien
   - **Client Name**: Nama instansi/sekolah (contoh: `SMP Negeri 1 Surabaya`)
   - **Validity**: Durasi (`1 Tahun`, `2 Tahun`, atau `Permanen`)
4. Salin **Kunci Lisensi** yang dihasilkan (`LIC-eyJjIjoi...`), lalu kirimkan ke klien untuk diaktivasi pada dashboard mereka.

---

## 📦 5. Menerbitkan Paket Rilis Klien (Distribusi)

Saat mendistribusikan aplikasi ke sekolah atau klien akhir, Anda tidak perlu membagikan seluruh source code mentah. Gunakan skrip otomatis berikut dari root proyek:

### 🌟 Pilihan 1: Paket Portable EXE (100% Bebas Instalasi)
- **Skrip:** `BUAT_PAKET_EXE_KLIEN.bat`
- **Hasil:** File `BendaharaAI_SiapPakai_Portable.zip`
- **Keunggulan:** Klien **TIDAK PERLU** menginstal Python maupun Node.js. Cukup ekstrak ZIP dan klik `BendaharaAI.exe`, aplikasi langsung berjalan.

### Pilihan 2: Paket Standar Script
- **Skrip:** `EKSPOR_PAKET_KLIEN.bat`
- **Hasil:** File `BendaharaAI_SiapPakai.zip`
- **Karakteristik:** Membutuhkan Python 3.10+ pada komputer klien (disediakan `INSTALASI_PERTAMA_KALI.bat`).

> [!NOTE]
> Kedua skrip ekspor di atas secara otomatis melakukan:
> - Kompilasi build frontend produksi (`npm run build`).
> - Pembersihan cache (`__pycache__`, file log, dan database transaksi lama).
> - **Penghapusan folder `license_manager/` dan riwayat `.git`** demi menjaga keamanan lisensi.

---

## 🌐 6. Deployment Server / Produksi (Opsional)

Jika aplikasi akan di-deploy pada VPS atau server lokal (LAN) sekolah:

### Opsi 1: Docker & Docker Compose (Rekomendasi)
```bash
# 1. Pastikan file backend/.env telah dikonfigurasi
copy backend\.env.example backend\.env

# 2. Build dan jalankan container di background
docker compose up -d --build
```
*Aplikasi berjalan pada port `5000`.*

### Opsi 2: Linux Server (Ubuntu/Debian via Systemd)
1. Berikan izin eksekusi skrip:
   ```bash
   chmod +x start_linux.sh
   ./start_linux.sh
   ```
2. Buat service Systemd pada `/etc/systemd/system/bendahara.service`:
   ```ini
   [Unit]
   Description=Bendahara AI Production Service
   After=network.target

   [Service]
   User=www-data
   WorkingDirectory=/var/www/app-bendahara-ai/backend
   ExecStart=/usr/local/bin/gunicorn --workers 3 --bind 0.0.0.0:5000 api:app
   Restart=always
   RestartSec=5
   EnvironmentFile=/var/www/app-bendahara-ai/backend/.env

   [Install]
   WantedBy=multi-user.target
   ```
3. Aktifkan service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now bendahara.service
   ```

---

## 💾 7. Manajemen Database & Pencadangan

Data keuangan disimpan menggunakan **SQLite** pada direktori backend:
- `backend/bendahara.db`: Menyimpan entri BKU, saldo, pajak, dan usulan KIB.
- `backend/laporan_referensi.db`: Menyimpan referensi kode rekening belanja dan konfigurasi SPJ.

### Pencadangan Instan:
- Jalankan skrip `BACKUP_DATABASE.bat` untuk mencadangkan database secara otomatis ke dalam folder `backup/backup_YYYYMMDD_HHMMSS/`.
- Jika terjadi kerusakan file akibat pemadaman listrik/crash mendadak, jalankan `PULIHKAN_APLIKASI_DARI_CRASH.bat`.

---

## 📂 8. Struktur Direktori Proyek

```text
app-bendahara-ai/
├── backend/                       # REST API Flask, ORM SQLite & Bot Telegram
│   ├── api.py                    # Entrypoint REST API Backend & Endpoint Web
│   ├── app.py                    # Service Bot Telegram
│   ├── database.py               # Definisi Model SQLAlchemy & Migrasi Skema
│   ├── license_service.py        # Validasi Kriptografi Lisensi & Machine ID
│   ├── laporan/                  # Generator Laporan Excel, PDF & Form KIB
│   ├── services/                 # Business Logic (DB Service, Pajak, BKU)
│   ├── upload/                   # Parser Dokumen (PDF, Excel SPJ)
│   ├── requirements.txt          # Daftar Dependensi Pustaka Python
│   └── .env.example              # Template Variabel Lingkungan
├── frontend/                      # Web Dashboard Modern (React + Vite)
│   ├── src/                      # Komponen UI, Manajemen Kas & Dashboard
│   ├── package.json              # Dependensi NPM & Build Scripts
│   └── dist/                     # Direktori Hasil Kompilasi Produksi
├── license_manager/               # [KHUSUS OWNER] Generator Kunci Lisensi HMAC
│   ├── BUAT_LISENSI.bat          # Launcher GUI Pembuat Lisensi
│   └── generate_cli.py           # Core Script Generator Lisensi
├── BUAT_PAKET_EXE_KLIEN.bat       # Builder Paket Portable Standalone (.exe)
├── EKSPOR_PAKET_KLIEN.bat         # Builder Paket Distribusi Standar (.zip)
├── BACKUP_DATABASE.bat           # Skrip Backup Otomatis Database
├── JALANKAN_APLIKASI.bat         # Launcher Utama Aplikasi (Produksi Lokal)
├── PULIHKAN_APLIKASI_DARI_CRASH.bat # Skrip Pemulihan Cepat dari Crash
├── Dockerfile                    # Multi-stage Container Builder
├── .dockerignore                 # Aturan Pengecualian Build Kontainer
├── docker-compose.yml             # Orchestration Deployment Docker
├── docker-entrypoint.sh          # Skrip Inisialisasi Kontainer & Autostart Bot
├── launcher.py                   # Server Gateway & Auto-open Browser
└── README.md                     # Dokumentasi Resmi Developer
```

---

## 📄 Lisensi & Hak Cipta
Hak Cipta © 2026 **Bendahara AI Pro**. Seluruh hak cipta dilindungi undang-undang.

---

# Bendahara AI Pro - Channel Update Resmi

Repositori publik ini khusus menyimpan paket pembaruan antarmuka (UI Patch) terkompilasi dan manifest `update.json` berverifikasi SHA-256 untuk aplikasi klien Bendahara AI Pro.

Tidak ada kode sumber backend/frontend maupun data pribadi di repositori ini.
