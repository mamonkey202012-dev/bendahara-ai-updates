import os
import sys
import logging
from flask import Flask, jsonify, request, send_from_directory, send_file
from flask_cors import CORS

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


# Sajikan Frontend Dashboard Statis (Tidak membutuhkan Node.js di sisi Klien)
if os.path.exists(FRONTEND_DIST) and os.path.exists(os.path.join(FRONTEND_DIST, "index.html")):
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path):
        """Menyajikan halaman UI React secara langsung tanpa perlu Node.js."""
        if path != "" and os.path.exists(os.path.join(FRONTEND_DIST, path)):
            return send_from_directory(FRONTEND_DIST, path)
        return send_from_directory(FRONTEND_DIST, "index.html")
else:
    @app.route("/", methods=["GET"])
    def index():
        """Rute selamat datang & pengalihan langsung ke antarmuka Frontend Vite."""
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
    """Memeriksa versi aplikasi dan panduan pembaruan sistem."""
    return jsonify({
        "current_version": APP_VERSION,
        "app_name": "Bendahara AI Pro",
        "release_channel": "stable",
        "latest_version": APP_VERSION,
        "update_available": False,
        "last_checked": "2026-09-26",
        "update_command": "git pull && pip install -r backend/requirements.txt && cd frontend && npm install && npm run build",
        "docker_update_command": "docker compose pull && docker compose up -d --build",
        "features": [
            "Sinkronisasi otomatis Belanja Modal (BHM) ke Form Usul KIB",
            "Ekspor Laporan BKU, SPJ Kontrol, Pajak, dan KIB ke Excel & PDF",
            "Dukungan Server Lintas OS (Windows, Linux, Docker)",
            "Pemeriksaan Update Otomatis Terpadu"
        ]
    })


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



if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    print(f"[*] Server API Bendahara AI berjalan di http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)

