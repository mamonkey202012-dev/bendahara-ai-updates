"""
Update Service - Bendahara AI Pro
Mengelola pembaruan halaman/antarmuka (UI Patch) klien secara:
1. Offline: Upload file paket patch (.zip) langsung dari Halaman Update di browser klien.
2. Online: Cek & unduh otomatis dari GitHub Releases, URL Manifest JSON, atau Direct ZIP URL.

Seluruh file penting klien (bendahara.db, laporan_referensi.db, license.key, .env)
DIJAMIN 100% AMAN dan tidak pernah ditimpa atau dihapus selama proses pembaruan.
"""
import os
import re
import sys
import ssl
import json
import time
import shutil
import hashlib
import zipfile
import tempfile
import logging
import urllib.request
import urllib.error
from datetime import datetime
from typing import Optional, Tuple, Dict, Any, List

logger = logging.getLogger(__name__)

APP_VERSION = "2.3.2"
DEFAULT_GITHUB_REPO = "mamonkey202012-dev/bendahara-ai-updates"
DEFAULT_CHANNEL_BRANCH = "main"

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT_DIR = os.path.dirname(BACKEND_DIR)
RELEASES_CHANNEL_DIR = os.path.join(PROJECT_ROOT_DIR, "releases_channel")

# Direktori runtime persisten tempat data klien (db, license, ui_update) disimpan
if getattr(sys, "frozen", False):
    RUNTIME_DIR = os.path.dirname(sys.executable)
else:
    RUNTIME_DIR = PROJECT_ROOT_DIR

UI_UPDATE_ROOT = os.path.join(RUNTIME_DIR, "ui_update")
UI_UPDATE_DIST = os.path.join(UI_UPDATE_ROOT, "dist")
UI_UPDATE_BACKUP = os.path.join(UI_UPDATE_ROOT, "backup_prev")
UI_UPDATE_META_FILE = os.path.join(UI_UPDATE_ROOT, "update_meta.json")
UPDATE_CONFIG_FILE = os.path.join(UI_UPDATE_ROOT, "update_config.json")

# Ekstensi statis frontend yang aman diekstrak ke ui_update/dist
ALLOWED_WEB_EXTENSIONS = {
    ".html", ".htm", ".js", ".mjs", ".cjs", ".css", ".map",
    ".json", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".ico",
    ".woff", ".woff2", ".ttf", ".eot", ".otf", ".txt", ".webmanifest"
}

# File terlarang yang tidak boleh pernah ditimpa oleh paket update UI
FORBIDDEN_FILENAMES = {
    "bendahara.db", "bendahara.db-wal", "bendahara.db-shm",
    "laporan_referensi.db", "laporan_referensi.db-wal", "laporan_referensi.db-shm",
    "license.key", ".env", ".env.master"
}

MAX_UPDATE_ZIP_BYTES = 160 * 1024 * 1024  # 160 MB (mendukung patch kecil maupun ZIP full portable)


def get_active_frontend_dist() -> Tuple[str, str]:
    """
    Mengembalikan (dist_path, source_label) berdasarkan urutan prioritas:
    - Pada mode EXE klien (frozen): ui_update/dist selalu prioritas #1 agar patch klien langsung aktif.
    - Pada mode Developer (non-frozen): jika frontend/dist lebih baru dari ui_update/dist (habis npm run build),
      otomatis pakai frontend/dist terbaru agar tidak tertimpa cache uji coba patch lama.
    """
    ui_index = os.path.join(UI_UPDATE_DIST, "index.html")
    dev_dist = os.path.join(PROJECT_ROOT_DIR, "frontend", "dist")
    dev_index = os.path.join(dev_dist, "index.html")

    if getattr(sys, "frozen", False):
        if os.path.exists(ui_index):
            return UI_UPDATE_DIST, "patch_update"

        exe_dir = os.path.dirname(sys.executable)
        external_dist = os.path.join(exe_dir, "frontend", "dist")
        if os.path.exists(os.path.join(external_dist, "index.html")):
            return external_dist, "external_dist"

        if hasattr(sys, "_MEIPASS"):
            meipass_dist = os.path.join(getattr(sys, "_MEIPASS"), "frontend", "dist")
            if os.path.exists(os.path.join(meipass_dist, "index.html")):
                return meipass_dist, "bundled_exe"

        internal_dist = os.path.join(exe_dir, "_internal", "frontend", "dist")
        if os.path.exists(os.path.join(internal_dist, "index.html")):
            return internal_dist, "bundled_exe"

        return dev_dist, "dev_dist"

    # Mode Developer (non-frozen): prioritaskan yang paling baru antara frontend/dist dan ui_update/dist
    if os.path.exists(ui_index):
        if not os.path.exists(dev_index) or os.path.getmtime(ui_index) > os.path.getmtime(dev_index):
            return UI_UPDATE_DIST, "patch_update"

    return dev_dist, "dev_dist"


def _read_json(path: str, default: Any = None) -> Any:
    if not os.path.exists(path):
        return default
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def _write_json(path: str, payload: Any) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def get_saved_update_url() -> str:
    cfg = _read_json(UPDATE_CONFIG_FILE, {}) or {}
    saved = (cfg.get("update_url") or "").strip()
    if saved:
        return saved
    env_url = (os.getenv("UPDATE_SOURCE_URL") or "").strip()
    if env_url:
        return env_url
    return DEFAULT_GITHUB_REPO


