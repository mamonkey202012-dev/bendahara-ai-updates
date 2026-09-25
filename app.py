"""
Titik Masuk Utama (Root Entry Point) - Aplikasi Bendahara AI
Mendelegasikan eksekusi secara otomatis ke modul backend terpadu di 'backend/app.py'.
"""
import os
import sys

# Konfigurasi path direktori root dan backend
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")

for path in (ROOT_DIR, BACKEND_DIR):
    if path not in sys.path:
        sys.path.insert(0, path)

# Pastikan direktori kerja berada di backend agar .env dan bendahara.db dimuat dengan tepat
os.chdir(BACKEND_DIR)

# Impor fungsi utama dari backend/app.py
from backend.app import main

if __name__ == "__main__":
    main()
