#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
cd "$DIR"

echo "==================================================="
echo "   Menjalankan Bendahara AI (Linux Launcher)"
echo "==================================================="

# 1. Deteksi executable Python yang tersedia (python3 / python)
if command -v python3 >/dev/null 2>&1; then
    PYTHON_BIN="python3"
elif command -v python >/dev/null 2>&1; then
    PYTHON_BIN="python"
else
    echo "[-] Error: Python tidak ditemukan. Silakan pasang python3 terlebih dahulu."
    exit 1
fi

# 2. Setup / Aktifkan Virtual Environment (mencegah PEP 668 di distro Linux modern)
if [ -d "venv" ]; then
    echo "[*] Mengaktifkan virtual environment (venv)..."
    source venv/bin/activate
elif [ -d ".venv" ]; then
    echo "[*] Mengaktifkan virtual environment (.venv)..."
    source .venv/bin/activate
else
    echo "[*] Membuat virtual environment baru (venv)..."
    $PYTHON_BIN -m venv venv 2>/dev/null || {
        echo "[!] Peringatan: Gagal membuat venv (paket python3-venv mungkin belum diinstal)."
        echo "[!] Mencoba melanjutkan dengan Python sistem..."
    }
    if [ -f "venv/bin/activate" ]; then
        source venv/bin/activate
    fi
fi

# Pastikan dependensi backend terpasang
echo "[*] Memeriksa dependensi backend..."
pip install -r backend/requirements.txt --quiet

# Siapkan file .env jika belum ada
if [ ! -f "backend/.env" ] && [ -f "backend/.env.example" ]; then
    echo "[*] Menyalin backend/.env.example -> backend/.env"
    cp backend/.env.example backend/.env
fi

# 3. Jalankan Backend Server di Port 5000
echo "[*] Menjalankan Backend Flask di latar belakang (Port 5000)..."
cd "$DIR/backend"

# Gunakan Gunicorn jika tersedia, fallback ke python api.py
if command -v gunicorn >/dev/null 2>&1; then
    # Gunakan 1 worker dengan 4 thread untuk konsistensi database SQLite & task in-memory
    gunicorn --bind 0.0.0.0:5000 --workers 1 --threads 4 --timeout 120 api:app &
    BACKEND_PID=$!
else
    python api.py &
    BACKEND_PID=$!
fi

# 4. Jalankan Telegram Bot jika token sudah disetel
BOT_PID=""
TG_TOKEN=$(grep -E "^TELEGRAM_BOT_TOKEN=" .env 2>/dev/null | cut -d '=' -f2- | tr -d '"' || true)
if [ -z "$TG_TOKEN" ]; then
    TG_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
fi

if [ -n "$TG_TOKEN" ] && [ "$TG_TOKEN" != "your_telegram_bot_token_here" ] && [ "$TG_TOKEN" != "none" ]; then
    echo "[*] TELEGRAM_BOT_TOKEN terdeteksi. Menjalankan Bot Telegram..."
    python app.py &
    BOT_PID=$!
else
    echo "[i] Bot Telegram dilewati (TELEGRAM_BOT_TOKEN belum disetel di .env)."
fi

# 5. Siapkan & Jalankan Frontend
cd "$DIR"
FRONTEND_PID=""

# Cek ketersediaan Node / NPM
if command -v npm >/dev/null 2>&1; then
    cd "$DIR/frontend"
    if [ ! -d "node_modules" ]; then
        echo "[*] Menginstal dependensi frontend (npm install)..."
        npm install
    fi
    echo "[*] Menjalankan Vite dev server (Port 5173)..."
    npm run dev &
    FRONTEND_PID=$!
    echo ""
    echo "==================================================="
    echo " [SUKSES] Aplikasi berjalan dalam Development Mode:"
    echo " - Frontend (Vite) : http://localhost:5173"
    echo " - Backend API     : http://localhost:5000"
    echo "==================================================="
else
    # Jika npm tidak ada, cek apakah dist statis sudah dibuild
    if [ -f "$DIR/frontend/dist/index.html" ]; then
        echo ""
        echo "==================================================="
        echo " [SUKSES] NPM tidak ditemukan, menggunakan antarmuka terpadu:"
        echo " - Web Dashboard & API : http://localhost:5000"
        echo "==================================================="
    else
        echo "[!] Peringatan: npm tidak terpasang dan frontend/dist belum dibuat."
        echo "    Pasang Node.js & npm untuk menjalankan antarmuka web."
    fi
fi

# Tangani pembersihan proses saat script dihentikan (Ctrl+C atau exit)
cleanup() {
    echo ""
    echo "[*] Menghentikan seluruh service Bendahara AI..."
    [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null || true
    [ -n "$BOT_PID" ] && kill "$BOT_PID" 2>/dev/null || true
    [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true
    exit 0
}

trap cleanup INT TERM EXIT

echo "[*] Tekan Ctrl+C untuk menghentikan aplikasi."
wait
