import React, { useState, useMemo } from 'react';
import {
  Edit3, Printer, CheckCircle2, Clock, AlertCircle,
  Building2, Hash, FileText, ChevronRight, Layers, Table as TableIcon
} from 'lucide-react';
import { formatRupiah } from '../../../services/api';
import {
  parseDateInfo,
  formatTanggalBulanIndo,
  extractTaxBreakdown,
  getTaxRowList
} from '../rekapPajakUtils';

export default function RekapPajakTable({
  items = [],
  onOpenEditTax,
  onOpenPrintVoucher,
  isLoading = false
}) {
  // Mode tampilan tabel: 'resmi' (sesuai format cetak BKU Excel) | 'detail' (audit lengkap)
  const [viewMode, setViewMode] = useState('resmi');

  // Kalkulasi total transaksi & pajak untuk footer format resmi
  const summaryTotals = useMemo(() => {
    let sumTransaksi = 0;
    let sumPajak = 0;
    let sumTerbayar = 0;
    let sumBelumTerbayar = 0;

    items.forEach(item => {
      const tax = extractTaxBreakdown(item);
      sumTransaksi += tax.bruto;
      sumPajak += tax.totalPotongan;

      if (tax.hasNtpn) {
        sumTerbayar += tax.totalPotongan;
      } else {
        sumBelumTerbayar += tax.totalPotongan;
      }
    });

    return {
      sumTransaksi,
      sumPajak,
      sumTerbayar,
      sumBelumTerbayar
    };
  }, [items]);

  if (isLoading) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '60px 20px',
        textAlign: 'center',
        color: 'var(--text-muted)'
      }}>
        <div className="spin" style={{ display: 'inline-block', marginBottom: '12px', fontSize: '24px' }}>⏳</div>
        <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Memuat rekapitulasi data perpajakan...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px dashed var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '60px 20px',
        textAlign: 'center',
        color: 'var(--text-muted)'
      }}>
        <AlertCircle size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px auto' }} />
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>
          Tidak Ada Transaksi yang Sesuai Filter
        </h3>
        <p style={{ fontSize: '13px', margin: 0 }}>
          Silakan sesuaikan rentang bulan, tahun, atau kata kunci pencarian di atas.
        </p>
      </div>
    );
  }

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-sm)'
    }}>
      {/* Switcher Header Tabel: Format Resmi BKU vs Format Detail Audit */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'rgba(255, 255, 255, 0.02)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Tampilan Tabel:
          </span>
          <div style={{
            display: 'inline-flex',
            background: 'var(--bg-primary)',
            borderRadius: '6px',
            padding: '2px',
            border: '1px solid var(--border-subtle)'
          }}>
            <button
              type="button"
              onClick={() => setViewMode('resmi')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                background: viewMode === 'resmi' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                color: viewMode === 'resmi' ? '#38bdf8' : 'var(--text-muted)',
                fontSize: '11.5px',
                fontWeight: viewMode === 'resmi' ? 700 : 500,
                cursor: 'pointer'
              }}
            >
              <TableIcon size={13} />
              <span>Format Resmi BKU (Sesuai Cetak)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('detail')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                background: viewMode === 'detail' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                color: viewMode === 'detail' ? '#a5b4fc' : 'var(--text-muted)',
                fontSize: '11.5px',
                fontWeight: viewMode === 'detail' ? 700 : 500,
                cursor: 'pointer'
              }}
            >
              <Layers size={13} />
              <span>Format Detail Audit</span>
            </button>
          </div>
        </div>

        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Menampilkan <strong style={{ color: 'var(--text-primary)' }}>{items.length}</strong> transaksi
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        {viewMode === 'resmi' ? (
          /* ========================================================= */
          /* TAMPILAN FORMAT RESMI BKU (PERSIS DENGAN REFERENSI EXCEL)  */
          /* ========================================================= */
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12.5px',
            textAlign: 'left'
          }}>
            <thead>
              <tr style={{
                background: 'rgba(56, 189, 248, 0.08)',
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                fontWeight: 800,
                fontSize: '11.5px',
                letterSpacing: '0.02em',
                textTransform: 'uppercase'
              }}>
                <th style={{ padding: '12px 14px', width: '45px', textAlign: 'center' }}>No</th>
                <th style={{ padding: '12px 14px', width: '135px', textAlign: 'center' }}>Tanggal &amp; Bulan</th>
                <th style={{ padding: '12px 14px', width: '125px', textAlign: 'center' }}>NTP</th>
                <th style={{ padding: '12px 14px', width: '150px', textAlign: 'center' }}>NTPN</th>
                <th style={{ padding: '12px 14px', minWidth: '220px' }}>Uraian</th>
                <th style={{ padding: '12px 14px', textAlign: 'right', minWidth: '135px' }}>Nilai Transaksi</th>
                <th style={{ padding: '12px 14px', textAlign: 'right', minWidth: '125px' }}>Nilai Pajak</th>
                <th style={{ padding: '12px 14px', minWidth: '160px', textAlign: 'center' }}>Keterangan</th>
                <th style={{ padding: '12px 14px', textAlign: 'center', width: '90px' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const tax = extractTaxBreakdown(item);
                const taxList = getTaxRowList(item);
                const tglFormatted = formatTanggalBulanIndo(item.tanggal, item.tahun);
                const ntpDisplay = tax.ntp || '-';
                const ntpnDisplay = tax.ntpn || '-';
                const rowNum = idx + 1;

                const renderActionButtons = () => (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <button
                      type="button"
                      onClick={() => onOpenEditTax(item)}
                      style={{
                        background: 'rgba(16, 185, 129, 0.12)',
                        color: '#10b981',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        borderRadius: '6px',
                        padding: '4px 7px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                      title="Atur Potongan Pajak & Nomor NTP/NTPN"
                    >
                      <Edit3 size={12} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPrintVoucher(item)}
                      style={{
                        background: 'rgba(99, 102, 241, 0.12)',
                        color: '#818cf8',
                        border: '1px solid rgba(99, 102, 241, 0.3)',
                        borderRadius: '6px',
                        padding: '4px 6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center'
                      }}
                      title="Cetak Kuitansi SPJ"
                    >
                      <Printer size={12} />
                    </button>
                  </div>
                );

                // Kasus 1: Bebas Pajak (tidak ada rincian pajak)
                if (taxList.length === 0) {
                  return (
                    <tr
                      key={item.voucher_key || idx}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-muted)' }}>{rowNum}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', whiteSpace: 'nowrap', fontWeight: 600 }}>{tglFormatted}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-muted)' }}>{ntpDisplay}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-muted)' }}>{ntpnDisplay}</td>
                      <td style={{ padding: '10px 14px', color: 'var(--text-primary)' }}>{item.uraian}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {formatRupiah(tax.bruto)}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: 'var(--text-muted)' }}>
                        Rp 0
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        Bebas Pajak
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        {renderActionButtons()}
                      </td>
                    </tr>
                  );
                }

                // Kasus 2: Tepat 1 Jenis Pajak
                if (taxList.length === 1) {
                  return (
                    <tr
                      key={item.voucher_key || idx}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }}>{rowNum}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', whiteSpace: 'nowrap', fontWeight: 600 }}>{tglFormatted}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', fontFamily: 'monospace', color: tax.ntp ? '#38bdf8' : 'var(--text-muted)' }}>
                        {ntpDisplay}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', fontFamily: 'monospace', color: tax.ntpn ? '#10b981' : 'var(--text-muted)' }}>
                        {ntpnDisplay}
                      </td>
                      <td style={{ padding: '10px 14px', color: 'var(--text-primary)' }}>{item.uraian}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {formatRupiah(tax.bruto)}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: '#f59e0b', whiteSpace: 'nowrap' }}>
                        {formatRupiah(taxList[0].nominal)}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        {taxList[0].label}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        {renderActionButtons()}
                      </td>
                    </tr>
                  );
                }

                // Kasus 3: Lebih dari 1 Jenis Pajak (Multi-Pajak seperti Baris 4: PPh 23 & Pajak Daerah)
                return (
                  <React.Fragment key={item.voucher_key || idx}>
                    <tr style={{ borderBottom: 'none' }}>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--text-muted)', verticalAlign: 'middle', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        {rowNum}
                      </td>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', textAlign: 'center', whiteSpace: 'nowrap', fontWeight: 600, verticalAlign: 'middle', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        {tglFormatted}
                      </td>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', textAlign: 'center', fontFamily: 'monospace', color: tax.ntp ? '#38bdf8' : 'var(--text-muted)', verticalAlign: 'middle', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        {ntpDisplay}
                      </td>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', textAlign: 'center', fontFamily: 'monospace', color: tax.ntpn ? '#10b981' : 'var(--text-muted)', verticalAlign: 'middle', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        {ntpnDisplay}
                      </td>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', color: 'var(--text-primary)', verticalAlign: 'middle', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        {item.uraian}
                      </td>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', verticalAlign: 'middle', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        {formatRupiah(tax.bruto)}
                      </td>
                      <td style={{ padding: '8px 14px', textAlign: 'right', fontWeight: 700, color: '#f59e0b', whiteSpace: 'nowrap', borderBottom: '1px dashed rgba(255, 255, 255, 0.1)' }}>
                        {formatRupiah(taxList[0].nominal)}
                      </td>
                      <td style={{ padding: '8px 14px', textAlign: 'center', color: 'var(--text-secondary)', borderBottom: '1px dashed rgba(255, 255, 255, 0.1)' }}>
                        {taxList[0].label}
                      </td>
                      <td rowSpan={taxList.length} style={{ padding: '10px 14px', textAlign: 'center', verticalAlign: 'middle' }}>
                        {renderActionButtons()}
                      </td>
                    </tr>
                    {taxList.slice(1).map((subTax, subIdx) => (
                      <tr key={subIdx} style={{ borderBottom: subIdx === taxList.length - 2 ? '1px solid rgba(255, 255, 255, 0.04)' : 'none' }}>
                        <td style={{ padding: '8px 14px', textAlign: 'right', fontWeight: 700, color: '#f59e0b', whiteSpace: 'nowrap' }}>
                          {formatRupiah(subTax.nominal)}
                        </td>
                        <td style={{ padding: '8px 14px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                          {subTax.label}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
            {/* FOOTER TABEL FORMAT RESMI */}
            <tfoot>
              {/* 1. Baris JUMLAH */}
              <tr style={{ background: 'rgba(255, 255, 255, 0.04)', fontWeight: 800, borderTop: '2px solid var(--border-subtle)' }}>
                <td colSpan={5} style={{ padding: '12px 14px', textAlign: 'center', letterSpacing: '0.05em' }}>
                  JUMLAH
                </td>
                <td style={{ padding: '12px 14px', textAlign: 'right', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                  {formatRupiah(summaryTotals.sumTransaksi)}
                </td>
                <td style={{ padding: '12px 14px', textAlign: 'right', color: '#f59e0b', whiteSpace: 'nowrap' }}>
                  {formatRupiah(summaryTotals.sumPajak)}
                </td>
                <td colSpan={2} style={{ padding: '12px 14px' }}></td>
              </tr>

              {/* 2. Pajak yang sudah terbayarkan */}
              <tr style={{ background: 'rgba(16, 185, 129, 0.06)', fontWeight: 700, borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td colSpan={6} style={{ padding: '10px 14px', textAlign: 'center', color: '#10b981' }}>
                  Pajak yang sudah terbayarkan
                </td>
                <td colSpan={3} style={{ padding: '10px 14px', textAlign: 'right', paddingRight: '40px', color: '#10b981', whiteSpace: 'nowrap' }}>
                  {formatRupiah(summaryTotals.sumTerbayar)}
                </td>
              </tr>

              {/* 3. Pajak yang belum terbayarkan */}
              <tr style={{ background: 'rgba(239, 68, 68, 0.06)', fontWeight: 700, borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td colSpan={6} style={{ padding: '10px 14px', textAlign: 'center', color: '#ef4444' }}>
                  Pajak yang belum terbayarkan
                </td>
                <td colSpan={3} style={{ padding: '10px 14px', textAlign: 'right', paddingRight: '40px', color: '#ef4444', whiteSpace: 'nowrap' }}>
                  {formatRupiah(summaryTotals.sumBelumTerbayar)}
                </td>
              </tr>
            </tfoot>
          </table>
        ) : (
          /* ========================================================= */
          /* TAMPILAN FORMAT DETAIL AUDIT (12 KOLOM LENGKAP)          */
          /* ========================================================= */
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12.5px',
            textAlign: 'left'
          }}>
            <thead>
              <tr style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontWeight: 800,
                fontSize: '11.5px',
                letterSpacing: '0.03em',
                textTransform: 'uppercase'
              }}>
                <th style={{ padding: '12px 14px', width: '45px', textAlign: 'center' }}>No</th>
                <th style={{ padding: '12px 14px', width: '105px' }}>Tanggal</th>
                <th style={{ padding: '12px 14px', width: '95px' }}>No. Bukti</th>
                <th style={{ padding: '12px 14px', minWidth: '170px' }}>Rekanan / Toko</th>
                <th style={{ padding: '12px 14px', minWidth: '220px' }}>Uraian Belanja</th>
                <th style={{ padding: '12px 14px', textAlign: 'right', minWidth: '125px' }}>Bruto</th>
                <th style={{ padding: '12px 14px', textAlign: 'right', minWidth: '115px' }}>DPP</th>
                <th style={{ padding: '12px 14px', minWidth: '180px' }}>Rincian Pajak</th>
                <th style={{ padding: '12px 14px', textAlign: 'right', minWidth: '125px' }}>Pot. Pajak</th>
                <th style={{ padding: '12px 14px', textAlign: 'right', minWidth: '135px' }}>Kas Netto</th>
                <th style={{ padding: '12px 14px', minWidth: '150px' }}>Bukti Setor (NTPN)</th>
                <th style={{ padding: '12px 14px', textAlign: 'center', width: '110px' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const dateInfo = parseDateInfo(item.tanggal, item.tahun);
                const tax = extractTaxBreakdown(item);
                const hasPotongan = tax.isDipungut && tax.totalPotongan > 0;

                return (
                  <tr
                    key={item.voucher_key || `${item.tahun}-${item.no_bukti}-${idx}`}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '12px 14px', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {idx + 1}
                    </td>

                    <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {dateInfo.formatted}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {dateInfo.monthName} {dateInfo.year || ''}
                      </div>
                    </td>

                    <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        display: 'inline-block',
                        background: 'rgba(99, 102, 241, 0.12)',
                        color: '#a5b4fc',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '11.5px',
                        border: '1px solid rgba(99, 102, 241, 0.25)'
                      }}>
                        {item.no_bukti || '-'}
                      </span>
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {tax.vendor !== '-' ? tax.vendor : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Belum Diisi</span>}
                      </div>
                      {tax.npwp !== '-' && (
                        <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          NPWP: {tax.npwp}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ color: 'var(--text-primary)', lineHeight: '1.4' }}>
                        {item.uraian}
                      </div>
                      {item.kode_rekening && (
                        <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                          Rek: {item.kode_rekening}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {formatRupiah(tax.bruto)}
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'right', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {hasPotongan ? formatRupiah(tax.dpp) : '-'}
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      {hasPotongan ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          {tax.ppn > 0 && <span style={{ color: '#38bdf8', fontSize: '11.5px', fontWeight: 600 }}>• PPN: {formatRupiah(tax.ppn)}</span>}
                          {tax.pph21 > 0 && <span style={{ color: '#ec4899', fontSize: '11.5px', fontWeight: 600 }}>• PPh 21: {formatRupiah(tax.pph21)}</span>}
                          {tax.pph22 > 0 && <span style={{ color: '#f59e0b', fontSize: '11.5px', fontWeight: 600 }}>• PPh 22: {formatRupiah(tax.pph22)}</span>}
                          {tax.pph23 > 0 && <span style={{ color: '#a855f7', fontSize: '11.5px', fontWeight: 600 }}>• PPh 23: {formatRupiah(tax.pph23)}</span>}
                          {tax.pph4 > 0 && <span style={{ color: '#10b981', fontSize: '11.5px', fontWeight: 600 }}>• PPh 4(2): {formatRupiah(tax.pph4)}</span>}
                          {tax.pb1 > 0 && <span style={{ color: '#06b6d4', fontSize: '11.5px', fontWeight: 600 }}>• Pajak Daerah: {formatRupiah(tax.pb1)}</span>}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontStyle: 'italic' }}>
                          Bebas Pajak
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: hasPotongan ? '#f59e0b' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {hasPotongan ? formatRupiah(tax.totalPotongan) : 'Rp 0'}
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: '#10b981', whiteSpace: 'nowrap' }}>
                      {formatRupiah(tax.netto)}
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      {tax.hasNtpn ? (
                        <div>
                          <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'rgba(16, 185, 129, 0.12)',
                            color: '#10b981',
                            padding: '2px 7px',
                            borderRadius: '4px',
                            fontWeight: 700,
                            fontSize: '11px'
                          }}>
                            <CheckCircle2 size={12} />
                            <span>{tax.ntpn}</span>
                          </div>
                          {tax.tglSetor && (
                            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                              Tgl: {tax.tglSetor}
                            </div>
                          )}
                        </div>
                      ) : hasPotongan ? (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: 'rgba(245, 158, 11, 0.12)',
                          color: '#f59e0b',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          fontWeight: 700,
                          fontSize: '11px'
                        }}>
                          <Clock size={11} /> Belum Setor
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>-</span>
                      )}
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <button
                          type="button"
                          onClick={() => onOpenEditTax(item)}
                          style={{
                            background: 'rgba(16, 185, 129, 0.12)',
                            color: '#10b981',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            borderRadius: '6px',
                            padding: '5px 8px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Atur / Edit Potongan Pajak & Nomor NTPN"
                        >
                          <Edit3 size={13} />
                          <span>Pajak</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenPrintVoucher(item)}
                          style={{
                            background: 'rgba(99, 102, 241, 0.12)',
                            color: '#818cf8',
                            border: '1px solid rgba(99, 102, 241, 0.3)',
                            borderRadius: '6px',
                            padding: '5px 8px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center'
                          }}
                          title="Cetak Kuitansi SPJ & Bukti Potong Pajak"
                        >
                          <Printer size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
