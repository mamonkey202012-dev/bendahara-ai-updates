import os
import re
import logging
import pdfplumber
import pypdfium2 as pdfium
from PIL import Image

logger = logging.getLogger(__name__)

# Lazy singleton untuk RapidOCR agar model ONNX tidak di-reload berulang kali
_OCR_ENGINE = None

def get_ocr_engine():
    global _OCR_ENGINE
    if _OCR_ENGINE is None:
        try:
            from rapidocr_onnxruntime import RapidOCR
            _OCR_ENGINE = RapidOCR()
            logger.info("RapidOCR Engine berhasil diinisialisasi.")
        except Exception as e:
            logger.error(f"Gagal menginisialisasi RapidOCR: {e}")
            _OCR_ENGINE = False
    return _OCR_ENGINE if _OCR_ENGINE is not False else None


# Regex pola tanggal DD-MM-YYYY, DD/MM/YYYY, DD.MM.YYYY
DATE_REGEX = re.compile(r"\b(\d{1,2})[\s\-\/\.]+(\d{1,2})[\s\-\/\.]+(\d{4})\b")

# Daftar kata kunci tanda tangan / pengesahan yang harus dibuang secara ketat
SIGNATURE_KEYWORDS = [
    "kepala sekolah",
    "kepala satuan",
    "kuasa pengguna anggaran",
    "bendahara sekolah",
    "bendahara pengeluaran",
    "mengetahui,",
    "nip.",
    "nip ",
    "nuptk",
    "pembina tingkat",
    "pejabat penatausahaan",
]

# Daftar kata kunci identitas dokumen dan header tabel
HEADER_KEYWORDS = [
    "pemerintah kabupaten",
    "pemerintah provinsi",
    "pemerintah kota",
    "dinas pendidikan",
    "buku kas umum",
    "buku kas pembantu",
    "tahun anggaran",
    "sumber dana",
    "rekening bank",
    "nomor rekening",
    "npsn",
]

SUMMARY_KEYWORDS = [
    "jumlah bulan ini",
    "jumlah s/d bulan",
    "total penerimaan",
    "total pengeluaran",
    "sisa kas",
    "total transaksi",
]

# Kata kunci saldo dan setor tunai/bank yang tidak dimasukkan ke dalam daftar belanja
BANK_AND_SALDO_KEYWORDS = [
    "saldo",
    "setor",
    "bunga bank",
    "bungabank",
    "pajak bunga",
    "pajakbunga",
    "jasa giro",
    "jasagiro",
    "penarikan tunai",
]


def normalize_text(text) -> str:
    """
    Membersihkan teks dari karakter non-breaking space, tanda strip unicode,
    serta newline dan spasi berlebih.
    """
    if text is None:
        return ""
    s = str(text)
    s = re.sub(r"[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]", "-", s)
    s = s.replace("\ufeff", "").replace("\xa0", " ")
    s = s.replace("\n", " ").strip()
    s = re.sub(r"\s+", " ", s)
    return s


def is_header_or_summary(line_text: str) -> bool:
    """
    Mengecek apakah teks baris adalah bagian judul dokumen, header kolom,
    atau baris total/rekapitulasi.
    """
    text_lower = line_text.lower()

    if any(kw in text_lower for kw in HEADER_KEYWORDS):
        return True

    if any(kw in text_lower for kw in SUMMARY_KEYWORDS):
        return True

    if "tanggal" in text_lower and ("kode" in text_lower or "uraian" in text_lower or "penerimaan" in text_lower):
        return True

    return False


def extract_tables_robust(page) -> list:
    """
    Mengekstrak tabel dengan berbagai strategi deteksi kisi garis (lines) maupun teks.
    """
    try:
        tables = page.extract_tables()
        if tables and any(any(row for row in t if any(row)) for t in tables):
            return tables
    except Exception:
        pass

    try:
        tables = page.extract_tables(table_settings={
            "vertical_strategy": "lines",
            "horizontal_strategy": "lines",
            "snap_y_tolerance": 8,
            "snap_x_tolerance": 8,
            "join_y_tolerance": 8,
            "join_x_tolerance": 8,
            "edge_min_length": 2,
        })
        if tables and any(any(row for row in t if any(row)) for t in tables):
            return tables
    except Exception:
        pass

    try:
        tables = page.extract_tables(table_settings={
            "vertical_strategy": "lines",
            "horizontal_strategy": "text",
            "snap_y_tolerance": 8,
            "snap_x_tolerance": 8,
        })
        if tables and any(any(row for row in t if any(row)) for t in tables):
            return tables
    except Exception:
        pass

    try:
        tables = page.extract_tables(table_settings={
            "vertical_strategy": "text",
            "horizontal_strategy": "text",
            "snap_y_tolerance": 6,
            "snap_x_tolerance": 6,
        })
        if tables and any(any(row for row in t if any(row)) for t in tables):
            return tables
    except Exception:
        pass

    return []


