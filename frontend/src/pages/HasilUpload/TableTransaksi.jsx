import React from 'react';
import { formatRupiah } from '../../services/api';

export default function TableTransaksi({ transactions, totalAll }) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="glass-card" style={{
        padding: '60px 20px',
        textAlign: 'center',
        color: 'var(--text-muted)'
      }}>
        <div style={{ fontSize: '36px', marginBottom: '10px' }}>🔍</div>
        <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Tidak ada baris belanja yang sesuai
        </div>
        <div style={{ fontSize: '13px', marginTop: '6px' }}>
          Gunakan kata kunci pencarian yang lain untuk menemukan data pengeluaran.
        </div>
      </div>
    );
  }

  // Calculate cumulative sum of pengeluaran
  const sumOut = transactions.reduce((acc, t) => acc + (t.pengeluaran || 0), 0);

  return (
    <div className="glass-card" style={{ overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          textAlign: 'left',
          fontSize: '13px'
        }}>
          <thead>
            <tr style={{
              backgroundColor: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border-subtle)'
            }}>
              <th style={{ padding: '14px 16px', width: '50px', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>No</th>
              <th style={{ padding: '14px 16px', width: '110px', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>Tanggal</th>
              <th style={{ padding: '14px 16px', width: '110px', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>Kode Kegiatan</th>
              <th style={{ padding: '14px 16px', width: '170px', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>Kode Rekening</th>
              <th style={{ padding: '14px 16px', width: '95px', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>No. Bukti</th>
              <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>Uraian Belanja</th>
              <th style={{ padding: '14px 16px', width: '150px', textAlign: 'right', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>Pengeluaran (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((item, idx) => (
              <tr key={item.id || idx} style={{
                borderBottom: '1px solid var(--border-subtle)',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.04)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <td style={{ padding: '13px 16px', color: 'var(--text-muted)', fontSize: '11px' }}>
                  #{idx + 1}
                </td>
                <td style={{ padding: '13px 16px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{item.tanggal || '-'}</span>
                    {(item.tahun || (item.tanggal && item.tanggal.match(/\b(20\d{2}|19\d{2})\b/)?.[1])) && (
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '1px 5px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(99, 102, 241, 0.12)',
                        color: '#a5b4fc',
                        border: '1px solid rgba(99, 102, 241, 0.25)'
                      }}>
                        {item.tahun || item.tanggal.match(/\b(20\d{2}|19\d{2})\b/)[1]}
                      </span>
                    )}
                  </div>
                </td>
                <td style={{ padding: '13px 16px' }}>
                  {item.kode_kegiatan ? (
                    <span style={{
                      display: 'inline-block',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '11px',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)'
                    }}>
                      {item.kode_kegiatan}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                  )}
                </td>
                <td style={{ padding: '13px 16px' }}>
                  {item.kode_rekening ? (
                    <span style={{
                      display: 'inline-block',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '11px',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)'
                    }}>
                      {item.kode_rekening}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                  )}
                </td>
                <td style={{ padding: '13px 16px' }}>
                  {item.no_bukti ? (
                    <span style={{
                      display: 'inline-block',
                      fontWeight: 700,
                      fontSize: '11px',
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(99, 102, 241, 0.15)',
                      color: '#a5b4fc',
                      border: '1px solid rgba(99, 102, 241, 0.3)'
                    }}>
                      {item.no_bukti}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                  )}
                </td>
                <td style={{ padding: '13px 16px', lineHeight: 1.45 }}>
                  {item.uraian || '-'}
                </td>
                <td style={{
                  padding: '13px 16px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  color: 'var(--expense)'
                }}>
                  {formatRupiah(item.pengeluaran || 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Table Footer with Total Pengeluaran */}
      <div style={{
        padding: '14px 20px',
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        fontSize: '12.5px',
        color: 'var(--text-secondary)'
      }}>
        <span>
          Total Baris Belanja: <b>{transactions.length}</b> ({transactions.length === totalAll ? 'Semua Baris Belanja' : `Filter aktif dari ${totalAll} baris`})
        </span>
        <div style={{
          display: 'flex',
          gap: '24px',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '14px'
        }}>
          <span>Total Pengeluaran: <b style={{ color: 'var(--expense)' }}>{formatRupiah(sumOut)}</b></span>
        </div>
      </div>
    </div>
  );
}
