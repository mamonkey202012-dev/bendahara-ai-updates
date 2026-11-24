"""
Launcher Terpadu Bendahara AI Pro
Menjalankan REST API Backend, Database, Web Dashboard Statis, dan membuka browser otomatis.
"""
import os
import sys
import time
import webbrowser
import threading
import logging

# Lindungi stdout/stderr saat berjalan dalam mode GUI/windowed PyInstaller (console=False)
if sys.stdout is None:
    sys.stdout = open(os.devnull, "w", encoding="utf-8")
if sys.stderr is None:
    sys.stderr = open(os.devnull, "w", encoding="utf-8")

# Konfigurasi path direktori
if getattr(sys, 'frozen', False):
    # Jika berjalan sebagai executable PyInstaller
    ROOT_DIR = os.path.dirname(sys.executable)
else:
    _script_dir = os.path.dirname(os.path.abspath(__file__))
    if os.path.basename(_script_dir).lower() == "tools" and os.path.exists(os.path.join(os.path.dirname(_script_dir), "backend")):
        ROOT_DIR = os.path.dirname(_script_dir)
    else:
        ROOT_DIR = _script_dir

BACKEND_DIR = os.path.join(ROOT_DIR, "backend") if os.path.exists(os.path.join(ROOT_DIR, "backend")) else ROOT_DIR

if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

meipass_dir = getattr(sys, "_MEIPASS", None)
if meipass_dir:
    if meipass_dir not in sys.path:
        sys.path.insert(0, meipass_dir)
    backend_meipass = os.path.join(meipass_dir, "backend")
    if os.path.exists(backend_meipass) and backend_meipass not in sys.path:
        sys.path.insert(0, backend_meipass)

try:
    os.chdir(BACKEND_DIR)
except Exception:
    pass

# Muat file .env lokal jika tersedia di folder aplikasi
try:
    from dotenv import load_dotenv
    env_candidates = [
        os.path.join(ROOT_DIR, ".env"),
        os.path.join(BACKEND_DIR, ".env"),
    ]
    for env_path in env_candidates:
        if os.path.exists(env_path):
            load_dotenv(env_path)
            break
except Exception:
    pass

# Konfigurasi encoding stdout/stderr
if hasattr(sys.stdout, "reconfigure"):
    try:
        getattr(sys.stdout, "reconfigure")(encoding="utf-8")
    except Exception:
        pass

try:
    from backend.api import app
except ImportError:
    from api import app


def open_browser_delayed(url: str, delay: float = 1.5):
    """Membuka peramban web otomatis setelah server aktif."""
    time.sleep(delay)
    try:
        webbrowser.open(url)
    except Exception as e:
        print(f"[!] Gagal membuka browser otomatis: {e}")


def run_telegram_bot_background():
    """Menjalankan bot Telegram jika token telah disetel."""
    token = os.getenv("TELEGRAM_BOT_TOKEN")
    if token:
        try:
            from backend.app import main as bot_main
            bot_main()
        except Exception as e:
            logging.warning(f"Telegram Bot tidak dapat dimulai: {e}")


def start_server():
    port = int(os.getenv("PORT", 5000))
    # Tambahkan parameter cache-buster agar browser klien selalu memuat halaman terbaru (tidak pakai cache lama)
    cache_buster = int(time.time())
    target_url = f"http://localhost:{port}/?v={cache_buster}"

    print("=" * 60)
    print("      BENDAHARA AI PRO — SISTEM KAS & BKU DIGITAL")
    print("=" * 60)
    print(f"[*] Server aktif di: {target_url}")
    print("[*] Membuka antarmuka aplikasi di browser...")
    print("[*] JANGAN TUTUP jendela ini selama menggunakan aplikasi.")
    print("=" * 60)

    # Jalankan bot telegram jika ada konfigurasi
    bot_thread = threading.Thread(target=run_telegram_bot_background, daemon=True)
    bot_thread.start()

    # Buka browser otomatis
    browser_thread = threading.Thread(target=open_browser_delayed, args=(target_url, 1.5), daemon=True)
    browser_thread.start()

    # Jalankan server Flask (nonaktifkan reloader agar aman di PyInstaller EXE)
    app.run(host="0.0.0.0", port=port, debug=False, use_reloader=False)


if __name__ == "__main__":
    start_server()
