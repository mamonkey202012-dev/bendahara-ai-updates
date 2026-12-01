"""
Parser PDF Resmi ARKAS:
REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG HABIS PAKAI / BHP)

Mengekstrak metadata header (Bulan, Tahun, NPSN, Nama Sekolah, Alamat, Sumber Dana, Kepsek)
serta seluruh baris tabel 9 kolom:
  Tanggal | Kode Kegiatan | Kode Rekening | No. Bukti | ID Barang |
  Uraian | Jumlah Barang | Harga Satuan | Realisasi
"""

import io
import re
import logging
import pdfplumber

logger = logging.getLogger(__name__)

BULAN_MAP = {
    "januari": "01", "jan": "01",
    "februari": "02", "feb": "02", "pebruari": "02",
    "maret": "03", "mar": "03",
    "april": "04", "apr": "04",
    "mei": "05", "may": "05",
    "juni": "06", "jun": "06",
    "juli": "07", "jul": "07",
    "agustus": "08", "agu": "08", "ags": "08", "aug": "08",
    "september": "09", "sep": "09", "sept": "09",
    "oktober": "10", "okt": "10", "oct": "10",
    "november": "11", "nov": "11", "nopember": "11",
    "desember": "12", "des": "12", "dec": "12",
}

DATE_RE = re.compile(r"\b(\d{1,2})[-/\.](\d{1,2})[-/\.](20\d{2}|19\d{2})\b")
REK_RE = re.compile(r"\b(\d\.\d\.\d{2}\.\d{2}\.\d{2}\.\d{4})\b")


