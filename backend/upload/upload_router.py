import os
import tempfile
import logging
from flask import Blueprint, request, jsonify

from upload.upload_service import process_uploaded_pdf
from services.db_service import get_all_transactions, get_summary
from database import SessionLocal, Transaksi
from sqlalchemy import func

logger = logging.getLogger(__name__)

# Definisi Blueprint Modul Upload
upload_bp = Blueprint("upload_bp", __name__)



@upload_bp.route("/upload", methods=["POST"])
def route_upload_pdf():
    """
    Endpoint upload PDF langsung dari antarmuka Web Vite.
    Mengekstrak baris belanja, menyimpan ke database SQLite,
    dan menghapus berkas fisik PDF seketika.
    """
    if "file" not in request.files:
        return jsonify({"success": False, "error": "Tidak ada berkas yang diunggah."}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"success": False, "error": "Nama berkas kosong."}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"success": False, "error": "Format berkas harus PDF."}), 400

    filename = file.filename

    # Simpan sementara di direktori temp OS
    temp_dir = tempfile.gettempdir()
    temp_path = os.path.join(temp_dir, f"upload_{os.urandom(8).hex()}_{filename}")

    try:
        file.save(temp_path)
        result = process_uploaded_pdf(temp_path, filename=filename)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error pada upload router: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@upload_bp.route("/transactions", methods=["GET"])
def route_get_transactions():
    """Mengembalikan seluruh daftar transaksi belanja yang tercatat di database."""
    try:
        transactions = get_all_transactions()
        return jsonify({
            "success": True,
            "count": len(transactions),
            "data": transactions
        })
    except Exception as e:
        logger.error(f"Error fetching transactions: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@upload_bp.route("/summary", methods=["GET"])
def route_get_summary():
    """Mengembalikan ringkasan total pengeluaran dan jumlah transaksi belanja."""
    try:
        summary = get_summary()
        return jsonify({
            "success": True,
            "data": summary
        })
    except Exception as e:
        logger.error(f"Error fetching summary: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@upload_bp.route("/files", methods=["GET"])
def route_get_files():
    """Mengembalikan daftar dokumen yang riwayat transaksinya tercatat di database."""
    try:
        session = SessionLocal()
        try:
            results = session.query(
                Transaksi.sumber_file,
                func.count(Transaksi.id).label("total_rows"),
                func.sum(Transaksi.pengeluaran).label("total_pengeluaran")
            ).filter(
                Transaksi.sumber_file != None,
                Transaksi.sumber_file != ""
            ).group_by(Transaksi.sumber_file).all()

            files = []
            for row in results:
                files.append({
                    "name": row.sumber_file,
                    "total_rows": row.total_rows,
                    "total_pengeluaran": float(row.total_pengeluaran or 0.0)
                })
            return jsonify({
                "success": True,
                "files": files
            })
        finally:
            session.close()
    except Exception as e:
        logger.error(f"Error listing files: {e}")
        return jsonify({"success": False, "error": str(e)}), 500
