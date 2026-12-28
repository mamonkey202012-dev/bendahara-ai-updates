@echo off
setlocal EnableExtensions
title Builder Paket EXE Standalone Klien - Bendahara AI
color 0b
echo =========================================================
echo    BUILD PAKET STANDALONE EXE KLIEN (TANPA PERLU PYTHON)
echo =========================================================
echo.
echo Skrip ini akan membuat paket EXE mandiri untuk Klien.
echo Klien TIDAK PERLU menginstal Python atau Node.js sama sekali!
echo.

REM Pindah ke direktori root proyek (induk folder tools\)
cd /d "%~dp0.."
set "OUTPUT_DIR=DIST_PAKET_EXE_KLIEN"
set "BUNDLE_DIR=dist\BendaharaAI"
set "ZIP_FILE=BendaharaAI_SiapPakai_Portable.zip"
set "NO_PAUSE=0"
if /i "%~1"=="--no-pause" set "NO_PAUSE=1"

REM Cek prasyarat toolchain
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js / npm tidak ditemukan di PATH. Instal Node.js terlebih dahulu.
    goto :fail
)
python -m PyInstaller --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] PyInstaller tidak ditemukan. Jalankan: pip install pyinstaller
    goto :fail
)

REM 1. Bersihkan build lama
echo [0/4] Membersihkan hasil build lama...
if exist "%OUTPUT_DIR%" rmdir /s /q "%OUTPUT_DIR%"
if exist "%OUTPUT_DIR%" (
    echo [ERROR] Gagal menghapus folder "%OUTPUT_DIR%".
    echo Pastikan aplikasi BendaharaAI.exe sedang tidak berjalan dan tidak ada file terkunci.
    goto :fail
)
if exist "build" rmdir /s /q "build"
if exist "dist" rmdir /s /q "dist"
mkdir "%OUTPUT_DIR%"

REM 2. Bangun Frontend UI (termasuk perbaikan cetak dokumen terbaru)
echo.
echo [1/4] Membangun Frontend Dashboard (Vite Build)...
if not exist "frontend\package.json" (
    echo [ERROR] Folder frontend\package.json tidak ditemukan.
    goto :fail
)
pushd "frontend"
if not exist "node_modules" (
    echo [*] Menginstal dependensi frontend...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Gagal menjalankan npm install di folder frontend.
        popd
        goto :fail
    )
)
call npm run build
if errorlevel 1 (
    echo [ERROR] Gagal menjalankan npm run build di folder frontend.
    popd
    goto :fail
)
popd

if not exist "frontend\dist\index.html" (
    echo [ERROR] Hasil build frontend\dist\index.html tidak ditemukan.
    goto :fail
)

REM 3. Kompilasi Python ke Standalone Executable
echo.
echo [2/4] Mengompilasi aplikasi ke Standalone Executable (PyInstaller)...
if not exist "tools\BendaharaAI.spec" (
    echo [ERROR] File spesifikasi tools\BendaharaAI.spec tidak ditemukan.
    goto :fail
)
python -m PyInstaller --noconfirm --clean --distpath dist --workpath build tools\BendaharaAI.spec
if errorlevel 1 (
    echo [ERROR] PyInstaller gagal mengompilasi aplikasi.
    goto :fail
)

if not exist "%BUNDLE_DIR%\BendaharaAI.exe" (
    echo [ERROR] File executable "%BUNDLE_DIR%\BendaharaAI.exe" tidak terbentuk.
    goto :fail
)

REM 4. Menyiapkan Paket Bersih Klien
echo.
echo [3/4] Menyiapkan paket distribusi klien...
robocopy "%BUNDLE_DIR%" "%OUTPUT_DIR%\BendaharaAI" /e >nul
if errorlevel 8 (
    echo [ERROR] Gagal menyalin hasil build ke "%OUTPUT_DIR%\BendaharaAI".
    goto :fail
)

REM Hapus file database / lisensi lokal agar tidak menimpa data klien
for %%F in (bendahara.db bendahara.db-wal bendahara.db-shm laporan_referensi.db laporan_referensi.db-wal laporan_referensi.db-shm license.key) do (
    if exist "%OUTPUT_DIR%\BendaharaAI\%%F" del /f /q "%OUTPUT_DIR%\BendaharaAI\%%F" >nul 2>&1
)

REM Salin file pembantu (Bebas file rahasia & bebas source code mentah)
if exist "backend\.env.example" copy /y "backend\.env.example" "%OUTPUT_DIR%\BendaharaAI\.env" >nul

