"""
Export Service - Bendahara AI Pro v2.2.0
Menghasilkan paket distribusi bersih (ZIP) yang siap dikirimkan ke Klien/Sekolah atau Server:
1. Paket Portable (.EXE Standalone Windows) - Bebas source code, tidak butuh Python/Node.js.
2. Paket Patch Update Halaman Ringan (.ZIP ~160 KB) - Untuk pembaruan cepat klien v2.2.0+ via menu Update.
3. Paket Server Linux & Docker (Multi-OS) - Siap dijalankan di Ubuntu/Debian/VPS atau via Docker.
Secara ketat membuang folder rahasia 'license_manager/', riwayat '.git', database transaksi lokal, dan file lisensi lama.
"""
import os
import sys
import zipfile
import logging
import subprocess
from datetime import datetime

logger = logging.getLogger(__name__)

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BACKEND_DIR)

try:
    from update_service import APP_VERSION, create_ui_patch_zip, detect_modules_in_dist
except ImportError:
    from backend.update_service import APP_VERSION, create_ui_patch_zip, detect_modules_in_dist

PORTABLE_ZIP_NAME = "BendaharaAI_SiapPakai_Portable.zip"
PORTABLE_ZIP_PATH = os.path.join(ROOT_DIR, PORTABLE_ZIP_NAME)

PATCH_ZIP_NAME = f"BendaharaAI_Update_Halaman_v{APP_VERSION}.zip"
PATCH_ZIP_PATH = os.path.join(ROOT_DIR, PATCH_ZIP_NAME)

SERVER_ZIP_NAME = "BendaharaAI_Server_Linux.zip"
SERVER_ZIP_PATH = os.path.join(ROOT_DIR, SERVER_ZIP_NAME)

OUTPUT_ZIP_NAME = PORTABLE_ZIP_NAME
OUTPUT_ZIP_PATH = PORTABLE_ZIP_PATH
DIST_EXE_DIR = os.path.join(ROOT_DIR, "DIST_PAKET_EXE_KLIEN")


def _file_mtime_str(path: str):
    if not os.path.exists(path):
        return None
    try:
        ts = os.path.getmtime(path)
        return datetime.fromtimestamp(ts).strftime("%Y-%m-%d %H:%M:%S")
    except OSError:
        return None


def ensure_frontend_built(force_rebuild: bool = False) -> bool:
    """Memastikan bahwa bundel frontend produksi (dist) telah dikompilasi."""
    dist_index = os.path.join(ROOT_DIR, "frontend", "dist", "index.html")
    if not force_rebuild and os.path.exists(dist_index):
        return True

    frontend_dir = os.path.join(ROOT_DIR, "frontend")
    logger.info("Membangun frontend dist (npm run build)...")
    try:
        npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
        res = subprocess.run([npm_cmd, "run", "build"], cwd=frontend_dir, capture_output=True, text=True, timeout=180)
        if res.returncode != 0:
            logger.error(f"npm run build gagal: {res.stderr or res.stdout}")
            return False
        return os.path.exists(dist_index)
    except Exception as e:
        logger.warning(f"Gagal mengompilasi frontend otomatis: {e}")
        return False


def rebuild_portable_exe_package() -> dict:
    """
    Menjalankan ulang skrip tools\\BUAT_PAKET_EXE_KLIEN.bat --no-pause secara otomatis
    untuk membangun ulang Frontend Vite + PyInstaller EXE + ZIP Portable + Patch Update Halaman.
    """
    bat_path = os.path.join(ROOT_DIR, "tools", "BUAT_PAKET_EXE_KLIEN.bat")
    if not os.path.exists(bat_path):
        raise FileNotFoundError(
            "Skrip 'tools\\BUAT_PAKET_EXE_KLIEN.bat' tidak ditemukan di direktori proyek."
        )

    if sys.platform != "win32":
        raise RuntimeError("Pembangunan paket EXE Windows hanya dapat dijalankan di komputer Windows.")

    logger.info("Memulai pembangunan ulang paket EXE Portable Klien...")
    proc = subprocess.run(
        ["cmd", "/c", bat_path, "--no-pause"],
        cwd=ROOT_DIR,
        capture_output=True,
        text=True,
        timeout=300
    )

    if proc.returncode != 0 or not os.path.exists(PORTABLE_ZIP_PATH):
        tail = ((proc.stdout or "") + "\n" + (proc.stderr or "")).strip()[-600:]
        raise RuntimeError(f"Proses build EXE gagal (kode {proc.returncode}). Detail: {tail}")

    size_mb = round(os.path.getsize(PORTABLE_ZIP_PATH) / (1024 * 1024), 2)
    return {
        "success": True,
        "type": "portable",
        "version": APP_VERSION,
        "file_name": PORTABLE_ZIP_NAME,
        "size_mb": size_mb,
        "created_at": _file_mtime_str(PORTABLE_ZIP_PATH) or datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "download_url": "/api/export/download-client-package?type=portable",
        "is_compiled": True,
        "message": f"Paket Portable EXE terbaru v{APP_VERSION} ({size_mb} MB) & Patch Ringan berhasil dibangun ulang!"
    }


