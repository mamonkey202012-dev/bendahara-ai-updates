@echo off
setlocal EnableExtensions
title Bendahara AI Launcher (Mode Developer / Pemilik)
color 0b
echo =========================================================
echo     MEMULAI SISTEM BENDAHARA AI (MODE PEMILIK / DEV)
echo =========================================================
echo.
echo Sedang menyiapkan server Mode Developer dan membuka browser...
echo.

REM Pindah ke direktori root proyek (induk folder tools\)
cd /d "%~dp0.."

if not exist "backend\api.py" (
    echo [ERROR] File backend\api.py tidak ditemukan di direktori: %CD%
    pause
    exit /b 1
)

REM Hentikan BendaharaAI.exe (mode klien) jika masih berjalan di background pada port 5000
taskkill /f /im BendaharaAI.exe >nul 2>&1

REM Pastikan Mode Developer / Pemilik aktif penuh
set "BENDAHARA_DEV_MODE=true"

REM 1. Jalankan Backend Server (Menyajikan REST API & Web Dashboard Terpadu)
start "Bendahara AI - Server (DEV)" /min cmd /k "cd /d backend && set BENDAHARA_DEV_MODE=true && python api.py"

REM 2. Tunggu sesaat agar server siap lalu buka browser otomatis ke port 5000 (anti-cache)
timeout /t 2 /nobreak >nul
start "" "http://localhost:5000/?dev=1&v=%RANDOM%"

echo =========================================================
echo  [SUKSES] Aplikasi Mode Developer dibuka di browser Anda!
echo  Alamat Web : http://localhost:5000
echo  Mode Aktif : PEMILIK / DEVELOPER (Panel Pemilik Aktif)
echo =========================================================
echo.
echo Tips:
echo - Jendela server berjalan di taskbar ("Bendahara AI - Server (DEV)").
echo - Jika tombol "👑 Panel Pemilik" belum muncul, tekan Ctrl+Shift+R di browser.
echo.
pause
