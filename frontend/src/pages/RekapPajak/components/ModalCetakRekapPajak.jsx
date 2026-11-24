import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, Filter, Settings, RefreshCw, Check } from 'lucide-react';
import {
  parseDateInfo,
  formatTanggalBulanIndo,
  extractTaxBreakdown,
  getTaxRowList,
  BULAN_OPTIONS
} from '../rekapPajakUtils';
import { printElementById, usePrintModalBodyClass } from '../../../utils/printDocument';

/**
 * Modal Cetak Rekapitulasi Pajak
 * Dibuat persis sesuai format resmi Excel Buku Kas / Laporan Rekap Pajak Triwulan:
 * Header:
 *   REKAP PAJAK TAHUN [TAHUN]
 *   TRIWULAN [X] (BULAN - BULAN)
 * Tabel:
 *   No | Tanggal & Bulan | NTP | NTPN | Uraian | Nilai Transaksi | Nilai Pajak | Keterangan
 * Footer:
 *   JUMLAH
 *   Pajak yang sudah terbayarkan
 *   Pajak yang belum terbayarkan
 * Tanda Tangan:
 *   Bendahara BOSNAS (Kiri) & Mengetahui Kepala Sekolah (Kanan)
 */
export default function ModalCetakRekapPajak({
  isOpen,
  onClose,
  items = [],
  selectedTahun = '2026',
  startMonth = 1,
  endMonth = 12,
  schoolName = 'SMP NEGERI 2 LONG IKIS',
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '198008102005021004',
  bendaharaName = 'Rahmat Sutanto, S.Pd',
  bendaharaNip = '199101032020121013'
}) {
  usePrintModalBodyClass(isOpen, 'landscape');

  // Inisialisasi judul otomatis berdasarkan bulan & tahun
  const defaultPeriod = useMemo(() => {
    const yr = selectedTahun !== 'all' ? selectedTahun : '2026';
    let line2 = '';
    if (startMonth === 1 && endMonth === 3) {
      line2 = 'TRIWULAN 1 (JANUARI - MARET)';
    } else if (startMonth === 4 && endMonth === 6) {
      line2 = 'TRIWULAN 2 (APRIL - JUNI)';
    } else if ((startMonth === 6 || startMonth === 7) && endMonth === 9) {
      line2 = `TRIWULAN 3 (${startMonth === 6 ? 'JUNI' : 'JULI'} - SEPTEMBER)`;
    } else if (startMonth === 10 && endMonth === 12) {
      line2 = 'TRIWULAN 4 (OKTOBER - DESEMBER)';
    } else if (startMonth === 1 && endMonth === 12) {
      line2 = 'TAHUNAN (JANUARI - DESEMBER)';
    } else if (startMonth === endMonth) {
      line2 = `BULAN ${BULAN_OPTIONS[startMonth - 1]?.label.toUpperCase()}`;
    } else {
      line2 = `PERIODE ${BULAN_OPTIONS[startMonth - 1]?.label.toUpperCase()} - ${BULAN_OPTIONS[endMonth - 1]?.label.toUpperCase()}`;
    }
    return {
      line1: `REKAP PAJAK TAHUN ${yr}`,
      line2
    };
  }, [selectedTahun, startMonth, endMonth]);

  // State kustomisasi judul & data cetak
  const [titleLine1, setTitleLine1] = useState(defaultPeriod.line1);
  const [titleLine2, setTitleLine2] = useState(defaultPeriod.line2);
  const [onlyTaxable, setOnlyTaxable] = useState(true);
  const [showConfig, setShowConfig] = useState(false);

  // Sinkronkan judul saat periode filter berubah
  useEffect(() => {
    setTitleLine1(defaultPeriod.line1);
    setTitleLine2(defaultPeriod.line2);
  }, [defaultPeriod]);

  // State pejabat penandatangan
  const [signerBendaharaTitle, setSignerBendaharaTitle] = useState('Bendahara BOSNAS');
  const [signerBendaharaName, setSignerBendaharaName] = useState(bendaharaName);
  const [signerBendaharaNip, setSignerBendaharaNip] = useState(bendaharaNip);
  const [signerKepsekTitle, setSignerKepsekTitle] = useState('Kepala Sekolah');
  const [signerKepsekName, setSignerKepsekName] = useState(kepsekName);
  const [signerKepsekNip, setSignerKepsekNip] = useState(kepsekNip);

  // Filter items: hanya transaksi kena pajak (default) atau semua
  const displayRows = useMemo(() => {
    return items.filter(item => {
      if (!onlyTaxable) return true;
      const tax = extractTaxBreakdown(item);
      return tax.isDipungut && tax.totalPotongan > 0;
    });
  }, [items, onlyTaxable]);

  // Hitung total nilai transaksi dan total pajak
  const totals = useMemo(() => {
    let sumTransaksi = 0;
    let sumPajak = 0;
    let sumTerbayar = 0;
    let sumBelumTerbayar = 0;

    displayRows.forEach(item => {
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
  }, [displayRows]);

  if (!isOpen) return null;

  const handlePrint = () => {
    printElementById('print-rekap-pajak-sheet', {
      title: `${titleLine1} - ${titleLine2}`,
      orientation: 'landscape'
    });
  };

  return createPortal(
    <div className="print-modal-overlay modal-print-rekap-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      zIndex: 9999,
      overflowY: 'auto',
      padding: '20px 10px'
    }}>
      {/* Top Floating Control Bar (No Print) */}
      <div className="no-print" style={{
        width: '100%',
        maxWidth: '1100px',
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '10px',
        padding: '12px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginBottom: '16px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Printer size={18} color="#38bdf8" />
            <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#f8fafc' }}>
              Cetak Rekap Pajak (Format Resmi BKU)
            </span>
            <span style={{
              background: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '4px',
              fontWeight: 700
            }}>
              {displayRows.length} Baris Transaksi
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setShowConfig(!showConfig)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                background: showConfig ? '#3b82f6' : 'rgba(255, 255, 255, 0.08)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              <Settings size={14} />
              <span>{showConfig ? 'Sembunyikan Pengaturan' : 'Atur Judul & Pejabat'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 18px',
                fontSize: '12.5px',
                fontWeight: 800,
                background: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(5, 150, 105, 0.4)'
              }}
            >
              <Printer size={15} />
              <span>Cetak Sekarang (Ctrl+P)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '7px 12px',
                fontSize: '12.5px',
                fontWeight: 700,
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#cbd5e1',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              <X size={15} />
              <span>Tutup</span>
            </button>
          </div>
        </div>

        {/* Panel Pengaturan Judul & Opsi Tampilan */}
        {showConfig && (
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid #334155',
            borderRadius: '8px',
            padding: '12px 14px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '10px',
            fontSize: '11.5px'
          }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: '3px' }}>
                Judul Laporan (Baris 1):
              </label>
              <input
                type="text"
                value={titleLine1}
                onChange={(e) => setTitleLine1(e.target.value)}
                style={controlInputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: '3px' }}>
                Periode / Triwulan (Baris 2):
              </label>
              <input
                type="text"
                value={titleLine2}
                onChange={(e) => setTitleLine2(e.target.value)}
                style={controlInputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: '3px' }}>
                Nama Bendahara:
              </label>
              <input
                type="text"
                value={signerBendaharaName}
                onChange={(e) => setSignerBendaharaName(e.target.value)}
                style={controlInputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: '3px' }}>
                NIP Bendahara:
              </label>
              <input
                type="text"
                value={signerBendaharaNip}
                onChange={(e) => setSignerBendaharaNip(e.target.value)}
                style={controlInputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: '3px' }}>
                Nama Kepala Sekolah:
              </label>
              <input
                type="text"
                value={signerKepsekName}
                onChange={(e) => setSignerKepsekName(e.target.value)}
                style={controlInputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: '3px' }}>
                NIP Kepala Sekolah:
              </label>
              <input
                type="text"
                value={signerKepsekNip}
                onChange={(e) => setSignerKepsekNip(e.target.value)}
                style={controlInputStyle}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={onlyTaxable}
                  onChange={(e) => setOnlyTaxable(e.target.checked)}
                />
                <span>Hanya Tampilkan Transaksi Kena Pajak</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Dokumen Kertas Cetak Putih (Printable Sheet) */}
      <div id="print-rekap-pajak-sheet" style={{
        width: '100%',
        maxWidth: '1100px',
        backgroundColor: '#ffffff',
        color: '#000000',
        padding: '30px 35px',
        borderRadius: '4px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        fontSize: '11px',
        fontFamily: 'Calibri, Arial, "Helvetica Neue", Helvetica, sans-serif',
        boxSizing: 'border-box'
      }}>
        {/* JUDUL DOKUMEN (PERSIS SESUAI GAMBAR) */}
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <div style={{
            fontSize: '13.5px',
            fontWeight: 'bold',
            textDecoration: 'underline',
            textTransform: 'uppercase',
            letterSpacing: '0.04em'
          }}>
            {titleLine1}
          </div>
          <div style={{
            fontSize: '12.5px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            marginTop: '3px'
          }}>
            {titleLine2}
          </div>
        </div>

        {/* TABEL DATA REKAP PAJAK */}
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1.5px solid #000000',
          fontSize: '11px',
          marginBottom: '0px'
        }}>
          <thead>
            <tr style={{
              backgroundColor: '#e6f0fa',
              textAlign: 'center',
              fontWeight: 'bold'
            }}>
              <th style={{ ...thStyle, width: '40px' }}>No</th>
              <th style={{ ...thStyle, width: '120px' }}>Tanggal &amp;<br />Bulan</th>
              <th style={{ ...thStyle, width: '115px' }}>NTP</th>
              <th style={{ ...thStyle, width: '145px' }}>NTPN</th>
              <th style={{ ...thStyle, textAlign: 'center' }}>Uraian</th>
              <th style={{ ...thStyle, width: '125px' }}>Nilai<br />Transaksi</th>
              <th style={{ ...thStyle, width: '110px' }}>Nilai Pajak</th>
              <th style={{ ...thStyle, width: '145px' }}>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {displayRows.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ ...tdStyle, textAlign: 'center', padding: '24px', fontStyle: 'italic' }}>
                  Tidak ada transaksi perpajakan pada periode ini.
                </td>
              </tr>
            ) : (
              displayRows.map((item, idx) => {
                const tax = extractTaxBreakdown(item);
                const taxList = getTaxRowList(item);
                const tglFormatted = formatTanggalBulanIndo(item.tanggal, item.tahun);
                const rowNum = idx + 1;
                const ntpDisplay = tax.ntp || '-';
                const ntpnDisplay = tax.ntpn || '-';
                const brutoDisplay = formatPrintNum(tax.bruto);

                // Jika tidak ada potongan pajak terdeteksi
                if (taxList.length === 0) {
                  return (
                    <tr key={item.voucher_key || idx}>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{rowNum}</td>
                      <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{tglFormatted}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{ntpDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{ntpnDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'left' }}>{item.uraian}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>Rp {brutoDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>Rp 0</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>-</td>
                    </tr>
                  );
                }

                // Jika hanya ada 1 jenis pajak
                if (taxList.length === 1) {
                  return (
                    <tr key={item.voucher_key || idx}>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{rowNum}</td>
                      <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{tglFormatted}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{ntpDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{ntpnDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'left' }}>{item.uraian}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>Rp {brutoDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>Rp {formatPrintNum(taxList[0].nominal)}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{taxList[0].label}</td>
                    </tr>
                  );
                }

                // Jika ada lebih dari 1 jenis pajak (seperti baris 4 di gambar: PPh 23 + Pajak Daerah)
                return (
                  <React.Fragment key={item.voucher_key || idx}>
                    <tr>
                      <td rowSpan={taxList.length} style={{ ...tdStyle, textAlign: 'center', verticalAlign: 'middle' }}>{rowNum}</td>
                      <td rowSpan={taxList.length} style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{tglFormatted}</td>
                      <td rowSpan={taxList.length} style={{ ...tdStyle, textAlign: 'center', verticalAlign: 'middle' }}>{ntpDisplay}</td>
                      <td rowSpan={taxList.length} style={{ ...tdStyle, textAlign: 'center', verticalAlign: 'middle' }}>{ntpnDisplay}</td>
                      <td rowSpan={taxList.length} style={{ ...tdStyle, textAlign: 'left', verticalAlign: 'middle' }}>{item.uraian}</td>
                      <td rowSpan={taxList.length} style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>Rp {brutoDisplay}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>Rp {formatPrintNum(taxList[0].nominal)}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{taxList[0].label}</td>
                    </tr>
                    {taxList.slice(1).map((subTax, subIdx) => (
                      <tr key={subIdx}>
                        <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>Rp {formatPrintNum(subTax.nominal)}</td>
                        <td style={{ ...tdStyle, textAlign: 'center' }}>{subTax.label}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })
            )}

            {/* BARIS 1 FOOTER: JUMLAH */}
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan={5} style={{ ...tdStyle, textAlign: 'center', letterSpacing: '0.5px' }}>
                JUMLAH
              </td>
              <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>
                Rp {formatPrintNum(totals.sumTransaksi)}
              </td>
              <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>
                Rp {formatPrintNum(totals.sumPajak)}
              </td>
              <td style={tdStyle}></td>
            </tr>

            {/* BARIS 2 FOOTER: Pajak yang sudah terbayarkan */}
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan={6} style={{ ...tdStyle, textAlign: 'center' }}>
                Pajak yang sudah terbayarkan
              </td>
              <td colSpan={2} style={{ ...tdStyle, textAlign: 'right', paddingRight: '12px', whiteSpace: 'nowrap' }}>
                Rp {formatPrintNum(totals.sumTerbayar)}
              </td>
            </tr>

            {/* BARIS 3 FOOTER: Pajak yang belum terbayarkan */}
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan={6} style={{ ...tdStyle, textAlign: 'center' }}>
                Pajak yang belum terbayarkan
              </td>
              <td colSpan={2} style={{ ...tdStyle, textAlign: 'right', paddingRight: '12px', whiteSpace: 'nowrap' }}>
                Rp {formatPrintNum(totals.sumBelumTerbayar)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* TANDA TANGAN 2 PIHAK (BENDAHARA BOSNAS & KEPALA SEKOLAH) */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginTop: '45px',
          fontSize: '11px',
          pageBreakInside: 'avoid'
        }}>
          {/* Sisi Kiri: Bendahara BOSNAS */}
          <div style={{ textAlign: 'center', width: '260px' }}>
            <div style={{ fontWeight: 'bold' }}>{signerBendaharaTitle}</div>
            <div style={{ height: '70px' }} />
            <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
              {signerBendaharaName}
            </div>
            <div>NIP. {signerBendaharaNip}</div>
          </div>

          {/* Sisi Kanan: Mengetahui Kepala Sekolah */}
          <div style={{ textAlign: 'center', width: '260px' }}>
            <div>Mengetahui</div>
            <div style={{ fontWeight: 'bold' }}>{signerKepsekTitle}</div>
            <div style={{ height: '70px' }} />
            <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
              {signerKepsekName}
            </div>
            <div>NIP. {signerKepsekNip}</div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

const thStyle = {
  border: '1px solid #000000',
  padding: '6px 5px',
  fontWeight: 'bold',
  color: '#000000',
  verticalAlign: 'middle',
  fontSize: '11px'
};

const tdStyle = {
  border: '1px solid #000000',
  padding: '5px 6px',
  color: '#000000',
  verticalAlign: 'top',
  fontSize: '10.5px'
};

const controlInputStyle = {
  width: '100%',
  padding: '5px 8px',
  borderRadius: '4px',
  background: '#0f172a',
  border: '1px solid #475569',
  color: '#f8fafc',
  fontSize: '11.5px',
  outline: 'none'
};

function formatPrintNum(val) {
  const n = Number(val) || 0;
  if (n === 0) return '0';
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
