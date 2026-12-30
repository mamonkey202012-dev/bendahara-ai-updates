import logging
from sqlalchemy import or_, and_
try:
    from .database import SessionLocal, ReferensiRekening, SPJKontrol, UsulKIB, PersediaanBHP
    from .seed_data import BHP_PERSEDIAAN_REKENING_DATA, ensure_bhp_persediaan_referensi
except ImportError:
    try:
        from laporan.database import SessionLocal, ReferensiRekening, SPJKontrol, UsulKIB, PersediaanBHP
        from laporan.seed_data import BHP_PERSEDIAAN_REKENING_DATA, ensure_bhp_persediaan_referensi
    except ImportError:
        from backend.laporan.database import SessionLocal, ReferensiRekening, SPJKontrol, UsulKIB, PersediaanBHP
        from backend.laporan.seed_data import BHP_PERSEDIAAN_REKENING_DATA, ensure_bhp_persediaan_referensi

try:
    from database import SessionLocal as MainSessionLocal, Transaksi, extract_tahun
except ImportError:
    try:
        from backend.database import SessionLocal as MainSessionLocal, Transaksi, extract_tahun
    except ImportError:
        from ..database import SessionLocal as MainSessionLocal, Transaksi, extract_tahun


logger = logging.getLogger(__name__)


def get_all_referensi(search=None, blok_belanja=None, pajak=None):
    """
    Mengambil daftar kode referensi dengan dukungan pencarian & filter pajak/blok belanja.
    """
    session = SessionLocal()
    try:
        query = session.query(ReferensiRekening)

        if search:
            search_term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    ReferensiRekening.kode_rekening.ilike(search_term),
                    ReferensiRekening.rincian_objek.ilike(search_term),
                    ReferensiRekening.keterangan.ilike(search_term)
                )
            )

        if blok_belanja and blok_belanja.lower() != "semua":
            query = query.filter(ReferensiRekening.blok_belanja == blok_belanja.lower().strip())

        if pajak:
            p = pajak.lower().strip()
            if p == "ppn":
                query = query.filter(ReferensiRekening.ppn == True)
            elif p in ("pph21", "pph_21"):
                query = query.filter(ReferensiRekening.pph21 == True)
            elif p in ("pph23", "pph_23"):
                query = query.filter(ReferensiRekening.pph23 == True)
            elif p in ("pph4", "pph_4"):
                query = query.filter(ReferensiRekening.pph4 == True)
            elif p == "sspd":
                query = query.filter(ReferensiRekening.sspd == True)

        items = query.order_by(ReferensiRekening.kode_rekening.asc()).all()
        return [item.to_dict() for item in items]
    finally:
        session.close()


def get_referensi_by_id(ref_id):
    """Mengambil satu referensi berdasarkan ID."""
    session = SessionLocal()
    try:
        item = session.query(ReferensiRekening).filter(ReferensiRekening.id == ref_id).first()
        return item.to_dict() if item else None
    finally:
        session.close()


def create_referensi(data):
    """Menambahkan kode referensi baru ke database terpisah laporan_referensi.db."""
    session = SessionLocal()
    try:
        existing = session.query(ReferensiRekening).filter(
            ReferensiRekening.kode_rekening == data.get("kode_rekening")
        ).first()
        if existing:
            return {"success": False, "error": f"Kode rekening '{data.get('kode_rekening')}' sudah ada."}

        ref = ReferensiRekening(
            kode_rekening=data.get("kode_rekening", "").strip(),
            rincian_objek=data.get("rincian_objek", "").strip(),
            ppn=bool(data.get("ppn", False)),
            pph21=bool(data.get("pph21", False)),
            pph22=bool(data.get("pph22", False)),
            pph23=bool(data.get("pph23", False)),
            pph4=bool(data.get("pph4", False)),
            pb1=bool(data.get("pb1", False)),
            sspd=bool(data.get("sspd", False)),
            blok_belanja=(data.get("blok_belanja") or "bbj").lower().strip(),
            keterangan=data.get("keterangan", "").strip()
        )
        session.add(ref)
        session.commit()
        session.refresh(ref)
        return {"success": True, "data": ref.to_dict()}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menambah referensi: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def update_referensi(ref_id, data):
    """Memperbarui kode referensi yang sudah ada."""
    session = SessionLocal()
    try:
        item = session.query(ReferensiRekening).filter(ReferensiRekening.id == ref_id).first()
        if not item:
            return {"success": False, "error": "Data referensi tidak ditemukan."}

        if "kode_rekening" in data:
            setattr(item, "kode_rekening", str(data["kode_rekening"]).strip())
        if "rincian_objek" in data:
            setattr(item, "rincian_objek", str(data["rincian_objek"]).strip())
        if "ppn" in data:
            setattr(item, "ppn", bool(data["ppn"]))
        if "pph21" in data:
            setattr(item, "pph21", bool(data["pph21"]))
        if "pph22" in data:
            setattr(item, "pph22", bool(data["pph22"]))
        if "pph23" in data:
            setattr(item, "pph23", bool(data["pph23"]))
        if "pph4" in data:
            setattr(item, "pph4", bool(data["pph4"]))
        if "pb1" in data:
            setattr(item, "pb1", bool(data["pb1"]))
        if "sspd" in data:
            setattr(item, "sspd", bool(data["sspd"]))
        if "blok_belanja" in data:
            setattr(item, "blok_belanja", str(data["blok_belanja"] or "bbj").lower().strip())
        if "sub_kategori" in data:
            setattr(item, "sub_kategori", str(data["sub_kategori"] or "").strip())
        if "keterangan" in data:
            setattr(item, "keterangan", str(data["keterangan"] or "").strip())

        session.commit()
        session.refresh(item)
        return {"success": True, "data": item.to_dict()}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal memperbarui referensi: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def delete_referensi(ref_id):
    """Menghapus kode referensi berdasarkan ID."""
    session = SessionLocal()
    try:
        item = session.query(ReferensiRekening).filter(ReferensiRekening.id == ref_id).first()
        if not item:
            return {"success": False, "error": "Data referensi tidak ditemukan."}
        session.delete(item)
        session.commit()
        return {"success": True, "message": "Kode referensi berhasil dihapus."}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menghapus referensi: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def determine_sub_kategori(blok, kode="", rincian="", uraian=""):
    """
    Menentukan sub-kategori blok belanja sesuai spesifikasi:
    - BHM:
      * 'peralatan_mesin': Belanja Modal Peralatan Mesin
      * 'aset_gedung': Belanja Modal Aset
    - BJJ / BBJ (Jasa & Honorarium):
      * 'honorarium': Belanja Honorarium (Narasumber, Panitia, Ujian, Rohaniwan)
      * 'outsourcing': Belanja Tenaga Outsourcing / Administrasi / Pendidik
      * 'pemasangan': Pemasangan Reklame / Spanduk / Instalasi
      * 'pemeliharaan_mesin': Pemeliharaan Peralatan & Mesin (AC, Komputer, Kendaraan)
      * 'pemeliharaan_gedung': Pemeliharaan Gedung, Bangunan & Pertukangan
      * 'jasa_khusus': Tata Rias, Laundry, Kalibrasi, Fumigasi
      * 'konsumsi': Belanja Makanan dan Minuman Kegiatan
      * 'operasional': Tagihan (Listrik, Air, Telepon, Internet)
      * 'sewa': Sewa Kendaraan, Mebel & Alat
    - BHP:
      * 'atk_cetak': Alat Tulis Kantor, Bahan Cetak, Sertifikat, Kertas
      * 'pakaian_perlengkapan': Pakaian Dinas, Seragam, Obat, Perlengkapan Peserta
      * 'bahan_operasional': Bahan Kimia, BBM, Gas, Bibit, Suku Cadang, Transportasi
    """
    text = f"{kode} {rincian} {uraian}".lower()

    if blok == "bhm":
        if any(w in text for w in ["tanah", "gedung", "bangunan", "jalan", "irigasi", "jaringan", "aset"]):
            return "aset_gedung"
        return "peralatan_mesin"

    if blok in ("bjj", "bbj"):
        if any(w in text for w in ["pemeliharaan peralatan", "servis ac", "servis komputer", "mesin", "peralatan dan mesin"]):
            return "pemeliharaan_mesin"
        if any(w in text for w in ["pemeliharaan gedung", "gedung", "bangunan", "pertukangan", "atap", "pintu"]):
            return "pemeliharaan_gedung"
        if any(w in text for w in ["pemasangan", "pasang", "spanduk", "reklame", "baliho"]):
            return "pemasangan"
        if any(w in text for w in ["honorarium", "narasumber", "panitia", "rohaniwan", "ujian", "penyuluhan"]):
            return "honorarium"
        if any(w in text for w in ["outsourcing", "tenaga", "administrasi", "pendidik", "satpam", "keamanan", "kebersihan"]):
            return "outsourcing"
        if any(w in text for w in ["tata rias", "rias", "laundry", "cuci", "kalibrasi", "fumigasi"]):
            return "jasa_khusus"
        if any(w in text for w in ["makanan", "minuman", "snack", "konsumsi", "jamuan"]):
            return "konsumsi"
        if any(w in text for w in ["sewa", "rental"]):
            return "sewa"
        if any(w in text for w in ["tagihan", "telepon", "air", "listrik", "pln", "pdam", "internet", "paket", "kirim"]):
            return "operasional"
        return "outsourcing" if "tenaga" in text else "honorarium" if "honor" in text else "pemasangan"

    if blok == "bhp":
        if any(w in text for w in ["tulis", "atk", "cetak", "buku", "kertas", "sertifikat", "jilid", "pos", "materai", "komputer"]):
            return "atk_cetak"
        if any(w in text for w in ["pakaian", "seragam", "kostum", "obat", "perlengkapan"]):
            return "pakaian_perlengkapan"
        return "bahan_operasional"

    return "umum"


def get_spj_kontrol(no_bukti, tahun=None):
    """
    Mengambil data kontrol kelengkapan dokumen SPJ berdasarkan Nomor Bukti dan Tahun Anggaran.
    Mendukung format '2026::BNU01' atau parameter tahun terpisah.
    """
    session = SessionLocal()
    try:
        nb_clean = (no_bukti or "").strip()
        thn = str(tahun or "").strip()

        if "::" in nb_clean:
            parts = nb_clean.split("::", 1)
            thn = thn or parts[0]
            nb_clean = parts[1]

        vkey = f"{thn}::{nb_clean}" if thn else None

        record = None
        if vkey:
            record = session.query(SPJKontrol).filter(SPJKontrol.voucher_key == vkey).first()

        if not record and thn:
            record = session.query(SPJKontrol).filter(
                and_(SPJKontrol.no_bukti == nb_clean, SPJKontrol.tahun == thn)
            ).first()

        # Fallback pencarian hanya dengan no_bukti jika belum terikat tahun
        if not record:
            record = session.query(SPJKontrol).filter(SPJKontrol.no_bukti == nb_clean).first()

        return record.to_dict() if record else {
            "voucher_key": vkey or f"2026::{nb_clean}",
            "tahun": thn or "2026",
            "no_bukti": nb_clean,
            "nama_vendor": "",
            "alamat_vendor": "",
            "npwp_vendor": "",
            "status_kelengkapan": "perlu_vendor",
            "catatan": "",
            "pajak_status": "bebas",
            "pajak_tipe": "",
            "pajak_persen": 0.0,
            "pajak_dpp": 0.0,
            "pajak_nominal": 0.0,
            "pajak_netto": 0.0,
            "pajak_ntp": "",
            "pajak_ntpn": "",
            "pajak_tgl_setor": "",
            "pajak_ket": "",
            "pajak_rincian_json": "{}",
            "nama_kepsek": "",
            "nip_kepsek": "",
            "nama_bendahara": "",
            "nip_bendahara": "",
            "jabatan_pekerja": "",
            "vol_pekerja": "1",
            "satuan_pekerja": "Per Bulan",
            "nama_pelaku": "",
            "nip_pelaku": "",
            "pangkat_gol": "",
            "jabatan_pelaku": "",
            "maksud_perjadin": "",
            "tempat_tujuan": "",
            "jabatan_tujuan": "",
            "nama_pejabat_tujuan": "",
            "nip_pejabat_tujuan": "",
            "trips_json": ""
        }
    finally:
        session.close()


