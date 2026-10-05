import React from 'react';
import { Percent, Printer, Download, RefreshCw, Sparkles, Building2 } from 'lucide-react';

export default function RekapPajakHeader({
  schoolName = 'SMP NEGERI 2 LONG IKIS',
  onSchoolNameChange,
  onRefresh,
  onOpenPrint,
  onExportCSV,
  totalFiltered = 0,
  isLoading = false
}) {
  return (
    <div style={{
      background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.45) 0%, rgba(15, 23, 42, 0.6) 100%)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: '22px 26px',
      marginBottom: '20px',
      boxShadow: 'var(--shadow-sm)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '18px'
    }}>
      {/* Title & Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          boxShadow: '0 4px 16px rgba(16, 185, 129, 0.35)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <Percent size={26} strokeWidth={2.5} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{
              fontSize: '24px',
              fontWeight: 900,
              color: 'var(--text-primary)',
              margin: 0,
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              Rekap Pajak
            </h1>
            <span style={{
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#34d399',
              fontSize: '11px',
              fontWeight: 800,
              padding: '3px 9px',
              borderRadius: '9999px',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              letterSpacing: '0.04em'
            }}>
              MODUL PERPAJAKAN SPJ
            </span>
          </div>

          <p style={{
            margin: '4px 0 0 0',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            fontWeight: 500
          }}>
            Laporan monitoring & rekapitulasi potongan PPN, PPh, PB1 Restoran, serta nomor NTPN/ID Billing per periode bulan
          </p>
        </div>
      </div>

      {/* Header Actions (School Name Input, Refresh, Export, Print) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap'
      }}>
        {/* School Name Quick Setting */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(0, 0, 0, 0.25)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          padding: '6px 12px'
        }}>
          <Building2 size={15} color="#94a3b8" />
          <input
            type="text"
            value={schoolName}
            onChange={(e) => onSchoolNameChange && onSchoolNameChange(e.target.value)}
            placeholder="Nama Sekolah / Lembaga"
            title="Ubah nama sekolah untuk kop dokumen cetak rekap pajak"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
              fontWeight: 600,
              width: '180px',
              outline: 'none'
            }}
          />
        </div>

        {/* Refresh Button */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            fontSize: '12.5px',
            fontWeight: 700,
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
          title="Muat ulang seluruh data BKU dan kontrol pajak"
        >
          <RefreshCw size={14} className={isLoading ? 'spin' : ''} />
          <span>Segarkan</span>
        </button>

        {/* Export Excel / CSV */}
        <button
          type="button"
          onClick={onExportCSV}
          className="btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            fontSize: '12.5px',
            fontWeight: 700,
            borderRadius: '8px',
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#10b981',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            cursor: 'pointer'
          }}
          title="Unduh data tabel rekap pajak ke format CSV Microsoft Excel"
        >
          <Download size={14} />
          <span>Ekspor CSV</span>
        </button>

        {/* Print / Cetak Rekap Pajak Resmi */}
        <button
          type="button"
          onClick={onOpenPrint}
          className="btn btn-primary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '8px 16px',
            fontSize: '12.5px',
            fontWeight: 800,
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 3px 12px rgba(5, 150, 105, 0.35)',
            cursor: 'pointer'
          }}
          title="Pratinjau & Cetak Dokumen Rekapitulasi Pajak Belanja dengan Tanda Tangan"
        >
          <Printer size={15} />
          <span>Cetak Rekap Pajak</span>
        </button>
      </div>
    </div>
  );
}
