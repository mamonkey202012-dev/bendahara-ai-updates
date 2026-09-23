import React from 'react';
import { FileText, CheckCircle2, Trash2 } from 'lucide-react';
import { formatRupiah } from '../../services/api';

export default function DocumentHistory({ files }) {
  if (!files || files.length === 0) {
    return (
      <div className="glass-card" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <FileText size={32} style={{ marginBottom: '8px', color: 'var(--text-secondary)' }} />
        <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Belum ada riwayat dokumen
        </div>
        <div style={{ fontSize: '12.5px', marginTop: '4px' }}>
          Unggah dokumen PDF BKU untuk mulai mencatat transaksi.
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
        Daftar Dokumen Yang Telah Diproses ke Database
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
        Semua baris belanja di bawah ini telah berhasil disimpan permanen di SQLite. Berkas fisik PDF telah dibersihkan otomatis dari penyimpanan lokal demi efisiensi.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {files.map((file, idx) => (
          <div key={idx} style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(99, 102, 241, 0.12)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FileText size={18} />
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {file.name}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {file.total_rows ? `${file.total_rows} baris transaksi tersimpan` : 'Dokumen terproses'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {file.total_pengeluaran ? (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Belanja</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--expense)', fontFamily: "'JetBrains Mono', monospace" }}>
                    {formatRupiah(file.total_pengeluaran)}
                  </div>
                </div>
              ) : null}

              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '11.5px',
                fontWeight: 600,
                backgroundColor: 'var(--income-bg)',
                color: 'var(--income)',
                border: '1px solid var(--income-border)'
              }}>
                <CheckCircle2 size={13} />
                <span>Tersimpan di SQLite</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
