import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import LicenseModal from './components/LicenseModal';
import TelegramModal from './components/TelegramModal';
import HasilUploadPage from './pages/HasilUpload/HasilUploadPage';
import LaporanPage from './pages/Laporan/LaporanPage';
import RekapPajakPage from './pages/RekapPajak/RekapPajakPage';
import RegisterPenutupanKasPage from './pages/RegisterPenutupanKas/RegisterPenutupanKasPage';
import UpdateHalamanPage from './pages/UpdateHalaman/UpdateHalamanPage';
import SubPageUsulKIB from './pages/Laporan/components/kib/SubPageUsulKIB';
import PersediaanPage from './pages/Persediaan/PersediaanPage';
import { fetchSummary, fetchTransactions, fetchFiles } from './services/api';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('bendahara_theme') || 'dark');
  const [activePage, setActivePage] = useState(() => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.includes('update') || hash.includes('update')) return 'update';
    if (path.includes('persediaan') || hash.includes('persediaan')) return 'persediaan';
    if (path.includes('kib') || path.includes('aset') || hash.includes('kib')) return 'kib';
    if (path.includes('pajak') || hash.includes('pajak')) return 'pajak';
    if (path.includes('penutupan-kas') || hash.includes('penutupan-kas')) return 'penutupan-kas';
    if (path.includes('laporan') || hash.includes('laporan')) return 'laporan';
    return 'upload';
  });

  const [isOnline, setIsOnline] = useState(false);
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [files, setFiles] = useState([]);
  const [toast, setToast] = useState(null);

  // License state
  const [isLicensed, setIsLicensed] = useState(true); // Default true until checked
  const [isDev, setIsDev] = useState(false);
  const [showLicenseModal, setShowLicenseModal] = useState(false);

  // Telegram state
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState(null);

  // Auto-update online banner state (saat klien terhubung internet)
  const [autoUpdateNotice, setAutoUpdateNotice] = useState(null);

  const runSilentAutoUpdate = useCallback(async () => {
    try {
      const res = await fetch('/api/update/auto-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force_apply: false })
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.status === 'updated' && data?.needs_reload) {
        setAutoUpdateNotice({
          type: 'updated',
          version: data.new_version,
          message: `Pembaruan Bendahara AI v${data.new_version} berhasil diunduh otomatis & siap dipakai!`
        });
      } else if (data?.status === 'update_available' && data?.latest_version) {
        setAutoUpdateNotice({
          type: 'available',
          version: data.latest_version,
          message: `Tersedia pembaruan online baru v${data.latest_version}.`
        });
      }
    } catch {
      // Mode offline: abaikan diam-diam
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      runSilentAutoUpdate();
    }, 2200);
    const handleOnline = () => {
      runSilentAutoUpdate();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', handleOnline);
    };
  }, [runSilentAutoUpdate]);

  const fetchTelegramStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/telegram/status');
      if (res.ok) {
        const data = await res.json();
        setTelegramStatus(data);
      }
    } catch (e) {
      console.warn("Gagal memuat status Telegram:", e);
    }
  }, []);

  useEffect(() => {
    fetchTelegramStatus();
  }, [fetchTelegramStatus]);

  // Check license
  const checkLicense = useCallback(async () => {
    try {
      const res = await fetch('/api/license/status');
      if (res.ok) {
        const data = await res.json();
        setIsLicensed(Boolean(data.activated));
        setIsDev(Boolean(data.is_dev));
        if (!data.activated) {
          setShowLicenseModal(true);
        }
      }
    } catch (e) {
      console.warn("Gagal memeriksa status lisensi:", e);
    }
  }, []);

  useEffect(() => {
    checkLicense();
  }, [checkLicense]);


  // Sync HTML data-theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bendahara_theme', theme);
  }, [theme]);

  // Sync browser back/forward buttons with page navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (path.includes('update') || hash.includes('update')) {
        setActivePage('update');
      } else if (path.includes('persediaan') || hash.includes('persediaan')) {
        setActivePage('persediaan');
      } else if (path.includes('kib') || path.includes('aset') || hash.includes('kib')) {
        setActivePage('kib');
      } else if (path.includes('pajak') || hash.includes('pajak')) {
        setActivePage('pajak');
      } else if (path.includes('penutupan-kas') || hash.includes('penutupan-kas')) {
        setActivePage('penutupan-kas');
      } else if (path.includes('laporan') || hash.includes('laporan')) {
        setActivePage('laporan');
      } else {
        setActivePage('upload');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (page) => {
    setActivePage(page);
    const targetUrl =
      page === 'update'
        ? '/update'
        : page === 'persediaan'
          ? '/persediaan'
          : page === 'kib'
            ? '/kib'
            : page === 'pajak'
              ? '/pajak'
              : page === 'penutupan-kas'
                ? '/penutupan-kas'
                : page === 'laporan'
                  ? '/laporan'
                  : '/';
    window.history.pushState(null, '', targetUrl);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  // Load Data from Backend API or local fallback
  const loadData = useCallback(async () => {
    try {
      const healthRes = await fetch('/api/health').catch(() => null);
      const online = healthRes && healthRes.ok;
      setIsOnline(Boolean(online));

      const [sumData, txData, fileList] = await Promise.all([
        fetchSummary(),
        fetchTransactions(),
        fetchFiles()
      ]);

      setSummary(sumData);
      setTransactions(txData);
      setFiles(fileList);
    } catch (err) {
      console.warn("Gagal memuat data dari server:", err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    showToast("Memperbarui data...");
    await Promise.all([loadData(), checkLicense(), fetchTelegramStatus()]);
    showToast("✅ Seluruh data berhasil disinkronkan!");
  };

  const handleActivationSuccess = () => {
    setIsLicensed(true);
    setShowLicenseModal(false);
    showToast("🎉 Aplikasi Berhasil Diaktivasi!");
    loadData();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Background Ambient Glow */}
      <div className="ambient-glow" aria-hidden="true" />

      {/* Header Navigation Bar with Page Switcher */}
      <Navbar
        isOnline={isOnline}
        onRefresh={handleRefresh}
        theme={theme}
        toggleTheme={toggleTheme}
        activePage={activePage}
        onNavigate={handleNavigate}
        isDev={isDev}
        onOpenLicense={() => setShowLicenseModal(true)}
        onOpenTelegram={() => setShowTelegramModal(true)}
        telegramStatus={telegramStatus}
      />

      {/* Banner Notifikasi Auto-Update Online (muncul otomatis saat update siap dipakai) */}
      {autoUpdateNotice && (
        <div
          className="no-print"
          style={{
            background: autoUpdateNotice.type === 'updated'
              ? 'linear-gradient(90deg, rgba(16, 185, 129, 0.22) 0%, rgba(6, 182, 212, 0.22) 100%)'
              : 'linear-gradient(90deg, rgba(99, 102, 241, 0.2) 0%, rgba(56, 189, 248, 0.2) 100%)',
            borderBottom: '1px solid rgba(16, 185, 129, 0.35)',
            padding: '8px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '12.5px',
            fontWeight: 600,
            color: 'var(--text-primary)'
          }}
        >
          <span>✨ {autoUpdateNotice.message}</span>
          {autoUpdateNotice.type === 'updated' ? (
            <button
              type="button"
              onClick={() => window.location.replace(`${window.location.origin}${window.location.pathname}?v=${Date.now()}`)}
              style={{
                padding: '4px 12px',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Muat Ulang &amp; Pakai Sekarang
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                handleNavigate('update');
                setAutoUpdateNotice(null);
              }}
              style={{
                padding: '4px 12px',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Buka Halaman Update
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoUpdateNotice(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* License Modal Gate */}
      <LicenseModal
        isOpen={showLicenseModal || !isLicensed}
        onClose={() => setShowLicenseModal(false)}
        onActivationSuccess={handleActivationSuccess}
      />

      {/* Telegram Token & Bot Manager Modal */}
      <TelegramModal
        isOpen={showTelegramModal}
        onClose={() => setShowTelegramModal(false)}
        onTokenUpdated={() => {
          fetchTelegramStatus();
          showToast("✅ Pengaturan Bot Telegram berhasil diperbarui!");
        }}
      />

      {/* Main Content: Dynamic Switch between Kas, Laporan, Aset/KIB, Rekap Pajak, Penutupan Kas, & Update */}
      <main style={{ flex: 1 }}>
        {activePage === 'update' ? (
          <UpdateHalamanPage isDev={isDev} onRefreshData={handleRefresh} />
        ) : activePage === 'persediaan' ? (
          <PersediaanPage
            availableYears={summary?.available_years?.length ? summary.available_years : ['2026', '2025', '2024', '2023']}
            onRefreshData={handleRefresh}
          />
        ) : activePage === 'kib' ? (
          <div className="container animate-fade-in" style={{ padding: '24px 24px 56px' }}>
            <SubPageUsulKIB
              selectedYear={(summary?.available_years && summary.available_years[0]) || '2026'}
              availableYears={summary?.available_years || ['2026', '2025', '2024', '2023']}
              schoolName={localStorage.getItem('bosnas_school_name') || 'SDN 007 Long Ikis'}
            />
          </div>
        ) : activePage === 'pajak' ? (
          <RekapPajakPage onRefreshData={handleRefresh} />
        ) : activePage === 'penutupan-kas' ? (
          <RegisterPenutupanKasPage onRefreshData={handleRefresh} />
        ) : activePage === 'laporan' ? (
          <LaporanPage onRefreshData={handleRefresh} />
        ) : (
          <HasilUploadPage
            summary={summary}
            transactions={transactions}
            files={files}
            isOnline={isOnline}
            onNavigate={handleNavigate}
            onRefreshData={handleRefresh}
            onOpenTelegram={() => setShowTelegramModal(true)}
            telegramStatus={telegramStatus}
          />
        )}
      </main>


      {/* Footer */}
      <footer className="no-print" style={{
        padding: '24px 0',
        borderTop: '1px solid var(--border-subtle)',
        textAlign: 'center',
        fontSize: '13px',
        color: 'var(--text-muted)'
      }}>
        <div className="container">
          Bendahara AI &copy; 2026 &bull; Sistem Terpadu Pengelolaan Dokumen Buku Kas & Pelaporan Keuangan
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-lg)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 20px',
          fontSize: '13.5px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          zIndex: 9999,
          animation: 'fadeIn 0.25s ease'
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}
