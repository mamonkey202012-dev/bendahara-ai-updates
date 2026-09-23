import React from 'react';
import { ArrowUpRight, FileSpreadsheet, Calculator, Database } from 'lucide-react';
import { formatRupiah } from '../services/api';

export default function SummaryCards({ summary }) {
  const s = summary || {
    total_transaksi: 0,
    total_pengeluaran: 0,
    rata_rata_pengeluaran: 0
  };

  const avg = s.rata_rata_pengeluaran || (s.total_transaksi > 0 ? (s.total_pengeluaran / s.total_transaksi) : 0);

  const cards = [
    {
      title: "Total Pengeluaran",
      value: formatRupiah(s.total_pengeluaran),
      subtext: "Total belanja & operasional riil",
      trend: "Belanja Kas",
      color: "var(--expense)",
      bg: "var(--expense-bg)",
      icon: <ArrowUpRight size={20} />
    },
    {
      title: "Jumlah Transaksi Belanja",
      value: `${s.total_transaksi} Transaksi`,
      subtext: "Baris belanja terverifikasi",
      trend: "Tercatat",
      color: "var(--accent-primary)",
      bg: "rgba(99, 102, 241, 0.12)",
      icon: <FileSpreadsheet size={20} />
    },
    {
      title: "Rata-rata Belanja",
      value: formatRupiah(avg),
      subtext: "Nominal per item transaksi",
      trend: "Rata-rata",
      color: "var(--balance)",
      bg: "var(--balance-bg)",
      icon: <Calculator size={20} />
    },
    {
      title: "Penyimpanan Database",
      value: "SQLite Lokal",
      subtext: "Data tersimpan otomatis & aman",
      trend: "Real-time",
      color: "var(--income)",
      bg: "var(--income-bg)",
      icon: <Database size={20} />
    }
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: '20px',
      margin: '24px 0'
    }}>
      {cards.map((c, i) => (
        <div key={i} className="glass-card" style={{
          padding: '22px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Accent Line */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '4px',
            height: '100%',
            backgroundColor: c.color
          }} />

          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <span style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              {c.title}
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.bg,
              color: c.color
            }}>
              {c.icon}
            </div>
          </div>

          {/* Value */}
          <div style={{
            fontSize: '24px',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: c.color,
            marginBottom: '6px',
            fontFeatureSettings: '"tnum"'
          }}>
            {c.value}
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: 'var(--text-muted)'
          }}>
            <span>{c.subtext}</span>
            <span style={{ color: c.color, fontWeight: 600 }}>{c.trend}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
