"""
Launcher Terpadu Bendahara AI Pro
Menjalankan REST API Backend, Database, Web Dashboard Statis, dan membuka browser otomatis.
"""
import os
import sys
import json
import time
import socket
import tempfile
import traceback
import webbrowser
import threading
import logging
import urllib.request

# Lindungi stdout/stderr saat berjalan dalam mode GUI/windowed PyInstaller (console=False)
if sys.stdout is None:
    sys.stdout = open(os.devnull, "w", encoding="utf-8")
if sys.stderr is None:
    sys.stderr = open(os.devnull, "w", encoding="utf-8")

# Konfigurasi path direktori
if getattr(sys, "frozen", False):
    ROOT_DIR = os.path.dirname(sys.executable)
else:
    _script_dir = os.path.dirname(os.path.abspath(__file__))
    if os.path.basename(_script_dir).lower() == "tools" and os.path.exists(os.path.join(os.path.dirname(_script_dir), "backend")):
        ROOT_DIR = os.path.dirname(_script_dir)
    else:
        ROOT_DIR = _script_dir

BACKEND_DIR = os.path.join(ROOT_DIR, "backend") if os.path.exists(os.path.join(ROOT_DIR, "backend")) else ROOT_DIR


def _show_error_dialog(title: str, message: str):
    """Menampilkan pesan error yang jelas pada Windows (berguna saat console=False)."""
    if sys.platform == "win32":
        try:
            import ctypes
            ctypes.windll.user32.MessageBoxW(0, str(message), str(title), 0x10)
            return
        except Exception:
            pass
    try:
        print(f"[{title}] {message}", file=sys.stderr)
    except Exception:
        pass


def _get_log_path() -> str:
    candidate = os.path.join(ROOT_DIR, "bendahara_startup.log")
    try:
        with open(candidate, "a", encoding="utf-8"):
            pass
        return candidate
    except OSError:
        return os.path.join(tempfile.gettempdir(), "bendahara_startup.log")


def _setup_file_logging():
    log_path = _get_log_path()
    handlers = []
    try:
        handlers.append(logging.FileHandler(log_path, encoding="utf-8"))
    except Exception:
        pass
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(levelname)s - %(message)s",
        handlers=handlers or None,
    )
    return log_path


def _check_dir_writable(path: str) -> bool:
    test_file = os.path.join(path, f".write_test_{os.getpid()}")
    try:
        with open(test_file, "w", encoding="utf-8") as f:
            f.write("ok")
        os.remove(test_file)
        return True
    except OSError:
        return False


def _is_bendahara_running(port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=1.5) as resp:
            if resp.status == 200:
                payload = json.loads(resp.read().decode("utf-8", "ignore"))
                return payload.get("service") == "Bendahara AI REST API"
    except Exception:
        pass
    return False


def _can_bind_port(host: str, port: int) -> bool:
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        sock.bind((host, port))
        return True
    except OSError:
        return False
    finally:
        try:
            sock.close()
        except Exception:
            pass


def _choose_server_port(host: str, preferred_port: int):
    """
    Mengembalikan (port, already_running).
    - Jika Bendahara AI sudah berjalan di preferred_port, langsung buka browser ke instance tersebut.
    - Jika preferred_port dipakai/diblokir aplikasi lain, otomatis cari port kosong berikutnya (preferred+1..+20).
    """
    if _is_bendahara_running(preferred_port):
        return preferred_port, True

    bind_host = "127.0.0.1" if host in ("0.0.0.0", "localhost") else host
    if _can_bind_port(bind_host, preferred_port):
        return preferred_port, False

    for offset in range(1, 21):
        cand = preferred_port + offset
        if _is_bendahara_running(cand):
            return cand, True
        if _can_bind_port(bind_host, cand):
            return cand, False

    # Fallback: minta port kosong acak dari OS
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        sock.bind((bind_host, 0))
        return sock.getsockname()[1], False
    finally:
        sock.close()


LOG_PATH = _setup_file_logging()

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

# Guard jika dijalankan langsung dari dalam ZIP preview atau folder read-only (mis. Program Files)
if getattr(sys, "frozen", False) and not _check_dir_writable(ROOT_DIR):
    _show_error_dialog(
        "Bendahara AI Pro - Folder Tidak Bisa Ditulis",
        "Aplikasi tidak dapat menyimpan database di folder ini:\n\n"
        f"{ROOT_DIR}\n\n"
        "Pastikan Anda sudah:\n"
        "1. Mengekstrak file ZIP terlebih dahulu (klik kanan -> Extract All / Ekstrak Semua).\n"
        "2. Tidak meletakkan folder aplikasi di dalam 'C:\\Program Files'.\n"
        "   Pindahkan ke 'C:\\BendaharaAI' atau Desktop / Dokumen, lalu jalankan ulang."
    )
    sys.exit(1)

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


