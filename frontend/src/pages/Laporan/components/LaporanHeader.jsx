import React from 'react';
import { FileSpreadsheet, BookOpen, RefreshCw } from 'lucide-react';

/**
 * Header Bagian Atas Halaman Laporan
 */
export default function LaporanHeader({
  referensiCount = 0,
  onOpenRefModal,
  onRefreshData
}) {
  return (
    <div className="no-print" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '16px',
      marginBottom: '20px'
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{
            background: 'rgba(99, 102, 241, 0.12)',
            color: '#818cf8',
            padding: '3px 10px',
            borderRadius: '9999px',
            fontSize: '11.5px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <FileSpreadsheet size={13} /> Laporan Keuangan BKU Berdasarkan Blok Belanja
          </span>
        </div>
        <h1 style={{ fontSize: '23px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          Laporan Realisasi Kas &amp; Belanja
        </h1>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* TOMBOL POP-UP KODE REFERENSI (Disembunyikan, diklik baru muncul pop-up untuk memastikan) */}
        <button
          onClick={onOpenRefModal}
          className="btn btn-secondary"
          title="Buka pop-up tabel kode referensi untuk memastikan & cross-check aturan pajak"
          style={{
            background: 'rgba(99, 102, 241, 0.1)',
            borderColor: 'rgba(99, 102, 241, 0.3)',
            color: '#a5b4fc',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '8px 14px'
          }}
        >
          <BookOpen size={15} />
          <span>Master Kode Referensi</span>
          <span style={{
            background: 'rgba(99, 102, 241, 0.25)',
            padding: '1px 6px',
            borderRadius: '9999px',
            fontSize: '11px',
            fontWeight: 800,
            color: '#c7d2fe'
          }}>
            {referensiCount}
          </span>
        </button>

        <button
          onClick={onRefreshData}
          className="btn btn-secondary"
          title="Sinkronkan data terbaru"
          style={{ padding: '8px 12px' }}
        >
          <RefreshCw size={15} />
        </button>
      </div>
    </div>
  );
}
