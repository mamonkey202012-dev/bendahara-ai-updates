"""
Export Service - Bendahara AI Pro
Menghasilkan paket distribusi bersih (ZIP) yang siap dikirimkan ke Klien/Sekolah.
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
OUTPUT_ZIP_NAME = "BendaharaAI_SiapPakai.zip"
OUTPUT_ZIP_PATH = os.path.join(ROOT_DIR, OUTPUT_ZIP_NAME)
PORTABLE_ZIP_NAME = "BendaharaAI_SiapPakai_Portable.zip"
PORTABLE_ZIP_PATH = os.path.join(ROOT_DIR, PORTABLE_ZIP_NAME)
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
    Klien tidak perlu install Python atau Node.js dan tidak bisa mengintip kode sumber.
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
                # Filter out forbidden folders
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
            "message": f"Paket Portable Bersih '{PORTABLE_ZIP_NAME}' ({size_mb} MB) berhasil dikemas tanpa source code!"
        }
    except Exception as e:
        logger.error(f"Gagal mengemas paket portable: {e}")
        raise e


def get_export_status() -> dict:
    """Mengembalikan status kesiapan paket distribusi klien (Portable dan Standar)."""
    portable_exists = os.path.exists(PORTABLE_ZIP_PATH)
    portable_size_mb = 0.0
    if portable_exists:
        try:
            portable_size_mb = round(os.path.getsize(PORTABLE_ZIP_PATH) / (1024 * 1024), 2)
        except OSError:
            pass

    standard_exists = os.path.exists(OUTPUT_ZIP_PATH)
    standard_size_mb = 0.0
    if standard_exists:
        try:
            standard_size_mb = round(os.path.getsize(OUTPUT_ZIP_PATH) / (1024 * 1024), 2)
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
                "security": "100% Bebas Source Code (Binary Standalone .EXE)",
                "client_requirements": "Tanpa perlu install Python atau Node.js"
            },
            "standard": {
                "name": OUTPUT_ZIP_NAME,
                "exists": standard_exists,
                "size_mb": standard_size_mb,
                "download_url": "/api/export/download-client-package?type=standard",
                "is_recommended": False,
                "security": "Berisi Script Source Code",
                "client_requirements": "Membutuhkan instalasi Python di komputer klien"
            }
        }
    }


def create_clean_client_zip() -> dict:
    """
    Membuat arsip ZIP paket klien mandiri yang bersih (versi script).
    Menyertakan bundel frontend/dist agar klien tidak perlu Node.js.
    """
    ensure_frontend_built()

    # File root yang wajib disertakan
    root_files_to_include = [
        "app.py",
        "Dockerfile",
        ".dockerignore",
        "docker-compose.yml",
        "docker-entrypoint.sh",
        "README.md",
        "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt",
        "start_windows.bat",
        "start_linux.sh",
        "INSTALASI_PERTAMA_KALI.bat",
        "JALANKAN_APLIKASI.bat",
        "PULIHKAN_APLIKASI_DARI_CRASH.bat",
        "BACKUP_DATABASE.bat",
    ]

    # Folder backend yang diabaikan
    forbidden_backend_dirs = {
        "__pycache__",
        ".pytest_cache",
        "venv",
        ".venv"
    }

    # Folder frontend yang diabaikan (dist HARUS disertakan)
    forbidden_frontend_dirs = {
        "node_modules",
        ".git"
    }

    # File yang dilarang keras disertakan demi privasi & keamanan lisensi
    forbidden_files = {
        "license.key",
        ".env",
        ".env.backup",
        ".env.production",
        "bendahara.db",
        "bendahara.db-wal",
        "bendahara.db-shm",
        "laporan_referensi.db",
        "laporan_referensi.db-wal",
        "laporan_referensi.db-shm",
        "BendaharaAI_SiapPakai.zip",
        "BendaharaAI_SiapPakai_Portable.zip"
    }

    forbidden_extensions = {".pyc", ".pyo", ".pyd", ".log"}

    try:
        with zipfile.ZipFile(OUTPUT_ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zip_out:
            # 1. Tulis file root
            for fname in root_files_to_include:
                fpath = os.path.join(ROOT_DIR, fname)
                if os.path.exists(fpath):
                    zip_out.write(fpath, arcname=fname)

            # 2. Tulis direktori backend
            backend_src = os.path.join(ROOT_DIR, "backend")
            for root, dirs, files in os.walk(backend_src):
                dirs[:] = [d for d in dirs if d not in forbidden_backend_dirs]
                for file in files:
                    if file in forbidden_files:
                        continue
                    if any(file.endswith(ext) for ext in forbidden_extensions):
                        continue
                    
                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, ROOT_DIR).replace("\\", "/")
                    zip_out.write(full_path, arcname=rel_path)

            # 3. Tulis direktori frontend (termasuk dist hasil build)
            frontend_src = os.path.join(ROOT_DIR, "frontend")
            for root, dirs, files in os.walk(frontend_src):
                dirs[:] = [d for d in dirs if d not in forbidden_frontend_dirs]
                for file in files:
                    if file in forbidden_files:
                        continue
                    if any(file.endswith(ext) for ext in forbidden_extensions):
                        continue
                    
                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, ROOT_DIR).replace("\\", "/")
                    zip_out.write(full_path, arcname=rel_path)

        # Hitung ukuran file
        size_bytes = os.path.getsize(OUTPUT_ZIP_PATH)
        size_mb = round(size_bytes / (1024 * 1024), 2)

        return {
            "success": True,
            "type": "standard",
            "file_name": OUTPUT_ZIP_NAME,
            "size_mb": size_mb,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "download_url": "/api/export/download-client-package?type=standard",
            "is_compiled": False,
            "message": f"Paket Klien '{OUTPUT_ZIP_NAME}' ({size_mb} MB) berhasil dibuat dan siap diunduh!"
        }

    except Exception as e:
        logger.error(f"Gagal membuat file ZIP paket klien: {e}")
        raise e
