import os
import re
import sys
from sqlalchemy import func

# Pastikan direktori root proyek terdaftar di sys.path
try:
    from database import SessionLocal, Transaksi, extract_tahun
except ImportError:
    from backend.database import SessionLocal, Transaksi, extract_tahun


def clean_currency_to_float(value) -> float:
    """
    Membersihkan dan mengonversi format teks nominal mata uang/angka menjadi tipe float.
    Mendukung format Indonesia (contoh: 'Rp 1.500.000,50' atau '1.500.000')
    maupun format numerik biasa.
    """
    if value is None:
        return 0.0
    if isinstance(value, (int, float)):
        return float(value)

    val_str = str(value).strip()
    if not val_str or val_str in ("-", "--"):
        return 0.0

    # Hapus karakter selain digit, koma, titik, dan tanda minus
    cleaned = re.sub(r"[^\d,\.-]", "", val_str)
    if not cleaned:
        return 0.0

    # Format angka dengan koma dan titik: tentukan mana pemisah ribuan dan desimal
    if "," in cleaned and "." in cleaned:
        if cleaned.rfind(",") > cleaned.rfind("."):
            # Format Indonesia: titik ribuan, koma desimal (contoh: 1.250.000,00)
            cleaned = cleaned.replace(".", "").replace(",", ".")
        else:
            # Format Internasional: koma ribuan, titik desimal (contoh: 1,250,000.00)
            cleaned = cleaned.replace(",", "")
    elif "," in cleaned and "." not in cleaned:
        # Hanya mengandung koma: cek apakah desimal atau pemisah ribuan
        parts = cleaned.split(",")
        if len(parts[-1]) == 3 and len(parts) > 1:
            cleaned = cleaned.replace(",", "")
        else:
            cleaned = cleaned.replace(",", ".")
    elif "." in cleaned and "," not in cleaned:
        # Hanya mengandung titik: cek apakah pemisah ribuan atau desimal
        parts = cleaned.split(".")
        if len(parts[-1]) == 3 and len(parts) > 1:
            cleaned = cleaned.replace(".", "")

    try:
        return float(cleaned)
    except (ValueError, TypeError):
        return 0.0


def save_transactions(transactions_data: list, source_filename: str = "") -> dict:
    """
    Menyimpan daftar transaksi ke dalam database SQLite.
    - Mengabaikan baris yang memuat saldo, setor tunai, atau bank.
    - Multi-tahun: mengekstrak tahun anggaran dari tanggal secara presisi.
    - Deduplikasi otomatis: jika baris transaksi sudah ada di database pada tahun yang sama,
      data diperbaiki/diperbarui (tidak tertumpuk).
    - Jika ada baris transaksi baru, ditambahkan ke baris terbaru.
    Mengembalikan dict berisi jumlah baris baru dan baris yang diperbarui.
    """
    if not transactions_data:
        return {"inserted": 0, "updated": 0, "total": 0}

    session = SessionLocal()
    inserted_count = 0
    updated_count = 0

    EXCLUDED_TERMS = [
        "saldo bank", "saldo awal", "saldo kas", "saldo bulan",
        "setor tunai", "penarikan tunai", "bunga bank", "pajak bunga", "jasa giro"
    ]

    try:
        for item in transactions_data:
            uraian = str(item.get("uraian") or "").strip()
            uraian_lower = uraian.lower()

            # Hapus / abaikan baris saldo dan setor tunai
            if any(term in uraian_lower for term in EXCLUDED_TERMS):
                continue

            tanggal = str(item.get("tanggal") or "").strip()
            tahun = str(item.get("tahun") or "").strip() or extract_tahun(tanggal)
            kode_kegiatan = str(item.get("kode_kegiatan") or "").strip()
            kode_rekening = str(item.get("kode_rekening") or "").strip()
            no_bukti = str(item.get("no_bukti") or "").strip()
            pengeluaran = clean_currency_to_float(item.get("pengeluaran"))
            penerimaan = clean_currency_to_float(item.get("penerimaan"))
            saldo = clean_currency_to_float(item.get("saldo"))

            # Cari apakah transaksi yang sama sudah ada di database (agar tidak tertumpuk antar tahun atau baris)
            existing = session.query(Transaksi).filter_by(
                tanggal=tanggal,
                tahun=tahun,
                kode_rekening=kode_rekening,
                no_bukti=no_bukti,
                uraian=uraian,
                pengeluaran=pengeluaran
            ).first()

            if existing:
                # Perbaiki data jika sudah ada
                if kode_kegiatan:
                    existing.kode_kegiatan = kode_kegiatan
                existing.penerimaan = penerimaan
                existing.saldo = saldo
                if source_filename:
                    existing.sumber_file = source_filename
                updated_count += 1
            else:
                # Tambahkan data baru ke baris terbaru
                transaksi = Transaksi(
                    tanggal=tanggal,
                    tahun=tahun,
                    kode_kegiatan=kode_kegiatan,
                    kode_rekening=kode_rekening,
                    no_bukti=no_bukti,
                    uraian=uraian,
                    penerimaan=penerimaan,
                    pengeluaran=pengeluaran,
                    saldo=saldo,
                    sumber_file=source_filename
                )
                session.add(transaksi)
                inserted_count += 1

        session.commit()
        return {
            "inserted": inserted_count,
            "updated": updated_count,
            "total": inserted_count + updated_count
        }
    except Exception as e:
        session.rollback()
        raise e
    finally:
        session.close()


