import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Key, 
  Copy, 
  Check, 
  Lock, 
  Sparkles, 
  Building, 
  Calendar, 
  Download, 
  Package, 
  Share2, 
  RefreshCw,
  Clock,
  Layers,
  AlertTriangle,
  FileCode
} from 'lucide-react';

export default function LicenseModal({ isOpen, onClose, onActivationSuccess }) {
  const [licenseStatus, setLicenseStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('status'); // 'status', 'generator', 'export'
  
  // State untuk form aktivasi (Klien)
  const [licenseKeyInput, setLicenseKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // State untuk Generator Lisensi (Khusus Pemilik/Developer)
  const [genMachineId, setGenMachineId] = useState('');
  const [genClientName, setGenClientName] = useState('');
  const [genDaysValid, setGenDaysValid] = useState(365);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState('');
  const [genResult, setGenResult] = useState(null);
  const [genKeyCopied, setGenKeyCopied] = useState(false);
  const [genWACopied, setGenWACopied] = useState(false);

  // State untuk Export Paket Klien
  const [exportLoading, setExportLoading] = useState(false);
  const [exportLoadingType, setExportLoadingType] = useState('');
  const [exportResult, setExportResult] = useState(null);
  const [exportError, setExportError] = useState('');
  const [packageStatus, setPackageStatus] = useState(null);
  const [exportMeta, setExportMeta] = useState(null);
  const [showAdvancedScript, setShowAdvancedScript] = useState(false);

  const fetchLicenseStatus = async () => {
    try {
      const res = await fetch('/api/license/status');
      if (res.ok) {
        const data = await res.json();
        setLicenseStatus(data);
      }
    } catch (err) {
      console.warn('Gagal memuat status lisensi:', err);
    }
  };

  const fetchPackageStatus = async () => {
    try {
      const res = await fetch(`/api/export/status?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setPackageStatus(data.packages);
        setExportMeta(data);
        return data.packages;
      }
    } catch (err) {
      console.warn('Gagal memuat status paket:', err);
    }
    return null;
  };

  useEffect(() => {
    fetchLicenseStatus();
  }, [isOpen]);

  useEffect(() => {
    if (activeTab === 'export') {
      fetchPackageStatus();
    }
  }, [activeTab]);

  const handleCopyMachineId = () => {
    if (licenseStatus?.machine_id) {
      navigator.clipboard.writeText(licenseStatus.machine_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Aktivasi untuk Klien
  const handleActivate = async (e) => {
    e.preventDefault();
    if (!licenseKeyInput.trim()) {
      setErrorMsg('Silakan masukkan Kunci Lisensi terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/license/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ license_key: licenseKeyInput.trim() })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMsg(data.message || 'Aktivasi Berhasil!');
        fetchLicenseStatus();
        if (onActivationSuccess) {
          onActivationSuccess();
        }
      } else {
        setErrorMsg(data.message || 'Kunci lisensi tidak valid atau tidak cocok dengan mesin ini.');
      }
    } catch (err) {
      setErrorMsg('Gagal terhubung ke backend untuk aktivasi.');
    } finally {
      setLoading(false);
    }
  };

  // Generator Lisensi untuk Pemilik
  const handleGenerateLicense = async (e) => {
    e.preventDefault();
    if (!genMachineId.trim() || !genClientName.trim()) {
      setGenError('ID Mesin dan Nama Sekolah / Klien wajib diisi.');
      return;
    }

    setGenLoading(true);
    setGenError('');
    setGenResult(null);

    try {
      const res = await fetch('/api/license/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machine_id: genMachineId.trim(),
          client_name: genClientName.trim(),
          days_valid: parseInt(genDaysValid, 10)
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setGenResult(data);
      } else {
        setGenError(data.message || 'Gagal membuat kunci lisensi.');
      }
    } catch (err) {
      setGenError('Gagal terhubung ke server.');
    } finally {
      setGenLoading(false);
    }
  };

  const handleCopyGenKey = () => {
    if (genResult?.license_key) {
      navigator.clipboard.writeText(genResult.license_key);
      setGenKeyCopied(true);
      setTimeout(() => setGenKeyCopied(false), 2000);
    }
  };

  const handleCopyWhatsAppMessage = () => {
    if (!genResult) return;
    const msg = `Halo Bapak/Ibu ${genResult.client_name},\n\nBerikut adalah Kunci Lisensi Resmi Bendahara AI Pro untuk perangkat Anda:\n\n🔑 *Kunci Lisensi:*\n${genResult.license_key}\n\n🏢 *Instansi:* ${genResult.client_name}\n⏳ *Masa Berlaku:* ${genResult.durasi_label}\n💻 *ID Mesin:* ${genResult.machine_id}\n\n*Petunjuk Aktivasi:*\n1. Buka aplikasi Bendahara AI di laptop/komputer Anda.\n2. Tempelkan kunci di atas pada form "MASUKKAN KUNCI AKTIVASI".\n3. Klik tombol "Aktifkan Aplikasi Sekarang".\n\nTerima kasih atas kepercayaan Anda!`;
    navigator.clipboard.writeText(msg);
    setGenWACopied(true);
    setTimeout(() => setGenWACopied(false), 2000);
  };

  const triggerFileDownload = (pkgType, fileName) => {
    const downloadUrl = `/api/export/download-client-package?type=${pkgType}&t=${Date.now()}`;
    const downloadLink = document.createElement('a');
    downloadLink.href = downloadUrl;
    downloadLink.setAttribute('download', fileName);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  // Bangun ulang paket dari kode terbaru (EXE Portable, Patch Ringan, atau Server Linux)
  const handleRebuildPackage = async (pkgType = 'portable', autoDownload = false) => {
    setExportLoading(true);
    setExportLoadingType(`build_${pkgType}`);
    setExportError('');
    setExportResult(null);

    try {
      const res = await fetch('/api/export/build-client-package', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: pkgType, rebuild: true })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setExportError(data.message || `Gagal membangun paket ${pkgType}.`);
        return;
      }

      await fetchPackageStatus();
      const sizeLabel = pkgType === 'patch' && data.size_kb
        ? `${data.size_kb} KB`
        : `${data.size_mb} MB`;

      setExportResult({
        file_name: data.file_name,
        size_label: sizeLabel,
        message: data.message
      });

      if (autoDownload) {
        triggerFileDownload(pkgType, data.file_name);
      }
    } catch (err) {
      setExportError(`Terjadi kesalahan saat membangun paket ${pkgType}: ${err.message}`);
    } finally {
      setExportLoading(false);
      setExportLoadingType('');
    }
  };

  // Unduh Paket Klien / Patch / Server
  const handleBuildAndDownloadPackage = async (pkgType = 'portable') => {
    setExportLoading(true);
    setExportLoadingType(pkgType);
    setExportError('');
    setExportResult(null);

    try {
      // Untuk patch & server, kemas ulang cepat dulu agar selalu memuat perubahan terbaru
      if (pkgType === 'patch' || pkgType === 'server') {
        const res = await fetch('/api/export/build-client-package', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: pkgType, rebuild: pkgType === 'patch' })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setExportError(data.message || `Gagal menyiapkan paket ${pkgType}.`);
          return;
        }
        await fetchPackageStatus();
        triggerFileDownload(pkgType, data.file_name);
        setExportResult({
          file_name: data.file_name,
          size_label: pkgType === 'patch' && data.size_kb ? `${data.size_kb} KB` : `${data.size_mb} MB`,
          message: `Paket terbaru ${data.file_name} berhasil dikemas dan diunduh!`
        });
        return;
      }

      // Paket Portable EXE: cek status terkini lalu unduh langsung
      const latestPkgs = (await fetchPackageStatus()) || packageStatus;
      const portableInfo = latestPkgs?.portable;
      if (!portableInfo?.exists) {
        setExportError('Paket Portable EXE belum dibangun. Klik tombol "Bangun Ulang EXE Terbaru" terlebih dahulu.');
        return;
      }

      const fileName = portableInfo.name || 'BendaharaAI_SiapPakai_Portable.zip';
      triggerFileDownload('portable', fileName);
      setExportResult({
        file_name: fileName,
        size_label: `${portableInfo.size_mb} MB`,
        message: `Paket Portable ${fileName} (${portableInfo.size_mb} MB) berhasil diunduh dan siap dikirim ke Klien/Sekolah!`
      });
    } catch (err) {
      setExportError(`Gagal memicu pengunduhan paket ${pkgType}.`);
    } finally {
      setTimeout(() => {
        setExportLoading(false);
        setExportLoadingType('');
      }, 600);
    }
  };

  // Jangan mengunci layar saat status lisensi belum termuat (null / backend offline)
  // Modal hanya tampil paksa jika backend secara eksplisit menyatakan activated === false
  if (!isOpen && licenseStatus?.activated !== false) return null;

  const isActivated = licenseStatus?.activated;
  const isDev = Boolean(licenseStatus?.is_dev);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 99999,
      background: isActivated ? 'rgba(0, 0, 0, 0.78)' : 'rgba(5, 8, 15, 0.95)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: '#0f172a',
        border: isActivated 
          ? (isDev ? '1px solid rgba(99, 102, 241, 0.35)' : '1px solid rgba(16, 185, 129, 0.3)')
          : '1px solid rgba(239, 68, 68, 0.35)',
        borderRadius: '24px',
        maxWidth: isDev ? '640px' : '540px',
        width: '100%',
        padding: '26px 30px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 40px rgba(99, 102, 241, 0.1)',
        position: 'relative',
        color: '#f8fafc',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        {/* Tombol Tutup (Hanya jika sudah teraktivasi) */}
        {isActivated && onClose && (
          <button
            onClick={onClose}
            aria-label="Tutup"
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              color: '#94a3b8',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              transition: 'all 0.15s ease'
            }}
          >
            &times;
          </button>
        )}

        {/* Header Title & Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            background: isActivated 
              ? (isDev ? 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)')
              : 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: isActivated 
              ? (isDev ? '0 4px 14px rgba(99, 102, 241, 0.45)' : '0 4px 14px rgba(16, 185, 129, 0.4)')
              : '0 4px 14px rgba(239, 68, 68, 0.4)',
            flexShrink: 0
          }}>
            {isDev ? <Sparkles size={24} /> : (isActivated ? <ShieldCheck size={24} /> : <Lock size={24} />)}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 800, letterSpacing: '-0.02em' }}>
                {isDev ? 'Pusat Lisensi & Distribusi Klien' : (isActivated ? 'Lisensi Perangkat Aktif' : 'Aktivasi Lisensi Bendahara AI')}
              </h3>
              {isDev && (
                <span style={{
                  background: 'rgba(99, 102, 241, 0.2)',
                  color: '#a5b4fc',
                  border: '1px solid rgba(99, 102, 241, 0.4)',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '9999px'
                }}>
                  MASTER OWNER
                </span>
              )}
            </div>
            <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: '#94a3b8' }}>
              {isDev 
                ? 'Panel Khusus Pemilik: kelola lisensi dan unduh paket siap kirim untuk sekolah/klien.' 
                : (isActivated 
                    ? 'Aplikasi telah terverifikasi sah untuk komputer ini.' 
                    : 'Aplikasi terkunci. Masukkan Kunci Lisensi resmi untuk melanjutkan.')}
            </p>
          </div>
        </div>

        {/* Tab Navigasi Khusus Pemilik (Developer) */}
        {isDev && (
          <div style={{
            display: 'flex',
            gap: '6px',
            background: 'rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '4px',
            borderRadius: '12px',
            marginBottom: '20px'
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('status')}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'status' ? 'rgba(99, 102, 241, 0.25)' : 'transparent',
                color: activeTab === 'status' ? '#ffffff' : '#94a3b8',
                borderBottom: activeTab === 'status' ? '2px solid #818cf8' : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              <ShieldCheck size={14} color={activeTab === 'status' ? '#818cf8' : '#94a3b8'} />
              <span>Status Pemilik</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'generator' ? 'rgba(99, 102, 241, 0.25)' : 'transparent',
                color: activeTab === 'generator' ? '#ffffff' : '#94a3b8',
                borderBottom: activeTab === 'generator' ? '2px solid #818cf8' : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              <Key size={14} color={activeTab === 'generator' ? '#818cf8' : '#94a3b8'} />
              <span>Buat Lisensi Klien</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('export')}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'export' ? 'rgba(99, 102, 241, 0.25)' : 'transparent',
                color: activeTab === 'export' ? '#ffffff' : '#94a3b8',
                borderBottom: activeTab === 'export' ? '2px solid #818cf8' : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              <Package size={14} color={activeTab === 'export' ? '#818cf8' : '#94a3b8'} />
              <span>Unduh Paket Klien</span>
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 1: STATUS LISENSI SAAT INI (PEMILIK ATAU KLIEN SUDAH AKTIF) */}
        {/* ========================================================================= */}
        {activeTab === 'status' && isActivated && (
          <div>
            <div style={{
              background: isDev ? 'rgba(99, 102, 241, 0.08)' : 'rgba(16, 185, 129, 0.08)',
              border: isDev ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: '16px',
              padding: '18px 20px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Sparkles size={16} color={isDev ? '#818cf8' : '#10b981'} />
                <span style={{ fontSize: '14px', fontWeight: 800, color: isDev ? '#a5b4fc' : '#34d399' }}>
                  {isDev ? 'STATUS: MODE DEVELOPER / PEMILIK (AKSES PENUH)' : 'STATUS: TERVERIFIKASI & AKTIF'}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px', color: '#cbd5e1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building size={14} color="#94a3b8" />
                  <span>Pengguna / Instansi: <strong>{licenseStatus?.client_name || '-'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={14} color="#94a3b8" />
                  <span>Masa Berlaku: <strong>{licenseStatus?.expires_at || 'Permanen'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Key size={14} color="#94a3b8" />
                  <span>Machine ID Laptop Anda: <code style={{ color: '#38bdf8', fontWeight: 700 }}>{licenseStatus?.machine_id}</code></span>
                </div>
              </div>
            </div>

            {isDev && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '14px 16px',
                fontSize: '12px',
                color: '#94a3b8',
                lineHeight: '1.5',
                marginBottom: '14px'
              }}>
                <strong style={{ color: '#f1f5f9' }}>💡 Catatan Pemilik:</strong> Komputer Anda otomatis terverifikasi penuh tanpa perlu memasukkan serial lisensi. Untuk membuat lisensi pembeli atau mengunduh paket distribusi untuk sekolah, gunakan tab di bagian atas.
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* FORM AKTIVASI UNTUK KLIEN YANG BELUM AKTIF */}
        {/* ========================================================================= */}
        {!isActivated && (
          <>
            {/* Tampilan ID Mesin Klien */}
            <div style={{
              background: '#090d16',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              padding: '14px 18px',
              marginBottom: '18px'
            }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                1. KODE MESIN KOMPUTER ANDA:
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '0.05em', color: '#38bdf8', fontFamily: 'monospace' }}>
                  {licenseStatus?.machine_id || 'Mendeteksi Mesin...'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyMachineId}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    background: copied ? '#10b981' : 'rgba(56, 189, 248, 0.15)',
                    color: copied ? '#ffffff' : '#38bdf8',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Tersalin!' : 'Salin Kode'}</span>
                </button>
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
                *Kirimkan Kode Mesin di atas ke Developer via WhatsApp untuk mendapatkan Kunci Aktivasi resmi.
              </p>
            </div>

            {/* Form Input Kunci Aktivasi */}
            <form onSubmit={handleActivate} style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                2. MASUKKAN KUNCI AKTIVASI:
              </label>
              <textarea
                rows={3}
                value={licenseKeyInput}
                onChange={(e) => setLicenseKeyInput(e.target.value)}
                placeholder="Tempelkan Kunci Aktivasi (LIC-...) di sini..."
                style={{
                  width: '100%',
                  background: '#1e293b',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  resize: 'none',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />

              {errorMsg && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', color: '#f87171', fontSize: '12px' }}>
                  <ShieldAlert size={14} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', color: '#34d399', fontSize: '12px' }}>
                  <ShieldCheck size={14} />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  marginTop: '14px',
                  padding: '12px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)',
                  transition: 'opacity 0.2s'
                }}
              >
                {loading ? 'Memverifikasi...' : 'Aktifkan Aplikasi Sekarang'}
              </button>
            </form>
          </>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: GENERATOR LISENSI KLIEN (KHUSUS PEMILIK) */}
        {/* ========================================================================= */}
        {isDev && activeTab === 'generator' && (
          <div>
            <form onSubmit={handleGenerateLicense} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>
                  1. Kode Mesin Klien (Machine ID):
                </label>
                <input
                  type="text"
                  value={genMachineId}
                  onChange={(e) => setGenMachineId(e.target.value.toUpperCase())}
                  placeholder="Contoh: BND-882A-91FC-102C"
                  style={{
                    width: '100%',
                    background: '#1e293b',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    color: '#38bdf8',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>
                  2. Nama Instansi / Sekolah Klien:
                </label>
                <input
                  type="text"
                  value={genClientName}
                  onChange={(e) => setGenClientName(e.target.value)}
                  placeholder="Contoh: SMP Negeri 1 Surabaya"
                  style={{
                    width: '100%',
                    background: '#1e293b',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>
                  3. Masa Berlaku Lisensi:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {[
                    { label: '1 Tahun (365 Hari)', val: 365, desc: 'Paling Umum' },
                    { label: '2 Tahun (730 Hari)', val: 730, desc: 'Jangka Panjang' },
                    { label: '1 Bulan (30 Hari)', val: 30, desc: 'Trial / Uji Coba' },
                    { label: 'Permanen (Seumur Hidup)', val: 0, desc: 'Lifetime Access' }
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setGenDaysValid(item.val)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: genDaysValid === item.val ? '1px solid #818cf8' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: genDaysValid === item.val ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                        color: genDaysValid === item.val ? '#ffffff' : '#cbd5e1',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 700 }}>{item.label}</div>
                      <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px' }}>{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {genError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', fontSize: '12px' }}>
                  <ShieldAlert size={14} />
                  <span>{genError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={genLoading}
                style={{
                  width: '100%',
                  marginTop: '6px',
                  padding: '11px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '13px',
                  border: 'none',
                  cursor: genLoading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {genLoading ? <RefreshCw size={15} className="spin" /> : <Sparkles size={15} />}
                <span>{genLoading ? 'Membuat Kunci Kriptografi...' : 'Terbitkan Kunci Lisensi Klien'}</span>
              </button>
            </form>

            {/* Kotak Hasil Kunci Lisensi yang Sukses */}
            {genResult && (
              <div style={{
                marginTop: '18px',
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '14px',
                padding: '16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399', fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>
                  <Check size={16} />
                  <span>Kunci Lisensi Berhasil Diterbitkan!</span>
                </div>

                <div style={{
                  background: '#090d16',
                  borderRadius: '8px',
                  padding: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  marginBottom: '12px'
                }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                    Kunci Aktivasi Resmi untuk <strong>{genResult.client_name}</strong> ({genResult.durasi_label}):
                  </div>
                  <div style={{
                    fontFamily: 'monospace',
                    fontSize: '11.5px',
                    color: '#38bdf8',
                    wordBreak: 'break-all',
                    lineHeight: '1.4',
                    userSelect: 'all'
                  }}>
                    {genResult.license_key}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleCopyGenKey}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(56, 189, 248, 0.4)',
                      background: genKeyCopied ? '#10b981' : 'rgba(56, 189, 248, 0.15)',
                      color: genKeyCopied ? '#fff' : '#38bdf8',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    {genKeyCopied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{genKeyCopied ? 'Kunci Tersalin!' : 'Salin Kunci Saja'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyWhatsAppMessage}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                      background: genWACopied ? '#10b981' : 'rgba(16, 185, 129, 0.2)',
                      color: genWACopied ? '#fff' : '#34d399',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    {genWACopied ? <Check size={13} /> : <Share2 size={13} />}
                    <span>{genWACopied ? 'Pesan WhatsApp Tersalin!' : 'Salin Pesan WhatsApp'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: UNDUH PAKET KLIEN (KHUSUS PEMILIK) */}
        {/* ========================================================================= */}
        {isDev && activeTab === 'export' && (
          <div>
            <div style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: '16px',
              padding: '16px 18px',
              marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={20} color="#10b981" />
                  <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                    Distribusi Klien v{exportMeta?.version || '2.3.0'}: Lindungi Source Code &amp; Hak Cipta
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={fetchPackageStatus}
                  disabled={exportLoading}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#cbd5e1',
                    borderRadius: '8px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <RefreshCw size={12} />
                  <span>Segarkan</span>
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                Aplikasi untuk klien dikemas secara khusus agar <strong>KODE SUMBER (.py &amp; .jsx) TIDAK DAPAT DILIHAT ATAU DI-COPY-PASTE</strong>, bebas database/lisensi lokal, dan otomatis menyembunyikan Panel Pemilik di perangkat klien.
              </p>
              {exportMeta?.exe_modules && exportMeta.exe_modules.length > 0 && (
                <div style={{
                  marginTop: '10px',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  background: exportMeta.exe_all_modules_ok ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                  border: `1px solid ${exportMeta.exe_all_modules_ok ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.35)'}`,
                  fontSize: '11px',
                  color: exportMeta.exe_all_modules_ok ? '#34d399' : '#fbbf24',
                  fontWeight: 600
                }}>
                  {exportMeta.exe_all_modules_ok
                    ? `✓ Paket EXE memuat lengkap ${exportMeta.exe_modules.length}/${exportMeta.exe_modules.length} modul terbaru (Kas & Upload, Laporan & SPJ, Aset/KIB, Rekap Pajak, Penutupan Kas, Cetak Bersih, Halaman Update).`
                    : '⚠️ Sebagian modul terbaru belum masuk ke build EXE. Klik "Bangun Ulang EXE Terbaru" di bawah.'}
                </div>
              )}
            </div>

            {/* KARTU 1: PAKET STANDALONE EXE PORTABLE (FULL INSTALL / UPGRADE 1X) */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1.5px solid rgba(16, 185, 129, 0.45)',
              borderRadius: '16px',
              padding: '18px 20px',
              marginBottom: '14px',
              boxShadow: '0 8px 24px rgba(16, 185, 129, 0.12)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Package size={18} color="#34d399" />
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#f1f5f9' }}>
                    1. Paket Standalone Portable (.EXE — Instal Baru / Upgrade 1x)
                  </span>
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  background: 'rgba(16, 185, 129, 0.2)',
                  color: '#34d399',
                  border: '1px solid rgba(16, 185, 129, 0.4)'
                }}>
                  🛡️ Sangat Direkomendasikan
                </span>
              </div>

              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '10px' }}>
                {packageStatus?.portable?.exists
                  ? <>File siap: <code>{packageStatus.portable.name}</code> ({packageStatus.portable.size_mb} MB) &bull; Dibangun: <strong style={{ color: '#cbd5e1' }}>{packageStatus.portable.updated_at || '-'}</strong></>
                  : <span style={{ color: '#fbbf24' }}>Belum ada file ZIP portable. Klik &quot;Bangun Ulang EXE Terbaru&quot; di bawah.</span>}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '8px',
                marginBottom: '14px',
                fontSize: '11px',
                color: '#cbd5e1'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Zero Source Code:</strong> Binary EXE (Bebas .py/.jsx)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>6 Halaman Lengkap:</strong> Termasuk Aset/KIB &amp; Update</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Cetak Bersih:</strong> Tanpa Web UI &amp; Kuitansi bebas potongan</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Kunci Lisensi &amp; Panduan:</strong> Bebas DB/lisensi lokal</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleRebuildPackage('portable', false)}
                  disabled={exportLoading}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: 'rgba(99, 102, 241, 0.16)',
                    border: '1px solid rgba(129, 140, 248, 0.45)',
                    color: '#c7d2fe',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: exportLoading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px'
                  }}
                  title="Jalankan Vite Build + PyInstaller EXE + kemas ZIP Portable & Patch Ringan terbaru"
                >
                  <RefreshCw size={15} className={exportLoadingType === 'build_portable' ? 'spin' : ''} />
                  <span>
                    {exportLoadingType === 'build_portable'
                      ? 'Membangun EXE (~1-2 mnt)...'
                      : 'Bangun Ulang EXE Terbaru'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleBuildAndDownloadPackage('portable')}
                  disabled={exportLoading || !packageStatus?.portable?.exists}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '13px',
                    border: 'none',
                    opacity: !packageStatus?.portable?.exists ? 0.55 : 1,
                    cursor: exportLoading || !packageStatus?.portable?.exists ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)'
                  }}
                >
                  {exportLoadingType === 'portable' ? (
                    <RefreshCw size={16} className="spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  <span>
                    {exportLoadingType === 'portable'
                      ? 'Menyiapkan Unduhan...'
                      : `Unduh Portable (.ZIP${packageStatus?.portable?.size_mb ? ` • ${packageStatus.portable.size_mb} MB` : ''})`}
                  </span>
                </button>
              </div>
            </div>

            {/* KARTU 2: PAKET PATCH UPDATE HALAMAN RINGAN (~160 KB) */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1.5px solid rgba(245, 158, 11, 0.4)',
              borderRadius: '16px',
              padding: '18px 20px',
              marginBottom: '14px',
              boxShadow: '0 8px 24px rgba(245, 158, 11, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="#fbbf24" />
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#f1f5f9' }}>
                    2. Patch Update Halaman Ringan (Untuk Klien v2.2.0+)
                  </span>
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  background: 'rgba(245, 158, 11, 0.18)',
                  color: '#fbbf24',
                  border: '1px solid rgba(245, 158, 11, 0.35)'
                }}>
                  ⚡ Ringan ~160 KB (Kirim via WA)
                </span>
              </div>

              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px', lineHeight: '1.5' }}>
                {packageStatus?.patch?.exists
                  ? <>File terbaru: <code>{packageStatus.patch.name}</code> ({packageStatus.patch.size_kb} KB) &bull; Dibangun: <strong style={{ color: '#cbd5e1' }}>{packageStatus.patch.updated_at || '-'}</strong>. Klien cukup upload file kecil ini di menu <strong>Update</strong> tanpa ganti EXE 80 MB &amp; database tetap aman.</>
                  : 'Kemas seluruh halaman UI terbaru menjadi file patch kecil (~160 KB) untuk diunggah klien lewat menu Update atau diunggah ke GitHub Releases.'}
              </div>

              <button
                type="button"
                onClick={() => handleBuildAndDownloadPackage('patch')}
                disabled={exportLoading}
                style={{
                  width: '100%',
                  padding: '12px 18px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13px',
                  border: 'none',
                  cursor: exportLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)'
                }}
              >
                {exportLoadingType === 'patch' ? (
                  <RefreshCw size={16} className="spin" />
                ) : (
                  <Download size={16} />
                )}
                <span>
                  {exportLoadingType === 'patch'
                    ? 'Membangun & Mengunduh Patch Halaman...'
                    : `Bangun & Unduh Patch Update Halaman (.ZIP${packageStatus?.patch?.size_kb ? ` • ${packageStatus.patch.size_kb} KB` : ''})`}
                </span>
              </button>
            </div>

            {/* KARTU 3: PAKET SERVER LINUX & DOCKER (MULTI-OS) */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1.5px solid rgba(56, 189, 248, 0.35)',
              borderRadius: '16px',
              padding: '18px 20px',
              marginBottom: '14px',
              boxShadow: '0 8px 24px rgba(56, 189, 248, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} color="#38bdf8" />
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#f1f5f9' }}>
                    3. Paket Server Linux &amp; Multi-OS (VPS / Docker / Cloud)
                  </span>
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)'
                }}>
                  🐧 Linux &amp; Cloud Server
                </span>
              </div>

              {packageStatus?.server?.updated_at && (
                <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '10px' }}>
                  Terakhir dikemas: <strong style={{ color: '#cbd5e1' }}>{packageStatus.server.updated_at}</strong> ({packageStatus.server.size_mb} MB)
                </div>
              )}

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '8px',
                marginBottom: '14px',
                fontSize: '11px',
                color: '#cbd5e1'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Format Linux Asli:</strong> Dilengkapi <code>start_linux.sh</code> (LF)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Docker &amp; Tools:</strong> <code>docker-compose.yml</code> &amp; <code>tools/</code></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Pre-built UI:</strong> Dashboard v{exportMeta?.version || '2.3.0'} siap saji</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Bersih &amp; Aman:</strong> Bebas .git, DB &amp; lisensi lama</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBuildAndDownloadPackage('server')}
                disabled={exportLoading}
                style={{
                  width: '100%',
                  padding: '12px 18px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13px',
                  border: 'none',
                  cursor: exportLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(2, 132, 199, 0.4)'
                }}
              >
                {exportLoadingType === 'server' ? (
                  <RefreshCw size={16} className="spin" />
                ) : (
                  <Download size={16} />
                )}
                <span>
                  {exportLoadingType === 'server'
                    ? 'Mengemas & Mengunduh Paket Server...'
                    : `Kemas & Unduh Paket Server Linux (.ZIP${packageStatus?.server?.size_mb ? ` • ${packageStatus.server.size_mb} MB` : ''})`}
                </span>
              </button>
            </div>

            {/* FEEDBACK STATUS DOWNLOAD / BUILD */}
            {exportResult && (
              <div style={{
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                borderRadius: '10px',
                padding: '12px 14px',
                fontSize: '12px',
                color: '#34d399',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px'
              }}>
                <Check size={16} style={{ flexShrink: 0 }} />
                <span>
                  {exportResult.message || (
                    <><strong>Paket Berhasil Disiapkan:</strong> {exportResult.file_name} ({exportResult.size_label}).</>
                  )}
                </span>
              </div>
            )}

            {exportError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                borderRadius: '10px',
                padding: '12px 14px',
                fontSize: '12px',
                color: '#f87171',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px'
              }}>
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span>{exportError}</span>
              </div>
            )}

            {/* PANDUAN PENGGUNAAN & UPGRADE KLIEN */}
            <div style={{
              padding: '14px 16px',
              borderRadius: '12px',
              background: '#090d16',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '11.5px',
              color: '#94a3b8',
              lineHeight: '1.6'
            }}>
              <strong style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={14} color="#60a5fa" /> Alur Kerja Distribusi &amp; Upgrade Klien:
              </strong>
              <ol style={{ margin: '8px 0 0', paddingLeft: '18px' }}>
                <li><strong>Klien Baru:</strong> Kirim <code>BendaharaAI_SiapPakai_Portable.zip</code> → klien ekstrak &amp; klik <code>KLIK_UNTUK_MEMBUKA_APLIKASI.bat</code> → kirim <strong>Kode Mesin</strong> ke Anda → buat kunci di tab <strong>Buat Lisensi Klien</strong>.</li>
                <li><strong>Upgrade Klien Lama (sebelum v2.2.0):</strong> Tutup <code>BendaharaAI.exe</code> lama → ekstrak paket baru → salin 4 file dari folder <code>BendaharaAI\</code> lama (<code>bendahara.db</code>, <code>laporan_referensi.db</code>, <code>license.key</code>, <code>.env</code>) ke folder baru.</li>
                <li><strong>Update Halaman Berikutnya (Klien v2.2.0+):</strong> Cukup kirim <strong>Patch Update Halaman (~160 KB)</strong> via WhatsApp atau GitHub Releases → klien pasang langsung dari menu <strong>Update</strong> (data &amp; lisensi 100% aman).</li>
              </ol>
            </div>

          </div>
        )}

        {/* Footer Close Button */}
        {isActivated && onClose && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
            <button
              onClick={onClose}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                background: '#334155',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Tutup Jendela
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