set "GUIDE_SRC="
if exist "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" set "GUIDE_SRC=PETUNJUK_INSTALASI_DAN_AKTIVASI.txt"
if not defined GUIDE_SRC if exist "tools\PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" set "GUIDE_SRC=tools\PETUNJUK_INSTALASI_DAN_AKTIVASI.txt"
if not defined GUIDE_SRC if exist "old_backup\PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" set "GUIDE_SRC=old_backup\PETUNJUK_INSTALASI_DAN_AKTIVASI.txt"
if defined GUIDE_SRC (
    copy /y "%GUIDE_SRC%" "%OUTPUT_DIR%\PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" >nul
    copy /y "%GUIDE_SRC%" "%OUTPUT_DIR%\BendaharaAI\PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" >nul
)

set "BACKUP_SRC="
if exist "BACKUP_DATABASE.bat" set "BACKUP_SRC=BACKUP_DATABASE.bat"
if not defined BACKUP_SRC if exist "tools\BACKUP_DATABASE.bat" set "BACKUP_SRC=tools\BACKUP_DATABASE.bat"
if defined BACKUP_SRC (
    copy /y "%BACKUP_SRC%" "%OUTPUT_DIR%\BACKUP_DATABASE.bat" >nul
    copy /y "%BACKUP_SRC%" "%OUTPUT_DIR%\BendaharaAI\BACKUP_DATABASE.bat" >nul
)

REM Buat shortcut/launcher ramah pengguna di root paket
(
echo @echo off
echo title Membuka Bendahara AI
echo cd /d "%%~dp0"
echo if not exist "BendaharaAI\BendaharaAI.exe" ^(
echo     echo [ERROR] File BendaharaAI\BendaharaAI.exe tidak ditemukan!
echo     echo Pastikan Anda sudah MENGEKSTRAK file ZIP terlebih dahulu ^(klik kanan -^> Extract All^).
echo     echo Jangan membuka aplikasi langsung dari dalam pratinjau file ZIP.
echo     echo.
echo     pause
echo     exit /b 1
echo ^)
echo cd /d "%%~dp0BendaharaAI"
echo start "" "BendaharaAI.exe"
) > "%OUTPUT_DIR%\KLIK_UNTUK_MEMBUKA_APLIKASI.bat"

REM Pastikan tidak ada source code mentah milik proyek di root paket
del /q "%OUTPUT_DIR%\*.py" >nul 2>&1
del /q "%OUTPUT_DIR%\BendaharaAI\*.py" >nul 2>&1

REM 5. Kompresi ZIP untuk Dikirim ke Klien + Buat Patch Update Halaman Ringan
echo.
echo [4/4] Membuat arsip ZIP Siap Kirim (%ZIP_FILE%) dan Patch Update Halaman...
if exist "%ZIP_FILE%" del /f /q "%ZIP_FILE%" >nul 2>&1
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; Compress-Archive -Path '%OUTPUT_DIR%\*' -DestinationPath '%ZIP_FILE%' -Force"
if errorlevel 1 (
    echo [ERROR] Gagal membuat arsip ZIP "%ZIP_FILE%".
    goto :fail
)

if not exist "%ZIP_FILE%" (
    echo [ERROR] File ZIP "%ZIP_FILE%" tidak ditemukan setelah kompresi.
    goto :fail
)

REM Buat juga file Patch Update Halaman ringan (~300 KB) untuk klien yang sudah terpasang
python -c "import sys; sys.path.insert(0, 'backend'); from update_service import create_ui_patch_zip; r = create_ui_patch_zip(); print('[PATCH] ' + r['message'])"
if errorlevel 1 (
    echo [PERINGATAN] Gagal membuat file patch ringan, paket EXE utama tetap siap digunakan.
)

echo.
echo =========================================================
echo  [SUKSES 100%%] Paket Portable Klien Selesai Dibuat!
echo.
echo  1. Folder Hasil     : %OUTPUT_DIR%\
echo  2. Paket Full Klien : %ZIP_FILE%
echo  3. Patch Update UI  : BendaharaAI_Update_Halaman_v*.zip (Ringan ~300 KB)
echo.
echo  Keunggulan Paket Ini untuk Klien:
echo  - 100%% TIDAK PERLU INSTAL PYTHON
echo  - 100%% TIDAK PERLU INSTAL NODE.JS
echo  - Dilengkapi Halaman Update (Upload Patch .zip Offline dan Update Online)
echo  - Klien cukup ekstrak ZIP dan klik:
echo    "KLIK_UNTUK_MEMBUKA_APLIKASI.bat" atau "BendaharaAI.exe"
echo =========================================================
echo.
if "%NO_PAUSE%"=="0" pause
exit /b 0

:fail
echo.
echo =========================================================
echo  [GAGAL] Proses pembuatan paket EXE klien terhenti.
echo =========================================================
echo.
if "%NO_PAUSE%"=="0" pause
exit /b 1
