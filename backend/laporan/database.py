import os
import logging
from sqlalchemy import create_engine, Column, Integer, String, Boolean, Float, DateTime, Text
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime, timezone

def get_utc_now():
    return datetime.now(timezone.utc)

logger = logging.getLogger(__name__)

import sys
# Direktori database khusus modul laporan & referensi
if getattr(sys, "frozen", False):
    LAPORAN_DIR = os.path.dirname(sys.executable)
else:
    LAPORAN_DIR = os.path.dirname(os.path.abspath(__file__))

DEFAULT_LAPORAN_DB_PATH = os.path.join(LAPORAN_DIR, "laporan_referensi.db")
LAPORAN_DB_PATH = os.getenv("LAPORAN_DB_PATH", DEFAULT_LAPORAN_DB_PATH)

# Pastikan folder target database tersedia secara fisik di disk
laporan_parent = os.path.dirname(os.path.abspath(LAPORAN_DB_PATH))
if laporan_parent:
    os.makedirs(laporan_parent, exist_ok=True)

DATABASE_URL = os.getenv("LAPORAN_DATABASE_URL") or f"sqlite:///{LAPORAN_DB_PATH}"

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


class ReferensiRekening(Base):
    """
    Model Database untuk Tabel Kode Referensi Rekening Belanja.
    Menyimpan aturan pajak (PPN, PPh 21, PPh 23, PPh 4), SSPD, dan Blok Belanja (BHP, BBJ, BJJ).
    Database ini berdiri sendiri dan terpisah dari transaksi utama (bendahara.db).
    """
    __tablename__ = "referensi_kode_rekening"

    id = Column(Integer, primary_key=True, index=True)
    kode_rekening = Column(String(50), unique=True, index=True, nullable=False)
    rincian_objek = Column(String(255), nullable=False)
    ppn = Column(Boolean, default=False)
    pph21 = Column(Boolean, default=False)
    pph22 = Column(Boolean, default=False)
    pph23 = Column(Boolean, default=False)
    pph4 = Column(Boolean, default=False)
    pb1 = Column(Boolean, default=False)  # Pajak Daerah / PB1 Restoran (10%)
    sspd = Column(Boolean, default=False)
    blok_belanja = Column(String(20), default="bbj")  # bhp, bbj, bjj, bhm, dll.
    sub_kategori = Column(String(50), nullable=True)  # peralatan_mesin, aset_gedung, honorarium, outsourcing, pemasangan, pemeliharaan_mesin, pemeliharaan_gedung, atk_cetak, dll.
    keterangan = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    def to_dict(self):
        c_at = getattr(self, "created_at", None)
        u_at = getattr(self, "updated_at", None)
        return {
            "id": getattr(self, "id", None),
            "kode_rekening": str(getattr(self, "kode_rekening", "") or ""),
            "rincian_objek": str(getattr(self, "rincian_objek", "") or ""),
            "ppn": bool(getattr(self, "ppn", False)),
            "pph21": bool(getattr(self, "pph21", False)),
            "pph22": bool(getattr(self, "pph22", False)),
            "pph23": bool(getattr(self, "pph23", False)),
            "pph4": bool(getattr(self, "pph4", False)),
            "pb1": bool(getattr(self, "pb1", False)),
            "sspd": bool(getattr(self, "sspd", False)),
            "blok_belanja": str(getattr(self, "blok_belanja", "") or "").lower(),
            "sub_kategori": str(getattr(self, "sub_kategori", "") or ""),
            "keterangan": str(getattr(self, "keterangan", "") or ""),
            "created_at": c_at.isoformat() if hasattr(c_at, "isoformat") else None,
            "updated_at": u_at.isoformat() if hasattr(u_at, "isoformat") else None,
        }


