import io
import logging
from flask import Blueprint, request, jsonify, send_file
try:
    from .laporan_service import (
        get_all_referensi,
        get_referensi_by_id,
        create_referensi,
        update_referensi,
        delete_referensi,
        get_laporan_rekap,
        get_spj_kontrol,
        save_spj_kontrol,
        get_usul_kib_list,
        save_usul_kib_item,
        delete_usul_kib_item,
        sync_kib_from_bhm,
        get_bhp_persediaan_rekening_list,
        get_persediaan_list,
        save_persediaan_item,
        delete_persediaan_item,
        sync_persediaan_from_bhp,
        sync_pengeluaran_from_penerimaan,
        get_persediaan_akumulasi_bulanan,
        get_persediaan_satuan_list,
        auto_fill_persediaan_satuan,
        preview_bhp_pdf_import,
        commit_bhp_pdf_import,
        preview_kib_pdf_import,
        commit_kib_pdf_import
    )
except ImportError:
    try:
        from laporan.laporan_service import (
            get_all_referensi,
            get_referensi_by_id,
            create_referensi,
            update_referensi,
            delete_referensi,
            get_laporan_rekap,
            get_spj_kontrol,
            save_spj_kontrol,
            get_usul_kib_list,
            save_usul_kib_item,
            delete_usul_kib_item,
            sync_kib_from_bhm,
            get_bhp_persediaan_rekening_list,
            get_persediaan_list,
            save_persediaan_item,
            delete_persediaan_item,
            sync_persediaan_from_bhp,
            sync_pengeluaran_from_penerimaan,
            get_persediaan_akumulasi_bulanan,
            get_persediaan_satuan_list,
            auto_fill_persediaan_satuan,
            preview_bhp_pdf_import,
            commit_bhp_pdf_import,
            preview_kib_pdf_import,
            commit_kib_pdf_import
        )
    except ImportError:
        from backend.laporan.laporan_service import (
            get_all_referensi,
            get_referensi_by_id,
            create_referensi,
            update_referensi,
            delete_referensi,
            get_laporan_rekap,
            get_spj_kontrol,
            save_spj_kontrol,
            get_usul_kib_list,
            save_usul_kib_item,
            delete_usul_kib_item,
            sync_kib_from_bhm,
            get_bhp_persediaan_rekening_list,
            get_persediaan_list,
            save_persediaan_item,
            delete_persediaan_item,
            sync_persediaan_from_bhp,
            sync_pengeluaran_from_penerimaan,
            get_persediaan_akumulasi_bulanan,
            get_persediaan_satuan_list,
            auto_fill_persediaan_satuan,
            preview_bhp_pdf_import,
            commit_bhp_pdf_import,
            preview_kib_pdf_import,
            commit_kib_pdf_import
        )


logger = logging.getLogger(__name__)

# Definisi Blueprint Modul Laporan & Referensi Rekening
laporan_bp = Blueprint("laporan_bp", __name__)


@laporan_bp.route("/laporan/referensi", methods=["GET"])
def route_get_referensi():
    """
    Mengembalikan daftar seluruh kode referensi rekening beserta status pajak & blok belanja.
    Mendukung query parameter:
    - search: pencarian berdasarkan kode atau rincian objek
    - blok: filter berdasarkan blok belanja ('bhp', 'bbj', 'bjj')
    - pajak: filter berdasarkan jenis pajak ('ppn', 'pph21', 'pph23', 'pph4', 'sspd')
    """
    search = request.args.get("search", None)
    blok = request.args.get("blok", None)
    pajak = request.args.get("pajak", None)

    try:
        data = get_all_referensi(search=search, blok_belanja=blok, pajak=pajak)
        return jsonify({
            "success": True,
            "count": len(data),
            "data": data
        })
    except Exception as e:
        logger.error(f"Error route_get_referensi: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/referensi/<int:ref_id>", methods=["GET"])