def save_spj_kontrol(no_bukti, data=None, tahun=None):
    """
    Menyimpan atau memperbarui data kontrol rekanan/vendor & status kelengkapan SPJ.
    Memisahkan data per Tahun Anggaran agar nomor bukti yang sama di tahun berbeda tidak saling menimpa.
    """
    data = data or {}
    thn = str(tahun or data.get("tahun") or "").strip()
    nb_clean = str(no_bukti or data.get("no_bukti") or "").strip()

    if "::" in nb_clean:
        parts = nb_clean.split("::", 1)
        thn = thn or parts[0]
        nb_clean = parts[1]

    if not thn:
        thn = "2026"

    if not nb_clean:
        return {"success": False, "error": "Nomor Bukti wajib diisi."}

    vkey = f"{thn}::{nb_clean}"
    session = SessionLocal()
    try:
        # Cari berdasarkan voucher_key atau kombinasi (tahun, no_bukti)
        record = session.query(SPJKontrol).filter(
            or_(
                SPJKontrol.voucher_key == vkey,
                and_(SPJKontrol.no_bukti == nb_clean, SPJKontrol.tahun == thn)
            )
        ).first()

        if not record:
            record = SPJKontrol(voucher_key=vkey, tahun=thn, no_bukti=nb_clean)
            session.add(record)
        else:
            setattr(record, "voucher_key", vkey)
            setattr(record, "tahun", thn)
            setattr(record, "no_bukti", nb_clean)

        if "nama_vendor" in data:
            setattr(record, "nama_vendor", (data["nama_vendor"] or "").strip())
        if "alamat_vendor" in data:
            setattr(record, "alamat_vendor", (data["alamat_vendor"] or "").strip())
        if "npwp_vendor" in data:
            setattr(record, "npwp_vendor", (data["npwp_vendor"] or "").strip())
        if "catatan" in data:
            setattr(record, "catatan", (data["catatan"] or "").strip())

        # Data Dinamis Pejabat & Pekerja SPJ Jasa (Khusus Blok Belanja BBJ)
        if "nama_kepsek" in data:
            setattr(record, "nama_kepsek", (data["nama_kepsek"] or "").strip())
        if "nip_kepsek" in data:
            setattr(record, "nip_kepsek", (data["nip_kepsek"] or "").strip())
        if "nama_bendahara" in data:
            setattr(record, "nama_bendahara", (data["nama_bendahara"] or "").strip())
        if "nip_bendahara" in data:
            setattr(record, "nip_bendahara", (data["nip_bendahara"] or "").strip())
        if "jabatan_pekerja" in data:
            setattr(record, "jabatan_pekerja", (data["jabatan_pekerja"] or "").strip())
        if "vol_pekerja" in data:
            setattr(record, "vol_pekerja", str(data["vol_pekerja"] or "1").strip())
        if "satuan_pekerja" in data:
            setattr(record, "satuan_pekerja", (data["satuan_pekerja"] or "Per Bulan").strip())

        # Data Dinamis Perjalanan Dinas (Khusus Belanja Transportasi)
        if "nama_pelaku" in data:
            nama_pelaku_val = (data["nama_pelaku"] or "").strip()
            setattr(record, "nama_pelaku", nama_pelaku_val)
            if not getattr(record, "nama_vendor", None):
                setattr(record, "nama_vendor", nama_pelaku_val)
        if "nip_pelaku" in data:
            setattr(record, "nip_pelaku", (data["nip_pelaku"] or "").strip())
        if "pangkat_gol" in data:
            setattr(record, "pangkat_gol", (data["pangkat_gol"] or "").strip())
        if "jabatan_pelaku" in data:
            setattr(record, "jabatan_pelaku", (data["jabatan_pelaku"] or "").strip())
        if "maksud_perjadin" in data:
            setattr(record, "maksud_perjadin", (data["maksud_perjadin"] or "").strip())
        if "tempat_tujuan" in data:
            setattr(record, "tempat_tujuan", (data["tempat_tujuan"] or "").strip())
        if "jabatan_tujuan" in data:
            setattr(record, "jabatan_tujuan", (data["jabatan_tujuan"] or "").strip())
        if "nama_pejabat_tujuan" in data:
            setattr(record, "nama_pejabat_tujuan", (data["nama_pejabat_tujuan"] or "").strip())
        if "nip_pejabat_tujuan" in data:
            setattr(record, "nip_pejabat_tujuan", (data["nip_pejabat_tujuan"] or "").strip())
        if "trips_json" in data:
            setattr(record, "trips_json", str(data["trips_json"] or "").strip())

        # Kolom Data Input Pajak Belanja
        if "pajak_status" in data:
            setattr(record, "pajak_status", (data["pajak_status"] or "bebas").strip())
        if "pajak_tipe" in data:
            setattr(record, "pajak_tipe", (data["pajak_tipe"] or "").strip())
        if "pajak_persen" in data:
            try:
                setattr(record, "pajak_persen", float(data["pajak_persen"] or 0))
            except (ValueError, TypeError):
                setattr(record, "pajak_persen", 0.0)
        if "pajak_dpp" in data:
            try:
                setattr(record, "pajak_dpp", float(data["pajak_dpp"] or 0))
            except (ValueError, TypeError):
                setattr(record, "pajak_dpp", 0.0)
        if "pajak_nominal" in data:
            try:
                setattr(record, "pajak_nominal", float(data["pajak_nominal"] or 0))
            except (ValueError, TypeError):
                setattr(record, "pajak_nominal", 0.0)
        if "pajak_netto" in data:
            try:
                setattr(record, "pajak_netto", float(data["pajak_netto"] or 0))
            except (ValueError, TypeError):
                setattr(record, "pajak_netto", 0.0)
        if "pajak_ntp" in data:
            setattr(record, "pajak_ntp", (data["pajak_ntp"] or "").strip())
        if "pajak_ntpn" in data:
            setattr(record, "pajak_ntpn", (data["pajak_ntpn"] or "").strip())
        if "pajak_tgl_setor" in data:
            setattr(record, "pajak_tgl_setor", (data["pajak_tgl_setor"] or "").strip())
        if "pajak_ket" in data:
            setattr(record, "pajak_ket", (data["pajak_ket"] or "").strip())
        if "pajak_rincian_json" in data:
            setattr(record, "pajak_rincian_json", str(data["pajak_rincian_json"] or "").strip())

        # Update status kelengkapan jika disertakan
        if "status_kelengkapan" in data and data["status_kelengkapan"]:
            setattr(record, "status_kelengkapan", data["status_kelengkapan"])
        else:
            # Otomatis jika nama vendor terisi -> 'siap_cetak', jika kosong -> 'perlu_vendor'
            if getattr(record, "nama_vendor", None) or getattr(record, "nama_pelaku", None):
                setattr(record, "status_kelengkapan", "siap_cetak")
            else:
                setattr(record, "status_kelengkapan", "perlu_vendor")

        session.commit()
        session.refresh(record)
        return {"success": True, "data": record.to_dict()}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menyimpan SPJ Kontrol untuk {nb_clean or no_bukti} ({thn}): {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def get_laporan_rekap(tahun=None):
    """
    Menghasilkan data rekapitulasi laporan terintegrasi:
    1. Membaca transaksi dari database bendahara.db.
    2. Mendukung filter Tahun Anggaran (misal: '2024', '2026', atau 'all').
    3. Mencegah data bertumpuk/bertabrakan antar tahun:
       Mengelompokkan transaksi berdasarkan KUNCI KOMPOSIT (Tahun Anggaran + No Bukti).
       Contoh: 'BNU01' tahun 2024 dan 'BNU01' tahun 2026 menjadi 2 voucher terpisah secara mandiri.
    4. Mencocokkan kode_rekening dengan referensi_kode_rekening di laporan_referensi.db.
       Jika cocok -> ambil rincian_objek dan petakan ke blok belanja serta sub-kategori.
       Jika belum ada/tidak sesuai -> tandai has_referensi = False dan status 'belum_ada_referensi'.
    5. Menyertakan status kelengkapan ('siap_cetak', 'perlu_vendor', 'belum_ada_referensi')
       serta data kontrol rekanan SPJ tersendiri untuk tiap voucher.
    """
    ref_session = SessionLocal()
    main_session = MainSessionLocal()

    try:
        # 1. Muat seluruh master referensi rekening (dinormalisasi tanpa spasi)
        all_refs = ref_session.query(ReferensiRekening).all()
        ref_map = {ref.kode_rekening.replace(" ", "").strip(): ref.to_dict() for ref in all_refs}

        # 2. Muat data kontrol SPJ ke dalam map terindeks voucher_key dan no_bukti
        all_spj = ref_session.query(SPJKontrol).all()
        spj_map = {}
        for k in all_spj:
            kd = k.to_dict()
            if k.voucher_key:
                spj_map[k.voucher_key] = kd
            # Fallback kunci no_bukti jika voucher_key belum ada
            if k.no_bukti and k.no_bukti not in spj_map:
                spj_map[k.no_bukti] = kd

        # 3. Ambil seluruh transaksi pengeluaran untuk mendeteksi daftar tahun anggaran yang ada
        base_query = main_session.query(Transaksi).filter(
            Transaksi.pengeluaran != None,
            Transaksi.pengeluaran > 0
        )
        all_tx_years = base_query.with_entities(Transaksi.tahun, Transaksi.tanggal).all()
        available_years = sorted(
            list(set(r[0] or extract_tahun(r[1]) for r in all_tx_years if (r[0] or r[1]))),
            reverse=True
        )

        # 4. Filter transaksi berdasarkan tahun jika diminta
        query = base_query
        if tahun and str(tahun).lower() != "all" and str(tahun).lower() != "semua":
            thn_str = str(tahun).strip()
            query = query.filter(
                or_(
                    Transaksi.tahun == thn_str,
                    Transaksi.tanggal.contains(thn_str)
                )
            )

        transaksi_list = query.order_by(Transaksi.id.asc()).all()

        # 5. Kelompokkan transaksi berdasarkan KUNCI KOMPOSIT (Tahun + No Bukti)
        # INI MENCEGAH DATA BERTUMPUK JIKA NO BUKTI SAMA DI TAHUN BERBEDA!
        groups = {}
        for t in transaksi_list:
            t_tahun = t.tahun or extract_tahun(t.tanggal)
            nb = (t.no_bukti or f"BKU-{t.id}").strip()
            vkey = f"{t_tahun}::{nb}"

            if vkey not in groups:
                groups[vkey] = {
                    "vkey": vkey,
                    "tahun": t_tahun,
                    "no_bukti": nb,
                    "items": []
                }
            groups[vkey]["items"].append(t)

        rekap_items = []
        total_pengeluaran = 0.0
        total_bhp = 0.0
        total_bbj = 0.0
        total_bjj = 0.0
        total_bhm = 0.0

        count_siap_cetak = 0
        count_perlu_vendor = 0
        count_belum_ada_referensi = 0

        for vkey, g_info in groups.items():
            items = g_info["items"]
            voucher_tahun = g_info["tahun"]
            nb = g_info["no_bukti"]

            group_pengeluaran = sum(float(x.pengeluaran or 0) for x in items)
            total_pengeluaran += group_pengeluaran

            tanggal_voucher = items[0].tanggal or ""
            sub_items_detail = []
            group_kodes = []
            group_rincian = []
            group_bloks = []
            group_subs = []
            missing_kodes = []

            group_ppn = False
            group_pph21 = False
            group_pph23 = False
            group_pph4 = False
            group_sspd = False

            has_all_refs = True

            for item in items:
                norm_kode = (item.kode_rekening or "").replace(" ", "").strip()
                ref_info = ref_map.get(norm_kode)

                if ref_info:
                    rincian = ref_info.get("rincian_objek", "")
                    blok = ref_info.get("blok_belanja", "bbj")
                    sub = determine_sub_kategori(blok, norm_kode, rincian, item.uraian or "")
                    if sub in ("pemasangan", "pemeliharaan_mesin", "pemeliharaan_gedung", "jasa_khusus") and blok == "bbj":
                        blok = "bjj"

                    ppn = ref_info.get("ppn", False)
                    pph21 = ref_info.get("pph21", False)
                    pph23 = ref_info.get("pph23", False)
                    pph4 = ref_info.get("pph4", False)
                    sspd = ref_info.get("sspd", False)
                    has_ref = True
                else:
                    has_all_refs = False
                    if norm_kode and norm_kode not in missing_kodes:
                        missing_kodes.append(norm_kode)
                    rincian = "Belum Ada di Referensi"
                    sub = determine_sub_kategori("bbj", norm_kode, "", item.uraian or "")
                    blok = "bjj" if sub in ("pemasangan", "pemeliharaan_mesin", "pemeliharaan_gedung", "jasa_khusus") else "bhp" if "cat" in (item.uraian or "").lower() or "tulis" in (item.uraian or "").lower() else "bbj"
                    ppn = False
                    pph21 = False
                    pph23 = False
                    pph4 = False
                    sspd = False
                    has_ref = False

                if norm_kode and norm_kode not in group_kodes:
                    group_kodes.append(norm_kode)
                if rincian and rincian not in group_rincian:
                    group_rincian.append(rincian)
                group_bloks.append(blok)
                group_subs.append(sub)

                if ppn: group_ppn = True
                if pph21: group_pph21 = True
                if pph23: group_pph23 = True
                if pph4: group_pph4 = True
                if sspd: group_sspd = True

                sub_items_detail.append({
                    "id": item.id,
                    "tanggal": item.tanggal,
                    "tahun": voucher_tahun,
                    "kode_rekening": norm_kode,
                    "uraian": item.uraian,
                    "pengeluaran": float(item.pengeluaran or 0),
                    "sumber_file": item.sumber_file,
                    "referensi_objek": rincian,
                    "has_referensi": has_ref,
                    "blok_belanja": blok,
                    "sub_kategori": sub,
                    "ppn": ppn,
                    "pph21": pph21,
                    "pph23": pph23,
                    "pph4": pph4,
                    "sspd": sspd
                })

            # Tentukan blok belanja dan sub kategori dominan
            dominant_blok = max(set(group_bloks), key=group_bloks.count) if group_bloks else "bbj"
            dominant_sub = max(set(group_subs), key=group_subs.count) if group_subs else "umum"

            if dominant_blok == "bhp":
                total_bhp += group_pengeluaran
            elif dominant_blok == "bjj":
                total_bjj += group_pengeluaran
            elif dominant_blok == "bhm":
                total_bhm += group_pengeluaran
            else:
                total_bbj += group_pengeluaran

            display_kode = ", ".join(group_kodes) if group_kodes else "-"
            display_rincian = " / ".join(group_rincian) if group_rincian else "Belum Ada di Referensi"

            if len(items) == 1:
                display_uraian = items[0].uraian or ""
            else:
                display_uraian = f"{items[0].uraian} (+{len(items)-1} rincian lainnya)"

            # Ambil data kontrol rekanan SPJ: utamakan voucher_key, fallback no_bukti
            kontrol_data = spj_map.get(vkey) or spj_map.get(nb, {
                "voucher_key": vkey,
                "tahun": voucher_tahun,
                "no_bukti": nb,
                "nama_vendor": "",
                "alamat_vendor": "",
                "npwp_vendor": "",
                "status_kelengkapan": "perlu_vendor",
                "catatan": ""
            })

            # Penentuan Status Kelengkapan:
            # - jika kode rekening belum ada di tabel referensi -> 'belum_ada_referensi'
            # - jika vendor terisi atau diset siap_cetak -> 'siap_cetak'
            # - selain itu -> 'perlu_vendor'
            if not has_all_refs:
                status_kelengkapan = "belum_ada_referensi"
                count_belum_ada_referensi += 1
            elif kontrol_data.get("status_kelengkapan") == "siap_cetak" or bool(kontrol_data.get("nama_vendor", "").strip()):
                status_kelengkapan = "siap_cetak"
                count_siap_cetak += 1
            else:
                status_kelengkapan = "perlu_vendor"
                count_perlu_vendor += 1

            rekap_items.append({
                "id": items[0].id,
                "voucher_key": vkey,
                "tahun": voucher_tahun,
                "no_bukti": nb,
                "tanggal": tanggal_voucher,
                "kode_rekening": display_kode,
                "kode_rekening_list": group_kodes,
                "referensi_objek": display_rincian,
                "uraian": display_uraian,
                "pengeluaran": group_pengeluaran,
                "total_pengeluaran": group_pengeluaran,
                "item_count": len(items),
                "sub_items": sub_items_detail,
                "blok_belanja": dominant_blok,
                "sub_kategori": dominant_sub,
                "ppn": group_ppn,
                "pph21": group_pph21,
                "pph23": group_pph23,
                "pph4": group_pph4,
                "sspd": group_sspd,
                "has_referensi": has_all_refs,
                "missing_kodes": missing_kodes,
                "spj_kontrol": kontrol_data,
                "status_kelengkapan": status_kelengkapan
            })

        total_pajak = sum(float((x.get("spj_kontrol") or {}).get("pajak_nominal") or 0.0) for x in rekap_items)
        total_netto = sum(
            float((x.get("spj_kontrol") or {}).get("pajak_netto") or x.get("total_pengeluaran") or 0.0)
            if ((x.get("spj_kontrol") or {}).get("pajak_status") == "dipungut" and float((x.get("spj_kontrol") or {}).get("pajak_nominal") or 0) > 0)
            else float(x.get("total_pengeluaran") or 0.0)
            for x in rekap_items
        )

        return {
            "success": True,
            "summary": {
                "total_voucher": len(rekap_items),
                "total_transaksi": len(transaksi_list),
                "total_pengeluaran": total_pengeluaran,
                "total_pajak": total_pajak,
                "total_netto": total_netto,
                "total_bhp": total_bhp,
                "total_bbj": total_bbj,
                "total_bjj": total_bjj,
                "total_bhm": total_bhm,
                "available_years": available_years,
                "selected_tahun": str(tahun).strip() if (tahun and str(tahun).lower() != "all") else "all",
                "status_counts": {
                    "siap_cetak": count_siap_cetak,
                    "perlu_vendor": count_perlu_vendor,
                    "belum_ada_referensi": count_belum_ada_referensi
                },
                "total_kode_referensi": len(all_refs)
            },
            "items": rekap_items
        }
    finally:
        ref_session.close()
        main_session.close()


# ==============================================================
# LAYANAN USULAN KIB (KARTU INVENTARIS BARANG / BELANJA MODAL ASET)
# ==============================================================

def get_usul_kib_list(tahun=None, bulan=None):
    """
    Mengambil daftar usulan belanja barang/aset KIB berdasarkan filter tahun & bulan.
    Jika database KIB masih kosong dan ada transaksi BHM di BKU, lakukan auto-sinkronisasi awal.
    """
    session = SessionLocal()
    try:
        thn = str(tahun or "").strip()
        bln = str(bulan or "").strip()

        query = session.query(UsulKIB)
        if thn and thn.lower() != "all":
            query = query.filter(UsulKIB.tahun == thn)
        if bln and bln.lower() not in ("all", "semua", ""):
            query = query.filter(UsulKIB.bulan == bln)

        items = query.order_by(UsulKIB.id.asc()).all()

        # Jika masih kosong sama sekali untuk tahun tersebut, coba auto-sync dari transaksi BHM
        if not items and thn and thn.lower() != "all":
            sync_kib_from_bhm(tahun=thn)
            query = session.query(UsulKIB).filter(UsulKIB.tahun == thn)
            if bln and bln.lower() not in ("all", "semua", ""):
                query = query.filter(UsulKIB.bulan == bln)
            items = query.order_by(UsulKIB.id.asc()).all()

        return [i.to_dict() for i in items]
    finally:
        session.close()


def save_usul_kib_item(data):
    """
    Menyimpan atau memperbarui satu item data Usulan Belanja Barang/Aset KIB.
    """
    session = SessionLocal()
    try:
        item_id = data.get("id")
        item = None
        if item_id:
            item = session.query(UsulKIB).filter(UsulKIB.id == item_id).first()

        if not item:
            item = UsulKIB()
            session.add(item)

        setattr(item, "tahun", str(data.get("tahun") or "2026").strip())
        setattr(item, "bulan", str(data.get("bulan") or "all").strip())
        setattr(item, "tahap", str(data.get("tahap") or "Dana BOSNAS Tahap 1").strip())
        setattr(item, "no_bukti", str(data.get("no_bukti") or "").strip())
        setattr(item, "nama_barang", str(data.get("nama_barang") or "Speaker Aktive").strip())
        setattr(item, "merk_type", str(data.get("merk_type") or "").strip())
        setattr(item, "bahan", str(data.get("bahan") or "").strip())
        setattr(item, "tgl_pembelian", str(data.get("tgl_pembelian") or "").strip())
        setattr(item, "asal_usul", str(data.get("asal_usul") or "Dana BOSNAS Tahap 1").strip())

        jml_val = data.get("jumlah_unit")
        jml = int(jml_val) if jml_val is not None else 1
        hrg_val = data.get("harga_unit")
        hrg = float(hrg_val) if hrg_val is not None else 0.0
        tot_val = data.get("jumlah_harga")
        tot = float(tot_val) if tot_val is not None else (jml * hrg)
        if tot == 0 and jml > 0 and hrg > 0:
            tot = jml * hrg
        elif hrg == 0 and jml > 0 and tot > 0:
            hrg = tot / jml

        setattr(item, "jumlah_unit", jml)
        setattr(item, "harga_unit", hrg)
        setattr(item, "jumlah_harga", tot)

        if "foto_barang" in data:
            setattr(item, "foto_barang", data.get("foto_barang"))

        setattr(item, "nama_kepsek", str(data.get("nama_kepsek") or "Mustasiuddin, S.Pd").strip())
        setattr(item, "nip_kepsek", str(data.get("nip_kepsek") or "198008102005021004").strip())
        setattr(item, "nama_penyimpan", str(data.get("nama_penyimpan") or "Tika Nofela, S.Pd").strip())
        setattr(item, "nip_penyimpan", str(data.get("nip_penyimpan") or "1993112122020122020").strip())
        setattr(item, "tgl_dokumen", str(data.get("tgl_dokumen") or "").strip())

        session.commit()
        session.refresh(item)
        return {"success": True, "data": item.to_dict()}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menyimpan Usul KIB: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def delete_usul_kib_item(item_id):
    """
    Menghapus satu item Usulan KIB.
    """
    session = SessionLocal()
    try:
        item = session.query(UsulKIB).filter(UsulKIB.id == item_id).first()
        if not item:
            return {"success": False, "error": "Item KIB tidak ditemukan"}
        session.delete(item)
        session.commit()
        return {"success": True}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menghapus item KIB {item_id}: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def sync_kib_from_bhm(tahun=None):
    """
    Menyinkronkan transaksi Belanja Modal (BHM) dari bendahara.db ke usul_kib.
    """
    ref_session = SessionLocal()
    main_session = MainSessionLocal()
    try:
        thn = str(tahun or "2026").strip()
        tx_query = main_session.query(Transaksi).filter(
            Transaksi.pengeluaran != None,
            Transaksi.pengeluaran > 0
        )
        if thn and thn.lower() not in ("all", "semua"):
            tx_query = tx_query.filter(
                or_(
                    Transaksi.tahun == thn,
                    Transaksi.tanggal.contains(thn)
                )
            )

        transactions = tx_query.all()

        # Ambil daftar referensi rekening BHM
        bhm_refs = {r.kode_rekening.strip() for r in ref_session.query(ReferensiRekening).filter(ReferensiRekening.blok_belanja == 'bhm').all()}

        # Cari yang sudah ada di usul_kib agar tidak menduplikasi
        existing_nb = {k.no_bukti.strip() for k in ref_session.query(UsulKIB).filter(UsulKIB.tahun == thn).all() if k.no_bukti}

        created_count = 0
        for tx in transactions:
            kode = str(tx.kode_rekening or "").strip()
            nb = str(tx.no_bukti or "").strip()
            uraian = str(tx.uraian or "").lower()
            is_bhm = (
                kode in bhm_refs or
                kode.startswith("5.2") or
                "modal" in uraian or
                "peralatan" in uraian or
                "mesin" in uraian
            )

            if is_bhm and nb not in existing_nb:
                # Format tanggal BKU YYYY-MM-DD -> DD-Mon-YY
                tgl_str = str(tx.tanggal or "")
                bulan_num = "all"
                if tgl_str and len(tgl_str) >= 7:
                    parts = tgl_str.split("-")
                    if len(parts) >= 2:
                        bulan_num = parts[1]

                tahap_val = "Dana BOSNAS Tahap 1"
                if bulan_num.isdigit() and int(bulan_num) > 6:
                    tahap_val = "Dana BOSNAS Tahap 2"

                nilai_pengeluaran = float(getattr(tx, "pengeluaran", 0.0) or 0.0)

                new_kib = UsulKIB(
                    tahun=thn,
                    bulan=bulan_num,
                    tahap=tahap_val,
                    no_bukti=nb,
                    nama_barang=str(tx.uraian or "Belanja Modal / Aset"),
                    merk_type="Standar Pabrik",
                    bahan="Elektronik / Logam",
                    tgl_pembelian=tgl_str,
                    asal_usul="Dana BOSNAS Tahap 1",
                    jumlah_unit=1,
                    harga_unit=nilai_pengeluaran,
                    jumlah_harga=nilai_pengeluaran,
                    foto_barang="",
                    nama_kepsek="Mustasiuddin, S.Pd",
                    nip_kepsek="198008102005021004",
                    nama_penyimpan="Tika Nofela, S.Pd",
                    nip_penyimpan="1993112122020122020",
                    tgl_dokumen=tgl_str
                )
                ref_session.add(new_kib)
                existing_nb.add(nb)
                created_count += 1

        if created_count > 0:
            ref_session.commit()
        return {"success": True, "synced_count": created_count}
    except Exception as e:
        ref_session.rollback()
        logger.error(f"Gagal sinkronisasi BHM ke Usul KIB: {e}")
        return {"success": False, "error": str(e)}
    finally:
        ref_session.close()
        main_session.close()


# ==============================================================
# LAYANAN PENCATATAN ASET HABIS PAKAI (BUKU PENERIMAAN PERSEDIAAN)
# ==============================================================

BHP_PERSEDIAAN_MAP = {
    item["kode_rekening"].replace(" ", "").strip(): item
    for item in BHP_PERSEDIAAN_REKENING_DATA
}


def _extract_bulan_from_tanggal(tgl_str: str) -> str:
    """Mengekstrak bulan ('01'..'12') dari tanggal berformat YYYY-MM-DD, DD-MM-YYYY, atau DD/MM/YYYY."""
    if not tgl_str:
        return "all"
    s = str(tgl_str).strip()
    import re
    m_iso = re.match(r"^(20\d{2}|19\d{2})[-/](\d{1,2})[-/](\d{1,2})", s)
    if m_iso:
        return m_iso.group(2).zfill(2)
    m_dmy = re.match(r"^(\d{1,2})[-/](\d{1,2})[-/](20\d{2}|19\d{2})", s)
    if m_dmy:
        return m_dmy.group(2).zfill(2)
    return "all"


SATUAN_BARANG_STANDARD = [
    "Pcs", "Buah", "Unit", "Set", "Paket", "Pak", "Pack", "Rim", "Lembar",
    "Eksemplar", "Buku", "Jilid", "Botol", "Kg", "Gram", "Ons", "Liter", "Ml",
    "Galon", "Jerigen", "Kaleng", "Pail", "Tube", "Sachet", "Strip", "Vial",
    "Ampul", "Kotak", "Box", "Dus", "Dos", "Karton", "Lusin", "Kodi", "Gross",
    "Roll", "Gulung", "Meter", "Cm", "Batang", "Biji", "Ikat", "Karung", "Sak",
    "Pasang", "Tabung", "Keping", "Blok", "Bungkus", "KWh", "VA", "Kegiatan",
    "Orang", "Bulan", "Tahun"
]


def _guess_satuan_from_uraian(uraian: str, kode_rekening: str) -> str:
    """
    Mendeteksi satuan barang paling akurat dari nama/uraian barang dan kode rekening.
    Mencakup Botol, Kg, Eksemplar, Pak, Rim, Lembar, Kaleng, Liter, Buah, Set, Kotak, Meter, dll.
    """
    u = (uraian or "").lower()
    kode = (kode_rekening or "").replace(" ", "").strip()

    # 1. Deteksi satuan eksplisit atau spesifikasi khas pada uraian barang
    if any(k in u for k in ("eksemplar", "eks ", "buku", "modul", "lks", "rapor", "raport", "majalah", "ensiklopedia", "kamus")):
        return "Eksemplar"
    if any(k in u for k in ("botol", "sabun", "pembersih", "pel lantai", "herbisida", "obat rumput", "antiseptik", "hand sanitizer", "alkohol", "dettol", "wipol", "sunlight", "mama lemon", "sos ", "cairan")):
        return "Botol"
    if any(k in u for k in ("kilogram", " kg", "kg ", "semen", "beras", "pupuk", "paku", "dempul")):
        if "sak" in u or "semen" in u:
            return "Sak"
        return "Kg"
    if any(k in u for k in ("galon",)):
        return "Galon"
    if any(k in u for k in ("jerigen", "dirigen")):
        return "Jerigen"
    if any(k in u for k in ("pail",)):
        return "Pail"
    if any(k in u for k in ("kaleng", "cat tembok", "cat penutup", "cat minyak", "cat kayu", "cat besi", "cat-", "cat ")):
        return "Kaleng"
    if any(k in u for k in ("liter", "bbm", "pertalite", "pertamax", "solar", "oli", "bensin", "thinner", "tiner")):
        return "Liter"
    if any(k in u for k in ("kertas", "hvs", "folio", "f4", "a4", "rim")):
        return "Rim"
    if any(k in u for k in ("tisu", "tissue", "plastik sampah", "sticky notes", "stiky notes", "amplop", "pak", "pack")):
        return "Pak"
    if any(k in u for k in ("tinta printer", "tinta ", "isi 4", "set", "paket")):
        return "Set"
    if any(k in u for k in ("kotak", "box", "isi staples", "paper clip", "binder clip", "klip", "kapur", "masker")):
        return "Kotak"
    if any(k in u for k in ("dus", "dos", "karton")):
        return "Dus"
    if any(k in u for k in ("lusin",)):
        return "Lusin"
    if any(k in u for k in ("strip", "tablet", "kapsul", "paracetamol", "betadine", "plester")):
        return "Strip" if any(t in u for t in ("strip", "tablet", "kapsul", "paracetamol")) else "Botol"
    if any(k in u for k in ("sachet", "bungkus")):
        return "Sachet" if "sachet" in u else "Bungkus"
    if any(k in u for k in ("tube", "salep", "pasta gigi")):
        return "Tube"
    if any(k in u for k in ("tabung", "gas", "lpg", "apar")):
        return "Tabung"
    if any(k in u for k in ("karung",)):
        return "Karung"
    if any(k in u for k in ("sak",)):
        return "Sak"
    if any(k in u for k in ("roll", "gulung", "lakban", "isolasi", "selotip")):
        return "Roll"
    if any(k in u for k in ("pasang", "sepatu", "kaos kaki", "sarung tangan", "sandal")):
        return "Pasang"
    if any(k in u for k in ("batang", "kayu", "besi", "pipa", "paralon")):
        return "Batang"
    if any(k in u for k in ("map ", "map plastik", "lembar", "materai", "meterai", "fotokopi", "fotocopy", "cetak", "spanduk", "banner", "piagam", "sertifikat")):
        return "Lembar"
    if any(k in u for k in ("kabel hdmi", "hdmi kabel", "kabel usb", "kabel power", "kabel lan", "adaptor", "mouse", "keyboard", "flashdisk")):
        return "Pcs"
    if any(k in u for k in ("kabel", "selang", "tali", "kain", "meter")):
        return "Meter"
    if any(k in u for k in ("penyambungan", "daya", "va", "kwh")):
        return "Unit"
    if any(k in u for k in ("spidol", "pulpen", "bolpoin", "pena", "pensil", "penghapus", "penggaris", "gunting", "stapler", "sapu", "pel", "ember", "bola", "raket", "net ", "lampu", "saklar", "stop kontak", "baterai")):
        return "Buah"

    # 2. Fallback berdasarkan 12 Kode Rekening Belanja Barang Habis Pakai
    rekening_default = {
        "5.1.02.01.01.0001": "Buah",
        "5.1.02.01.01.0004": "Liter",
        "5.1.02.01.01.0024": "Buah",
        "5.1.02.01.01.0025": "Rim",
        "5.1.02.01.01.0026": "Eksemplar",
        "5.1.02.01.01.0027": "Lembar",
        "5.1.02.01.01.0029": "Pcs",
        "5.1.02.01.01.0030": "Buah",
        "5.1.02.01.01.0031": "Buah",
        "5.1.02.01.01.0034": "Buah",
        "5.1.02.01.01.0037": "Kotak",
        "5.1.02.01.01.0038": "Botol",
    }
    return rekening_default.get(kode, "Pcs")


def _guess_penggunaan_from_item(uraian: str, kode_rekening: str) -> str:
    """Memberikan nilai default Penggunaan yang informatif untuk Kartu Persediaan Barang."""
    u = (uraian or "").lower()
    kode = (kode_rekening or "").replace(" ", "").strip()
    if any(k in u for k in ("sabun", "pel", "sapu", "plastik sampah", "pembersih", "obat rumput", "herbisida")) or kode == "5.1.02.01.01.0038":
        return "Petugas Kebersihan"
    if kode == "5.1.02.01.01.0037" or any(k in u for k in ("obat", "uks", "p3k", "masker")):
        return "Ruang UKS"
    if kode == "5.1.02.01.01.0034" or any(k in u for k in ("bola", "raket", "olah raga", "olahraga")):
        return "Kegiatan Olahraga"
    if kode == "5.1.02.01.01.0001" or any(k in u for k in ("cat", "semen", "paku", "bangunan")):
        return "Pemeliharaan Sekolah"
    if kode in ("5.1.02.01.01.0024", "5.1.02.01.01.0025", "5.1.02.01.01.0029"):
        return "Kepsek & Guru"
    return "Operasional Sekolah"


def get_persediaan_satuan_list():
    """Mengembalikan daftar lengkap satuan standar + satuan kustom yang sudah ada di DB."""
    session = SessionLocal()
    try:
        db_units = [
            str(r[0]).strip()
            for r in session.query(PersediaanBHP.satuan_barang).distinct().all()
            if r[0] and str(r[0]).strip()
        ]
        merged = list(SATUAN_BARANG_STANDARD)
        existing_lower = {u.lower() for u in merged}
        for u in db_units:
            if u.lower() not in existing_lower:
                merged.append(u)
                existing_lower.add(u.lower())
        return merged
    finally:
        session.close()


def auto_fill_persediaan_satuan(tahun=None, overwrite_generic=True):
    """
    Memastikan setiap baris pembelanjaan persediaan memiliki satuan barang dan
    penggunaan yang tepat sesuai data uraian & kode rekening.
    """
    session = SessionLocal()
    try:
        thn = str(tahun or "all").strip()
        q = session.query(PersediaanBHP)
        if thn and thn.lower() not in ("all", "semua"):
            q = q.filter(PersediaanBHP.tahun == thn)
        rows = q.all()
        updated = 0
        for r in rows:
            cur_satuan = str(r.satuan_barang or "").strip()
            guessed = _guess_satuan_from_uraian(r.nama_barang or "", r.kode_rekening or "")
            changed = False
            if not cur_satuan or (overwrite_generic and cur_satuan.lower() == "pcs" and guessed.lower() != "pcs"):
                setattr(r, "satuan_barang", guessed)
                changed = True
            if not str(getattr(r, "gudang", None) or "").strip():
                setattr(r, "gudang", "Gudang Sekolah")
                changed = True
            if (r.jenis_transaksi or "penerimaan") == "pengeluaran" and not str(getattr(r, "penggunaan", None) or "").strip():
                setattr(r, "penggunaan", _guess_penggunaan_from_item(r.nama_barang or "", r.kode_rekening or ""))
                changed = True
            if changed:
                updated += 1
        if updated > 0:
            session.commit()
        return {"success": True, "updated_count": updated}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal auto-fill satuan persediaan: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def get_bhp_persediaan_rekening_list():
    """Mengembalikan 12 Kode Rekening Belanja Barang Habis Pakai (Persediaan) beserta statusnya di Master Referensi."""
    ensure_bhp_persediaan_referensi()
    session = SessionLocal()
    try:
        refs = {
            (r.kode_rekening or "").replace(" ", "").strip(): r.to_dict()
            for r in session.query(ReferensiRekening).all()
        }
        result = []
        for idx, item in enumerate(BHP_PERSEDIAAN_REKENING_DATA, start=1):
            kode = item["kode_rekening"]
            result.append({
                "no": idx,
                "kode_rekening": kode,
                "nama_barang": item["nama_singkat"],
                "rincian_objek": item["rincian_objek"],
                "kode_barang_prefix": item["kode_barang_prefix"],
                "in_master_referensi": kode in refs,
            })
        return result
    finally:
        session.close()


def _month_to_int(bln_str: str) -> int:
    try:
        m = int(str(bln_str or "0").strip())
        return m if 1 <= m <= 12 else 0
    except (ValueError, TypeError):
        return 0


def get_persediaan_list(tahun=None, bulan=None, kode_rekening=None, jenis="penerimaan", start_month=None, end_month=None):
    """
    Mengambil daftar Pencatatan Aset Habis Pakai (Buku Penerimaan / Buku Pengeluaran Persediaan).
    Mendukung filter jenis ('penerimaan' | 'pengeluaran' | 'all') dan akumulasi rentang bulan (start_month..end_month, default 1..12).
    """
    ensure_bhp_persediaan_referensi()
    session = SessionLocal()
    try:
        thn = str(tahun).strip() if tahun else ""
        bln = str(bulan).strip() if bulan else ""
        kode_filter = str(kode_rekening).replace(" ", "").strip() if kode_rekening else ""
        jenis_clean = str(jenis or "penerimaan").strip().lower()

        m_start = _month_to_int(start_month) if start_month not in (None, "", "all") else 0
        m_end = _month_to_int(end_month) if end_month not in (None, "", "all") else 0
        if m_start and not m_end:
            m_end = 12
        if m_end and not m_start:
            m_start = 1
        if m_start and m_end and m_start > m_end:
            m_start, m_end = m_end, m_start

        def build_query():
            q = session.query(PersediaanBHP)
            if jenis_clean in ("penerimaan", "pengeluaran"):
                q = q.filter(PersediaanBHP.jenis_transaksi == jenis_clean)
            if thn and thn.lower() not in ("all", "semua"):
                q = q.filter(PersediaanBHP.tahun == thn)
            if bln and bln.lower() not in ("all", "semua"):
                q = q.filter(PersediaanBHP.bulan == bln.zfill(2))
            if kode_filter and kode_filter.lower() not in ("all", "semua"):
                q = q.filter(PersediaanBHP.kode_rekening == kode_filter)
            rows = q.order_by(PersediaanBHP.tahun.asc(), PersediaanBHP.bulan.asc(), PersediaanBHP.id.asc()).all()
            if m_start and m_end:
                filtered = []
                for r in rows:
                    rm = _month_to_int(r.bulan) or _month_to_int(_extract_bulan_from_tanggal(r.tanggal))
                    if rm == 0 or (m_start <= rm <= m_end):
                        filtered.append(r)
                return filtered
            return rows

        items = build_query()

        # Auto-sync pertama kali untuk penerimaan bila belum ada catatan sama sekali
        if not items and jenis_clean == "penerimaan" and not bln and not kode_filter and (not m_start or (m_start == 1 and m_end == 12)):
            sync_persediaan_from_bhp(tahun=thn or "all")
            items = build_query()

        return [i.to_dict() for i in items]
    finally:
        session.close()


def sync_pengeluaran_from_penerimaan(tahun=None):
    """
    Menyalin otomatis seluruh data Penerimaan Persediaan (Bulan 1 s/d 12) yang belum
    tercatat pengeluarannya ke Buku Pengeluaran Persediaan agar pengeluaran terakumulasi
    dari bulan 1 sampai 12 tanpa input ulang manual.
    """
    session = SessionLocal()
    try:
        thn = str(tahun or "all").strip()
        q = session.query(PersediaanBHP).filter(PersediaanBHP.jenis_transaksi == "penerimaan")
        if thn and thn.lower() not in ("all", "semua"):
            q = q.filter(PersediaanBHP.tahun == thn)
        penerimaan_rows = q.order_by(PersediaanBHP.tahun.asc(), PersediaanBHP.bulan.asc(), PersediaanBHP.id.asc()).all()

        existing_src_ids = {
            r.sumber_penerimaan_id
            for r in session.query(PersediaanBHP.sumber_penerimaan_id)
            .filter(PersediaanBHP.jenis_transaksi == "pengeluaran", PersediaanBHP.sumber_penerimaan_id != None)
            .all()
        }

        created_count = 0
        for src in penerimaan_rows:
            if src.id in existing_src_ids:
                continue
            out_item = PersediaanBHP(
                tx_id=None,
                jenis_transaksi="pengeluaran",
                sumber_penerimaan_id=src.id,
                tahun=src.tahun,
                bulan=src.bulan,
                tanggal=src.tanggal,
                kode_rekening=src.kode_rekening,
                kategori_barang=src.kategori_barang,
                dokumen_nomor=src.dokumen_nomor,
                dokumen_nama=src.dokumen_nama or "Nota Pesanan",
                penyedia=getattr(src, "penyedia", None) or "",
                ba_penerimaan_nomor=getattr(src, "ba_penerimaan_nomor", None) or "",
                ba_penerimaan_tanggal=getattr(src, "ba_penerimaan_tanggal", None) or "",
                kode_barang=src.kode_barang,
                nama_barang=src.nama_barang,
                nusp=src.nusp or "-",
                spesifikasi_barang=src.spesifikasi_barang or "-",
                gudang=getattr(src, "gudang", None) or "Gudang Sekolah",
                merk=getattr(src, "merk", None) or "",
                penggunaan=getattr(src, "penggunaan", None) or _guess_penggunaan_from_item(src.nama_barang or "", src.kode_rekening or ""),
                jumlah=src.jumlah,
                satuan_barang=src.satuan_barang or _guess_satuan_from_uraian(src.nama_barang or "", src.kode_rekening or ""),
                harga_satuan=src.harga_satuan,
                nilai_total=src.nilai_total,
                keterangan=src.keterangan or "",
                nama_kepsek=src.nama_kepsek,
                nip_kepsek=src.nip_kepsek,
                nama_pengurus_barang=src.nama_pengurus_barang,
                nip_pengurus_barang=src.nip_pengurus_barang,
                tgl_dokumen=src.tgl_dokumen,
            )
            session.add(out_item)
            existing_src_ids.add(src.id)
            created_count += 1

        if created_count > 0:
            session.commit()

        return {
            "success": True,
            "synced_count": created_count,
            "message": f"Sinkronisasi selesai! {created_count} item pengeluaran baru ditambahkan dari Buku Penerimaan Persediaan."
        }
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal sinkronisasi pengeluaran persediaan: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def get_persediaan_akumulasi_bulanan(tahun=None):
    """
    Menghitung rekapitulasi & akumulasi Penerimaan serta Pengeluaran Persediaan
    mulai dari Bulan 1 (Januari) sampai Bulan 12 (Desember).
    """
    BULAN_NAMA = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ]
    session = SessionLocal()
    try:
        thn = str(tahun or "all").strip()
        q = session.query(PersediaanBHP)
        if thn and thn.lower() not in ("all", "semua"):
            q = q.filter(PersediaanBHP.tahun == thn)
        rows = q.all()

        monthly = {
            m: {
                "bulan": m,
                "bulan_str": str(m).zfill(2),
                "nama_bulan": BULAN_NAMA[m - 1],
                "penerimaan_count": 0,
                "penerimaan_qty": 0.0,
                "penerimaan_nilai": 0.0,
                "pengeluaran_count": 0,
                "pengeluaran_qty": 0.0,
                "pengeluaran_nilai": 0.0,
            }
            for m in range(1, 13)
        }

        for r in rows:
            m = _month_to_int(r.bulan) or _month_to_int(_extract_bulan_from_tanggal(r.tanggal))
            if not (1 <= m <= 12):
                continue
            bucket = monthly[m]
            qty = float(r.jumlah or 0.0)
            val = float(r.nilai_total or 0.0)
            if (r.jenis_transaksi or "penerimaan").lower() == "pengeluaran":
                bucket["pengeluaran_count"] += 1
                bucket["pengeluaran_qty"] += qty
                bucket["pengeluaran_nilai"] += val
            else:
                bucket["penerimaan_count"] += 1
                bucket["penerimaan_qty"] += qty
                bucket["penerimaan_nilai"] += val

        akum_terima = 0.0
        akum_keluar = 0.0
        akum_keluar_qty = 0.0
        result = []
        for m in range(1, 13):
            b = monthly[m]
            akum_terima += b["penerimaan_nilai"]
            akum_keluar += b["pengeluaran_nilai"]
            akum_keluar_qty += b["pengeluaran_qty"]
            b["akumulasi_penerimaan_nilai"] = akum_terima
            b["akumulasi_pengeluaran_nilai"] = akum_keluar
            b["akumulasi_pengeluaran_qty"] = int(akum_keluar_qty) if akum_keluar_qty == int(akum_keluar_qty) else round(akum_keluar_qty, 2)
            b["saldo_nilai"] = akum_terima - akum_keluar
            result.append(b)

        return {
            "tahun": thn,
            "months": result,
            "total_penerimaan_nilai": akum_terima,
            "total_pengeluaran_nilai": akum_keluar,
            "saldo_akhir_nilai": akum_terima - akum_keluar,
        }
    finally:
        session.close()