class SPJKontrol(Base):
    """
    Model Database untuk mencatat status kontrol kelengkapan dan data rekanan/vendor SPJ per No Bukti & Tahun Anggaran.
    Mendukung multi-tahun dengan voucher_key unik (tahun::no_bukti) agar nomor bukti antar tahun tidak tertumpuk/bertabrakan.
    Mencakup data form input pajak lengkap ditiap jenis belanja (BHP, BBJ, BJJ, BHM, Transportasi).
    """
    __tablename__ = "spj_kontrol"

    id = Column(Integer, primary_key=True, index=True)
    voucher_key = Column(String(100), unique=True, index=True, nullable=True)  # Format: "2026::BNU01"
    tahun = Column(String(10), default="2026", index=True)
    no_bukti = Column(String(50), index=True, nullable=False)
    nama_vendor = Column(String(255), nullable=True)
    alamat_vendor = Column(String(255), nullable=True)
    npwp_vendor = Column(String(50), nullable=True)
    status_kelengkapan = Column(String(50), default="perlu_vendor")  # siap_cetak, perlu_vendor, belum_ada_referensi
    catatan = Column(String(255), nullable=True)

    # Kolom Form Input Pajak Terpadu (Ditiap Jenis Belanja: BHP, BBJ, BJJ, BHM, Transport)
    pajak_status = Column(String(50), default="bebas")  # "dipungut", "bebas", "menunggu"
    pajak_tipe = Column(String(100), nullable=True)  # e.g. "ppn,pph22", "pph21", "pph23", "pb1"
    pajak_persen = Column(Float, default=0.0)
    pajak_dpp = Column(Float, default=0.0)
    pajak_nominal = Column(Float, default=0.0)
    pajak_netto = Column(Float, default=0.0)
    pajak_ntp = Column(String(100), nullable=True)
    pajak_ntpn = Column(String(100), nullable=True)
    pajak_tgl_setor = Column(String(50), nullable=True)
    pajak_ket = Column(String(255), nullable=True)
    pajak_rincian_json = Column(Text, nullable=True)

    # Kolom Tambahan Khusus Blok Belanja BBJ (Jasa, Honorarium, Outsourcing)
    nama_kepsek = Column(String(100), nullable=True)
    nip_kepsek = Column(String(50), nullable=True)
    nama_bendahara = Column(String(100), nullable=True)
    nip_bendahara = Column(String(50), nullable=True)
    jabatan_pekerja = Column(String(150), nullable=True)
    vol_pekerja = Column(String(20), default="1")
    satuan_pekerja = Column(String(30), default="Per Bulan")

    # Kolom Tambahan Khusus Perjalanan Dinas / Transportasi
    nama_pelaku = Column(String(100), nullable=True)
    nip_pelaku = Column(String(50), nullable=True)
    pangkat_gol = Column(String(100), nullable=True)
    jabatan_pelaku = Column(String(100), nullable=True)
    maksud_perjadin = Column(String(255), nullable=True)
    tempat_tujuan = Column(String(150), nullable=True)
    jabatan_tujuan = Column(String(150), nullable=True)
    nama_pejabat_tujuan = Column(String(100), nullable=True)
    nip_pejabat_tujuan = Column(String(50), nullable=True)
    trips_json = Column(String(2000), nullable=True)

    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    def to_dict(self):
        thn = str(getattr(self, "tahun", None) or "2026")
        no_b = str(getattr(self, "no_bukti", None) or "")
        vkey = str(getattr(self, "voucher_key", None) or f"{thn}::{no_b}")
        c_at = getattr(self, "created_at", None)
        u_at = getattr(self, "updated_at", None)
        return {
            "id": getattr(self, "id", None),
            "voucher_key": vkey,
            "tahun": thn,
            "no_bukti": no_b,
            "nama_vendor": str(getattr(self, "nama_vendor", None) or ""),
            "alamat_vendor": str(getattr(self, "alamat_vendor", None) or ""),
            "npwp_vendor": str(getattr(self, "npwp_vendor", None) or ""),
            "status_kelengkapan": str(getattr(self, "status_kelengkapan", None) or "perlu_vendor"),
            "catatan": str(getattr(self, "catatan", None) or ""),
            # Kolom Pajak
            "pajak_status": str(getattr(self, "pajak_status", None) or "bebas"),
            "pajak_tipe": str(getattr(self, "pajak_tipe", None) or ""),
            "pajak_persen": float(getattr(self, "pajak_persen", 0.0) or 0.0),
            "pajak_dpp": float(getattr(self, "pajak_dpp", 0.0) or 0.0),
            "pajak_nominal": float(getattr(self, "pajak_nominal", 0.0) or 0.0),
            "pajak_netto": float(getattr(self, "pajak_netto", 0.0) or 0.0),
            "pajak_ntp": str(getattr(self, "pajak_ntp", None) or ""),
            "pajak_ntpn": str(getattr(self, "pajak_ntpn", None) or ""),
            "pajak_tgl_setor": str(getattr(self, "pajak_tgl_setor", None) or ""),
            "pajak_ket": str(getattr(self, "pajak_ket", None) or ""),
            "pajak_rincian_json": str(getattr(self, "pajak_rincian_json", None) or "{}"),
            # Pejabat BBJ
            "nama_kepsek": str(getattr(self, "nama_kepsek", None) or ""),
            "nip_kepsek": str(getattr(self, "nip_kepsek", None) or ""),
            "nama_bendahara": str(getattr(self, "nama_bendahara", None) or ""),
            "nip_bendahara": str(getattr(self, "nip_bendahara", None) or ""),
            "jabatan_pekerja": str(getattr(self, "jabatan_pekerja", None) or ""),
            "vol_pekerja": str(getattr(self, "vol_pekerja", None) or "1"),
            "satuan_pekerja": str(getattr(self, "satuan_pekerja", None) or "Per Bulan"),
            # Transport / Perjadin fields
            "nama_pelaku": str(getattr(self, "nama_pelaku", None) or getattr(self, "nama_vendor", None) or ""),
            "nip_pelaku": str(getattr(self, "nip_pelaku", None) or ""),
            "pangkat_gol": str(getattr(self, "pangkat_gol", None) or ""),
            "jabatan_pelaku": str(getattr(self, "jabatan_pelaku", None) or ""),
            "maksud_perjadin": str(getattr(self, "maksud_perjadin", None) or ""),
            "tempat_tujuan": str(getattr(self, "tempat_tujuan", None) or ""),
            "jabatan_tujuan": str(getattr(self, "jabatan_tujuan", None) or ""),
            "nama_pejabat_tujuan": str(getattr(self, "nama_pejabat_tujuan", None) or ""),
            "nip_pejabat_tujuan": str(getattr(self, "nip_pejabat_tujuan", None) or ""),
            "trips_json": str(getattr(self, "trips_json", None) or ""),
            "created_at": c_at.isoformat() if hasattr(c_at, "isoformat") else None,
            "updated_at": u_at.isoformat() if hasattr(u_at, "isoformat") else None,
        }


