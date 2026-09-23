import React from 'react';
import { RefreshCw, Printer, Sun, Moon, Landmark } from 'lucide-react';

export default function Navbar({ isOnline, onRefresh, theme, toggleTheme }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="no-print" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(10, 13, 20, 0.82)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '14px 0'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)'
          }}>
            <Landmark size={22} />
          </div>
          <div>
            <div style={{
              fontSize: '19px',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              background: 'linear-gradient(to right, #ffffff, #cbd5e1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              BENDAHARA AI
            </div>
            <div style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase'
            }}>
              Sistem Kas & BKU Digital
            </div>
          </div>
        </div>

        {/* Server & Bot Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            fontSize: '12px',
            fontWeight: 500,
            color: 'var(--text-secondary)'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isOnline ? 'var(--income)' : '#f59e0b',
              display: 'inline-block',
              boxShadow: isOnline ? '0 0 10px var(--income)' : 'none'
            }} />
            <span>{isOnline ? 'Terhubung ke Backend & SQLite' : 'Mode Offline (Data Lokal)'}</span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={onRefresh} className="btn btn-secondary" title="Muat ulang data terbaru">
            <RefreshCw size={15} />
            <span>Muat Ulang</span>
          </button>
          <button onClick={handlePrint} className="btn btn-secondary" title="Cetak atau simpan ke PDF">
            <Printer size={15} />
            <span>Cetak BKU</span>
          </button>
          <button onClick={toggleTheme} className="btn-icon" title="Ganti Mode Gelap/Terang">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