def save_persediaan_item(data):
    """Menyimpan atau memperbarui satu baris Buku Penerimaan Persediaan."""
    session = SessionLocal()
    try:
        item_id = data.get("id")
        item = None
        is_existing = False
        old_nama = ""
        old_dok = ""
        old_rek = ""
        if item_id:
            item = session.query(PersediaanBHP).filter(PersediaanBHP.id == item_id).first()
            if item:
                is_existing = True
                old_nama = str(getattr(item, "nama_barang", None) or "").strip()
                old_dok = str(getattr(item, "dokumen_nomor", None) or "").strip()
                old_rek = str(getattr(item, "kode_rekening", None) or "").replace(" ", "").strip()

        if not item:
            item = PersediaanBHP()
            session.add(item)

        kode_rek = str(data.get("kode_rekening") or "").replace(" ", "").strip()
        bhp_info = BHP_PERSEDIAAN_MAP.get(kode_rek)

        # Jika kode rekening barang diisi manual & belum ada di Master Referensi, otomatis tambahkan!
        if kode_rek:
            exists_ref = session.query(ReferensiRekening).filter(
                ReferensiRekening.kode_rekening == kode_rek
            ).first()
            if not exists_ref:
                new_ref = ReferensiRekening(
                    kode_rekening=kode_rek,
                    rincian_objek=(bhp_info["rincian_objek"] if bhp_info else str(data.get("kategori_barang") or data.get("nama_barang") or "Belanja Barang Habis Pakai")),
                    ppn=True,
                    pph21=False,
                    pph23=False,
                    pph4=False,
                    sspd=False,
                    blok_belanja="bhp",
                    keterangan="Ditambahkan otomatis dari Pencatatan Aset Habis Pakai (Persediaan)"
                )
                session.add(new_ref)

        tgl = str(data.get("tanggal") or "").strip()
        thn = str(data.get("tahun") or extract_tahun(tgl) or "2026").strip()
        bln = str(data.get("bulan") or "").strip()
        if not bln or bln.lower() == "all":
            bln = _extract_bulan_from_tanggal(tgl)

        setattr(item, "tahun", thn)
        setattr(item, "bulan", bln)
        setattr(item, "tanggal", tgl)
        jenis_val = str(data.get("jenis_transaksi") or getattr(item, "jenis_transaksi", None) or "penerimaan").strip().lower()
        setattr(item, "jenis_transaksi", "pengeluaran" if jenis_val == "pengeluaran" else "penerimaan")
        if "sumber_penerimaan_id" in data and data.get("sumber_penerimaan_id"):
            setattr(item, "sumber_penerimaan_id", int(data.get("sumber_penerimaan_id")))
        setattr(item, "kode_rekening", kode_rek)
        setattr(item, "kategori_barang", str(data.get("kategori_barang") or (bhp_info["nama_singkat"] if bhp_info else "")).strip())
        setattr(item, "dokumen_nomor", str(data.get("dokumen_nomor") or "").strip())
        setattr(item, "dokumen_nama", str(data.get("dokumen_nama") or "Nota Pesanan").strip())
        if "penyedia" in data:
            setattr(item, "penyedia", str(data.get("penyedia") or "").strip())
        if "ba_penerimaan_nomor" in data:
            setattr(item, "ba_penerimaan_nomor", str(data.get("ba_penerimaan_nomor") or "").strip())
        if "ba_penerimaan_tanggal" in data:
            setattr(item, "ba_penerimaan_tanggal", str(data.get("ba_penerimaan_tanggal") or "").strip())
        if "saldo_awal" in data:
            try:
                setattr(item, "saldo_awal", max(0.0, float(data.get("saldo_awal") or 0)))
            except (ValueError, TypeError):
                setattr(item, "saldo_awal", 0.0)
        setattr(item, "kode_barang", str(data.get("kode_barang") or (bhp_info["kode_barang_prefix"] if bhp_info else kode_rek)).strip())
        setattr(item, "nama_barang", str(data.get("nama_barang") or "").strip())
        setattr(item, "nusp", str(data.get("nusp") or "-").strip())
        setattr(item, "spesifikasi_barang", str(data.get("spesifikasi_barang") or "-").strip())
        if "gudang" in data or not getattr(item, "gudang", None):
            setattr(item, "gudang", str(data.get("gudang") or getattr(item, "gudang", None) or "Gudang Sekolah").strip())
        if "merk" in data:
            setattr(item, "merk", str(data.get("merk") or "").strip())
        if "penggunaan" in data:
            setattr(item, "penggunaan", str(data.get("penggunaan") or "").strip())
        elif (getattr(item, "jenis_transaksi", None) == "pengeluaran") and not getattr(item, "penggunaan", None):
            setattr(item, "penggunaan", _guess_penggunaan_from_item(str(data.get("nama_barang") or ""), kode_rek))

        try:
            jml = float(data.get("jumlah") if data.get("jumlah") not in (None, "") else 1)
        except (ValueError, TypeError):
            jml = 1.0
        if jml <= 0:
            jml = 1.0

        try:
            hrg = float(data.get("harga_satuan") if data.get("harga_satuan") not in (None, "") else 0)
        except (ValueError, TypeError):
            hrg = 0.0

        try:
            tot = float(data.get("nilai_total") if data.get("nilai_total") not in (None, "") else (jml * hrg))
        except (ValueError, TypeError):
            tot = jml * hrg

        if hrg > 0 and (data.get("nilai_total") in (None, "") or tot == 0):
            tot = jml * hrg
        elif hrg == 0 and tot > 0 and jml > 0:
            hrg = tot / jml

        setattr(item, "jumlah", jml)
        satuan_input = str(data.get("satuan_barang") or "").strip()
        if not satuan_input:
            satuan_input = _guess_satuan_from_uraian(str(data.get("nama_barang") or ""), kode_rek)
        setattr(item, "satuan_barang", satuan_input)
        setattr(item, "harga_satuan", hrg)
        setattr(item, "nilai_total", tot)
        setattr(item, "keterangan", str(data.get("keterangan") or "").strip())

        setattr(item, "nama_kepsek", str(data.get("nama_kepsek") or "Mustasiuddin, S.Pd").strip())
        setattr(item, "nip_kepsek", str(data.get("nip_kepsek") or "198008102005021004").strip())
        setattr(item, "nama_pengurus_barang", str(data.get("nama_pengurus_barang") or "Tika Nofela, S.Pd").strip())
        setattr(item, "nip_pengurus_barang", str(data.get("nip_pengurus_barang") or "1993112122020122020").strip())
        setattr(item, "tgl_dokumen", str(data.get("tgl_dokumen") or "").strip())

        # Sinkronisasi otomatis perubahan Nama Barang dari Buku Penerimaan ke Buku Pengeluaran
        synced_pengeluaran_count = 0
        new_nama = str(getattr(item, "nama_barang", None) or "").strip()
        if (
            is_existing
            and getattr(item, "jenis_transaksi", None) == "penerimaan"
            and new_nama
            and old_nama
            and new_nama != old_nama
        ):
            linked_keluar = session.query(PersediaanBHP).filter(
                PersediaanBHP.jenis_transaksi == "pengeluaran",
                PersediaanBHP.sumber_penerimaan_id == item.id
            ).all()
            seen_ids = set()
            for k in linked_keluar:
                if str(getattr(k, "nama_barang", None) or "").strip() != new_nama:
                    setattr(k, "nama_barang", new_nama)
                    synced_pengeluaran_count += 1
                seen_ids.add(k.id)

            # Fallback untuk baris pengeluaran lama yang belum memiliki sumber_penerimaan_id
            fallback_keluar = session.query(PersediaanBHP).filter(
                PersediaanBHP.jenis_transaksi == "pengeluaran",
                PersediaanBHP.sumber_penerimaan_id.is_(None),
                PersediaanBHP.nama_barang == old_nama
            ).all()
            for k in fallback_keluar:
                if k.id in seen_ids:
                    continue
                k_dok = str(getattr(k, "dokumen_nomor", None) or "").strip()
                k_rek = str(getattr(k, "kode_rekening", None) or "").replace(" ", "").strip()
                if (not old_dok or k_dok == old_dok) and (not old_rek or not k_rek or k_rek == old_rek):
                    setattr(k, "nama_barang", new_nama)
                    synced_pengeluaran_count += 1

        session.commit()
        session.refresh(item)
        return {
            "success": True,
            "data": item.to_dict(),
            "synced_pengeluaran_count": synced_pengeluaran_count
        }
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menyimpan item Persediaan BHP: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def delete_persediaan_item(item_id):
    """Menghapus satu baris Buku Penerimaan Persediaan."""
    session = SessionLocal()
    try:
        item = session.query(PersediaanBHP).filter(PersediaanBHP.id == item_id).first()
        if not item:
            return {"success": False, "error": "Data persediaan tidak ditemukan"}
        session.delete(item)
        session.commit()
        return {"success": True}
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal menghapus item Persediaan {item_id}: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


