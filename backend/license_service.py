import os
import sys
import logging
import hmac
import hashlib
import json
import base64
import platform
import subprocess
from datetime import datetime, timedelta
from typing import Optional

logger = logging.getLogger(__name__)

# Direktori backend & path penyimpanan lisensi
if getattr(sys, "frozen", False):
    BACKEND_DIR = os.path.dirname(sys.executable)
else:
    BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))

LICENSE_FILE_PATH = os.path.join(BACKEND_DIR, "license.key")

# Master Signature Secret
DEFAULT_MASTER_SECRET = "BENDAHARA_AI_SUPER_SECRET_KEY_PRO_2026_MASTER_SIGNATURE_99"


def get_master_secret() -> str:
    return os.getenv("BENDAHARA_MASTER_SECRET", DEFAULT_MASTER_SECRET)


def get_current_machine_id() -> str:
    """
    Mendeteksi Hardware Machine ID komputer saat ini.
    Berfungsi di Windows dan Linux secara konsisten.
    """
    raw_identifiers = []
    raw_identifiers.append(platform.node())
    raw_identifiers.append(platform.machine())

    if sys.platform == "win32":
        try:
            bios_cmd = "wmic bios get serialnumber"
            res = subprocess.check_output(bios_cmd, shell=True, stderr=subprocess.DEVNULL).decode().strip()
            lines = [l.strip() for l in res.split("\n") if l.strip() and "SerialNumber" not in l]
            if lines and lines[0] and lines[0].lower() != "to be filled by o.e.m.":
                raw_identifiers.append(lines[0])
        except Exception:
            pass

        try:
            uuid_cmd = "wmic csproduct get uuid"
            res = subprocess.check_output(uuid_cmd, shell=True, stderr=subprocess.DEVNULL).decode().strip()
            lines = [l.strip() for l in res.split("\n") if l.strip() and "UUID" not in l]
            if lines and lines[0]:
                raw_identifiers.append(lines[0])
        except Exception:
            pass
    elif sys.platform.startswith("linux"):
        for path in ["/etc/machine-id", "/var/lib/dbus/machine-id"]:
            if os.path.exists(path):
                try:
                    with open(path, "r") as f:
                        raw_identifiers.append(f.read().strip())
                        break
                except Exception:
                    pass

    seed = "_".join(raw_identifiers) if raw_identifiers else platform.node() + "_BND_ID"
    hash_digest = hashlib.sha256(seed.encode("utf-8")).hexdigest().upper()
    return f"BND-{hash_digest[0:4]}-{hash_digest[4:8]}-{hash_digest[8:12]}"


def verify_license_key(license_key: str, current_machine_id: Optional[str] = None) -> dict:
    """
    Memverifikasi keabsahan Kunci Lisensi terhadap mesin ini.
    """
    if not license_key or not isinstance(license_key, str):
        return {"valid": False, "message": "Kunci lisensi kosong"}

    clean_key = license_key.strip()
    if not clean_key.startswith("LIC-") or "." not in clean_key:
        return {"valid": False, "message": "Format kunci lisensi tidak valid"}

    try:
        secret = get_master_secret()
        parts = clean_key[4:].split(".")
        if len(parts) != 2:
            return {"valid": False, "message": "Struktur lisensi tidak valid"}

        payload_b64, signature = parts[0], parts[1]

        # 1. Validasi Tanda Tangan HMAC-SHA256
        expected_signature = hmac.new(secret.encode(), payload_b64.encode(), hashlib.sha256).hexdigest()[:16].upper()
        if not hmac.compare_digest(signature.upper(), expected_signature):
            return {"valid": False, "message": "Kunci lisensi palsu atau tidak sah"}

        # 2. Decode Payload
        pad_len = 4 - (len(payload_b64) % 4)
        if pad_len < 4:
            payload_b64 += "=" * pad_len
        payload_json = base64.urlsafe_b64decode(payload_b64.encode()).decode()
        payload = json.loads(payload_json)

        target_machine = payload.get("m", "")
        client_name = payload.get("c", "Pengguna Resmi")
        expiry_str = payload.get("e", "PERMANENT")

        # 3. Validasi Hardware Machine ID
        machine_now = (current_machine_id or get_current_machine_id()).strip().upper()
        if target_machine.upper() != machine_now:
            return {
                "valid": False,
                "message": f"Kunci lisensi ini terdaftar untuk mesin ({target_machine}), bukan komputer ini ({machine_now})"
            }

        # 4. Validasi Masa Berlaku
        if expiry_str == "PERMANENT":
            return {
                "valid": True,
                "client_name": client_name,
                "expires_at": "Seumur Hidup (Permanen)",
                "is_permanent": True,
                "days_left": 99999,
                "message": f"Lisensi Aktif Permanen untuk: {client_name}"
            }

        exp_dt = datetime.strptime(expiry_str, "%Y-%m-%d")
        now_dt = datetime.now()
        days_left = (exp_dt - now_dt).days

        if days_left < 0:
            return {
                "valid": False,
                "client_name": client_name,
                "expires_at": expiry_str,
                "is_permanent": False,
                "days_left": 0,
                "message": f"Masa berlaku lisensi telah habis pada tanggal {expiry_str}"
            }

        return {
            "valid": True,
            "client_name": client_name,
            "expires_at": expiry_str,
            "is_permanent": False,
            "days_left": max(0, days_left),
            "message": f"Lisensi Aktif s.d {expiry_str} ({days_left} hari tersisa) untuk: {client_name}"
        }

    except Exception as e:
        return {"valid": False, "message": f"Gagal memverifikasi lisensi: {str(e)}"}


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


