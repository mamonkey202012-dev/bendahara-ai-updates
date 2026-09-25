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

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            SUBTOTAL BELANJA
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--expense)', marginTop: '2px' }}>
            {formatRupiah(currentViewStats.totalPengeluaran)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {currentViewStats.count} Transaksi Tercatat
          </div>
        </div>
      </div>

      {/* Quick Tax Metrics Badges */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
        fontSize: '12.5px'
      }}>
        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Aturan Pajak Terpetakan:</span>
        <span style={{
          background: 'rgba(16, 185, 129, 0.12)',
          color: '#10b981',
          padding: '4px 10px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPN: {currentViewStats.ppn} Transaksi
        </span>
        <span style={{
          background: 'rgba(56, 189, 248, 0.12)',
          color: '#38bdf8',
          padding: '4px 10px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 21: {currentViewStats.pph21} Transaksi
        </span>
        <span style={{
          background: 'rgba(245, 158, 11, 0.12)',
          color: '#f59e0b',
          padding: '4px 10px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 23: {currentViewStats.pph23} Transaksi
        </span>
        <span style={{
          background: 'rgba(168, 85, 247, 0.12)',
          color: '#c084fc',
          padding: '4px 10px',
          borderRadius: '6px',
          fontWeight: 700
        }}>
          PPh 4: {currentViewStats.pph4} Transaksi
        </span>
      </div>
    </div>
  );
}
