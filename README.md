# 💼 Bendahara AI Pro — Sistem Kas & BKU Digital Terpadu

Aplikasi modern pengelolaan Kas Buku Kas Umum (BKU), Laporan Pertanggungjawaban (SPJ Kontrol), Pajak Daerah/Nasional, dan Form Usul KIB (Kartu Inventaris Barang) berbasis AI dengan dukungan Web Dashboard interaktif dan Bot Telegram.

---

## 🚀 Panduan Instalasi & Deployment Siap Pakai

Aplikasi ini telah dirancang portabel dan dapat dijalankan di berbagai server (Linux Ubuntu/Debian/CentOS, Windows Server, maupun PC lokal).

---

### 📦 OPSI 1: Menggunakan Docker (Paling Direkomendasikan — Lintas OS)

Metode ini paling mudah dan bersih karena semua dependensi (Python, Node.js, SQLite, Gunicorn) sudah terisolasi di dalam container Docker.

#### 1. Persiapan Server
Pastikan Docker dan Docker Compose telah terpasang di server Anda.

#### 2. Konfigurasi Lingkungan (.env)
Salin konfigurasi default dari `backend/.env.example` ke `backend/.env`:
```bash
cp backend/.env.example backend/.env
```
Sesuaikan token bot telegram atau konfigurasi lainnya jika diperlukan.

#### 3. Jalankan Aplikasi
```bash
docker compose up -d --build
```
Aplikasi akan langsung aktif di latar belakang (background) pada port `5000`.

#### 4. Cara Update Aplikasi (Docker)
```bash
docker compose pull
docker compose up -d --build
```

---

### 🪟 OPSI 2: Deployment di Windows Server / PC Windows

#### 1. Persyaratan
- Python 3.10+ ([Unduh Python](https://www.python.org/downloads/))
- Node.js 18+ ([Unduh Node.js](https://nodejs.org/))
- Git

#### 2. Menjalankan Aplikasi
Cukup klik ganda (double-click) file:
```cmd
start_windows.bat
```
Skrip ini akan:
1. Memeriksa dan menginstal seluruh dependensi Python backend.
2. Membuka server Backend API (Port `5000`) dan Bot Telegram.
3. Menginstal dependensi frontend dan menjalankan Dashboard Web (Port `5173`).

---

### 🐧 OPSI 3: Deployment di Linux Server (Ubuntu / Debian)

#### 1. Berikan Izin Eksekusi & Jalankan
```bash
chmod +x start_linux.sh
./start_linux.sh
```

#### 2. Menjadikan Layanan Otomatis (Systemd Service)
Agar aplikasi selalu berjalan otomatis saat server menyala / restart:

Buat file unit service:
```bash
sudo nano /etc/systemd/system/bendahara.service
```

Isi dengan konfigurasi berikut (sesuaikan path folder aplikasi):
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

Aktifkan dan jalankan service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now bendahara.service
sudo systemctl status bendahara.service
```

---

## 🔔 Fitur Pusat Pembaruan & Notifikasi Update

Aplikasi telah dilengkapi tombol **Informasi Versi & Update** di pojok kanan atas Navbar (ikon bintang `v2.1.0`).

Ketika tombol tersebut diklik:
1. Sistem akan menampilkan status versi aplikasi saat ini.
2. Menampilkan changelog / ringkasan fitur terbaru.
3. Menyediakan tombol satu-klik untuk menyalin perintah update ke server.

### Perintah Cepat Update Aplikasi di Server:
```bash
git pull && pip install -r backend/requirements.txt && cd frontend && npm install && npm run build
```

---

## 🛠️ Struktur Direktori Proyek

```text
├── backend/                  # REST API Flask, SQLAlchemy, & Bot Telegram
│   ├── api.py               # Titik Masuk REST API Modular
│   ├── app.py               # Bot Telegram Service
│   ├── database.py          # Database Utama (Transaksi BKU)
│   ├── laporan/             # Modul Laporan, Referensi Rekening, & Usul KIB
│   ├── upload/              # Parser PDF BKU & Handler Unggah
│   └── requirements.txt     # Daftar Dependensi Python
├── frontend/                 # Dashboard Web React + Vite
│   ├── src/                 # Komponen UI, Halaman Kas & Laporan
│   └── package.json         # Dependensi JavaScript / NPM
├── Dockerfile                # Multi-stage Container Builder
├── docker-compose.yml        # Konfigurasi Orchestrator Docker
├── start_windows.bat         # Launcher Otomatis Windows
├── start_linux.sh           # Launcher Otomatis Linux
└── README.md                # Dokumentasi Lengkap Proyek
```

---

## 📄 Lisensi
Hak Cipta © 2026 Bendahara AI. Seluruh hak cipta dilindungi undang-undang.