def create_clean_portable_zip() -> dict:
    """
    Membuat arsip ZIP paket klien standalone portable (.EXE) dari folder DIST_PAKET_EXE_KLIEN.
    Paket ini 100% BEBAS DARI SOURCE CODE .py dan .jsx serta bebas database/lisensi lokal.
    """
    if not os.path.exists(DIST_EXE_DIR):
        raise FileNotFoundError(
            "Folder build 'DIST_PAKET_EXE_KLIEN' belum tersedia. "
            "Klik tombol 'Bangun Ulang EXE Terbaru' atau jalankan 'tools\\BUAT_PAKET_EXE_KLIEN.bat'."
        )

    forbidden_exts = {".jsx", ".pyc", ".pyo", ".log"}
    forbidden_names = {
        "license.key", ".env.master", ".git", "license_manager",
        "bendahara.db", "bendahara.db-wal", "bendahara.db-shm",
        "laporan_referensi.db", "laporan_referensi.db-wal", "laporan_referensi.db-shm",
        "ui_update"
    }

    try:
        with zipfile.ZipFile(PORTABLE_ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zip_out:
            for root, dirs, files in os.walk(DIST_EXE_DIR):
                dirs[:] = [d for d in dirs if d not in forbidden_names]
                for file in files:
                    if file in forbidden_names:
                        continue
                    if any(file.endswith(ext) for ext in forbidden_exts):
                        continue
                    # Jangan sertakan .py mentah di luar _internal
                    if file.endswith(".py") and "_internal" not in root:
                        continue

                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, DIST_EXE_DIR).replace("\\", "/")
                    zip_out.write(full_path, arcname=rel_path)

        size_bytes = os.path.getsize(PORTABLE_ZIP_PATH)
        size_mb = round(size_bytes / (1024 * 1024), 2)

        return {
            "success": True,
            "type": "portable",
            "version": APP_VERSION,
            "file_name": PORTABLE_ZIP_NAME,
            "size_mb": size_mb,
            "created_at": _file_mtime_str(PORTABLE_ZIP_PATH) or datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "download_url": "/api/export/download-client-package?type=portable",
            "is_compiled": True,
            "message": f"Paket Portable Bersih '{PORTABLE_ZIP_NAME}' ({size_mb} MB) berhasil dikemas!"
        }
    except Exception as e:
        logger.error(f"Gagal mengemas paket portable: {e}")
        raise e


def create_clean_patch_zip(rebuild_frontend: bool = True) -> dict:
    """
    Membuat paket Patch Update Halaman ringan (~160 KB) dari frontend/dist terbaru.
    """
    if rebuild_frontend:
        ok = ensure_frontend_built(force_rebuild=True)
        if not ok:
            # Fallback jika npm build gagal namun frontend/dist sudah ada
            if not os.path.exists(os.path.join(ROOT_DIR, "frontend", "dist", "index.html")):
                raise RuntimeError("Gagal membangun frontend/dist sebelum mengemas patch.")

    res = create_ui_patch_zip()
    res["type"] = "patch"
    res["size_mb"] = round(res.get("size_kb", 0) / 1024, 3)
    res["created_at"] = _file_mtime_str(PATCH_ZIP_PATH) or datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    res["download_url"] = "/api/export/download-client-package?type=patch"
    return res


def _resolve_optional_file(filename: str):
    """Mencari file pendukung di root, folder tools/, atau old_backup/."""
    for folder in (ROOT_DIR, os.path.join(ROOT_DIR, "tools"), os.path.join(ROOT_DIR, "old_backup")):
        cand = os.path.join(folder, filename)
        if os.path.isfile(cand):
            return cand
    return None


