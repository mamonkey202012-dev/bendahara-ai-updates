import React from 'react';
import { Search, X, SlidersHorizontal, Calendar } from 'lucide-react';

export default function FilterToolbar({
  searchTerm,
  setSearchTerm,
  sortOption,
  setSortOption,
  selectedTahun = 'all',
  setSelectedTahun = () => {},
  availableYears = [],
  totalShown,
  totalAll
}) {
  return (
    <div className="glass-card no-print" style={{
      padding: '16px 20px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '14px',
      flexWrap: 'wrap'
    }}>
      {/* Search Input */}
      <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
        <Search size={16} style={{
          position: 'absolute',
          left: '14px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-muted)'
        }} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari tanggal, no. bukti, rekening, atau uraian belanja..."
          style={{
            width: '100%',
            padding: '10px 36px 10px 40px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            fontSize: '13.5px',
            fontFamily: 'inherit',
            outline: 'none',
            transition: 'var(--transition)'
          }}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Filter Options: Tahun Anggaran & Sort */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        {/* Tahun Anggaran Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '13px' }}>
          <Calendar size={15} style={{ color: selectedTahun && selectedTahun !== 'all' ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
          <span>Tahun:</span>
          <select
            value={selectedTahun || 'all'}
            onChange={(e) => setSelectedTahun(e.target.value)}
            style={{
              padding: '9px 12px',
              backgroundColor: 'var(--bg-secondary)',
              border: selectedTahun && selectedTahun !== 'all' ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: selectedTahun && selectedTahun !== 'all' ? 'var(--accent-primary)' : 'var(--text-primary)',
              fontSize: '13px',
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: 'pointer',
              outline: 'none',
              transition: 'var(--transition)'
            }}
          >
            <option value="all">Semua Tahun</option>
            {availableYears.map(yr => (
              <option key={yr} value={yr}>Tahun {yr}</option>
            ))}
          </select>
        </div>

        {/* Sort Options */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '13px' }}>
          <SlidersHorizontal size={15} />
          <span>Urutkan:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            style={{
              padding: '9px 12px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontFamily: 'inherit',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="id:asc">Urutan Dokumen</option>
            <option value="tanggal:asc">Tanggal (Terlama)</option>
            <option value="tanggal:desc">Tanggal (Terbaru)</option>
            <option value="pengeluaran:desc">Pengeluaran Terbesar</option>
            <option value="pengeluaran:asc">Pengeluaran Terkecil</option>
          </select>
        </div>

        <span style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          fontWeight: 500,
          marginLeft: '2px',
          whiteSpace: 'nowrap'
        }}>
          <b>{totalShown}</b> dari {totalAll} baris
        </span>
      </div>
    </div>
  );
}
