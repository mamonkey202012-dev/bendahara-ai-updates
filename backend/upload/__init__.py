"""
Modul Khusus Upload Dokumen PDF BKU - Bendahara AI
Menangani seluruh siklus hidup pengunggahan berkas:
- Parsing tabel transaksi PDF
- Penyaringan identitas, tanda tangan, serta baris saldo/setor tunai
- Penyimpanan ke database SQLite dengan penanganan data tertumpuk
- Penghapusan berkas fisik PDF seketika setelah diproses
"""

try:
    from upload.upload_router import upload_bp
    from upload.upload_service import process_uploaded_pdf
    from upload.pdf_parser import parse_bku_transactions
except ImportError:
    try:
        from backend.upload.upload_router import upload_bp
        from backend.upload.upload_service import process_uploaded_pdf
        from backend.upload.pdf_parser import parse_bku_transactions
    except ImportError:
        from .upload_router import upload_bp
        from .upload_service import process_uploaded_pdf
        from .pdf_parser import parse_bku_transactions

__all__ = ["upload_bp", "process_uploaded_pdf", "parse_bku_transactions"]
