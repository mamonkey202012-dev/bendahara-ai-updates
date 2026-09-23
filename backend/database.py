import os
from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import declarative_base, sessionmaker

# Path database SQLite
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "bendahara.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

# Inisialisasi engine SQLAlchemy
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False
)

# Pembuat session database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class declarative
Base = declarative_base()


class Transaksi(Base):
    """
    Model tabel transaksi kas (Buku Kas Umum / BKU).
    Mencakup 8 kolom utama transaksi:
    tanggal, kode_kegiatan, kode_rekening, no_bukti, uraian, penerimaan, pengeluaran, saldo.
    """
    __tablename__ = "transaksi"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    tanggal = Column(String(50), nullable=True, index=True)
    kode_kegiatan = Column(String(100), nullable=True)
    kode_rekening = Column(String(100), nullable=True)
    no_bukti = Column(String(100), nullable=True)
    uraian = Column(Text, nullable=True)
    penerimaan = Column(Float, default=0.0)
    pengeluaran = Column(Float, default=0.0)
    saldo = Column(Float, default=0.0)
    sumber_file = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "tanggal": self.tanggal,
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
    serta memastikan kolom baru seperti 'kode_rekening' tersedia jika tabel sudah ada sebelumnya.
    """
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        cursor = conn.exec_driver_sql("PRAGMA table_info(transaksi)")
        columns = [row[1] for row in cursor.fetchall()]
        if columns and "kode_rekening" not in columns:
            conn.exec_driver_sql("ALTER TABLE transaksi ADD COLUMN kode_rekening VARCHAR(100)")
            conn.commit()
    print("Database SQLite 'bendahara.db' berhasil diinisialisasi.")


def get_db_session():
    """
    Menghasilkan sesi database baru.
    """
    return SessionLocal()


if __name__ == "__main__":
    init_db()