def get_auto_update_enabled() -> bool:
    """Default True agar klien otomatis mendapat update stabil saat terhubung internet."""
    cfg = _read_json(UPDATE_CONFIG_FILE, {}) or {}
    if "auto_update_enabled" in cfg:
        return bool(cfg["auto_update_enabled"])
    return True


def save_update_config(update_url: Optional[str] = None, auto_update_enabled: Optional[bool] = None) -> Dict[str, Any]:
    cfg = _read_json(UPDATE_CONFIG_FILE, {}) or {}
    if update_url is not None:
        cfg["update_url"] = (update_url or "").strip()
    if auto_update_enabled is not None:
        cfg["auto_update_enabled"] = bool(auto_update_enabled)
    cfg["updated_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    _write_json(UPDATE_CONFIG_FILE, cfg)
    return {
        "success": True,
        "update_url": get_saved_update_url(),
        "auto_update_enabled": get_auto_update_enabled(),
        "message": "Pengaturan pembaruan otomatis berhasil disimpan."
    }


def detect_modules_in_dist(dist_path: str) -> list:
    """
    Memindai bundle JS aktif di dist_path untuk memastikan halaman & fitur apa saja
    yang benar-benar terpasang dan aktif di sisi klien saat ini.
    """
    checks = [
        ("upload", "Kas & Upload BKU", "Kas & Upload"),
        ("laporan", "Laporan Realisasi & SPJ", "Laporan & SPJ"),
        ("usul_kib", "Modul Aset / Usulan KIB + Import PDF BHM", "Import PDF BHM"),
        ("persediaan", "Persediaan BHP, Kartu, Gabungan BOSP & Stock Opname", "BERITA ACARA INVENTARISASI BARANG PERSEDIAAN"),
        ("import_pdf_bhp", "Import PDF BHP ARKAS (Persediaan)", "Import PDF BHP"),
        ("pajak", "Rekap Pajak & NTPN", "Rekap Pajak"),
        ("penutupan_kas", "Register Penutupan Kas & Berita Acara", "Register Penutupan Kas"),
        ("isolated_print", "Cetak Dokumen Bersih (Tanpa Web UI)", "bendahara-isolated-print-frame"),
        ("update_page", "Halaman Update Mandiri", "Pusat Pembaruan Halaman"),
    ]

    bundle_text = ""
    assets_dir = os.path.join(dist_path, "assets")
    if os.path.isdir(assets_dir):
        for fname in sorted(os.listdir(assets_dir)):
            if fname.endswith(".js"):
                try:
                    with open(os.path.join(assets_dir, fname), "r", encoding="utf-8", errors="ignore") as f:
                        bundle_text += f.read()
                except Exception:
                    pass

    results = []
    for mod_id, label, needle in checks:
        results.append({
            "id": mod_id,
            "label": label,
            "available": needle in bundle_text
        })
    return results


def _get_protected_files_status() -> list:
    """Menampilkan status keamanan database & file lisensi klien."""
    base_dir = RUNTIME_DIR if getattr(sys, "frozen", False) else BACKEND_DIR
    candidates = [
        ("bendahara.db", "Database Transaksi BKU", os.path.join(base_dir, "bendahara.db")),
        ("laporan_referensi.db", "Database Referensi, SPJ & KIB",
         os.path.join(base_dir, "laporan_referensi.db") if getattr(sys, "frozen", False)
         else os.path.join(BACKEND_DIR, "laporan", "laporan_referensi.db")),
        ("license.key", "Lisensi Aktivasi Perangkat", os.path.join(base_dir, "license.key")),
        (".env", "Konfigurasi & Token Telegram", os.path.join(base_dir, ".env")),
    ]
    out = []
    for key, label, path in candidates:
        exists = os.path.exists(path)
        size_kb = round(os.path.getsize(path) / 1024, 1) if exists else 0
        out.append({
            "name": key,
            "label": label,
            "exists": exists,
            "size_kb": size_kb,
            "protected": True
        })
    return out


def get_update_status(is_dev: bool = False) -> Dict[str, Any]:
    """Mengembalikan informasi lengkap versi aktif, sumber bundle, halaman aktif, dan status patch."""
    dist_path, dist_source = get_active_frontend_dist()
    meta = _read_json(UI_UPDATE_META_FILE, {}) or {}

    has_patch = dist_source == "patch_update"
    can_rollback = has_patch or os.path.exists(os.path.join(UI_UPDATE_BACKUP, "index.html"))

    active_ui_version = meta.get("version") if has_patch and meta.get("version") else APP_VERSION

    # Info file patch developer jika sudah pernah dibuat
    patch_zip_name = f"BendaharaAI_Update_Halaman_v{APP_VERSION}.zip"
    patch_zip_path = os.path.join(PROJECT_ROOT_DIR, patch_zip_name)
    dev_patch_exists = os.path.exists(patch_zip_path)
    dev_patch_size_kb = round(os.path.getsize(patch_zip_path) / 1024, 1) if dev_patch_exists else 0

    return {
        "success": True,
        "app_version": APP_VERSION,
        "active_ui_version": active_ui_version,
        "dist_source": dist_source,
        "dist_source_label": {
            "patch_update": "Patch Update Aktif (ui_update)",
            "external_dist": "Folder Frontend Eksternal",
            "bundled_exe": "Bawaan Aplikasi EXE",
            "dev_dist": "Build Development"
        }.get(dist_source, dist_source),
        "has_patch": has_patch,
        "can_rollback": can_rollback,
        "last_updated_at": meta.get("applied_at") if has_patch else None,
        "patch_source": meta.get("source") if has_patch else None,
        "changelog": meta.get("changelog") or [
            "Halaman Baru Persediaan BHP Lengkap (Buku Penerimaan, Pengeluaran Akumulasi Bln 1–12, Rekap Akumulasi)",
            "Cetak Lampiran Kartu Persediaan Barang, Laporan Gabungan Persediaan BOSP, & Berita Acara Stock Opname",
            "Daftar Lengkap 55+ Satuan Barang Otomatis & Master 12 Kode Rekening Persediaan BHP",
            "Import PDF BHP ARKAS langsung di Halaman Persediaan & Import PDF BHM ARKAS langsung di Halaman Aset/KIB",
            "Perbaikan Sinkronisasi BHM (BKU) ke Usulan KIB & cetak dokumen bersih tanpa Web UI"
        ],
        "saved_update_url": get_saved_update_url(),
        "auto_update_enabled": get_auto_update_enabled(),
        "is_frozen_client": bool(getattr(sys, "frozen", False)),
        "default_github_repo": DEFAULT_GITHUB_REPO,
        "detected_modules": detect_modules_in_dist(dist_path),
        "protected_files": _get_protected_files_status(),
        "is_dev": is_dev,
        "dev_patch": {
            "file_name": patch_zip_name,
            "exists": dev_patch_exists,
            "size_kb": dev_patch_size_kb,
            "channel_ready": os.path.exists(os.path.join(RELEASES_CHANNEL_DIR, "update.json"))
        } if is_dev else None
    }


def _find_dist_root_in_extracted_dir(extract_root: str) -> Optional[str]:
    """
    Mencari folder yang berisi index.html + assets/ di dalam folder hasil ekstrak ZIP.
    Mendukung berbagai struktur ZIP:
    - index.html langsung di root ZIP
    - dist/index.html
    - frontend/dist/index.html
    - BendaharaAI/_internal/frontend/dist/index.html (ZIP full portable!)
    """
    candidates = []
    for root, dirs, files in os.walk(extract_root):
        if "index.html" in files:
            has_assets = os.path.isdir(os.path.join(root, "assets"))
            depth = root.replace(extract_root, "").count(os.sep)
            # Prioritaskan folder yang memiliki sub-folder assets/ dan kedalaman paling ringkas
            candidates.append((0 if has_assets else 1, depth, root))
    if not candidates:
        return None
    candidates.sort()
    return candidates[0][2]


def apply_ui_update_zip(
    zip_path: str,
    source_label: str = "Upload Manual (.zip)",
    version_override: Optional[str] = None,
    changelog_override: Optional[list] = None
) -> Dict[str, Any]:
    """
    Memvalidasi dan menerapkan paket pembaruan halaman (.zip) ke ui_update/dist.
    Database & lisensi klien sama sekali tidak disentuh.
    """
    if not os.path.exists(zip_path):
        return {"success": False, "message": "File ZIP pembaruan tidak ditemukan."}

    if os.path.getsize(zip_path) > MAX_UPDATE_ZIP_BYTES:
        return {"success": False, "message": "Ukuran file ZIP melebihi batas maksimum (160 MB)."}

    if not zipfile.is_zipfile(zip_path):
        return {"success": False, "message": "File yang dipilih bukan arsip .zip yang valid."}

    temp_dir = tempfile.mkdtemp(prefix="bendahara_ui_patch_")
    try:
        extract_dir = os.path.join(temp_dir, "extracted")
        os.makedirs(extract_dir, exist_ok=True)

        # 1. Ekstrak aman dengan proteksi Zip-Slip
        with zipfile.ZipFile(zip_path, "r") as zf:
            for member in zf.infolist():
                if member.is_dir():
                    continue
                norm_name = member.filename.replace("\\", "/").lstrip("/")
                if ".." in norm_name.split("/") or norm_name.startswith("/"):
                    return {"success": False, "message": "Arsip ZIP ditolak karena mengandung path tidak aman."}

                base_name = os.path.basename(norm_name).lower()
                if base_name in FORBIDDEN_FILENAMES:
                    continue

                ext = os.path.splitext(base_name)[1].lower()
                if ext not in ALLOWED_WEB_EXTENSIONS:
                    continue

                target_path = os.path.join(extract_dir, *norm_name.split("/"))
                os.makedirs(os.path.dirname(target_path), exist_ok=True)
                with zf.open(member, "r") as src, open(target_path, "wb") as dst:
                    shutil.copyfileobj(src, dst)

        # 2. Cari folder dist yang valid (berisi index.html)
        found_dist = _find_dist_root_in_extracted_dir(extract_dir)
        if not found_dist:
            return {
                "success": False,
                "message": "File ZIP tidak berisi halaman web (index.html tidak ditemukan). Pastikan mengunggah file Patch Update Halaman atau Paket Portable resmi."
            }

        # Baca patch_info.json bila tersedia di dalam ZIP
        patch_info = {}
        for info_cand in [
            os.path.join(found_dist, "patch_info.json"),
            os.path.join(extract_dir, "patch_info.json")
        ]:
            if os.path.exists(info_cand):
                patch_info = _read_json(info_cand, {}) or {}
                break

        # Hitung jumlah file web yang akan diterapkan
        staged_dist = os.path.join(temp_dir, "staged_dist")
        shutil.copytree(found_dist, staged_dist)
        file_count = sum(len(files) for _, _, files in os.walk(staged_dist))
        if file_count == 0 or not os.path.exists(os.path.join(staged_dist, "index.html")):
            return {"success": False, "message": "Paket update tidak memiliki aset halaman yang valid."}

        # 3. Backup patch sebelumnya (jika ada) & swap ke ui_update/dist
        os.makedirs(UI_UPDATE_ROOT, exist_ok=True)
        if os.path.exists(UI_UPDATE_DIST):
            if os.path.exists(UI_UPDATE_BACKUP):
                shutil.rmtree(UI_UPDATE_BACKUP, ignore_errors=True)
            shutil.move(UI_UPDATE_DIST, UI_UPDATE_BACKUP)

        shutil.move(staged_dist, UI_UPDATE_DIST)

        # 4. Simpan metadata update
        applied_version = (
            version_override
            or patch_info.get("version")
            or f"{APP_VERSION}-patch-{datetime.now().strftime('%Y%m%d.%H%M')}"
        )
        applied_changelog = changelog_override or patch_info.get("changelog") or [
            f"Pembaruan halaman diterapkan dari: {source_label}"
        ]
        meta = {
            "version": applied_version,
            "applied_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "source": source_label,
            "file_count": file_count,
            "changelog": applied_changelog
        }
        _write_json(UI_UPDATE_META_FILE, meta)

        return {
            "success": True,
            "version": applied_version,
            "file_count": file_count,
            "detected_modules": detect_modules_in_dist(UI_UPDATE_DIST),
            "message": f"Pembaruan halaman (v{applied_version}, {file_count} file) berhasil dipasang! Database & lisensi Anda tetap aman. Memuat ulang halaman..."
        }
    except Exception as e:
        logger.error(f"Gagal menerapkan update UI: {e}")
        return {"success": False, "message": f"Gagal menerapkan pembaruan: {str(e)}"}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)


