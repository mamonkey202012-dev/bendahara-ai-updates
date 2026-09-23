"""
Titik Masuk Utama (Root Entry Point) - Aplikasi Bendahara AI
Mendelegasikan eksekusi secara otomatis ke modul backend terpadu di 'backend/app.py'.
"""
import os
import sys

# Konfigurasi path direktori backend
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")

if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Pastikan direktori kerja berada di backend agar .env dan bendahara.db dimuat dengan tepat
os.chdir(BACKEND_DIR)

# Impor fungsi utama dari backend/app.py
from app import main

if __name__ == "__main__":
    main()
