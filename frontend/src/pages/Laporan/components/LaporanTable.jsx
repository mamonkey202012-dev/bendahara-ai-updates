import React from 'react';
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, CheckCircle,
  Check, Clock, AlertTriangle, Printer
} from 'lucide-react';
import { formatRupiah } from '../../../services/api';

/**
 * LaporanTable Component
 * Displays the responsive expense transactions table with 4-way navigation controls,
 * sticky headers/footers, completeness badges, and document action triggers.
 */
export default function LaporanTable({
  tableScrollRef,
  filteredReportItems = [],
  loading = false,
  scrollLeft,
  scrollRight,
  scrollToTop,
  scrollToBottom,
  currentViewStats = { totalPengeluaran: 0, siapCetak: 0, perluVendor: 0 },
  handleOpenAddWithCode,
  handleOpenSPJKontrol
}) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-md)',
      position: 'relative'
    }}>
      {/* Table Navigation Toolbar: 4-Way Rolling & Scroll Controls */}
      <div className="no-print" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        background: 'rgba(255, 255, 255, 0.02)',
        borderBottom: '1px solid var(--border-subtle)',
        fontSize: '12px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Tabel Rincian Belanja:</span>
          <span style={{
            background: 'rgba(99, 102, 241, 0.12)',
            color: '#818cf8',
            padding: '2px 8px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '11px'
          }}>
            {filteredReportItems.length} Transaksi
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
            (Tampilan dipaskan di layar laptop & dilengkapi navigasi 4 arah)
          </span>
        </div>

        {/* 4-Way Scroll Buttons: Horizontal (Kiri/Kanan) & Vertical (Atas/Bawah) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {/* Horizontal Scroll Controls */}
          <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '6px', padding: '2px' }}>
            <button
              type="button"
              onClick={scrollLeft}
              className="btn-icon"
              title="Gulir tabel ke arah kiri"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                padding: '4px 8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                borderRadius: '4px'
              }}
            >
              <ArrowLeft size={13} />
              <span>Kiri</span>
            </button>
            <button
              type="button"
              onClick={scrollRight}
              className="btn-icon"
              title="Gulir tabel ke arah kanan (kolom aksi/status)"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                padding: '4px 8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                borderRadius: '4px'
              }}
            >
              <span>Kanan</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Vertical Scroll Controls */}
          <button
            type="button"
            onClick={scrollToTop}
            className="btn btn-secondary"
            title="Gulir tabel kembali ke baris teratas"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            <ArrowUp size={12} />
            <span>Ke Atas</span>
          </button>
          <button
            type="button"
            onClick={scrollToBottom}
            className="btn btn-secondary"
            title="Gulir tabel langsung ke baris paling bawah / total ringkasan belanja"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 11px',
              fontSize: '11px',
              fontWeight: 700,
              borderRadius: '6px',
              background: 'rgba(99, 102, 241, 0.14)',
              borderColor: 'rgba(99, 102, 241, 0.35)',
              color: '#a5b4fc',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
          >
            <ArrowDown size={13} />
            <span>⬇️ Gulir Bawah</span>
          </button>
        </div>
      </div>

      {/* Vertically and Horizontally Scrollable Table Viewport with Visible Scrollbars */}
      <div
        ref={tableScrollRef}
        style={{
          maxHeight: '560px',
          overflowY: 'auto',
          overflowX: 'auto',
          scrollBehavior: 'smooth',
          position: 'relative',
          scrollbarWidth: 'thin',
          scrollbarColor: '#4f46e5 #111726'
        }}
      >
        <table style={{
          width: '100%',
          minWidth: '920px',
          borderCollapse: 'collapse',
          textAlign: 'left',
          fontSize: '12.5px'
        }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
            <tr style={{
              background: '#111726',
              borderBottom: '2px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              fontWeight: 700,
              textTransform: 'uppercase',
              fontSize: '10.5px',
              letterSpacing: '0.04em'
            }}>
              <th style={{ padding: '10px 6px', width: '34px', textAlign: 'center', background: '#111726' }}>No</th>
              <th style={{ padding: '10px 8px', width: '82px', background: '#111726', whiteSpace: 'nowrap' }}>Tanggal</th>
              <th style={{ padding: '10px 8px', width: '86px', background: '#111726', whiteSpace: 'nowrap' }}>No Bukti</th>
              <th style={{ padding: '10px 8px', width: '135px', background: '#111726' }}>KODE REKENING</th>
              <th style={{ padding: '10px 8px', background: '#111726', minWidth: '180px' }}>URAIAN & OBJEK BELANJA</th>
              <th style={{ padding: '10px 4px', textAlign: 'center', width: '64px', background: '#111726' }}>Pajak</th>
              <th style={{ padding: '10px 8px', textAlign: 'right', width: '110px', background: '#111726', whiteSpace: 'nowrap' }}>Total Belanja</th>
              <th style={{ padding: '10px 6px', textAlign: 'center', width: '128px', background: '#111726' }}>STATUS KELENGKAPAN</th>
              <th style={{ padding: '10px 6px', textAlign: 'center', width: '104px', background: '#111726' }}>AKSI DOKUMEN</th>
            </tr>
          </thead>
          <tbody>
            {filteredReportItems.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  {loading ? 'Memuat laporan...' : 'Tidak ada transaksi belanja yang sesuai kriteria.'}
                </td>
              </tr>
            ) : (
              filteredReportItems.map((item, idx) => (
                <tr
                  key={item.voucher_key || `${item.tahun}::${item.no_bukti}` || item.id}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td style={{ padding: '9px 6px', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {idx + 1}
                  </td>
                  <td style={{ padding: '9px 8px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: '11.5px' }}>
                    {item.tanggal}
                  </td>
                  <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>
                    <span style={{ fontWeight: 800, color: 'var(--accent-primary)', fontSize: '12.5px' }}>
                      {item.no_bukti}
                    </span>
                    {item.tahun && (
                      <span style={{
                        marginLeft: '6px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: 'var(--text-secondary)',
                        fontSize: '10px',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        fontWeight: 700,
                        border: '1px solid var(--border-subtle)'
                      }}>
                        {item.tahun}
                      </span>
                    )}
                    {item.item_count > 1 && (
                      <span style={{
                        marginLeft: '4px',
                        background: 'rgba(99, 102, 241, 0.15)',
                        color: '#818cf8',
                        fontSize: '10px',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        fontWeight: 700
                      }}>
                        {item.item_count} item
                      </span>
                    )}
                  </td>

                  {/* Kolom 4: KODE REKENING (Rapi & Khusus Kode) */}
                  <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>
                    <span style={{
                      fontFamily: 'monospace',
                      color: '#818cf8',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: 'rgba(99, 102, 241, 0.08)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid rgba(99, 102, 241, 0.2)',
                      display: 'inline-block'
                    }}>
                      {item.kode_rekening}
                    </span>
                  </td>

                  {/* Kolom 5: URAIAN & OBJEK BELANJA */}
                  <td style={{ padding: '9px 8px', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '5px',
                      lineHeight: '1.3'
                    }}>
                      <span>{item.has_referensi ? item.referensi_objek : item.uraian}</span>
                      {item.item_count > 1 && (
                        <span style={{
                          fontSize: '10px',
                          color: '#818cf8',
                          background: 'rgba(99, 102, 241, 0.12)',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          fontWeight: 600
                        }}>
                          +{item.item_count - 1} rincian
                        </span>
                      )}
                      {!item.has_referensi && (
                        <span style={{
                          fontSize: '10px',
                          color: '#f87171',
                          background: 'rgba(239, 68, 68, 0.1)',
                          padding: '1px 4px',
                          borderRadius: '4px',
                          fontWeight: 600
                        }}>
                          Referensi baru
                        </span>
                      )}
                    </div>

                    {/* Uraian Transaksi Kegiatan BKU */}
                    {item.has_referensi && item.uraian && item.uraian !== item.referensi_objek && (
                      <div style={{
                        fontSize: '11.5px',
                        color: 'var(--text-secondary)',
                        marginTop: '2px',
                        lineHeight: '1.35',
                        wordBreak: 'break-word',
                        overflowWrap: 'anywhere'
                      }}>
                        {item.uraian}
                      </div>
                    )}

                    {/* Rekanan / Penyedia dari Kontrol SPJ */}
                    {item.spj_kontrol?.nama_vendor && (
                      <div style={{
                        fontSize: '11px',
                        color: '#10b981',
                        marginTop: '3px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <CheckCircle size={11} /> Rekanan: <strong>{item.spj_kontrol.nama_vendor}</strong>
                      </div>
                    )}
                  </td>

                  {/* Aturan Pajak */}
                  <td style={{ padding: '9px 4px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', gap: '3px', flexWrap: 'wrap', justifyContent: 'center' }}>
                      {item.ppn && (
                        <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '2px 4px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 800 }}>
                          PPN
                        </span>
                      )}
                      {item.pph21 && (
                        <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '2px 4px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 800 }}>
                          PPh21
                        </span>
                      )}
                      {item.pph22 && (
                        <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '2px 4px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 800 }}>
                          PPh22
                        </span>
                      )}
                      {item.pph23 && (
                        <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '2px 4px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 800 }}>
                          PPh23
                        </span>
                      )}
                      {item.pph4 && (
                        <span style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', padding: '2px 4px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 800 }}>
                          PPh4
                        </span>
                      )}
                      {item.pb1 && (
                        <span style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#eab308', padding: '2px 4px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 800 }}>
                          PB1
                        </span>
                      )}
                      {!item.ppn && !item.pph21 && !item.pph22 && !item.pph23 && !item.pph4 && !item.pb1 && (
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>-</span>
                      )}
                    </div>
                    {/* Badge Pemotongan Pajak Realisasi */}
                    {item.spj_kontrol?.pajak_status === 'dipungut' && Number(item.spj_kontrol?.pajak_nominal) > 0 && (
                      <div style={{
                        marginTop: '3px',
                        fontSize: '9.5px',
                        color: '#10b981',
                        background: 'rgba(16, 185, 129, 0.12)',
                        padding: '1px 5px',
                        borderRadius: '3px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap'
                      }} title={item.spj_kontrol?.pajak_ntpn ? `Dipungut Pajak (NTPN: ${item.spj_kontrol.pajak_ntpn})` : 'Pajak telah dipungut'}>
                        Pot. {formatRupiah(item.spj_kontrol.pajak_nominal)}
                      </div>
                    )}
                  </td>

                  {/* Total Belanja (Bruto & Netto) */}
                  <td style={{ padding: '9px 8px', textAlign: 'right', whiteSpace: 'nowrap', fontSize: '12px' }}>
                    <div style={{ fontWeight: 800, color: 'var(--expense)' }}>
                      {formatRupiah(item.total_pengeluaran || item.pengeluaran)}
                    </div>
                    {item.spj_kontrol?.pajak_status === 'dipungut' && Number(item.spj_kontrol?.pajak_nominal) > 0 && (
                      <div style={{ fontSize: '10px', color: '#10b981', fontWeight: 700, marginTop: '1px' }} title="Nilai Bersih Diterima (Netto)">
                        Netto: {formatRupiah(item.spj_kontrol.pajak_netto || ((item.total_pengeluaran || item.pengeluaran) - item.spj_kontrol.pajak_nominal))}
                      </div>
                    )}
                  </td>

                  {/* STATUS KELENGKAPAN */}
                  <td style={{ padding: '9px 6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    {item.status_kelengkapan === 'siap_cetak' && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        backgroundColor: '#dcfce7',
                        color: '#15803d',
                        fontWeight: 700,
                        fontSize: '11px',
                        border: '1px solid #bbf7d0',
                        whiteSpace: 'nowrap'
                      }}>
                        <Check size={12} strokeWidth={2.5} /> Siap Cetak
                      </span>
                    )}

                    {item.status_kelengkapan === 'perlu_vendor' && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        backgroundColor: '#fef3c7',
                        color: '#b45309',
                        fontWeight: 700,
                        fontSize: '11px',
                        border: '1px solid #fde68a',
                        whiteSpace: 'nowrap'
                      }}>
                        <Clock size={12} strokeWidth={2.5} /> Perlu Vendor
                      </span>
                    )}

                    {item.status_kelengkapan === 'belum_ada_referensi' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAddWithCode(item.missing_kodes?.[0] || item.kode_rekening);
                        }}
                        title="Kode rekening belum ada di master referensi! Klik untuk langsung membuat kode referensi baru."
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 9px',
                          borderRadius: '9999px',
                          backgroundColor: '#fee2e2',
                          color: '#b91c1c',
                          fontWeight: 700,
                          fontSize: '11px',
                          border: '1px solid #fecaca',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <AlertTriangle size={12} strokeWidth={2.5} /> Belum Ada Ref
                      </button>
                    )}
                  </td>

                  {/* AKSI DOKUMEN */}
                  <td style={{ padding: '9px 6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={() => handleOpenSPJKontrol(item)}
                      title="Buka halaman input kontrol SPJ & cetak dokumen"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '7px',
                        padding: '5px 10px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(37, 99, 235, 0.3)',
                        transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                    >
                      <Printer size={13} /> Cetak SPJ
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {/* Subtotal Sticky Footer */}
          {filteredReportItems.length > 0 && (
            <tfoot style={{ position: 'sticky', bottom: 0, zIndex: 10 }}>
              <tr style={{
                background: '#111726',
                borderTop: '2px solid var(--border-subtle)',
                fontWeight: 800,
                fontSize: '12px',
                boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.35)'
              }}>
                <td colSpan="6" style={{ padding: '12px 10px', textAlign: 'right', color: 'var(--text-primary)', background: '#111726' }}>
                  TOTAL PENGELUARAN SUB-BLOK:
                </td>
                <td style={{ padding: '12px 10px', textAlign: 'right', color: 'var(--expense)', background: '#111726', whiteSpace: 'nowrap', fontSize: '13px' }}>
                  {formatRupiah(currentViewStats.totalPengeluaran)}
                </td>
                <td colSpan="2" style={{ padding: '12px 6px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px', background: '#111726', whiteSpace: 'nowrap' }}>
                  {currentViewStats.siapCetak} Siap Cetak &bull; {currentViewStats.perluVendor} Perlu Vendor
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
