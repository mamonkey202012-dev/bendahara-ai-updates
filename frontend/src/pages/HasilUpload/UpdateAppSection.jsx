import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  DownloadCloud, 
  Terminal, 
  ShieldCheck, 
  Database, 
  Server, 
  Layers, 
  Copy, 
  Check, 
  ArrowUpRight, 
  AlertCircle, 
  Cpu, 
  FileText,
  Clock,
  HardDrive
} from 'lucide-react';

export default function UpdateAppSection({ onRefreshData }) {
  const [versionData, setVersionData] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupResult, setBackupResult] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchVersionInfo = async () => {
    setIsChecking(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/version');
      if (res.ok) {
        const data = await res.json();
        setVersionData(data);
      } else {
        setErrorMsg("Gagal menghubungi server untuk pemeriksaan versi.");
      }
    } catch (err) {
      setErrorMsg("Koneksi ke backend gagal: " + err.message);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    fetchVersionInfo();
  }, []);

  const handleBackupNow = async () => {
    setIsBackingUp(true);
    setBackupResult(null);
    try {
      const res = await fetch('/api/system/backup', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setBackupResult(data);
      } else {
        alert("Gagal melakukan pencadangan: " + (data.message || "Terjadi kesalahan"));
      }
    } catch (err) {
      alert("Gagal melakukan backup: " + err.message);
    } finally {
      setIsBackingUp(false);
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const currentVer = versionData?.current_version || '2.1.0';
  const changelogs = versionData?.changelog || [
    {
      version: "2.1.0",
      date: "2026-10-08",
      title: "Pembaruan Terpadu & Multi-Tahun",
      changes: [
        "Penambahan Menu Pusat Update & Pembaruan Aplikasi di Dashboard",
        "Fitur 1-Click Backup Database sebelum pembaruan sistem",
        "Peningkatan isolasi nomor bukti multi-tahun di database SQLite",
        "Validasi perhitungan pajak real-time"
      ]
    },
    {
      version: "2.0.0",
      date: "2026-09-26",
      title: "Manajemen Lisensi Kriptografis & Multi-Platform",
      changes: [
        "Aktivasi lisensi berbasis Hardware Machine ID & HMAC-SHA256",
        "Dukungan Server Windows, Linux, dan Docker Container",
        "Integrasi Bot Telegram terpusat"
      ]
    }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Hero Header Card */}
      <div className="glass-card" style={{
        padding: '28px',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.25)',
        boxShadow: '0 10px 30px -10px rgba(79, 70, 229, 0.2)'
      }}>
        {/* Ambient Top Right Glow */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, rgba(6, 182, 212, 0) 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          position: 'relative',
          zIndex: 1
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 16px rgba(79, 70, 229, 0.4)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <Sparkles size={28} />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  Pusat Pembaruan Aplikasi (App Update Center)
                </h2>
                <span style={{
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#34d399',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  padding: '2px 10px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <CheckCircle2 size={12} />
                  v{currentVer} (Rilis Stabil)
                </span>
              </div>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                Kelola versi sistem, lakukan pencadangan data instan, dan perbarui kode aplikasi tanpa risiko kehilangan data.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleBackupNow}
              disabled={isBackingUp}
              className="btn btn-secondary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                fontSize: '13px',
                fontWeight: 600,
                background: 'rgba(59, 130, 246, 0.12)',
                color: '#60a5fa',
                border: '1px solid rgba(59, 130, 246, 0.35)'
              }}
              title="Cadangkan database SQLite & konfigurasi sekarang"
            >
              <Database size={15} />
              <span>{isBackingUp ? 'Mencadangkan...' : '💾 Backup Database'}</span>
            </button>

            <button
              type="button"
              onClick={fetchVersionInfo}
              disabled={isChecking}
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '13px',
                fontWeight: 700
              }}
            >
              <RefreshCw size={15} className={isChecking ? 'animate-spin' : ''} />
              <span>{isChecking ? 'Memeriksa...' : 'Periksa Update'}</span>
            </button>
          </div>
        </div>

        {/* Backup Success Notification Banner */}
        {backupResult && (
          <div style={{
            marginTop: '18px',
            padding: '14px 18px',
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            animation: 'fadeIn 0.25s ease'
          }}>
            <CheckCircle2 size={18} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ flex: 1, fontSize: '13px' }}>
              <div style={{ fontWeight: 700, color: '#10b981', marginBottom: '2px' }}>
                ✅ {backupResult.message}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                Lokasi: <code style={{ color: '#38bdf8' }}>{backupResult.backup_folder}</code>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '11.5px', marginTop: '4px' }}>
                File yang diamankan: {backupResult.files?.join(', ') || 'bendahara.db, laporan_referensi.db'}
              </div>
            </div>
            <button
              onClick={() => setBackupResult(null)}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}
            >
              ✕
            </button>
          </div>
        )}

        {errorMsg && (
          <div style={{
            marginTop: '18px',
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#f87171',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Grid: 3 Update Methods + System Specs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '20px'
      }}>
        {/* Method 1: 1-Click Windows Updater */}
        <div className="glass-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8'
            }}>
              <DownloadCloud size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Metode 1: Updater Otomatis Windows
              </h3>
              <span style={{ fontSize: '11.5px', color: '#38bdf8', fontWeight: 600 }}>Direkomendasikan untuk Pengguna Windows</span>
            </div>
          </div>

          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 14px' }}>
            Script ini akan secara otomatis membuat cadangan database, menarik kode versi terbaru, mengupdate library Python, dan mengompilasi frontend.
          </p>

          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '10px 12px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px'
          }}>
            <code style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 700 }}>UPDATE_APLIKASI.bat</code>
            <button
              type="button"
              onClick={() => copyToClipboard('UPDATE_APLIKASI.bat', 'win_bat')}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              {copiedKey === 'win_bat' ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
              <span>{copiedKey === 'win_bat' ? 'Disalin' : 'Salin Nama'}</span>
            </button>
          </div>

          <div style={{ marginTop: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>
            💡 Cukup klik ganda file <strong style={{ color: 'var(--text-primary)' }}>UPDATE_APLIKASI.bat</strong> di folder utama aplikasi.
          </div>
        </div>

        {/* Method 2: Git & NPM Terminal Update */}
        <div className="glass-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'rgba(168, 85, 247, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#c084fc'
            }}>
              <Terminal size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Metode 2: Terminal / Git CLI
              </h3>
              <span style={{ fontSize: '11.5px', color: '#c084fc', fontWeight: 600 }}>Untuk Developer & Linux / Mac Server</span>
            </div>
          </div>

          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 14px' }}>
            Perintah standar untuk memperbarui repository secara manual dari command prompt atau terminal.
          </p>

          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '10px 12px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px'
          }}>
            <code style={{ fontSize: '11px', color: '#a5b4fc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              git pull && pip install -r backend/requirements.txt...
            </code>
            <button
              type="button"
              onClick={() => copyToClipboard('git pull && pip install -r backend/requirements.txt && cd frontend && npm install && npm run build', 'git_cmd')}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
            >
              {copiedKey === 'git_cmd' ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
              <span>{copiedKey === 'git_cmd' ? 'Tersalin!' : 'Salin Perintah'}</span>
            </button>
          </div>

          <div style={{ marginTop: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>
            ⚡ Jalankan di PowerShell, Command Prompt, atau Terminal Linux.
          </div>
        </div>

        {/* Method 3: Docker Deployment */}
        <div className="glass-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399'
            }}>
              <Server size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Metode 3: Docker Container
              </h3>
              <span style={{ fontSize: '11.5px', color: '#34d399', fontWeight: 600 }}>Untuk Server VPS / Cloud Deployment</span>
            </div>
          </div>

          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 14px' }}>
            Tarik image container terbaru dan restart container secara otomatis tanpa downtime yang lama.
          </p>

          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '10px 12px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px'
          }}>
            <code style={{ fontSize: '11px', color: '#6ee7b7' }}>docker compose pull && docker compose up -d</code>
            <button
              type="button"
              onClick={() => copyToClipboard('docker compose pull && docker compose up -d --build', 'docker_cmd')}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
            >
              {copiedKey === 'docker_cmd' ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
              <span>{copiedKey === 'docker_cmd' ? 'Tersalin!' : 'Salin Perintah'}</span>
            </button>
          </div>

          <div style={{ marginTop: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>
            🐳 Data volume SQLite tetap aman di folder persistent volume.
          </div>
        </div>
      </div>

      {/* Two Column Section: System Specs & Changelog History */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px'
      }}>
        {/* Left: System Environment & Architecture Specs */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            <Cpu size={18} color="#818cf8" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Informasi Lingkungan & Arsitektur
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Sistem Operasi Server:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{versionData?.system_info?.os || 'Windows 10 / 11 64-bit'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Python Runtime:</span>
              <strong style={{ color: 'var(--text-primary)' }}>Python {versionData?.system_info?.python_version || '3.11+'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Frontend Engine:</span>
              <strong style={{ color: 'var(--text-primary)' }}>React + Vite SPA</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Database Engine:</span>
              <strong style={{ color: 'var(--text-primary)' }}>SQLite3 (Dual Isolated Engines)</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Kriptografi Lisensi:</span>
              <strong style={{ color: '#34d399' }}>HMAC-SHA256 (Hardware Machine ID)</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Terakhir Diperiksa:</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{versionData?.last_checked || 'Hari ini'}</span>
            </div>
          </div>

          <div style={{
            marginTop: '20px',
            padding: '12px 14px',
            borderRadius: '8px',
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <ShieldCheck size={18} color="#818cf8" />
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Sistem telah terisolasi aman dan bebas dari modifikasi file transaksi manual.
            </div>
          </div>
        </div>

        {/* Right: Release Changelog Timeline */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            <Clock size={18} color="#06b6d4" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Catatan Rilis & Riwayat Pembaruan
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {changelogs.map((log, index) => (
              <div key={index} style={{
                position: 'relative',
                paddingLeft: '20px',
                borderLeft: index === 0 ? '2px solid #6366f1' : '2px solid var(--border-subtle)'
              }}>
                {/* Dot */}
                <div style={{
                  position: 'absolute',
                  left: '-6px',
                  top: '2px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: index === 0 ? '#6366f1' : 'var(--text-muted)',
                  boxShadow: index === 0 ? '0 0 8px #6366f1' : 'none'
                }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '13.5px', color: index === 0 ? '#a5b4fc' : 'var(--text-primary)' }}>
                    Versi {log.version}
                  </strong>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    &bull; {log.date}
                  </span>
                  {index === 0 && (
                    <span style={{
                      background: 'rgba(99, 102, 241, 0.2)',
                      color: '#a5b4fc',
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '1px 6px',
                      borderRadius: '4px'
                    }}>
                      Aktif Saat Ini
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {log.title}
                </div>

                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                  {log.changes.map((item, cIdx) => (
                    <li key={cIdx}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
