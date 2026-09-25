#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
cd "$DIR"

echo "==================================================="
echo "   Menjalankan Bendahara AI (Linux Launcher)"
echo "==================================================="

# 1. Setup / Aktifkan Virtualenv jika ada
if [ -d "venv" ]; then
    source venv/bin/activate
elif [ -d ".venv" ]; then
    source .venv/bin/activate
fi

# 2. Install dependensi
echo "Memeriksa dependensi backend..."
pip install -r backend/requirements.txt

# 3. Jalankan Backend dengan Gunicorn / Waitress di background
echo "Menjalankan Backend Flask (Port 5000)..."
cd "$DIR/backend"
gunicorn --bind 0.0.0.0:5000 --workers 2 --timeout 120 api:app &
BACKEND_PID=$!

# 4. Jalankan Telegram Bot di background
python app.py &
BOT_PID=$!

# 5. Build / Jalankan Frontend
echo "Menyiapkan Frontend..."
cd "$DIR/frontend"
if [ ! -d "node_modules" ]; then
    npm install
fi

# Jalankan preview atau dev
npm run dev &
FRONTEND_PID=$!

echo "Semua service berjalan."
echo "Frontend: http://localhost:5173"
echo "Backend: http://localhost:5000"

trap "kill $BACKEND_PID $BOT_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
