import os
import sys
import logging

logger = logging.getLogger(__name__)

# Pastikan modul backend dapat diakses
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(CURRENT_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

try:
    from upload.pdf_parser import parse_bku_transactions
except ImportError:
    try:
        from backend.upload.pdf_parser import parse_bku_transactions
    except ImportError:
        from .pdf_parser import parse_bku_transactions

try:
    from services.db_service import save_transactions, get_summary
except ImportError:
    from backend.services.db_service import save_transactions, get_summary


def process_uploaded_pdf(file_path: str, filename: str = "") -> dict:
    """
    Memproses file PDF yang diunggah:
    1. Mengekstrak seluruh baris transaksi belanja menggunakan parser BKU.
    2. Menyimpan data ke database SQLite dengan penanganan data tertumpuk (upsert).
    3. Menghapus berkas PDF fisik dari penyimpanan lokal seketika setelah selesai.
    4. Mengembalikan ringkasan data baru dan data yang diperbaiki.
    """
    if not filename:
        filename = os.path.basename(file_path)

    try:
        logger.info(f"Memulai pemrosesan dokumen: '{filename}' (path: {file_path})")

        # 1. Ekstraksi baris transaksi dari PDF
        transactions = parse_bku_transactions(file_path)
        logger.info(f"Ekstraksi selesai: {len(transactions)} baris belanja ditemukan pada '{filename}'.")

        if not transactions:
            # Simpan salinan file sementara untuk diagnosis jika tidak ada baris transaksi yang terdeteksi
            debug_path = os.path.join(BACKEND_DIR, "downloads", "last_failed_upload.pdf")
            try:
                import shutil
                shutil.copy2(file_path, debug_path)
                logger.warning(f"Tidak ada transaksi ditemukan! Salinan disimpan untuk diagnosis di: {debug_path}")
            except Exception as copy_err:
                logger.warning(f"Gagal menyalin file debug: {copy_err}")

            return {
                "success": False,
                "warning": "Dokumen berhasil dibaca, namun tidak ditemukan baris belanja yang sesuai format BKU.",
                "filename": filename,
                "total_extracted": 0,
                "inserted": 0,
                "updated": 0,
                "summary": get_summary()
            }

        # 2. Simpan dan perbaiki data di database SQLite
        res = save_transactions(transactions, source_filename=filename)
        inserted = res.get("inserted", 0)
        updated = res.get("updated", 0)

        summary = get_summary()

        return {
            "success": True,
            "filename": filename,
            "total_extracted": len(transactions),
            "inserted": inserted,
            "updated": updated,
            "message": f"Berhasil memproses '{filename}': {inserted} baris belanja baru, {updated} baris diperbaiki.",
            "summary": summary
        }

    except Exception as e:
        logger.error(f"Terjadi kesalahan saat memproses file '{filename}': {e}")
        raise e

    finally:
        # 3. Selalu hapus berkas PDF fisik setelah data masuk ke database
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
                logger.info(f"File PDF '{file_path}' telah otomatis dihapus dari penyimpanan disk.")
            except OSError as del_err:
                logger.warning(f"Gagal menghapus file sementara: {del_err}")