def rollback_ui_update() -> Dict[str, Any]:
    """Mengembalikan tampilan ke patch sebelumnya atau kembali ke versi bawaan EXE."""
    try:
        if os.path.exists(UI_UPDATE_BACKUP) and os.path.exists(os.path.join(UI_UPDATE_BACKUP, "index.html")):
            if os.path.exists(UI_UPDATE_DIST):
                shutil.rmtree(UI_UPDATE_DIST, ignore_errors=True)
            shutil.move(UI_UPDATE_BACKUP, UI_UPDATE_DIST)
            meta = _read_json(UI_UPDATE_META_FILE, {}) or {}
            meta["version"] = f"{APP_VERSION} (Rollback)"
            meta["applied_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            meta["source"] = "Pemulihan Backup Sebelumnya"
            _write_json(UI_UPDATE_META_FILE, meta)
            return {
                "success": True,
                "message": "Berhasil mengembalikan halaman ke versi patch sebelumnya."
            }

        if os.path.exists(UI_UPDATE_DIST):
            shutil.rmtree(UI_UPDATE_DIST, ignore_errors=True)
        if os.path.exists(UI_UPDATE_META_FILE):
            os.remove(UI_UPDATE_META_FILE)

        return {
            "success": True,
            "message": "Berhasil mengembalikan seluruh halaman ke versi bawaan aplikasi (EXE)."
        }
    except Exception as e:
        logger.error(f"Gagal melakukan rollback UI: {e}")
        return {"success": False, "message": f"Gagal melakukan rollback: {str(e)}"}


def _parse_version_tuple(v: str) -> tuple:
    nums = re.findall(r"\d+", str(v or "0"))
    return tuple(int(n) for n in nums[:4]) if nums else (0,)


def _normalize_github_repo(url_or_repo: str) -> Optional[str]:
    text = (url_or_repo or "").strip().rstrip("/")
    if not text:
        return None
    if re.match(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", text):
        return text
    m = re.match(r"^https?://github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+?)(?:\.git|/releases.*)?$", text, re.I)
    if m:
        return m.group(1)
    return None


def _build_ssl_context() -> ssl.SSLContext:
    """Membangun konteks SSL standar dengan fallback aman untuk Windows lama."""
    try:
        return ssl.create_default_context()
    except Exception:
        return ssl._create_unverified_context()


def _compute_sha256(file_path: str) -> str:
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest().lower()


def _append_cache_bust(url: str) -> str:
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}_t={int(time.time())}"


def _http_get_json(url: str, timeout: int = 12) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": f"BendaharaAI-Updater/{APP_VERSION}",
            "Accept": "application/vnd.github+json, application/json",
            "Cache-Control": "no-cache"
        }
    )
    with urllib.request.urlopen(req, timeout=timeout, context=_build_ssl_context()) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _normalize_download_url(url: str) -> str:
    """
    Menormalkan URL unduhan termasuk konversi otomatis link share Google Drive:
      https://drive.google.com/file/d/<ID>/view?usp=sharing
      -> https://drive.google.com/uc?export=download&id=<ID>
    """
    clean = (url or "").strip()
    m_gd = re.search(r"drive\.google\.com/file/d/([A-Za-z0-9_-]+)", clean)
    if m_gd:
        return f"https://drive.google.com/uc?export=download&id={m_gd.group(1)}"
    m_gd2 = re.search(r"drive\.google\.com/open\?id=([A-Za-z0-9_-]+)", clean)
    if m_gd2:
        return f"https://drive.google.com/uc?export=download&id={m_gd2.group(1)}"
    return clean


