import React from 'react';
import { Search, X, Calendar, Check, Clock, AlertTriangle, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { BULAN_OPTIONS } from '../../RekapPajak/rekapPajakUtils';

/**
 * Toolbar Pencarian & Filter Status Kelengkapan, Tahun Anggaran, dan Periode Bulan
 */
export default function LaporanFilterToolbar({
  reportSearch,
  setReportSearch,
  selectedTahun,
  setSelectedTahun,
  availableYears = [],
  selectedMonth = 'all',
  startMonth = 1,
  endMonth = 12,
  onMonthChange,
  monthCounts = {},
  totalFiltered = 0,
  statusFilter,
  setStatusFilter,
  statusCounts = {},
  totalAll = 0
}) {
  const isMonthActive = selectedMonth !== 'all';

  const getPillStyle = (isActive, activeBg = '#6366f1', activeColor = '#ffffff') => ({
    padding: '4px 11px',
    borderRadius: '9999px',
    fontSize: '11.5px',
    fontWeight: 700,
    border: isActive ? `1px solid ${activeBg}` : '1px solid transparent',
    background: isActive ? activeBg : 'rgba(255, 255, 255, 0.05)',
    color: isActive ? activeColor : 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px'
  });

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
      {/* BARIS 1: PENCARIAN + FILTER TAHUN + FILTER BULAN + COUNTER */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        {/* Search Input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: '6px 12px',
          flex: '1 1 260px'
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

        {/* Filter Dropdowns (Tahun & Bulan) & Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Dropdown Tahun Anggaran */}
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

          {/* Dropdown Filter Bulan (Bulan Tunggal, Triwulan, Semester, Kustom) */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--bg-primary)',
            border: isMonthActive ? '1px solid #10b981' : '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 12px',
            fontSize: '12.5px',
            color: isMonthActive ? '#10b981' : 'var(--text-secondary)'
          }}>
            <Calendar size={14} style={{ color: isMonthActive ? '#10b981' : 'var(--text-muted)' }} />
            <span style={{ fontWeight: 600 }}>Bulan:</span>
            <select
              value={selectedMonth}
              onChange={(e) => onMonthChange && onMonthChange(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: isMonthActive ? '#10b981' : 'var(--text-primary)',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                fontFamily: 'inherit'
              }}
            >
              <option value="all" style={{ background: '#1e293b', color: '#fff' }}>Semua Bulan (Jan - Des)</option>
              <optgroup label="Pilihan Bulan Tunggal" style={{ background: '#1e293b', color: '#94a3b8' }}>
                {BULAN_OPTIONS.map(b => (
                  <option key={b.value} value={String(b.value)} style={{ background: '#1e293b', color: '#fff' }}>
                    Bulan {b.value} - {b.label} {monthCounts[b.value] ? `(${monthCounts[b.value]})` : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Periode Triwulan" style={{ background: '#1e293b', color: '#94a3b8' }}>
                <option value="q1" style={{ background: '#1e293b', color: '#fff' }}>Triwulan I (Jan - Mar) {monthCounts.q1 ? `(${monthCounts.q1})` : ''}</option>
                <option value="q2" style={{ background: '#1e293b', color: '#fff' }}>Triwulan II (Apr - Jun) {monthCounts.q2 ? `(${monthCounts.q2})` : ''}</option>
                <option value="q3" style={{ background: '#1e293b', color: '#fff' }}>Triwulan III (Jul - Sep) {monthCounts.q3 ? `(${monthCounts.q3})` : ''}</option>
                <option value="q4" style={{ background: '#1e293b', color: '#fff' }}>Triwulan IV (Okt - Des) {monthCounts.q4 ? `(${monthCounts.q4})` : ''}</option>
              </optgroup>
              <optgroup label="Periode Semester" style={{ background: '#1e293b', color: '#94a3b8' }}>
                <option value="sem1" style={{ background: '#1e293b', color: '#fff' }}>Semester 1 (Jan - Jun) {monthCounts.sem1 ? `(${monthCounts.sem1})` : ''}</option>
                <option value="sem2" style={{ background: '#1e293b', color: '#fff' }}>Semester 2 (Jul - Des) {monthCounts.sem2 ? `(${monthCounts.sem2})` : ''}</option>
              </optgroup>
              <option value="custom" style={{ background: '#1e293b', color: '#38bdf8', fontWeight: 'bold' }}>
                🗓 Rentang Kustom (Dari s/d)...
              </option>
            </select>
          </div>

          {/* Sub-controls Jika Mode Rentang Bulan Kustom Aktif */}
          {selectedMonth === 'custom' && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: 'var(--radius-sm)',
              padding: '4px 10px',
              fontSize: '12px'
            }}>
              <span style={{ color: '#38bdf8', fontWeight: 600 }}>Dari:</span>
              <select
                value={startMonth}
                onChange={(e) => {
                  const s = parseInt(e.target.value, 10);
                  if (onMonthChange) onMonthChange('custom', s, Math.max(s, endMonth));
                }}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontWeight: 700, outline: 'none', cursor: 'pointer' }}
              >
                {BULAN_OPTIONS.map(b => (
                  <option key={`s-${b.value}`} value={b.value} style={{ background: '#1e293b', color: '#fff' }}>
                    {b.label}
                  </option>
                ))}
              </select>
              <ArrowRight size={12} color="var(--text-muted)" />
              <span style={{ color: '#38bdf8', fontWeight: 600 }}>Sampai:</span>
              <select
                value={endMonth}
                onChange={(e) => {
                  const en = parseInt(e.target.value, 10);
                  if (onMonthChange) onMonthChange('custom', Math.min(startMonth, en), en);
                }}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontWeight: 700, outline: 'none', cursor: 'pointer' }}
              >
                {BULAN_OPTIONS.map(b => (
                  <option key={`e-${b.value}`} value={b.value} style={{ background: '#1e293b', color: '#fff' }}>
                    {b.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onMonthChange && onMonthChange('all')}
                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0, display: 'flex', marginLeft: '4px' }}
                title="Reset kembali ke Semua Bulan"
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* Counter info */}
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            Menampilkan <strong>{totalFiltered}</strong> voucher belanja
          </div>
        </div>
      </div>

      {/* BARIS 2: FILTER PERIODE BULAN QUICK PILLS */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: '10px'
      }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginRight: '2px' }}>
          Filter Bulan:
        </span>

        <button
          type="button"
          onClick={() => onMonthChange && onMonthChange('all')}
          style={getPillStyle(selectedMonth === 'all', '#10b981')}
        >
          Semua Bulan
        </button>

        <button
          type="button"
          onClick={() => onMonthChange && onMonthChange('q1')}
          style={getPillStyle(selectedMonth === 'q1', '#38bdf8')}
        >
          Triwulan I (Jan-Mar){monthCounts.q1 ? ` (${monthCounts.q1})` : ''}
        </button>

        <button
          type="button"
          onClick={() => onMonthChange && onMonthChange('q2')}
          style={getPillStyle(selectedMonth === 'q2', '#38bdf8')}
        >
          Triwulan II (Apr-Jun){monthCounts.q2 ? ` (${monthCounts.q2})` : ''}
        </button>

        <button
          type="button"
          onClick={() => onMonthChange && onMonthChange('q3')}
          style={getPillStyle(selectedMonth === 'q3', '#38bdf8')}
        >
          Triwulan III (Jul-Sep){monthCounts.q3 ? ` (${monthCounts.q3})` : ''}
        </button>

        <button
          type="button"
          onClick={() => onMonthChange && onMonthChange('q4')}
          style={getPillStyle(selectedMonth === 'q4', '#38bdf8')}
        >
          Triwulan IV (Okt-Des){monthCounts.q4 ? ` (${monthCounts.q4})` : ''}
        </button>

        {/* Quick Month Pills untuk bulan yang memiliki transaksi tercatat */}
        {BULAN_OPTIONS.filter(b => (monthCounts[b.value] || 0) > 0).map(b => (
          <button
            key={`pill-${b.value}`}
            type="button"
            onClick={() => onMonthChange && onMonthChange(String(b.value))}
            style={getPillStyle(selectedMonth === String(b.value), '#059669')}
            title={`Filter khusus bulan ${b.label}`}
          >
            {b.label} ({monthCounts[b.value]})
          </button>
        ))}

        <button
          type="button"
          onClick={() => onMonthChange && onMonthChange(selectedMonth === 'custom' ? 'all' : 'custom')}
          style={getPillStyle(selectedMonth === 'custom', '#818cf8')}
          title="Tentukan rentang bulan tertentu (Dari Bulan X s/d Bulan Y)"
        >
          <SlidersHorizontal size={12} />
          <span>{selectedMonth === 'custom' ? `Rentang: Bln ${startMonth} s/d ${endMonth}` : 'Rentang Kustom...'}</span>
        </button>
      </div>

      {/* BARIS 3: FILTER STATUS KELENGKAPAN CHIPS */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap',
        borderTop: '1px solid rgba(255, 255, 255, 0.04)',
        paddingTop: '8px'
      }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Filter Status Kelengkapan:
        </span>

        <button
          type="button"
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
          Semua ({statusCounts?.total ?? totalAll})
        </button>

        <button
          type="button"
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
          type="button"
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
          type="button"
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
