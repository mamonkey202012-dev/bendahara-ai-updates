"""
Data Awal (Seeding) untuk Kode Referensi Rekening Belanja.
Diekstrak secara lengkap (97 item) dari dokumen tabel referensi pajak & blok belanja BKU.
"""
import logging
try:
    from .database import SessionLocal, ReferensiRekening, SPJKontrol
except ImportError:
    try:
        from laporan.database import SessionLocal, ReferensiRekening, SPJKontrol
    except ImportError:
        from backend.laporan.database import SessionLocal, ReferensiRekening, SPJKontrol


logger = logging.getLogger(__name__)

# Daftar lengkap 97 item dari Halaman 1 sampai Halaman 5 dokumen pengguna
REFERENSI_KODE_REKENING_DATA = [
    # =========================================================================
    # HALAMAN 1 (Item 1 s/d 20)
    # =========================================================================
    {
        "kode_rekening": "5.1.02.01.01.0002",
        "rincian_objek": "Belanja Bahan-Bahan Kimia",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bahan Habis Pakai Kimia"
    },
    {
        "kode_rekening": "5.1.02.01.01.0004",
        "rincian_objek": "Belanja Bahan-Bahan Bakar",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "BBM / Bahan Bakar dan Pelumas"
    },
    {
        "kode_rekening": "5.1.02.01.01.0005",
        "rincian_objek": "Belanja Bahan-Bahan Baku",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bahan Baku Kegiatan"
    },
    {
        "kode_rekening": "5.1.02.01.01.0008",
        "rincian_objek": "Belanja Bahan-Bahan/Bibit Tanaman",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bibit Tanaman"
    },
    {
        "kode_rekening": "5.1.02.01.01.0009",
        "rincian_objek": "Belanja Bahan-Isi Tabung Pemadam Kebakaran",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Isi Ulang Tabung Pemadam"
    },
    {
        "kode_rekening": "5.1.02.01.01.0052",
        "rincian_objek": "Belanja Bahan-Isi Tabung Gas",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Isi Ulang Tabung Gas LPG"
    },
    {
        "kode_rekening": "5.1.02.01.01.0011",
        "rincian_objek": "Belanja Bahan-Bahan/Bibit Ternak/Bibit Ikan",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bibit Ternak / Ikan"
    },
    {
        "kode_rekening": "5.1.02.01.01.0013",
        "rincian_objek": "Belanja Suku Cadang-Suku Cadang Alat Angkutan",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Sparepart Kendaraan / Angkutan"
    },
    {
        "kode_rekening": "5.1.02.04.01.0003",
        "rincian_objek": "Biaya Transportasi",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Transportasi Dinas / Kecamatan ke Desa"
    },
    {
        "kode_rekening": "5.1.02.01.01.0017",
        "rincian_objek": "Belanja Suku Cadang-Suku Cadang Alat Kedokteran",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Suku Cadang Alat Medis/Kedokteran"
    },
    {
        "kode_rekening": "5.1.02.01.01.0018",
        "rincian_objek": "Belanja Suku Cadang-Suku Cadang Alat Laboratorium",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Suku Cadang Alat Lab"
    },
    {
        "kode_rekening": "5.1.02.01.01.0019",
        "rincian_objek": "Belanja Suku Cadang-Suku Cadang Alat Pemancar",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Suku Cadang Perangkat Pemancar"
    },
    {
        "kode_rekening": "5.1.02.01.01.0020",
        "rincian_objek": "Belanja Suku Cadang-Suku Cadang Alat Studio dan Komunikasi",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Suku Cadang Studio/Komunikasi"
    },
    {
        "kode_rekening": "5.1.02.01.01.0024",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "ATK (Kertas, Pena, Map, Buku)"
    },
    {
        "kode_rekening": "5.1.02.01.01.0026",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Cetak",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bahan Cetak / Fotokopi / Penjilidan"
    },
    {
        "kode_rekening": "5.1.02.01.01.0027",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Benda Pos",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Materai & Perangko"
    },
    {
        "kode_rekening": "5.1.02.01.01.0029",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Komputer",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Tinta Printer, Flashdisk, Aksesoris"
    },
    {
        "kode_rekening": "5.1.02.01.01.0030",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Perabot Kantor",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Perabot Kantor Kecil Non-Aset"
    },
    {
        "kode_rekening": "5.1.02.01.01.0031",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Listrik",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Lampu, Kabel, Steker, Saklar"
    },
    {
        "kode_rekening": "5.1.02.01.01.0032",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Perlengkapan Dinas",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Perlengkapan Dinas Kantor"
    },

    # =========================================================================
    # HALAMAN 2 (Item 21 s/d 41)
    # =========================================================================
    {
        "kode_rekening": "5.1.02.01.01.0034",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Perlengkapan Peserta Kegiatan",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Seminar kit, ID Card peserta"
    },
    {
        "kode_rekening": "5.1.02.01.01.0035",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Suvenir/Cendera Mata",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Plakat / Cendera Mata"
    },
    {
        "kode_rekening": "5.1.02.01.01.0037",
        "rincian_objek": "Belanja Obat-Obat-Obatan",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Obat-obatan UKS / P3K"
    },
    {
        "kode_rekening": "5.1.02.01.01.0055",
        "rincian_objek": "Belanja Makanan dan Minuman Kegiatan",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": True,
        "blok_belanja": "bbj", "keterangan": "Snack & Makan Rapat / Konsumsi Kegiatan (PPh 23 + SSPD)"
    },
    {
        "kode_rekening": "5.1.02.01.01.0066",
        "rincian_objek": "Belanja Pakaian Dinas Upacara",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "PDU Petugas Upacara"
    },
    {
        "kode_rekening": "5.1.02.01.01.0067",
        "rincian_objek": "Belanja Pakaian Penyelamatan",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Pakaian Rescue / Safety"
    },
    {
        "kode_rekening": "5.1.02.01.01.0069",
        "rincian_objek": "Belanja Pakaian Teknik",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Pakaian Petugas Lapangan/Teknik"
    },
    {
        "kode_rekening": "5.1.02.01.01.0071",
        "rincian_objek": "Belanja Pakaian Kerja",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Seragam Kerja Kantor"
    },
    {
        "kode_rekening": "5.1.02.01.01.0072",
        "rincian_objek": "Belanja Pakaian Kerja Bengkel",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Wearpack / Bengkel"
    },
    {
        "kode_rekening": "5.1.02.01.01.0074",
        "rincian_objek": "Belanja Pakaian Adat Daerah",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Busana Adat Kegiatan Budaya"
    },
    {
        "kode_rekening": "5.1.02.01.01.0075",
        "rincian_objek": "Belanja Pakaian Batik",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Batik Dinas Pegawai / Sekolah"
    },
    {
        "kode_rekening": "5.1.02.01.01.0076",
        "rincian_objek": "Belanja Pakaian Olahraga",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Jersey / Kaos Olahraga"
    },
    {
        "kode_rekening": "5.1.02.01.01.0077",
        "rincian_objek": "Belanja Pakaian Paskibraka",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Kostum & Aksesoris Paskibra"
    },
    {
        "kode_rekening": "5.1.02.02.01.0003",
        "rincian_objek": "Honorarium Narasumber atau Pembahas",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Narasumber/Pemateri Kegiatan (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0004",
        "rincian_objek": "Honorarium Tim Pelaksana Kegiatan",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Panitia / Tim Pelaksana (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0006",
        "rincian_objek": "Honorarium Penyuluhan atau Pendampingan",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Penyuluh / Fasilitator (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0007",
        "rincian_objek": "Honorarium Rohaniwan",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Rohaniwan Doa / Pembinaan (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0008",
        "rincian_objek": "Honorarium Tim Penyusun Jurnal/Buletin/Majalah",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Redaksi Buletin/Web (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0009",
        "rincian_objek": "Honorarium Penyelenggara Ujian",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Pengawas & Pembuat Soal Ujian (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0011",
        "rincian_objek": "Honorarium Penyelenggaraan Acara Khusus",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honor Penyelenggara Acara Khusus (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0013",
        "rincian_objek": "Belanja Jasa Tenaga Ahli/Instruktur/Narasumber/Juri",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Belanja Jasa Tenaga Khusus"
    },

    # =========================================================================
    # HALAMAN 3 (Item 42 s/d 62)
    # =========================================================================
    {
        "kode_rekening": "5.1.02.02.01.0016",
        "rincian_objek": "Belanja Jasa Tenaga Kesenian",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Pemain Musik / Pelatih Seni (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0025",
        "rincian_objek": "Belanja Jasa Tenaga Kependidikan / Instruktur",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honorarium Guru Honorer / Tenaga Pendidik (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0026",
        "rincian_objek": "Belanja Jasa Tenaga Administrasi",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Tenaga Outsourcing Administrasi Sekolah"
    },
    {
        "kode_rekening": "5.1.02.02.01.0027",
        "rincian_objek": "Belanja Jasa Tenaga Operasional",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Tenaga Pendukung Operasional"
    },
    {
        "kode_rekening": "5.1.02.02.01.0029",
        "rincian_objek": "Belanja Jasa Tenaga Ahli",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Konsultan Ahli / Perorangan (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0030",
        "rincian_objek": "Belanja Jasa Tenaga Kebersihan",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Cleaning Service (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0031",
        "rincian_objek": "Belanja Jasa Tenaga Keamanan",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Security / Satpam (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0036",
        "rincian_objek": "Belanja Jasa Audit/Surveillance",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Audit / Akreditasi (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0037",
        "rincian_objek": "Belanja Jasa Juri Perlombaan/Pertandingan",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Honorarium Juri Lomba (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0038",
        "rincian_objek": "Belanja Jasa Tata Rias",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bjj", "keterangan": "Jasa Makeup / Busana (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0041",
        "rincian_objek": "Belanja Jasa Pemasangan Spanduk/Reklame",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Pemasangan Baliho/Spanduk (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0049",
        "rincian_objek": "Belanja Jasa Pencucian Pakaian/Linen",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Laundry / Cuci Gordyn (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0050",
        "rincian_objek": "Belanja Jasa Kalibrasi",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Kalibrasi Alat Lab/Ukur (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0052",
        "rincian_objek": "Belanja Jasa Pembersihan, Pembasmian Hama dan Fumigasi",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Fogging / Disinfektan (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.2.02.10.01.0002",
        "rincian_objek": "Laptop Administrasi (Belanja Modal Komputer)",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhm", "keterangan": "Laptop Administrasi Sekolah (Belanja Modal / BHM)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0059",
        "rincian_objek": "Belanja Tagihan Telepon",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Langganan Tagihan Telepon Kantor"
    },
    {
        "kode_rekening": "5.1.02.02.01.0060",
        "rincian_objek": "Belanja Tagihan Air",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Tagihan PDAM"
    },
    {
        "kode_rekening": "5.1.02.02.01.0061",
        "rincian_objek": "Belanja Tagihan Listrik",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Token Listrik / Pascabayar PLN"
    },
    {
        "kode_rekening": "5.1.02.02.01.0062",
        "rincian_objek": "Belanja Langganan Jurnal/Surat Kabar/Majalah",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Langganan Koran / Jurnal Ilmiah"
    },
    {
        "kode_rekening": "5.1.02.02.01.0063",
        "rincian_objek": "Belanja Kawat/Faksimili/Internet/TV Berlangganan",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Langganan Akses Internet / Wifi"
    },
    {
        "kode_rekening": "5.1.02.02.01.0064",
        "rincian_objek": "Belanja Paket/Pengiriman",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Ongkos Kirim Dokumen/Barang (PPN + PPh 23)"
    },

    # =========================================================================
    # HALAMAN 4 (Item 63 s/d 83)
    # =========================================================================
    {
        "kode_rekening": "5.1.02.02.01.0065",
        "rincian_objek": "Belanja Penambahan Daya Listrik",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Jasa Tambah Daya PLN (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.01.0067",
        "rincian_objek": "Belanja Pembayaran Pajak, Bea dan Perizinan",
        "ppn": False, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Pajak Kendaraan, Retribusi & Biaya Izin"
    },
    {
        "kode_rekening": "5.1.02.02.01.0071",
        "rincian_objek": "Belanja Lembur",
        "ppn": False, "pph21": True, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Uang Lembur Pegawai / Staf (PPh 21)"
    },
    {
        "kode_rekening": "5.1.02.02.03.0002",
        "rincian_objek": "Belanja Sewa Tanah untuk Bangunan Gedung Kantor/Tempat Kerja",
        "ppn": False, "pph21": False, "pph23": False, "pph4": True, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Tanah/Gedung (Kena PPh Pasal 4 ayat 2 Final)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0001",
        "rincian_objek": "Belanja Sewa Tractor",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Alat Berat / Traktor (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0010",
        "rincian_objek": "Belanja Sewa Alat Pengangkat",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Forklift / Crane (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0022",
        "rincian_objek": "Belanja Sewa Electric Generating Set",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Genset Listrik (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0023",
        "rincian_objek": "Belanja Sewa Pompa",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Pompa Air / Alkon (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.01.02.0003",
        "rincian_objek": "Pengadaan Peralatan/Perlengkapan Kantor",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Pengadaan Peralatan (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0036",
        "rincian_objek": "Belanja Sewa Kendaraan Bermotor Penumpang",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Mobil / Bus Kegiatan (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0037",
        "rincian_objek": "Belanja Sewa Kendaraan Bermotor Angkutan Barang",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Truk / Pick Up Angkutan (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0038",
        "rincian_objek": "Belanja Sewa Kendaraan Bermotor Khusus",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Kendaraan Khusus (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0039",
        "rincian_objek": "Belanja Sewa Kendaraan Tak Bermotor Angkutan Penumpang",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Perahu / Dokar / Gerobak (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0118",
        "rincian_objek": "Belanja Sewa Mebel",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Meja Kursi Tenda Acara (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0132",
        "rincian_objek": "Belanja Sewa Peralatan Studio Audio",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Sound System / Audio (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0133",
        "rincian_objek": "Belanja Sewa Peralatan Studio Video",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Kamera / Drone / Proyektor (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0134",
        "rincian_objek": "Belanja Sewa Peralatan Studio Gambar",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Lighting & Alat Studio (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0308",
        "rincian_objek": "Belanja Sewa Alat Peraga IPA Biologi",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Torso / Mikroskop Biologi (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0309",
        "rincian_objek": "Belanja Sewa Alat Peraga IPA Fisika",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Perangkat Peraga Fisika (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0310",
        "rincian_objek": "Belanja Sewa Alat Peraga IPA Terpadu",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peraga IPA Laboratorium (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0311",
        "rincian_objek": "Belanja Sewa Alat Peraga IPS",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peta / Globe / Peraga IPS (PPh 23)"
    },

    # =========================================================================
    # HALAMAN 5 (Item 84 s/d 97)
    # =========================================================================
    {
        "kode_rekening": "5.1.02.02.04.0312",
        "rincian_objek": "Belanja Sewa Alat Peraga Matematika",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Bangun Ruang / Alat Hitung (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0313",
        "rincian_objek": "Belanja Sewa Alat Peraga Bahasa Indonesia",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peraga Literasi Bahasa (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0314",
        "rincian_objek": "Belanja Sewa Alat Peraga Bahasa Asing",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peraga Bahasa Asing (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0315",
        "rincian_objek": "Belanja Sewa Alat Peraga Bahasa Daerah",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peraga Bahasa Daerah (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0316",
        "rincian_objek": "Belanja Sewa Alat Peraga Kesenian",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Alat Musik / Seni Tradisional (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0317",
        "rincian_objek": "Belanja Sewa Alat Peraga Olah Raga",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Matras / Bola / Alat Olahraga (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0318",
        "rincian_objek": "Belanja Sewa Alat Peraga Keagamaan",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Miniatur Ka'bah / Alat Ibadah (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0319",
        "rincian_objek": "Belanja Sewa Alat Peraga Keterampilan",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peralatan Praktek / Tata Busana (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0320",
        "rincian_objek": "Belanja Sewa Alat Peraga Luar Ruangan",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Outbound / Peraga Outdoor (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0321",
        "rincian_objek": "Belanja Sewa Alat Peraga Pendidikan Khusus",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Peraga SLB / Braille (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.04.0322",
        "rincian_objek": "Belanja Sewa Alat Peraga PAUD/TK",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Sewa Mainan Edukasi PAUD (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.02.12.0001",
        "rincian_objek": "Belanja Kursus Singkat/Pelatihan",
        "ppn": False, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Biaya Bimtek / Workshop / Diklat (PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.03.02.0036",
        "rincian_objek": "Belanja Pemeliharaan Peralatan dan Mesin",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Servis AC, Komputer, Kendaraan (PPN + PPh 23)"
    },
    {
        "kode_rekening": "5.1.02.03.02.0113",
        "rincian_objek": "Belanja Pemeliharaan Gedung dan Bangunan",
        "ppn": True, "pph21": False, "pph23": True, "pph4": False, "sspd": False,
        "blok_belanja": "bbj", "keterangan": "Perbaikan Ringan Gedung/Atap/Pintu (PPN + PPh 23)"
    }
]


# Daftar 12 Kode Rekening Resmi Belanja Barang Habis Pakai (Persediaan)
BHP_PERSEDIAAN_REKENING_DATA = [
    {
        "kode_rekening": "5.1.02.01.01.0024",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor",
        "nama_singkat": "Alat Tulis Kantor",
        "kode_barang_prefix": "1.1.12.01.03.0001",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Alat Tulis Kantor (ATK)"
    },
    {
        "kode_rekening": "5.1.02.01.01.0025",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Kertas dan Cover",
        "nama_singkat": "Kertas dan cover",
        "kode_barang_prefix": "1.1.12.01.03.0002",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Kertas HVS, Folio, Bufalo dan Cover"
    },
    {
        "kode_rekening": "5.1.02.01.01.0026",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Cetak",
        "nama_singkat": "Bahan Cetak",
        "kode_barang_prefix": "1.1.12.01.03.0003",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bahan Cetak / Fotokopi / Penjilidan"
    },
    {
        "kode_rekening": "5.1.02.01.01.0027",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Benda Pos",
        "nama_singkat": "Benda Pos",
        "kode_barang_prefix": "1.1.12.01.03.0004",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Materai & Perangko"
    },
    {
        "kode_rekening": "5.1.02.01.01.0029",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Komputer",
        "nama_singkat": "Bahan Komputer",
        "kode_barang_prefix": "1.1.12.01.03.0006",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Tinta Printer, Kabel HDMI, Flashdisk, Bahan Komputer"
    },
    {
        "kode_rekening": "5.1.02.01.01.0031",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Listrik",
        "nama_singkat": "Alat Listrik",
        "kode_barang_prefix": "1.1.12.01.03.0008",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Lampu, Kabel, Steker, Saklar, Alat Listrik"
    },
    {
        "kode_rekening": "5.1.02.01.01.0034",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Perlengkapan Pendukung Olah Raga",
        "nama_singkat": "Pendukung Olah Raga",
        "kode_barang_prefix": "1.1.12.01.03.0011",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Pendukung Olah Raga / Perlengkapan Peserta Kegiatan"
    },
    {
        "kode_rekening": "5.1.02.01.01.0037",
        "rincian_objek": "Belanja Obat-Obatan Lainnya (UKS)",
        "nama_singkat": "Obat-Obatan Lainnya (UKS)",
        "kode_barang_prefix": "1.1.12.01.04.0001",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Obat-Obatan UKS / P3K"
    },
    {
        "kode_rekening": "5.1.02.01.01.0030",
        "rincian_objek": "Belanja Alat/Bahan untuk Kegiatan Kantor-Perabot Kantor",
        "nama_singkat": "Perabot Kantor",
        "kode_barang_prefix": "1.1.12.01.03.0007",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Perabot Kantor Habis Pakai (Sapu, Pel, Tempat Sampah, dll)"
    },
    {
        "kode_rekening": "5.1.02.01.01.0001",
        "rincian_objek": "Belanja Bahan-Bahan Bangunan dan Konstruksi",
        "nama_singkat": "Bahan Bangunan dan Kontruksi",
        "kode_barang_prefix": "1.1.12.01.01.0001",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Bahan Bangunan dan Konstruksi (Cat, Semen, Paku, Kayu, dll)"
    },
    {
        "kode_rekening": "5.1.02.01.01.0004",
        "rincian_objek": "Belanja Bahan-Bahan Bakar dan Pelumas",
        "nama_singkat": "Bahan Bakar dan Pelumas",
        "kode_barang_prefix": "1.1.12.01.01.0004",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "BBM / Bahan Bakar dan Pelumas"
    },
    {
        "kode_rekening": "5.1.02.01.01.0038",
        "rincian_objek": "Belanja Obat-Obatan Lainnya (Obat Rumput, dll)",
        "nama_singkat": "Obat-Obatan Lainnya (Obat Rumput, dll)",
        "kode_barang_prefix": "1.1.12.01.04.0002",
        "ppn": True, "pph21": False, "pph23": False, "pph4": False, "sspd": False,
        "blok_belanja": "bhp", "keterangan": "Obat Rumput / Herbisida / Obat-Obatan Lainnya"
    },
]


def ensure_bhp_persediaan_referensi():
    """
    Memastikan seluruh 12 Kode Rekening Belanja Barang Habis Pakai (Persediaan)
    tersedia di tabel referensi_kode_rekening (baik untuk DB baru maupun DB lama).
    """
    session = SessionLocal()
    added_codes = []
    try:
        existing = {
            (r.kode_rekening or "").replace(" ", "").strip()
            for r in session.query(ReferensiRekening).all()
        }
        for item in BHP_PERSEDIAAN_REKENING_DATA:
            kode_clean = item["kode_rekening"].replace(" ", "").strip()
            if kode_clean not in existing:
                ref = ReferensiRekening(
                    kode_rekening=kode_clean,
                    rincian_objek=item["rincian_objek"],
                    ppn=item["ppn"],
                    pph21=item["pph21"],
                    pph23=item["pph23"],
                    pph4=item["pph4"],
                    sspd=item["sspd"],
                    blok_belanja=item["blok_belanja"],
                    keterangan=item["keterangan"],
                )
                session.add(ref)
                added_codes.append(kode_clean)
        if added_codes:
            session.commit()
            logger.info(f"Menambahkan {len(added_codes)} kode referensi BHP Persediaan baru: {added_codes}")
        return added_codes
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal memastikan kode referensi BHP Persediaan: {e}")
        return []
    finally:
        session.close()


def seed_referensi_rekening():
    """Menyuntikkan data referensi ke database SQLite terpisah laporan_referensi.db dan memastikan 12 kode BHP Persediaan selalu ada."""
    session = SessionLocal()
    try:
        count = session.query(ReferensiRekening).count()
        if count == 0:
            logger.info("Database laporan_referensi.db kosong. Menyuntikkan data kode referensi awal...")
            for item in REFERENSI_KODE_REKENING_DATA:
                ref = ReferensiRekening(**item)
                session.add(ref)
            session.commit()
            logger.info("Berhasil menyimpan data kode referensi awal ke laporan_referensi.db!")
        else:
            logger.info(f"Database laporan_referensi.db telah memiliki {count} data referensi.")
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal melakukan seeding data referensi: {e}")
    finally:
        session.close()

    # Pastikan 12 Kode Rekening Belanja Barang Habis Pakai (Persediaan) selalu terdaftar di Master Referensi
    ensure_bhp_persediaan_referensi()


def seed_sample_spj_kontrol():
    """
    Menyuntikkan sampel awal data kontrol SPJ dan rekanan untuk beberapa nomor bukti
    sehingga langsung menampilkan kombinasi badge 'Siap Cetak' dan 'Perlu Vendor'.
    """
    session = SessionLocal()
    try:
        count = session.query(SPJKontrol).count()
        if count == 0:
            sample_data = [
                {
                    "no_bukti": "BNU01",
                    "nama_vendor": "Toko Buku & Percetakan Media Graha",
                    "alamat_vendor": "Jl. Basuki Rahmat No. 18, Samarinda",
                    "npwp_vendor": "02.345.678.9-722.000",
                    "status_kelengkapan": "siap_cetak",
                    "catatan": "Kuitansi pembelian ATK dan bahan cetak administrasi"
                },
                {
                    "no_bukti": "BNU02",
                    "nama_vendor": "Dr. Hendra Gunawan, M.Pd",
                    "alamat_vendor": "Perumahan Dosen UNMUL Blok B-12",
                    "npwp_vendor": "08.456.789.0-721.000",
                    "status_kelengkapan": "siap_cetak",
                    "catatan": "Honorarium Narasumber Pelatihan Kurikulum"
                },
                {
                    "no_bukti": "BNU04",
                    "nama_vendor": "CV. Mega Karya Mandiri",
                    "alamat_vendor": "Jl. Antasari No. 88, Samarinda",
                    "npwp_vendor": "01.992.334.1-722.000",
                    "status_kelengkapan": "siap_cetak",
                    "catatan": "Pemeliharaan & Pemasangan Instalasi Peralatan"
                },
                {
                    "no_bukti": "BNU06",
                    "nama_vendor": "PT. Sentosa Logistik Indonesia",
                    "alamat_vendor": "Jl. Yos Sudarso No. 10",
                    "npwp_vendor": "03.112.445.6-722.000",
                    "status_kelengkapan": "siap_cetak",
                    "catatan": "Belanja Transportasi dan Distribusi Logistik"
                }
            ]
            for item in sample_data:
                k = SPJKontrol(**item)
                session.add(k)
            session.commit()
            logger.info("Berhasil menginisialisasi sampel kontrol SPJ untuk BNU01, BNU02, BNU04, BNU06.")
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal seeding sampel kontrol SPJ: {e}")
    finally:
        session.close()
