import os
import sys
from typing import Optional
from datetime import datetime
from sqlalchemy import create_engine, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import declarative_base, sessionmaker, Mapped, mapped_column

# Path database SQLite (Mendukung kustomisasi path / URL database melalui environment variable)
if getattr(sys, "frozen", False):
    BASE_DIR = os.path.dirname(sys.executable)
else:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DEFAULT_DB_PATH = os.path.join(BASE_DIR, "bendahara.db")
DATABASE_PATH = os.getenv("BENDAHARA_DB_PATH", DEFAULT_DB_PATH)

# Pastikan folder target database tersedia secara fisik di disk
db_parent = os.path.dirname(os.path.abspath(DATABASE_PATH))
if db_parent:
    os.makedirs(db_parent, exist_ok=True)

DATABASE_URL = os.getenv("BENDAHARA_DATABASE_URL") or os.getenv("DATABASE_URL") or f"sqlite:///{DATABASE_PATH}"

# Inisialisasi engine SQLAlchemy
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    echo=False
)

# Pembuat session database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class declarative
Base = declarative_base()


import re

def extract_tahun(tanggal_str) -> str:
    """
    Mengekstrak 4-digit tahun anggaran dari format tanggal (contoh: '03-06-2026' -> '2026', '2024-05-12' -> '2024').
    Fallback ke tahun saat ini jika tanggal tidak valid atau tidak memuat tahun.
    """
    if not tanggal_str:
        return str(datetime.now().year)
    match = re.search(r'\b(20\d{2}|19\d{2})\b', str(tanggal_str))
    if match:
        return match.group(1)
    return str(datetime.now().year)


class Transaksi(Base):
    """
    Model tabel transaksi kas (Buku Kas Umum / BKU).
    Mencakup kolom utama transaksi:
    tanggal, tahun, kode_kegiatan, kode_rekening, no_bukti, uraian, penerimaan, pengeluaran, saldo.
    """
    __tablename__ = "transaksi"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    tanggal: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)
    tahun: Mapped[Optional[str]] = mapped_column(String(10), nullable=True, index=True)  # Tahun Anggaran (misal: "2024", "2025", "2026")
    kode_kegiatan: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    kode_rekening: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    no_bukti: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    uraian: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    penerimaan: Mapped[Optional[float]] = mapped_column(Float, default=0.0)
    pengeluaran: Mapped[Optional[float]] = mapped_column(Float, default=0.0)
    saldo: Mapped[Optional[float]] = mapped_column(Float, default=0.0)
    sumber_file: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        thn = self.tahun or extract_tahun(self.tanggal)
        return {
            "id": self.id,
            "tanggal": self.tanggal,
            "tahun": thn,
            "kode_kegiatan": self.kode_kegiatan,
            "kode_rekening": self.kode_rekening,
            "no_bukti": self.no_bukti,
            "uraian": self.uraian,
            "penerimaan": self.penerimaan if self.penerimaan is not None else 0.0,
            "pengeluaran": self.pengeluaran if self.pengeluaran is not None else 0.0,
            "saldo": self.saldo if self.saldo is not None else 0.0,
            "sumber_file": self.sumber_file,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S") if self.created_at else None
        }


def init_db():
    """
    Membuat semua tabel di database SQLite jika belum ada,
    serta memastikan kolom baru seperti 'kode_rekening' dan 'tahun' tersedia jika tabel sudah ada sebelumnya.
    """
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        cursor = conn.exec_driver_sql("PRAGMA table_info(transaksi)")
        columns = [row[1] for row in cursor.fetchall()]
        if columns and "kode_rekening" not in columns:
            conn.exec_driver_sql("ALTER TABLE transaksi ADD COLUMN kode_rekening VARCHAR(100)")
            conn.commit()
        if columns and "tahun" not in columns:
            conn.exec_driver_sql("ALTER TABLE transaksi ADD COLUMN tahun VARCHAR(10)")
            conn.commit()
            
        # Backfill kolom tahun jika masih kosong dari string tanggal
        cursor = conn.exec_driver_sql("SELECT id, tanggal FROM transaksi WHERE tahun IS NULL OR tahun = ''")
        rows = cursor.fetchall()
        for r_id, r_tgl in rows:
            thn = extract_tahun(r_tgl)
            conn.exec_driver_sql("UPDATE transaksi SET tahun = ? WHERE id = ?", (thn, r_id))
        conn.commit()
    print("Database SQLite 'bendahara.db' berhasil diinisialisasi dan dimigrasi.")


def get_db_session():
    """
    Menghasilkan sesi database baru.
    """
    return SessionLocal()


if __name__ == "__main__":
    init_db()
