import os
import sys
import logging
from flask import Flask, jsonify, request, send_from_directory, send_file
from flask_cors import CORS
from datetime import datetime

# Pastikan direktori backend berada di urutan teratas sys.path
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

try:
    from database import init_db
except ImportError:
    from backend.database import init_db

try:
    from upload import upload_bp
except ImportError:
    from backend.upload import upload_bp

try:
    from laporan import laporan_bp, init_laporan_db
except ImportError:
    from backend.laporan import laporan_bp, init_laporan_db

try:
    from license_service import check_license_status, activate_system, generate_client_license, is_developer_environment
except ImportError:
    from backend.license_service import check_license_status, activate_system, generate_client_license, is_developer_environment

try:
    from export_service import (
        create_clean_client_zip,
        create_clean_portable_zip,
        create_clean_server_zip,
        get_export_status,
        OUTPUT_ZIP_PATH,
        PORTABLE_ZIP_PATH,
        SERVER_ZIP_PATH
    )
except ImportError:
    from backend.export_service import (
        create_clean_client_zip,
        create_clean_portable_zip,
        create_clean_server_zip,
        get_export_status,
        OUTPUT_ZIP_PATH,
        PORTABLE_ZIP_PATH,
        SERVER_ZIP_PATH
    )

try:
    from telegram_service import (
        get_telegram_status,
        test_telegram_token,
        save_telegram_token,
        clear_telegram_token,
        get_telegram_token,
        bot_runner
    )
except ImportError:
    from backend.telegram_service import (
        get_telegram_status,
        test_telegram_token,
        save_telegram_token,
        clear_telegram_token,
        get_telegram_token,
        bot_runner
    )

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("BendaharaAPI")


# Path ke bundle frontend hasil build (Mendukung mode Script, Docker, dan PyInstaller Standalone)
def get_frontend_dist_path() -> str:
    if hasattr(sys, "_MEIPASS"):
        meipass_dist = os.path.join(getattr(sys, "_MEIPASS"), "frontend", "dist")
        if os.path.exists(os.path.join(meipass_dist, "index.html")):
            return meipass_dist

    if getattr(sys, "frozen", False):
        exe_dir = os.path.dirname(sys.executable)
        for cand in [
            os.path.join(exe_dir, "frontend", "dist"),
            os.path.join(exe_dir, "_internal", "frontend", "dist")
        ]:
            if os.path.exists(os.path.join(cand, "index.html")):
                return cand

    return os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend", "dist")

FRONTEND_DIST = get_frontend_dist_path()

if os.path.exists(FRONTEND_DIST) and os.path.exists(os.path.join(FRONTEND_DIST, "index.html")):
    app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")
else:
    app = Flask(__name__)

CORS(app, resources={r"/api/*": {"origins": "*"}})

# Inisialisasi Database SQLite Utama (Transaksi BKU)
init_db()

# Inisialisasi Database SQLite Terpisah (Kode Referensi & Laporan)
init_laporan_db()

# ==============================================================================
# Registrasi Blueprint Modular
# ==============================================================================
app.register_blueprint(upload_bp, url_prefix="/api")
app.register_blueprint(laporan_bp, url_prefix="/api")


# ==============================================================================
# Sajikan Frontend Dashboard Statis (Mendukung SPA Route /pajak, /laporan, dll.)
# ==============================================================================
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """Menyajikan halaman UI React secara langsung tanpa perlu Node.js di sisi Klien."""
    dist_dir = get_frontend_dist_path()
    if os.path.exists(dist_dir) and os.path.exists(os.path.join(dist_dir, "index.html")):
        if path != "" and os.path.exists(os.path.join(dist_dir, path)):
            return send_from_directory(dist_dir, path)
        return send_from_directory(dist_dir, "index.html")

    return """
    <!DOCTYPE html>
    <html lang="id">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bendahara AI - Backend API</title>
        <meta http-equiv="refresh" content="2; url=http://localhost:5173">
    </head>
    <body style="background:#0b0f19;color:#f8fafc;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
        <div style="text-align:center;">
            <h2>Backend API Berjalan Normal</h2>
            <p>Mengalihkan ke Web Dashboard (http://localhost:5173)...</p>
        </div>
    </body>
    </html>
    """


