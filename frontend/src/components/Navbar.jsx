import React, { useState, useEffect } from 'react';
import { RefreshCw, Printer, Sun, Moon, Landmark, UploadCloud, BookOpen, Percent, FileCheck, Sparkles, CheckCircle, ArrowUpCircle, X, Terminal, Key, Send, Package, ClipboardList } from 'lucide-react';
import { printElementById } from '../utils/printDocument';

export default function Navbar({ isOnline, onRefresh, theme, toggleTheme, activePage, onNavigate, onOpenLicense, isDev, onOpenTelegram, telegramStatus }) {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [versionInfo, setVersionInfo] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchVersion = async () => {
    setIsChecking(true);
    try {
      const res = await fetch('/api/version');
      if (res.ok) {
        const data = await res.json();
        setVersionInfo(data);
      }
    } catch (err) {
      console.warn('Gagal memuat status versi:', err);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    fetchVersion();
  }, []);

  const handlePrint = () => {
    if (document.getElementById('printable-bku-report')) {
      printElementById('printable-bku-report', {
        title: 'Rincian Belanja & Pengeluaran Kas (BKU)',
        orientation: 'landscape'
      });
    } else {
      window.print();
    }
  };

  const copyCommand = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <header className="no-print" style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--erp-topbar-bg)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: '1px solid var(--erp-border)',
        padding: '7px 0',
        transition: 'all 0.2s ease'
      }}>
        <div className="erp-navbar-inner">
          {/* Brand Logo & Title */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer', userSelect: 'none', flexShrink: 0 }}
            onClick={() => onNavigate && onNavigate('upload')}
            title="Kembali ke Beranda BKU"
          >
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: '7px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 2px 10px rgba(79, 70, 229, 0.35)',
              border: '1px solid rgba(255, 255, 255, 0.16)'
            }}>
              <Landmark size={16} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', lineHeight: 1.1 }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)'
                }}>
                  BENDAHARA AI
                </span>
                <span style={{
                  background: 'var(--erp-accent-soft)',
                  color: 'var(--erp-accent-text)',
                  fontSize: '9px',
                  fontWeight: 800,
                  padding: '1px 5px',
                  borderRadius: '4px',
                  border: '1px solid var(--erp-accent-border)',
                  letterSpacing: '0.04em'
                }}>
                  PRO
                </span>
              </div>
              <div style={{
                fontSize: '9.5px',
                color: 'var(--text-muted)',
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginTop: '1px',
                lineHeight: 1.1
              }}>
                ERP Kas &amp; BKU Digital
              </div>
            </div>
          </div>

          {/* Navigation Tabs (Compact ERP Module Switcher) */}
          <nav className="erp-nav-pills">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('upload')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'upload' ? 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)' : 'transparent',
                color: activePage === 'upload' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'upload' ? '0 1px 8px rgba(79, 70, 229, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <UploadCloud size={13} />
              <span>Kas &amp; Upload</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('laporan')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'laporan' ? 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)' : 'transparent',
                color: activePage === 'laporan' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'laporan' ? '0 1px 8px rgba(79, 70, 229, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <BookOpen size={13} />
              <span>Laporan &amp; SPJ</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('kib')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'kib' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'transparent',
                color: activePage === 'kib' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'kib' ? '0 1px 8px rgba(245, 158, 11, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <Package size={13} />
              <span>Aset / KIB</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('persediaan')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'persediaan' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'transparent',
                color: activePage === 'persediaan' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'persediaan' ? '0 1px 8px rgba(16, 185, 129, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <ClipboardList size={13} />
              <span>Persediaan</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('pajak')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'pajak' ? 'linear-gradient(135deg, #059669 0%, #0d9488 100%)' : 'transparent',
                color: activePage === 'pajak' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'pajak' ? '0 1px 8px rgba(5, 150, 105, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <Percent size={13} />
              <span>Pajak</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('penutupan-kas')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'penutupan-kas' ? 'linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)' : 'transparent',
                color: activePage === 'penutupan-kas' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'penutupan-kas' ? '0 1px 8px rgba(37, 99, 235, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <FileCheck size={13} />
              <span>Penutupan</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('update')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '5px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                whiteSpace: 'nowrap',
                background: activePage === 'update' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'transparent',
                color: activePage === 'update' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: activePage === 'update' ? '0 1px 8px rgba(245, 158, 11, 0.35)' : 'none',
                transition: 'all 0.16s ease'
              }}
            >
              <ArrowUpCircle size={13} />
              <span>Update</span>
            </button>
          </nav>

          {/* Server Status & Quick Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
            {/* Version & Update Button */}
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('update')}
              className="erp-btn-xs"
              title="Buka Halaman Update & Cek Versi Aplikasi"
              style={{
                padding: '0 8px',
                fontSize: '10.5px',
                height: '28px',
                background: 'var(--erp-accent-soft)',
                color: 'var(--erp-accent-text)',
                borderColor: 'var(--erp-accent-border)',
                fontWeight: 700
              }}
            >
              <Sparkles size={11} />
              <span>v{versionInfo?.current_version || '2.3.1'}</span>
            </button>

            {/* Status Indicator Pill */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              background: isOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              border: isOnline ? '1px solid rgba(16, 185, 129, 0.28)' : '1px solid rgba(245, 158, 11, 0.28)',
              padding: '0 8px',
              height: '28px',
              borderRadius: '6px',
              fontSize: '10.5px',
              fontWeight: 700,
              color: isOnline ? '#10b981' : '#f59e0b',
              whiteSpace: 'nowrap'
            }}
            title={isOnline ? 'Backend API terhubung' : 'Mode offline'}
            >
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: isOnline ? '#10b981' : '#f59e0b',
                display: 'inline-block',
                boxShadow: isOnline ? '0 0 6px #10b981' : 'none'
              }} />
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>

            {/* Sync Button */}
            <button
              type="button"
              onClick={onRefresh}
              className="erp-btn-xs"
              title="Muat ulang & sinkronkan data terbaru"
              style={{ height: '28px', width: '28px', padding: 0, justifyContent: 'center' }}
            >
              <RefreshCw size={12.5} />
            </button>

            {/* Lisensi / Client Manager Button */}
            <button
              type="button"
              onClick={onOpenLicense}
              className="erp-btn-xs"
              title={isDev ? "Panel Pemilik: Pembuat Kunci Klien & Unduh Paket" : "Status Lisensi Perangkat"}
              style={{
                height: '28px',
                padding: '0 9px',
                fontSize: '11px',
                background: 'var(--erp-accent-soft)',
                color: 'var(--erp-accent-text)',
                borderColor: 'var(--erp-accent-border)',
                fontWeight: 700
              }}
            >
              {isDev ? <Sparkles size={11.5} /> : <Key size={11.5} />}
              <span>{isDev ? 'Pemilik' : 'Lisensi'}</span>
            </button>

            {/* Bot Telegram & Token Manager Button */}
            <button
              type="button"
              onClick={onOpenTelegram}
              className="erp-btn-xs"
              title="Pengaturan Bot Telegram, Ganti Token API & Status"
              style={{
                height: '28px',
                padding: '0 9px',
                fontSize: '11px',
                background: telegramStatus?.has_token ? 'rgba(42, 171, 238, 0.12)' : undefined,
                color: telegramStatus?.has_token ? '#0ea5e9' : undefined,
                borderColor: telegramStatus?.has_token ? 'rgba(42, 171, 238, 0.35)' : undefined
              }}
            >
              <Send size={11.5} />
              <span>Telegram</span>
              {telegramStatus?.has_token && (
                <span
                  style={{
                    width: '5.5px',
                    height: '5.5px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    boxShadow: '0 0 5px #10b981'
                  }}
                  title="Bot Terhubung"
                />
              )}
            </button>

            {/* Cetak Button */}
            {activePage === 'upload' && (
              <button
                type="button"
                onClick={handlePrint}
                className="erp-btn-xs"
                title="Cetak atau simpan ke PDF"
                style={{ height: '28px', width: '28px', padding: 0, justifyContent: 'center' }}
              >
                <Printer size={12.5} />
              </button>
            )}

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="erp-btn-xs"
              title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              style={{ height: '28px', width: '28px', padding: 0, justifyContent: 'center' }}
            >
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
          </div>
        </div>
      </header>

      {/* Update & Version Modal */}
      {showUpdateModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--bg-card, #111827)',
            border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
            borderRadius: '16px',
            maxWidth: '540px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowUpdateModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted, #94a3b8)',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff'
              }}>
                <ArrowUpCircle size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>
                  Pusat Pembaruan & Versi
                </h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>
                  Bendahara AI Enterprise Release
                </p>
              </div>
            </div>

            <div style={{
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: '10px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px'
            }}>
              <CheckCircle size={18} color="#10b981" />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#10b981' }}>
                  Aplikasi Berjalan pada Versi Terbaru (v{versionInfo?.current_version || '2.1.0'})
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                  Kompilasi stabil & siap digunakan di berbagai sistem operasi server.
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                Fitur Unggulan v{versionInfo?.current_version || '2.1.0'}:
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#94a3b8', lineHeight: '1.6' }}>
                {(versionInfo?.features || [
                  'Sinkronisasi otomatis Belanja Modal (BHM) ke Form Usul KIB',
                  'Ekspor Laporan BKU, SPJ Kontrol, Pajak, dan KIB ke Excel & PDF',
                  'Dukungan Server Lintas OS (Windows, Linux, Docker)',
                  'Pemeriksaan Update Otomatis Terpadu'
                ]).map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Terminal size={14} color="#818cf8" />
                <span>Perintah Update Cepat di Server:</span>
              </div>
              <div style={{
                background: '#090d16',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                padding: '10px 12px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#38bdf8',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                overflowX: 'auto'
              }}>
                <code>git pull && npm --prefix frontend run build</code>
                <button
                  onClick={() => copyCommand('git pull && pip install -r backend/requirements.txt && cd frontend && npm install && npm run build')}
                  style={{
                    background: copied ? '#10b981' : 'rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '10px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {copied ? 'Tersalin!' : 'Salin Perintah'}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={fetchVersion}
                disabled={isChecking}
                className="btn btn-secondary"
                style={{ fontSize: '12px', padding: '6px 14px' }}
              >
                {isChecking ? 'Memeriksa...' : 'Cek Ulang Server'}
              </button>
              <button
                onClick={() => setShowUpdateModal(false)}
                className="btn btn-primary"
                style={{ fontSize: '12px', padding: '6px 16px' }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