def sync_persediaan_from_bhp(tahun=None):
    """
    Menyinkronkan transaksi Belanja Barang Habis Pakai (BHP / Persediaan) dari bendahara.db
    ke tabel persediaan_bhp berdasarkan 12 kode rekening resmi Belanja Barang Habis Pakai
    (serta kode 5.1.02.01.01.* bertipe blok 'bhp' di Master Kode Referensi).
    Otomatis memastikan semua kode rekening BHP tersedia di Master Kode Referensi.
    """
    added_refs = ensure_bhp_persediaan_referensi()
    ref_session = SessionLocal()
    main_session = MainSessionLocal()
    try:
        thn = str(tahun or "all").strip()

        # Ambil seluruh referensi yang ada di Master Referensi
        all_refs = ref_session.query(ReferensiRekening).all()
        ref_map = {(r.kode_rekening or "").replace(" ", "").strip(): r for r in all_refs}

        # Hanya 12 kode rekening resmi Belanja Barang Habis Pakai (Persediaan)
        valid_bhp_codes = set(BHP_PERSEDIAAN_MAP.keys())

        # Query transaksi pengeluaran BKU
        tx_query = main_session.query(Transaksi).filter(
            Transaksi.pengeluaran != None,
            Transaksi.pengeluaran > 0
        )
        if thn and thn.lower() not in ("all", "semua"):
            tx_query = tx_query.filter(
                or_(
                    Transaksi.tahun == thn,
                    Transaksi.tanggal.contains(thn)
                )
            )

        transactions = tx_query.order_by(Transaksi.id.asc()).all()

        # Cegah duplikasi berdasarkan tx_id (khusus penerimaan)
        existing_tx_ids = {
            p.tx_id for p in ref_session.query(PersediaanBHP.tx_id)
            .filter(PersediaanBHP.jenis_transaksi == "penerimaan", PersediaanBHP.tx_id != None)
            .all()
        }

        # Hitung urutan per kode rekening untuk menghasilkan suffix kode barang rapi (00001, 00002, ...)
        seq_counter = {}
        created_count = 0
        auto_ref_added = list(added_refs)

        for tx in transactions:
            if tx.id in existing_tx_ids:
                continue

            kode = (tx.kode_rekening or "").replace(" ", "").strip()
            if not kode or kode not in valid_bhp_codes:
                continue

            # Jika kode rekening BHP belum ada di Master Kode Referensi, segera tambahkan otomatis!
            if kode not in ref_map:
                bhp_meta = BHP_PERSEDIAAN_MAP.get(kode)
                new_ref = ReferensiRekening(
                    kode_rekening=kode,
                    rincian_objek=(bhp_meta["rincian_objek"] if bhp_meta else f"Belanja Barang Habis Pakai ({kode})"),
                    ppn=True,
                    pph21=False,
                    pph23=False,
                    pph4=False,
                    sspd=False,
                    blok_belanja="bhp",
                    keterangan=(bhp_meta["keterangan"] if bhp_meta else "Ditambahkan otomatis saat sinkronisasi Belanja Barang Habis Pakai")
                )
                ref_session.add(new_ref)
                ref_map[kode] = new_ref
                auto_ref_added.append(kode)

            tx_tahun = str(tx.tahun or extract_tahun(tx.tanggal) or "2026").strip()
            tgl_str = str(tx.tanggal or "").strip()
            bln_str = _extract_bulan_from_tanggal(tgl_str)
            nilai = float(tx.pengeluaran or 0.0)
            uraian = str(tx.uraian or "Belanja Barang Habis Pakai").strip()
            nb = str(tx.no_bukti or f"BKU-{tx.id}").strip()

            bhp_info = BHP_PERSEDIAAN_MAP.get(kode)
            kategori = bhp_info["nama_singkat"] if bhp_info else (ref_map[kode].rincian_objek if kode in ref_map else "Belanja Barang Habis Pakai")
            prefix = bhp_info["kode_barang_prefix"] if bhp_info else f"1.1.12.01.03.{kode.split('.')[-1]}"

            seq_counter[prefix] = seq_counter.get(prefix, 0) + 1
            kode_brg_auto = f"{prefix}.{str(seq_counter[prefix]).zfill(5)}"
            satuan_auto = _guess_satuan_from_uraian(uraian, kode)

            new_item = PersediaanBHP(
                tx_id=tx.id,
                jenis_transaksi="penerimaan",
                tahun=tx_tahun,
                bulan=bln_str,
                tanggal=tgl_str,
                kode_rekening=kode,
                kategori_barang=kategori,
                dokumen_nomor=nb,
                dokumen_nama="Nota Pesanan",
                kode_barang=kode_brg_auto,
                nama_barang=uraian,
                nusp="-",
                spesifikasi_barang="-",
                gudang="Gudang Sekolah",
                merk="",
                penggunaan=_guess_penggunaan_from_item(uraian, kode),
                jumlah=1,
                satuan_barang=satuan_auto,
                harga_satuan=nilai,
                nilai_total=nilai,
                keterangan="",
                nama_kepsek="Mustasiuddin, S.Pd",
                nip_kepsek="198008102005021004",
                nama_pengurus_barang="Tika Nofela, S.Pd",
                nip_pengurus_barang="1993112122020122020",
                tgl_dokumen=tgl_str
            )
            ref_session.add(new_item)
            existing_tx_ids.add(tx.id)
            created_count += 1

        if created_count > 0 or auto_ref_added:
            ref_session.commit()

        return {
            "success": True,
            "synced_count": created_count,
            "added_referensi_codes": auto_ref_added,
            "message": (
                f"Sinkronisasi selesai! {created_count} barang habis pakai baru ditambahkan dari BKU"
                + (f" dan {len(auto_ref_added)} kode rekening baru diisi otomatis ke Master Referensi." if auto_ref_added else ".")
            )
        }
    except Exception as e:
        ref_session.rollback()
        logger.error(f"Gagal sinkronisasi BHP ke Persediaan: {e}")
        return {"success": False, "error": str(e)}
    finally:
        ref_session.close()
        main_session.close()