def map_row_to_dict(row: list) -> dict:
    """
    Memetakan baris tabel menjadi tepat 8 kolom standar BKU:
    [tanggal, kode_kegiatan, kode_rekening, no_bukti, uraian, penerimaan, pengeluaran, saldo].
    """
    tanggal = row[0]
    kode_kegiatan = ""
    kode_rekening = ""
    no_bukti = ""
    uraian = ""
    penerimaan = "0"
    pengeluaran = "0"
    saldo = "0"

    if len(row) == 8:
        kode_kegiatan = row[1]
        kode_rekening = row[2]
        no_bukti = row[3]
        uraian = row[4]
        penerimaan = row[5] or "0"
        pengeluaran = row[6] or "0"
        saldo = row[7] or "0"
    elif len(row) > 8:
        kode_kegiatan = row[1]
        kode_rekening = row[2]
        no_bukti = row[3]
        penerimaan = row[-3] or "0"
        pengeluaran = row[-2] or "0"
        saldo = row[-1] or "0"
        uraian = " ".join([c for c in row[4:-3] if c])
    elif len(row) == 7:
        kode_kegiatan = row[1]
        kode_rekening = row[2]
        uraian = row[3]
        penerimaan = row[4] or "0"
        pengeluaran = row[5] or "0"
        saldo = row[6] or "0"
    elif len(row) == 6:
        if any(char.isdigit() for char in row[1]) and len(row[1]) <= 15:
            no_bukti = row[1]
        else:
            kode_kegiatan = row[1]
        uraian = row[2]
        penerimaan = row[3] or "0"
        pengeluaran = row[4] or "0"
        saldo = row[5] or "0"
    elif len(row) == 5:
        uraian = row[1]
        penerimaan = row[2] or "0"
        pengeluaran = row[3] or "0"
        saldo = row[4] or "0"
    elif len(row) == 4:
        uraian = row[1]
        pengeluaran = row[2] or "0"
        saldo = row[3] or "0"
    else:
        padded = row + [""] * max(0, 8 - len(row))
        return {
            "tanggal": padded[0],
            "kode_kegiatan": padded[1],
            "kode_rekening": padded[2],
            "no_bukti": padded[3],
            "uraian": padded[4],
            "penerimaan": padded[5] or "0",
            "pengeluaran": padded[6] or "0",
            "saldo": padded[7] or "0"
        }

    return {
        "tanggal": tanggal,
        "kode_kegiatan": kode_kegiatan,
        "kode_rekening": kode_rekening,
        "no_bukti": no_bukti,
        "uraian": uraian,
        "penerimaan": penerimaan,
        "pengeluaran": pengeluaran,
        "saldo": saldo
    }


