"""
License Engine - Modul Kriptografi & Pengelolaan Lisensi Bendahara AI
Menangani pembuatan Machine ID, pembuatan Kunci Lisensi (HMAC-SHA256), dan verifikasi keabsahan lisensi.
"""
import os
import sys
import hmac
import hashlib
import json
import base64
import platform
import subprocess
from datetime import datetime, timedelta
from typing import Optional, Dict, Any

# Kunci Rahasia Utama (Gantilah string ini jika ingin membuat master key sendiri yang unik)
DEFAULT_MASTER_SECRET = "BENDAHARA_AI_SUPER_SECRET_KEY_PRO_2026_MASTER_SIGNATURE_99"


def get_master_secret() -> str:
    """Mengambil master secret dari environment variable atau default."""
    return os.getenv("BENDAHARA_MASTER_SECRET", DEFAULT_MASTER_SECRET)


def get_hardware_machine_id() -> str:
    """
    Menghasilkan ID unik mesin/komputer (Machine ID) berdasarkan nomor seri CPU / Motherboard / OS.
    Berfungsi di Windows dan Linux secara konsisten.
    """
    raw_identifiers = []

    # 1. Identitas Sistem Dasar
    raw_identifiers.append(platform.node())
    raw_identifiers.append(platform.machine())

    # 2. Windows-specific hardware IDs
    if sys.platform == "win32":
        try:
            # Serial Number BIOS / Motherboard
            bios_cmd = "wmic bios get serialnumber"
            res = subprocess.check_output(bios_cmd, shell=True, stderr=subprocess.DEVNULL).decode().strip()
            lines = [l.strip() for l in res.split("\n") if l.strip() and "SerialNumber" not in l]
            if lines and lines[0] and lines[0].lower() != "to be filled by o.e.m.":
                raw_identifiers.append(lines[0])
        except Exception:
            pass

        try:
            # UUID Motherboard / Komputer
            uuid_cmd = "wmic csproduct get uuid"
            res = subprocess.check_output(uuid_cmd, shell=True, stderr=subprocess.DEVNULL).decode().strip()
            lines = [l.strip() for l in res.split("\n") if l.strip() and "UUID" not in l]
            if lines and lines[0]:
                raw_identifiers.append(lines[0])
        except Exception:
            pass

    # 3. Linux-specific machine ID
    elif sys.platform.startswith("linux"):
        for path in ["/etc/machine-id", "/var/lib/dbus/machine-id"]:
            if os.path.exists(path):
                try:
                    with open(path, "r") as f:
                        raw_identifiers.append(f.read().strip())
                        break
                except Exception:
                    pass

    # Jika hardware query tidak mengembalikan apa-apa, gunakan fallback node name
    seed = "_".join(raw_identifiers) if raw_identifiers else platform.node() + "_BND_ID"
    
    # Hash ke format BND-XXXX-YYYY-ZZZZ yang mudah dibaca
    hash_digest = hashlib.sha256(seed.encode("utf-8")).hexdigest().upper()
    return f"BND-{hash_digest[0:4]}-{hash_digest[4:8]}-{hash_digest[8:12]}"


def generate_license_key(machine_id: str, client_name: str, days_valid: int = 0, custom_secret: Optional[str] = None) -> str:
    """
    Membuat Kunci Lisensi Kriptografis berbasis HMAC-SHA256.
    
    Parameter:
    - machine_id: Kode Mesin Klien (Contoh: 'BND-882A-91FC-102C')
    - client_name: Nama Sekolah / Instansi (Contoh: 'SDN 1 Merdeka')
    - days_valid: Jumlah hari aktif (0 = Lisensi Permanen / Seumur Hidup)
    """
    secret = custom_secret or get_master_secret()
    machine_clean = machine_id.strip().upper()
    client_clean = client_name.strip()

    if days_valid > 0:
        expiry_date = (datetime.now() + timedelta(days=days_valid)).strftime("%Y-%m-%d")
    else:
        expiry_date = "PERMANENT"

    payload = {
        "m": machine_clean,
        "c": client_clean,
        "e": expiry_date,
        "v": "2.0"
    }

    payload_json = json.dumps(payload, separators=(',', ':'), sort_keys=True)
    payload_b64 = base64.urlsafe_b64encode(payload_json.encode()).decode().rstrip("=")

    # Tandatangani dengan HMAC-SHA256
    signature = hmac.new(secret.encode(), payload_b64.encode(), hashlib.sha256).hexdigest()[:16].upper()

    # Format Kunci: LIC-[PAYLOAD_B64].[SIGNATURE]
    return f"LIC-{payload_b64}.{signature}"


def verify_license_key(license_key: str, current_machine_id: Optional[str] = None, custom_secret: Optional[str] = None) -> Dict[str, Any]:
    """
    Memverifikasi keabsahan Kunci Lisensi pada mesin saat ini.
    
    Mengembalikan dict:
    {
        "valid": bool,
        "client_name": str,
        "expires_at": str,
        "is_permanent": bool,
        "days_left": int,
        "message": str
    }
    """
    if not license_key or not isinstance(license_key, str):
        return {"valid": False, "message": "Kunci lisensi kosong"}

    clean_key = license_key.strip()
    if not clean_key.startswith("LIC-") or "." not in clean_key:
        return {"valid": False, "message": "Format kunci lisensi tidak valid"}

    try:
        secret = custom_secret or get_master_secret()
        parts = clean_key[4:].split(".")
        if len(parts) != 2:
            return {"valid": False, "message": "Struktur lisensi tidak valid"}

        payload_b64, signature = parts[0], parts[1]

        # 1. Validasi Tanda Tangan HMAC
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
        machine_now = (current_machine_id or get_hardware_machine_id()).strip().upper()
        if target_machine.upper() != machine_now:
            return {
                "valid": False,
                "message": f"Kunci lisensi ini milik komputer lain ({target_machine}), bukan komputer ini ({machine_now})"
            }

        # 4. Validasi Masa Berlaku (Expiry Date)
        if expiry_str == "PERMANENT":
            return {
                "valid": True,
                "client_name": client_name,
                "expires_at": "Seumur Hidup (Permanen)",
                "is_permanent": True,
                "days_left": 99999,
                "message": f"Lisensi Aktif Permanen atas nama: {client_name}"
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
                "message": f"Lisensi telah berakhir pada tanggal {expiry_str}"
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
        return {"valid": False, "message": f"Gagal membaca lisensi: {str(e)}"}
