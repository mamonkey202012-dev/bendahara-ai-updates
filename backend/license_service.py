"""
Backend License Service - Menghubungkan Backend API dengan Mesin Validasi Lisensi.
"""
import os
import sys
import logging

logger = logging.getLogger(__name__)

# Direktori backend & root
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BACKEND_DIR)
LICENSE_FILE_PATH = os.path.join(BACKEND_DIR, "license.key")

# Tambahkan root directory ke sys.path agar license_manager dapat diimpor
for p in [ROOT_DIR, os.path.join(ROOT_DIR, "license_manager")]:
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from license_manager.license_engine import (
        get_hardware_machine_id,
        verify_license_key,
        generate_license_key
    )
except ImportError:
    # Fallback jika folder license_manager tidak disertakan di paket produksi biner
    try:
        from license_engine import (
            get_hardware_machine_id,
            verify_license_key,
            generate_license_key
        )
    except ImportError:
        logger.error("Modul license_engine tidak ditemukan!")


def get_current_machine_id() -> str:
    """Mengembalikan Machine ID hardware saat ini."""
    try:
        return get_hardware_machine_id()
    except Exception as e:
        logger.error(f"Gagal mendeteksi Machine ID: {e}")
        return "BND-UNKNOWN-HOST"


def get_stored_license_key() -> str:
    """Membaca kunci lisensi dari file backend/license.key jika ada."""
    if os.path.exists(LICENSE_FILE_PATH):
        try:
            with open(LICENSE_FILE_PATH, "r", encoding="utf-8") as f:
                return f.read().strip()
        except Exception as e:
            logger.error(f"Gagal membaca file license.key: {e}")
    return ""


def save_license_key(key: str) -> bool:
    """Menyimpan kunci lisensi ke file backend/license.key."""
    try:
        with open(LICENSE_FILE_PATH, "w", encoding="utf-8") as f:
            f.write(key.strip())
        return True
    except Exception as e:
        logger.error(f"Gagal menyimpan license.key: {e}")
        return False


def check_license_status() -> dict:
    """
    Memeriksa status aktivasi aplikasi saat ini.
    """
    machine_id = get_current_machine_id()
    stored_key = get_stored_license_key()

    if not stored_key:
        return {
            "activated": False,
            "machine_id": machine_id,
            "client_name": "",
            "expires_at": "",
            "days_left": 0,
            "is_permanent": False,
            "message": "Aplikasi belum diaktivasi. Masukkan Kunci Lisensi resmi."
        }

    verification = verify_license_key(stored_key, machine_id)
    return {
        "activated": verification.get("valid", False),
        "machine_id": machine_id,
        "client_name": verification.get("client_name", ""),
        "expires_at": verification.get("expires_at", ""),
        "days_left": verification.get("days_left", 0),
        "is_permanent": verification.get("is_permanent", False),
        "message": verification.get("message", "")
    }


def activate_system(license_key: str) -> dict:
    """
    Menguji dan mengaktifkan kunci lisensi yang dimasukkan pengguna.
    """
    machine_id = get_current_machine_id()
    verification = verify_license_key(license_key, machine_id)

    if not verification.get("valid", False):
        return {
            "success": False,
            "message": verification.get("message", "Kunci lisensi tidak valid.")
        }

    if save_license_key(license_key):
        return {
            "success": True,
            "client_name": verification.get("client_name", ""),
            "expires_at": verification.get("expires_at", ""),
            "message": "Aktivasi berhasil! Aplikasi siap digunakan."
        }
    else:
        return {
            "success": False,
            "message": "Gagal menyimpan file lisensi ke sistem."
        }