class UsulKIB(Base):
    """
    Model Database untuk Daftar Usulan Belanja Barang/Aset (KIB).
    Menyimpan rincian aset (nama barang, merk/type, bahan, tanggal pembelian,
    asal usul, jumlah unit, harga/unit, jumlah harga, foto barang, pejabat penandatangan).
    """
    __tablename__ = "usul_kib"

    id = Column(Integer, primary_key=True, index=True)
    tahun = Column(String(10), default="2026", index=True)
    bulan = Column(String(10), default="all", index=True)  # "01".."12" or "all"
    tahap = Column(String(50), default="Dana BOSNAS Tahap 1")
    no_bukti = Column(String(50), nullable=True, index=True)
    nama_barang = Column(String(255), nullable=False)
    merk_type = Column(String(150), nullable=True)
    bahan = Column(String(100), nullable=True)
    tgl_pembelian = Column(String(50), nullable=True)
    asal_usul = Column(String(100), default="Dana BOSNAS Tahap 1")
    jumlah_unit = Column(Integer, default=1)
    harga_unit = Column(Float, default=0.0)
    jumlah_harga = Column(Float, default=0.0)
    foto_barang = Column(Text, nullable=True)  # Base64 data / URL

    # Pejabat Penandatangan
    nama_kepsek = Column(String(100), nullable=True)
    nip_kepsek = Column(String(50), nullable=True)
    nama_penyimpan = Column(String(100), nullable=True)
    nip_penyimpan = Column(String(50), nullable=True)
    tgl_dokumen = Column(String(50), nullable=True)

    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    def to_dict(self):
        jml_raw = getattr(self, "jumlah_unit", 1)
        jml = int(jml_raw) if jml_raw is not None else 1
        hrg_raw = getattr(self, "harga_unit", 0.0)
        hrg = float(hrg_raw) if hrg_raw is not None else 0.0
        tot_raw = getattr(self, "jumlah_harga", None)
        tot = float(tot_raw) if tot_raw is not None else float(jml * hrg)
        c_at = getattr(self, "created_at", None)
        u_at = getattr(self, "updated_at", None)
        return {
            "id": getattr(self, "id", None),
            "tahun": str(getattr(self, "tahun", None) or "2026"),
            "bulan": str(getattr(self, "bulan", None) or "all"),
            "tahap": str(getattr(self, "tahap", None) or "Dana BOSNAS Tahap 1"),
            "no_bukti": str(getattr(self, "no_bukti", None) or ""),
            "nama_barang": str(getattr(self, "nama_barang", None) or ""),
            "merk_type": str(getattr(self, "merk_type", None) or ""),
            "bahan": str(getattr(self, "bahan", None) or ""),
            "tgl_pembelian": str(getattr(self, "tgl_pembelian", None) or ""),
            "asal_usul": str(getattr(self, "asal_usul", None) or "Dana BOSNAS Tahap 1"),
            "jumlah_unit": jml,
            "harga_unit": hrg,
            "jumlah_harga": tot,
            "foto_barang": str(getattr(self, "foto_barang", None) or ""),
            "nama_kepsek": str(getattr(self, "nama_kepsek", None) or ""),
            "nip_kepsek": str(getattr(self, "nip_kepsek", None) or ""),
            "nama_penyimpan": str(getattr(self, "nama_penyimpan", None) or ""),
            "nip_penyimpan": str(getattr(self, "nip_penyimpan", None) or ""),
            "tgl_dokumen": str(getattr(self, "tgl_dokumen", None) or ""),
            "created_at": c_at.isoformat() if hasattr(c_at, "isoformat") else None,
            "updated_at": u_at.isoformat() if hasattr(u_at, "isoformat") else None,
        }


