import React from 'react';
import { RefreshCw, Printer, Sun, Moon, Landmark, UploadCloud, BookOpen } from 'lucide-react';

export default function Navbar({ isOnline, onRefresh, theme, toggleTheme, activePage, onNavigate }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="no-print" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(10, 13, 20, 0.88)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '10px 0',
      transition: 'all 0.2s ease'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '1600px',
        margin: '0 auto',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        {/* Brand Logo & Title */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', userSelect: 'none' }}
          onClick={() => onNavigate && onNavigate('upload')}
          title="Kembali ke Beranda BKU"
        >
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 2px 12px rgba(79, 70, 229, 0.45)',
            border: '1px solid rgba(255, 255, 255, 0.15)'
          }}>
            <Landmark size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                fontSize: '17px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(to right, #ffffff 40%, #cbd5e1 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                BENDAHARA AI
              </span>
              <span style={{
                background: 'rgba(99, 102, 241, 0.18)',
                color: '#a5b4fc',
                fontSize: '10px',
                fontWeight: 800,
                padding: '1px 6px',
                borderRadius: '4px',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                letterSpacing: '0.04em'
              }}>
                PRO
              </span>
            </div>
            <div style={{
              fontSize: '10.5px',
              color: 'var(--text-muted)',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginTop: '1px'
            }}>
              Sistem Kas & BKU Digital
            </div>
          </div>
        </div>

        {/* Navigation Tabs (Professional Executive Pills) */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '9999px',
          padding: '4px',
          boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.2)'
        }}>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('upload')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 16px',
              borderRadius: '9999px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              border: 'none',
              background: activePage === 'upload' ? 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)' : 'transparent',
              color: activePage === 'upload' ? '#ffffff' : 'var(--text-secondary)',
              boxShadow: activePage === 'upload' ? '0 2px 10px rgba(79, 70, 229, 0.4)' : 'none',
              transition: 'all 0.18s ease'
            }}
          >
            <UploadCloud size={14} />
            <span>Kas & Upload</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate('laporan')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 16px',
              borderRadius: '9999px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              border: 'none',
              background: activePage === 'laporan' ? 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)' : 'transparent',
              color: activePage === 'laporan' ? '#ffffff' : 'var(--text-secondary)',
              boxShadow: activePage === 'laporan' ? '0 2px 10px rgba(79, 70, 229, 0.4)' : 'none',
              transition: 'all 0.18s ease'
            }}
          >
            <BookOpen size={14} />
            <span>Laporan Realisasi & SPJ</span>
          </button>
        </nav>

        {/* Server Status & Quick Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Status Indicator Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--border-subtle)',
            padding: '5px 11px',
            borderRadius: '9999px',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            <span style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: isOnline ? '#10b981' : '#f59e0b',
              display: 'inline-block',
              boxShadow: isOnline ? '0 0 8px #10b981' : 'none'
            }} />
            <span>{isOnline ? 'Backend Aktif' : 'Mode Offline'}</span>
          </div>

          {/* Sync Button */}
          <button
            type="button"
            onClick={onRefresh}
            className="btn btn-secondary"
            title="Muat ulang & sinkronkan data terbaru"
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '8px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RefreshCw size={13} />
            <span>Muat Ulang</span>
          </button>

          {/* Cetak Button: Hanya ditampilkan di halaman upload/kas, di halaman laporan disembunyikan sesuai permintaan */}
          {activePage === 'upload' && (
            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-secondary"
              title="Cetak atau simpan ke PDF"
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Printer size={13} />
              <span>Cetak</span>
            </button>
          )}

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-icon"
            title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-subtle)',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>
    </header>
  );
}
