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
import json
import shutil
import zipfile
import tempfile
import logging
import urllib.request
import urllib.error
from datetime import datetime
from typing import Optional, Tuple, Dict, Any

logger = logging.getLogger(__name__)

APP_VERSION = "2.3.0"
DEFAULT_GITHUB_REPO = "mamonkey202012-dev/app-bendahara-ai"

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT_DIR = os.path.dirname(BACKEND_DIR)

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


def save_update_config(update_url: str) -> Dict[str, Any]:
    clean_url = (update_url or "").strip()
    cfg = _read_json(UPDATE_CONFIG_FILE, {}) or {}
    cfg["update_url"] = clean_url
    cfg["updated_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    _write_json(UPDATE_CONFIG_FILE, cfg)
    return {
        "success": True,
        "update_url": clean_url or DEFAULT_GITHUB_REPO,
        "message": "Alamat sumber pembaruan berhasil disimpan."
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
        "default_github_repo": DEFAULT_GITHUB_REPO,
        "detected_modules": detect_modules_in_dist(dist_path),
        "protected_files": _get_protected_files_status(),
        "is_dev": is_dev,
        "dev_patch": {
            "file_name": patch_zip_name,
            "exists": dev_patch_exists,
            "size_kb": dev_patch_size_kb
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


def _http_get_json(url: str, timeout: int = 15) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": f"BendaharaAI-Updater/{APP_VERSION}",
            "Accept": "application/vnd.github+json, application/json"
        }
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def check_online_update(custom_url: Optional[str] = None) -> Dict[str, Any]:
    """
    Memeriksa ketersediaan pembaruan online dari:
    - GitHub Releases (format: owner/repo atau https://github.com/owner/repo)
    - URL Manifest JSON (format: https://.../update.json)
    - Direct ZIP URL (format: https://.../BendaharaAI_Update_Halaman.zip)
    """
    source_url = (custom_url or get_saved_update_url() or "").strip()
    if not source_url:
        return {"success": False, "message": "Alamat sumber update online belum diisi."}

    status = get_update_status()
    current_ver = status.get("active_ui_version", APP_VERSION)

    # 1. Direct ZIP URL
    if source_url.lower().endswith(".zip") and source_url.lower().startswith(("http://", "https://")):
        return {
            "success": True,
            "source_type": "direct_zip",
            "current_version": current_ver,
            "latest_version": "Paket ZIP Langsung",
            "update_available": True,
            "download_url": source_url,
            "released_at": datetime.now().strftime("%Y-%m-%d"),
            "changelog": ["Mengunduh langsung paket pembaruan halaman dari URL ZIP yang diberikan."],
            "message": "URL file ZIP siap diunduh dan diterapkan."
        }

    # 2. GitHub Repository -> GitHub Releases API
    gh_repo = _normalize_github_repo(source_url)
    if gh_repo:
        api_url = f"https://api.github.com/repos/{gh_repo}/releases/latest"
        try:
            release = _http_get_json(api_url)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return {
                    "success": True,
                    "source_type": "github",
                    "current_version": current_ver,
                    "latest_version": current_ver,
                    "update_available": False,
                    "download_url": "",
                    "changelog": [],
                    "message": f"Belum ada rilis (GitHub Release) yang dipublikasikan pada repositori {gh_repo}. Anda tetap bisa mengunggah file patch .zip secara offline."
                }
            return {"success": False, "message": f"Gagal memeriksa GitHub Releases ({e.code}): {e.reason}"}
        except Exception as e:
            return {"success": False, "message": f"Tidak dapat terhubung ke GitHub (cek koneksi internet): {str(e)}"}

        tag = (release.get("tag_name") or release.get("name") or "").lstrip("vV").strip() or APP_VERSION
        assets = release.get("assets") or []

        # Pilih asset ZIP terbaik: prioritaskan Update_Halaman / Patch, lalu Portable / ZIP lainnya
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
            "source_type": "github",
            "repo": gh_repo,
            "current_version": current_ver,
            "latest_version": tag,
            "update_available": bool(download_url) and is_newer,
            "has_downloadable_asset": bool(download_url),
            "asset_name": asset_name,
            "asset_size_mb": asset_size_mb,
            "download_url": download_url,
            "release_url": release.get("html_url", f"https://github.com/{gh_repo}/releases"),
            "released_at": (release.get("published_at") or "")[:10],
            "changelog": body_lines[:10] if body_lines else [f"Rilis resmi versi {tag} dari {gh_repo}"],
            "message": (
                f"Tersedia versi baru v{tag} ({asset_name})!"
                if (is_newer and download_url)
                else (
                    f"Versi terbaru v{tag} terdeteksi, namun belum melampirkan file .zip di rilis GitHub."
                    if (is_newer and not download_url)
                    else f"Aplikasi sudah menggunakan versi terbaru (v{current_ver}). Anda tetap dapat memasang ulang jika diperlukan."
                )
            )
        }

    # 3. Custom Manifest JSON URL
    if source_url.lower().startswith(("http://", "https://")):
        try:
            manifest = _http_get_json(source_url)
        except Exception as e:
            return {"success": False, "message": f"Gagal membaca URL manifest update: {str(e)}"}

        latest_ver = str(manifest.get("version") or manifest.get("latest_version") or APP_VERSION).lstrip("vV")
        dl_url = (manifest.get("download_url") or manifest.get("zip_url") or "").strip()
        changelog = manifest.get("changelog") or manifest.get("notes") or []
        if isinstance(changelog, str):
            changelog = [line.strip() for line in changelog.splitlines() if line.strip()]
        is_newer = _parse_version_tuple(latest_ver) > _parse_version_tuple(current_ver)

        return {
            "success": True,
            "source_type": "manifest_json",
            "current_version": current_ver,
            "latest_version": latest_ver,
            "update_available": bool(dl_url) and is_newer,
            "has_downloadable_asset": bool(dl_url),
            "download_url": dl_url,
            "released_at": manifest.get("released_at") or manifest.get("date") or "",
            "changelog": changelog,
            "message": (
                f"Tersedia pembaruan baru v{latest_ver}!"
                if (is_newer and dl_url)
                else f"Versi saat ini (v{current_ver}) sudah sama dengan server (v{latest_ver})."
            )
        }

    return {
        "success": False,
        "message": "Format URL tidak dikenali. Gunakan 'owner/repo' GitHub, URL manifest .json, atau URL langsung file .zip."
    }


def download_and_apply_online_update(
    download_url: str,
    version: Optional[str] = None,
    changelog: Optional[list] = None
) -> Dict[str, Any]:
    """Mengunduh paket ZIP pembaruan dari URL online lalu memasangnya ke ui_update/dist."""
    clean_url = (download_url or "").strip()
    if not clean_url.lower().startswith(("http://", "https://")):
        return {"success": False, "message": "URL unduhan paket update tidak valid."}

    temp_dir = tempfile.mkdtemp(prefix="bendahara_dl_update_")
    temp_zip = os.path.join(temp_dir, "update_package.zip")
    try:
        req = urllib.request.Request(
            clean_url,
            headers={"User-Agent": f"BendaharaAI-Updater/{APP_VERSION}"}
        )
        total_bytes = 0
        with urllib.request.urlopen(req, timeout=60) as resp, open(temp_zip, "wb") as out_f:
            while True:
                chunk = resp.read(65536)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > MAX_UPDATE_ZIP_BYTES:
                    return {"success": False, "message": "File unduhan terlalu besar (> 160 MB)."}
                out_f.write(chunk)

        return apply_ui_update_zip(
            temp_zip,
            source_label=f"Update Online ({clean_url})",
            version_override=version,
            changelog_override=changelog
        )
    except Exception as e:
        logger.error(f"Gagal mengunduh update online: {e}")
        return {"success": False, "message": f"Gagal mengunduh paket pembaruan online: {str(e)}"}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)