def is_developer_environment() -> bool:
    """
    Mendeteksi apakah sistem sedang berjalan di komputer Pemilik / Developer.
    Kriteria Pemilik/Developer:
    1. Terdapat folder rahasia 'license_manager' di root proyek (folder ini otomatis dibuang saat ekspor paket klien).
    2. Atau terdapat variabel lingkungan BENDAHARA_DEV_MODE=true / DEV_MODE=true.
    3. Atau terdapat folder .git di root proyek.
    Jika True, pemilik tidak perlu memasukkan lisensi (Akses Penuh Tanpa Batas).
    """
    root_dir = os.path.dirname(BACKEND_DIR)

    # 1. Cek folder rahasia license_manager
    dev_folder = os.path.join(root_dir, "license_manager")
    if os.path.exists(dev_folder) and os.path.isdir(dev_folder):
        return True

    # 2. Cek variabel lingkungan DEV_MODE
    dev_env = os.getenv("BENDAHARA_DEV_MODE", os.getenv("DEV_MODE", "")).lower()
    if dev_env in ("1", "true", "yes", "on"):
        return True

    # 3. Cek folder repositori Git
    git_folder = os.path.join(root_dir, ".git")
    if os.path.exists(git_folder) and os.path.isdir(git_folder):
        return True

    return False


def check_license_status() -> dict:
    """
    Memeriksa status aktivasi aplikasi saat ini.
    """
    machine_id = get_current_machine_id()

    # Pemilik / Developer Otomatis Teraktivasi Penuh
    if is_developer_environment():
        return {
            "activated": True,
            "machine_id": machine_id,
            "client_name": "Pemilik / Developer (Akses Penuh)",
            "expires_at": "Seumur Hidup (Developer Mode)",
            "days_left": 99999,
            "is_permanent": True,
            "is_dev": True,
            "message": "Mode Pengembang Aktif — Akses penuh tanpa batas lisensi untuk Pemilik."
        }

    stored_key = get_stored_license_key()

    if not stored_key:
        return {
            "activated": False,
            "machine_id": machine_id,
            "client_name": "",
            "expires_at": "",
            "days_left": 0,
            "is_permanent": False,
            "is_dev": False,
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
        "is_dev": False,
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


def generate_client_license(machine_id: str, client_name: str, days_valid: int = 365) -> dict:
    """
    Membuat Kunci Lisensi Kriptografis resmi untuk klien/sekolah.
    Dibatasi ketat hanya dapat dieksekusi di komputer Pemilik / Developer.
    """
    if not is_developer_environment():
        return {
            "success": False,
            "message": "Akses Ditolak: Pembuatan lisensi hanya diizinkan untuk Pemilik / Developer."
        }

    clean_machine = (machine_id or "").strip().upper()
    clean_name = (client_name or "").strip()

    if not clean_machine:
        return {"success": False, "message": "Kode / ID Mesin Klien tidak boleh kosong."}
    if not clean_name:
        return {"success": False, "message": "Nama Klien / Instansi Sekolah tidak boleh kosong."}

    secret = get_master_secret()

    if days_valid > 0:
        exp_dt = datetime.now() + timedelta(days=days_valid)
        expiry_date = exp_dt.strftime("%Y-%m-%d")
        durasi_label = f"{days_valid} Hari (s.d {expiry_date})"
    else:
        expiry_date = "PERMANENT"
        durasi_label = "Seumur Hidup (Permanen / Lifetime)"

    payload = {
        "m": clean_machine,
        "c": clean_name,
        "e": expiry_date,
        "v": "2.0"
    }

    payload_json = json.dumps(payload, separators=(',', ':'), sort_keys=True)
    payload_b64 = base64.urlsafe_b64encode(payload_json.encode()).decode().rstrip("=")

    # Tandatangani menggunakan HMAC-SHA256
    signature = hmac.new(secret.encode(), payload_b64.encode(), hashlib.sha256).hexdigest()[:16].upper()

    license_key = f"LIC-{payload_b64}.{signature}"

    return {
        "success": True,
        "license_key": license_key,
        "client_name": clean_name,
        "machine_id": clean_machine,
        "expires_at": expiry_date,
        "durasi_label": durasi_label,
        "days_valid": days_valid,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "message": f"Kunci Lisensi berhasil diterbitkan untuk {clean_name}!"
    }

