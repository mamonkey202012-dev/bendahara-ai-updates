import React from 'react';
import { Search, X, Calendar, Check, Clock, AlertTriangle } from 'lucide-react';

/**
 * Toolbar Pencarian & Filter Status Kelengkapan dan Tahun Anggaran
 */
export default function LaporanFilterToolbar({
  reportSearch,
  setReportSearch,
  selectedTahun,
  setSelectedTahun,
  availableYears = [],
  totalFiltered = 0,
  statusFilter,
  setStatusFilter,
  statusCounts = {},
  totalAll = 0
}) {
  return (
    <div className="no-print" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: '14px 18px',
      marginBottom: '18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      {/* Top row: search + Tahun Anggaran Filter + counter */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: '6px 12px',
          flex: '1 1 280px'
        }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Cari uraian transaksi, no bukti, kode rekening, atau nama rekanan..."
            value={reportSearch}
            onChange={(e) => setReportSearch(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '13px',
              width: '100%',
              outline: 'none'
            }}
          />
          {reportSearch && (
            <button
              onClick={() => setReportSearch('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filter Tahun Anggaran Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--bg-primary)',
            border: selectedTahun && selectedTahun !== 'all' ? '1px solid #6366f1' : '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 12px',
            fontSize: '12.5px',
            color: selectedTahun && selectedTahun !== 'all' ? '#818cf8' : 'var(--text-secondary)'
          }}>
            <Calendar size={14} style={{ color: selectedTahun && selectedTahun !== 'all' ? '#818cf8' : 'var(--text-muted)' }} />
            <span style={{ fontWeight: 600 }}>Tahun:</span>
            <select
              value={selectedTahun}
              onChange={(e) => setSelectedTahun(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: selectedTahun && selectedTahun !== 'all' ? '#818cf8' : 'var(--text-primary)',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                fontFamily: 'inherit'
              }}
            >
              <option value="all" style={{ background: '#1e293b', color: '#fff' }}>Semua Tahun</option>
              {availableYears.map(yr => (
                <option key={yr} value={yr} style={{ background: '#1e293b', color: '#fff' }}>Tahun {yr}</option>
              ))}
            </select>
          </div>

          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            Menampilkan <strong>{totalFiltered}</strong> voucher belanja
          </div>
        </div>
      </div>

      {/* Bottom row: Filter Status Kelengkapan Chips */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: '10px'
      }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Filter Status Kelengkapan:
        </span>

        <button
          onClick={() => setStatusFilter('all')}
          style={{
            padding: '4px 12px',
            borderRadius: '9999px',
            fontSize: '11.5px',
            fontWeight: 700,
            border: statusFilter === 'all' ? '1px solid #6366f1' : '1px solid transparent',
            background: statusFilter === 'all' ? '#6366f1' : 'rgba(255, 255, 255, 0.05)',
            color: statusFilter === 'all' ? '#ffffff' : 'var(--text-secondary)',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          Semua ({totalAll})
        </button>

        <button
          onClick={() => setStatusFilter('siap_cetak')}
          style={{
            padding: '4px 12px',
            borderRadius: '9999px',
            fontSize: '11.5px',
            fontWeight: 700,
            border: statusFilter === 'siap_cetak' ? '1px solid #10b981' : '1px solid transparent',
            background: statusFilter === 'siap_cetak' ? '#dcfce7' : 'rgba(16, 185, 129, 0.1)',
            color: '#15803d',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.15s ease'
          }}
        >
          <Check size={13} strokeWidth={2.5} /> Siap Cetak ({statusCounts?.siap_cetak || 0})
        </button>

        <button
          onClick={() => setStatusFilter('perlu_vendor')}
          style={{
            padding: '4px 12px',
            borderRadius: '9999px',
            fontSize: '11.5px',
            fontWeight: 700,
            border: statusFilter === 'perlu_vendor' ? '1px solid #f59e0b' : '1px solid transparent',
            background: statusFilter === 'perlu_vendor' ? '#fef3c7' : 'rgba(245, 158, 11, 0.1)',
            color: '#b45309',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.15s ease'
          }}
        >
          <Clock size={13} strokeWidth={2.5} /> Perlu Vendor ({statusCounts?.perlu_vendor || 0})
        </button>

        <button
          onClick={() => setStatusFilter('belum_ada_referensi')}
          style={{
            padding: '4px 12px',
            borderRadius: '9999px',
            fontSize: '11.5px',
            fontWeight: 700,
            border: statusFilter === 'belum_ada_referensi' ? '1px solid #ef4444' : '1px solid transparent',
            background: statusFilter === 'belum_ada_referensi' ? '#fee2e2' : 'rgba(239, 68, 68, 0.1)',
            color: '#b91c1c',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.15s ease'
          }}
        >
          <AlertTriangle size={13} strokeWidth={2.5} /> Belum Ada Referensi ({statusCounts?.belum_ada_referensi || 0})
        </button>
      </div>
    </div>
  );
}
