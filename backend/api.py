import os
import sys
import logging
from flask import Flask, jsonify, request
from flask_cors import CORS

# Tambahkan path backend ke sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import init_db
from upload import upload_bp
from laporan import laporan_bp, init_laporan_db
from license_service import check_license_status, activate_system

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("BendaharaAPI")

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Inisialisasi Database SQLite Utama (Transaksi BKU)
init_db()

# Inisialisasi Database SQLite Terpisah (Kode Referensi & Laporan)
init_laporan_db()

# ==============================================================================
# Registrasi Blueprint Modular
# Setiap modul/halaman baru (misal: laporan, anggaran) cukup didaftarkan di sini
# tanpa perlu merombak modul yang sudah ada.
# ==============================================================================
app.register_blueprint(upload_bp, url_prefix="/api")
app.register_blueprint(laporan_bp, url_prefix="/api")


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
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: #0b0f19;
                color: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100vh;
                margin: 0;
            }
            .card {
                background: rgba(17, 24, 39, 0.85);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 16px;
                padding: 32px 40px;
                text-align: center;
                max-width: 480px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.5);
            }
            h1 { font-size: 24px; margin-bottom: 8px; color: #6366f1; }
            p { color: #94a3b8; font-size: 14px; line-height: 1.6; }
            .btn {
                display: inline-block;
                margin-top: 20px;
                padding: 12px 24px;
                background: linear-gradient(135deg, #6366f1, #8b5cf6);
                color: #ffffff;
                text-decoration: none;
                border-radius: 8px;
                font-weight: 600;
                font-size: 15px;
                transition: opacity 0.2s;
            }
            .btn:hover { opacity: 0.9; }
            .badge {
                display: inline-block;
                margin-top: 16px;
                font-size: 12px;
                color: #10b981;
                background: rgba(16, 185, 129, 0.1);
                padding: 4px 12px;
                border-radius: 9999px;
            }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>Bendahara AI API</h1>
            <p>Server Backend API berjalan normal di port 5000.<br>Antarmuka visual laptop (Frontend) berada di port 5173.</p>
            <a href="http://localhost:5173" class="btn">Buka Tampilan Frontend (Port 5173) &rarr;</a>
            <div><span class="badge">&bull; Mengalihkan otomatis dalam 2 detik...</span></div>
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


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    print(f"[*] Server API Bendahara AI berjalan di http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)

