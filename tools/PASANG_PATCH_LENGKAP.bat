@echo off
setlocal EnableExtensions
title Updater Patch Lengkap - Bendahara AI Pro v2.3.2
color 0b
echo ========================================================================
echo          PATCH UPDATE LENGKAP BENDAHARA AI PRO v2.3.2
echo   (Memperbarui EXE + Halaman UI - Database & Lisensi 100%% AMAN!)
echo ========================================================================
echo.

cd /d "%~dp0"

if not exist "BendaharaAI\BendaharaAI.exe" (
    echo [ERROR] Folder BendaharaAI\BendaharaAI.exe tidak ditemukan di dalam patch ini!
    echo Pastikan Anda sudah MENGEKSTRAK file BendaharaAI_Patch_Lengkap_v2.3.2.zip terlebih dahulu.
    echo.
    pause
    exit /b 1
)

echo Petunjuk:
echo 1. Masukkan lokasi folder aplikasi BendaharaAI KLIEN yang lama.
echo    Contoh: C:\BendaharaAI   atau   D:\BendaharaAI\BendaharaAI
echo 2. Atau kosongkan lalu tekan ENTER jika file patch ini sudah diekstrak
echo    sejajar dengan folder BendaharaAI klien.
echo.
set "TARGET_DIR="
set /p "TARGET_DIR=Folder BendaharaAI klien (Enter = otomatis di samping patch): "

if not defined TARGET_DIR (
    if exist "..\BendaharaAI\BendaharaAI.exe" (
        set "TARGET_DIR=%~dp0..\BendaharaAI"
    ) else (
        echo [ERROR] Lokasi folder BendaharaAI klien tidak ditemukan.
        echo Silakan jalankan ulang skrip ini dan ketik path lengkap folder BendaharaAI klien.
        echo.
        pause
        exit /b 1
    )
)

REM Hapus tanda kutip jika pengguna drag-and-drop folder
set "TARGET_DIR=%TARGET_DIR:"=%"

if not exist "%TARGET_DIR%\BendaharaAI.exe" (
    if exist "%TARGET_DIR%\BendaharaAI\BendaharaAI.exe" (
        set "TARGET_DIR=%TARGET_DIR%\BendaharaAI"
    ) else (
        echo [ERROR] BendaharaAI.exe tidak ditemukan di: "%TARGET_DIR%"
        echo Pastikan path mengarah ke folder instalasi BendaharaAI klien yang lama.
        echo.
        pause
        exit /b 1
    )
)

echo.
echo [*] Target pembaruan : "%TARGET_DIR%"
echo.

REM 1. Hentikan proses BendaharaAI.exe lama agar file tidak terkunci
echo [1/4] Menutup BendaharaAI.exe lama jika masih berjalan...
taskkill /f /im BendaharaAI.exe >nul 2>&1
timeout /t 2 /nobreak >nul

REM 2. Backup database, lisensi, dan .env klien terlebih dahulu
set "BACKUP_DIR=%TARGET_DIR%\backup_sebelum_patch_v232"
echo [2/4] Mencadangkan database & lisensi klien ke "%BACKUP_DIR%"...
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"
for %%F in (bendahara.db bendahara.db-wal bendahara.db-shm laporan_referensi.db laporan_referensi.db-wal laporan_referensi.db-shm license.key .env) do (
    if exist "%TARGET_DIR%\%%F" (
        copy /y "%TARGET_DIR%\%%F" "%BACKUP_DIR%\%%F" >nul
        echo     - Diamankan: %%F
    )
)

REM 3. Salin file EXE & _internal terbaru TANPA menyentuh DB, license.key, atau .env klien
echo.
echo [3/4] Memperbarui file aplikasi (EXE, OCR, & UI Enterprise ERP terbaru)...
robocopy "BendaharaAI" "%TARGET_DIR%" /e /xf bendahara.db bendahara.db-wal bendahara.db-shm laporan_referensi.db laporan_referensi.db-wal laporan_referensi.db-shm license.key .env bendahara_startup.log >nul
if errorlevel 8 (
    echo [ERROR] Gagal menyalin file patch! Pastikan antivirus tidak mengunci folder dan Anda punya izin tulis.
    pause
    exit /b 1
)

REM Bersihkan cache ui_update lama agar UI v2.3.2 bawaan EXE langsung aktif
if exist "%TARGET_DIR%\ui_update\dist" (
    rmdir /s /q "%TARGET_DIR%\ui_update\dist" >nul 2>&1
)
if exist "%TARGET_DIR%\ui_update\update_meta.json" (
    del /f /q "%TARGET_DIR%\ui_update\update_meta.json" >nul 2>&1
)

REM Pastikan file .env klien minimal ada jika klien baru pertama kali memasang
if not exist "%TARGET_DIR%\.env" (
    if exist "BendaharaAI\.env" copy /y "BendaharaAI\.env" "%TARGET_DIR%\.env" >nul
)

REM 4. Jalankan ulang BendaharaAI.exe terbaru
echo.
echo [4/4] Pembaruan selesai! Menjalankan Bendahara AI Pro v2.3.2...
start "" /d "%TARGET_DIR%" "%TARGET_DIR%\BendaharaAI.exe"

echo.
echo ========================================================================
echo  [SUKSES] Bendahara AI Pro berhasil diperbarui ke v2.3.2!
echo  - Database & Lisensi Klien : 100%% AMAN & UTUH
echo  - Cadangan otomatis        : %BACKUP_DIR%
echo ========================================================================
echo.
pause
exit /b 0
