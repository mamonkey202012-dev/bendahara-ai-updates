import React from 'react';
import { formatRupiah } from '../../../services/api';

/**
 * Kartu Statistik dan Subtotal Belanja Aktif
 */
export default function LaporanStats({
  activeMenuInfo = {},
  currentViewStats = {}
}) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: '20px 24px',
      marginBottom: '20px',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '16px',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '16px',
        marginBottom: '16px'
      }}>
        <div>
          <div style={{
            fontSize: '12px',
            fontWeight: 700,
            color: activeMenuInfo.color,
            textTransform: 'uppercase',
            letterSpacing: '0.04em'
          }}>
            {activeMenuInfo.subTitle}
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
            {activeMenuInfo.title}
          </h2>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap'
        }}>
          {/* Bruto */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.04em' }}>
              BELANJA BRUTO
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--expense)', marginTop: '2px' }}>
              {formatRupiah(currentViewStats.totalPengeluaran)}
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              {currentViewStats.count} Transaksi
            </div>
          </div>

          {/* Potongan Pajak */}
          <div style={{
            textAlign: 'right',
            paddingLeft: '16px',
            borderLeft: '1px dashed var(--border-subtle)'
          }}>
            <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 700, letterSpacing: '0.04em' }}>
              POTONGAN PAJAK
            </div>
            <div style={{
              fontSize: '20px',
              fontWeight: 800,
              color: (currentViewStats.totalPajak || 0) > 0 ? '#ef4444' : 'var(--text-muted)',
              marginTop: '2px'
            }}>
              {(currentViewStats.totalPajak || 0) > 0 ? `- ${formatRupiah(currentViewStats.totalPajak)}` : 'Rp 0'}
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              Total PPN & PPh Terhitung
            </div>
          </div>

          {/* Netto */}
          <div style={{
            textAlign: 'right',
            paddingLeft: '16px',
            borderLeft: '1px dashed var(--border-subtle)',
            background: 'rgba(16, 185, 129, 0.06)',
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 800, letterSpacing: '0.04em' }}>
              KAS DIBAYARKAN (NETTO)
            </div>
            <div style={{ fontSize: '22px', fontWeight: 900, color: '#10b981', marginTop: '2px' }}>
              {formatRupiah(currentViewStats.totalNetto ?? (currentViewStats.totalPengeluaran - (currentViewStats.totalPajak || 0)))}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Nilai Realisasi Kas SPJ
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tax Metrics Badges */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap',
        fontSize: '12px'
      }}>
        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Aturan Pajak Terpetakan:</span>
        <span style={{
          background: 'rgba(16, 185, 129, 0.12)',
          color: '#10b981',
          padding: '3px 9px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPN: {currentViewStats.ppn || 0}
        </span>
        <span style={{
          background: 'rgba(56, 189, 248, 0.12)',
          color: '#38bdf8',
          padding: '3px 9px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 21: {currentViewStats.pph21 || 0}
        </span>
        <span style={{
          background: 'rgba(234, 88, 12, 0.12)',
          color: '#ea580c',
          padding: '3px 9px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 22: {currentViewStats.pph22 || 0}
        </span>
        <span style={{
          background: 'rgba(245, 158, 11, 0.12)',
          color: '#f59e0b',
          padding: '3px 9px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 23: {currentViewStats.pph23 || 0}
        </span>
        <span style={{
          background: 'rgba(168, 85, 247, 0.12)',
          color: '#c084fc',
          padding: '3px 9px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 4(2): {currentViewStats.pph4 || 0}
        </span>
        <span style={{
          background: 'rgba(236, 72, 153, 0.12)',
          color: '#ec4899',
          padding: '3px 9px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PB1: {currentViewStats.pb1 || 0}
        </span>
      </div>
    </div>
  );
}