def route_get_single_referensi(ref_id):
    """Mengambil satu kode referensi berdasarkan ID."""
    try:
        data = get_referensi_by_id(ref_id)
        if not data:
            return jsonify({"success": False, "error": "Data tidak ditemukan"}), 404
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/referensi", methods=["POST"])
def route_create_referensi():
    """Menambahkan kode referensi baru."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        if not payload.get("kode_rekening") or not payload.get("rincian_objek"):
            return jsonify({"success": False, "error": "Kode Rekening dan Rincian Objek wajib diisi."}), 400

        result = create_referensi(payload)
        status_code = 201 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/referensi/<int:ref_id>", methods=["PUT"])
def route_update_referensi(ref_id):
    """Memperbarui data kode referensi."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        result = update_referensi(ref_id, payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/referensi/<int:ref_id>", methods=["DELETE"])
def route_delete_referensi(ref_id):
    """Menghapus kode referensi."""
    try:
        result = delete_referensi(ref_id)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/rekap", methods=["GET"])
def route_get_rekap_laporan():
    """
    Mengembalikan data rekapitulasi komprehensif antara transaksi BKU (bendahara.db)
    dan ketentuan perpajakan & blok belanja (laporan_referensi.db).
    Transaksi dikelompokkan berdasarkan No Bukti dan ditotal pembelanjaannya.
    Mendukung query parameter 'tahun' (misal: ?tahun=2026 atau ?tahun=all).
    """
    tahun = request.args.get("tahun", None)
    try:
        rekap = get_laporan_rekap(tahun=tahun)
        return jsonify(rekap)
    except Exception as e:
        logger.error(f"Error route_get_rekap_laporan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/spj-kontrol/<path:no_bukti>", methods=["GET"])
def route_get_spj_kontrol(no_bukti):
    """
    Mengambil data kontrol rekanan & status kelengkapan SPJ berdasarkan no_bukti dan tahun.
    Mendukung query parameter ?tahun=2026 atau path '2026::BNU01'.
    """
    tahun = request.args.get("tahun", None)
    try:
        data = get_spj_kontrol(no_bukti, tahun=tahun)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        logger.error(f"Error route_get_spj_kontrol: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/spj-kontrol", methods=["POST"])
def route_save_spj_kontrol():
    """Menyimpan atau memperbarui data kontrol rekanan & status kelengkapan SPJ per tahun anggaran."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        no_bukti = payload.get("no_bukti", "")
        tahun = payload.get("tahun", None)
        if not no_bukti:
            return jsonify({"success": False, "error": "Nomor Bukti wajib disertakan."}), 400

        result = save_spj_kontrol(no_bukti, payload, tahun=tahun)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_save_spj_kontrol: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


# ==============================================================
# ENDPOINT USULAN KIB (BELANJA BARANG / MODAL ASET)
# ==============================================================

@laporan_bp.route("/laporan/kib", methods=["GET"])
def route_get_usul_kib():
    """Mengambil daftar usulan KIB berdasarkan filter tahun dan bulan."""
    tahun = request.args.get("tahun", None)
    bulan = request.args.get("bulan", None)
    try:
        items = get_usul_kib_list(tahun=tahun, bulan=bulan)
        return jsonify({"success": True, "items": items, "count": len(items)})
    except Exception as e:
        logger.error(f"Error route_get_usul_kib: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/kib", methods=["POST"])
def route_save_usul_kib():
    """Menyimpan atau memperbarui item usulan KIB."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        result = save_usul_kib_item(payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_save_usul_kib: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/kib/<int:item_id>", methods=["DELETE"])
def route_delete_usul_kib(item_id):
    """Menghapus item usulan KIB."""
    try:
        result = delete_usul_kib_item(item_id)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_delete_usul_kib: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/kib/sync", methods=["POST"])
