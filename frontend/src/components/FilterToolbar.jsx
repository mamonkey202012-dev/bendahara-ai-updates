import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

export default function FilterToolbar({
  searchTerm,
  setSearchTerm,
  sortOption,
  setSortOption,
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
      gap: '16px',
      flexWrap: 'wrap'
    }}>
      {/* Search Input */}
      <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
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

      {/* Sort Options */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '13px' }}>
          <SlidersHorizontal size={15} />
          <span>Urutkan:</span>
        </div>
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          style={{
            padding: '9px 14px',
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
          <option value="id:asc">Urutan Asli Dokumen</option>
          <option value="tanggal:asc">Tanggal (Terlama)</option>
          <option value="tanggal:desc">Tanggal (Terbaru)</option>
          <option value="pengeluaran:desc">Pengeluaran Terbesar</option>
          <option value="pengeluaran:asc">Pengeluaran Terkecil</option>
        </select>

        <span style={{
          fontSize: '12.5px',
          color: 'var(--text-secondary)',
          fontWeight: 500,
          marginLeft: '4px'
        }}>
          Menampilkan <b>{totalShown}</b> dari {totalAll} baris belanja
        </span>
      </div>
    </div>
  );
}
