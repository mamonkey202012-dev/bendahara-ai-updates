@echo off
title Backup Database Bendahara AI
color 0b
echo =========================================================
echo       PENCADANGAN (BACKUP) DATABASE BENDAHARA AI
echo =========================================================
echo.

cd /d "%~dp0"
if not exist "backup" mkdir "backup"

set dt=%date:~6,4%-%date:~3,2%-%date:~0,2%_%time:~0,2%-%time:~3,2%-%time:~6,2%
set dt=%dt: =0%
set BACKUP_DIR=backup\backup_%dt%
mkdir "%BACKUP_DIR%"

echo Sedang mencadangkan database dan file konfigurasi...

REM Lokasi Standalone Portable
if exist "BendaharaAI\bendahara.db" copy "BendaharaAI\bendahara.db" "%BACKUP_DIR%\" >nul
if exist "BendaharaAI\laporan_referensi.db" copy "BendaharaAI\laporan_referensi.db" "%BACKUP_DIR%\" >nul
if exist "BendaharaAI\license.key" copy "BendaharaAI\license.key" "%BACKUP_DIR%\" >nul
if exist "BendaharaAI\.env" copy "BendaharaAI\.env" "%BACKUP_DIR%\" >nul

REM Lokasi Root / Direktori Saat Ini
if exist "bendahara.db" copy "bendahara.db" "%BACKUP_DIR%\" >nul
if exist "laporan_referensi.db" copy "laporan_referensi.db" "%BACKUP_DIR%\" >nul
if exist "license.key" copy "license.key" "%BACKUP_DIR%\" >nul
if exist ".env" copy ".env" "%BACKUP_DIR%\" >nul

REM Lokasi Backend & Data Docker
if exist "backend\bendahara.db" copy "backend\bendahara.db" "%BACKUP_DIR%\" >nul
if exist "backend\laporan\laporan_referensi.db" copy "backend\laporan\laporan_referensi.db" "%BACKUP_DIR%\" >nul
if exist "backend\license.key" copy "backend\license.key" "%BACKUP_DIR%\" >nul
if exist "data\bendahara.db" copy "data\bendahara.db" "%BACKUP_DIR%\" >nul
if exist "data\laporan_referensi.db" copy "data\laporan_referensi.db" "%BACKUP_DIR%\" >nul
if exist "backend\.env" copy "backend\.env" "%BACKUP_DIR%\" >nul

echo.
echo =========================================================
echo  [SUKSES] Database berhasil dicadangkan ke:
echo  Folder: %BACKUP_DIR%
echo =========================================================
echo.
pause
