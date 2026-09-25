import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Key, Copy, Check, Lock, Sparkles, Building, Calendar } from 'lucide-react';

export default function LicenseModal({ isOpen, onClose, onActivationSuccess }) {
  const [licenseStatus, setLicenseStatus] = useState(null);
  const [licenseKeyInput, setLicenseKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copied, setCopied] = useState(false);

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

  useEffect(() => {
    fetchLicenseStatus();
  }, [isOpen]);

  const handleCopyMachineId = () => {
    if (licenseStatus?.machine_id) {
      navigator.clipboard.writeText(licenseStatus.machine_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

  if (!isOpen && licenseStatus?.activated) return null;

  const isActivated = licenseStatus?.activated;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 99999,
      background: isActivated ? 'rgba(0, 0, 0, 0.75)' : 'rgba(5, 8, 15, 0.95)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: '#0f172a',
        border: isActivated ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.35)',
        borderRadius: '20px',
        maxWidth: '560px',
        width: '100%',
        padding: '28px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        position: 'relative',
        color: '#f8fafc'
      }}>
        {/* Close button only available if already activated */}
        {isActivated && onClose && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              fontSize: '18px'
            }}
          >
            &times;
          </button>
        )}

        {/* Header Icon & Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: isActivated 
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
              : 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: isActivated 
              ? '0 4px 14px rgba(16, 185, 129, 0.4)' 
              : '0 4px 14px rgba(239, 68, 68, 0.4)'
          }}>
            {isActivated ? <ShieldCheck size={24} /> : <Lock size={24} />}
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {isActivated ? 'Lisensi Perangkat Aktif' : 'Aktivasi Lisensi Bendahara AI'}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: '#94a3b8' }}>
              {isActivated 
                ? 'Aplikasi telah terverifikasi sah untuk komputer ini.' 
                : 'Aplikasi terkunci. Masukkan Kunci Lisensi resmi untuk melanjutkan.'}
            </p>
          </div>
        </div>

        {/* Status Box if Activated */}
        {isActivated ? (
          <div style={{
            background: licenseStatus?.is_dev ? 'rgba(99, 102, 241, 0.1)' : 'rgba(16, 185, 129, 0.08)',
            border: licenseStatus?.is_dev ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Sparkles size={16} color={licenseStatus?.is_dev ? '#818cf8' : '#10b981'} />
              <span style={{ fontSize: '14px', fontWeight: 700, color: licenseStatus?.is_dev ? '#818cf8' : '#10b981' }}>
                {licenseStatus?.is_dev ? 'Status: MODE PENGEMBANG / DEVELOPER (AKSES PENUH)' : 'Status: TERVERIFIKASI & AKTIF'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', color: '#cbd5e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building size={14} color="#94a3b8" />
                <span>Instansi / Pengguna: <strong>{licenseStatus?.client_name || '-'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={14} color="#94a3b8" />
                <span>Masa Berlaku: <strong>{licenseStatus?.expires_at || 'Permanen'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Key size={14} color="#94a3b8" />
                <span>ID Mesin: <code>{licenseStatus?.machine_id}</code></span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Machine ID Display Box */}
            <div style={{
              background: '#090d16',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '14px 16px',
              marginBottom: '18px'
            }}>
              <div style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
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

            {/* License Key Input Form */}
            <form onSubmit={handleActivate} style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '11.5px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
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

        {isActivated && onClose && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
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
              Tutup
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
