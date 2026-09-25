import logging
from flask import Blueprint, request, jsonify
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
        sync_kib_from_bhm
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
            sync_kib_from_bhm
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
            sync_kib_from_bhm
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

