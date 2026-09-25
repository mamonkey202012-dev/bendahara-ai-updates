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

cd /d "%~dp0"

echo [1/3] Menginstal pustaka Python Backend...
pip install -r backend\requirements.txt

echo.
echo [2/3] Menyiapkan file konfigurasi...
if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env" >nul
    echo File konfigurasi backend\.env berhasil dibuat otomatis.
)

echo.
echo [3/3] Menginstal pustaka Frontend Dashboard...
cd frontend
call npm install
cd ..

echo.
echo =========================================================
echo  [SELESAI] Instalasi berhasil 100%!
echo  Sekarang Anda cukup klik file: JALANKAN_APLIKASI.bat
echo =========================================================
echo.
pause
