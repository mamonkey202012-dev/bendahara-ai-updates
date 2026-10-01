@echo off
title Builder Paket EXE Standalone Klien - Bendahara AI
color 0b
echo =========================================================
echo    BUILD PAKET STANDALONE EXE KLIEN (TANPA PERLU PYTHON)
echo =========================================================
echo.
echo Skrip ini akan membuat paket EXE mandiri untuk Klien.
echo Klien TIDAK PERLU menginstal Python atau Node.js sama sekali!
echo.

cd /d "%~dp0"
set OUTPUT_DIR=DIST_PAKET_EXE_KLIEN
set BUNDLE_DIR=dist\BendaharaAI

REM 1. Bersihkan build lama
if exist "%OUTPUT_DIR%" rmdir /s /q "%OUTPUT_DIR%"
if exist "build" rmdir /s /q "build"
if exist "dist" rmdir /s /q "dist"
mkdir "%OUTPUT_DIR%"

REM 2. Bangun Frontend UI
echo [1/4] Membangun Frontend Dashboard (Vite Build)...
cd frontend
call npm run build
cd ..

REM 3. Kompilasi Python ke Standalone Executable
echo.
echo [2/4] Mengompilasi aplikasi ke Standalone Executable (PyInstaller)...
python -m PyInstaller --noconfirm --onedir --console --name "BendaharaAI" ^
    --add-data "frontend\dist;frontend\dist" ^
    --hidden-import "backend" ^
    --hidden-import "backend.api" ^
    --hidden-import "backend.app" ^
    --hidden-import "backend.database" ^
    --hidden-import "backend.license_service" ^
    --hidden-import "backend.services.db_service" ^
    --hidden-import "backend.upload.upload_router" ^
    --hidden-import "backend.upload.upload_service" ^
    --hidden-import "backend.laporan.database" ^
    --hidden-import "backend.laporan.laporan_router" ^
    --hidden-import "backend.laporan.laporan_service" ^
    --hidden-import "backend.laporan.seed_data" ^
    --hidden-import "openpyxl" ^
    --hidden-import "reportlab" ^
    --hidden-import "pandas" ^
    --hidden-import "sqlalchemy" ^
    --hidden-import "pdfplumber" ^
    --hidden-import "pypdfium2" ^
    --hidden-import "flask" ^
    --hidden-import "flask_cors" ^
    --hidden-import "telegram" ^
    --hidden-import "telegram.ext" ^
    --hidden-import "dotenv" ^
    launcher.py

if not exist "%BUNDLE_DIR%\BendaharaAI.exe" (
    echo [ERROR] Gagal membuat file executable.
    pause
    exit /b 1
)

REM 4. Menyiapkan Paket Bersih Klien
echo.
echo [3/4] Menyiapkan paket distribusi klien...
robocopy "%BUNDLE_DIR%" "%OUTPUT_DIR%\BendaharaAI" /e >nul

REM Salin file pembantu (Bebas file rahasia & bebas source code mentah)
if exist "backend\.env.example" copy "backend\.env.example" "%OUTPUT_DIR%\BendaharaAI\.env" >nul
copy "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" "%OUTPUT_DIR%\" >nul
copy "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt" "%OUTPUT_DIR%\BendaharaAI\" >nul
copy "BACKUP_DATABASE.bat" "%OUTPUT_DIR%\" >nul
copy "BACKUP_DATABASE.bat" "%OUTPUT_DIR%\BendaharaAI\" >nul

REM Buat shortcut/launcher ramah pengguna di root paket
(
echo @echo off
echo title Membuka Bendahara AI
echo cd /d "%%~dp0BendaharaAI"
echo start "" "BendaharaAI.exe"
) > "%OUTPUT_DIR%\KLIK_UNTUK_MEMBUKA_APLIKASI.bat"

REM Hapus seluruh sisa file source code mentah (.py) agar kode 100% aman terlindungi
del /s /q "%OUTPUT_DIR%\*.py" >nul 2>&1

REM 5. Kompresi ZIP untuk Dikirim ke Klien
echo.
echo [4/4] Membuat arsip ZIP Siap Kirim (BendaharaAI_SiapPakai_Portable.zip)...
powershell -Command "Compress-Archive -Path '%OUTPUT_DIR%\*' -DestinationPath 'BendaharaAI_SiapPakai_Portable.zip' -Force"

echo.
echo =========================================================
echo  [SUKSES 100%%] Paket Portable Klien Selesai Dibuat!
echo.
echo  1. Folder Hasil : %OUTPUT_DIR%\
echo  2. File Siap Kirim : BendaharaAI_SiapPakai_Portable.zip
echo.
echo  Keunggulan Paket Ini untuk Klien:
echo  - 100%% TIDAK PERLU INSTAL PYTHON
echo  - 100%% TIDAK PERLU INSTAL NODE.JS
echo  - Klien cukup ekstrak ZIP dan klik:
echo    "KLIK_UNTUK_MEMBUKA_APLIKASI.bat" atau "BendaharaAI.exe"
echo =========================================================
echo.
pause