def _build_cdn_manifest_mirrors(gh_repo: str) -> List[Tuple[str, str]]:
    """
    Daftar mirror HTTPS publik (TANPA perlu Git & TANPA perlu login GitHub di laptop klien):
    Mendukung baik struktur 'update.json' di root repo rilis publik maupun 'releases_channel/update.json'.
    """
    if "updates" in (gh_repo or "").lower():
        return [
            (
                "Server CDN Resmi (jsDelivr)",
                f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/update.json"
            ),
            (
                "Server Cadangan HTTPS (Raw)",
                f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/update.json"
            ),
            (
                "Server CDN Channel (jsDelivr)",
                f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/releases_channel/update.json"
            ),
            (
                "Server Cadangan Channel (Raw)",
                f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/releases_channel/update.json"
            ),
        ]
    return [
        (
            "Server CDN Resmi (jsDelivr)",
            f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/releases_channel/update.json"
        ),
        (
            "Server Cadangan HTTPS (Raw)",
            f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/releases_channel/update.json"
        ),
        (
            "Server CDN Root (jsDelivr)",
            f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/update.json"
        ),
        (
            "Server Cadangan Root (Raw)",
            f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/update.json"
        ),
    ]


def _build_cdn_zip_mirrors(gh_repo: str) -> List[str]:
    if "updates" in (gh_repo or "").lower():
        return [
            f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/latest_ui_patch.zip",
            f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/latest_ui_patch.zip",
            f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/releases_channel/latest_ui_patch.zip",
            f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/releases_channel/latest_ui_patch.zip",
        ]
    return [
        f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/releases_channel/latest_ui_patch.zip",
        f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/releases_channel/latest_ui_patch.zip",
        f"https://cdn.jsdelivr.net/gh/{gh_repo}@{DEFAULT_CHANNEL_BRANCH}/latest_ui_patch.zip",
        f"https://raw.githubusercontent.com/{gh_repo}/{DEFAULT_CHANNEL_BRANCH}/latest_ui_patch.zip",
    ]