def create_ui_patch_zip(changelog: Optional[list] = None) -> Dict[str, Any]:
    """
    Khusus Pemilik / Developer:
    Membuat arsip patch ringan (~300 KB) berisi frontend/dist terbaru + patch_info.json
    agar klien cukup upload file kecil ini untuk memperbarui seluruh halaman tanpa unduh EXE 80 MB.
    """
    dist_src = os.path.join(PROJECT_ROOT_DIR, "frontend", "dist")
    if not os.path.exists(os.path.join(dist_src, "index.html")):
        raise FileNotFoundError(
            "Folder frontend/dist belum tersedia. Jalankan 'npm run build' di folder frontend terlebih dahulu."
        )

    patch_zip_name = f"BendaharaAI_Update_Halaman_v{APP_VERSION}.zip"
    patch_zip_path = os.path.join(PROJECT_ROOT_DIR, patch_zip_name)

    modules = detect_modules_in_dist(dist_src)
    patch_info = {
        "app_name": "Bendahara AI Pro",
        "version": APP_VERSION,
        "built_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "modules": [m["label"] for m in modules if m["available"]],
        "changelog": changelog or [
            "Halaman Update Mandiri (Upload Patch Offline & Cek Update Online)",
            "Perbaikan cetak dokumen resmi terisolasi (tanpa Web UI)",
            "Termasuk seluruh halaman: Kas & Upload, Laporan & SPJ, Usul KIB, Rekap Pajak, Penutupan Kas"
        ]
    }

    with zipfile.ZipFile(patch_zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("patch_info.json", json.dumps(patch_info, ensure_ascii=False, indent=2))
        for root, _, files in os.walk(dist_src):
            for fname in files:
                full_path = os.path.join(root, fname)
                rel_path = os.path.relpath(full_path, dist_src).replace("\\", "/")
                zf.write(full_path, arcname=f"dist/{rel_path}")

    size_kb = round(os.path.getsize(patch_zip_path) / 1024, 1)
    return {
        "success": True,
        "file_name": patch_zip_name,
        "file_path": patch_zip_path,
        "size_kb": size_kb,
        "version": APP_VERSION,
        "download_url": "/api/update/download-patch",
        "message": f"Paket Patch Update Halaman '{patch_zip_name}' ({size_kb} KB) siap dikirim ke klien!"
    }
