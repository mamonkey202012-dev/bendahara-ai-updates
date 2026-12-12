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

# Muat .env lokal agar variabel seperti PORT, TELEGRAM_BOT_TOKEN, atau BENDAHARA_DEV_MODE terbaca
try:
    from dotenv import load_dotenv
    _env_file = os.path.join(os.path.dirname(sys.executable), ".env") if getattr(sys, "frozen", False) else os.path.join(BACKEND_DIR, ".env")
    if os.path.exists(_env_file):
        load_dotenv(_env_file)
except Exception:
    pass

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
        create_clean_patch_zip,
        create_clean_server_zip,
        rebuild_portable_exe_package,
        get_export_status,
        OUTPUT_ZIP_PATH,
        PORTABLE_ZIP_PATH,
        PATCH_ZIP_PATH,
        SERVER_ZIP_PATH
    )
except ImportError:
    from backend.export_service import (
        create_clean_client_zip,
        create_clean_portable_zip,
        create_clean_patch_zip,
        create_clean_server_zip,
        rebuild_portable_exe_package,
        get_export_status,
        OUTPUT_ZIP_PATH,
        PORTABLE_ZIP_PATH,
        PATCH_ZIP_PATH,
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

try:
    from update_service import (
        APP_VERSION,
        get_active_frontend_dist,
        get_update_status,
        apply_ui_update_zip,
        rollback_ui_update,
        save_update_config,
        check_online_update,
        download_and_apply_online_update,
        auto_sync_online_update,
        create_ui_patch_zip,
        PROJECT_ROOT_DIR
    )
except ImportError:
    from backend.update_service import (
        APP_VERSION,
        get_active_frontend_dist,
        get_update_status,
        apply_ui_update_zip,
        rollback_ui_update,
        save_update_config,
        check_online_update,
        download_and_apply_online_update,
        auto_sync_online_update,
        create_ui_patch_zip,
        PROJECT_ROOT_DIR
    )

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("BendaharaAPI")


# Path ke bundle frontend hasil build (Prioritaskan ui_update/dist agar update halaman langsung aktif!)
def get_frontend_dist_path() -> str:
    dist_path, _ = get_active_frontend_dist()
    return dist_path


# Gunakan static_folder=None agar seluruh file statis & index.html selalu dilayani dinamis
# dari folder frontend aktif terbaru (mendukung update halaman live tanpa restart EXE).
app = Flask(__name__, static_folder=None)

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


def _serve_index_no_cache(dist_dir: str):
    """Mengirim index.html dengan header anti-cache agar browser klien selalu memuat halaman terbaru."""
    resp = send_from_directory(dist_dir, "index.html")
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    resp.headers["Pragma"] = "no-cache"
    resp.headers["Expires"] = "0"
    return resp


# ==============================================================================
# Sajikan Frontend Dashboard Statis (Mendukung SPA Route /pajak, /laporan, /update, dll.)
# ==============================================================================
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """Menyajikan halaman UI React secara langsung tanpa perlu Node.js di sisi Klien."""
    dist_dir = get_frontend_dist_path()
    if os.path.exists(dist_dir) and os.path.exists(os.path.join(dist_dir, "index.html")):
        if path != "" and os.path.isfile(os.path.join(dist_dir, path)):
            resp = send_from_directory(dist_dir, path)
            if path.endswith(".html") or path.endswith(".json"):
                resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
            return resp
        return _serve_index_no_cache(dist_dir)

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
    """Fallback 404 untuk rute SPA React (misal: /pajak, /laporan, /update) saat diakses atau direfresh langsung."""
    if not request.path.startswith("/api/"):
        dist_dir = get_frontend_dist_path()
        index_file = os.path.join(dist_dir, "index.html")
        if os.path.exists(index_file):
            return _serve_index_no_cache(dist_dir), 200
    return jsonify({"error": "Endpoint tidak ditemukan.", "path": request.path}), 404


@app.route("/api/health", methods=["GET"])
def health_check():
    """Pemeriksaan status server API dan daftar modul aktif."""
    return jsonify({
        "status": "healthy",
        "service": "Bendahara AI REST API",
        "version": APP_VERSION,
        "modules": ["upload", "laporan", "update"]
    })


@app.route("/api/version", methods=["GET"])
def version_check():
    """Memeriksa versi aplikasi, status changelog, dan panduan pembaruan sistem."""
    import platform
    root_dir = os.path.dirname(BACKEND_DIR)
    upd = get_update_status(is_dev=is_developer_environment())

    return jsonify({
        "current_version": upd.get("active_ui_version", APP_VERSION),
        "app_version": APP_VERSION,
        "app_name": "Bendahara AI Pro",
        "release_channel": "stable",
        "release_date": "2026-11-24",
        "latest_version": upd.get("active_ui_version", APP_VERSION),
        "update_available": False,
        "dist_source": upd.get("dist_source"),
        "dist_source_label": upd.get("dist_source_label"),
        "last_updated_at": upd.get("last_updated_at"),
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
        "features": upd.get("changelog") or [
            "Halaman Update Mandiri (Upload Patch .zip Offline & Cek Update Online)",
            "Tab Halaman Utama Aset / KIB langsung di Navbar",
            "Cetak dokumen SPJ, Perjadin, KIB, Pajak & Penutupan Kas terisolasi (tanpa Web UI)",
            "Sinkronisasi otomatis Belanja Modal (BHM) ke Form Usul KIB",
            "Ekspor Laporan BKU, SPJ Kontrol, Pajak, dan KIB ke Excel & PDF",
            "Pusat Pembaruan Aplikasi Otomatis & Backup Database Terintegrasi",
            "Manajemen Kunci Lisensi Kriptografis HMAC-SHA256 & Bot Telegram Terpadu"
        ],
        "changelog": [
            {
                "version": "2.3.1",
                "date": "2026-12-12",
                "title": "Sistem Auto-Update Online Stabil Tanpa Git / Akun GitHub (Multi-Mirror CDN + SHA-256)",
                "changes": [
                    "Klien tidak perlu install Git atau punya akun GitHub — update online otomatis lewat Server CDN HTTPS (jsDelivr + cadangan Raw HTTPS + GitHub Releases)",
                    "Otomatis mendeteksi koneksi internet dan mengunduh & memasang update stabil dengan verifikasi checksum SHA-256",
                    "Tombol 1-klik 'Cek & Pasang Update Sekarang' + pengaturan Auto-Update Otomatis Saat Online",
                    "Pengembang cukup klik Buat Patch & git push — channel rilis (releases_channel/update.json) otomatis terbit untuk seluruh klien"
                ]
            },
            {
                "version": "2.3.0",
                "date": "2026-12-01",
                "title": "Modul Persediaan Lengkap, Kartu Persediaan, Stock Opname & Import PDF BHP/BHM",
                "changes": [
                    "Halaman Baru Persediaan (/persediaan): Buku Penerimaan, Buku Pengeluaran Akumulasi Bulan 1 s/d 12, dan Rekap Akumulasi Bulanan",
                    "Lampiran Cetak Kartu Persediaan Barang di kolom Aksi, Laporan Gabungan Persediaan BOSP (15 kolom I–XII), dan Berita Acara Stock Opname (Kop Surat Resmi)",
                    "Daftar lengkap 55+ satuan barang (Botol, Kg, Eksemplar, Pak, Rim, Kaleng, dll) dengan deteksi otomatis & dropdown langsung di tabel",
                    "Fitur Import PDF BHP ARKAS di halaman Persediaan dan Import PDF BHM ARKAS di halaman Aset / KIB",
                    "Otomatis menambahkan 12 Kode Rekening BHP dan kode rekening baru ke Master Kode Referensi, serta perbaikan sinkronisasi BHM (BKU) ke KIB"
                ]
            },
            {
                "version": "2.2.0",
                "date": "2026-11-24",
                "title": "Halaman Update Mandiri, Tab Aset/KIB & Cetak Dokumen Terisolasi",
                "changes": [
                    "Penambahan Halaman Update Mandiri (/update) mendukung upload patch .zip offline & cek update online",
                    "Penambahan Tab Utama Aset / KIB (/kib) langsung di Navbar atas",
                    "Perbaikan cetak dokumen resmi menggunakan iframe terisolasi (tanpa Web UI tercetak)",
                    "Header anti-cache otomatis agar halaman terbaru selalu tampil di klien",
                    "Perbaikan skrip build EXE klien (tools/BUAT_PAKET_EXE_KLIEN.bat & BendaharaAI.spec)"
                ]
            },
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


# ==============================================================================
# Endpoint Pembaruan Halaman & Aplikasi (Offline Patch ZIP + Online GitHub/URL)
# ==============================================================================
@app.route("/api/update/status", methods=["GET"])
def update_status_route():
    """Status versi aktif, daftar halaman terdeteksi, keamanan DB/lisensi, dan config URL."""
    return jsonify(get_update_status(is_dev=is_developer_environment())), 200


@app.route("/api/update/config", methods=["POST"])
def update_config_route():
    """Menyimpan URL sumber update online dan status auto-update saat terhubung internet."""
    data = request.get_json(silent=True) or {}
    update_url = data.get("update_url") if "update_url" in data else None
    auto_enabled = data.get("auto_update_enabled") if "auto_update_enabled" in data else None
    res = save_update_config(update_url=update_url, auto_update_enabled=auto_enabled)
    return jsonify(res), 200


@app.route("/api/update/auto-sync", methods=["POST"])
def update_auto_sync_route():
    """
    Sinkronisasi update otomatis saat laptop klien terhubung internet (tanpa Git/GitHub).
    Jika offline, langsung selesai aman tanpa error.
    """
    data = request.get_json(silent=True) or {}
    force_apply = bool(data.get("force_apply", False))
    res = auto_sync_online_update(force_apply=force_apply)
    return jsonify(res), 200


@app.route("/api/update/check", methods=["POST"])
def update_check_route():
    """Memeriksa ketersediaan pembaruan dari URL/GitHub online."""
    data = request.get_json(silent=True) or {}
    custom_url = data.get("update_url")
    res = check_online_update(custom_url=custom_url)
    return jsonify(res), (200 if res.get("success") else 400)


@app.route("/api/update/upload", methods=["POST"])
def update_upload_route():
    """Menerima unggahan file paket pembaruan (.zip) offline dari klien dan langsung menerapkannya."""
    if "file" not in request.files:
        return jsonify({"success": False, "message": "Silakan pilih file paket pembaruan (.zip) terlebih dahulu."}), 400

    up_file = request.files["file"]
    if not up_file or not up_file.filename:
        return jsonify({"success": False, "message": "Nama file kosong."}), 400

    if not up_file.filename.lower().endswith(".zip"):
        return jsonify({"success": False, "message": "Format file harus berupa arsip .zip."}), 400

    import tempfile
    tmp_dir = tempfile.mkdtemp(prefix="bendahara_upload_patch_")
    tmp_zip = os.path.join(tmp_dir, "uploaded_patch.zip")
    try:
        up_file.save(tmp_zip)
        res = apply_ui_update_zip(tmp_zip, source_label=f"Upload Offline ({up_file.filename})")
        return jsonify(res), (200 if res.get("success") else 400)
    finally:
        import shutil
        shutil.rmtree(tmp_dir, ignore_errors=True)


@app.route("/api/update/apply-online", methods=["POST"])
def update_apply_online_route():
    """Mengunduh dan memasang paket update halaman dari URL online (dengan failover multi-mirror & SHA-256)."""
    data = request.get_json(silent=True) or {}
    download_url = (data.get("download_url") or "").strip()
    download_urls = data.get("download_urls") or []
    expected_sha256 = (data.get("sha256") or "").strip() or None
    version = data.get("version")
    changelog = data.get("changelog")

    if not download_url and not download_urls:
        return jsonify({"success": False, "message": "URL unduhan paket update tidak tersedia."}), 400

    res = download_and_apply_online_update(
        download_url=download_url,
        download_urls=download_urls,
        expected_sha256=expected_sha256,
        version=version,
        changelog=changelog
    )
    return jsonify(res), (200 if res.get("success") else 400)


@app.route("/api/update/rollback", methods=["POST"])
def update_rollback_route():
    """Mengembalikan halaman ke versi sebelumnya atau versi bawaan EXE."""
    res = rollback_ui_update()
    return jsonify(res), (200 if res.get("success") else 400)


@app.route("/api/update/build-patch", methods=["POST"])
def update_build_patch_route():
    """Khusus Pemilik/Developer: membuat file ZIP patch update halaman ringan (~300 KB)."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak: Fitur ini hanya untuk Pemilik Aplikasi."}), 403
    data = request.get_json(silent=True) or {}
    try:
        res = create_ui_patch_zip(changelog=data.get("changelog"))
        return jsonify(res), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route("/api/update/download-patch", methods=["GET"])
def update_download_patch_route():
    """Khusus Pemilik/Developer: mengunduh file ZIP patch update halaman terbaru."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak"}), 403
    patch_zip_name = f"BendaharaAI_Update_Halaman_v{APP_VERSION}.zip"
    patch_zip_path = os.path.join(PROJECT_ROOT_DIR, patch_zip_name)
    if not os.path.exists(patch_zip_path):
        try:
            create_ui_patch_zip()
        except Exception as e:
            return jsonify({"success": False, "message": f"Gagal membuat paket patch: {e}"}), 500
    return send_file(patch_zip_path, as_attachment=True, download_name=patch_zip_name)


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
            "message": "Pencadangan database berhasil disimpan!",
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
    """Membuat atau membangun ulang arsip ZIP paket klien bersih (Portable EXE, Patch Ringan, atau Server Linux)."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak: Fitur ini hanya untuk Pemilik Aplikasi."}), 403

    data = request.get_json(silent=True) or {}
    pkg_type = request.args.get("type") or data.get("type", "portable")
    rebuild = bool(data.get("rebuild", False))

    try:
        if pkg_type in ("server", "linux"):
            res = create_clean_server_zip(rebuild_frontend=rebuild)
        elif pkg_type == "patch":
            res = create_clean_patch_zip(rebuild_frontend=rebuild)
        else:
            if rebuild:
                res = rebuild_portable_exe_package()
            else:
                res = create_clean_portable_zip()
        return jsonify(res), 200
    except Exception as e:
        logger.error(f"Gagal membuat paket ({pkg_type}): {e}")
        return jsonify({"success": False, "message": f"Gagal membuat paket: {str(e)}"}), 500


@app.route("/api/export/download-client-package", methods=["GET"])
def export_download_client_package_route():
    """Mengunduh file arsip paket distribusi (Portable EXE, Patch Ringan, atau Server Linux)."""
    if not is_developer_environment():
        return jsonify({"success": False, "message": "Akses Ditolak"}), 403

    pkg_type = request.args.get("type", "portable")

    if pkg_type == "portable":
        zip_path = PORTABLE_ZIP_PATH
    elif pkg_type == "patch":
        zip_path = PATCH_ZIP_PATH
    elif pkg_type in ("server", "linux"):
        zip_path = SERVER_ZIP_PATH
    else:
        zip_path = OUTPUT_ZIP_PATH

    if not os.path.exists(zip_path):
        if pkg_type == "portable":
            try:
                create_clean_portable_zip()
            except Exception as e:
                return jsonify({
                    "success": False,
                    "message": f"Paket Portable belum siap: {e}. Klik 'Bangun Ulang EXE Terbaru' terlebih dahulu."
                }), 404
        elif pkg_type == "patch":
            try:
                create_clean_patch_zip(rebuild_frontend=False)
            except Exception as e:
                return jsonify({"success": False, "message": f"Gagal membuat paket patch: {e}"}), 500
        elif pkg_type in ("server", "linux"):
            try:
                create_clean_server_zip(rebuild_frontend=False)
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