def open_browser_when_ready(port: int, target_url: str, max_wait: float = 15.0):
    """Menunggu server siap merespons /api/health lalu membuka browser otomatis."""
    deadline = time.time() + max_wait
    while time.time() < deadline:
        if _is_bendahara_running(port):
            break
        time.sleep(0.3)
    try:
        webbrowser.open(target_url)
    except Exception as e:
        logging.warning(f"Gagal membuka browser otomatis: {e}")


def run_telegram_bot_background():
    """Menjalankan bot Telegram hanya jika token valid (bukan placeholder bawaan)."""
    token = (os.getenv("TELEGRAM_BOT_TOKEN") or "").strip()
    if not token or token.lower() in ("your_telegram_bot_token_here", "none"):
        return
    try:
        from backend.app import main as bot_main
        bot_main()
    except Exception as e:
        logging.warning(f"Telegram Bot tidak dapat dimulai: {e}")


def start_server():
    try:
        preferred_port = int(os.getenv("PORT", 5000))
    except ValueError:
        preferred_port = 5000

    # Default 127.0.0.1 agar tidak memicu popup Windows Defender Firewall di laptop klien.
    # Untuk akses LAN, pengguna bisa menyetel HOST=0.0.0.0 di file .env.
    host = (os.getenv("HOST") or "127.0.0.1").strip() or "127.0.0.1"
    port, already_running = _choose_server_port(host, preferred_port)
    cache_buster = int(time.time())
    target_url = f"http://127.0.0.1:{port}/?v={cache_buster}"

    if already_running:
        logging.info(f"Bendahara AI sudah berjalan di port {port}. Membuka browser: {target_url}")
        try:
            webbrowser.open(target_url)
        except Exception as e:
            logging.warning(f"Gagal membuka browser otomatis: {e}")
        return

    try:
        from backend.api import app
    except ImportError:
        from api import app

    logging.info("=" * 60)
    logging.info("BENDAHARA AI PRO — Memulai server")
    logging.info(f"Host: {host} | Port: {port} | URL: {target_url} | Root: {ROOT_DIR}")
    logging.info("=" * 60)

    print("=" * 60)
    print("      BENDAHARA AI PRO — SISTEM KAS & BKU DIGITAL")
    print("=" * 60)
    print(f"[*] Server aktif di: {target_url}")
    print("[*] Membuka antarmuka aplikasi di browser...")
    print("[*] JANGAN TUTUP jendela ini selama menggunakan aplikasi.")
    print("=" * 60)

    # Jalankan bot telegram jika token valid tersedia
    bot_thread = threading.Thread(target=run_telegram_bot_background, daemon=True)
    bot_thread.start()

    # Buka browser otomatis segera setelah /api/health siap
    browser_thread = threading.Thread(target=open_browser_when_ready, args=(port, target_url, 15.0), daemon=True)
    browser_thread.start()

    # Gunakan Waitress (stabil untuk produksi Windows) dengan fallback ke Flask dev server
    try:
        from waitress import serve
        serve(app, host=host, port=port, threads=8)
    except Exception as waitress_err:
        logging.warning(f"Waitress tidak dapat dijalankan ({waitress_err}), beralih ke Flask server.")
        app.run(host=host, port=port, debug=False, use_reloader=False)


if __name__ == "__main__":
    try:
        start_server()
    except Exception as exc:
        err_detail = traceback.format_exc()
        logging.error(f"Fatal error saat menjalankan Bendahara AI:\n{err_detail}")
        _show_error_dialog(
            "Bendahara AI Pro - Gagal Memulai",
            f"Terjadi kesalahan saat membuka aplikasi:\n\n{exc}\n\n"
            f"Detail log tersimpan di:\n{LOG_PATH}\n\n"
            "Jika masalah berlanjut, pastikan:\n"
            "- Folder aplikasi sudah diekstrak dari ZIP (bukan dijalankan di dalam ZIP).\n"
            "- Antivirus tidak memblokir/menghapus file di dalam folder '_internal'."
        )
        sys.exit(1)