def preview_bhp_pdf_import(files_payload: list):
    """
    Mem-parsing satu atau beberapa file PDF 'REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG HABIS PAKAI)'
    dan memperkaya setiap baris dengan deteksi otomatis satuan barang, kategori 12 kode rekening BHP,
    serta status keberadaan di Master Kode Referensi.
    """
    try:
        from .bhp_pdf_parser import parse_bhp_pdf_bytes
    except ImportError:
        try:
            from laporan.bhp_pdf_parser import parse_bhp_pdf_bytes
        except ImportError:
            from backend.laporan.bhp_pdf_parser import parse_bhp_pdf_bytes

    ensure_bhp_persediaan_referensi()
    session = SessionLocal()
    try:
        all_refs = session.query(ReferensiRekening).all()
        ref_map = {(r.kode_rekening or "").replace(" ", "").strip(): r for r in all_refs}

        all_items = []
        files_summary = []
        merged_meta = {}

        for fname, raw_bytes in files_payload:
            parsed = parse_bhp_pdf_bytes(raw_bytes, filename=fname)
            meta = parsed.get("metadata") or {}
            if not merged_meta and meta:
                merged_meta = dict(meta)
            elif meta:
                for k, v in meta.items():
                    if v and not merged_meta.get(k):
                        merged_meta[k] = v

            enriched_count = 0
            for idx, row in enumerate(parsed.get("items") or []):
                kode_rek = (row.get("kode_rekening") or "").replace(" ", "").strip()
                bhp_info = BHP_PERSEDIAAN_MAP.get(kode_rek)
                ref_obj = ref_map.get(kode_rek)
                nama_brg = row.get("nama_barang") or ""
                kategori = (
                    bhp_info["nama_singkat"]
                    if bhp_info
                    else (ref_obj.rincian_objek if ref_obj else "Belanja Barang Habis Pakai")
                )
                satuan = _guess_satuan_from_uraian(nama_brg, kode_rek)
                penggunaan = _guess_penggunaan_from_item(nama_brg, kode_rek)
                no_bukti = row.get("dokumen_nomor") or ""

                all_items.append({
                    **row,
                    "sumber_pdf": fname,
                    "kategori_barang": kategori,
                    "satuan_barang": satuan,
                    "nusp": "-",
                    "spesifikasi_barang": "-",
                    "gudang": "Gudang Sekolah",
                    "merk": "",
                    "penggunaan": penggunaan,
                    "penyedia": "",
                    "ba_penerimaan_nomor": f"BAST/{no_bukti}" if no_bukti else "",
                    "ba_penerimaan_tanggal": row.get("tanggal") or "",
                    "saldo_awal": 0,
                    "keterangan": f"Import PDF BHP ({fname})" if fname else "Import PDF BHP",
                    "in_master_referensi": kode_rek in ref_map,
                })
                enriched_count += 1

            files_summary.append({
                "filename": fname,
                "page_count": parsed.get("page_count", 1),
                "count": enriched_count,
                "total_nilai": parsed.get("total_nilai", 0.0),
                "bulan": meta.get("bulan", ""),
                "bulan_nama": meta.get("bulan_nama", ""),
                "tahun": meta.get("tahun", ""),
            })

        total_nilai = sum(float(i.get("nilai_total") or 0.0) for i in all_items)
        return {
            "success": True,
            "metadata": merged_meta,
            "files": files_summary,
            "items": all_items,
            "count": len(all_items),
            "total_nilai": round(total_nilai, 2),
        }
    except Exception as e:
        logger.error(f"Gagal preview import PDF BHP: {e}")
        return {"success": False, "error": f"Gagal membaca PDF BHP: {str(e)}"}
    finally:
        session.close()


