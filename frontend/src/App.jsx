import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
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
    await loadData();
    showToast("✅ Seluruh data berhasil disinkronkan!");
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