def _format_manifest_response(
    manifest: dict,
    current_ver: str,
    source_type: str,
    mirror_label: str,
    fallback_urls: Optional[List[str]] = None
) -> Dict[str, Any]:
    latest_ver = str(manifest.get("version") or manifest.get("latest_version") or APP_VERSION).lstrip("vV").strip()
    raw_urls = []
    if isinstance(manifest.get("download_urls"), list):
        raw_urls.extend([str(u).strip() for u in manifest.get("download_urls") if str(u).strip()])
    primary_dl = (manifest.get("download_url") or manifest.get("zip_url") or "").strip()
    if primary_dl and primary_dl not in raw_urls:
        raw_urls.insert(0, primary_dl)
    for fu in (fallback_urls or []):
        if fu and fu not in raw_urls:
            raw_urls.append(fu)

    dl_url = raw_urls[0] if raw_urls else ""
    sha256_expected = str(manifest.get("sha256") or "").strip().lower()
    changelog = manifest.get("changelog") or manifest.get("notes") or []
    if isinstance(changelog, str):
        changelog = [line.strip() for line in changelog.splitlines() if line.strip()]
    is_newer = _parse_version_tuple(latest_ver) > _parse_version_tuple(current_ver)
    size_kb = manifest.get("size_kb") or 0
    asset_name = manifest.get("file_name") or f"BendaharaAI_Update_Halaman_v{latest_ver}.zip"

    return {
        "success": True,
        "internet_connected": True,
        "source_type": source_type,
        "mirror_used": mirror_label,
        "current_version": current_ver,
        "latest_version": latest_ver,
        "update_available": bool(dl_url) and is_newer,
        "has_downloadable_asset": bool(dl_url),
        "asset_name": asset_name,
        "asset_size_kb": size_kb,
        "asset_size_mb": round(float(size_kb) / 1024.0, 2) if size_kb else 0,
        "download_url": dl_url,
        "download_urls": raw_urls,
        "sha256": sha256_expected,
        "min_exe_version": str(manifest.get("min_exe_version") or "").strip(),
        "released_at": manifest.get("released_at") or manifest.get("date") or "",
        "changelog": changelog,
        "message": (
            f"Tersedia pembaruan baru v{latest_ver} ({asset_name}) dari {mirror_label}!"
            if (is_newer and dl_url)
            else f"Aplikasi sudah menggunakan versi stabil terbaru (v{current_ver}). Anda tetap dapat memasang ulang jika diperlukan."
        )
    }


