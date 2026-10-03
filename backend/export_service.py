"""
Export Service - Bendahara AI Pro
Menghasilkan paket distribusi bersih (ZIP) yang siap dikirimkan ke Klien/Sekolah atau Server:
1. Paket Portable (.EXE Standalone Windows) - Bebas source code, tidak butuh Python/Node.js.
2. Paket Server Linux & Docker (Multi-OS) - Siap dijalankan di Ubuntu/Debian/VPS atau via Docker.
Secara ketat membuang folder rahasia 'license_manager/', riwayat '.git', database transaksi lokal, dan file lisensi lama.
"""
import os
import sys
import zipfile
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BACKEND_DIR)

PORTABLE_ZIP_NAME = "BendaharaAI_SiapPakai_Portable.zip"
PORTABLE_ZIP_PATH = os.path.join(ROOT_DIR, PORTABLE_ZIP_NAME)

SERVER_ZIP_NAME = "BendaharaAI_Server_Linux.zip"
SERVER_ZIP_PATH = os.path.join(ROOT_DIR, SERVER_ZIP_NAME)

OUTPUT_ZIP_NAME = PORTABLE_ZIP_NAME
OUTPUT_ZIP_PATH = PORTABLE_ZIP_PATH
DIST_EXE_DIR = os.path.join(ROOT_DIR, "DIST_PAKET_EXE_KLIEN")


def ensure_frontend_built() -> bool:
    """Memastikan bahwa bundel frontend produksi (dist) telah dikompilasi."""
    dist_index = os.path.join(ROOT_DIR, "frontend", "dist", "index.html")
    if os.path.exists(dist_index):
        return True

    frontend_dir = os.path.join(ROOT_DIR, "frontend")
    logger.info("Membangun frontend dist terlebih dahulu...")
    try:
        npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
        import subprocess
        subprocess.run([npm_cmd, "run", "build"], cwd=frontend_dir, capture_output=True, text=True, timeout=120)
        return os.path.exists(dist_index)
    except Exception as e:
        logger.warning(f"Gagal mengompilasi frontend otomatis: {e}")
        return False


def create_clean_portable_zip() -> dict:
    """
    Membuat arsip ZIP paket klien standalone portable (.EXE).
    Paket ini 100% BEBAS DARI SOURCE CODE .py dan .jsx (hanya binary compiled).
    Klien Windows tidak perlu install Python atau Node.js dan tidak bisa mengintip kode sumber.
    """
    if not os.path.exists(DIST_EXE_DIR):
        raise FileNotFoundError(
            "Folder build 'DIST_PAKET_EXE_KLIEN' belum tersedia. "
            "Silakan jalankan 'BUAT_PAKET_EXE_KLIEN.bat' terlebih dahulu di server pengembang."
        )

    forbidden_exts = {".py", ".jsx", ".pyc", ".pyo", ".git", ".log"}
    forbidden_names = {"license.key", ".env.master", ".git", "license_manager"}

    try:
        with zipfile.ZipFile(PORTABLE_ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zip_out:
            for root, dirs, files in os.walk(DIST_EXE_DIR):
                dirs[:] = [d for d in dirs if d not in forbidden_names]
                for file in files:
                    if file in forbidden_names:
                        continue
                    if any(file.endswith(ext) for ext in forbidden_exts):
                        continue

                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, DIST_EXE_DIR).replace("\\", "/")
                    zip_out.write(full_path, arcname=rel_path)

        size_bytes = os.path.getsize(PORTABLE_ZIP_PATH)
        size_mb = round(size_bytes / (1024 * 1024), 2)

        return {
            "success": True,
            "type": "portable",
            "file_name": PORTABLE_ZIP_NAME,
            "size_mb": size_mb,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "download_url": "/api/export/download-client-package?type=portable",
            "is_compiled": True,
            "message": f"Paket Portable Bersih '{PORTABLE_ZIP_NAME}' ({size_mb} MB) berhasil dikemas!"
        }
    except Exception as e:
        logger.error(f"Gagal mengemas paket portable: {e}")
        raise e


