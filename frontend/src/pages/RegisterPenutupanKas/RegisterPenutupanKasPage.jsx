import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  FileCheck, Calendar, Landmark, Coins, Banknote, ShieldCheck,
  Printer, Save, Sparkles, Building2, CheckCircle2, AlertCircle, ArrowRight,
  FileText, ScrollText, Edit3
} from 'lucide-react';
import { fetchTransactions, fetchSummary, formatRupiah } from '../../services/api';
import FormInputPenutupanKas from './components/FormInputPenutupanKas';
import ModalCetakPenutupanKas from './components/ModalCetakPenutupanKas';
import DokumenRegisterPenutupanKas from './components/DokumenRegisterPenutupanKas';
import DokumenBeritaAcaraKas from './components/DokumenBeritaAcaraKas';
import {
  BULAN_LIST,
  formatDisplayTanggal,
  getLastDayOfMonth,
  calculateBKUSaldoSampaiBulan,
  getBKUMonthlyDetails,
  getSavedPenutupanKas,
  savePenutupanKas,
  formatCetakNumber
} from './penutupanKasUtils';

export default function RegisterPenutupanKasPage({ onRefreshData }) {
  // Filter Waktu: Tahun & Bulan
  const [selectedTahun, setSelectedTahun] = useState('2026');
  const [selectedBulan, setSelectedBulan] = useState(5); // Default: Mei (seperti contoh referensi)

  // Tab View Halaman: 'form' | 'preview-register' | 'preview-ba'
  const [pageViewTab, setPageViewTab] = useState('form');

  // Master Sekolah
  const [schoolName, setSchoolName] = useState(() => localStorage.getItem('bosnas_school_name') || 'SDN 007 LONG IKIS');
  const [schoolAddress, setSchoolAddress] = useState(() => localStorage.getItem('bosnas_school_address') || 'Jln. Teluk Adang, Desa Muara Adang Kecamatan Long Ikis Kode POS 76282');
  const [kepsekName, setKepsekName] = useState(() => localStorage.getItem('bosnas_kepsek_name') || 'Mustasiuddin, S.Pd');
  const [kepsekNip, setKepsekNip] = useState(() => localStorage.getItem('bosnas_kepsek_nip') || '19800810 200502 1 004');
  const [bendaharaName, setBendaharaName] = useState(() => localStorage.getItem('bosnas_bendahara_name') || 'Tika Nofela, S.Pd');
  const [bendaharaNip, setBendaharaNip] = useState(() => localStorage.getItem('bosnas_bendahara_nip') || '19720611 200312 1 003');

  // Transactions State dari BKU
  const [allTransactions, setAllTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modal Print State
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printModalTab, setPrintModalTab] = useState('register');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Hitung tanggal otomatis berdasarkan bulan & tahun
  const defaultDates = useMemo(() => {
    const yr = parseInt(selectedTahun, 10) || 2026;
    const m = parseInt(selectedBulan, 10) || 5;
    const lastDay = getLastDayOfMonth(yr, m);
    const prevMonth = m === 1 ? 12 : m - 1;
    const prevYear = m === 1 ? yr - 1 : yr;
    const prevLastDay = getLastDayOfMonth(prevYear, prevMonth);

    return {
      tglPenutupan: formatDisplayTanggal(lastDay, m, yr),
      tglPenutupanLalu: formatDisplayTanggal(prevLastDay, prevMonth, prevYear),
      tglAwalBulan: formatDisplayTanggal('01', m, yr)
    };
  }, [selectedTahun, selectedBulan]);

  // Form Data State
  const [formData, setFormData] = useState(() => {
    // Muat data tersimpan di localStorage bila ada
    const saved = getSavedPenutupanKas(selectedTahun, selectedBulan);
    if (saved) return saved;

    return {
      tgl_penutupan: defaultDates.tglPenutupan,
      nama_penutup: bendaharaName,
      tgl_penutupan_lalu: defaultDates.tglPenutupanLalu,
      tgl_awal_bulan: defaultDates.tglAwalBulan,
      penerimaan_total: 75359000,
      pengeluaran_total: 40633000,
      saldo_buku: 34726000,
      kertas_counts: { k100k: 0, k50k: 0, k20k: 0, k10k: 0, k5k: 0, k2k: 0, k1k: 0 },
      logam_counts: { l1000: 0, l500: 0, l200: 0, l100: 0, l50: 0, l25: 0 },
      saldo_bank: 34726000,
      surat_berharga: 0,
      penjelasan_perbedaan: 'Tidak ada selisih',
      nama_kepsek: kepsekName,
      nip_kepsek: kepsekNip,
      nama_bendahara: bendaharaName,
      nip_bendahara: bendaharaNip,
      nomor_sk: '422/001/SDN-007/LI/I/2026',
      tanggal_sk: '03 Januari 2026',
      perihal_sk: 'Tentang Penunjukan Bendahara Bantuan Operasional sekolah (BOS) Pada SD Negeri 007 Long Ikis',
      dasar_perbup: 'Peraturan Bupati Paser Nomor 17 Tahun 2011'
    };
  });

  // Muat transaksi dari backend
  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchTransactions();
      const list = res?.data || res || [];
      setAllTransactions(Array.isArray(list) ? list : []);
    } catch (e) {
      console.warn("Gagal memuat transaksi:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Analisis transaksi BKU bulanan riil dari data upload
  const bkuMonthly = useMemo(() => {
    return getBKUMonthlyDetails(allTransactions, selectedTahun, selectedBulan);
  }, [allTransactions, selectedTahun, selectedBulan]);

  // Otomatis arahkan bulan ke bulan terbaru yang memiliki transaksi jika belum diatur manual
  useEffect(() => {
    if (allTransactions.length > 0 && selectedBulan === 5) {
      const monthsWithTx = [];
      allTransactions.forEach(tx => {
        if (tx.tanggal) {
          const dmy = String(tx.tanggal).match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
          if (dmy && dmy[3] === selectedTahun) {
            monthsWithTx.push(parseInt(dmy[2], 10));
          }
        }
      });
      if (monthsWithTx.length > 0) {
        const latestM = Math.max(...monthsWithTx);
        setSelectedBulan(latestM);
      }
    }
  }, [allTransactions, selectedTahun]);

  // Efek saat bulan/tahun berganti: update tanggal & angka riil dari upload kas atau muat data tersimpan
  useEffect(() => {
    const saved = getSavedPenutupanKas(selectedTahun, selectedBulan);
    if (saved) {
      setFormData(saved);
    } else {
      if (bkuMonthly.countBulanIni > 0) {
        setFormData(prev => ({
          ...prev,
          tgl_penutupan: bkuMonthly.tanggalTransaksiAkhir,
          tgl_penutupan_lalu: bkuMonthly.tanggalTransaksiLalu,
          tgl_awal_bulan: bkuMonthly.tanggalTransaksiAwal,
          pengeluaran_total: bkuMonthly.pengeluaranBulanIni,
          saldo_buku: bkuMonthly.saldoAkhirBulanIni,
          penerimaan_total: bkuMonthly.saldoAkhirBulanIni + bkuMonthly.pengeluaranBulanIni,
          saldo_bank: bkuMonthly.saldoAkhirBulanIni,
          penjelasan_perbedaan: 'Tidak ada selisih'
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          tgl_penutupan: defaultDates.tglPenutupan,
          tgl_penutupan_lalu: defaultDates.tglPenutupanLalu,
          tgl_awal_bulan: defaultDates.tglAwalBulan
        }));
      }
    }
  }, [selectedTahun, selectedBulan, defaultDates, bkuMonthly]);

  // Handler auto-kalkulasi BKU
  const handleAutoCalculateBKU = () => {
    const res = calculateBKUSaldoSampaiBulan(
      allTransactions,
      selectedTahun,
      selectedBulan
    );

    if (res.penerimaanTotal > 0 || res.pengeluaranTotal > 0) {
      setFormData(prev => ({
        ...prev,
        penerimaan_total: res.penerimaanTotal,
        pengeluaran_total: res.pengeluaranTotal,
        saldo_buku: res.saldoBuku,
        saldo_bank: res.saldoBuku
      }));
      setSaveSuccessMsg('✅ Berhasil menyinkronkan saldo buku dari data transaksi BKU!');
      setTimeout(() => setSaveSuccessMsg(''), 3500);
    } else {
      setSaveSuccessMsg('ℹ️ Tidak ada transaksi terdeteksi untuk periode ini. Angka default dipertahankan.');
      setTimeout(() => setSaveSuccessMsg(''), 3500);
    }
  };

  const handleFieldChange = (field, val) => {
    setFormData(prev => {
      const next = { ...prev, [field]: val };
      savePenutupanKas(selectedTahun, selectedBulan, next);
      return next;
    });
  };

  const handleManualSave = () => {
    savePenutupanKas(selectedTahun, selectedBulan, formData);
    setSaveSuccessMsg('✅ Data Register Penutupan Kas berhasil disimpan!');
    setTimeout(() => setSaveSuccessMsg(''), 3000);
  };

  const currentBulanObj = BULAN_LIST.find(b => b.value === Number(selectedBulan)) || BULAN_LIST[4];

  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '60px' }}>
      {/* 1. HEADER HALAMAN */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg, 12px)',
        padding: '24px',
        marginBottom: '20px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                background: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                padding: '8px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FileCheck size={24} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Register Penutupan Kas &amp; Berita Acara
                </h1>
                <p style={{ margin: '3px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Pemeriksaan berkala fisik kas dan rekening bank serta penerbitan lembar penutupan kas bulanan resmi.
                </p>
              </div>
            </div>
          </div>

          {/* Filter Bar: Tahun & Bulan */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            background: 'var(--bg-primary)',
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} color="#38bdf8" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Bulan:</span>
              <select
                value={selectedBulan}
                onChange={(e) => setSelectedBulan(Number(e.target.value))}
                style={{
                  background: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {BULAN_LIST.map(b => {
                  const txCount = (allTransactions || []).filter(tx => {
                    if (!tx.tanggal) return false;
                    const dmy = String(tx.tanggal).match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
                    return dmy && parseInt(dmy[2], 10) === b.value && dmy[3] === selectedTahun;
                  }).length;

                  return (
                    <option key={b.value} value={b.value}>
                      {b.label} {txCount > 0 ? `(${txCount} transaksi)` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Tahun:</span>
              <select
                value={selectedTahun}
                onChange={(e) => setSelectedTahun(e.target.value)}
                style={{
                  background: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
            </div>

            {/* Tombol Cetak Berita Acara Kas Langsung */}
            <button
              type="button"
              onClick={() => {
                setPrintModalTab('berita-acara');
                setIsPrintModalOpen(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(2, 132, 199, 0.4)'
              }}
              title="Cetak Berita Acara Pemeriksaan Kas (Sesuai Gambar)"
            >
              <ScrollText size={14} />
              <span>Cetak Berita Acara</span>
            </button>

            {/* Tombol Cetak Register Penutupan Kas */}
            <button
              type="button"
              onClick={() => {
                setPrintModalTab('register');
                setIsPrintModalOpen(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                background: '#8b5cf6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(139, 92, 246, 0.4)'
              }}
              title="Cetak Register Penutupan Kas"
            >
              <FileText size={14} />
              <span>Cetak Register Kas</span>
            </button>

            {/* Tombol Cetak Keduanya */}
            <button
              type="button"
              onClick={() => {
                setPrintModalTab('all');
                setIsPrintModalOpen(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                background: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(5, 150, 105, 0.4)'
              }}
              title="Cetak Keduanya (Register Kas & Berita Acara)"
            >
              <Printer size={14} />
              <span>Cetak Keduanya</span>
            </button>
          </div>
        </div>

        {/* Notifikasi Simpan / Auto Hitung */}
        {saveSuccessMsg && (
          <div style={{
            marginTop: '14px',
            padding: '8px 14px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '6px',
            fontSize: '12.5px',
            color: '#10b981',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <CheckCircle2 size={16} />
            <span>{saveSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* 2. KARTU STATISTIK RINGKASAN POSISI KAS BULAN INI */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '12px',
        marginBottom: '20px'
      }}>
        {/* Card 1: Penerimaan */}
        <div style={statCardStyle}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Penerimaan s/d {currentBulanObj.label}
          </div>
          <div style={{ fontSize: '17px', fontWeight: 800, color: '#10b981', marginTop: '4px' }}>
            Rp {formatCetakNumber(formData.penerimaan_total)}
          </div>
        </div>

        {/* Card 2: Pengeluaran */}
        <div style={statCardStyle}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Pengeluaran s/d {currentBulanObj.label}
          </div>
          <div style={{ fontSize: '17px', fontWeight: 800, color: '#ef4444', marginTop: '4px' }}>
            Rp {formatCetakNumber(formData.pengeluaran_total)}
          </div>
        </div>

        {/* Card 3: Saldo Buku BKU */}
        <div style={statCardStyle}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Saldo Buku (A = D - K)
          </div>
          <div style={{ fontSize: '17px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
            Rp {formatCetakNumber(formData.saldo_buku)}
          </div>
        </div>

        {/* Card 4: Saldo Bank */}
        <div style={statCardStyle}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Saldo di Bank
          </div>
          <div style={{ fontSize: '17px', fontWeight: 800, color: '#a855f7', marginTop: '4px' }}>
            Rp {formatCetakNumber(formData.saldo_bank)}
          </div>
        </div>

        {/* Card 5: Kas Tunai Brankas */}
        <div style={statCardStyle}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Kas Tunai (Fisik Brankas)
          </div>
          <div style={{ fontSize: '17px', fontWeight: 800, color: '#f59e0b', marginTop: '4px' }}>
            Rp {formatCetakNumber(
              (formData.kertas_counts?.k100k || 0) * 100000 +
              (formData.kertas_counts?.k50k || 0) * 50000 +
              (formData.kertas_counts?.k20k || 0) * 20000 +
              (formData.kertas_counts?.k10k || 0) * 10000 +
              (formData.kertas_counts?.k5k || 0) * 5000 +
              (formData.kertas_counts?.k2k || 0) * 2000 +
              (formData.kertas_counts?.k1k || 0) * 1000 +
              (formData.logam_counts?.l1000 || 0) * 1000 +
              (formData.logam_counts?.l500 || 0) * 500 +
              (formData.logam_counts?.l200 || 0) * 200 +
              (formData.logam_counts?.l100 || 0) * 100 +
              (formData.logam_counts?.l50 || 0) * 50 +
              (formData.logam_counts?.l25 || 0) * 25
            )}
          </div>
        </div>
      </div>

      {/* 3. TAB NAVIGASI TAMPILAN: FORM vs LEMBAR CETAK 1 vs LEMBAR CETAK 2 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '16px',
        background: 'var(--bg-card)',
        padding: '8px 12px',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setPageViewTab('form')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: pageViewTab === 'form' ? '#2563eb' : 'transparent',
              color: pageViewTab === 'form' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <Edit3 size={15} />
            <span>1. Formulir Input &amp; Pengaturan Kas</span>
          </button>

          <button
            type="button"
            onClick={() => setPageViewTab('preview-ba')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: pageViewTab === 'preview-ba' ? '#0284c7' : 'transparent',
              color: pageViewTab === 'preview-ba' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <ScrollText size={15} />
            <span>2. Lembar Cetak: Berita Acara Pemeriksaan Kas</span>
          </button>

          <button
            type="button"
            onClick={() => setPageViewTab('preview-register')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: pageViewTab === 'preview-register' ? '#8b5cf6' : 'transparent',
              color: pageViewTab === 'preview-register' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <FileText size={15} />
            <span>3. Lembar Cetak: Register Penutupan Kas</span>
          </button>
        </div>

        {/* Quick Action Button sesuai tab aktif */}
        {pageViewTab === 'preview-ba' && (
          <button
            type="button"
            onClick={() => {
              setPrintModalTab('berita-acara');
              setIsPrintModalOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 16px',
              background: '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(2, 132, 199, 0.4)'
            }}
          >
            <Printer size={15} />
            <span>Cetak Berita Acara Ini</span>
          </button>
        )}

        {pageViewTab === 'preview-register' && (
          <button
            type="button"
            onClick={() => {
              setPrintModalTab('register');
              setIsPrintModalOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 16px',
              background: '#8b5cf6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(139, 92, 246, 0.4)'
            }}
          >
            <Printer size={15} />
            <span>Cetak Register Kas Ini</span>
          </button>
        )}
      </div>

      {/* 4. KONTEN SESUAI TAB */}
      {pageViewTab === 'form' && (
        <FormInputPenutupanKas
          data={formData}
          onChange={handleFieldChange}
          onAutoCalculateBKU={handleAutoCalculateBKU}
          onSave={handleManualSave}
          onOpenPrint={(tab) => {
            setPrintModalTab(tab || 'register');
            setIsPrintModalOpen(true);
          }}
          schoolName={schoolName}
          allTransactions={allTransactions}
          selectedTahun={selectedTahun}
          selectedBulan={selectedBulan}
        />
      )}

      {pageViewTab === 'preview-ba' && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border-subtle)'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Lembar Cetak: Berita Acara Pemeriksaan Kas (Sesuai Gambar Referensi)
              </h3>
              <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                Dasar Peraturan Bupati Paser No. 17/2011 dan SK Penunjukan Bendahara BOS SDN 007 Long Ikis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPrintModalTab('berita-acara');
                setIsPrintModalOpen(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 18px',
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(2, 132, 199, 0.4)'
              }}
            >
              <Printer size={16} />
              <span>Buka Jendela Cetak Berita Acara (Ctrl+P)</span>
            </button>
          </div>

          <div style={{
            background: '#52525b',
            padding: '24px 12px',
            borderRadius: '8px',
            overflowX: 'auto',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <DokumenBeritaAcaraKas
              data={formData}
              schoolName={schoolName}
              schoolAddress={schoolAddress}
            />
          </div>
        </div>
      )}

      {pageViewTab === 'preview-register' && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border-subtle)'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Lembar Cetak: Register Penutupan Kas (Sesuai Gambar Referensi)
              </h3>
              <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                Rincian saldo buku, penerimaan, pengeluaran, serta fisik uang kertas &amp; uang logam.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPrintModalTab('register');
                setIsPrintModalOpen(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 18px',
                background: '#8b5cf6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(139, 92, 246, 0.4)'
              }}
            >
              <Printer size={16} />
              <span>Buka Jendela Cetak Register Kas (Ctrl+P)</span>
            </button>
          </div>

          <div style={{
            background: '#52525b',
            padding: '24px 12px',
            borderRadius: '8px',
            overflowX: 'auto',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <DokumenRegisterPenutupanKas
              data={formData}
              schoolName={schoolName}
              schoolAddress={schoolAddress}
            />
          </div>
        </div>
      )}

      {/* 5. MODAL CETAK LEMBAR DOKUMEN RESMI (SAMA PERSIS SEPERTI GAMBAR) */}
      <ModalCetakPenutupanKas
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        data={formData}
        schoolName={schoolName}
        schoolAddress={schoolAddress}
        initialTab={printModalTab}
      />
    </div>
  );
}

const statCardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-md, 10px)',
  padding: '14px 18px',
  boxShadow: 'var(--shadow-sm)'
};
