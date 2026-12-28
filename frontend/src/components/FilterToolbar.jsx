import React from 'react';
import { Search, X, Rows3, Rows4, RotateCcw } from 'lucide-react';

const BULAN_LABELS = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
  '05': 'Mei', '06': 'Jun', '07': 'Jul', '08': 'Agu',
  '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Des',
};

export default function FilterToolbar({
  searchTerm,
  setSearchTerm,
  sortOption,
  setSortOption,
  selectedTahun = 'all',
  setSelectedTahun = () => {},
  availableYears = [],
  selectedBulan = 'all',
  setSelectedBulan = () => {},
  availableMonths = [],
  selectedRekening = 'all',
  setSelectedRekening = () => {},
  density = 'compact',
  setDensity = () => {},
  totalShown,
  totalAll,
  onResetFilters,
}) {
  const hasActiveFilter =
    searchTerm.trim() !== '' ||
    selectedTahun !== 'all' ||
    selectedBulan !== 'all' ||
    selectedRekening !== 'all';

  return (
    <div
      className="no-print"
      style={{
        padding: '7px 10px',
        background: 'var(--erp-surface-elevated)',
        borderBottom: '1px solid var(--erp-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        flexWrap: 'wrap',
      }}
    >
      {/* Left: Search + Dropdowns */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '260px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '180px', maxWidth: '380px' }}>
          <Search
            size={13}
            style={{
              position: 'absolute',
              left: '9px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            className="erp-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari uraian, no. bukti, kode rek, tanggal..."
            style={{ width: '100%', padding: '0 26px 0 28px' }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Hapus pencarian"
              style={{
                position: 'absolute',
                right: '6px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                padding: '2px',
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <select
          className="erp-select"
          value={selectedTahun || 'all'}
          onChange={(e) => setSelectedTahun(e.target.value)}
          style={{
            padding: '0 8px',
            borderColor: selectedTahun !== 'all' ? 'var(--accent-primary)' : undefined,
            color: selectedTahun !== 'all' ? 'var(--erp-accent-text)' : undefined,
            fontWeight: 600,
          }}
          title="Filter Tahun Anggaran"
        >
          <option value="all">Semua Tahun</option>
          {availableYears.map((yr) => (
            <option key={yr} value={yr}>TA {yr}</option>
          ))}
        </select>

        {availableMonths.length > 0 && (
          <select
            className="erp-select"
            value={selectedBulan || 'all'}
            onChange={(e) => setSelectedBulan(e.target.value)}
            style={{
              padding: '0 8px',
              borderColor: selectedBulan !== 'all' ? 'var(--accent-primary)' : undefined,
              color: selectedBulan !== 'all' ? 'var(--erp-accent-text)' : undefined,
              fontWeight: 600,
            }}
            title="Filter Bulan"
          >
            <option value="all">Semua Bulan</option>
            {availableMonths.map((mm) => (
              <option key={mm} value={mm}>{BULAN_LABELS[mm] || mm}</option>
            ))}
          </select>
        )}

        <select
          className="erp-select"
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          style={{ padding: '0 8px' }}
          title="Urutkan Baris"
        >
          <option value="id:asc">Urut: Dokumen</option>
          <option value="tanggal:asc">Tgl Terlama</option>
          <option value="tanggal:desc">Tgl Terbaru</option>
          <option value="pengeluaran:desc">Nominal Terbesar</option>
          <option value="pengeluaran:asc">Nominal Terkecil</option>
          <option value="no_bukti:asc">No. Bukti (A-Z)</option>
        </select>

        {selectedRekening !== 'all' && (
          <button
            type="button"
            onClick={() => setSelectedRekening('all')}
            className="erp-btn-xs"
            style={{
              height: '25px',
              fontSize: '10.5px',
              padding: '0 7px',
              background: 'var(--erp-accent-soft)',
              color: 'var(--erp-accent-text)',
              borderColor: 'var(--erp-accent-border)',
            }}
            title="Hapus filter Kode Rekening"
          >
            <span className="erp-mono">{selectedRekening}</span>
            <X size={11} />
          </button>
        )}

        {hasActiveFilter && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="erp-btn-xs"
            style={{ height: '25px', fontSize: '10.5px', padding: '0 7px', color: 'var(--text-secondary)' }}
            title="Reset semua filter"
          >
            <RotateCcw size={11} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Right: Row Counter + Density Switch */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <span
          className="erp-mono"
          style={{
            fontSize: '11px',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            background: 'var(--erp-chip-bg)',
            padding: '3px 8px',
            borderRadius: '5px',
            border: '1px solid var(--erp-border)',
          }}
        >
          {totalShown} / {totalAll} baris
        </span>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--bg-primary)',
            border: '1px solid var(--erp-border-strong)',
            borderRadius: '6px',
            overflow: 'hidden',
          }}
          role="group"
          aria-label="Kepadatan baris tabel"
        >
          <button
            type="button"
            onClick={() => setDensity('compact')}
            title="Tampilan Padat (ERP)"
            style={{
              height: '27px',
              padding: '0 7px',
              border: 'none',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '10.5px',
              fontWeight: 600,
              background: density === 'compact' ? 'var(--erp-accent-soft)' : 'transparent',
              color: density === 'compact' ? 'var(--erp-accent-text)' : 'var(--text-muted)',
            }}
          >
            <Rows4 size={12} />
            <span>Padat</span>
          </button>
          <button
            type="button"
            onClick={() => setDensity('comfortable')}
            title="Tampilan Lega"
            style={{
              height: '27px',
              padding: '0 7px',
              border: 'none',
              borderLeft: '1px solid var(--erp-border)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '10.5px',
              fontWeight: 600,
              background: density === 'comfortable' ? 'var(--erp-accent-soft)' : 'transparent',
              color: density === 'comfortable' ? 'var(--erp-accent-text)' : 'var(--text-muted)',
            }}
          >
            <Rows3 size={12} />
            <span>Normal</span>
          </button>
        </div>
      </div>
    </div>
  );
}