def commit_bhp_pdf_import(payload: dict):
    """
    Menyimpan hasil ekstraksi PDF BHP (Rekapitulasi Realisasi Belanja Dana BOSP - Barang Habis Pakai)
    ke tabel persediaan_bhp (Penerimaan, Pengeluaran, atau Keduanya sekaligus).
    Otomatis menambahkan kode rekening baru ke Master Kode Referensi jika belum terdaftar.
    """
    ensure_bhp_persediaan_referensi()
    items = payload.get("items") or []
    if not items:
        return {"success": False, "error": "Tidak ada baris barang untuk disimpan."}

    target = str(payload.get("target") or "both").strip().lower()
    if target not in ("penerimaan", "pengeluaran", "both"):
        target = "both"
    replace_existing = bool(payload.get("replace_existing", True))
    default_penyedia = str(payload.get("default_penyedia") or "").strip()
    default_penggunaan = str(payload.get("default_penggunaan") or "").strip()
    nama_kepsek = str(payload.get("nama_kepsek") or "Mustasiuddin, S.Pd").strip()
    nip_kepsek = str(payload.get("nip_kepsek") or "19800810 200502 1 004").strip()
    nama_pengurus = str(payload.get("nama_pengurus_barang") or "Nur Idawati, S.Pd.SD").strip()
    nip_pengurus = str(payload.get("nip_pengurus_barang") or "19860518 202221 2 014").strip()

    session = SessionLocal()
    try:
        all_refs = session.query(ReferensiRekening).all()
        ref_map = {(r.kode_rekening or "").replace(" ", "").strip(): r for r in all_refs}
        added_refs = []

        # Jika replace_existing=True, hapus data lama pada kombinasi (tahun, bulan) yang sama
        replaced_count = 0
        if replace_existing:
            periods = set()
            for row in items:
                thn = str(row.get("tahun") or extract_tahun(row.get("tanggal")) or "2026").strip()
                bln = str(row.get("bulan") or _extract_bulan_from_tanggal(row.get("tanggal")) or "").strip().zfill(2)
                if thn and bln and bln != "00":
                    periods.add((thn, bln))

            jenis_targets = ["penerimaan", "pengeluaran"] if target == "both" else [target]
            for thn, bln in periods:
                deleted = (
                    session.query(PersediaanBHP)
                    .filter(
                        PersediaanBHP.tahun == thn,
                        PersediaanBHP.bulan == bln,
                        PersediaanBHP.jenis_transaksi.in_(jenis_targets),
                    )
                    .delete(synchronize_session=False)
                )
                replaced_count += int(deleted or 0)

        saved_penerimaan = 0
        saved_pengeluaran = 0

        for row in items:
            nama_brg = str(row.get("nama_barang") or "").strip()
            if not nama_brg:
                continue

            kode_rek = str(row.get("kode_rekening") or "").replace(" ", "").strip()
            bhp_info = BHP_PERSEDIAAN_MAP.get(kode_rek)

            # Auto-isi Master Kode Referensi bila kode rekening belum ada
            if kode_rek and kode_rek not in ref_map:
                new_ref = ReferensiRekening(
                    kode_rekening=kode_rek,
                    rincian_objek=(bhp_info["rincian_objek"] if bhp_info else f"Belanja Barang Habis Pakai ({kode_rek})"),
                    ppn=True,
                    pph21=False,
                    pph23=False,
                    pph4=False,
                    sspd=False,
                    blok_belanja="bhp",
                    keterangan=(bhp_info["keterangan"] if bhp_info else "Ditambahkan otomatis dari Import PDF BHP")
                )
                session.add(new_ref)
                ref_map[kode_rek] = new_ref
                added_refs.append(kode_rek)

            tgl = str(row.get("tanggal") or "").strip()
            thn = str(row.get("tahun") or extract_tahun(tgl) or "2026").strip()
            bln = str(row.get("bulan") or _extract_bulan_from_tanggal(tgl) or "01").strip().zfill(2)
            kategori = str(row.get("kategori_barang") or (bhp_info["nama_singkat"] if bhp_info else "Belanja Barang Habis Pakai")).strip()
            no_bukti = str(row.get("dokumen_nomor") or "").strip()
            dok_nama = str(row.get("dokumen_nama") or "Nota Pesanan").strip()
            kode_brg = str(row.get("kode_barang") or kode_rek).strip()
            satuan = str(row.get("satuan_barang") or "").strip() or _guess_satuan_from_uraian(nama_brg, kode_rek)
            penggunaan = str(row.get("penggunaan") or "").strip() or default_penggunaan or _guess_penggunaan_from_item(nama_brg, kode_rek)
            penyedia = str(row.get("penyedia") or "").strip() or default_penyedia
            ba_no = str(row.get("ba_penerimaan_nomor") or "").strip() or (f"BAST/{no_bukti}" if no_bukti else "")
            ba_tgl = str(row.get("ba_penerimaan_tanggal") or "").strip() or tgl
            gudang = str(row.get("gudang") or "Gudang Sekolah").strip()
            merk = str(row.get("merk") or "").strip()
            nusp = str(row.get("nusp") or "-").strip()
            spek = str(row.get("spesifikasi_barang") or "-").strip()
            ket = str(row.get("keterangan") or "").strip()

            try:
                jml = float(row.get("jumlah") or 1)
            except (ValueError, TypeError):
                jml = 1.0
            if jml <= 0:
                jml = 1.0
            try:
                hrg = float(row.get("harga_satuan") or 0)
            except (ValueError, TypeError):
                hrg = 0.0
            try:
                tot = float(row.get("nilai_total") or (jml * hrg))
            except (ValueError, TypeError):
                tot = jml * hrg
            if tot <= 0 and jml > 0 and hrg > 0:
                tot = jml * hrg
            elif hrg <= 0 and jml > 0 and tot > 0:
                hrg = tot / jml

            try:
                saldo_awal = max(0.0, float(row.get("saldo_awal") or 0))
            except (ValueError, TypeError):
                saldo_awal = 0.0

            penerimaan_obj = None
            if target in ("penerimaan", "both"):
                penerimaan_obj = PersediaanBHP(
                    tx_id=None,
                    jenis_transaksi="penerimaan",
                    tahun=thn,
                    bulan=bln,
                    tanggal=tgl,
                    kode_rekening=kode_rek,
                    kategori_barang=kategori,
                    dokumen_nomor=no_bukti,
                    dokumen_nama=dok_nama,
                    penyedia=penyedia,
                    ba_penerimaan_nomor=ba_no,
                    ba_penerimaan_tanggal=ba_tgl,
                    kode_barang=kode_brg,
                    nama_barang=nama_brg,
                    nusp=nusp,
                    spesifikasi_barang=spek,
                    gudang=gudang,
                    merk=merk,
                    penggunaan=penggunaan,
                    saldo_awal=saldo_awal,
                    jumlah=jml,
                    satuan_barang=satuan,
                    harga_satuan=hrg,
                    nilai_total=tot,
                    keterangan=ket,
                    nama_kepsek=nama_kepsek,
                    nip_kepsek=nip_kepsek,
                    nama_pengurus_barang=nama_pengurus,
                    nip_pengurus_barang=nip_pengurus,
                    tgl_dokumen=tgl,
                )
                session.add(penerimaan_obj)
                session.flush()  # Dapatkan penerimaan_obj.id untuk link pengeluaran
                saved_penerimaan += 1

            if target in ("pengeluaran", "both"):
                pengeluaran_obj = PersediaanBHP(
                    tx_id=None,
                    jenis_transaksi="pengeluaran",
                    sumber_penerimaan_id=penerimaan_obj.id if penerimaan_obj else None,
                    tahun=thn,
                    bulan=bln,
                    tanggal=tgl,
                    kode_rekening=kode_rek,
                    kategori_barang=kategori,
                    dokumen_nomor=no_bukti,
                    dokumen_nama=dok_nama,
                    penyedia=penyedia,
                    ba_penerimaan_nomor=ba_no,
                    ba_penerimaan_tanggal=ba_tgl,
                    kode_barang=kode_brg,
                    nama_barang=nama_brg,
                    nusp=nusp,
                    spesifikasi_barang=spek,
                    gudang=gudang,
                    merk=merk,
                    penggunaan=penggunaan,
                    saldo_awal=0.0,
                    jumlah=jml,
                    satuan_barang=satuan,
                    harga_satuan=hrg,
                    nilai_total=tot,
                    keterangan=ket,
                    nama_kepsek=nama_kepsek,
                    nip_kepsek=nip_kepsek,
                    nama_pengurus_barang=nama_pengurus,
                    nip_pengurus_barang=nip_pengurus,
                    tgl_dokumen=tgl,
                )
                session.add(pengeluaran_obj)
                saved_pengeluaran += 1

        session.commit()

        parts_msg = []
        if saved_penerimaan:
            parts_msg.append(f"{saved_penerimaan} item Penerimaan")
        if saved_pengeluaran:
            parts_msg.append(f"{saved_pengeluaran} item Pengeluaran")
        summary_msg = f"Import PDF BHP berhasil! Disimpan: {' dan '.join(parts_msg)}."
        if replaced_count:
            summary_msg += f" ({replaced_count} data lama pada bulan yang sama diperbarui)."
        if added_refs:
            summary_msg += f" {len(added_refs)} kode rekening baru otomatis ditambahkan ke Master Referensi."

        return {
            "success": True,
            "saved_penerimaan": saved_penerimaan,
            "saved_pengeluaran": saved_pengeluaran,
            "replaced_count": replaced_count,
            "added_referensi_codes": added_refs,
            "message": summary_msg,
        }
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal commit import PDF BHP: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()