def check_online_update(custom_url: Optional[str] = None, timeout: int = 12) -> Dict[str, Any]:
    """
    Memeriksa ketersediaan pembaruan online TANPA perlu Git / GitHub terpasang di laptop klien.
    Urutan failover otomatis untuk repositori default:
      1. Server CDN Resmi (jsDelivr HTTPS) -> releases_channel/update.json (cepat & tanpa rate-limit)
      2. Server Cadangan Raw HTTPS -> releases_channel/update.json
      3. GitHub Releases API (cadangan jika merilis via Releases)
    Juga mendukung URL Manifest JSON kustom (server pribadi) maupun URL langsung file .zip.
    """
    source_url = (custom_url or get_saved_update_url() or "").strip()
    if not source_url:
        source_url = DEFAULT_GITHUB_REPO

    status = get_update_status()
    current_ver = status.get("active_ui_version", APP_VERSION)

    # 1. Direct ZIP URL atau Link Share Google Drive
    norm_source = _normalize_download_url(source_url)
    if (
        (norm_source.lower().endswith(".zip") or "drive.google.com/uc?export=download" in norm_source.lower())
        and norm_source.lower().startswith(("http://", "https://"))
    ):
        return {
            "success": True,
            "internet_connected": True,
            "source_type": "direct_zip",
            "mirror_used": "Google Drive HTTPS" if "drive.google.com" in norm_source.lower() else "Direct HTTPS ZIP",
            "current_version": current_ver,
            "latest_version": "Paket ZIP Langsung",
            "update_available": True,
            "has_downloadable_asset": True,
            "download_url": norm_source,
            "download_urls": [norm_source],
            "sha256": "",
            "released_at": datetime.now().strftime("%Y-%m-%d"),
            "changelog": ["Mengunduh langsung paket pembaruan halaman dari URL publik."],
            "message": "Link paket pembaruan siap diunduh dan diterapkan."
        }

    # 2. Repositori / Channel Resmi -> Multi-Mirror CDN HTTPS (Zero Git, Zero Login!)
    gh_repo = _normalize_github_repo(source_url)
    if gh_repo:
        mirror_errors = []
        zip_fallbacks = _build_cdn_zip_mirrors(gh_repo)

        # Tier 1 & Tier 2: Coba CDN jsDelivr & Raw HTTPS releases_channel/update.json
        for mirror_label, manifest_url in _build_cdn_manifest_mirrors(gh_repo):
            try:
                manifest = _http_get_json(_append_cache_bust(manifest_url), timeout=timeout)
                if isinstance(manifest, dict) and (manifest.get("version") or manifest.get("download_url") or manifest.get("download_urls")):
                    return _format_manifest_response(
                        manifest=manifest,
                        current_ver=current_ver,
                        source_type="cdn_channel",
                        mirror_label=mirror_label,
                        fallback_urls=zip_fallbacks
                    )
            except urllib.error.HTTPError as e:
                mirror_errors.append(f"{mirror_label}: HTTP {e.code}")
            except Exception as e:
                mirror_errors.append(f"{mirror_label}: {str(e)}")

        # Tier 3: Fallback ke GitHub Releases API (jika channel belum ada tapi Releases sudah dibuat)
        api_url = f"https://api.github.com/repos/{gh_repo}/releases/latest"
        try:
            release = _http_get_json(api_url, timeout=timeout)
            tag = (release.get("tag_name") or release.get("name") or "").lstrip("vV").strip() or APP_VERSION
            assets = release.get("assets") or []
            zip_assets = [a for a in assets if str(a.get("name", "")).lower().endswith(".zip")]
            chosen_asset = None
            for a in zip_assets:
                lname = a.get("name", "").lower()
                if "update" in lname or "patch" in lname or "halaman" in lname:
                    chosen_asset = a
                    break
            if not chosen_asset and zip_assets:
                chosen_asset = zip_assets[0]

            download_url = chosen_asset.get("browser_download_url", "") if chosen_asset else ""
            asset_name = chosen_asset.get("name", "") if chosen_asset else ""
            asset_size_mb = round((chosen_asset.get("size", 0) or 0) / (1024 * 1024), 2) if chosen_asset else 0
            body_lines = [line.strip("-*• ").strip() for line in (release.get("body") or "").splitlines() if line.strip()]
            is_newer = _parse_version_tuple(tag) > _parse_version_tuple(current_ver)

            return {
                "success": True,
                "internet_connected": True,
                "source_type": "github_release",
                "mirror_used": "GitHub Releases HTTPS",
                "repo": gh_repo,
                "current_version": current_ver,
                "latest_version": tag,
                "update_available": bool(download_url) and is_newer,
                "has_downloadable_asset": bool(download_url),
                "asset_name": asset_name,
                "asset_size_mb": asset_size_mb,
                "download_url": download_url,
                "download_urls": [download_url] if download_url else [],
                "sha256": "",
                "release_url": release.get("html_url", f"https://github.com/{gh_repo}/releases"),
                "released_at": (release.get("published_at") or "")[:10],
                "changelog": body_lines[:10] if body_lines else [f"Rilis resmi versi {tag}"],
                "message": (
                    f"Tersedia versi baru v{tag} ({asset_name})!"
                    if (is_newer and download_url)
                    else f"Aplikasi sudah menggunakan versi terbaru (v{current_ver})."
                )
            }
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return {
                    "success": False,
                    "internet_connected": True,
                    "source_type": "cdn_channel",
                    "current_version": current_ver,
                    "latest_version": current_ver,
                    "update_available": False,
                    "has_downloadable_asset": False,
                    "download_url": "",
                    "download_urls": [],
                    "changelog": [],
                    "message": (
                        f"Sumber update '{gh_repo}' tidak dapat diakses publik (HTTP 404 — repositori bersifat Private atau belum memiliki channel publik). "
                        "Gunakan URL server update publik (update.json / Google Drive / repo rilis publik khusus tanpa source code) atau gunakan Upload Patch .zip offline."
                    )
                }
            mirror_errors.append(f"GitHub Releases: HTTP {e.code}")
        except Exception as e:
            mirror_errors.append(f"GitHub Releases: {str(e)}")

        return {
            "success": False,
            "internet_connected": False,
            "message": "Tidak dapat terhubung ke server update online (cek koneksi internet). Aplikasi tetap berjalan normal dalam mode offline.",
            "details": mirror_errors
        }

    # 3. Custom Manifest JSON URL (Server Pribadi / VPS / Cloudflare / Hosting Sekolah)
    if source_url.lower().startswith(("http://", "https://")):
        try:
            manifest = _http_get_json(_append_cache_bust(source_url), timeout=timeout)
        except Exception as e:
            return {
                "success": False,
                "internet_connected": False,
                "message": f"Gagal membaca server update ({source_url}): {str(e)}"
            }
        return _format_manifest_response(
            manifest=manifest,
            current_ver=current_ver,
            source_type="manifest_json",
            mirror_label="Server Update Kustom"
        )

    return {
        "success": False,
        "internet_connected": False,
        "message": "Format URL tidak dikenali. Gunakan channel resmi, URL manifest .json, atau URL langsung file .zip."
    }