@app.errorhandler(404)
def handle_404(e):
    """Fallback 404 untuk rute SPA React (misal: /pajak, /laporan) saat diakses atau direfresh langsung."""
    if not request.path.startswith("/api/"):
        dist_dir = get_frontend_dist_path()
        index_file = os.path.join(dist_dir, "index.html")
        if os.path.exists(index_file):
            return send_file(index_file), 200
    return jsonify({"error": "Endpoint tidak ditemukan.", "path": request.path}), 404


APP_VERSION = "2.1.0"

@app.route("/api/health", methods=["GET"])
def health_check():
    """Pemeriksaan status server API dan daftar modul aktif."""
    return jsonify({
        "status": "healthy",
        "service": "Bendahara AI REST API",
        "version": APP_VERSION,
        "modules": ["upload", "laporan"]
    })


@app.route("/api/version", methods=["GET"])
def version_check():
    """Memeriksa versi aplikasi, status changelog, dan panduan pembaruan sistem."""
    import platform
    root_dir = os.path.dirname(BACKEND_DIR)
    
    return jsonify({
        "current_version": APP_VERSION,
        "app_name": "Bendahara AI Pro",
        "release_channel": "stable",
        "release_date": "2026-10-08",
        "latest_version": APP_VERSION,
        "update_available": False,
        "last_checked": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "system_info": {
            "os": f"{platform.system()} {platform.release()}",
            "python_version": platform.python_version(),
            "node_runtime": "Vite React SPA",
            "db_type": "SQLite (Dual Engine: bendahara.db & laporan_referensi.db)",
            "app_directory": root_dir
        },
        "update_command": "git pull && pip install -r backend/requirements.txt && cd frontend && npm install && npm run build",
        "windows_update_command": "UPDATE_APLIKASI.bat",
        "docker_update_command": "docker compose pull && docker compose up -d --build",
        "features": [
            "Sinkronisasi otomatis Belanja Modal (BHM) ke Form Usul KIB",
            "Ekspor Laporan BKU, SPJ Kontrol, Pajak, dan KIB ke Excel & PDF",
            "Dukungan Server Lintas OS (Windows, Linux, Docker)",
            "Pusat Pembaruan Aplikasi Otomatis & Backup Database Terintegrasi",
            "Manajemen Kunci Lisensi Kriptografis HMAC-SHA256 & Bot Telegram Terpadu"
        ],
        "changelog": [
            {
                "version": "2.1.0",
                "date": "2026-10-08",
                "title": "Update Pusat Pembaruan & Peningkatan Kestabilan Database Multi-Tahun",
                "changes": [
                    "Penambahan Menu Pusat Update & Pembaruan Aplikasi di Dashboard",
                    "Fitur 1-Click Backup Database sebelum pembaruan sistem",
                    "Peningkatan kompabilitas skema database multi-tahun & isolasi bukti transaksi",
                    "Optimasi pembacaan PDF BKU dan validasi pajak real-time"
                ]
            },
            {
                "version": "2.0.0",
                "date": "2026-09-26",
                "title": "Rilis Manajemen Lisensi Kriptografis & Multi-Platform",
                "changes": [
                    "Implementasi sistem aktivasi lisensi berbasis Machine ID & HMAC-SHA256",
                    "Dukungan containerization Docker & script deploy otomatis Linux/Windows",
                    "Integrasi Bot Telegram untuk pemantauan dokumen kas realtime"
                ]
            },
            {
                "version": "1.5.0",
                "date": "2026-08-15",
                "title": "Penyempurnaan Modul Pajak & Form Usul KIB",
                "changes": [
                    "Perhitungan otomatis PPh 21, PPh 22, PPh 23, PPh Final, dan PPN 11%",
                    "Pembuatan lembar ceklist transport dan berita acara belanja barang/jasa"
                ]
            }
        ]
    })


