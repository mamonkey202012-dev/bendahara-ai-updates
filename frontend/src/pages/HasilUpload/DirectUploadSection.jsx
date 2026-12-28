import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, AlertTriangle, Loader2, X, Send, Database, Trash2 } from 'lucide-react';
import { uploadPdfFile } from './uploadApi';

export default function DirectUploadSection({ onUploadSuccess, onOpenTelegram, telegramStatus, compact = false }) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const fileInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setFeedback({ type: 'error', message: 'Mohon unggah file dengan format PDF (.pdf).' });
      return;
    }

    setIsUploading(true);
    setFeedback(null);
    try {
      const res = await uploadPdfFile(file);
      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Dokumen "${res.filename}" diproses: ${res.inserted || 0} baris baru, ${res.updated || 0} diperbaiki. File PDF otomatis dihapus.`
        });
        if (onUploadSuccess) onUploadSuccess();
      } else {
        setFeedback({
          type: 'warning',
          message: res.warning || res.error || 'File terbaca, namun format baris BKU tidak cocok.'
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: `Gagal memproses file: ${err.message}` });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e) => processFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  if (compact) {
    return (
      <>
        <input
          type="file"
          accept=".pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className="erp-btn-xs erp-btn-primary-xs"
            style={{
              height: '30px',
              padding: '0 12px',
              outline: isDragging ? '2px dashed #38bdf8' : 'none',
            }}
            title="Klik atau seret file PDF BKU ke tombol ini (file fisik otomatis dihapus setelah diproses)"
          >
            {isUploading ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Mengekstrak PDF...</span>
              </>
            ) : (
              <>
                <UploadCloud size={13} />
                <span>Upload PDF BKU</span>
              </>
            )}
          </button>

          {onOpenTelegram && (
            <button
              type="button"
              onClick={onOpenTelegram}
              className="erp-btn-xs"
              style={{
                height: '30px',
                background: telegramStatus?.has_token ? 'rgba(42, 171, 238, 0.12)' : undefined,
                color: telegramStatus?.has_token ? '#0ea5e9' : undefined,
                borderColor: telegramStatus?.has_token ? 'rgba(42, 171, 238, 0.35)' : undefined,
              }}
              title="Konfigurasi Bot Telegram untuk impor PDF otomatis"
            >
              <Send size={12} />
              <span>
                {telegramStatus?.has_token
                  ? telegramStatus.bot_info?.username
                    ? `@${telegramStatus.bot_info.username}`
                    : 'Bot Aktif'
                  : 'Bot Telegram'}
              </span>
            </button>
          )}
        </div>

        {feedback && (
          <div
            style={{
              position: 'fixed',
              bottom: '18px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 9998,
              maxWidth: '92vw',
              padding: '9px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: 'var(--shadow-lg)',
              background:
                feedback.type === 'success'
                  ? '#064e3b'
                  : feedback.type === 'warning'
                    ? '#451a03'
                    : '#4c0519',
              border: `1px solid ${
                feedback.type === 'success'
                  ? 'rgba(16, 185, 129, 0.5)'
                  : feedback.type === 'warning'
                    ? 'rgba(245, 158, 11, 0.5)'
                    : 'rgba(244, 63, 94, 0.5)'
              }`,
              color: '#f8fafc',
            }}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 size={15} color="#34d399" />
            ) : (
              <AlertTriangle size={15} color={feedback.type === 'warning' ? '#fbbf24' : '#fb7185'} />
            )}
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              style={{
                background: 'none',
                border: 'none',
                color: '#cbd5e1',
                cursor: 'pointer',
                display: 'inline-flex',
                marginLeft: '4px',
              }}
            >
              <X size={13} />
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className="erp-panel"
      style={{ padding: '14px 16px', marginBottom: '10px' }}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Unggah Dokumen PDF Buku Kas Baru
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Trash2 size={11} style={{ color: 'var(--expense)' }} /> Auto-hapus PDF fisik
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Database size={11} style={{ color: 'var(--income)' }} /> Anti-duplikat SQLite
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input type="file" accept=".pdf" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="erp-btn-xs erp-btn-primary-xs"
            style={{ height: '32px', padding: '0 14px' }}
          >
            {isUploading ? <Loader2 size={13} className="animate-spin" /> : <UploadCloud size={13} />}
            <span>{isUploading ? 'Memproses PDF...' : 'Pilih File PDF'}</span>
          </button>
        </div>
      </div>
      {feedback && (
        <div style={{
          marginTop: '10px',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: feedback.type === 'success' ? 'var(--income-bg)' : feedback.type === 'warning' ? 'rgba(245, 158, 11, 0.12)' : 'var(--expense-bg)',
          color: feedback.type === 'success' ? 'var(--income)' : feedback.type === 'warning' ? '#f59e0b' : 'var(--expense)',
        }}>
          {feedback.type === 'success' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
