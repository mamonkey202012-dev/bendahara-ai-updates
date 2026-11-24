@echo off
title Ekspor Paket Klien Bendahara AI
color 0b
echo =========================================================
echo       EKSPOR PAKET SIAP PAKAI UNTUK KLIEN (DISTRIBUSI)
echo =========================================================
echo.
echo Skrip ini akan membuat paket bersih yang siap dikirim ke Klien.
echo Folder rahasia 'license_manager/' TIDAK AKAN disertakan.
echo.

cd /d "%~dp0.."
set OUTPUT_DIR=DIST_PAKET_KLIEN

REM 1. Bersihkan folder dist sebelumnya
if exist "%OUTPUT_DIR%" (
    echo Membersihkan folder paket lama...
    rmdir /s /q "%OUTPUT_DIR%"
)
mkdir "%OUTPUT_DIR%"

REM 2. Salin File Utama
echo [1/5] Menyalin file root & launcher...
copy "app.py" "%OUTPUT_DIR%\" >nul
copy "Dockerfile" "%OUTPUT_DIR%\" >nul
copy ".dockerignore" "%OUTPUT_DIR%\" >nul
copy "docker-compose.yml" "%OUTPUT_DIR%\" >nul
copy "docker-entrypoint.sh" "%OUTPUT_DIR%\" >nul
copy "README.md" "%OUTPUT_DIR%\" >nul
copy "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" "%OUTPUT_DIR%\" >nul
copy "start_windows.bat" "%OUTPUT_DIR%\" >nul
copy "start_linux.sh" "%OUTPUT_DIR%\" >nul
copy "INSTALASI_PERTAMA_KALI.bat" "%OUTPUT_DIR%\" >nul
copy "JALANKAN_APLIKASI.bat" "%OUTPUT_DIR%\" >nul
copy "PULIHKAN_APLIKASI_DARI_CRASH.bat" "%OUTPUT_DIR%\" >nul
copy "BACKUP_DATABASE.bat" "%OUTPUT_DIR%\" >nul

REM 3. Salin Backend (Kecuali file cache & file lisensi lama)
echo [2/5] Menyalin modul backend...
mkdir "%OUTPUT_DIR%\backend"
robocopy "backend" "%OUTPUT_DIR%\backend" /e /xd __pycache__ .pytest_cache /xf license.key *.pyc >nul

REM 4. Build & Salin Frontend
echo [3/5] Membangun Frontend Dashboard...
cd frontend
call npm run build >nul
cd ..
mkdir "%OUTPUT_DIR%\frontend"
robocopy "frontend" "%OUTPUT_DIR%\frontend" /e /xd node_modules .git /xf *.log >nul

echo [4/5] Memastikan folder 'license_manager' tidak ikut tersalin...
if exist "%OUTPUT_DIR%\license_manager" (
    rmdir /s /q "%OUTPUT_DIR%\license_manager"
)

echo [5/5] Membuat arsip ZIP untuk Klien (BendaharaAI_SiapPakai.zip)...
powershell -Command "Compress-Archive -Path '%OUTPUT_DIR%\*' -DestinationPath 'BendaharaAI_SiapPakai.zip' -Force"

echo.
echo =========================================================
echo  [SUKSES] Paket Klien berhasil dibuat!
echo.
echo  1. Folder Distribusi: %OUTPUT_DIR%\
echo  2. File Siap Kirim  : BendaharaAI_SiapPakai.zip
echo.
echo  File ZIP di atas siap Anda kirimkan ke Klien/Sekolah!
echo =========================================================
echo.
pause
