# -*- mode: python ; coding: utf-8 -*-
import os
from PyInstaller.utils.hooks import collect_data_files

# SPECPATH selalu mengarah ke folder lokasi file .spec ini (tools/)
ROOT_DIR = os.path.abspath(os.path.join(SPECPATH, '..'))
BACKEND_DIR = os.path.join(ROOT_DIR, 'backend')
LAUNCHER_SCRIPT = os.path.join(SPECPATH, 'launcher.py')
FRONTEND_DIST = os.path.join(ROOT_DIR, 'frontend', 'dist')

if not os.path.exists(os.path.join(FRONTEND_DIST, 'index.html')):
    raise FileNotFoundError(
        f"Bundle frontend tidak ditemukan di '{FRONTEND_DIST}'. "
        "Jalankan 'npm run build' di folder frontend terlebih dahulu."
    )

# Sertakan file model & config.yaml milik rapidocr_onnxruntime agar OCR PDF scan berfungsi di laptop klien
extra_datas = []
try:
    extra_datas.extend(collect_data_files('rapidocr_onnxruntime'))
except Exception:
    pass

a = Analysis(
    [LAUNCHER_SCRIPT],
    pathex=[ROOT_DIR, BACKEND_DIR],
    binaries=[],
    datas=[(FRONTEND_DIST, 'frontend/dist')] + extra_datas,
    hiddenimports=[
        'backend',
        'backend.api',
        'backend.app',
        'backend.database',
        'backend.license_service',
        'backend.export_service',
        'backend.telegram_service',
        'backend.update_service',
        'backend.services',
        'backend.services.db_service',
        'backend.upload',
        'backend.upload.upload_router',
        'backend.upload.upload_service',
        'backend.upload.pdf_parser',
        'backend.laporan',
        'backend.laporan.database',
        'backend.laporan.laporan_router',
        'backend.laporan.laporan_service',
        'backend.laporan.seed_data',
        'backend.laporan.bhp_pdf_parser',
        'backend.laporan.rekapitulasi_excel',
        'services',
        'services.db_service',
        'upload',
        'upload.upload_router',
        'upload.upload_service',
        'upload.pdf_parser',
        'laporan',
        'laporan.database',
        'laporan.laporan_router',
        'laporan.laporan_service',
        'laporan.seed_data',
        'laporan.bhp_pdf_parser',
        'laporan.rekapitulasi_excel',
        'database',
        'license_service',
        'export_service',
        'telegram_service',
        'update_service',
        'openpyxl',
        'reportlab',
        'sqlalchemy',
        'pdfplumber',
        'pypdfium2',
        'PIL',
        'flask',
        'flask_cors',
        'waitress',
        'telegram',
        'telegram.ext',
        'dotenv',
        'rapidocr_onnxruntime',
        'onnxruntime',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='BendaharaAI',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name='BendaharaAI',
)
