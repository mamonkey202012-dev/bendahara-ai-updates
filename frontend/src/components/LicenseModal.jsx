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
  const [exportLoadingType, setExportLoadingType] = useState('portable');
  const [exportResult, setExportResult] = useState(null);
  const [exportError, setExportError] = useState('');
  const [packageStatus, setPackageStatus] = useState(null);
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
      const res = await fetch('/api/export/status');
      if (res.ok) {
        const data = await res.json();
        setPackageStatus(data.packages);
      }
    } catch (err) {
      console.warn('Gagal memuat status paket:', err);
    }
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

  // Unduh Paket Klien / Server
  const handleBuildAndDownloadPackage = (pkgType = 'portable') => {
    setExportLoading(true);
    setExportLoadingType(pkgType);
    setExportError('');
    setExportResult(null);

    const isServer = pkgType === 'server';
    const fileName = isServer ? 'BendaharaAI_Server_Linux.zip' : 'BendaharaAI_SiapPakai_Portable.zip';

    try {
      const downloadUrl = `/api/export/download-client-package?type=${pkgType}&t=${Date.now()}`;
      const downloadLink = document.createElement('a');
      downloadLink.href = downloadUrl;
      downloadLink.setAttribute('download', fileName);
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      setExportResult({
        file_name: fileName,
        size_mb: isServer ? (packageStatus?.server?.size_mb || 0.17) : (packageStatus?.portable?.size_mb || 54.9)
      });
      fetchPackageStatus();
    } catch (err) {
      setExportError(`Gagal memicu pengunduhan paket ${pkgType}.`);
    } finally {
      setTimeout(() => setExportLoading(false), 1200);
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <ShieldCheck size={20} color="#10b981" />
                <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                  Distribusi Klien: Lindungi Source Code & Hak Cipta
                </h4>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                Aplikasi untuk klien dikemas secara khusus agar <strong>KODE SUMBER (.py & .jsx) TIDAK DAPAT DILIHAT ATAU DI-COPY-PASTE</strong>. Klien hanya menerima file aplikasi siap pakai dan wajib mengaktifkan lisensi saat pertama kali dibuka.
              </p>
            </div>

            {/* KARTU UTAMA: PAKET STANDALONE EXE PORTABLE */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1.5px solid rgba(16, 185, 129, 0.45)',
              borderRadius: '16px',
              padding: '18px 20px',
              marginBottom: '14px',
              boxShadow: '0 8px 24px rgba(16, 185, 129, 0.12)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Package size={18} color="#34d399" />
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#f1f5f9' }}>
                    Paket Standalone Portable (.EXE)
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

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '8px',
                marginBottom: '16px',
                fontSize: '11px',
                color: '#cbd5e1'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Zero Source Code:</strong> Binary EXE (Bebas .py/.jsx)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Tanpa Install:</strong> Klien tidak perlu Python/Node</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Kunci Otomatis:</strong> Minta lisensi saat dibuka</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#10b981" />
                  <span><strong>Petunjuk Klien:</strong> Disertakan teks panduan</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBuildAndDownloadPackage('portable')}
                disabled={exportLoading}
                style={{
                  width: '100%',
                  padding: '13px 18px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13.5px',
                  border: 'none',
                  cursor: exportLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)',
                  transition: 'all 0.15s ease'
                }}
              >
                {exportLoading && exportLoadingType === 'portable' ? (
                  <RefreshCw size={16} className="spin" />
                ) : (
                  <Download size={16} />
                )}
                <span>
                  {exportLoading && exportLoadingType === 'portable'
                    ? 'Sedang Menyiapkan Paket Standalone...'
                    : `Unduh Paket Portable Klien (.ZIP ${packageStatus?.portable?.size_mb ? packageStatus.portable.size_mb + ' MB' : ''})`}
                </span>
              </button>
            </div>

            {/* KARTU KEDUA: PAKET SERVER LINUX & DOCKER (MULTI-OS) */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1.5px solid rgba(56, 189, 248, 0.35)',
              borderRadius: '16px',
              padding: '18px 20px',
              marginBottom: '14px',
              boxShadow: '0 8px 24px rgba(56, 189, 248, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} color="#38bdf8" />
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#f1f5f9' }}>
                    Paket Server Linux & Multi-OS (VPS / Docker / Cloud)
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
                  🐧 Linux & Cloud Server
                </span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '8px',
                marginBottom: '16px',
                fontSize: '11px',
                color: '#cbd5e1'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Format Linux Asli:</strong> Dilengkapi <code>start_linux.sh</code> (LF)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Docker Siap Pakai:</strong> <code>docker-compose.yml</code></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Pre-built UI:</strong> Dashboard statis tanpa perlu Node.js</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Check size={14} color="#38bdf8" />
                  <span><strong>Bersih & Aman:</strong> Bebas .git & lisensi lama</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBuildAndDownloadPackage('server')}
                disabled={exportLoading}
                style={{
                  width: '100%',
                  padding: '13px 18px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13.5px',
                  border: 'none',
                  cursor: exportLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(2, 132, 199, 0.4)',
                  transition: 'all 0.15s ease'
                }}
              >
                {exportLoading && exportLoadingType === 'server' ? (
                  <RefreshCw size={16} className="spin" />
                ) : (
                  <Download size={16} />
                )}
                <span>
                  {exportLoading && exportLoadingType === 'server'
                    ? 'Sedang Menyiapkan Paket Server...'
                    : `Unduh Paket Server Linux (.ZIP ${packageStatus?.server?.size_mb ? packageStatus.server.size_mb + ' MB' : ''})`}
                </span>
              </button>
            </div>

            {/* FEEDBACK STATUS DOWNLOAD */}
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
                <Check size={16} />
                <span>
                  <strong>Paket Berhasil Diunduh:</strong> {exportResult.file_name} ({exportResult.size_mb} MB). File ZIP ini aman dan siap Anda kirim ke Klien/Sekolah!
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
                <ShieldAlert size={16} />
                <span>{exportError}</span>
              </div>
            )}

            {/* PANDUAN PENGGUNAAN KLIEN */}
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
                <Clock size={14} color="#60a5fa" /> Alur Kerja Pengiriman ke Klien:
              </strong>
              <ol style={{ margin: '8px 0 0', paddingLeft: '18px' }}>
                <li>Kirimkan file <code>BendaharaAI_SiapPakai_Portable.zip</code> ke pihak Klien/Sekolah.</li>
                <li>Klien mengekstrak file ZIP dan mengklik <code>KLIK_UNTUK_MEMBUKA_APLIKASI.bat</code>.</li>
                <li>Layar komputer klien akan otomatis terkunci dan memunculkan <strong>KODE MESIN</strong> mereka.</li>
                <li>Klien mengirimkan Kode Mesin tersebut kepada Anda melalui WhatsApp.</li>
                <li>Anda buka tab <strong>"Generator Lisensi"</strong> di atas, masukkan Kode Mesin & nama instansi, lalu kirimkan Kunci Lisensi yang dihasilkan ke klien.</li>
                <li>Klien menempelkan kunci tersebut dan aplikasi langsung terbuka penuh!</li>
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
