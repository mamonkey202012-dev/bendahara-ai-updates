"""
Generator Excel (.xlsx) native 1 sheet siap arsip:
  Sheet: REKAPITULASI PERSEDIAAN
  Format: 14 Kolom Bernomor (1-14) sesuai format SD Negeri 007 Long Ikis.
"""
import io
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill
from openpyxl.utils import get_column_letter


def _clean_num(val):
    try:
        n = float(val or 0)
        if n != n or abs(n) < 1e-9:
            return 0.0
        return n
    except (ValueError, TypeError):
        return 0.0


def build_rekapitulasi_xlsx_bytes(payload: dict) -> bytes:
    school_name = str(payload.get("school_name") or "SD NEGERI 007 LONG IKIS").upper()
    skpd = str(payload.get("skpd") or "SD Negeri 007 Long Ikis")
    kab_kota = str(payload.get("kab_kota") or "Kab. Paser")
    provinsi = str(payload.get("provinsi") or "Kalimantan Timur")
    period_title = str(payload.get("period_title") or "Tahun Anggaran 2026")
    saldo_label = str(payload.get("saldo_label") or "Saldo Awal")
    active_label = str(payload.get("active_label") or "Periode Aktif")
    groups = payload.get("groups") or []
    grand_total = payload.get("grand_total") or {}

    wb = Workbook()
    ws = wb.active
    ws.title = "REKAPITULASI PERSEDIAAN"
    ws.views.sheetView[0].showGridLines = True

    thin = Side(border_style="thin", color="000000")
    medium = Side(border_style="medium", color="000000")
    border_cell = Border(left=thin, right=thin, top=thin, bottom=thin)
    border_header = Border(left=thin, right=thin, top=medium, bottom=thin)

    fill_cat = PatternFill("solid", fgColor="D9D9D9")
    fill_subtotal = PatternFill("solid", fgColor="9DC3E6")
    fill_grand = PatternFill("solid", fgColor="BDD7EE")
    fill_head = PatternFill("solid", fgColor="FFFFFF")

    font_title = Font(name="Calibri", size=12, bold=True, underline="single")
    font_sub = Font(name="Calibri", size=11, bold=True)
    font_meta = Font(name="Calibri", size=10, bold=True)
    font_th = Font(name="Calibri", size=10, bold=True)
    font_num_row = Font(name="Calibri", size=9, italic=True)
    font_body = Font(name="Calibri", size=10, bold=False)
    font_bold = Font(name="Calibri", size=10, bold=True)

    rp_fmt = '"Rp" #,##0;"-Rp" #,##0;"Rp -"'
    qty_fmt = '#,##0.##;-#,##0.##;"-"'

    # 1. Kop Atas
    ws.merge_cells("A1:N1")
    ws["A1"] = "REKAPITULASI SISA STOK PERSEDIAAN BARANG HABIS PAKAI"
    ws["A1"].font = font_title
    ws["A1"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 20

    ws.merge_cells("A2:N2")
    ws["A2"] = school_name
    ws["A2"].font = font_sub
    ws["A2"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[2].height = 18

    ws.merge_cells("A3:N3")
    ws["A3"] = period_title
    ws["A3"].font = font_meta
    ws["A3"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[3].height = 16

    # 2. Identitas SKPD, Kab./Kota, Provinsi
    meta_rows = [
        (4, "SKPD", f": {skpd}"),
        (5, "Kab./Kota", f": {kab_kota}"),
        (6, "Provinsi", f": {provinsi}"),
    ]
    for r_idx, lbl, val in meta_rows:
        ws.cell(row=r_idx, column=1, value=lbl).font = font_meta
        ws.merge_cells(start_row=r_idx, start_column=2, end_row=r_idx, end_column=6)
        ws.cell(row=r_idx, column=2, value=val).font = font_meta
        ws.row_dimensions[r_idx].height = 15

    # Baris spasi
    ws.row_dimensions[7].height = 8

    # 3. Header Bertingkat (14 Kolom: Row 8, Row 9, Row 10 nomor kolom 1..14)
    ws.merge_cells("A8:A9")
    ws["A8"] = "NO."
    ws.merge_cells("B8:B9")
    ws["B8"] = "NAMA BARANG"
    ws.merge_cells("C8:C9")
    ws["C8"] = "Satuan"
    ws["D8"] = "Harga"
    ws["D9"] = "Satuan"

    ws.merge_cells("E8:F8")
    ws["E8"] = saldo_label
    ws["E9"] = "Jml"
    ws["F9"] = "Jml Harga"

    ws.merge_cells("G8:H8")
    ws["G8"] = f"Pembelian {active_label}"
    ws["G9"] = "Jml"
    ws["H9"] = "Jml Harga"

    ws.merge_cells("I8:J8")
    ws["I8"] = f"Jumlah {active_label}"
    ws["I9"] = "Jml"
    ws["J9"] = "Jml Harga"

    ws.merge_cells("K8:L8")
    ws["K8"] = f"Pemakaian {active_label}"
    ws["K9"] = "Jml"
    ws["L9"] = "Jml Harga"

    ws.merge_cells("M8:N8")
    ws["M8"] = f"Sisa {active_label}"
    ws["M9"] = "Jml"
    ws["N9"] = "Jml Harga"

    for r in (8, 9):
        ws.row_dimensions[r].height = 18
        for c in range(1, 15):
            cell = ws.cell(row=r, column=c)
            cell.font = font_th
            cell.fill = fill_head
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            cell.border = border_header if r == 8 else border_cell

    # Row 10: Penomoran kolom 1 s/d 14
    ws.row_dimensions[10].height = 15
    for c in range(1, 15):
        cell = ws.cell(row=10, column=c, value=c)
        cell.font = font_num_row
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = border_cell

    # 4. Data Kategori + Baris NIHIL / Item + Subtotal JUMLAH
    curr_row = 11
    for grp in groups:
        nama_kat = str(grp.get("nama_kategori") or "")
        rows = grp.get("rows") or []
        sub = grp.get("subtotal") or {}

        # Header kategori abu-abu
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=14)
        cat_cell = ws.cell(row=curr_row, column=1, value=nama_kat)
        cat_cell.font = font_bold
        cat_cell.alignment = Alignment(horizontal="left", vertical="center", indent=1)
        for c in range(1, 15):
            cc = ws.cell(row=curr_row, column=c)
            cc.fill = fill_cat
            cc.border = border_cell
        ws.row_dimensions[curr_row].height = 18
        curr_row += 1

        if not rows:
            ws.cell(row=curr_row, column=1, value="").alignment = Alignment(horizontal="center", vertical="center")
            ws.cell(row=curr_row, column=2, value="NIHIL").alignment = Alignment(horizontal="left", vertical="center")
            for c in range(1, 15):
                cell = ws.cell(row=curr_row, column=c)
                cell.font = font_body
                cell.border = border_cell
                if c in (6, 8, 10, 12, 14):
                    cell.value = 0
                    cell.number_format = rp_fmt
                    cell.alignment = Alignment(horizontal="right", vertical="center")
                elif c in (5, 7, 9, 11, 13):
                    cell.value = 0
                    cell.number_format = qty_fmt
                    cell.alignment = Alignment(horizontal="center", vertical="center")
            ws.row_dimensions[curr_row].height = 17
            curr_row += 1
        else:
            for item in rows:
                vals = [
                    item.get("no"),
                    item.get("nama_barang", "-"),
                    item.get("satuan", "-"),
                    _clean_num(item.get("harga_satuan")),
                    _clean_num(item.get("saldoQty")),
                    _clean_num(item.get("saldoHarga")),
                    _clean_num(item.get("beliQty")),
                    _clean_num(item.get("beliHarga")),
                    _clean_num(item.get("jumlahQty")),
                    _clean_num(item.get("jumlahHarga")),
                    _clean_num(item.get("pakaiQty")),
                    _clean_num(item.get("pakaiHarga")),
                    _clean_num(item.get("sisaQty")),
                    _clean_num(item.get("sisaHarga")),
                ]
                for c_idx, val in enumerate(vals, start=1):
                    cell = ws.cell(row=curr_row, column=c_idx, value=val)
                    cell.font = font_body
                    cell.border = border_cell
                    if c_idx in (1, 3):
                        cell.alignment = Alignment(horizontal="center", vertical="center")
                    elif c_idx == 2:
                        cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
                    elif c_idx in (4, 6, 8, 10, 12, 14):
                        cell.number_format = rp_fmt
                        cell.alignment = Alignment(horizontal="right", vertical="center")
                    else:
                        cell.number_format = qty_fmt
                        cell.alignment = Alignment(horizontal="center", vertical="center")
                ws.row_dimensions[curr_row].height = 18
                curr_row += 1

        # Baris Subtotal JUMLAH (aksen biru muda #9DC3E6)
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=4)
        j_cell = ws.cell(row=curr_row, column=1, value="JUMLAH")
        j_cell.font = font_bold
        j_cell.alignment = Alignment(horizontal="center", vertical="center")
        sub_vals = {
            5: _clean_num(sub.get("saldoQty")),
            6: _clean_num(sub.get("saldoHarga")),
            7: _clean_num(sub.get("beliQty")),
            8: _clean_num(sub.get("beliHarga")),
            9: _clean_num(sub.get("jumlahQty")),
            10: _clean_num(sub.get("jumlahHarga")),
            11: _clean_num(sub.get("pakaiQty")),
            12: _clean_num(sub.get("pakaiHarga")),
            13: _clean_num(sub.get("sisaQty")),
            14: _clean_num(sub.get("sisaHarga")),
        }
        for c in range(1, 15):
            cc = ws.cell(row=curr_row, column=c)
            cc.fill = fill_subtotal
            cc.border = border_cell
            cc.font = font_bold
            if c in sub_vals:
                cc.value = sub_vals[c]
                if c in (6, 8, 10, 12, 14):
                    cc.number_format = rp_fmt
                    cc.alignment = Alignment(horizontal="right", vertical="center")
                else:
                    cc.number_format = qty_fmt
                    cc.alignment = Alignment(horizontal="center", vertical="center")
        ws.row_dimensions[curr_row].height = 19
        curr_row += 1

    # 5. Baris Grand Total (Sinkronisasi ke Berita Acara Stock Opname)
    ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=4)
    gt_cell = ws.cell(row=curr_row, column=1, value="GRAND TOTAL")
    gt_cell.font = font_bold
    gt_cell.alignment = Alignment(horizontal="center", vertical="center")
    gt_vals = {
        5: _clean_num(grand_total.get("saldoQty")),
        6: _clean_num(grand_total.get("saldoHarga")),
        7: _clean_num(grand_total.get("beliQty")),
        8: _clean_num(grand_total.get("beliHarga")),
        9: _clean_num(grand_total.get("jumlahQty")),
        10: _clean_num(grand_total.get("jumlahHarga")),
        11: _clean_num(grand_total.get("pakaiQty")),
        12: _clean_num(grand_total.get("pakaiHarga")),
        13: _clean_num(grand_total.get("sisaQty")),
        14: _clean_num(grand_total.get("sisaHarga")),
    }
    for c in range(1, 15):
        cc = ws.cell(row=curr_row, column=c)
        cc.fill = fill_grand
        cc.border = Border(left=thin, right=thin, top=medium, bottom=medium)
        cc.font = font_bold
        if c in gt_vals:
            cc.value = gt_vals[c]
            if c in (6, 8, 10, 12, 14):
                cc.number_format = rp_fmt
                cc.alignment = Alignment(horizontal="right", vertical="center")
            else:
                cc.number_format = qty_fmt
                cc.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[curr_row].height = 22

    # Lebar kolom rapi untuk A4 Landscape
    col_widths = {
        1: 5.5, 2: 34, 3: 10, 4: 14,
        5: 7.5, 6: 15, 7: 7.5, 8: 15,
        9: 7.5, 10: 15, 11: 7.5, 12: 15,
        13: 7.5, 14: 15,
    }
    for col_idx, width in col_widths.items():
        ws.column_dimensions[get_column_letter(col_idx)].width = width

    # Page Setup A4 Landscape siap arsip
    ws.page_setup.orientation = ws.ORIENTATION_LANDSCAPE
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.page_margins.left = 0.25
    ws.page_margins.right = 0.25
    ws.page_margins.top = 0.35
    ws.page_margins.bottom = 0.35
    ws.print_title_rows = "8:10"

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()