def route_sync_kib():
    """Sinkronisasi data transaksi BHM dari BKU ke Usul KIB."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        tahun = payload.get("tahun", None)
        result = sync_kib_from_bhm(tahun=tahun)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error route_sync_kib: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


# ==============================================================
# ENDPOINT PENCATATAN ASET HABIS PAKAI (BUKU PENERIMAAN PERSEDIAAN)
# ==============================================================

@laporan_bp.route("/laporan/persediaan/kode-rekening", methods=["GET"])
def route_get_persediaan_kode_rekening():
    """Mengembalikan 12 kode rekening resmi Belanja Barang Habis Pakai & statusnya di Master Referensi."""
    try:
        items = get_bhp_persediaan_rekening_list()
        return jsonify({"success": True, "items": items, "count": len(items)})
    except Exception as e:
        logger.error(f"Error route_get_persediaan_kode_rekening: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan", methods=["GET"])
def route_get_persediaan():
    """Mengambil daftar Buku Penerimaan / Pengeluaran Persediaan berdasarkan filter tahun, bulan / rentang bulan, kode rekening, dan jenis."""
    tahun = request.args.get("tahun", None)
    bulan = request.args.get("bulan", None)
    kode_rekening = request.args.get("kode_rekening", None)
    jenis = request.args.get("jenis", "penerimaan")
    start_month = request.args.get("start_month", None)
    end_month = request.args.get("end_month", None)
    try:
        items = get_persediaan_list(
            tahun=tahun,
            bulan=bulan,
            kode_rekening=kode_rekening,
            jenis=jenis,
            start_month=start_month,
            end_month=end_month
        )
        return jsonify({"success": True, "items": items, "count": len(items)})
    except Exception as e:
        logger.error(f"Error route_get_persediaan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/sync-pengeluaran", methods=["POST"])
def route_sync_persediaan_pengeluaran():
    """Menyalin otomatis data Penerimaan Persediaan (Bln 1-12) ke Buku Pengeluaran Persediaan."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        tahun = payload.get("tahun", None)
        result = sync_pengeluaran_from_penerimaan(tahun=tahun)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error route_sync_persediaan_pengeluaran: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/akumulasi", methods=["GET"])
def route_get_persediaan_akumulasi():
    """Mengembalikan rekapitulasi akumulasi Penerimaan & Pengeluaran Persediaan Bulan 1 s/d 12."""
    tahun = request.args.get("tahun", None)
    try:
        data = get_persediaan_akumulasi_bulanan(tahun=tahun)
        return jsonify({"success": True, **data})
    except Exception as e:
        logger.error(f"Error route_get_persediaan_akumulasi: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/satuan", methods=["GET"])
def route_get_persediaan_satuan():
    """Mengembalikan daftar lengkap satuan barang standar (Botol, Kg, Eksemplar, Pak, Rim, dll)."""
    try:
        items = get_persediaan_satuan_list()
        return jsonify({"success": True, "items": items})
    except Exception as e:
        logger.error(f"Error route_get_persediaan_satuan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/auto-satuan", methods=["POST"])
def route_auto_fill_persediaan_satuan():
    """Mengisi otomatis satuan barang pada seluruh item persediaan yang belum sesuai/kosong."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        tahun = payload.get("tahun", None)
        result = auto_fill_persediaan_satuan(tahun=tahun, overwrite_generic=True)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error route_auto_fill_persediaan_satuan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan", methods=["POST"])
def route_save_persediaan():
    """Menyimpan atau memperbarui satu item Buku Penerimaan Persediaan."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        result = save_persediaan_item(payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_save_persediaan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/<int:item_id>", methods=["DELETE"])
def route_delete_persediaan(item_id):
    """Menghapus satu item Buku Penerimaan Persediaan."""
    try:
        result = delete_persediaan_item(item_id)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_delete_persediaan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/sync", methods=["POST"])
