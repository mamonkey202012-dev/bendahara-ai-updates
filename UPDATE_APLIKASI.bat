@echo off
title Updater Otomatis - Bendahara AI
color 0b
echo =========================================================
echo       PEMBARUAN SISTEM OTOMATIS BENDAHARA AI
echo =========================================================
echo.
echo Sedang memeriksa dan menerapkan pembaruan sistem terbaru...
echo Mohon jangan tutup jendela ini selama proses berlangsung.
echo.

cd /d "%~dp0"

REM 1. Backup Database terlebih dahulu demi keamanan data
echo [*] Melakukan backup database lokal otomatis...
if exist "BACKUP_DATABASE.bat" (
    call BACKUP_DATABASE.bat
) else if exist "tools\BACKUP_DATABASE.bat" (
    call tools\BACKUP_DATABASE.bat
)

echo.
echo [*] Mengunduh pembaruan terbaru dari repositori Git...
git pull
if %errorlevel% neq 0 (
    echo [PERINGATAN] Git pull tidak dapat dieksekusi atau tidak terkonfigurasi. Melanjutkan update dependensi...
)

echo.
echo [*] Memperbarui dependensi Python Backend...
if exist "backend\requirements.txt" (
    pip install --upgrade -r backend\requirements.txt
)

echo.
echo [*] Memperbarui dan mengompilasi Frontend Web...
if exist "frontend\package.json" (
    cd frontend
    call npm install
    call npm run build
    cd ..
)

echo.
echo =========================================================
echo  [SUKSES] Seluruh pembaruan Bendahara AI selesai diterapkan!
echo  Silakan jalankan ulang aplikasi melalui tools\JALANKAN_APLIKASI.bat
echo =========================================================
echo.
pause