def get_summary(tahun=None) -> dict:
    """
    Mengembalikan dictionary ringkasan data transaksi kas:
    - total_transaksi: int
    - total_penerimaan: float
    - total_pengeluaran: float
    - saldo_akhir: float
    - rata_rata_pengeluaran: float
    - available_years: list of distinct years
    - selected_tahun: str
    Mendukung filter tahun anggaran.
    """
    session = SessionLocal()
    try:
        # Dapatkan seluruh tahun anggaran yang tersedia di database
        year_rows = session.query(Transaksi.tahun).filter(Transaksi.tahun != None, Transaksi.tahun != "").distinct().all()
        available_years = sorted(list(set(row[0] for row in year_rows if row[0])), reverse=True)

        query = session.query(Transaksi)
        if tahun and str(tahun).lower() != "all" and str(tahun).lower() != "semua":
            query = query.filter(Transaksi.tahun == str(tahun).strip())

        total_pengeluaran = query.with_entities(func.coalesce(func.sum(Transaksi.pengeluaran), 0.0)).scalar() or 0.0
        total_penerimaan = query.with_entities(func.coalesce(func.sum(Transaksi.penerimaan), 0.0)).scalar() or 0.0
        total_transaksi = query.with_entities(func.count(Transaksi.id)).scalar() or 0
        saldo_akhir = float(total_penerimaan) - float(total_pengeluaran)
        rata_rata = (float(total_pengeluaran) / total_transaksi) if total_transaksi > 0 else 0.0

        return {
            "total_transaksi": int(total_transaksi),
            "total_penerimaan": float(total_penerimaan),
            "total_pengeluaran": float(total_pengeluaran),
            "saldo_akhir": float(saldo_akhir),
            "rata_rata_pengeluaran": float(rata_rata),
            "available_years": available_years,
            "selected_tahun": str(tahun).strip() if (tahun and str(tahun).lower() != "all") else "all"
        }
    finally:
        session.close()


def get_recent_transactions(limit: int = 5, tahun=None) -> list:
    """
    Mengambil data transaksi terbaru dari database sebanyak limit (default: 5).
    """
    session = SessionLocal()
    try:
        query = session.query(Transaksi)
        if tahun and str(tahun).lower() != "all" and str(tahun).lower() != "semua":
            query = query.filter(Transaksi.tahun == str(tahun).strip())
        rows = query.order_by(Transaksi.id.desc()).limit(limit).all()
        return [row.to_dict() for row in rows]
    finally:
        session.close()


def get_all_transactions(tahun=None) -> list:
    """
    Mengambil daftar transaksi dari database, diurutkan berdasarkan ID.
    Mendukung filter tahun anggaran.
    """
    session = SessionLocal()
    try:
        query = session.query(Transaksi)
        if tahun and str(tahun).lower() != "all" and str(tahun).lower() != "semua":
            query = query.filter(Transaksi.tahun == str(tahun).strip())
        rows = query.order_by(Transaksi.id.asc()).all()
        return [row.to_dict() for row in rows]
    finally:
        session.close()


def export_to_frontend_data(output_path: str | None = None) -> str:
    """
    Mengekspor seluruh data transaksi dan ringkasan ke file JavaScript 'data.js'
    untuk digunakan langsung oleh frontend HTML tanpa kendala CORS/server.
    """
    import json
    from datetime import datetime

    if not output_path:
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        output_path = os.path.join(base_dir, "frontend", "data.js")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    summary = get_summary()
    transactions = get_all_transactions()

    # Kumpulkan daftar file sumber unik
    source_files = list(set([t.get("sumber_file") for t in transactions if t.get("sumber_file")]))

    payload = {
        "last_updated": datetime.now().strftime("%d-%m-%Y %H:%M:%S"),
        "summary": summary,
        "transactions": transactions,
        "source_files": source_files
    }

    js_content = f"// File ini digenerate secara otomatis oleh Bendahara AI\n" \
                 f"// Terakhir diperbarui: {payload['last_updated']}\n" \
                 f"window.BKU_DATA = {json.dumps(payload, indent=2, ensure_ascii=False)};\n"

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(js_content)

    return output_path


def clear_all_transactions() -> int:
    """
    Menghapus seluruh baris data transaksi dari database SQLite.
    Mengembalikan jumlah baris yang berhasil dihapus.
    """
    session = SessionLocal()
    try:
        count = session.query(Transaksi).delete()
        session.commit()
        return count
    except Exception as e:
        session.rollback()
        raise e
    finally:
        session.close()


def delete_transactions_by_file(filename: str) -> int:
    """
    Menghapus baris transaksi yang berasal dari nama file sumber tertentu.
    Mengembalikan jumlah baris yang berhasil dihapus.
    """
    session = SessionLocal()
    try:
        count = session.query(Transaksi).filter(Transaksi.sumber_file == filename).delete()
        session.commit()
        return count
    except Exception as e:
        session.rollback()
        raise e
    finally:
        session.close()

