#!/usr/bin/env bash
set -e

# ==============================================================================
# Entrypoint Script - Bendahara AI Pro Container
# ==============================================================================

# 1. Pastikan seluruh direktori kerja esensial tersedia dan dapat ditulis
mkdir -p /app/data /app/backend/downloads /app/backend/laporan
chmod 777 /app/data /app/backend/downloads 2>/dev/null || true

# 2. Migrasi data otomatis jika ada database lama di backend/
if [ -f "/app/backend/bendahara.db" ] && [ ! -f "/app/data/bendahara.db" ]; then
    echo "[*] Mendeteksi database transaksi lama. Menyalin ke /app/data/bendahara.db..."
    cp "/app/backend/bendahara.db" "/app/data/bendahara.db"
fi

if [ -f "/app/backend/laporan/laporan_referensi.db" ] && [ ! -f "/app/data/laporan_referensi.db" ]; then
    echo "[*] Mendeteksi database referensi lama. Menyalin ke /app/data/laporan_referensi.db..."
    cp "/app/backend/laporan/laporan_referensi.db" "/app/data/laporan_referensi.db"
fi

# 3. Jalankan Bot Telegram di latar belakang jika TELEGRAM_BOT_TOKEN telah disetel
if [ -n "$TELEGRAM_BOT_TOKEN" ] && [ "$TELEGRAM_BOT_TOKEN" != "your_telegram_bot_token_here" ]; then
    echo "[*] TELEGRAM_BOT_TOKEN terdeteksi. Menjalankan Bot Telegram di latar belakang..."
    python /app/backend/app.py &
fi

# 4. Serahkan eksekusi ke perintah utama (Gunicorn WSGI Server)
echo "[*] Menjalankan Bendahara AI Server di http://0.0.0.0:5000..."
exec "$@"