# ==============================================================
# IMPORT PDF BHM (BARANG MODAL / ASET) UNTUK USULAN KIB
# ==============================================================

def _guess_kib_merk_bahan(uraian: str) -> tuple[str, str]:
    """Menebak Merk/Type singkat dan Bahan dari uraian barang modal BHM ARKAS."""
    import re
    text = str(uraian or "").strip()
    u = text.lower()

    # Ekstrak spesifikasi/type setelah tanda '-' pertama bila ada
    merk_type = "Standar Pabrik"
    if "-" in text:
        parts = text.split("-", 1)
        spec_part = re.sub(r"\(zona\s*\d+\)", "", parts[1], flags=re.IGNORECASE).strip(" ,;-")
        if spec_part:
            merk_type = spec_part[:120]

    # Deteksi bahan berdasarkan jenis aset
    if any(k in u for k in ("layar", "screen", "tirai", "gorden")):
        bahan = "Kain / Logam"
    elif any(k in u for k in ("meja", "kursi", "lemari", "rak ", "papan tulis", "whiteboard")):
        bahan = "Kayu / Besi"
    elif any(k in u for k in ("buku", "ensiklopedia", "kamus", "novel", "perpustakaan")):
        bahan = "Kertas"
    elif any(k in u for k in ("proyektor", "laptop", "komputer", "pc ", "printer", "scanner", "speaker", "sound", "mic", "kamera", "cctv", "tv ", "televisi", "monitor", "ac ", "kipas", "router", "switch", "ups")):
        bahan = "Elektronik / Logam"
    elif any(k in u for k in ("bola", "matras", "olahraga")):
        bahan = "Karet / Sintetis"
    else:
        bahan = "Elektronik / Logam"

    return merk_type, bahan