@app.route("/api/system/backup", methods=["POST"])
def system_backup_route():
    """Melakukan pencadangan (backup) database dan konfigurasi sistem ke folder backup."""
    import shutil
    try:
        root_dir = os.path.dirname(BACKEND_DIR)
        backup_base = os.path.join(root_dir, "backup")
        os.makedirs(backup_base, exist_ok=True)

        timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
        target_dir = os.path.join(backup_base, f"backup_{timestamp}")
        os.makedirs(target_dir, exist_ok=True)

        copied_files = []
        possible_targets = [
            os.path.join(root_dir, "bendahara.db"),
            os.path.join(root_dir, "laporan_referensi.db"),
            os.path.join(root_dir, "license.key"),
            os.path.join(root_dir, ".env"),
            os.path.join(BACKEND_DIR, "bendahara.db"),
            os.path.join(BACKEND_DIR, "license.key"),
            os.path.join(BACKEND_DIR, ".env"),
            os.path.join(BACKEND_DIR, "laporan", "laporan_referensi.db"),
        ]

        for src in possible_targets:
            if os.path.exists(src) and os.path.isfile(src):
                fname = os.path.basename(src)
                dest = os.path.join(target_dir, fname)
                shutil.copy2(src, dest)
                if fname not in copied_files:
                    copied_files.append(fname)

        return jsonify({
            "success": True,
            "message": f"Pencadangan database berhasil disimpan!",
            "backup_folder": target_dir,
            "timestamp": timestamp,
            "files": copied_files
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Gagal mencadangkan database: {str(e)}"
        }), 500


@app.route("/api/license/status", methods=["GET"])
def license_status_route():
    """Mengembalikan status lisensi dan Machine ID perangkat."""
    return jsonify(check_license_status())


@app.route("/api/license/activate", methods=["POST"])
def license_activate_route():
    """Menerima dan memvalidasi Kunci Lisensi baru."""
    data = request.get_json() or {}
    key = data.get("license_key", "").strip()
    if not key:
        return jsonify({"success": False, "message": "Kunci lisensi tidak boleh kosong."}), 400
    res = activate_system(key)
    return jsonify(res), (200 if res.get("success") else 400)


@app.route("/api/license/generate", methods=["POST"])
def license_generate_route():
    """Membuat Kunci Lisensi baru (Hanya untuk Pemilik / Developer)."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak: Fitur ini hanya untuk Pemilik Aplikasi."}), 403

    data = request.get_json() or {}
    machine_id = data.get("machine_id", "").strip()
    client_name = data.get("client_name", "").strip()
    try:
        days_valid = int(data.get("days_valid", 365))
    except (ValueError, TypeError):
        days_valid = 365

    res = generate_client_license(machine_id, client_name, days_valid)
    return jsonify(res), (200 if res.get("success") else 400)


@app.route("/api/export/status", methods=["GET"])
def export_status_route():
    """Mengembalikan status kesiapan paket klien."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak: Fitur ini hanya untuk Pemilik Aplikasi."}), 403
    return jsonify(get_export_status()), 200


@app.route("/api/export/build-client-package", methods=["POST"])
def export_build_client_package_route():
    """Membuat arsip ZIP paket klien bersih (Bebas license_manager, source code & .git)."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak: Fitur ini hanya untuk Pemilik Aplikasi."}), 403

    data = request.get_json(silent=True) or {}
    pkg_type = request.args.get("type") or data.get("type", "portable")

    try:
        if pkg_type in ("server", "linux"):
            res = create_clean_server_zip()
        else:
            res = create_clean_portable_zip()
        return jsonify(res), 200
    except Exception as e:
        logger.error(f"Gagal membuat paket ({pkg_type}): {e}")
        return jsonify({"success": False, "message": f"Gagal membuat paket: {str(e)}"}), 500


@app.route("/api/export/download-client-package", methods=["GET"])
def export_download_client_package_route():
    """Mengunduh file arsip paket distribusi."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak"}), 403

    pkg_type = request.args.get("type", "portable")
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    if pkg_type == "portable":
        zip_path = os.path.join(root_dir, "BendaharaAI_SiapPakai_Portable.zip")
    elif pkg_type in ("server", "linux"):
        zip_path = os.path.join(root_dir, "BendaharaAI_Server_Linux.zip")
    else:
        zip_path = OUTPUT_ZIP_PATH

    if not os.path.exists(zip_path):
        if pkg_type == "portable":
            try:
                create_clean_portable_zip()
            except Exception as e:
                return jsonify({
                    "success": False,
                    "message": f"Paket Portable belum siap: {e}. Silakan jalankan 'BUAT_PAKET_EXE_KLIEN.bat' terlebih dahulu."
                }), 404
        elif pkg_type in ("server", "linux"):
            try:
                create_clean_server_zip()
            except Exception as e:
                return jsonify({"success": False, "message": f"Gagal membuat arsip server Linux: {e}"}), 500
        else:
            try:
                create_clean_client_zip()
            except Exception as e:
                return jsonify({"success": False, "message": f"Gagal membuat arsip: {e}"}), 500

    return send_file(zip_path, as_attachment=True, download_name=os.path.basename(zip_path))