def create_clean_server_zip() -> dict:
    """
    Membuat arsip ZIP paket server bersih untuk Linux / VPS / Cloud / Docker.
    Menyertakan start_linux.sh, docker-compose.yml, Dockerfile, backend/,
    dan bundel frontend/dist hasil kompilasi agar server Linux tidak butuh Node.js.
    """
    ensure_frontend_built()

    root_files_to_include = [
        "app.py",
        "launcher.py",
        "Dockerfile",
        ".dockerignore",
        "docker-compose.yml",
        "docker-entrypoint.sh",
        "README.md",
        "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt",
        "start_linux.sh",
        "start_windows.bat",
        "INSTALASI_PERTAMA_KALI.bat",
        "JALANKAN_APLIKASI.bat",
        "PULIHKAN_APLIKASI_DARI_CRASH.bat",
        "BACKUP_DATABASE.bat",
        ".gitattributes"
    ]

    forbidden_backend_dirs = {"__pycache__", ".pytest_cache", "venv", ".venv"}
    forbidden_frontend_dirs = {"node_modules", ".git", "src"}
    forbidden_files = {
        "license.key",
        ".env",
        ".env.master",
        "bendahara.db",
        "bendahara.db-wal",
        "bendahara.db-shm",
        "laporan_referensi.db",
        "laporan_referensi.db-wal",
        "laporan_referensi.db-shm",
        PORTABLE_ZIP_NAME,
        SERVER_ZIP_NAME
    }
    forbidden_extensions = {".pyc", ".pyo", ".log"}

    try:
        with zipfile.ZipFile(SERVER_ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zip_out:
            # 1. File Root
            for fname in root_files_to_include:
                fpath = os.path.join(ROOT_DIR, fname)
                if os.path.exists(fpath):
                    # Khusus script shell, pastikan line ending LF
                    if fname.endswith(".sh") or fname == "docker-entrypoint.sh":
                        with open(fpath, "rb") as sf:
                            sdata = sf.read().replace(b"\r\n", b"\n")
                        info = zipfile.ZipInfo(fname)
                        info.external_attr = 0o755 << 16  # Izin eksekusi Linux (chmod +x)
                        zip_out.writestr(info, sdata)
                    else:
                        zip_out.write(fpath, arcname=fname)

            # 2. Direktori backend
            backend_src = os.path.join(ROOT_DIR, "backend")
            for root, dirs, files in os.walk(backend_src):
                dirs[:] = [d for d in dirs if d not in forbidden_backend_dirs]
                for file in files:
                    if file in forbidden_files or any(file.endswith(ext) for ext in forbidden_extensions):
                        continue
                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, ROOT_DIR).replace("\\", "/")
                    zip_out.write(full_path, arcname=rel_path)

            # 3. Direktori frontend/dist (dashboard web siap saji tanpa perlu Node.js di server)
            frontend_dist_src = os.path.join(ROOT_DIR, "frontend", "dist")
            if os.path.exists(frontend_dist_src):
                for root, dirs, files in os.walk(frontend_dist_src):
                    dirs[:] = [d for d in dirs if d not in forbidden_frontend_dirs]
                    for file in files:
                        full_path = os.path.join(root, file)
                        rel_path = os.path.relpath(full_path, ROOT_DIR).replace("\\", "/")
                        zip_out.write(full_path, arcname=rel_path)

        size_bytes = os.path.getsize(SERVER_ZIP_PATH)
        size_mb = round(size_bytes / (1024 * 1024), 2)

        return {
            "success": True,
            "type": "server",
            "file_name": SERVER_ZIP_NAME,
            "size_mb": size_mb,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "download_url": "/api/export/download-client-package?type=server",
            "is_compiled": False,
            "message": f"Paket Server Linux '{SERVER_ZIP_NAME}' ({size_mb} MB) siap dipasang di VPS / Docker!"
        }
    except Exception as e:
        logger.error(f"Gagal membuat arsip paket server Linux: {e}")
        raise e


def get_export_status() -> dict:
    """Mengembalikan status kesiapan paket distribusi (Portable Windows & Server Linux)."""
    portable_exists = os.path.exists(PORTABLE_ZIP_PATH)
    portable_size_mb = 0.0
    if portable_exists:
        try:
            portable_size_mb = round(os.path.getsize(PORTABLE_ZIP_PATH) / (1024 * 1024), 2)
        except OSError:
            pass

    server_exists = os.path.exists(SERVER_ZIP_PATH)
    server_size_mb = 0.0
    if server_exists:
        try:
            server_size_mb = round(os.path.getsize(SERVER_ZIP_PATH) / (1024 * 1024), 2)
        except OSError:
            pass

    return {
        "success": True,
        "packages": {
            "portable": {
                "name": PORTABLE_ZIP_NAME,
                "exists": portable_exists,
                "size_mb": portable_size_mb,
                "download_url": "/api/export/download-client-package?type=portable",
                "is_recommended": True,
                "target_os": "Windows (Laptop / PC Klien)",
                "security": "100% Bebas Source Code (Binary Standalone .EXE)",
                "client_requirements": "Tanpa perlu install Python atau Node.js"
            },
            "server": {
                "name": SERVER_ZIP_NAME,
                "exists": server_exists,
                "size_mb": server_size_mb,
                "download_url": "/api/export/download-client-package?type=server",
                "is_recommended": False,
                "target_os": "Linux / VPS / Docker / Cloud Server",
                "security": "Clean Runtime (Bebas .git & license_manager)",
                "client_requirements": "Python 3 atau Docker (Frontend sudah pre-built dist)"
            }
        }
    }


def create_clean_client_zip() -> dict:
    """Fallback kompatibilitas."""
    return create_clean_portable_zip()
