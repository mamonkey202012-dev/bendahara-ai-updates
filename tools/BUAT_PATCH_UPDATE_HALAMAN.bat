@echo off
setlocal EnableExtensions
title Builder Patch Update Halaman Klien - Bendahara AI
color 0a
echo =========================================================
echo   BUAT PATCH UPDATE HALAMAN RINGAN UNTUK KLIEN (~300 KB)
echo =========================================================
echo.
echo Skrip ini membangun ulang seluruh halaman UI (Vite Build)
echo dan mengemasnya ke file ZIP patch ringan agar klien cukup
echo mengunggahnya dari menu "Update" tanpa ganti EXE 80 MB!
echo.

cd /d "%~dp0.."
set "NO_PAUSE=0"
if /i "%~1"=="--no-pause" set "NO_PAUSE=1"

echo [1/2] Membangun Frontend Dashboard (Vite Build)...
pushd "frontend"
if not exist "node_modules" call npm install
call npm run build
if errorlevel 1 (
    echo [ERROR] Gagal menjalankan npm run build.
    popd
    goto :fail
)
popd

echo.
echo [2/2] Mengemas Patch Update Halaman (.zip)...
python -c "import sys; sys.path.insert(0, 'backend'); from update_service import create_ui_patch_zip; r = create_ui_patch_zip(); print('[SUKSES] ' + r['message'])"
if errorlevel 1 (
    echo [ERROR] Gagal membuat arsip patch update halaman.
    goto :fail
)

echo.
echo =========================================================
echo  File BendaharaAI_Update_Halaman_v*.zip siap dikirim ke klien
echo  atau diunggah ke GitHub Releases!
echo =========================================================
echo.
if "%NO_PAUSE%"=="0" pause
exit /b 0

:fail
echo.
echo [GAGAL] Pembuatan patch update halaman terhenti.
if "%NO_PAUSE%"=="0" pause
exit /b 1