def _clean_text(val) -> str:
    if val is None:
        return ""
    s = str(val).replace("\ufeff", "").replace("\xa0", " ")
    s = re.sub(r"[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]", "-", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _clean_compact(val) -> str:
    """Menghapus semua whitespace/newline (cocok untuk ID Barang, Kode Rekening, No. Bukti yang terpotong 2 baris)."""
    if val is None:
        return ""
    s = str(val).replace("\ufeff", "").replace("\xa0", "")
    s = re.sub(r"[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]", "-", s)
    return re.sub(r"\s+", "", s).strip()


def _parse_id_number(val) -> float:
    """
    Mengubah angka format Indonesia (mis. '1.230.000', '61.500', '4400', '1.066', 'Rp. 12.252.400', '12,5')
    menjadi float.
    """
    if val is None:
        return 0.0
    s = _clean_text(val)
    if not s or s == "-":
        return 0.0
    s = re.sub(r"(?i)rp\.?", "", s).strip()
    s = s.replace(" ", "")

    # Kasus angka dengan koma desimal & titik ribuan: "1.230.000,50"
    if "." in s and "," in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "." in s:
        # Format Indonesia: 61.500 atau 1.230.000 (3 digit setelah titik terakhir -> pemisah ribuan)
        parts = s.split(".")
        if all(len(p) == 3 for p in parts[1:]) and len(parts[0]) <= 3:
            s = "".join(parts)
        elif len(parts[-1]) == 3 and len(parts) >= 2:
            s = "".join(parts)
    elif "," in s:
        parts = s.split(",")
        if len(parts) == 2 and len(parts[1]) <= 2:
            s = parts[0] + "." + parts[1]
        else:
            s = "".join(parts)

    s = re.sub(r"[^0-9.\-]", "", s)
    if not s or s in (".", "-", "-."):
        return 0.0
    try:
        return float(s)
    except ValueError:
        return 0.0


def _extract_kode_barang_from_id(id_barang_raw: str) -> tuple[str, str]:
    """
    ID Barang pada PDF BHP ARKAS berbentuk:
      '1.1.12.01.03.0002.00049-1-510201010025' (sering terpotong baris di tengah!)
    Mengembalikan tuple: (kode_barang_bersih, id_barang_utuh)
    Contoh: ('1.1.12.01.03.0002.00049', '1.1.12.01.03.0002.00049-1-510201010025')
    """
    compact = _clean_compact(id_barang_raw)
    if not compact:
        return "", ""
    # Ambil bagian sebelum -<digit>-<kode_rekening_tanpa_titik> atau sebelum tanda '-' pertama
    m = re.match(r"^([0-9]+(?:\.[0-9]+)+)", compact)
    if m:
        return m.group(1), compact
    return compact.split("-")[0], compact


def _extract_metadata(full_text: str) -> dict:
    meta = {
        "bulan": "",
        "bulan_nama": "",
        "tahun": "",
        "npsn": "",
        "nama_sekolah": "",
        "alamat": "",
        "kabupaten": "",
        "provinsi": "",
        "sumber_dana": "",
        "nama_kepsek": "",
        "nip_kepsek": "",
    }
    if not full_text:
        return meta

    # BULAN : SEPTEMBER TAHUN : 2026
    m_per = re.search(r"BULAN\s*:\s*([A-Za-z]+)\s+TAHUN\s*:\s*(20\d{2}|19\d{2})", full_text, re.IGNORECASE)
    if m_per:
        bln_word = m_per.group(1).strip()
        meta["bulan_nama"] = bln_word.upper()
        meta["bulan"] = BULAN_MAP.get(bln_word.lower(), "")
        meta["tahun"] = m_per.group(2).strip()

    for key, pat in [
        ("npsn", r"NPSN\s*:\s*([0-9]+)"),
        ("nama_sekolah", r"Nama\s+Sekolah\s*:\s*([^\n]+)"),
        ("alamat", r"Desa/Kecamatan\s*:\s*([^\n]+)"),
        ("kabupaten", r"Kabupaten\s*/\s*Kota\s*:\s*([^\n]+)"),
        ("provinsi", r"Provinsi\s*:\s*([^\n]+)"),
        ("sumber_dana", r"Sumber\s+Dana\s*:\s*([^\n]+)"),
    ]:
        m = re.search(pat, full_text, re.IGNORECASE)
        if m:
            val = _clean_text(m.group(1))
            # Hapus badge 'BHP' / 'BHM' yang kadang sejajar di kanan atas pada ekstraksi teks
            val = re.sub(r"\b(BHP|BHM)\s*$", "", val, flags=re.IGNORECASE).strip()
            meta[key] = val

    # Coba deteksi NIP Kepala Sekolah di halaman terakhir
    nips = re.findall(r"NIP\.?\s*([0-9\s]{15,24})", full_text, re.IGNORECASE)
    if nips:
        meta["nip_kepsek"] = _clean_text(nips[0])

    return meta


def _map_header_indices(header_row: list) -> dict | None:
    """Mencocokkan baris header tabel PDF BHP ARKAS ke indeks kolom."""
    if not header_row:
        return None
    normalized = [_clean_text(c).lower() for c in header_row]
    joined = " | ".join(normalized)
    if "tanggal" not in joined or ("kode rekening" not in joined and "uraian" not in joined):
        return None

    col_map = {}
    for idx, cell in enumerate(normalized):
        if "tanggal" in cell and "tanggal" not in col_map:
            col_map["tanggal"] = idx
        elif "kegiatan" in cell:
            col_map["kode_kegiatan"] = idx
        elif "rekening" in cell:
            col_map["kode_rekening"] = idx
        elif "bukti" in cell:
            col_map["no_bukti"] = idx
        elif "id barang" in cell or "kode barang" in cell:
            col_map["id_barang"] = idx
        elif "uraian" in cell or "nama barang" in cell:
            col_map["uraian"] = idx
        elif "jumlah" in cell and "realisasi" not in cell:
            col_map["jumlah"] = idx
        elif "harga" in cell:
            col_map["harga_satuan"] = idx
        elif "realisasi" in cell or "total" in cell or "nilai" in cell:
            col_map["realisasi"] = idx

    return col_map if ("uraian" in col_map or "kode_rekening" in col_map) else None


def _parse_table_row(row: list, col_map: dict, meta: dict) -> dict | None:
    if not row:
        return None
    cells = [c if c is not None else "" for c in row]
    full_row_text = " ".join(_clean_text(c) for c in cells).lower()

    # Abaikan baris header berulang, baris kosong, atau baris total "Jumlah | Rp. ..."
    if not full_row_text.strip():
        return None
    if "kode rekening" in full_row_text and "uraian" in full_row_text:
        return None
    if re.search(r"^\s*jumlah\b", full_row_text) or (
        "jumlah" in full_row_text and "rp" in full_row_text and not DATE_RE.search(full_row_text)
    ):
        return None

    def get_col(key, fallback_idx):
        idx = col_map.get(key, fallback_idx)
        return cells[idx] if idx is not None and 0 <= idx < len(cells) else ""

    tgl_raw = _clean_text(get_col("tanggal", 0))
    kode_keg = _clean_compact(get_col("kode_kegiatan", 1))
    kode_rek = _clean_compact(get_col("kode_rekening", 2))
    no_bukti = _clean_compact(get_col("no_bukti", 3))
    id_barang_raw = get_col("id_barang", 4)
    uraian = _clean_text(get_col("uraian", 5))
    jumlah_raw = get_col("jumlah", 6)
    harga_raw = get_col("harga_satuan", 7)
    realisasi_raw = get_col("realisasi", 8)

    # Validasi minimal baris transaksi valid: harus punya uraian ATAU kode rekening / tanggal
    m_date = DATE_RE.search(tgl_raw)
    m_rek = REK_RE.search(kode_rek)
    if not m_date and not m_rek:
        return None
    if not uraian:
        return None

    if m_rek:
        kode_rek = m_rek.group(1)

    tgl_clean = f"{m_date.group(1).zfill(2)}-{m_date.group(2).zfill(2)}-{m_date.group(3)}" if m_date else tgl_raw
    bln_clean = m_date.group(2).zfill(2) if m_date else (meta.get("bulan") or "01")
    thn_clean = m_date.group(3) if m_date else (meta.get("tahun") or "2026")

    kode_barang, id_barang_full = _extract_kode_barang_from_id(id_barang_raw)

    jumlah = _parse_id_number(jumlah_raw)
    harga_satuan = _parse_id_number(harga_raw)
    realisasi = _parse_id_number(realisasi_raw)

    if jumlah <= 0:
        jumlah = 1.0
    if realisasi <= 0 and jumlah > 0 and harga_satuan > 0:
        realisasi = jumlah * harga_satuan
    elif harga_satuan <= 0 and jumlah > 0 and realisasi > 0:
        harga_satuan = realisasi / jumlah

    jumlah_display = int(jumlah) if jumlah == int(jumlah) else round(jumlah, 2)

    return {
        "tanggal": tgl_clean,
        "bulan": bln_clean,
        "tahun": thn_clean,
        "kode_kegiatan": kode_keg,
        "kode_rekening": kode_rek,
        "dokumen_nomor": no_bukti,
        "dokumen_nama": "Nota Pesanan",
        "kode_barang": kode_barang or kode_rek,
        "id_barang_asli": id_barang_full,
        "nama_barang": uraian,
        "jumlah": jumlah_display,
        "harga_satuan": round(harga_satuan, 2),
        "nilai_total": round(realisasi, 2),
    }


def _fallback_parse_lines(full_text: str, meta: dict) -> list[dict]:
    """
    Fallback parser berbasis teks bila PDF tidak memiliki garis tabel vektor standar.
    Mendeteksi baris yang diawali DD-MM-YYYY ... 5.1.02.xx.xx.xxxx ... BNUxx ...
    """
    items = []
    if not full_text:
        return items

    lines = [l.strip() for l in full_text.splitlines() if l.strip()]
    for line in lines:
        m_date = DATE_RE.match(line)
        m_rek = REK_RE.search(line)
        if not (m_date and m_rek):
            continue

        tgl_clean = f"{m_date.group(1).zfill(2)}-{m_date.group(2).zfill(2)}-{m_date.group(3)}"
        bln_clean = m_date.group(2).zfill(2)
        thn_clean = m_date.group(3)
        kode_rek = m_rek.group(1)

        after_rek = line[m_rek.end():].strip()
        # Ambil 3 angka terakhir di ujung baris: Jumlah, Harga Satuan, Realisasi
        m_nums = re.search(r"(\d[\d.,]*)\s+(\d[\d.,]*)\s+(\d[\d.,]*)\s*$", after_rek)
        if not m_nums:
            continue

        jumlah = _parse_id_number(m_nums.group(1))
        harga = _parse_id_number(m_nums.group(2))
        realisasi = _parse_id_number(m_nums.group(3))
        mid_text = after_rek[:m_nums.start()].strip()

        parts = mid_text.split()
        no_bukti = parts[0] if parts else ""
        rest = " ".join(parts[1:]).strip()

        kode_barang = ""
        m_kb = re.match(r"^([0-9]+\.[0-9.]+(?:-[0-9]+-[0-9]+)?)\s+(.*)$", rest)
        if m_kb:
            kode_barang, id_full = _extract_kode_barang_from_id(m_kb.group(1))
            uraian = m_kb.group(2).strip()
        else:
            id_full = ""
            uraian = rest

        if not uraian:
            continue

        items.append({
            "tanggal": tgl_clean,
            "bulan": bln_clean,
            "tahun": thn_clean,
            "kode_kegiatan": "",
            "kode_rekening": kode_rek,
            "dokumen_nomor": no_bukti,
            "dokumen_nama": "Nota Pesanan",
            "kode_barang": kode_barang or kode_rek,
            "id_barang_asli": id_full,
            "nama_barang": uraian,
            "jumlah": int(jumlah) if jumlah == int(jumlah) else round(jumlah, 2),
            "harga_satuan": round(harga, 2),
            "nilai_total": round(realisasi, 2),
        })

    return items


def parse_bhp_pdf_bytes(pdf_bytes: bytes, filename: str = "") -> dict:
    """
    Mem-parsing file PDF 'REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG HABIS PAKAI)'.
    Mengembalikan dict berisi metadata dokumen dan daftar item barang habis pakai terstruktur.
    """
    full_text_parts = []
    extracted_items = []
    active_col_map = {
        "tanggal": 0,
        "kode_kegiatan": 1,
        "kode_rekening": 2,
        "no_bukti": 3,
        "id_barang": 4,
        "uraian": 5,
        "jumlah": 6,
        "harga_satuan": 7,
        "realisasi": 8,
    }

    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        page_count = len(pdf.pages)
        for page in pdf.pages:
            txt = page.extract_text() or ""
            full_text_parts.append(txt)

        full_text = "\n".join(full_text_parts)
        meta = _extract_metadata(full_text)

        for page in pdf.pages:
            tables = page.extract_tables({
                "vertical_strategy": "lines",
                "horizontal_strategy": "lines",
                "snap_tolerance": 3,
                "join_tolerance": 3,
            }) or []

            if not tables:
                tables = page.extract_tables() or []

            for table in tables:
                if not table:
                    continue
                for row in table:
                    detected = _map_header_indices(row)
                    if detected:
                        active_col_map = detected
                        continue
                    parsed = _parse_table_row(row, active_col_map, meta)
                    if parsed:
                        extracted_items.append(parsed)

    # Fallback jika pdfplumber tidak menemukan garis tabel
    if not extracted_items:
        full_text = "\n".join(full_text_parts)
        extracted_items = _fallback_parse_lines(full_text, meta)

    # Lengkapi metadata bulan & tahun dari item pertama bila header tidak terbaca
    if extracted_items:
        if not meta.get("tahun"):
            meta["tahun"] = extracted_items[0].get("tahun", "2026")
        if not meta.get("bulan"):
            meta["bulan"] = extracted_items[0].get("bulan", "01")

    total_nilai = sum(float(i.get("nilai_total") or 0) for i in extracted_items)

    return {
        "success": True,
        "filename": filename,
        "page_count": page_count,
        "metadata": meta,
        "items": extracted_items,
        "count": len(extracted_items),
        "total_nilai": round(total_nilai, 2),
    }
