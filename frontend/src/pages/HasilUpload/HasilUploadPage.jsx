import React, { useState, useMemo, useEffect } from 'react';
import {
  Table,
  FileText,
  Bot,
  Trash2,
  Send,
  Key,
  ExternalLink,
  Sparkles,
  Download,
  Copy,
  Check,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Package,
  ClipboardList,
  Percent,
  FileCheck,
  BarChart3,
  PieChart,
  ShieldCheck,
  X,
} from 'lucide-react';
import SummaryCards from '../../components/SummaryCards';
import FilterToolbar from '../../components/FilterToolbar';
import TableTransaksi from './TableTransaksi';
import DocumentHistory from './DocumentHistory';
import DirectUploadSection from './DirectUploadSection';
import UpdateAppSection from './UpdateAppSection';
import { clearAllTransactions } from './uploadApi';
import { formatRupiah } from '../../services/api';

const BULAN_LABELS = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
  '05': 'Mei', '06': 'Jun', '07': 'Jul', '08': 'Agu',
  '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Des',
};

function extractYear(t) {
  if (t?.tahun) return String(t.tahun);
  const m = t?.tanggal && String(t.tanggal).match(/\b(20\d{2}|19\d{2})\b/);
  return m ? m[1] : '';
}

function extractMonth(t) {
  if (!t?.tanggal) return '';
  const s = String(t.tanggal);
  // DD-MM-YYYY / DD/MM/YYYY
  let m = s.match(/^\s*\d{1,2}[-/\.](\d{1,2})[-/\.]\d{4}/);
  if (m) return m[1].padStart(2, '0');
  // YYYY-MM-DD
  m = s.match(/^\s*\d{4}[-/\.](\d{1,2})[-/\.]\d{1,2}/);
  if (m) return m[1].padStart(2, '0');
  return '';
}

