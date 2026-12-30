import React from 'react';
import {
  PieChart,
  CreditCard,
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  FileSpreadsheet,
  FileText,
  BarChart3,
  Package,
  Wallet,
  ArrowDown,
  Scale,
  ExternalLink
} from 'lucide-react';
import { formatQtyDisplay, formatRpDisplay } from './rekapitulasiPersediaanEngine';

const NAV_GROUPS = [
  {
    title: 'RINGKASAN',
    items: [
      { id: 'dashboard', label: 'Dashboard & Alur', icon: PieChart, activeBlue: true }
    ]
  },
  {
    title: 'TAHAP 1–2: DATA MASTER',
    items: [
      { id: 'profil', label: 'Profil & Pejabat', step: '1', badgeBg: '#334155' },
      { id: 'master', label: 'Barang & Saldo Awal', step: '2', badgeBg: '#334155' }
    ]
  },
  {
    title: 'TAHAP 3–4: TRANSAKSI',
    items: [
      { id: 'penerimaan', label: 'Penerimaan (Masuk)', step: '3', badgeBg: '#059669' },
      { id: 'pengeluaran', label: 'Pengeluaran (Keluar)', step: '4', badgeBg: '#d97706' }
    ]
  },
  {
    title: 'TAHAP 5–6: OUTPUT LAPORAN',
    items: [
      { id: 'kartu', label: 'Kartu Persediaan', icon: CreditCard },
      { id: 'rekapitulasi', label: 'Rekapitulasi Sisa Stok', icon: FileSpreadsheet },
      { id: 'gabungan', label: 'Gabungan BOSP', icon: Layers },
      { id: 'berita_acara', label: 'Berita Acara (A4)', icon: FileText },
      { id: 'akumulasi', label: 'Rekap Bln 1–12', icon: BarChart3 }
    ]
  }
];