def init_laporan_db():
    """
    Inisialisasi tabel di laporan_referensi.db dan lakukan auto-seed
    data referensi dari dokumen BKU (97 item) serta sampel SPJ kontrol.
    Serta menjalankan migrasi kolom tahun & voucher_key, field BBJ, dan field Transport untuk mendukung multi-tahun.
    """
    os.makedirs(LAPORAN_DIR, exist_ok=True)
    Base.metadata.create_all(bind=engine)

    # Migrasi skema spj_kontrol: tambah kolom tahun, voucher_key, field BBJ & Transport bila belum ada
    with engine.connect() as conn:
        cursor = conn.exec_driver_sql("PRAGMA table_info(spj_kontrol)")
        cols = [row[1] for row in cursor.fetchall()]
        if cols and "tahun" not in cols:
            conn.exec_driver_sql("ALTER TABLE spj_kontrol ADD COLUMN tahun VARCHAR(10) DEFAULT '2026'")
            conn.commit()
        if cols and "voucher_key" not in cols:
            conn.exec_driver_sql("ALTER TABLE spj_kontrol ADD COLUMN voucher_key VARCHAR(100)")
            conn.commit()

        # Tambah kolom dinamis pejabat & pekerja BBJ & Transport
        dynamic_cols = [
            ("nama_kepsek", "VARCHAR(100)"),
            ("nip_kepsek", "VARCHAR(50)"),
            ("nama_bendahara", "VARCHAR(100)"),
            ("nip_bendahara", "VARCHAR(50)"),
            ("jabatan_pekerja", "VARCHAR(150)"),
            ("vol_pekerja", "VARCHAR(20) DEFAULT '1'"),
            ("satuan_pekerja", "VARCHAR(30) DEFAULT 'Per Bulan'"),
            # Transport
            ("nama_pelaku", "VARCHAR(100)"),
            ("nip_pelaku", "VARCHAR(50)"),
            ("pangkat_gol", "VARCHAR(100)"),
            ("jabatan_pelaku", "VARCHAR(100)"),
            ("maksud_perjadin", "VARCHAR(255)"),
            ("tempat_tujuan", "VARCHAR(150)"),
            ("jabatan_tujuan", "VARCHAR(150)"),
            ("nama_pejabat_tujuan", "VARCHAR(100)"),
            ("nip_pejabat_tujuan", "VARCHAR(50)"),
            ("trips_json", "VARCHAR(2000)"),
            # Kolom Input Pajak
            ("pajak_status", "VARCHAR(50) DEFAULT 'bebas'"),
            ("pajak_tipe", "VARCHAR(100) DEFAULT ''"),
            ("pajak_persen", "FLOAT DEFAULT 0.0"),
            ("pajak_dpp", "FLOAT DEFAULT 0.0"),
            ("pajak_nominal", "FLOAT DEFAULT 0.0"),
            ("pajak_netto", "FLOAT DEFAULT 0.0"),
            ("pajak_ntp", "VARCHAR(100) DEFAULT ''"),
            ("pajak_ntpn", "VARCHAR(100) DEFAULT ''"),
            ("pajak_tgl_setor", "VARCHAR(50) DEFAULT ''"),
            ("pajak_ket", "VARCHAR(255) DEFAULT ''"),
            ("pajak_rincian_json", "TEXT DEFAULT '{}'"),
        ]
        for col_name, col_def in dynamic_cols:
            if cols and col_name not in cols:
                conn.exec_driver_sql(f"ALTER TABLE spj_kontrol ADD COLUMN {col_name} {col_def}")
                conn.commit()

        # Update voucher_key untuk data lama
        conn.exec_driver_sql("UPDATE spj_kontrol SET voucher_key = COALESCE(tahun, '2026') || '::' || no_bukti WHERE voucher_key IS NULL OR voucher_key = ''")
        conn.commit()

        # Hapus unique constraint lama pada no_bukti agar nomor bukti sama antar tahun berbeda tidak crash/tertumpuk
        conn.exec_driver_sql("DROP INDEX IF EXISTS ix_spj_kontrol_no_bukti")
        conn.exec_driver_sql("CREATE INDEX IF NOT EXISTS ix_spj_kontrol_no_bukti ON spj_kontrol(no_bukti)")
        conn.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS uq_spj_kontrol_vkey ON spj_kontrol(voucher_key)")
        conn.commit()

        # Migrasi tabel referensi_kode_rekening bila belum ada pph22 dan pb1
        ref_cursor = conn.exec_driver_sql("PRAGMA table_info(referensi_kode_rekening)")
        ref_cols = [row[1] for row in ref_cursor.fetchall()]
        if ref_cols and "pph22" not in ref_cols:
            conn.exec_driver_sql("ALTER TABLE referensi_kode_rekening ADD COLUMN pph22 BOOLEAN DEFAULT 0")
            conn.commit()
        if ref_cols and "pb1" not in ref_cols:
            conn.exec_driver_sql("ALTER TABLE referensi_kode_rekening ADD COLUMN pb1 BOOLEAN DEFAULT 0")
            conn.commit()

    logger.info(f"Database referensi terpisah 'laporan_referensi.db' berhasil disiapkan di {LAPORAN_DB_PATH}")

    # Auto-seed bila kosong
    try:
        from .seed_data import seed_referensi_rekening, seed_sample_spj_kontrol
    except ImportError:
        try:
            from laporan.seed_data import seed_referensi_rekening, seed_sample_spj_kontrol
        except ImportError:
            from backend.laporan.seed_data import seed_referensi_rekening, seed_sample_spj_kontrol
    seed_referensi_rekening()
    seed_sample_spj_kontrol()