def parse_bku_via_ocr(file_path: str) -> list:
    """
    Ekstraksi cerdas berbasis OCR (Optical Character Recognition)
    untuk dokumen PDF yang memuat font kurva/vektor (outline), pindaian/foto,
    atau dokumen berorientasi landscape yang tersimpan vertikal.
    """
    engine = get_ocr_engine()
    if not engine:
        logger.warning("RapidOCR tidak tersedia. Melewati fallback OCR.")
        return []

    transactions = []
    excluded_terms = [
        "saldo", "setor", "bunga bank", "bungabank", "pajak bunga", "pajakbunga",
        "jumlah", "mengetahui", "bendahara", "kepala sekolah", "halaman", "sisa kas"
    ]

    pdf = None
    try:
        pdf = pdfium.PdfDocument(file_path)
        logger.info(f"[OCR] Membuka PDF via PDFium: {file_path} ({len(pdf)} halaman)")

        import tempfile
        temp_dir = tempfile.gettempdir()

        for page_idx, page in enumerate(pdf):
            # Dokumen BKU Paser/Kaltim tersimpan landscape dalam orientasi rotasi 270 (atau 90)
            # Coba rotasi 270 terlebih dahulu, jika gagal coba 0
            best_lines = []

            for rot_angle in [270, 0, 90]:
                pil_img = page.render(scale=2).to_pil()
                if rot_angle != 0:
                    pil_img = pil_img.rotate(rot_angle, expand=True)

                temp_img_path = os.path.join(temp_dir, f"ocr_p{page_idx}_{rot_angle}.png")
                pil_img.save(temp_img_path)

                ocr_res, _ = engine(temp_img_path)
                try:
                    os.remove(temp_img_path)
                except OSError:
                    pass

                if not ocr_res:
                    continue

                # Kumpulkan item teks beserta koordinat pusat (cx, cy)
                items = []
                for box, text, score in ocr_res:
                    t_str = str(text).strip()
                    if not t_str:
                        continue
                    cx = (float(box[0][0]) + float(box[1][0])) / 2
                    cy = (float(box[0][1]) + float(box[2][1])) / 2
                    items.append({"x": cx, "y": cy, "text": t_str})

                items.sort(key=lambda it: it["y"])

                # Kelompokkan ke baris tabel berdasarkan kedekatan koordinat Y
                grouped_lines = []
                curr = []
                curr_y = None
                for it in items:
                    if curr_y is None or abs(it["y"] - curr_y) < 18:
                        curr.append(it)
                        curr_y = sum(x["y"] for x in curr) / len(curr)
                    else:
                        curr.sort(key=lambda x: x["x"])
                        grouped_lines.append(curr)
                        curr = [it]
                        curr_y = it["y"]
                if curr:
                    curr.sort(key=lambda x: x["x"])
                    grouped_lines.append(curr)

                # Hitung berapa banyak baris berpenanggalan yang ditemukan pada orientasi ini
                date_count = sum(1 for gl in grouped_lines if re.search(r"\b\d{2}[-/]\d{2}[-/]\d{4}\b", " ".join(x["text"] for x in gl)))
                if date_count > len(best_lines):
                    best_lines = grouped_lines
                    if date_count >= 2:
                        # Orientasi sudah tepat, hentikan rotasi lain
                        break

            logger.info(f"[OCR] Halaman {page_idx + 1}: Ditemukan {len(best_lines)} baris teks tabel.")

            for line_items in best_lines:
                line_text = " ".join(x["text"] for x in line_items)
                line_lower = line_text.lower()
                line_compact = re.sub(r"\s+", "", line_lower)

                # Deteksi tanggal transaksi
                m = re.search(r"\b(\d{2})[-/](\d{2})[-/](\d{4})\b", line_text)
                if not m:
                    continue

                # Abaikan baris saldo, setor tunai, bunga bank, pajak bunga, jumlah, dll.
                if any(term in line_compact for term in ["saldo", "setor", "bungabank", "pajakbunga", "jumlah"]):
                    continue

                tanggal = f"{m.group(1)}-{m.group(2)}-{m.group(3)}"
                tokens = [x["text"] for x in line_items]

                # Cari kode kegiatan (contoh: 04.06.05.)
                kode_kegiatan = ""
                for t in tokens:
                    if re.match(r"^\d{2}\.\d{2}\.\d{2}\.?$", t):
                        kode_kegiatan = t
                        break

                # Cari kode rekening (contoh: 5.1.02.04.01.0003 atau split 5.1.02.01.01.00 + 26)
                kode_rekening = ""
                for idx_t, t in enumerate(tokens):
                    if re.match(r"^5\.\d+(\.\d+)*$", t):
                        kode_rekening = t
                        if idx_t + 1 < len(tokens) and re.match(r"^\d{2,4}$", tokens[idx_t + 1]):
                            kode_rekening += tokens[idx_t + 1]
                        break

                # Cari no bukti (contoh: BNU01, BNU02, BNU08)
                no_bukti = ""
                for t in tokens:
                    if re.match(r"^BNU\d+$", t, re.IGNORECASE):
                        no_bukti = t.upper()
                        break

                # Cari angka nominal (angka dengan titik ribuan, contoh: 540.000, 4.600.000)
                nominal_matches = []
                for t in tokens:
                    clean_num = t.replace(".", "").replace(",", ".")
                    if re.match(r"^\d+(\.\d+)?$", clean_num) and len(t) >= 4 and "." in t:
                        nominal_matches.append(t)

                pengeluaran = "0"
                if len(nominal_matches) >= 2:
                    pengeluaran = nominal_matches[-2]
                elif len(nominal_matches) == 1:
                    pengeluaran = nominal_matches[0]

                # Ekstrak uraian belanja
                uraian_tokens = []
                for t in tokens:
                    if t == tanggal or t == kode_kegiatan or t == no_bukti:
                        continue
                    if kode_rekening and (t in kode_rekening):
                        continue
                    if t in nominal_matches or t in ("0", "1", "2", "3", "4", "5", "6", "7", "8"):
                        continue
                    if re.match(r"^\d{2}[-/]\d{2}[-/]\d{4}", t):
                        continue
                    uraian_tokens.append(t)

                uraian = " ".join(uraian_tokens).strip()

                # Filter tanda tangan akhir
                uraian_lower = uraian.lower()
                if any(kw in uraian_lower for kw in ["mengetahui", "kepala sekolah", "bendahara"]):
                    continue

                transactions.append({
                    "tanggal": tanggal,
                    "kode_kegiatan": kode_kegiatan,
                    "kode_rekening": kode_rekening,
                    "no_bukti": no_bukti,
                    "uraian": uraian,
                    "penerimaan": "0",
                    "pengeluaran": pengeluaran,
                    "saldo": nominal_matches[-1] if nominal_matches else "0"
                })

        logger.info(f"[OCR] Berhasil mengekstrak {len(transactions)} baris belanja riil dari '{file_path}'.")
        return transactions

    except Exception as err:
        logger.error(f"[OCR] Galat saat pemrosesan OCR: {err}", exc_info=True)
        return []
    finally:
        if pdf is not None:
            try:
                pdf.close()
            except Exception:
                pass


