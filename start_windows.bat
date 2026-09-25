@echo off
echo ===================================================
echo   Menjalankan Bendahara AI (Windows Launcher)
echo ===================================================

cd /d "%~dp0"

REM 1. Cek / Aktifkan Virtual Environment jika ada
if exist "venv\Scripts\activate.bat" (
    call venv\Scripts\activate.bat
)

REM 2. Install dependensi jika diperlukan
echo Memeriksa dependensi backend...
pip install -r backend\requirements.txt

REM 3. Jalankan Backend API di jendela baru
echo Menjalankan Backend Flask (Port 5000)...
start "Bendahara Backend API" cmd /k "cd backend && python api.py"

REM 4. Jalankan Bot Telegram (opsional) di jendela baru
start "Bendahara Telegram Bot" cmd /k "cd backend && python app.py"

REM 5. Jalankan Frontend Vite
echo Menjalankan Frontend (Port 5173)...
cd frontend
if not exist "node_modules" (
    echo Menginstal node_modules...
    call npm install
)
call npm run dev

pause
