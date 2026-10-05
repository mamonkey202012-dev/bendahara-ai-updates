import React, { useState, useEffect, useCallback } from 'react';
import { 
  Bot, 
  Send, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  ExternalLink, 
  RefreshCw, 
  Trash2, 
  HelpCircle, 
  X, 
  Sparkles,
  Clipboard,
  ShieldCheck,
  Radio
} from 'lucide-react';

export default function TelegramModal({ isOpen, onClose, onTokenUpdated }) {
  const [tokenInput, setTokenInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [statusData, setStatusData] = useState(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { success, bot, message }

  const [isSaving, setIsSaving] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [bannerNotice, setBannerNotice] = useState(null); // { type: 'success' | 'error', text }

  // Ambil status konfigurasi Telegram terkini dari backend
  const fetchStatus = useCallback(async () => {
    setIsLoadingStatus(true);
    try {
      const res = await fetch('/api/telegram/status');
      if (res.ok) {
        const data = await res.json();
        setStatusData(data);
      }
    } catch (err) {
      console.warn('Gagal memuat status bot Telegram:', err);
    } finally {
      setIsLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      setTokenInput('');
      setTestResult(null);
      setBannerNotice(null);
    }
  }, [isOpen, fetchStatus]);

  // Tutup dengan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Uji koneksi token ke Telegram API
  const handleTestToken = async () => {
    const tokenToTest = tokenInput.trim();
    if (!tokenToTest) {
      setBannerNotice({
        type: 'error',
        text: 'Silakan masukkan token bot Telegram terlebih dahulu sebelum melakukan pengujian.'
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    setBannerNotice(null);

    try {
      const res = await fetch('/api/telegram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenToTest })
      });
      const data = await res.json();

      if (res.ok && data.valid) {
        setTestResult({
          success: true,
          bot: data.bot,
          message: data.message || `Token sah! Terhubung ke bot @${data.bot?.username}.`
        });
      } else {
        setTestResult({
          success: false,
          message: data.message || 'Token tidak valid atau tidak dapat menghubungi server Telegram.'
        });
      }
    } catch (err) {
      setTestResult({
        success: false,
        message: `Terjadi kendala jaringan: ${err.message}`
      });
    } finally {
      setIsTesting(false);
    }
  };

  // Simpan / Perbarui Token
  const handleSaveToken = async () => {
    const tokenToSave = tokenInput.trim();
    if (!tokenToSave) {
      setBannerNotice({
        type: 'error',
        text: 'Masukkan token bot yang valid. Jika ingin menonaktifkan bot, gunakan tombol Hapus Token.'
      });
      return;
    }

    setIsSaving(true);
    setBannerNotice(null);

    try {
      const res = await fetch('/api/telegram/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenToSave, restart_service: true })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setBannerNotice({
          type: 'success',
          text: data.message || 'Token berhasil disimpan! Bot Telegram siap menerima dokumen PDF BKU.'
        });
        setTokenInput('');
        setTestResult(null);
        if (data.status) {
          setStatusData(data.status);
        } else {
          fetchStatus();
        }
        if (onTokenUpdated) onTokenUpdated();
      } else {
        setBannerNotice({
          type: 'error',
          text: data.message || 'Gagal menyimpan token bot Telegram.'
        });
      }
    } catch (err) {
      setBannerNotice({
        type: 'error',
        text: `Terjadi kesalahan saat menyimpan: ${err.message}`
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Hapus / Putuskan Token
  const handleClearToken = async () => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus token bot Telegram ini? Bot tidak akan dapat memproses dokumen PDF lagi sampai token baru disetel.')) {
      return;
    }

    setIsClearing(true);
    setBannerNotice(null);

    try {
      const res = await fetch('/api/telegram/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setBannerNotice({
          type: 'success',
          text: 'Token bot berhasil dihapus. Layanan bot dinonaktifkan.'
        });
        setTokenInput('');
        setTestResult(null);
        if (data.status) {
          setStatusData(data.status);
        } else {
          fetchStatus();
        }
        if (onTokenUpdated) onTokenUpdated();
      } else {
        setBannerNotice({
          type: 'error',
          text: data.message || 'Gagal menghapus token.'
        });
      }
    } catch (err) {
      setBannerNotice({
        type: 'error',
        text: `Gagal menghapus token: ${err.message}`
      });
    } finally {
      setIsClearing(false);
    }
  };

  // Restart Layanan Bot
  const handleRestartBot = async () => {
    setIsRestarting(true);
    setBannerNotice(null);

    try {
      const res = await fetch('/api/telegram/restart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setBannerNotice({
          type: 'success',
          text: 'Layanan bot Telegram berhasil di-restart di latar belakang.'
        });
        if (data.status) {
          setStatusData(data.status);
        } else {
          fetchStatus();
        }
      } else {
        setBannerNotice({
          type: 'error',
          text: data.message || 'Gagal me-restart bot.'
        });
      }
    } catch (err) {
      setBannerNotice({
        type: 'error',
        text: `Gagal me-restart bot: ${err.message}`
      });
    } finally {
      setIsRestarting(false);
    }
  };

  // Tempel token dari clipboard
  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setTokenInput(text.trim());
        setBannerNotice(null);
      }
    } catch (err) {
      console.warn('Gagal membaca clipboard:', err);
    }
  };

  // Salin username / link bot
  const handleCopyLink = (username) => {
    if (!username) return;
    const url = `https://t.me/${username}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const activeBot = statusData?.bot_info;
  const hasToken = Boolean(statusData?.has_token);

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'scaleIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(180deg, rgba(42, 171, 238, 0.08) 0%, transparent 100%)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2AABEE 0%, #229ED9 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 14px rgba(34, 158, 217, 0.45)',
              flexShrink: 0
            }}>
              <Send size={22} style={{ transform: 'translate(-1px, 1px)' }} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Pengaturan Bot Telegram
                </h2>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  backgroundColor: hasToken ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                  color: hasToken ? '#34d399' : '#fbbf24',
                  border: hasToken ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: hasToken ? '#10b981' : '#f59e0b'
                  }} />
                  {hasToken ? 'Token Terpasang' : 'Belum Dikonfigurasi'}
                </span>
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '3px 0 0 0' }}>
                Kelola API Token untuk memindahkan atau menghubungkan Bot Telegram pengunggah PDF BKU.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              background: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer'
            }}
            title="Tutup (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div style={{
          padding: '24px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          {/* Banner Notice (Jika Ada) */}
          {bannerNotice && (
            <div style={{
              padding: '12px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              backgroundColor: bannerNotice.type === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: bannerNotice.type === 'success' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
              color: bannerNotice.type === 'success' ? '#34d399' : '#f87171'
            }}>
              {bannerNotice.type === 'success' ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              ) : (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              )}
              <div style={{ flex: 1, lineHeight: 1.5 }}>{bannerNotice.text}</div>
              <button
                onClick={() => setBannerNotice(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  opacity: 0.7,
                  padding: 0
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Card: Status Bot Aktif Terhubung */}
          {hasToken && activeBot && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(42, 171, 238, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%)',
              border: '1px solid rgba(42, 171, 238, 0.3)',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #229ED9 0%, #1275B8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '18px',
                  boxShadow: '0 2px 10px rgba(34, 158, 217, 0.35)'
                }}>
                  {activeBot.first_name ? activeBot.first_name.charAt(0).toUpperCase() : 'B'}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {activeBot.first_name || 'Bot Bendahara AI'}
                    </span>
                    <span style={{
                      fontSize: '11px',
                      background: 'rgba(34, 158, 217, 0.2)',
                      color: '#38bdf8',
                      padding: '1px 8px',
                      borderRadius: '9999px',
                      fontWeight: 700
                    }}>
                      @{activeBot.username || 'bot'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                    ID: <code style={{ color: '#cbd5e1' }}>{activeBot.id}</code> &bull; Token Tersimpan: <code style={{ color: '#94a3b8' }}>{statusData?.token_masked || '******'}</code>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {activeBot.username && (
                  <a
                    href={`https://t.me/${activeBot.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      fontSize: '12.5px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      background: 'linear-gradient(135deg, #2AABEE 0%, #229ED9 100%)',
                      color: '#ffffff',
                      fontWeight: 700,
                      boxShadow: '0 2px 8px rgba(34, 158, 217, 0.4)'
                    }}
                  >
                    <Send size={13} />
                    <span>Buka di Telegram</span>
                    <ExternalLink size={12} style={{ opacity: 0.8 }} />
                  </a>
                )}
                {activeBot.username && (
                  <button
                    type="button"
                    onClick={() => handleCopyLink(activeBot.username)}
                    className="btn btn-secondary"
                    style={{
                      padding: '7px 10px',
                      fontSize: '12px',
                      borderRadius: '8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                    title="Salin tautan bot (t.me/...)"
                  >
                    {copiedLink ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                    <span>{copiedLink ? 'Tersalin' : 'Salin'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Form Input Token Baru */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <label style={{
                fontSize: '13.5px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Key size={15} color="#2AABEE" />
                <span>{hasToken ? 'Pindah / Ganti Token API Telegram' : 'Masukkan Token API Bot Telegram'}</span>
              </label>

              {/* Tombol Tempel dari Clipboard */}
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#38bdf8',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 6px',
                  borderRadius: '4px'
                }}
              >
                <Clipboard size={12} />
                <span>Tempel dari Clipboard</span>
              </button>
            </div>

            {/* Input Wrapper */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={showToken ? 'text' : 'password'}
                value={tokenInput}
                onChange={(e) => {
                  setTokenInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder={hasToken ? `Token saat ini: ${statusData?.token_masked || 'Tersimpan'} (Ketik token baru untuk pindah)` : 'Contoh: 7123456789:AAHq_AbcDefGhIjKlMnOpQrStUvWxYz_1234'}
                style={{
                  width: '100%',
                  padding: '11px 44px 11px 14px',
                  backgroundColor: 'var(--bg-secondary)',
                  border: testResult?.valid ? '1px solid #10b981' : testResult?.valid === false ? '1px solid #ef4444' : '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontFamily: showToken ? "'JetBrains Mono', monospace" : 'inherit',
                  outline: 'none',
                  transition: 'border 0.2s ease',
                  boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.2)'
                }}
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px'
                }}
                title={showToken ? 'Sembunyikan token' : 'Tampilkan token'}
              >
                {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Status Hasil Pengujian (Test Result Banner) */}
            {testResult && (
              <div style={{
                marginTop: '12px',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: testResult.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: testResult.success ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                color: testResult.success ? '#34d399' : '#f87171'
              }}>
                {testResult.success ? <CheckCircle2 size={16} style={{ flexShrink: 0 }} /> : <AlertCircle size={16} style={{ flexShrink: 0 }} />}
                <div style={{ flex: 1 }}>
                  <strong>{testResult.success ? 'Validasi Sukses!' : 'Validasi Gagal:'}</strong> {testResult.message}
                </div>
              </div>
            )}

            {/* Action Buttons Row */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '16px',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {/* Tombol Uji Koneksi */}
                <button
                  type="button"
                  onClick={handleTestToken}
                  disabled={isTesting || !tokenInput.trim()}
                  className="btn btn-secondary"
                  style={{
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: (isTesting || !tokenInput.trim()) ? 'not-allowed' : 'pointer',
                    opacity: !tokenInput.trim() ? 0.6 : 1
                  }}
                  title="Uji keabsahan token langsung ke Telegram API tanpa menyimpan dulu"
                >
                  {isTesting ? <RefreshCw size={13} className="spin" /> : <Radio size={13} color="#38bdf8" />}
                  <span>{isTesting ? 'Menguji API...' : 'Uji Koneksi Token'}</span>
                </button>

                {/* Tombol Simpan & Terapkan */}
                <button
                  type="button"
                  onClick={handleSaveToken}
                  disabled={isSaving || !tokenInput.trim()}
                  className="btn btn-primary"
                  style={{
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
                    color: '#ffffff',
                    border: 'none',
                    cursor: (isSaving || !tokenInput.trim()) ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 10px rgba(79, 70, 229, 0.35)',
                    opacity: !tokenInput.trim() ? 0.6 : 1
                  }}
                >
                  {isSaving ? <RefreshCw size={13} className="spin" /> : <ShieldCheck size={14} />}
                  <span>{isSaving ? 'Menyimpan...' : (hasToken ? 'Simpan & Pindah Token' : 'Simpan & Aktifkan Bot')}</span>
                </button>
              </div>

              {/* Tombol Tindakan Sekunder: Restart & Hapus */}
              {hasToken && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleRestartBot}
                    disabled={isRestarting}
                    className="btn btn-secondary"
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      borderRadius: '8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                    title="Muat ulang background worker bot Telegram"
                  >
                    <RefreshCw size={12} className={isRestarting ? 'spin' : ''} />
                    <span>{isRestarting ? 'Restart...' : 'Restart Layanan'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearToken}
                    disabled={isClearing}
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      borderRadius: '8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.25)',
                      cursor: isClearing ? 'not-allowed' : 'pointer'
                    }}
                    title="Hapus token dan nonaktifkan bot Telegram"
                  >
                    <Trash2 size={12} />
                    <span>Hapus Token</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Panduan Langkah Mendapatkan Token dari @BotFather */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '18px 20px'
          }}>
            <h4 style={{
              fontSize: '14px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: '0 0 12px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <HelpCircle size={16} color="#38bdf8" />
              <span>Panduan: Cara Mendapatkan Token dari @BotFather</span>
            </h4>

            <ol style={{
              margin: 0,
              paddingLeft: '20px',
              fontSize: '12.5px',
              lineHeight: 1.7,
              color: 'var(--text-secondary)'
            }}>
              <li>
                Buka aplikasi Telegram Anda, cari bot resmi{' '}
                <a
                  href="https://t.me/BotFather"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#38bdf8', fontWeight: 600, textDecoration: 'none' }}
                >
                  @BotFather <ExternalLink size={10} style={{ display: 'inline', verticalAlign: 'middle' }} />
                </a>.
              </li>
              <li>
                Jika <strong>membuat bot baru</strong>: Kirim pesan <code style={{ color: '#cbd5e1' }}>/newbot</code>, lalu beri nama bot dan tentukan username yang diakhiri kata <code style={{ color: '#cbd5e1' }}>bot</code> (contoh: <code style={{ color: '#cbd5e1' }}>BendaharaSekolahBot</code>).
              </li>
              <li>
                Jika <strong>memindahkan / mengambil token bot lama</strong>: Kirim pesan <code style={{ color: '#cbd5e1' }}>/mybots</code>, pilih bot Anda, lalu klik menu <strong>API Token</strong>.
              </li>
              <li>
                Salin token berformat <code style={{ color: '#cbd5e1' }}>123456789:ABCdefGhIjk...</code> lalu tempelkan pada kolom input di atas.
              </li>
              <li>
                Klik tombol <strong>Uji Koneksi Token</strong> untuk memeriksa keabsahan token, lalu klik <strong>Simpan & Aktifkan Bot</strong>.
              </li>
            </ol>
          </div>

          {/* Fitur Terintegrasi Bot Telegram */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px'
          }}>
            <div style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                📄 Kirim File PDF BKU
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Kirim dokumen PDF BKU ke chat bot. Sistem mengekstrak transaksi langsung ke database SQLite.
              </div>
            </div>

            <div style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                📊 Perintah /rekap & /riwayat
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Ketik /rekap di Telegram untuk cek saldo kas akhir, atau /riwayat untuk 5 transaksi terakhir.
              </div>
            </div>

            <div style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                🗑️ Privasi & Auto-Delete
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                File fisik PDF di server otomatis dihapus setelah baris transaksi berhasil diekstrak.
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '14px 24px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 0, 0, 0.15)'
        }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
            Token tersimpan aman di database lokal dan file <code style={{ color: '#94a3b8' }}>.env</code>.
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{
              padding: '7px 16px',
              fontSize: '12.5px',
              borderRadius: '8px'
            }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
