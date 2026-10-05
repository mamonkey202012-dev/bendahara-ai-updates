import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, AlertTriangle, Loader2, Trash2, Database, Send } from 'lucide-react';
import { uploadPdfFile } from './uploadApi';

export default function DirectUploadSection({ onUploadSuccess, onOpenTelegram, telegramStatus }) {
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setFeedback({
        type: 'error',
        message: 'Mohon unggah file dengan format PDF.'
      });
      return;
    }

    setIsUploading(true);
    setFeedback(null);

    try {
      const res = await uploadPdfFile(file);
      if (res.success) {
        setFeedback({
          type: 'success',
          message: `✅ Berhasil! Dokumen "${res.filename}" diproses. ${res.inserted || 0} baris belanja baru ditambahkan, ${res.updated || 0} baris diperbaiki. File PDF telah otomatis dihapus.`
        });
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        setFeedback({
          type: 'warning',
          message: res.warning || res.error || 'File terbaca, namun format baris BKU tidak cocok.'
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: `Gagal memproses file: ${err.message}`
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="glass-card" style={{ padding: '22px 24px', margin: '20px 0' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Description */}
        <div style={{ maxWidth: '640px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
            Unggah Dokumen PDF Buku Kas Baru
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Pilih file PDF BKU dari laptop Anda atau kirim lewat bot Telegram. Sistem otomatis mengekstrak seluruh baris belanja, mencegah data tertumpuk ganda, dan menghapus file PDF fisik setelah data tersimpan di SQLite.
          </p>
        </div>

        {/* Upload Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input
            type="file"
            accept=".pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="btn btn-primary"
            style={{ padding: '10px 18px', fontSize: '13.5px' }}
          >
            {isUploading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Mengekstrak Transaksi & Menghapus PDF...</span>
              </>
            ) : (
              <>
                <UploadCloud size={16} />
                <span>Pilih File PDF dari Laptop</span>
              </>
            )}
          </button>

          {onOpenTelegram && (
            <button
              type="button"
              onClick={onOpenTelegram}
              className="btn btn-secondary"
              style={{
                padding: '10px 15px',
                fontSize: '13px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                background: telegramStatus?.has_token ? 'rgba(42, 171, 238, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                color: telegramStatus?.has_token ? '#38bdf8' : 'var(--text-secondary)',
                border: telegramStatus?.has_token ? '1px solid rgba(42, 171, 238, 0.35)' : '1px solid var(--border-subtle)',
                fontWeight: 600
              }}
              title="Konfigurasi token API Bot Telegram"
            >
              <Send size={14} color={telegramStatus?.has_token ? '#38bdf8' : 'currentColor'} />
              <span>{telegramStatus?.has_token ? (telegramStatus.bot_info?.username ? `@${telegramStatus.bot_info.username}` : 'Bot Aktif') : 'Kirim via Telegram'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Feature Pills */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginTop: '14px',
        fontSize: '12px',
        color: 'var(--text-muted)',
        flexWrap: 'wrap'
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Trash2 size={13} style={{ color: 'var(--expense)' }} />
          <span>File PDF otomatis dihapus setelah diproses</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Database size={13} style={{ color: 'var(--income)' }} />
          <span>Pencegahan duplikasi data tertumpuk aktif</span>
        </span>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div style={{
          marginTop: '16px',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: feedback.type === 'success' ? 'var(--income-bg)' : (feedback.type === 'warning' ? 'rgba(245, 158, 11, 0.12)' : 'var(--expense-bg)'),
          border: `1px solid ${feedback.type === 'success' ? 'var(--income-border)' : (feedback.type === 'warning' ? 'rgba(245, 158, 11, 0.3)' : 'var(--expense-border)')}`,
          color: feedback.type === 'success' ? 'var(--income)' : (feedback.type === 'warning' ? '#f59e0b' : 'var(--expense)')
        }}>
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