def route_sync_persediaan():
    """Sinkronisasi transaksi Belanja Barang Habis Pakai (BHP) dari BKU ke Buku Penerimaan Persediaan."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        tahun = payload.get("tahun", None)
        result = sync_persediaan_from_bhp(tahun=tahun)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error route_sync_persediaan: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/import-pdf", methods=["POST"])
def route_import_persediaan_pdf_preview():
    """
    Menerima unggahan 1 atau beberapa file PDF 'REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG HABIS PAKAI)',
    mengekstrak baris tabel (Tanggal, Kode Rekening, No. Bukti, ID Barang, Uraian, Jumlah Barang, Harga Satuan, Realisasi)
    untuk pratinjau sebelum disimpan.
    """
    try:
        uploaded_files = request.files.getlist("files") or request.files.getlist("file")
        if not uploaded_files:
            return jsonify({"success": False, "error": "Pilih minimal 1 file PDF BHP terlebih dahulu."}), 400

        files_payload = []
        for f in uploaded_files:
            if not f or not f.filename:
                continue
            if not f.filename.lower().endswith(".pdf"):
                return jsonify({"success": False, "error": f"File '{f.filename}' bukan format PDF (.pdf)."}), 400
            raw = f.read()
            if not raw:
                continue
            files_payload.append((f.filename, raw))

        if not files_payload:
            return jsonify({"success": False, "error": "File PDF kosong atau tidak terbaca."}), 400

        result = preview_bhp_pdf_import(files_payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_import_persediaan_pdf_preview: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/import-pdf/confirm", methods=["POST"])
def route_import_persediaan_pdf_confirm():
    """Menyimpan item hasil pratinjau Import PDF BHP ke database persediaan_bhp."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        result = commit_bhp_pdf_import(payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_import_persediaan_pdf_confirm: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/persediaan/rekapitulasi/export-xlsx", methods=["POST"])
def route_export_persediaan_rekapitulasi_xlsx():
    """Menghasilkan file XLSX 1 sheet 'REKAPITULASI PERSEDIAAN' (14 kolom, siap arsip)."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        try:
            from .rekapitulasi_excel import build_rekapitulasi_xlsx_bytes
        except ImportError:
            try:
                from laporan.rekapitulasi_excel import build_rekapitulasi_xlsx_bytes
            except ImportError:
                from backend.laporan.rekapitulasi_excel import build_rekapitulasi_xlsx_bytes

        xlsx_bytes = build_rekapitulasi_xlsx_bytes(payload)
        file_name = str(payload.get("file_name") or "REKAPITULASI_PERSEDIAAN.xlsx").strip()
        if not file_name.lower().endswith(".xlsx"):
            file_name += ".xlsx"

        return send_file(
            io.BytesIO(xlsx_bytes),
            as_attachment=True,
            download_name=file_name,
            mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
    except Exception as e:
        logger.error(f"Error route_export_persediaan_rekapitulasi_xlsx: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/kib/import-pdf", methods=["POST"])
def route_import_kib_pdf_preview():
    """
    Menerima unggahan 1 atau beberapa file PDF 'REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG MODAL / ASET)' (BHM)
    untuk pratinjau sebelum disimpan ke Daftar Usulan KIB.
    """
    try:
        uploaded_files = request.files.getlist("files") or request.files.getlist("file")
        if not uploaded_files:
            return jsonify({"success": False, "error": "Pilih minimal 1 file PDF BHM (Barang Modal/Aset) terlebih dahulu."}), 400

        files_payload = []
        for f in uploaded_files:
            if not f or not f.filename:
                continue
            if not f.filename.lower().endswith(".pdf"):
                return jsonify({"success": False, "error": f"File '{f.filename}' bukan format PDF (.pdf)."}), 400
            raw = f.read()
            if not raw:
                continue
            files_payload.append((f.filename, raw))

        if not files_payload:
            return jsonify({"success": False, "error": "File PDF kosong atau tidak terbaca."}), 400

        result = preview_kib_pdf_import(files_payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_import_kib_pdf_preview: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@laporan_bp.route("/laporan/kib/import-pdf/confirm", methods=["POST"])
def route_import_kib_pdf_confirm():
    """Menyimpan hasil pratinjau Import PDF BHM ke tabel usul_kib."""
    try:
        payload = request.get_json(force=True, silent=True) or {}
        result = commit_kib_pdf_import(payload)
        status_code = 200 if result.get("success") else 400
        return jsonify(result), status_code
    except Exception as e:
        logger.error(f"Error route_import_kib_pdf_confirm: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