export default function HasilUploadPage({
  summary,
  transactions = [],
  files = [],
  isOnline = true,
  onNavigate,
  onRefreshData,
  onOpenTelegram,
  telegramStatus,
}) {
  const [activeTab, setActiveTab] = useState('table'); // 'table' | 'history' | 'info' | 'update'
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('id:asc');
  const [selectedTahun, setSelectedTahun] = useState('all');
  const [selectedBulan, setSelectedBulan] = useState('all');
  const [selectedRekening, setSelectedRekening] = useState('all');
  const [density, setDensity] = useState('compact');
  const [isClearing, setIsClearing] = useState(false);
  const [selectedRowKey, setSelectedRowKey] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [appVersion, setAppVersion] = useState('2.3.1');

  useEffect(() => {
    fetch('/api/version')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.current_version) setAppVersion(d.current_version);
      })
      .catch(() => {});
  }, []);

  const handleCopy = (label, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1500);
  };

  const handleClearAll = async () => {
    const confirmed = window.confirm(
      'PERINGATAN PENGHAPUSAN DATABASE:\n\nApakah Anda yakin ingin MENGHAPUS SELURUH data transaksi di database SQLite?\n\nTindakan ini akan mengosongkan tabel belanja agar Anda dapat mengunggah ulang dokumen PDF yang bersih.'
    );
    if (!confirmed) return;

    setIsClearing(true);
    try {
      const res = await clearAllTransactions();
      setSelectedRowKey(null);
      alert(`Berhasil! Seluruh data (${res.deleted_count || 0} baris) telah dikosongkan dari SQLite.`);
      if (onRefreshData) onRefreshData();
    } catch (err) {
      alert('Gagal mengosongkan database: ' + err.message);
    } finally {
      setIsClearing(false);
    }
  };

  const availableYears = useMemo(() => {
    if (summary?.available_years && summary.available_years.length > 0) {
      return summary.available_years;
    }
    const setYears = new Set();
    transactions.forEach((t) => {
      const y = extractYear(t);
      if (y) setYears.add(y);
    });
    return Array.from(setYears).sort().reverse();
  }, [summary, transactions]);

  // Transaksi terfilter tahun (untuk dropdown bulan & grafik)
  const yearScopedTransactions = useMemo(() => {
    if (selectedTahun === 'all') return transactions;
    return transactions.filter((t) => extractYear(t) === selectedTahun);
  }, [transactions, selectedTahun]);

  const availableMonths = useMemo(() => {
    const setM = new Set();
    yearScopedTransactions.forEach((t) => {
      const mm = extractMonth(t);
      if (mm) setM.add(mm);
    });
    return Array.from(setM).sort();
  }, [yearScopedTransactions]);

  // Filtered & sorted rows
  const filteredTransactions = useMemo(() => {
    let list = [...yearScopedTransactions];

    if (selectedBulan !== 'all') {
      list = list.filter((t) => extractMonth(t) === selectedBulan);
    }

    if (selectedRekening !== 'all') {
      list = list.filter((t) => (t.kode_rekening || '') === selectedRekening);
    }

    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (t) =>
          (t.tanggal && t.tanggal.toLowerCase().includes(q)) ||
          (t.uraian && t.uraian.toLowerCase().includes(q)) ||
          (t.no_bukti && t.no_bukti.toLowerCase().includes(q)) ||
          (t.kode_kegiatan && t.kode_kegiatan.toLowerCase().includes(q)) ||
          (t.kode_rekening && t.kode_rekening.toLowerCase().includes(q))
      );
    }

    const [col, dir] = sortOption.split(':');
    list.sort((a, b) => {
      const valA = a[col] ?? '';
      const valB = b[col] ?? '';
      if (typeof valA === 'number' && typeof valB === 'number') {
        return dir === 'asc' ? valA - valB : valB - valA;
      }
      return dir === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

    return list;
  }, [yearScopedTransactions, selectedBulan, selectedRekening, searchTerm, sortOption]);

  const activeSummary = useMemo(() => {
    const hasNarrowFilter =
      selectedTahun !== 'all' ||
      selectedBulan !== 'all' ||
      selectedRekening !== 'all' ||
      searchTerm.trim() !== '';

    if (!hasNarrowFilter && summary) {
      return summary;
    }
    const totalPengeluaran = filteredTransactions.reduce((acc, t) => acc + (t.pengeluaran || 0), 0);
    const totalPenerimaan = filteredTransactions.reduce((acc, t) => acc + (t.penerimaan || 0), 0);
    const totalTransaksi = filteredTransactions.length;
    return {
      total_transaksi: totalTransaksi,
      total_pengeluaran: totalPengeluaran,
      total_penerimaan: totalPenerimaan,
      saldo_akhir: totalPenerimaan - totalPengeluaran,
      rata_rata_pengeluaran: totalTransaksi > 0 ? totalPengeluaran / totalTransaksi : 0,
      available_years: availableYears,
      selected_tahun: selectedTahun,
    };
  }, [summary, selectedTahun, selectedBulan, selectedRekening, searchTerm, filteredTransactions, availableYears]);

  const kpiMetrics = useMemo(() => {
    const uniqueBukti = new Set(filteredTransactions.map((t) => t.no_bukti).filter(Boolean)).size;
    const uniqueRekening = new Set(filteredTransactions.map((t) => t.kode_rekening).filter(Boolean)).size;
    const uniqueKegiatan = new Set(filteredTransactions.map((t) => t.kode_kegiatan).filter(Boolean)).size;
    const maxTx = filteredTransactions.reduce((acc, t) => Math.max(acc, t.pengeluaran || 0), 0);
    return {
      uniqueBukti,
      uniqueRekening,
      uniqueKegiatan,
      maxTx,
      docCount: files?.length || 0,
    };
  }, [filteredTransactions, files]);

  // Top Kode Rekening breakdown (interactive cross-filter!)
  const topRekening = useMemo(() => {
    const map = {};
    let total = 0;
    yearScopedTransactions.forEach((t) => {
      const amt = t.pengeluaran || 0;
      if (amt <= 0) return;
      const key = t.kode_rekening || 'Tanpa Rekening';
      if (!map[key]) map[key] = { kode: key, amount: 0, count: 0 };
      map[key].amount += amt;
      map[key].count += 1;
      total += amt;
    });
    return Object.values(map)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6)
      .map((item) => ({ ...item, pct: total > 0 ? (item.amount / total) * 100 : 0 }));
  }, [yearScopedTransactions]);

  // Monthly distribution breakdown (interactive cross-filter!)
  const monthlyStats = useMemo(() => {
    const map = {};
    yearScopedTransactions.forEach((t) => {
      const mm = extractMonth(t);
      if (!mm) return;
      if (!map[mm]) map[mm] = { mm, label: BULAN_LABELS[mm] || mm, amount: 0, count: 0 };
      map[mm].amount += t.pengeluaran || 0;
      map[mm].count += 1;
    });
    const list = Object.values(map).sort((a, b) => a.mm.localeCompare(b.mm));
    const maxAmt = list.reduce((acc, x) => Math.max(acc, x.amount), 0) || 1;
    return list.map((x) => ({ ...x, barPct: (x.amount / maxAmt) * 100 }));
  }, [yearScopedTransactions]);

  // Row inspector: selected row or fallback to largest expenditure row
  const inspectedRow = useMemo(() => {
    if (filteredTransactions.length === 0) return null;
    if (selectedRowKey !== null) {
      const found = filteredTransactions.find((t, i) => (t.id ?? i) === selectedRowKey);
      if (found) return { row: found, isAuto: false };
    }
    const largest = [...filteredTransactions].sort((a, b) => (b.pengeluaran || 0) - (a.pengeluaran || 0))[0];
    return largest ? { row: largest, isAuto: true } : null;
  }, [filteredTransactions, selectedRowKey]);

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) return;
    const headers = ['No', 'Tanggal', 'Tahun', 'Kode Kegiatan', 'Kode Rekening', 'No. Bukti', 'Uraian Belanja', 'Pengeluaran', 'Penerimaan', 'Sumber File'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredTransactions.map((t, i) => [
      i + 1,
      t.tanggal || '',
      extractYear(t),
      t.kode_kegiatan || '',
      t.kode_rekening || '',
      t.no_bukti || '',
      t.uraian || '',
      t.pengeluaran || 0,
      t.penerimaan || 0,
      t.sumber_file || '',
    ].map(esc).join(','));
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BKU_Belanja_${selectedTahun !== 'all' ? selectedTahun : 'Semua'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedTahun('all');
    setSelectedBulan('all');
    setSelectedRekening('all');
  };

  const totalOutAll = activeSummary?.total_pengeluaran || 0;

  return (
    <div className="erp-shell animate-fade-in">
      {/* 1. Compact Single-Row ERP Command Header */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div>
            <div style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: 'var(--erp-accent-text)',
              lineHeight: 1.1,
            }}>
              Bendahara AI ERP / Kas &amp; BKU Digital
            </div>
            <h1 style={{
              fontSize: '18px',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              margin: '2px 0 0 0',
              lineHeight: 1.15,
            }}>
              Buku Kas Umum &amp; Realisasi Belanja
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
            <span
              className="erp-mono"
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'var(--income-bg)',
                color: 'var(--income)',
                border: '1px solid var(--income-border)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span style={{ width: '5.5px', height: '5.5px', borderRadius: '50%', background: 'var(--income)' }} />
              {selectedTahun !== 'all' ? `TA ${selectedTahun}` : 'Semua TA'} · {filteredTransactions.length} baris
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'var(--erp-chip-bg)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--erp-border)',
              }}
            >
              Auto-Dedup Aktif
            </span>
          </div>
        </div>

        {/* Right Command Actions: Inline Upload PDF + Telegram + Export CSV + Update */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <DirectUploadSection
            compact
            onUploadSuccess={() => {
              if (onRefreshData) onRefreshData();
            }}
            onOpenTelegram={onOpenTelegram}
            telegramStatus={telegramStatus}
          />

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredTransactions.length === 0}
            className="erp-btn-xs"
            style={{ height: '30px' }}
            title="Ekspor baris tabel terfilter ke file CSV (Excel)"
          >
            <Download size={12.5} />
            <span>Ekspor CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('update')}
            className="erp-btn-xs"
            style={{
              height: '30px',
              background: activeTab === 'update' ? 'var(--erp-accent-soft)' : undefined,
              borderColor: activeTab === 'update' ? 'var(--accent-primary)' : undefined,
              color: activeTab === 'update' ? 'var(--erp-accent-text)' : undefined,
            }}
            title="Buka Pusat Update & Backup Database"
          >
            <Sparkles size={12} />
            <span>Update v{appVersion}</span>
          </button>
        </div>
      </div>

      {/* 2. Ultra-Compact 6-Column ERP KPI Strip */}
      <SummaryCards summary={activeSummary} metrics={kpiMetrics} />

      {/* 3. Main Data-Dense Two-Column Workspace */}
      <div className="erp-workspace-grid">
        {/* LEFT COLUMN: Primary Data Grid & Sub-Tabs */}
        <div className="erp-panel" style={{ overflow: 'hidden', minWidth: 0 }}>
          {/* Compact Sub-Tab Header */}
          <div
            className="no-print"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '6px',
              padding: '0 10px',
              borderBottom: '1px solid var(--erp-border)',
              background: 'var(--erp-surface)',
              minHeight: '38px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', overflowX: 'auto' }}>
              {[
                { id: 'table', icon: <Table size={13} />, label: `Buku Kas (${transactions.length})` },
                { id: 'history', icon: <FileText size={13} />, label: `Dokumen (${files?.length || 0})` },
                { id: 'info', icon: <Bot size={13} />, label: 'Telegram & DB' },
                { id: 'update', icon: <Sparkles size={13} />, label: 'Update Aplikasi', badge: `v${appVersion}` },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '9px 11px',
                      background: 'none',
                      border: 'none',
                      borderBottom: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
                      color: isActive ? 'var(--erp-accent-text)' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: isActive ? 700 : 600,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.15s ease',
                    }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className="erp-mono"
                        style={{
                          fontSize: '9.5px',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          background: 'var(--erp-accent-soft)',
                          color: 'var(--erp-accent-text)',
                          fontWeight: 700,
                        }}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {transactions.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                disabled={isClearing}
                className="erp-btn-xs"
                style={{
                  height: '24px',
                  padding: '0 8px',
                  fontSize: '11px',
                  background: 'rgba(239, 68, 68, 0.08)',
                  color: '#ef4444',
                  borderColor: 'rgba(239, 68, 68, 0.28)',
                }}
                title="Hapus seluruh transaksi dari database SQLite"
              >
                <Trash2 size={11.5} />
                <span>{isClearing ? 'Mengosongkan...' : 'Kosongkan DB'}</span>
              </button>
            )}
          </div>

          {/* Tab 1: Data-Dense Ledger Table */}
          {activeTab === 'table' && (
            <div>
              <FilterToolbar
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                sortOption={sortOption}
                setSortOption={setSortOption}
                selectedTahun={selectedTahun}
                setSelectedTahun={setSelectedTahun}
                availableYears={availableYears}
                selectedBulan={selectedBulan}
                setSelectedBulan={setSelectedBulan}
                availableMonths={availableMonths}
                selectedRekening={selectedRekening}
                setSelectedRekening={setSelectedRekening}
                density={density}
                setDensity={setDensity}
                totalShown={filteredTransactions.length}
                totalAll={transactions.length}
                onResetFilters={handleResetFilters}
              />

              <div id="printable-bku-report">
                <div style={{ marginBottom: '12px', display: 'none' }} className="bku-print-header">
                  <h2 style={{ margin: 0, fontSize: '15px', textAlign: 'center', fontWeight: 700 }}>
                    RINCIAN BELANJA &amp; PENGELUARAN KAS (BKU) {selectedTahun !== 'all' ? `TAHUN ${selectedTahun}` : ''}
                  </h2>
                </div>
                <TableTransaksi
                  transactions={filteredTransactions}
                  totalAll={transactions.length}
                  density={density}
                  selectedId={inspectedRow && !inspectedRow.isAuto ? (inspectedRow.row.id ?? null) : selectedRowKey}
                  onSelectRow={(row, key) => setSelectedRowKey(key)}
                />
              </div>
            </div>
          )}

          {/* Tab 2: Document History */}
          {activeTab === 'history' && (
            <div style={{ padding: '12px' }}>
              <DocumentHistory files={files} onFileDeleted={onRefreshData} />
            </div>
          )}

          {/* Tab 3: Telegram & SQLite Architecture */}
          {activeTab === 'info' && (
            <div style={{ padding: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px' }}>
              <div
                style={{
                  gridColumn: '1 / -1',
                  padding: '14px',
                  borderRadius: '8px',
                  background: 'var(--erp-surface-elevated)',
                  border: '1px solid var(--erp-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #2AABEE 0%, #229ED9 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                  }}>
                    <Send size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Integrasi Bot Telegram &amp; API Token
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      {telegramStatus?.has_token
                        ? `Terhubung ke ${telegramStatus.bot_info?.username ? `@${telegramStatus.bot_info.username}` : 'Bot Aktif'} · Token: ${telegramStatus.token_masked || '***'}`
                        : 'Token bot belum dikonfigurasi. Klik tombol untuk mengatur token.'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {telegramStatus?.bot_info?.username && (
                    <a
                      href={`https://t.me/${telegramStatus.bot_info.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="erp-btn-xs"
                      style={{ textDecoration: 'none' }}
                    >
                      <ExternalLink size={12} />
                      <span>Buka Bot</span>
                    </a>
                  )}
                  <button type="button" onClick={onOpenTelegram} className="erp-btn-xs erp-btn-primary-xs">
                    <Key size={12} />
                    <span>{telegramStatus?.has_token ? 'Ganti Token' : 'Atur Token'}</span>
                  </button>
                </div>
              </div>

              <div style={{ padding: '14px', borderRadius: '8px', background: 'var(--erp-surface-elevated)', border: '1px solid var(--erp-border)' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '10px', color: 'var(--text-primary)' }}>
                  Prinsip Pengolahan Data BKU
                </div>
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    'Baris saldo awal & setor tunai otomatis disaring.',
                    'Anti-duplikasi otomatis saat PDF yang sama diunggah ulang.',
                    'File PDF fisik langsung dihapus setelah masuk SQLite.',
                    'Data terisolasi per Tahun Anggaran agar aman.',
                  ].map((txt, i) => (
                    <li key={i} style={{ display: 'flex', gap: '7px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      <CheckCircle2 size={14} style={{ color: 'var(--income)', flexShrink: 0, marginTop: '2px' }} />
                      <span>{txt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ padding: '14px', borderRadius: '8px', background: 'var(--erp-surface-elevated)', border: '1px solid var(--erp-border)' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '10px', color: 'var(--text-primary)' }}>
                  Perintah &amp; Lokasi Database
                </div>
                <div className="erp-mono" style={{ fontSize: '11px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>
                  <div><b style={{ color: 'var(--text-primary)' }}>BKU DB:</b> bendahara.db (SQLite)</div>
                  <div><b style={{ color: 'var(--text-primary)' }}>Ref DB:</b> laporan_referensi.db</div>
                  <div><b style={{ color: 'var(--text-primary)' }}>Bot Cmd:</b> /start · /rekap · /riwayat</div>
                  <div><b style={{ color: 'var(--text-primary)' }}>Status:</b> {isOnline ? 'API Online' : 'Offline Mode'}</div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Update & Backup */}
          {activeTab === 'update' && (
            <div style={{ padding: '12px' }}>
              <UpdateAppSection onRefreshData={onRefreshData} />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Enterprise Inspector + Analytics + Quick Modules */}
        <aside className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '10px', position: 'sticky', top: '52px' }}>
          {/* Panel A: Row Inspector */}
          <div className="erp-panel" style={{ overflow: 'hidden' }}>
            <div style={{
              padding: '7px 11px',
              background: 'var(--erp-header-bg)',
              borderBottom: '1px solid var(--erp-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                {inspectedRow && !inspectedRow.isAuto ? 'Inspektor Transaksi' : 'Belanja Terbesar'}
              </span>
              {inspectedRow && !inspectedRow.isAuto && (
                <button
                  type="button"
                  onClick={() => setSelectedRowKey(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'inline-flex' }}
                  title="Tutup pilihan"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {inspectedRow ? (
              <div style={{ padding: '10px 11px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '4px' }}>
                  <span className="erp-mono" style={{ fontSize: '10.5px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: 'var(--erp-accent-soft)', color: 'var(--erp-accent-text)', border: '1px solid var(--erp-accent-border)' }}>
                    {inspectedRow.row.no_bukti || 'Tanpa Bukti'}
                  </span>
                  <span className="erp-mono" style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                    {inspectedRow.row.tanggal || '-'}
                  </span>
                </div>

                <div className="erp-mono" style={{ fontSize: '17px', fontWeight: 800, color: 'var(--expense)', margin: '4px 0' }}>
                  {formatRupiah(inspectedRow.row.pengeluaran || 0)}
                </div>

                <div style={{ fontSize: '11.5px', color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: '8px' }}>
                  {inspectedRow.row.uraian || '-'}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '86px minmax(0, 1fr)', gap: '4px 6px', fontSize: '10.5px', borderTop: '1px solid var(--erp-border)', paddingTop: '7px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Kode Rek</span>
                  <span className="erp-mono" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', color: 'var(--text-primary)' }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{inspectedRow.row.kode_rekening || '-'}</span>
                    {inspectedRow.row.kode_rekening && (
                      <button
                        type="button"
                        onClick={() => handleCopy('rek', inspectedRow.row.kode_rekening)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, display: 'inline-flex' }}
                        title="Salin Kode Rekening"
                      >
                        {copiedField === 'rek' ? <Check size={11} color="#10b981" /> : <Copy size={11} />}
                      </button>
                    )}
                  </span>

                  <span style={{ color: 'var(--text-muted)' }}>Kegiatan</span>
                  <span className="erp-mono" style={{ color: 'var(--text-secondary)' }}>
                    {inspectedRow.row.kode_kegiatan || '-'}
                  </span>

                  <span style={{ color: 'var(--text-muted)' }}>Porsi Belanja</span>
                  <span className="erp-mono" style={{ color: 'var(--balance)', fontWeight: 700 }}>
                    {totalOutAll > 0 ? `${(((inspectedRow.row.pengeluaran || 0) / totalOutAll) * 100).toFixed(1)}%` : '0%'} dari total
                  </span>

                  {inspectedRow.row.sumber_file && (
                    <>
                      <span style={{ color: 'var(--text-muted)' }}>Sumber</span>
                      <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={inspectedRow.row.sumber_file}>
                        {inspectedRow.row.sumber_file}
                      </span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ padding: '16px 11px', fontSize: '11.5px', color: 'var(--text-muted)', textAlign: 'center' }}>
                Klik baris tabel untuk melihat detail transaksi.
              </div>
            )}
          </div>

          {/* Panel B: Top Kode Rekening (Interactive Filter) */}
          <div className="erp-panel" style={{ overflow: 'hidden' }}>
            <div style={{
              padding: '7px 11px',
              background: 'var(--erp-header-bg)',
              borderBottom: '1px solid var(--erp-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                <PieChart size={11.5} color="var(--accent-primary)" />
                Top Kode Rekening
              </span>
              {selectedRekening !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedRekening('all')}
                  style={{ background: 'none', border: 'none', fontSize: '10px', fontWeight: 700, color: 'var(--erp-accent-text)', cursor: 'pointer' }}
                >
                  Semua
                </button>
              )}
            </div>

            <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {topRekening.length === 0 ? (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                  Belum ada data belanja.
                </div>
              ) : (
                topRekening.map((rk) => {
                  const active = selectedRekening === rk.kode;
                  return (
                    <button
                      key={rk.kode}
                      type="button"
                      onClick={() => setSelectedRekening(active ? 'all' : rk.kode)}
                      style={{
                        textAlign: 'left',
                        background: active ? 'var(--erp-row-selected)' : 'transparent',
                        border: active ? '1px solid var(--erp-accent-border)' : '1px solid transparent',
                        borderRadius: '5px',
                        padding: '4px 5px',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        transition: 'background-color 0.12s ease',
                      }}
                      title="Klik untuk memfilter tabel berdasarkan Kode Rekening ini"
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px', marginBottom: '3px' }}>
                        <span className="erp-mono" style={{ fontSize: '10.5px', fontWeight: 600, color: active ? 'var(--erp-accent-text)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {rk.kode}
                        </span>
                        <span className="erp-mono" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {rk.pct.toFixed(0)}%
                        </span>
                      </div>
                      <div style={{ height: '4px', borderRadius: '99px', background: 'var(--erp-chip-bg)', overflow: 'hidden', marginBottom: '2px' }}>
                        <div style={{ width: `${Math.max(4, rk.pct)}%`, height: '100%', background: active ? 'var(--accent-primary)' : 'linear-gradient(90deg, #6366f1, #06b6d4)', borderRadius: '99px' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', color: 'var(--text-muted)' }}>
                        <span>{rk.count} transaksi</span>
                        <span className="erp-mono">{formatRupiah(rk.amount)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Panel C: Monthly Trend Bars (Interactive Filter) */}
          {monthlyStats.length > 0 && (
            <div className="erp-panel" style={{ overflow: 'hidden' }}>
              <div style={{
                padding: '7px 11px',
                background: 'var(--erp-header-bg)',
                borderBottom: '1px solid var(--erp-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                  <BarChart3 size={11.5} color="var(--balance)" />
                  Realisasi Bulanan
                </span>
                {selectedBulan !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedBulan('all')}
                    style={{ background: 'none', border: 'none', fontSize: '10px', fontWeight: 700, color: 'var(--erp-accent-text)', cursor: 'pointer' }}
                  >
                    Semua
                  </button>
                )}
              </div>
              <div style={{ padding: '10px 10px 8px', display: 'flex', alignItems: 'flex-end', gap: '5px', height: '84px' }}>
                {monthlyStats.map((m) => {
                  const active = selectedBulan === m.mm;
                  return (
                    <button
                      key={m.mm}
                      type="button"
                      onClick={() => setSelectedBulan(active ? 'all' : m.mm)}
                      style={{
                        flex: 1,
                        minWidth: '20px',
                        height: '100%',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        gap: '3px',
                        padding: 0,
                      }}
                      title={`${m.label}: ${formatRupiah(m.amount)} (${m.count} baris)`}
                    >
                      <div style={{
                        width: '100%',
                        maxWidth: '28px',
                        height: `${Math.max(10, Math.round(m.barPct * 0.72))}%`,
                        borderRadius: '3px 3px 0 0',
                        background: active
                          ? 'linear-gradient(180deg, #818cf8, #4f46e5)'
                          : 'linear-gradient(180deg, rgba(6, 182, 212, 0.85), rgba(99, 102, 241, 0.55))',
                        opacity: selectedBulan !== 'all' && !active ? 0.35 : 1,
                      }} />
                      <span className="erp-mono" style={{ fontSize: '9.5px', fontWeight: active ? 700 : 500, color: active ? 'var(--erp-accent-text)' : 'var(--text-muted)' }}>
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Panel D: System Health & Quick ERP Modules */}
          <div className="erp-panel" style={{ overflow: 'hidden' }}>
            <div style={{
              padding: '7px 11px',
              background: 'var(--erp-header-bg)',
              borderBottom: '1px solid var(--erp-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                <ShieldCheck size={11.5} color="var(--income)" />
                Pintasan Modul ERP
              </span>
              <span className="erp-mono" style={{ fontSize: '9.5px', color: isOnline ? 'var(--income)' : '#f59e0b', fontWeight: 700 }}>
                {isOnline ? 'SQLite OK' : 'Offline'}
              </span>
            </div>

            <div style={{ padding: '4px 0' }}>
              {[
                { id: 'laporan', label: 'Laporan & Kontrol SPJ', icon: <BookOpen size={13} color="#818cf8" /> },
                { id: 'kib', label: 'Aset / Usulan KIB', icon: <Package size={13} color="#f59e0b" /> },
                { id: 'persediaan', label: 'Persediaan BHP & Opname', icon: <ClipboardList size={13} color="#10b981" /> },
                { id: 'pajak', label: 'Rekap Pajak & NTPN', icon: <Percent size={13} color="#14b8a6" /> },
                { id: 'penutupan-kas', label: 'Register Penutupan Kas', icon: <FileCheck size={13} color="#38bdf8" /> },
              ].map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate && onNavigate(mod.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6.5px 11px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid var(--erp-border)',
                    color: 'var(--text-primary)',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'background-color 0.12s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--erp-row-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                    {mod.icon}
                    <span>{mod.label}</span>
                  </span>
                  <ChevronRight size={13} style={{ color: 'var(--text-muted)' }} />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
