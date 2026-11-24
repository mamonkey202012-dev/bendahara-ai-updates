@echo off
title Instalasi Awal Bendahara AI
color 0a
echo =========================================================
echo       INSTALASI OTOMATIS BENDAHARA AI (WINDOWS)
echo =========================================================
echo.
echo Sedang memeriksa dan menginstal seluruh komponen aplikasi...
echo Proses ini hanya perlu dilakukan 1x di awal.
echo.

cd /d "%~dp0.."

echo [1/3] Menginstal pustaka Python Backend...
pip install -r backend\requirements.txt

echo.
echo [2/2] Menyiapkan file konfigurasi...
if not exist "backend\.env" (
    if exist "backend\.env.example" (
        copy "backend\.env.example" "backend\.env" >nul
        echo File konfigurasi backend\.env berhasil dibuat otomatis.
    )
)

REM Build frontend jika dalam lingkungan developer dan dist belum ada
if not exist "frontend\dist\index.html" (
    if exist "frontend\package.json" (
        echo.
        echo [Tambahan] Membangun antarmuka dashboard visual...
        cd frontend
        call npm install
        call npm run build
        cd ..
    )
)

echo.
echo =========================================================
echo  [SELESAI] Instalasi berhasil 100%!
echo  Sekarang Anda cukup klik file: JALANKAN_APLIKASI.bat
echo =========================================================
echo.
pause
