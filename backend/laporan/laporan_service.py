import logging
from sqlalchemy import or_, and_
try:
    from .database import SessionLocal, ReferensiRekening, SPJKontrol, UsulKIB
except ImportError:
    try:
        from laporan.database import SessionLocal, ReferensiRekening, SPJKontrol, UsulKIB
    except ImportError:
        from backend.laporan.database import SessionLocal, ReferensiRekening, SPJKontrol, UsulKIB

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
            Transaksi.kategori == "Pengeluaran",
            Transaksi.pengeluaran > 0
        )
        if thn and thn.lower() != "all":
            tx_query = tx_query.filter(Transaksi.tanggal.like(f"{thn}%"))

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