def create_clean_server_zip(rebuild_frontend: bool = False) -> dict:
    """
    Membuat arsip ZIP paket server bersih untuk Linux / VPS / Cloud / Docker.
    Menyertakan backend/ terbaru (termasuk update_service.py), frontend/dist terbaru,
    skrip tools/, dan konfigurasi Docker/Linux bila tersedia.
    """
    ensure_frontend_built(force_rebuild=rebuild_frontend)

    root_files_to_include = [
        "app.py",
        "UPDATE_APLIKASI.bat",
        "README.md",
        ".gitattributes",
        "Dockerfile",
        ".dockerignore",
        "docker-compose.yml",
        "docker-entrypoint.sh",
        "PETUNJUK_INSTALASI_DAN_AKTIVASI.txt",
        "start_linux.sh",
        "start_windows.bat",
    ]

    tools_files_to_include = [
        "launcher.py",
        "INSTALASI_PERTAMA_KALI.bat",
        "JALANKAN_APLIKASI.bat",
        "PULIHKAN_APLIKASI_DARI_CRASH.bat",
        "BACKUP_DATABASE.bat",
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
        PATCH_ZIP_NAME,
        SERVER_ZIP_NAME
    }
    forbidden_extensions = {".pyc", ".pyo", ".log"}

    try:
        with zipfile.ZipFile(SERVER_ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zip_out:
            # 1. File Root & Docker/Linux (otomatis cari di root / tools / old_backup)
            for fname in root_files_to_include:
                fpath = _resolve_optional_file(fname)
                if fpath:
                    if fname.endswith(".sh") or fname == "docker-entrypoint.sh":
                        with open(fpath, "rb") as sf:
                            sdata = sf.read().replace(b"\r\n", b"\n")
                        info = zipfile.ZipInfo(fname)
                        info.external_attr = 0o755 << 16
                        zip_out.writestr(info, sdata)
                    else:
                        zip_out.write(fpath, arcname=fname)

            # 1b. File tools/ penting (launcher.py, BACKUP_DATABASE.bat, dll.)
            for fname in tools_files_to_include:
                fpath = _resolve_optional_file(fname)
                if fpath:
                    zip_out.write(fpath, arcname=f"tools/{fname}")
                    if fname == "launcher.py":
                        zip_out.write(fpath, arcname="launcher.py")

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
            "version": APP_VERSION,
            "file_name": SERVER_ZIP_NAME,
            "size_mb": size_mb,
            "created_at": _file_mtime_str(SERVER_ZIP_PATH) or datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "download_url": "/api/export/download-client-package?type=server",
            "is_compiled": False,
            "message": f"Paket Server Linux '{SERVER_ZIP_NAME}' ({size_mb} MB) siap dipasang di VPS / Docker!"
        }
    except Exception as e:
        logger.error(f"Gagal membuat arsip paket server Linux: {e}")
        raise e


def get_export_status() -> dict:
    """Mengembalikan status kesiapan seluruh paket distribusi (Portable EXE, Patch UI Ringan, Server Linux)."""
    portable_exists = os.path.exists(PORTABLE_ZIP_PATH)
    portable_size_mb = round(os.path.getsize(PORTABLE_ZIP_PATH) / (1024 * 1024), 2) if portable_exists else 0.0

    patch_exists = os.path.exists(PATCH_ZIP_PATH)
    patch_size_kb = round(os.path.getsize(PATCH_ZIP_PATH) / 1024, 1) if patch_exists else 0.0

    server_exists = os.path.exists(SERVER_ZIP_PATH)
    server_size_mb = round(os.path.getsize(SERVER_ZIP_PATH) / (1024 * 1024), 2) if server_exists else 0.0

    # Cek kelengkapan 7 modul terbaru di dalam paket EXE saat ini
    exe_dist_path = os.path.join(DIST_EXE_DIR, "BendaharaAI", "_internal", "frontend", "dist")
    dev_dist_path = os.path.join(ROOT_DIR, "frontend", "dist")
    exe_modules = detect_modules_in_dist(exe_dist_path) if os.path.isdir(exe_dist_path) else []
    dev_modules = detect_modules_in_dist(dev_dist_path) if os.path.isdir(dev_dist_path) else []

    return {
        "success": True,
        "version": APP_VERSION,
        "exe_modules": exe_modules,
        "dev_modules": dev_modules,
        "exe_all_modules_ok": bool(exe_modules) and all(m.get("available") for m in exe_modules),
        "packages": {
            "portable": {
                "name": PORTABLE_ZIP_NAME,
                "exists": portable_exists,
                "size_mb": portable_size_mb,
                "updated_at": _file_mtime_str(PORTABLE_ZIP_PATH),
                "download_url": "/api/export/download-client-package?type=portable",
                "is_recommended": True,
                "target_os": "Windows (Laptop / PC Klien)",
                "security": "100% Bebas Source Code (Binary Standalone .EXE)",
                "client_requirements": "Tanpa perlu install Python atau Node.js"
            },
            "patch": {
                "name": PATCH_ZIP_NAME,
                "exists": patch_exists,
                "size_kb": patch_size_kb,
                "size_mb": round(patch_size_kb / 1024, 3),
                "updated_at": _file_mtime_str(PATCH_ZIP_PATH),
                "download_url": "/api/export/download-client-package?type=patch",
                "is_recommended": True,
                "target_os": "Semua Klien Bendahara AI v2.2.0+",
                "security": "Hanya Aset Halaman Web (Database & Lisensi Klien 100% Aman)",
                "client_requirements": "Upload lewat menu Update di dalam aplikasi klien"
            },
            "server": {
                "name": SERVER_ZIP_NAME,
                "exists": server_exists,
                "size_mb": server_size_mb,
                "updated_at": _file_mtime_str(SERVER_ZIP_PATH),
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