# ==============================================================================
# Endpoint Manajemen Token & Status Bot Telegram
# ==============================================================================

@app.route("/api/telegram/status", methods=["GET"])
def telegram_status_route():
    """Mengembalikan status konfigurasi token dan status aktif bot saat ini."""
    try:
        status = get_telegram_status()
        return jsonify(status), 200
    except Exception as e:
        logger.error(f"Gagal memeriksa status Telegram: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


@app.route("/api/telegram/test", methods=["POST"])
def telegram_test_route():
    """Menguji token Telegram API sebelum disimpan."""
    data = request.get_json(silent=True) or {}
    token = data.get("token", "").strip()
    if not token:
        return jsonify({"success": False, "message": "Token tidak boleh kosong."}), 400

    is_valid, bot_info_or_err = test_telegram_token(token)
    if is_valid:
        bot_uname = bot_info_or_err.get("username", "") if isinstance(bot_info_or_err, dict) else ""
        return jsonify({
            "success": True,
            "valid": True,
            "bot": bot_info_or_err,
            "message": f"Koneksi berhasil! Terhubung ke bot @{bot_uname}." if bot_uname else "Koneksi berhasil terhubung ke Telegram API."
        }), 200
    else:
        return jsonify({
            "success": False,
            "valid": False,
            "message": str(bot_info_or_err)
        }), 400


@app.route("/api/telegram/save", methods=["POST"])
def telegram_save_route():
    """Menyimpan atau mengganti token bot Telegram baru dan mengaktifkan bot."""
    data = request.get_json(silent=True) or {}
    token = data.get("token", "").strip()
    restart_service = data.get("restart_service", True)

    success, message, bot_info = save_telegram_token(token, restart_service=restart_service)
    return jsonify({
        "success": success,
        "message": message,
        "bot": bot_info,
        "status": get_telegram_status()
    }), (200 if success else 400)


@app.route("/api/telegram/clear", methods=["POST"])
def telegram_clear_route():
    """Menghapus token bot Telegram dan menonaktifkan bot."""
    success, message, _ = clear_telegram_token()
    return jsonify({
        "success": success,
        "message": message,
        "status": get_telegram_status()
    }), 200


@app.route("/api/telegram/restart", methods=["POST"])
def telegram_restart_route():
    """Memulai ulang layanan bot Telegram di latar belakang."""
    token = get_telegram_token()
    if not token:
        return jsonify({"success": False, "message": "Token Telegram belum dikonfigurasi."}), 400

    started, msg = bot_runner.start(token)
    return jsonify({
        "success": started,
        "message": msg,
        "status": get_telegram_status()
    }), (200 if started else 400)


# Jalankan bot otomatis di latar belakang saat server API aktif (jika token sudah disetel)
try:
    _saved_token = get_telegram_token()
    if _saved_token:
        logger.info("Token Telegram terdeteksi. Memulai layanan Bot Telegram...")
        bot_runner.start(_saved_token)
except Exception as _e:
    logger.warning(f"Bot Telegram tidak dapat dimulai saat boot: {_e}")


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    print(f"[*] Server API Bendahara AI berjalan di http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)


