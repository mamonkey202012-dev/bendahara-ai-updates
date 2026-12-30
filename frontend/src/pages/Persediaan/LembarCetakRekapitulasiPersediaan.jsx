import React from 'react';
import { formatQtyDisplay, formatRpDisplay } from './rekapitulasiPersediaanEngine';

/**
 * Komponen Lembar Cetak & Pratinjau:
 *   REKAPITULASI SISA STOK PERSEDIAAN BARANG HABIS PAKAI
 *   Format 14 Kolom Bernomor (1–14) persis sheet Excel "REKAPITULASI PERSEDIAAN"
 *   SD Negeri 007 Long Ikis.
 *
 * Murni menampilkan hasil kalkulasi dari `rekapitulasiPersediaanEngine.js`
 * (tidak ada rumus/indeks baris Excel hardcoded).
 */
export default function LembarCetakRekapitulasiPersediaan({
  rekapData,
  schoolName = 'SD NEGERI 007 LONG IKIS',
  skpd = 'SD Negeri 007 Long Ikis',
  kabKota = 'Kab. Paser',
  provinsi = 'Kalimantan Timur'
}) {
  if (!rekapData) return null;

  const { periodMeta = {}, groups = [], grandTotal = {} } = rekapData;
  const saldoLabel = periodMeta.saldoLabel || 'Saldo Awal';
  const activeLabel = periodMeta.activeLabel || 'Periode Aktif';

  const RpCell = ({ value, bold = false }) => {
    const formatted = formatRpDisplay(value);
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', fontWeight: bold ? 700 : 400 }}>
        <span>Rp</span>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatted}</span>
      </div>
    );
  };

  return (
    <div className="lembar-cetak-rekapitulasi" id="sheet-rekapitulasi-persediaan">
      {/* 1. Kop Judul & Periode Dinamis */}
      <div className="rk-kop">
        <div className="rk-title">REKAPITULASI SISA STOK PERSEDIAAN BARANG HABIS PAKAI</div>
        <div className="rk-school">{String(schoolName || 'SD NEGERI 007 LONG IKIS').toUpperCase()}</div>
        <div className="rk-period">{periodMeta.periodTitle || 'Tahun Anggaran 2026'}</div>
      </div>

      {/* 2. Identitas Kiri: SKPD, Kab./Kota, Provinsi */}
      <table className="rk-meta-table">
        <tbody>
          <tr>
            <td className="rk-meta-label">SKPD</td>
            <td className="rk-meta-sep">:</td>
            <td className="rk-meta-val">{skpd || schoolName}</td>
          </tr>
          <tr>
            <td className="rk-meta-label">Kab./Kota</td>
            <td className="rk-meta-sep">:</td>
            <td className="rk-meta-val">{kabKota || 'Kab. Paser'}</td>
          </tr>
          <tr>
            <td className="rk-meta-label">Provinsi</td>
            <td className="rk-meta-sep">:</td>
            <td className="rk-meta-val">{provinsi || 'Kalimantan Timur'}</td>
          </tr>
        </tbody>
      </table>

      {/* 3. Tabel Utama 14 Kolom Bernomor (1–14) */}
      <table className="rk-table">
        <thead>
          <tr>
            <th rowSpan={2} className="rk-th" style={{ width: '34px' }}>NO.</th>
            <th rowSpan={2} className="rk-th" style={{ minWidth: '185px' }}>NAMA BARANG</th>
            <th rowSpan={2} className="rk-th" style={{ width: '54px' }}>Satuan</th>
            <th className="rk-th" style={{ width: '82px' }}>Harga</th>
            <th colSpan={2} className="rk-th">{saldoLabel}</th>
            <th colSpan={2} className="rk-th">Pembelian {activeLabel}</th>
            <th colSpan={2} className="rk-th">Jumlah {activeLabel}</th>
            <th colSpan={2} className="rk-th">Pemakaian {activeLabel}</th>
            <th colSpan={2} className="rk-th">Sisa {activeLabel}</th>
          </tr>
          <tr>
            <th className="rk-th" style={{ width: '82px' }}>Satuan</th>
            <th className="rk-th" style={{ width: '44px' }}>Jml</th>
            <th className="rk-th" style={{ width: '86px' }}>Jml Harga</th>
            <th className="rk-th" style={{ width: '44px' }}>Jml</th>
            <th className="rk-th" style={{ width: '86px' }}>Jml Harga</th>
            <th className="rk-th" style={{ width: '44px' }}>Jml</th>
            <th className="rk-th" style={{ width: '86px' }}>Jml Harga</th>
            <th className="rk-th" style={{ width: '44px' }}>Jml</th>
            <th className="rk-th" style={{ width: '86px' }}>Jml Harga</th>
            <th className="rk-th" style={{ width: '44px' }}>Jml</th>
            <th className="rk-th" style={{ width: '86px' }}>Jml Harga</th>
          </tr>
          <tr className="rk-num-row">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => (
              <th key={n} className="rk-th rk-col-num">{n}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {groups.map((grp) => (
            <React.Fragment key={grp.kode_rekening}>
              {/* Header Kategori (12 Rekening BHP) */}
              <tr className="rk-cat-row">
                <td colSpan={14} className="rk-td rk-cat-cell">
                  {grp.nama_kategori}
                </td>
              </tr>

              {/* Baris NIHIL atau Daftar Batch Barang */}
              {grp.isNihil || grp.rows.length === 0 ? (
                <tr className="rk-nihil-row">
                  <td className="rk-td rk-center">&nbsp;</td>
                  <td className="rk-td rk-left">NIHIL</td>
                  <td className="rk-td rk-center">&nbsp;</td>
                  <td className="rk-td rk-right">&nbsp;</td>
                  <td className="rk-td rk-center">-</td>
                  <td className="rk-td rk-right"><RpCell value={0} /></td>
                  <td className="rk-td rk-center">-</td>
                  <td className="rk-td rk-right"><RpCell value={0} /></td>
                  <td className="rk-td rk-center">-</td>
                  <td className="rk-td rk-right"><RpCell value={0} /></td>
                  <td className="rk-td rk-center">-</td>
                  <td className="rk-td rk-right"><RpCell value={0} /></td>
                  <td className="rk-td rk-center">-</td>
                  <td className="rk-td rk-right"><RpCell value={0} /></td>
                </tr>
              ) : (
                grp.rows.map((item) => (
                  <tr key={item.key}>
                    <td className="rk-td rk-center">{item.no}</td>
                    <td className="rk-td rk-left">{item.nama_barang}</td>
                    <td className="rk-td rk-center">{item.satuan}</td>
                    <td className="rk-td rk-right"><RpCell value={item.harga_satuan} /></td>
                    <td className="rk-td rk-center">{formatQtyDisplay(item.saldoQty)}</td>
                    <td className="rk-td rk-right"><RpCell value={item.saldoHarga} /></td>
                    <td className="rk-td rk-center">{formatQtyDisplay(item.beliQty)}</td>
                    <td className="rk-td rk-right"><RpCell value={item.beliHarga} /></td>
                    <td className="rk-td rk-center">{formatQtyDisplay(item.jumlahQty)}</td>
                    <td className="rk-td rk-right"><RpCell value={item.jumlahHarga} /></td>
                    <td className="rk-td rk-center">{formatQtyDisplay(item.pakaiQty)}</td>
                    <td className="rk-td rk-right"><RpCell value={item.pakaiHarga} /></td>
                    <td className="rk-td rk-center">{formatQtyDisplay(item.sisaQty)}</td>
                    <td className="rk-td rk-right"><RpCell value={item.sisaHarga} /></td>
                  </tr>
                ))
              )}

              {/* Subtotal JUMLAH per Kategori (aksen biru muda) */}
              <tr className="rk-subtotal-row">
                <td colSpan={4} className="rk-td rk-center rk-bold">JUMLAH</td>
                <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grp.subtotal.saldoQty)}</td>
                <td className="rk-td rk-right"><RpCell value={grp.subtotal.saldoHarga} bold /></td>
                <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grp.subtotal.beliQty)}</td>
                <td className="rk-td rk-right"><RpCell value={grp.subtotal.beliHarga} bold /></td>
                <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grp.subtotal.jumlahQty)}</td>
                <td className="rk-td rk-right"><RpCell value={grp.subtotal.jumlahHarga} bold /></td>
                <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grp.subtotal.pakaiQty)}</td>
                <td className="rk-td rk-right"><RpCell value={grp.subtotal.pakaiHarga} bold /></td>
                <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grp.subtotal.sisaQty)}</td>
                <td className="rk-td rk-right"><RpCell value={grp.subtotal.sisaHarga} bold /></td>
              </tr>
            </React.Fragment>
          ))}

          {/* Baris GRAND TOTAL (Sinkronisasi ke Berita Acara Stock Opname) */}
          <tr className="rk-grand-total-row">
            <td colSpan={4} className="rk-td rk-center rk-bold">GRAND TOTAL</td>
            <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grandTotal.saldoQty)}</td>
            <td className="rk-td rk-right"><RpCell value={grandTotal.saldoHarga} bold /></td>
            <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grandTotal.beliQty)}</td>
            <td className="rk-td rk-right"><RpCell value={grandTotal.beliHarga} bold /></td>
            <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grandTotal.jumlahQty)}</td>
            <td className="rk-td rk-right"><RpCell value={grandTotal.jumlahHarga} bold /></td>
            <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grandTotal.pakaiQty)}</td>
            <td className="rk-td rk-right"><RpCell value={grandTotal.pakaiHarga} bold /></td>
            <td className="rk-td rk-center rk-bold">{formatQtyDisplay(grandTotal.sisaQty)}</td>
            <td className="rk-td rk-right"><RpCell value={grandTotal.sisaHarga} bold /></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
