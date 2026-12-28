import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowUpCircle,
  UploadCloud,
  Globe,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Download,
  Package,
  HardDrive,
  FileArchive,
  Save,
  Copy,
  Check,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function UpdateHalamanPage({ isDev = false, onRefreshData }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Offline upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState(null);
  const fileInputRef = useRef(null);

  // Online update state
  const [updateUrl, setUpdateUrl] = useState('');
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState(true);
  const [showAdvancedUrl, setShowAdvancedUrl] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);
  const [checkingOnline, setCheckingOnline] = useState(false);
  const [onlineResult, setOnlineResult] = useState(null);
  const [applyingOnline, setApplyingOnline] = useState(false);
  const [onlineMsg, setOnlineMsg] = useState(null);

  // Rollback state
  const [rollingBack, setRollingBack] = useState(false);

  // Dev patch builder state
  const [buildingPatch, setBuildingPatch] = useState(false);
  const [devPatchMsg, setDevPatchMsg] = useState(null);
  const [copiedManifest, setCopiedManifest] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/update/status?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
        setUpdateUrl((prev) => prev || data.saved_update_url || data.default_github_repo || '');
        if (typeof data.auto_update_enabled === 'boolean') {
          setAutoUpdateEnabled(data.auto_update_enabled);
        }
      }
    } catch (err) {
      console.error('Gagal memuat status pembaruan:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const forceHardReload = () => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}?v=${Date.now()}`;
    window.location.replace(cleanUrl);
  };

  // --- OFFLINE PATCH UPLOAD ---
  const handleFilePick = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.zip')) {
      setUploadMsg({ type: 'error', text: 'Format file harus berupa arsip .zip (Patch Update Halaman atau Paket Portable).' });
      return;
    }
    setSelectedFile(file);
    setUploadMsg(null);
  };

  const handleUploadPatch = async () => {
    if (!selectedFile) {
      setUploadMsg({ type: 'error', text: 'Silakan pilih file paket pembaruan (.zip) terlebih dahulu.' });
      return;
    }

    setUploading(true);
    setUploadMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      const res = await fetch('/api/update/upload', {
        method: 'POST',
        body: fd
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUploadMsg({ type: 'success', text: data.message });
        setSelectedFile(null);
        await loadStatus();
        setTimeout(() => {
          forceHardReload();
        }, 1600);
      } else {
        setUploadMsg({ type: 'error', text: data.message || 'Gagal menerapkan paket pembaruan.' });
      }
    } catch (err) {
      setUploadMsg({ type: 'error', text: 'Gagal terhubung ke backend lokal saat mengunggah patch.' });
    } finally {
      setUploading(false);
    }
  };

  // --- ONLINE CHECK, AUTO-SYNC & APPLY ---
  const handleToggleAutoUpdate = async (nextVal) => {
    setAutoUpdateEnabled(nextVal);
    try {
      const res = await fetch('/api/update/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auto_update_enabled: nextVal })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOnlineMsg({
          type: 'success',
          text: nextVal
            ? 'Auto-Update Otomatis AKTIF: saat laptop terhubung internet, pembaruan stabil akan diunduh otomatis.'
            : 'Auto-Update Otomatis dinonaktifkan (Anda tetap bisa cek & pasang manual kapan saja).'
        });
      }
    } catch {
      setOnlineMsg({ type: 'error', text: 'Gagal menyimpan pengaturan Auto-Update.' });
    }
  };

  const handleOneClickAutoSync = async () => {
    setApplyingOnline(true);
    setOnlineMsg(null);
    try {
      const res = await fetch('/api/update/auto-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force_apply: true })
      });
      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (res.status === 404) {
        setOnlineMsg({
          type: 'error',
          text: 'Fitur auto-sync belum tersedia di EXE versi lama Anda (HTTP 404). Silakan pasang Patch Lengkap (.zip) atau gunakan Upload Patch .zip Offline di sebelah kiri.'
        });
        return;
      }
      if (!res.ok && !data.status) {
        setOnlineMsg({
          type: 'error',
          text: data.message || `Server lokal mengembalikan galat HTTP ${res.status}. Pastikan BendaharaAI.exe terbaru sedang berjalan.`
        });
        return;
      }

      if (data.status === 'updated') {
        setOnlineMsg({
          type: 'success',
          text: `${data.message}${data.sha256_verified ? ' (SHA-256 Terverifikasi ✓)' : ''} — Memuat ulang halaman...`
        });
        await loadStatus();
        setTimeout(() => forceHardReload(), 1500);
      } else if (data.status === 'up_to_date') {
        setOnlineMsg({
          type: 'success',
          text: data.message || `Aplikasi sudah menggunakan versi stabil terbaru (v${data.current_version || status?.active_ui_version || '2.3.2'}).`
        });
      } else if (data.status === 'offline') {
        setOnlineMsg({
          type: 'error',
          text: 'Laptop sedang tidak terhubung ke internet (Mode Offline). Anda tetap dapat menggunakan metode Upload Patch .zip di sebelah kiri.'
        });
      } else {
        setOnlineMsg({ type: 'error', text: data.message || 'Gagal menerapkan pembaruan online.' });
      }
    } catch {
      setOnlineMsg({
        type: 'error',
        text: 'Tidak dapat menghubungi backend lokal saat sinkronisasi update. Pastikan aplikasi BendaharaAI.exe masih aktif (tidak tertutup), lalu klik Muat Ulang atau gunakan Patch Lengkap .zip.'
      });
    } finally {
      setApplyingOnline(false);
    }
  };

  const handleSaveUrl = async () => {
    setSavingUrl(true);
    setOnlineMsg(null);
    try {
      const res = await fetch('/api/update/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ update_url: updateUrl.trim(), auto_update_enabled: autoUpdateEnabled })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOnlineMsg({ type: 'success', text: data.message });
      } else {
        setOnlineMsg({ type: 'error', text: data.message || 'Gagal menyimpan URL sumber update.' });
      }
    } catch (err) {
      setOnlineMsg({ type: 'error', text: 'Gagal menyimpan konfigurasi URL.' });
    } finally {
      setSavingUrl(false);
    }
  };

  const handleCheckOnline = async () => {
    setCheckingOnline(true);
    setOnlineMsg(null);
    setOnlineResult(null);
    try {
      const res = await fetch('/api/update/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ update_url: updateUrl.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOnlineResult(data);
      } else {
        setOnlineMsg({ type: 'error', text: data.message || 'Gagal memeriksa pembaruan online.' });
      }
    } catch (err) {
      setOnlineMsg({ type: 'error', text: 'Tidak dapat menghubungi server update online.' });
    } finally {
      setCheckingOnline(false);
    }
  };

  const handleApplyOnline = async () => {
    if (!onlineResult?.download_url && !(onlineResult?.download_urls?.length)) return;
    setApplyingOnline(true);
    setOnlineMsg(null);
    try {
      const res = await fetch('/api/update/apply-online', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          download_url: onlineResult.download_url,
          download_urls: onlineResult.download_urls || [],
          sha256: onlineResult.sha256 || '',
          version: onlineResult.latest_version,
          changelog: onlineResult.changelog
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOnlineMsg({
          type: 'success',
          text: `${data.message}${data.sha256_verified ? ' (Integritas SHA-256 Terverifikasi ✓)' : ''}`
        });
        await loadStatus();
        setTimeout(() => {
          forceHardReload();
        }, 1600);
      } else {
        setOnlineMsg({ type: 'error', text: data.message || 'Gagal memasang update online.' });
      }
    } catch (err) {
      setOnlineMsg({ type: 'error', text: 'Terjadi kesalahan saat mengunduh pembaruan online.' });
    } finally {
      setApplyingOnline(false);
    }
  };

  // --- ROLLBACK ---
  const handleRollback = async () => {
    const confirmed = window.confirm(
      'Kembalikan halaman aplikasi ke versi sebelumnya / bawaan EXE?\n\nDatabase transaksi dan lisensi Anda tetap aman.'
    );
    if (!confirmed) return;

    setRollingBack(true);
    try {
      const res = await fetch('/api/update/rollback', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(data.message);
        forceHardReload();
      } else {
        alert(data.message || 'Gagal mengembalikan versi.');
      }
    } catch (err) {
      alert('Gagal terhubung ke server untuk rollback.');
    } finally {
      setRollingBack(false);
    }
  };

  // --- DEVELOPER: BUILD LIGHTWEIGHT UI PATCH ZIP ---
  const handleBuildAndDownloadPatch = async () => {
    setBuildingPatch(true);
    setDevPatchMsg(null);
    try {
      const res = await fetch('/api/update/build-patch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDevPatchMsg({ type: 'success', text: data.message });
        const link = document.createElement('a');
        link.href = `/api/update/download-patch?_t=${Date.now()}`;
        link.setAttribute('download', data.file_name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        await loadStatus();
      } else {
        setDevPatchMsg({ type: 'error', text: data.message || 'Gagal membuat paket patch.' });
      }
    } catch (err) {
      setDevPatchMsg({ type: 'error', text: 'Gagal membuat paket patch halaman.' });
    } finally {
      setBuildingPatch(false);
    }
  };

  const sampleManifest = JSON.stringify(
    {
      version: status?.app_version || '2.3.1',
      released_at: new Date().toISOString().slice(0, 10),
      download_url: `https://github.com/${status?.default_github_repo || 'owner/repo'}/releases/latest/download/BendaharaAI_Update_Halaman_v${status?.app_version || '2.3.1'}.zip`,
      changelog: [
        'Halaman Persediaan Lengkap (Penerimaan, Pengeluaran Akumulasi Bln 1–12, Kartu Persediaan, Gabungan BOSP & Stock Opname)',
        'Import PDF BHP ARKAS di Persediaan & Import PDF BHM ARKAS di Aset/KIB',
        '55+ Satuan Barang Otomatis & Perbaikan Sinkronisasi BHM ke KIB'
      ]
    },
    null,
    2
  );

  const handleCopyManifest = () => {
    navigator.clipboard.writeText(sampleManifest);
    setCopiedManifest(true);
    setTimeout(() => setCopiedManifest(false), 2000);
  };

  const modules = status?.detected_modules || [];
  const availableCount = modules.filter((m) => m.available).length;

  return (
    <div className="container animate-fade-in" style={{ padding: '24px 24px 56px', maxWidth: '1320px' }}>
      {/* Header Banner */}
      <div
        className="glass-card"
        style={{
          padding: '22px 26px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 6px 20px rgba(79, 70, 229, 0.35)'
            }}
          >
            <ArrowUpCircle size={26} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '21px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Pusat Pembaruan Halaman &amp; Aplikasi
              </h1>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 9px',
                  borderRadius: '9999px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#34d399',
                  border: '1px solid rgba(16, 185, 129, 0.3)'
                }}
              >
                v{status?.active_ui_version || '2.3.1'}
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
              Perbarui seluruh halaman klien secara instan melalui file patch <code>.zip</code> (offline) atau cek pembaruan online —{' '}
              <strong style={{ color: '#34d399' }}>database &amp; lisensi 100% aman.</strong>
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={loadStatus}
            className="btn btn-secondary"
            disabled={loading}
            style={{ fontSize: '12.5px' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Segarkan Status</span>
          </button>
          <button
            type="button"
            onClick={forceHardReload}
            className="btn btn-primary"
            style={{ fontSize: '12.5px' }}
            title="Bersihkan cache browser dan muat ulang seluruh halaman terbaru"
          >
            <Sparkles size={14} />
            <span>Muat Ulang Paksa (Anti-Cache)</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Status & Modul Aktif */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: '20px'
        }}
      >
        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Versi Halaman Aktif
          </div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
            v{status?.active_ui_version || '2.3.1'}
          </div>
          <div style={{ fontSize: '12px', color: '#38bdf8', marginTop: '4px', fontWeight: 600 }}>
            Sumber: {status?.dist_source_label || 'Memeriksa...'}
          </div>
          {status?.last_updated_at && (
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Diperbarui: {status.last_updated_at}
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Kelengkapan Halaman Klien
          </div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
            {availableCount} / {modules.length || 7} Modul Aktif
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Memastikan seluruh halaman terbaru sudah masuk ke aplikasi klien.
          </div>
        </div>

        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Perlindungan Data Klien
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', color: '#10b981', fontWeight: 700, fontSize: '15px' }}>
            <ShieldCheck size={20} />
            <span>Database &amp; Lisensi Terlindungi</span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <code>bendahara.db</code>, <code>laporan_referensi.db</code>, dan <code>license.key</code> tidak pernah ditimpa saat update.
          </div>
        </div>
      </div>

      {/* Checklist Halaman Aktif di Klien */}
      <div className="glass-card" style={{ padding: '20px 24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Daftar Halaman &amp; Modul Terdeteksi di Klien Saat Ini
            </h2>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Jika ada halaman yang belum bertanda hijau, unggah paket patch update terbaru atau klik Cek Pembaruan Online di bawah.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))',
            gap: '10px'
          }}
        >
          {modules.map((mod) => (
            <div
              key={mod.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: '10px',
                background: mod.available ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                border: mod.available ? '1px solid rgba(16, 185, 129, 0.28)' : '1px solid rgba(239, 68, 68, 0.28)'
              }}
            >
              {mod.available ? (
                <CheckCircle2 size={17} color="#10b981" style={{ flexShrink: 0 }} />
              ) : (
                <AlertCircle size={17} color="#ef4444" style={{ flexShrink: 0 }} />
              )}
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>{mod.label}</div>
                <div style={{ fontSize: '11px', color: mod.available ? '#34d399' : '#f87171', fontWeight: 600 }}>
                  {mod.available ? 'Sudah Masuk & Aktif' : 'Belum Tersedia (Perlu Update)'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dua Metode Update Utama: Offline Upload (.zip) & Online (GitHub / URL) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '20px',
          marginBottom: '20px'
        }}
      >
        {/* CARD 1: UPDATE OFFLINE VIA UPLOAD PATCH ZIP */}
        <div className="glass-card" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(99, 102, 241, 0.16)',
                color: '#818cf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <UploadCloud size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                1. Update Offline (Upload File Patch .zip)
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Tanpa internet — cukup unggah file <code>BendaharaAI_Update_Halaman_*.zip</code> dari pengembang.
              </div>
            </div>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.[0]) {
                handleFilePick(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${isDragging ? '#6366f1' : 'var(--border-subtle)'}`,
              background: isDragging ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-glass)',
              borderRadius: '12px',
              padding: '26px 18px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              style={{ display: 'none' }}
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
            <FileArchive size={32} color={selectedFile ? '#34d399' : '#818cf8'} style={{ marginBottom: '8px' }} />
            {selectedFile ? (
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#34d399' }}>{selectedFile.name}</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  Ukuran: {(selectedFile.size / 1024).toFixed(1)} KB — Klik tombol di bawah untuk memasang
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Klik atau seret file Patch <code>.zip</code> ke sini
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Mendukung file Patch Ringan (~300 KB) maupun arsip Portable lengkap
                </div>
              </div>
            )}
          </div>

          {uploadMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 600,
                background: uploadMsg.type === 'success' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                color: uploadMsg.type === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${uploadMsg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
              }}
            >
              {uploadMsg.text}
            </div>
          )}

          <button
            type="button"
            onClick={handleUploadPatch}
            disabled={!selectedFile || uploading}
            className="btn btn-primary"
            style={{
              justifyContent: 'center',
              padding: '10px 16px',
              opacity: !selectedFile || uploading ? 0.6 : 1,
              cursor: !selectedFile || uploading ? 'not-allowed' : 'pointer'
            }}
          >
            <UploadCloud size={15} />
            <span>{uploading ? 'Memasang Pembaruan Halaman...' : 'Pasang Update Halaman Sekarang'}</span>
          </button>
        </div>

        {/* CARD 2: UPDATE ONLINE OTOMATIS STABIL (TANPA INSTALL GIT / AKUN GITHUB) */}
        <div className="glass-card" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.16)',
                color: '#34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Globe size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                2. Update Online Otomatis (Tanpa Git / GitHub)
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Cukup terhubung internet — otomatis mengunduh dari <strong>Server CDN Resmi</strong> (3 server cadangan + cek SHA-256).
              </div>
            </div>
          </div>

          {/* Info Zero-Git + Toggle Auto-Update */}
          <div
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45, flex: 1 }}>
              <strong style={{ color: '#34d399' }}>Auto-Update Saat Terhubung Internet:</strong>{' '}
              Laptop klien <strong>tidak perlu install Git / akun GitHub</strong>. Begitu ada internet, pembaruan stabil otomatis terunduh &amp; siap dipakai.
            </div>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 700,
                color: autoUpdateEnabled ? '#34d399' : 'var(--text-muted)',
                whiteSpace: 'nowrap'
              }}
            >
              <input
                type="checkbox"
                checked={autoUpdateEnabled}
                onChange={(e) => handleToggleAutoUpdate(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#10b981', cursor: 'pointer' }}
              />
              <span>{autoUpdateEnabled ? 'AKTIF' : 'NONAKTIF'}</span>
            </label>
          </div>

          {/* Tombol Utama 1-Klik: Cek & Pasang Langsung + Cek Detail */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleOneClickAutoSync}
              disabled={applyingOnline || checkingOnline}
              className="btn btn-primary"
              style={{
                flex: 1,
                minWidth: '210px',
                justifyContent: 'center',
                padding: '10px 16px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)'
              }}
            >
              <Download size={15} />
              <span>{applyingOnline ? 'Mengunduh & Memasang...' : 'Cek & Pasang Update Sekarang'}</span>
            </button>

            <button
              type="button"
              onClick={handleCheckOnline}
              disabled={checkingOnline || applyingOnline}
              className="btn btn-secondary"
              style={{
                justifyContent: 'center',
                padding: '10px 14px',
                background: 'rgba(56, 189, 248, 0.14)',
                borderColor: 'rgba(56, 189, 248, 0.35)',
                color: '#38bdf8'
              }}
            >
              <RefreshCw size={15} className={checkingOnline ? 'animate-spin' : ''} />
              <span>{checkingOnline ? 'Memeriksa...' : 'Cek Detail Versi'}</span>
            </button>
          </div>

          {/* Pengaturan Lanjutan (Opsional: Server Kustom / URL Privat) */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvancedUrl((prev) => !prev)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--text-muted)',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              {showAdvancedUrl ? 'Sembunyikan pengaturan server kustom' : 'Pengaturan lanjutan: Ubah URL server update kustom (opsional)'}
            </button>

            {showAdvancedUrl && (
              <div style={{ marginTop: '8px' }}>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                  Alamat Server Update (Default Channel Resmi, URL Manifest <code>update.json</code>, atau Link <code>.zip</code>):
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={updateUrl}
                    onChange={(e) => setUpdateUrl(e.target.value)}
                    placeholder="mamonkey202012-dev/bendahara-ai-updates atau https://server-anda/update.json"
                    style={{
                      flex: 1,
                      padding: '8px 11px',
                      borderRadius: '8px',
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleSaveUrl}
                    disabled={savingUrl}
                    className="btn btn-secondary"
                    title="Simpan alamat sumber update"
                  >
                    <Save size={14} />
                    <span>{savingUrl ? '...' : 'Simpan'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {onlineMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 600,
                background: onlineMsg.type === 'success' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                color: onlineMsg.type === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${onlineMsg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
              }}
            >
              {onlineMsg.text}
            </div>
          )}

          {onlineResult && (
            <div
              style={{
                background: 'var(--bg-secondary)',
                border: `1px solid ${onlineResult.update_available ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-subtle)'}`,
                borderRadius: '10px',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: onlineResult.update_available ? '#34d399' : 'var(--text-primary)' }}>
                  {onlineResult.message}
                </div>
                {onlineResult.released_at && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Rilis: {onlineResult.released_at}</span>
                )}
              </div>

              {Array.isArray(onlineResult.changelog) && onlineResult.changelog.length > 0 && (
                <ul style={{ margin: '4px 0', paddingLeft: '18px', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {onlineResult.changelog.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}

              {onlineResult.download_url && (
                <button
                  type="button"
                  onClick={handleApplyOnline}
                  disabled={applyingOnline}
                  className="btn btn-primary"
                  style={{
                    justifyContent: 'center',
                    marginTop: '4px',
                    background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)'
                  }}
                >
                  <Download size={15} />
                  <span>
                    {applyingOnline
                      ? 'Mengunduh & Memasang Pembaruan...'
                      : `Unduh & Pasang Update (${onlineResult.asset_name || onlineResult.latest_version})`}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Keamanan File Klien & Rollback */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '20px',
          marginBottom: isDev ? '20px' : '0'
        }}
      >
        {/* File Terlindungi */}
        <div className="glass-card" style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <HardDrive size={18} color="#10b981" />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Status Data Klien yang Terlindungi
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(status?.protected_files || []).map((f) => (
              <div
                key={f.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12.5px'
                }}
              >
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>{f.label}</strong>{' '}
                  <code style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({f.name})</code>
                </div>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#34d399' }}>
                  {f.exists ? `Aman (${f.size_kb} KB)` : 'Siap Dibuat Otomatis'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Catatan Perubahan & Rollback */}
        <div className="glass-card" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Catatan Pembaruan &amp; Pemulihan (Rollback)
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {(status?.changelog || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              paddingTop: '12px',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px'
            }}
          >
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              {status?.can_rollback
                ? 'Patch aktif terdeteksi. Anda bisa kembali ke versi bawaan kapan saja.'
                : 'Saat ini menjalankan halaman bawaan resmi dari paket EXE.'}
            </div>
            {status?.can_rollback && (
              <button
                type="button"
                onClick={handleRollback}
                disabled={rollingBack}
                className="btn btn-secondary"
                style={{
                  color: '#fbbf24',
                  borderColor: 'rgba(245, 158, 11, 0.35)',
                  background: 'rgba(245, 158, 11, 0.1)',
                  fontSize: '12px'
                }}
              >
                <RotateCcw size={14} />
                <span>{rollingBack ? 'Mengembalikan...' : 'Rollback ke Versi Sebelumnya'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PANEL KHUSUS PEMILIK / DEVELOPER: BUAT PAKET PATCH RINGAN */}
      {isDev && (
        <div
          className="glass-card"
          style={{
            padding: '22px 24px',
            border: '1px solid rgba(129, 140, 248, 0.4)',
            background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(17, 23, 38, 0.85) 100%)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Package size={22} color="#a5b4fc" />
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#e0e7ff' }}>
                  Panel Pemilik: Buat Paket Patch Update Halaman untuk Klien
                </h3>
                <p style={{ margin: '3px 0 0 0', fontSize: '12.5px', color: '#cbd5e1' }}>
                  Kemas seluruh halaman terbaru menjadi file <code>.zip</code> ringan (~300 KB) untuk dikirim via WhatsApp atau diunggah ke GitHub Releases.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBuildAndDownloadPatch}
              disabled={buildingPatch}
              className="btn btn-primary"
              style={{ padding: '10px 18px', fontSize: '13px' }}
            >
              <Download size={15} />
              <span>
                {buildingPatch
                  ? 'Mengemas Patch Halaman...'
                  : `Buat & Unduh Patch v${status?.app_version || '2.3.1'} (.zip)`}
              </span>
            </button>
          </div>

          {devPatchMsg && (
            <div
              style={{
                marginBottom: '12px',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 600,
                background: devPatchMsg.type === 'success' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                color: devPatchMsg.type === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${devPatchMsg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
              }}
            >
              {devPatchMsg.text}
            </div>
          )}

          <div style={{ background: 'rgba(10, 13, 20, 0.7)', borderRadius: '10px', padding: '12px 14px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#94a3b8' }}>
                Contoh File <code>update.json</code> (opsional jika hosting di server pribadi selain GitHub Releases):
              </span>
              <button
                type="button"
                onClick={handleCopyManifest}
                style={{
                  background: copiedManifest ? '#10b981' : 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {copiedManifest ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedManifest ? 'Tersalin!' : 'Salin JSON'}</span>
              </button>
            </div>
            <pre style={{ margin: 0, fontSize: '11px', color: '#38bdf8', overflowX: 'auto', fontFamily: 'monospace' }}>
              {sampleManifest}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