def preview_kib_pdf_import(files_payload: list):
    """
    Mem-parsing 1 atau beberapa file PDF 'REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG MODAL / ASET)' (BHM)
    menjadi pratinjau baris Usulan KIB lengkap (Jumlah Unit, Harga/Unit, Jumlah Harga, Merk/Type, Bahan, Tahap).
    """
    try:
        from .bhp_pdf_parser import parse_bhp_pdf_bytes
    except ImportError:
        try:
            from laporan.bhp_pdf_parser import parse_bhp_pdf_bytes
        except ImportError:
            from backend.laporan.bhp_pdf_parser import parse_bhp_pdf_bytes

    session = SessionLocal()
    try:
        all_refs = session.query(ReferensiRekening).all()
        ref_map = {(r.kode_rekening or "").replace(" ", "").strip(): r for r in all_refs}

        all_items = []
        files_summary = []
        merged_meta = {}

        for fname, raw_bytes in files_payload:
            parsed = parse_bhp_pdf_bytes(raw_bytes, filename=fname)
            meta = parsed.get("metadata") or {}
            if not merged_meta and meta:
                merged_meta = dict(meta)
            elif meta:
                for k, v in meta.items():
                    if v and not merged_meta.get(k):
                        merged_meta[k] = v

            count_file = 0
            for row in parsed.get("items") or []:
                kode_rek = (row.get("kode_rekening") or "").replace(" ", "").strip()
                uraian = row.get("nama_barang") or ""
                bln = str(row.get("bulan") or meta.get("bulan") or "01").zfill(2)
                thn = str(row.get("tahun") or meta.get("tahun") or "2026")
                bln_int = int(bln) if bln.isdigit() else 1
                tahap_val = "Dana BOSNAS Tahap 1" if bln_int <= 6 else "Dana BOSNAS Tahap 2"
                merk_guess, bahan_guess = _guess_kib_merk_bahan(uraian)

                jml_raw = float(row.get("jumlah") or 1)
                jml_unit = max(1, int(round(jml_raw)))
                hrg_unit = float(row.get("harga_satuan") or 0)
                jml_harga = float(row.get("nilai_total") or (jml_unit * hrg_unit))

                all_items.append({
                    "sumber_pdf": fname,
                    "tahun": thn,
                    "bulan": bln,
                    "tahap": tahap_val,
                    "no_bukti": row.get("dokumen_nomor") or "",
                    "kode_rekening": kode_rek,
                    "kode_barang": row.get("kode_barang") or kode_rek,
                    "nama_barang": uraian,
                    "merk_type": merk_guess,
                    "bahan": bahan_guess,
                    "tgl_pembelian": row.get("tanggal") or "",
                    "asal_usul": tahap_val,
                    "jumlah_unit": jml_unit,
                    "harga_unit": round(hrg_unit, 2),
                    "jumlah_harga": round(jml_harga, 2),
                    "in_master_referensi": kode_rek in ref_map,
                })
                count_file += 1

            files_summary.append({
                "filename": fname,
                "page_count": parsed.get("page_count", 1),
                "count": count_file,
                "total_nilai": parsed.get("total_nilai", 0.0),
                "bulan": meta.get("bulan", ""),
                "bulan_nama": meta.get("bulan_nama", ""),
                "tahun": meta.get("tahun", ""),
            })

        total_nilai = sum(float(i.get("jumlah_harga") or 0.0) for i in all_items)
        return {
            "success": True,
            "metadata": merged_meta,
            "files": files_summary,
            "items": all_items,
            "count": len(all_items),
            "total_nilai": round(total_nilai, 2),
        }
    except Exception as e:
        logger.error(f"Gagal preview import PDF BHM/KIB: {e}")
        return {"success": False, "error": f"Gagal membaca PDF BHM: {str(e)}"}
    finally:
        session.close()


def commit_kib_pdf_import(payload: dict):
    """
    Menyimpan baris hasil pratinjau Import PDF BHM (Barang Modal / Aset) ke tabel usul_kib.
    Otomatis mendaftarkan kode rekening BHM (5.2.*) baru ke Master Kode Referensi jika belum ada.
    """
    items = payload.get("items") or []
    if not items:
        return {"success": False, "error": "Tidak ada baris barang modal/aset untuk disimpan."}

    replace_existing = bool(payload.get("replace_existing", True))
    default_asal_usul = str(payload.get("default_asal_usul") or "").strip()
    nama_kepsek = str(payload.get("nama_kepsek") or "Mustasiuddin, S.Pd").strip()
    nip_kepsek = str(payload.get("nip_kepsek") or "198008102005021004").strip()
    nama_penyimpan = str(payload.get("nama_penyimpan") or "Tika Nofela, S.Pd").strip()
    nip_penyimpan = str(payload.get("nip_penyimpan") or "1993112122020122020").strip()

    session = SessionLocal()
    try:
        all_refs = session.query(ReferensiRekening).all()
        ref_map = {(r.kode_rekening or "").replace(" ", "").strip(): r for r in all_refs}
        added_refs = []

        replaced_count = 0
        if replace_existing:
            periods = set()
            for row in items:
                thn = str(row.get("tahun") or extract_tahun(row.get("tgl_pembelian")) or "2026").strip()
                bln = str(row.get("bulan") or _extract_bulan_from_tanggal(row.get("tgl_pembelian")) or "").strip().zfill(2)
                if thn and bln and bln != "00":
                    periods.add((thn, bln))
            for thn, bln in periods:
                deleted = (
                    session.query(UsulKIB)
                    .filter(UsulKIB.tahun == thn, UsulKIB.bulan == bln)
                    .delete(synchronize_session=False)
                )
                replaced_count += int(deleted or 0)

        saved_count = 0
        for row in items:
            nama_brg = str(row.get("nama_barang") or "").strip()
            if not nama_brg:
                continue

            kode_rek = str(row.get("kode_rekening") or "").replace(" ", "").strip()
            if kode_rek and kode_rek not in ref_map:
                new_ref = ReferensiRekening(
                    kode_rekening=kode_rek,
                    rincian_objek=f"Belanja Modal / Aset ({kode_rek})",
                    ppn=True,
                    pph21=False,
                    pph22=True,
                    pph23=False,
                    pph4=False,
                    sspd=False,
                    blok_belanja="bhm",
                    keterangan="Ditambahkan otomatis dari Import PDF BHM (Usulan KIB)"
                )
                session.add(new_ref)
                ref_map[kode_rek] = new_ref
                added_refs.append(kode_rek)

            tgl = str(row.get("tgl_pembelian") or "").strip()
            thn = str(row.get("tahun") or extract_tahun(tgl) or "2026").strip()
            bln = str(row.get("bulan") or _extract_bulan_from_tanggal(tgl) or "01").strip().zfill(2)
            bln_int = int(bln) if bln.isdigit() else 1
            tahap_auto = "Dana BOSNAS Tahap 1" if bln_int <= 6 else "Dana BOSNAS Tahap 2"
            tahap_val = str(row.get("tahap") or default_asal_usul or tahap_auto).strip()
            asal_val = str(row.get("asal_usul") or default_asal_usul or tahap_val).strip()

            try:
                jml = max(1, int(round(float(row.get("jumlah_unit") or 1))))
            except (ValueError, TypeError):
                jml = 1
            try:
                hrg = float(row.get("harga_unit") or 0)
            except (ValueError, TypeError):
                hrg = 0.0
            try:
                tot = float(row.get("jumlah_harga") or (jml * hrg))
            except (ValueError, TypeError):
                tot = jml * hrg
            if tot <= 0 and jml > 0 and hrg > 0:
                tot = jml * hrg
            elif hrg <= 0 and jml > 0 and tot > 0:
                hrg = tot / jml

            new_kib = UsulKIB(
                tahun=thn,
                bulan=bln,
                tahap=tahap_val,
                no_bukti=str(row.get("no_bukti") or "").strip(),
                nama_barang=nama_brg,
                merk_type=str(row.get("merk_type") or "Standar Pabrik").strip(),
                bahan=str(row.get("bahan") or "Elektronik / Logam").strip(),
                tgl_pembelian=tgl,
                asal_usul=asal_val,
                jumlah_unit=jml,
                harga_unit=hrg,
                jumlah_harga=tot,
                foto_barang="",
                nama_kepsek=nama_kepsek,
                nip_kepsek=nip_kepsek,
                nama_penyimpan=nama_penyimpan,
                nip_penyimpan=nip_penyimpan,
                tgl_dokumen=tgl,
            )
            session.add(new_kib)
            saved_count += 1

        session.commit()

        msg = f"Import PDF BHM berhasil! {saved_count} item Barang Modal/Aset disimpan ke Daftar Usulan KIB."
        if replaced_count:
            msg += f" ({replaced_count} data lama pada bulan yang sama diperbarui)."
        if added_refs:
            msg += f" {len(added_refs)} kode rekening modal baru otomatis ditambahkan ke Master Referensi."

        return {
            "success": True,
            "saved_count": saved_count,
            "replaced_count": replaced_count,
            "added_referensi_codes": added_refs,
            "message": msg,
        }
    except Exception as e:
        session.rollback()
        logger.error(f"Gagal commit import PDF BHM/KIB: {e}")
        return {"success": False, "error": str(e)}
    finally:
        session.close()

