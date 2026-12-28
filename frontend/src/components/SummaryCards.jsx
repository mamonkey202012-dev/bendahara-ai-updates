import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Receipt, Calculator, Layers, Database } from 'lucide-react';
import { formatRupiah } from '../services/api';

export default function SummaryCards({ summary, metrics }) {
  const s = summary || {
    total_transaksi: 0,
    total_pengeluaran: 0,
    total_penerimaan: 0,
    rata_rata_pengeluaran: 0
  };

  const m = metrics || {
    uniqueBukti: 0,
    uniqueRekening: 0,
    uniqueKegiatan: 0,
    maxTx: 0,
    docCount: 0,
    hasIncome: false,
  };

  const avg = s.rata_rata_pengeluaran || (s.total_transaksi > 0 ? s.total_pengeluaran / s.total_transaksi : 0);

  const cells = [
    {
      label: 'Total Pengeluaran',
      value: formatRupiah(s.total_pengeluaran || 0),
      sub: m.maxTx > 0 ? `Tertinggi ${formatRupiah(m.maxTx)}` : 'Belum ada belanja',
      color: 'var(--expense)',
      icon: <ArrowUpRight size={13} />,
    },
    {
      label: 'Total Penerimaan',
      value: formatRupiah(s.total_penerimaan || 0),
      sub: (s.total_penerimaan || 0) > 0
        ? `Selisih ${formatRupiah((s.total_penerimaan || 0) - (s.total_pengeluaran || 0))}`
        : 'Baris belanja operasional',
      color: (s.total_penerimaan || 0) > 0 ? 'var(--income)' : 'var(--text-secondary)',
      icon: <ArrowDownLeft size={13} />,
    },
    {
      label: 'Transaksi / Bukti',
      value: `${s.total_transaksi} baris`,
      sub: `${m.uniqueBukti} no. bukti unik`,
      color: 'var(--accent-primary)',
      icon: <Receipt size={13} />,
    },
    {
      label: 'Rata-rata Belanja',
      value: formatRupiah(avg),
      sub: 'Nominal per baris transaksi',
      color: 'var(--balance)',
      icon: <Calculator size={13} />,
    },
    {
      label: 'Rekening / Kegiatan',
      value: `${m.uniqueRekening} rek`,
      sub: `${m.uniqueKegiatan} kode kegiatan aktif`,
      color: '#f59e0b',
      icon: <Layers size={13} />,
    },
    {
      label: 'Dokumen & Storage',
      value: `${m.docCount} PDF`,
      sub: 'SQLite Lokal · Anti-duplikat',
      color: 'var(--income)',
      icon: <Database size={13} />,
    },
  ];

  return (
    <div className="erp-kpi-strip" role="region" aria-label="Ringkasan Keuangan BKU">
      {cells.map((c, idx) => (
        <div key={idx} className="erp-kpi-cell">
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: c.color,
            opacity: 0.78,
          }} />
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
            marginBottom: '3px',
          }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {c.label}
            </span>
            <span style={{ color: c.color, display: 'inline-flex', flexShrink: 0, opacity: 0.9 }}>
              {c.icon}
            </span>
          </div>
          <div
            className="erp-mono"
            style={{
              fontSize: '15.5px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: c.color,
              lineHeight: 1.25,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={c.value}
          >
            {c.value}
          </div>
          <div style={{
            fontSize: '10.5px',
            color: 'var(--text-secondary)',
            marginTop: '2px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          title={c.sub}
          >
            {c.sub}
          </div>
        </div>
      ))}
    </div>
  );
}
