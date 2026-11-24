@echo off
title Pemulihan Darurat Bendahara AI
color 0e
echo =========================================================
echo       PEMULIHAN DARURAT BENDAHARA AI (INSTANT REPAIR)
echo =========================================================
echo.
echo Skrip ini akan mengembalikan seluruh kode program ke kondisi
echo stabil (100%% normal) jika ada file kode yang rusak/salah edit.
echo.
echo PERHATIAN:
echo - Data transaksi dan database kas Anda TIDAK AKAN HILANG.
echo - Hanya file kode program yang akan diperbaiki otomatis.
echo.
set /p confirm="Apakah Anda yakin ingin memulihkan sistem? (Y/N): "
if /i not "%confirm%"=="Y" goto end

cd /d "%~dp0.."
echo.
echo [1/3] Menghentikan proses yang sedang berjalan...
taskkill /f /im BendaharaAI.exe >nul 2>&1
taskkill /f /im python.exe >nul 2>&1
taskkill /f /im node.exe >nul 2>&1

echo [2/3] Memulihkan seluruh file kode dari salinan resmi (Git)...
git reset --hard HEAD
git clean -fd -e backend/bendahara.db -e backend/laporan/laporan_referensi.db -e backend/.env -e backend/downloads

echo [3/3] Membangun ulang antarmuka dashboard...
cd frontend
call npm run build
cd ..

echo.
echo =========================================================
echo  [SUKSES] Aplikasi berhasil dipulihkan ke kondisi normal!
echo  Silakan klik kembali: JALANKAN_APLIKASI.bat
echo =========================================================
echo.
:end
pause