def download_and_apply_online_update(
    download_url: str,
    version: Optional[str] = None,
    changelog: Optional[list] = None,
    download_urls: Optional[List[str]] = None,
    expected_sha256: Optional[str] = None
) -> Dict[str, Any]:
    """
    Mengunduh paket ZIP pembaruan secara stabil dengan:
    - Failover otomatis antar beberapa mirror HTTPS (jsDelivr CDN -> Raw HTTPS -> Custom URL)
    - Verifikasi integritas SHA-256 sebelum dipasang (mencegah file korup/putus koneksi)
    - Pemasangan atomik ke ui_update/dist (database & lisensi klien 100% aman)
    """
    candidates = []
    for u in ([download_url] + list(download_urls or [])):
        cu = _normalize_download_url(u)
        if cu.lower().startswith(("http://", "https://")) and cu not in candidates:
            candidates.append(cu)

    if not candidates:
        return {"success": False, "message": "URL unduhan paket update tidak valid."}

    temp_dir = tempfile.mkdtemp(prefix="bendahara_dl_update_")
    temp_zip = os.path.join(temp_dir, "update_package.zip")
    errors = []
    downloaded_from = None
    ssl_ctx = _build_ssl_context()

    try:
        for idx, url in enumerate(candidates):
            try:
                req = urllib.request.Request(
                    _append_cache_bust(url),
                    headers={
                        "User-Agent": f"BendaharaAI-Updater/{APP_VERSION}",
                        "Cache-Control": "no-cache"
                    }
                )
                total_bytes = 0
                with urllib.request.urlopen(req, timeout=45, context=ssl_ctx) as resp, open(temp_zip, "wb") as out_f:
                    while True:
                        chunk = resp.read(65536)
                        if not chunk:
                            break
                        total_bytes += len(chunk)
                        if total_bytes > MAX_UPDATE_ZIP_BYTES:
                            raise ValueError("File unduhan terlalu besar (> 160 MB).")
                        out_f.write(chunk)

                if total_bytes < 512 or not zipfile.is_zipfile(temp_zip):
                    raise ValueError("File yang terunduh bukan arsip ZIP yang valid.")

                # Verifikasi SHA-256 jika tersedia di manifest
                if expected_sha256:
                    actual_hash = _compute_sha256(temp_zip)
                    if actual_hash != expected_sha256.strip().lower():
                        raise ValueError(
                            f"Verifikasi SHA-256 tidak cocok (diharapkan {expected_sha256[:12]}..., diterima {actual_hash[:12]}...)."
                        )

                downloaded_from = url
                break
            except Exception as e:
                errors.append(f"Mirror {idx + 1}: {str(e)}")
                logger.warning(f"Mirror update #{idx + 1} gagal ({url}): {e}")
                continue

        if not downloaded_from:
            return {
                "success": False,
                "message": "Gagal mengunduh paket pembaruan dari seluruh server mirror. Periksa koneksi internet Anda.",
                "details": errors
            }

        res = apply_ui_update_zip(
            temp_zip,
            source_label=f"Update Online Stabil ({downloaded_from.split('/')[2]})",
            version_override=version,
            changelog_override=changelog
        )
        if res.get("success"):
            res["mirror_used"] = downloaded_from
            res["sha256_verified"] = bool(expected_sha256)
        return res
    except Exception as e:
        logger.error(f"Gagal mengunduh update online: {e}")
        return {"success": False, "message": f"Gagal mengunduh paket pembaruan online: {str(e)}"}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)


def auto_sync_online_update(force_apply: bool = False) -> Dict[str, Any]:
    """
    Pemeriksaan & penerapan pembaruan otomatis saat aplikasi terhubung ke internet.
    - Cepat & aman untuk mode offline (timeout singkat 6 detik, gagal diam-diam tanpa error).
    - Pada versi klien (frozen EXE) atau jika force_apply=True: otomatis mengunduh & memasang
      patch terbaru jika tersedia dan auto_update_enabled=True, sehingga langsung siap dipakai!
    - Pada mode Developer (non-frozen) tanpa force_apply: hanya memeriksa versi tanpa menimpa
      folder pengembangan lokal.
    """
    check_res = check_online_update(timeout=6)
    if not check_res.get("success"):
        return {
            "success": True,
            "online": False,
            "status": "offline",
            "needs_reload": False,
            "message": "Mode offline — menggunakan versi lokal."
        }

    if not check_res.get("update_available") and not force_apply:
        return {
            "success": True,
            "online": True,
            "status": "up_to_date",
            "current_version": check_res.get("current_version"),
            "latest_version": check_res.get("latest_version"),
            "mirror_used": check_res.get("mirror_used"),
            "needs_reload": False,
            "message": check_res.get("message")
        }

    is_frozen = bool(getattr(sys, "frozen", False))
    auto_enabled = get_auto_update_enabled()
    should_apply = force_apply or (auto_enabled and is_frozen and check_res.get("update_available"))

    if should_apply and check_res.get("download_url"):
        apply_res = download_and_apply_online_update(
            download_url=check_res.get("download_url", ""),
            download_urls=check_res.get("download_urls") or [],
            expected_sha256=check_res.get("sha256") or None,
            version=check_res.get("latest_version"),
            changelog=check_res.get("changelog")
        )
        if apply_res.get("success"):
            return {
                "success": True,
                "online": True,
                "status": "updated",
                "needs_reload": True,
                "new_version": check_res.get("latest_version"),
                "mirror_used": check_res.get("mirror_used"),
                "sha256_verified": apply_res.get("sha256_verified", False),
                "changelog": check_res.get("changelog") or [],
                "message": f"Pembaruan v{check_res.get('latest_version')} berhasil diunduh & dipasang otomatis!"
            }
        return {
            "success": False,
            "online": True,
            "status": "apply_failed",
            "needs_reload": False,
            "message": apply_res.get("message", "Gagal memasang pembaruan otomatis.")
        }

    return {
        "success": True,
        "online": True,
        "status": "update_available" if check_res.get("update_available") else "up_to_date",
        "current_version": check_res.get("current_version"),
        "latest_version": check_res.get("latest_version"),
        "download_url": check_res.get("download_url"),
        "download_urls": check_res.get("download_urls") or [],
        "sha256": check_res.get("sha256") or "",
        "changelog": check_res.get("changelog") or [],
        "needs_reload": False,
        "message": check_res.get("message")
    }