def parse_bku_transactions(file_path: str) -> list:
    """
    Titik masuk utama parser BKU terpadu:
    1. Mencoba pembacaan digital vektor via pdfplumber.
    2. Jika dokumen berupa pindaian/outline kurva (0 baris), otomatis mengaktifkan engine OCR berbasis pypdfium2 + RapidOCR.
    """
    transactions = []

    # Pendekatan 1: Pembacaan Tabel Digital Vektor (pdfplumber)
    try:
        with pdfplumber.open(file_path) as pdf:
            total_pages = len(pdf.pages)
            logger.info(f"Membuka file PDF: '{file_path}' (Total halaman: {total_pages})")

            for page_idx, page in enumerate(pdf.pages):
                page_transactions = []
                tables = extract_tables_robust(page)

                if tables:
                    for table in tables:
                        if not table:
                            continue

                        for raw_row in table:
                            if not raw_row:
                                continue

                            cleaned_row = [normalize_text(cell) for cell in raw_row]
                            if not any(cleaned_row):
                                continue

                            while cleaned_row and cleaned_row[0] == "":
                                cleaned_row.pop(0)

                            if not cleaned_row:
                                continue

                            row_full = " ".join(cleaned_row)
                            if is_header_or_summary(row_full):
                                continue

                            date_col_idx = -1
                            found_date = ""

                            for col_i in range(min(5, len(cleaned_row))):
                                cell_str = cleaned_row[col_i]
                                m = DATE_REGEX.search(cell_str)
                                if m:
                                    d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
                                    if 1 <= d <= 31 and 1 <= mo <= 12 and 2000 <= y <= 2099:
                                        found_date = f"{d:02d}-{mo:02d}-{y}"
                                        date_col_idx = col_i
                                        break

                            if date_col_idx == -1:
                                continue

                            if date_col_idx > 0:
                                cleaned_row = cleaned_row[date_col_idx:]

                            cleaned_row[0] = found_date
                            trans_dict = map_row_to_dict(cleaned_row)
                            uraian_l = trans_dict["uraian"].lower()

                            if any(kw in uraian_l for kw in SIGNATURE_KEYWORDS):
                                continue

                            if any(kw in uraian_l for kw in BANK_AND_SALDO_KEYWORDS):
                                continue

                            page_transactions.append(trans_dict)

                transactions.extend(page_transactions)

    except Exception as e:
        logger.warning(f"Pembacaan pdfplumber gagal: {e}")

    # Pendekatan 2: Jika 0 baris (PDF kurva/outline atau scan gambar), jalankan OCR otomatis!
    if not transactions:
        logger.info("Dokumen tidak memuat karakter font digital. Mengaktifkan Engine OCR Terpadu...")
        transactions = parse_bku_via_ocr(file_path)

    logger.info(f"Total transaksi belanja berhasil diekstrak dari '{file_path}': {len(transactions)} baris.")
    return transactions
