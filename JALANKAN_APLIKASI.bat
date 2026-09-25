@echo off
title Bendahara AI Launcher
color 0b
echo =========================================================
echo       MEMULAI SISTEM BENDAHARA AI (SISTEM KAS & BKU)
echo =========================================================
echo.
echo Sedang menyiapkan server dan membuka aplikasi di browser...
echo Mohon tunggu sebentar, jendela ini jangan ditutup.
echo.

cd /d "%~dp0"

REM 1. Jalankan Backend API di latar belakang
start "Bendahara AI - Backend Server" /min cmd /c "cd backend && python api.py"

REM 2. Jalankan Telegram Bot di latar belakang (opsional)
if exist "backend\.env" (
    start "Bendahara AI - Telegram Bot" /min cmd /c "cd backend && python app.py"
)

REM 3. Jalankan Frontend Web Dashboard
start "Bendahara AI - Web Interface" /min cmd /c "cd frontend && npm run dev"

REM 4. Buka otomatis browser Chrome / Edge / Firefox ke aplikasi
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo =========================================================
echo  [SUKSES] Aplikasi berhasil dibuka di browser Anda!
echo  Alamat Web: http://localhost:5173
echo =========================================================
echo.
echo Tips: Anda dapat meminimalkan jendela ini. 
echo Jika selesai menggunakan aplikasi, tutup saja jendela ini.
echo.
pause
