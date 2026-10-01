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
if exist "backend\bendahara.db" copy "backend\bendahara.db" "%BACKUP_DIR%\" >nul
if exist "backend\laporan\laporan_referensi.db" copy "backend\laporan\laporan_referensi.db" "%BACKUP_DIR%\" >nul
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
