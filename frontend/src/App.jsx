import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import LicenseModal from './components/LicenseModal';
import HasilUploadPage from './pages/HasilUpload/HasilUploadPage';
import LaporanPage from './pages/Laporan/LaporanPage';
import { fetchSummary, fetchTransactions, fetchFiles } from './services/api';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('bendahara_theme') || 'dark');
  const [activePage, setActivePage] = useState(() => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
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
      if (path.includes('laporan') || hash.includes('laporan')) {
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
    const targetUrl = page === 'laporan' ? '/laporan' : '/';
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
    await Promise.all([loadData(), checkLicense()]);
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
      />

      {/* License Modal Gate */}
      <LicenseModal
        isOpen={showLicenseModal || !isLicensed}
        onClose={() => setShowLicenseModal(false)}
        onActivationSuccess={handleActivationSuccess}
      />

      {/* Main Content: Dynamic Switch between Kas & Laporan (/laporan) */}
      <main style={{ flex: 1 }}>
        {activePage === 'laporan' ? (
          <LaporanPage onRefreshData={handleRefresh} />
        ) : (
          <HasilUploadPage
            summary={summary}
            transactions={transactions}
            files={files}
            onRefreshData={handleRefresh}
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