export function PersediaanSidebarLayout({ activeTab, onSelectTab, penerimaanCount = 0, pengeluaranCount = 0, children }) {
  return (
    <div className="pers-shell">
      <aside className="pers-sidebar no-print" aria-label="Navigasi Alur Persediaan">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.title} className="pers-nav-group">
            <div className="pers-nav-group-title">{grp.title}</div>
            {grp.items.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;
              const count = item.id === 'penerimaan' ? penerimaanCount : item.id === 'pengeluaran' ? pengeluaranCount : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`pers-nav-item ${isActive ? 'is-active' : ''}`}
                >
                  <span className="pers-nav-left">
                    {item.step ? (
                      <span
                        className="pers-step-dot"
                        style={{ background: isActive ? 'rgba(255,255,255,0.22)' : item.badgeBg }}
                      >
                        {item.step}
                      </span>
                    ) : Icon ? (
                      <Icon size={15} className="pers-nav-icon" />
                    ) : null}
                    <span className="pers-nav-label">{item.label}</span>
                  </span>
                  {count !== null && (
                    <span className={`pers-nav-count ${isActive ? 'is-active' : ''}`}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </aside>

      <section className="pers-main">
        {children}
      </section>
    </div>
  );
}

const WORKFLOW_STEPS = [
  { num: '1', bg: '#0f172a', title: 'Profil & Pejabat', desc: 'Identitas sekolah & tanda tangan BA.', target: 'profil' },
  { num: '2', bg: '#334155', title: 'Master & Saldo Awal', desc: 'Daftar barang unik & sisa TW lalu.', target: 'master' },
  { num: '3', bg: '#059669', title: 'Penerimaan', desc: 'Input PO, BAST & barang masuk.', target: 'penerimaan' },
  { num: '4', bg: '#d97706', title: 'Pengeluaran', desc: 'Catat pemakaian (anti stok minus).', target: 'pengeluaran' },
  { num: '5', bg: '#4f46e5', title: 'Kartu & Rekap', desc: 'Otomatis dari mutasi transaksi.', target: 'rekapitulasi' },
  { num: '6', bg: '#2563eb', title: 'Berita Acara', desc: 'Rekonsiliasi & cetak siap A4.', target: 'berita_acara' }
];

export function PersediaanDashboardView({ rekapData, onNavigateTab }) {
  const gt = rekapData?.grandTotal || {};
  const pm = rekapData?.periodMeta || {};
  const totalJenis = rekapData?.totalItemRows || 0;

  // Flatten active snapshot rows across categories
  const snapshotRows = (rekapData?.groups || []).flatMap((grp) =>
    (grp.rows || []).map((row) => ({
      ...row,
      nama_kategori: grp.nama_kategori
    }))
  );

  const fmtRp = (v) => {
    const n = Math.round(Number(v) || 0);
    return `Rp ${n.toLocaleString('id-ID')}`;
  };

  const kpis = [
    {
      label: 'Total Jenis Barang',
      value: String(totalJenis),
      sub: 'Master Item Aktif',
      color: '#0f172a',
      iconBg: '#eff6ff',
      iconColor: '#2563eb',
      icon: Package
    },
    {
      label: 'Nilai Saldo Awal',
      value: fmtRp(gt.saldoHarga),
      sub: `Carry-over ${pm.saldoLabel?.replace(/^Saldo\s*/i, '') || 'periode lalu'}`,
      color: '#0f172a',
      iconBg: '#eef2ff',
      iconColor: '#4f46e5',
      icon: Wallet
    },
    {
      label: 'Total Penerimaan',
      value: fmtRp(gt.beliHarga),
      sub: `Pembelian ${pm.activeLabel || 'periode aktif'}`,
      color: '#059669',
      iconBg: '#ecfdf5',
      iconColor: '#059669',
      icon: ArrowDown
    },
    {
      label: 'Nilai Sisa Akhir',
      value: fmtRp(gt.sisaHarga),
      sub: 'Masuk ke Berita Acara',
      color: '#2563eb',
      iconBg: '#fffbeb',
      iconColor: '#d97706',
      icon: Scale
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 4 KPI Summary Cards */}
      <div className="pers-kpi-grid">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="pers-kpi-card">
              <div style={{ minWidth: 0 }}>
                <div className="pers-kpi-label">{k.label}</div>
                <div className="pers-kpi-value" style={{ color: k.color }}>{k.value}</div>
                <div className="pers-kpi-sub">{k.sub}</div>
              </div>
              <div className="pers-kpi-icon" style={{ background: k.iconBg, color: k.iconColor }}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 6-Step Workflow Card */}
      <div className="pers-white-card" style={{ padding: '20px 22px' }}>
        <div style={{ marginBottom: '14px' }}>
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
            Alur Pengisian Wajib (Pengganti 11 Sheet Excel)
          </h2>
          <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '3px' }}>
            Klik setiap langkah di bawah untuk menjalankan alur input-proses-output secara berurutan.
          </div>
        </div>

        <div className="pers-steps-grid">
          {WORKFLOW_STEPS.map((st) => (
            <button
              key={st.num}
              type="button"
              onClick={() => onNavigateTab(st.target)}
              className="pers-step-card"
            >
              <span className="pers-step-circle" style={{ background: st.bg }}>
                {st.num}
              </span>
              <div className="pers-step-title">{st.title}</div>
              <div className="pers-step-desc">{st.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Snapshot Sisa Stok Table */}
      <div className="pers-white-card" style={{ overflow: 'hidden' }}>
        <div
          style={{
            padding: '15px 20px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 800, color: '#0f172a' }}>
            Snapshot Sisa Stok Saat Ini ({pm.activeLabel || 'Periode Aktif'})
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('rekapitulasi')}
            style={{
              background: 'none',
              border: 'none',
              color: '#2563eb',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <span>Lihat Rekap Lengkap</span>
            <ExternalLink size={13} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="pers-snap-table">
            <thead>
              <tr>
                <th>Kode / Kategori</th>
                <th>Nama Barang</th>
                <th style={{ textAlign: 'center' }}>Saldo Awal</th>
                <th style={{ textAlign: 'center' }}>Masuk</th>
                <th style={{ textAlign: 'center' }}>Keluar</th>
                <th style={{ textAlign: 'center' }}>Sisa Akhir</th>
                <th style={{ textAlign: 'right' }}>Nilai Sisa</th>
              </tr>
            </thead>
            <tbody>
              {snapshotRows.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '28px', textAlign: 'center', color: '#64748b' }}>
                    Belum ada mutasi stok pada periode ini. Mulai dari langkah <b>3. Penerimaan (Masuk)</b> atau import PDF BHP ARKAS.
                  </td>
                </tr>
              ) : (
                snapshotRows.map((row) => (
                  <tr key={row.key}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '12px' }}>{row.nama_kategori}</div>
                      <div style={{ fontFamily: 'Consolas, monospace', fontSize: '10.5px', color: '#64748b' }}>{row.kode_rekening}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.nama_barang}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{row.satuan} · Rp {Math.round(row.harga_satuan || 0).toLocaleString('id-ID')}</div>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{formatQtyDisplay(row.saldoQty)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: '#059669' }}>{formatQtyDisplay(row.beliQty)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: '#d97706' }}>{formatQtyDisplay(row.pakaiQty)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 800, color: '#2563eb' }}>{formatQtyDisplay(row.sisaQty)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'Consolas, monospace', color: '#0f172a', whiteSpace: 'nowrap' }}>
                      {row.sisaHarga > 0 ? `Rp ${formatRpDisplay(row.sisaHarga)}` : 'Rp -'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