def create_ui_patch_zip(changelog: Optional[list] = None) -> Dict[str, Any]:
    """
    Khusus Pemilik / Developer:
    1. Membuat arsip patch ringan (~190 KB) BendaharaAI_Update_Halaman_vX.Y.Z.zip untuk kirim offline (WA).
    2. Sekaligus menerbitkan releases_channel/latest_ui_patch.zip + releases_channel/update.json (beserta SHA-256)
       agar saat git push dilakukan, seluruh laptop klien yang terhubung internet langsung mendapat update otomatis
       lewat CDN HTTPS tanpa perlu install Git atau akun GitHub!
    """
    dist_src = os.path.join(PROJECT_ROOT_DIR, "frontend", "dist")
    if not os.path.exists(os.path.join(dist_src, "index.html")):
        raise FileNotFoundError(
            "Folder frontend/dist belum tersedia. Jalankan 'npm run build' di folder frontend terlebih dahulu."
        )

    patch_zip_name = f"BendaharaAI_Update_Halaman_v{APP_VERSION}.zip"
    patch_zip_path = os.path.join(PROJECT_ROOT_DIR, patch_zip_name)

    default_changelog = changelog or [
        "Tampilan halaman awal Enterprise & Data-Dense (ERP/CRM): topbar 1 baris, 6-kolom KPI strip, upload PDF inline, filter bulan/tahun/rekening, toggle kepadatan Padat/Normal, & ekspor CSV",
        "Panel kanan interaktif: Inspektor Transaksi, Top Kode Rekening (klik untuk filter), Realisasi Bulanan (klik untuk filter), & Pintasan Modul ERP",
        "Perbaikan channel auto-update online (default langsung ke bendahara-ai-updates publik) & diagnosa error sinkronisasi yang lebih jelas",
        "Stabilitas EXE klien ditingkatkan: model OCR rapidocr_onnxruntime terpaket, tanpa UPX, server Waitress di 127.0.0.1, auto-fallback port, & log startup bendahara_startup.log",
        "Mendukung Patch UI Ringan (.zip ~195 KB) maupun Patch Lengkap (EXE + UI aman tanpa menimpa database & lisensi klien)"
    ]

    modules = detect_modules_in_dist(dist_src)
    patch_info = {
        "app_name": "Bendahara AI Pro",
        "version": APP_VERSION,
        "built_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "modules": [m["label"] for m in modules if m["available"]],
        "changelog": default_changelog
    }

    with zipfile.ZipFile(patch_zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("patch_info.json", json.dumps(patch_info, ensure_ascii=False, indent=2))
        for root, _, files in os.walk(dist_src):
            for fname in files:
                full_path = os.path.join(root, fname)
                rel_path = os.path.relpath(full_path, dist_src).replace("\\", "/")
                zf.write(full_path, arcname=f"dist/{rel_path}")

    size_kb = round(os.path.getsize(patch_zip_path) / 1024, 1)
    sha256_hex = _compute_sha256(patch_zip_path)

    # Terbitkan otomatis ke releases_channel/ agar klien langsung terima update online via CDN setelah git push
    os.makedirs(RELEASES_CHANNEL_DIR, exist_ok=True)
    channel_zip_path = os.path.join(RELEASES_CHANNEL_DIR, "latest_ui_patch.zip")
    channel_manifest_path = os.path.join(RELEASES_CHANNEL_DIR, "update.json")
    shutil.copy2(patch_zip_path, channel_zip_path)

    zip_mirrors = _build_cdn_zip_mirrors(DEFAULT_GITHUB_REPO)
    channel_manifest = {
        "app_name": "Bendahara AI Pro",
        "version": APP_VERSION,
        "min_exe_version": "2.3.0",
        "released_at": datetime.now().strftime("%Y-%m-%d"),
        "built_at": patch_info["built_at"],
        "file_name": patch_zip_name,
        "size_kb": size_kb,
        "sha256": sha256_hex,
        "download_url": zip_mirrors[0],
        "download_urls": zip_mirrors,
        "modules": patch_info["modules"],
        "changelog": default_changelog
    }
    _write_json(channel_manifest_path, channel_manifest)

    return {
        "success": True,
        "file_name": patch_zip_name,
        "file_path": patch_zip_path,
        "channel_manifest": channel_manifest_path,
        "size_kb": size_kb,
        "sha256": sha256_hex,
        "version": APP_VERSION,
        "download_url": "/api/update/download-patch",
        "message": f"Paket Patch v{APP_VERSION} ({size_kb} KB) & Channel Update Online CDN siap!"
    }
