import React, { useState, useMemo } from 'react';
import { Table, FileText, Bot, FileSpreadsheet, CheckCircle2, Trash2 } from 'lucide-react';
import SummaryCards from '../../components/SummaryCards';
import FilterToolbar from '../../components/FilterToolbar';
import TableTransaksi from './TableTransaksi';
import DocumentHistory from './DocumentHistory';
import DirectUploadSection from './DirectUploadSection';
import { clearAllTransactions } from './uploadApi';

export default function HasilUploadPage({
  summary,
  transactions,
  files,
  onRefreshData
}) {
  const [activeTab, setActiveTab] = useState('table'); // 'table' | 'history' | 'info'
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('id:asc');
  const [selectedTahun, setSelectedTahun] = useState('all');
  const [isClearing, setIsClearing] = useState(false);

  const handleClearAll = async () => {
    const confirmed = window.confirm(
      "⚠️ PERINGATAN PENGHAPUSAN DATABASE:\n\nApakah Anda yakin ingin MENGHAPUS SELURUH data transaksi di database SQLite?\n\nTindakan ini akan mengosongkan tabel belanja agar Anda dapat mengunggah ulang dokumen PDF yang bersih."
    );
    if (!confirmed) return;

    setIsClearing(true);
    try {
      const res = await clearAllTransactions();
      alert(`✅ Berhasil! Seluruh data (${res.deleted_count || 0} baris) telah dikosongkan dari SQLite.`);
      if (onRefreshData) onRefreshData();
    } catch (err) {
      alert("Gagal mengosongkan database: " + err.message);
    } finally {
      setIsClearing(false);
    }
  };

  // Deteksi seluruh tahun anggaran yang ada di dataset
  const availableYears = useMemo(() => {
    if (summary?.available_years && summary.available_years.length > 0) {
      return summary.available_years;
    }
    const setYears = new Set();
    (transactions || []).forEach(t => {
      if (t.tahun) {
        setYears.add(String(t.tahun));
      } else if (t.tanggal) {
        const m = String(t.tanggal).match(/\b(20\d{2}|19\d{2})\b/);
        if (m) setYears.add(m[1]);
      }
    });
    return Array.from(setYears).sort().reverse();
  }, [summary, transactions]);

  // Filter & Sorting Logic for Transactions (mencegah data bertumpuk dan mendukung filter tahun)
  const filteredTransactions = useMemo(() => {
    let list = [...(transactions || [])];

    // Filter Berdasarkan Tahun Anggaran
    if (selectedTahun !== 'all') {
      list = list.filter(t => {
        const yr = String(t.tahun || (t.tanggal && String(t.tanggal).match(/\b(20\d{2}|19\d{2})\b/)?.[1]) || '');
        return yr === selectedTahun;
      });
    }

    // Search Term Filter
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      list = list.filter(t => {
        return (
          (t.tanggal && t.tanggal.toLowerCase().includes(q)) ||
          (t.uraian && t.uraian.toLowerCase().includes(q)) ||
          (t.no_bukti && t.no_bukti.toLowerCase().includes(q)) ||
          (t.kode_kegiatan && t.kode_kegiatan.toLowerCase().includes(q)) ||
          (t.kode_rekening && t.kode_rekening.toLowerCase().includes(q))
        );
      });
    }

    // Sort
    const [col, dir] = sortOption.split(':');
    list.sort((a, b) => {
      let valA = a[col] ?? '';
      let valB = b[col] ?? '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return dir === 'asc' ? valA - valB : valB - valA;
      }
      return dir === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

    return list;
  }, [transactions, selectedTahun, searchTerm, sortOption]);

  // Ringkasan Finansial yang dinamis sesuai tahun anggaran aktif
  const activeSummary = useMemo(() => {
    if (selectedTahun === 'all') {
      return summary;
    }
    const totalPengeluaran = filteredTransactions.reduce((acc, t) => acc + (t.pengeluaran || 0), 0);
    const totalPenerimaan = filteredTransactions.reduce((acc, t) => acc + (t.penerimaan || 0), 0);
    const totalTransaksi = filteredTransactions.length;
    const saldoAkhir = totalPenerimaan - totalPengeluaran;
    const rataRata = totalTransaksi > 0 ? totalPengeluaran / totalTransaksi : 0;
    return {
      total_transaksi: totalTransaksi,
      total_pengeluaran: totalPengeluaran,
      total_penerimaan: totalPenerimaan,
      saldo_akhir: saldoAkhir,
      rata_rata_pengeluaran: rataRata,
      available_years: availableYears,
      selected_tahun: selectedTahun
    };
  }, [summary, selectedTahun, filteredTransactions, availableYears]);

  return (
    <div className="container animate-fade-in" style={{ padding: '28px 24px 48px' }}>
      {/* Page Title & Status */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '4px'
      }}>
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--accent-primary)',
            marginBottom: '6px'
          }}>
            <FileSpreadsheet size={15} />
            <span>Modul Hasil Unggahan & BKU Digital</span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Rincian Belanja & Pengeluaran Kas
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Menampilkan baris belanja operasional riil yang tersimpan di database SQLite (terisolasi per tahun anggaran agar tidak saling menimpa).
          </p>
        </div>

        {/* Status Badge */}
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            border: '1px solid rgba(99, 102, 241, 0.28)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#a5b4fc'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--income)' }} />
            <span>
              {selectedTahun !== 'all' ? `Tahun ${selectedTahun}: ` : 'Total: '}
              {filteredTransactions.length} Baris Belanja Tercatat
            </span>
          </div>
        </div>
      </div>

      {/* 4 KPI Financial Cards */}
      <SummaryCards summary={activeSummary} />

      {/* Direct Upload Form & Sync Section */}
      <div className="no-print">
        <DirectUploadSection onUploadSuccess={() => {
          if (onRefreshData) onRefreshData();
        }} />
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="no-print" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('table')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 18px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'table' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: activeTab === 'table' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'var(--transition)'
            }}
          >
            <Table size={16} />
            <span>Tabel Baris Belanja ({transactions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 18px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'history' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: activeTab === 'history' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'var(--transition)'
            }}
          >
            <FileText size={16} />
            <span>Riwayat Dokumen Terproses ({files?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('info')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 18px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'info' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: activeTab === 'info' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'var(--transition)'
            }}
          >
            <Bot size={16} />
            <span>Integrasi Bot Telegram & SQLite</span>
          </button>
        </div>

        {transactions.length > 0 && (
          <button
            onClick={handleClearAll}
            disabled={isClearing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              marginBottom: '6px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '12.5px',
              fontWeight: 600,
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              cursor: isClearing ? 'not-allowed' : 'pointer',
              transition: 'var(--transition)'
            }}
            title="Hapus seluruh transaksi dari database SQLite"
          >
            <Trash2 size={14} />
            <span>{isClearing ? 'Mengosongkan...' : 'Kosongkan Seluruh Database'}</span>
          </button>
        )}
      </div>

      {/* Tab 1: Table View */}
      {activeTab === 'table' && (
        <div className="animate-fade-in">
          <FilterToolbar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            sortOption={sortOption}
            setSortOption={setSortOption}
            selectedTahun={selectedTahun}
            setSelectedTahun={setSelectedTahun}
            availableYears={availableYears}
            totalShown={filteredTransactions.length}
            totalAll={transactions.length}
          />

          <TableTransaksi
            transactions={filteredTransactions}
            totalAll={transactions.length}
          />
        </div>
      )}

      {/* Tab 2: Document History View */}
      {activeTab === 'history' && (
        <div className="animate-fade-in">
          <DocumentHistory files={files} onFileDeleted={onRefreshData} />
        </div>
      )}

      {/* Tab 3: System Architecture & Bot Info */}
      {activeTab === 'info' && (
        <div className="animate-fade-in" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Prinsip Pengolahan Data BKU</span>
            </h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {[
                { title: "Baris Saldo & Setor Tunai Dihapus", desc: "Sesuai kebutuhan, baris saldo awal dan setor tunai tidak dimasukkan ke dalam daftar belanja." },
                { title: "Pencegahan Data Tertumpuk", desc: "Jika dokumen dengan transaksi yang sama diunggah ulang, data otomatis diperbaiki tanpa menciptakan baris ganda." },
                { title: "Penambahan Baris Baru", desc: "Data transaksi baru yang belum pernah tercatat akan otomatis ditambahkan ke baris terbaru." },
                { title: "Pembersihan Berkas PDF Fisik", desc: "Setelah data selesai diekstrak dan tersimpan di database SQLite, berkas PDF dihapus dari penyimpanan disk lokal." }
              ].map((item, i) => (
                <li key={i} style={{ marginBottom: '14px', display: 'flex', gap: '10px' }}>
                  <CheckCircle2 size={17} style={{ color: 'var(--income)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>{item.title}</strong>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.desc}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px' }}>
              📁 Arsitektur Modular 1:1 (Backend ↔ Frontend)
            </h3>
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '12px',
              lineHeight: 1.7,
              color: '#cbd5e1'
            }}>
              backend/<br/>
              └── upload/ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(Modul Backend Upload)<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;├── pdf_parser.py<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;├── upload_service.py<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;└── upload_router.py<br/>
              <br/>
              frontend/src/pages/<br/>
              └── HasilUpload/ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(Modul Halaman Frontend)<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;├── HasilUploadPage.jsx<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;├── TableTransaksi.jsx<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;├── DocumentHistory.jsx<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;├── uploadApi.js<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;└── DirectUploadSection.jsx
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
