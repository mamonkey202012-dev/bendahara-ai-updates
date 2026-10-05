import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  fetchLaporanRekap, saveSPJKontrol
} from '../Laporan/laporanApi';
import RekapPajakHeader from './components/RekapPajakHeader';
import RekapPajakFilterBar from './components/RekapPajakFilterBar';
import RekapPajakStats from './components/RekapPajakStats';
import RekapPajakTable from './components/RekapPajakTable';
import ModalCetakRekapPajak from './components/ModalCetakRekapPajak';
import ModalSPJKontrol from '../Laporan/components/ModalSPJKontrol';
import ModalPrintPreview from '../Laporan/components/ModalPrintPreview';
import {
  filterRekapPajakItems, calculateRekapPajakSummary, exportRekapPajakCSV
} from './rekapPajakUtils';

/**
 * Halaman Rekap Pajak
 * Modul Rekapitulasi Pemotongan dan Penyetoran Pajak Belanja BKU per Periode Bulan (Dari Bulan X s/d Bulan Y)
 */
export default function RekapPajakPage({ onRefreshData }) {
  // Filter States
  const [selectedTahun, setSelectedTahun] = useState('all');
  const [startMonth, setStartMonth] = useState(1); // 1 = Januari
  const [endMonth, setEndMonth] = useState(12); // 12 = Desember
  const [pajakType, setPajakType] = useState('all');
  const [ntpnStatus, setNtpnStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Data State
  const [rekapData, setRekapData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Settings State
  const [schoolName, setSchoolName] = useState(() => localStorage.getItem('bosnas_school_name') || 'SMP NEGERI 2 LONG IKIS');
  const [kepsekName, setKepsekName] = useState(() => localStorage.getItem('bosnas_kepsek_name') || 'Mustasiuddin, S.Pd');
  const [kepsekNip, setKepsekNip] = useState(() => localStorage.getItem('bosnas_kepsek_nip') || '198008102005021004');
  const [bendaharaName, setBendaharaName] = useState(() => localStorage.getItem('bosnas_bendahara_name') || 'Rahmat Sutanto, S.Pd');
  const [bendaharaNip, setBendaharaNip] = useState(() => localStorage.getItem('bosnas_bendahara_nip') || '199101032020121013');
  const [verifikator1Name, setVerifikator1Name] = useState(() => localStorage.getItem('bosnas_verifikator1_name') || 'Suwandi, S.Pd');

  // Modals State
  const [isPrintRekapOpen, setIsPrintRekapOpen] = useState(false);
  const [isSPJModalOpen, setIsSPJModalOpen] = useState(false);
  const [isPrintVoucherOpen, setIsPrintVoucherOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const [spjSaveMsg, setSpjSaveMsg] = useState('');
  const [isSavingSPJ, setIsSavingSPJ] = useState(false);
  const [printDocTab, setPrintDocTab] = useState('kuitansi');
  const [checkedListState, setCheckedListState] = useState({});

  // SPJ Form Data untuk Modal Input Pajak
  const [spjFormData, setSpjFormData] = useState({
    voucher_key: '',
    tahun: '2026',
    no_bukti: '',
    nama_vendor: '',
    alamat_vendor: '',
    npwp_vendor: '',
    catatan: '',
    status_kelengkapan: 'perlu_vendor',
    pajak_status: 'bebas',
    pajak_tipe: '',
    pajak_persen: 0,
    pajak_dpp: 0,
    pajak_nominal: 0,
    pajak_netto: 0,
    pajak_ntp: '',
    pajak_ntpn: '',
    pajak_tgl_setor: '',
    pajak_ket: '',
    pajak_rincian_json: '{}',
    nama_kepsek: kepsekName,
    nip_kepsek: kepsekNip,
    nama_bendahara: bendaharaName,
    nip_bendahara: bendaharaNip
  });

  // Sync nama sekolah ke localStorage
  const handleSchoolNameChange = (val) => {
    setSchoolName(val);
    localStorage.setItem('bosnas_school_name', val);
  };

  // Muat Data Rekap BKU dari Backend
  const loadData = useCallback(async (tahun = null) => {
    setIsLoading(true);
    try {
      const targetTahun = tahun !== null ? tahun : selectedTahun;
      const data = await fetchLaporanRekap(targetTahun);
      setRekapData(data);
    } catch (err) {
      console.warn('Gagal memuat rekap laporan perpajakan:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedTahun]);

  useEffect(() => {
    loadData(selectedTahun);
  }, [selectedTahun, loadData]);

  // Filter Items
  const allItems = useMemo(() => {
    return rekapData?.items || [];
  }, [rekapData]);

  const filteredItems = useMemo(() => {
    return filterRekapPajakItems(allItems, {
      selectedTahun,
      startMonth,
      endMonth,
      pajakType,
      ntpnStatus,
      searchQuery
    });
  }, [allItems, selectedTahun, startMonth, endMonth, pajakType, ntpnStatus, searchQuery]);

  // Hitung Ringkasan Finansial Pajak Terfilter
  const summary = useMemo(() => {
    return calculateRekapPajakSummary(filteredItems);
  }, [filteredItems]);

  // Reset Filter ke Default
  const handleResetFilter = () => {
    setStartMonth(1);
    setEndMonth(12);
    setPajakType('all');
    setNtpnStatus('all');
    setSearchQuery('');
  };

  // Ekspor ke CSV / Excel
  const handleExportCSV = () => {
    exportRekapPajakCSV(filteredItems, {
      tahun: selectedTahun,
      startMonth,
      endMonth,
      schoolName
    });
  };

  // Buka Modal Edit Pajak untuk Voucher Tertentu
  const handleOpenEditTax = (item) => {
    setSelectedVoucher(item);
    const spj = item.spj_kontrol || {};

    setSpjFormData({
      voucher_key: item.voucher_key || `${item.tahun || '2026'}::${item.no_bukti}`,
      tahun: item.tahun || '2026',
      no_bukti: item.no_bukti,
      nama_vendor: spj.nama_vendor || spj.nama_pelaku || '',
      alamat_vendor: spj.alamat_vendor || '',
      npwp_vendor: spj.npwp_vendor || '',
      catatan: spj.catatan || '',
      status_kelengkapan: item.status_kelengkapan === 'siap_cetak' ? 'siap_cetak' : 'perlu_vendor',
      // Pajak fields
      pajak_status: spj.pajak_status || (item.ppn || item.pph21 || item.pph23 || item.pph4 ? 'dipungut' : 'bebas'),
      pajak_tipe: spj.pajak_tipe || '',
      pajak_persen: spj.pajak_persen || 0,
      pajak_dpp: spj.pajak_dpp || item.total_pengeluaran || item.pengeluaran || 0,
      pajak_nominal: spj.pajak_nominal || 0,
      pajak_netto: spj.pajak_netto || item.total_pengeluaran || item.pengeluaran || 0,
      pajak_ntp: spj.pajak_ntp || '',
      pajak_ntpn: spj.pajak_ntpn || '',
      pajak_tgl_setor: spj.pajak_tgl_setor || item.tanggal || '',
      pajak_ket: spj.pajak_ket || '',
      pajak_rincian_json: spj.pajak_rincian_json || '{}',
      // Penandatangan
      nama_kepsek: spj.nama_kepsek || kepsekName,
      nip_kepsek: spj.nip_kepsek || kepsekNip,
      nama_bendahara: spj.nama_bendahara || bendaharaName,
      nip_bendahara: spj.nip_bendahara || bendaharaNip,
      jabatan_pekerja: spj.jabatan_pekerja || item.referensi_objek || item.uraian || 'Penyedia Barang / Jasa',
      vol_pekerja: spj.vol_pekerja || '1',
      satuan_pekerja: spj.satuan_pekerja || 'Kegiatan'
    });

    setSpjSaveMsg('');
    setIsSPJModalOpen(true);
  };

  // Simpan Data Pajak SPJ Kontrol
  const handleSaveSPJControl = async (e) => {
    if (e) e.preventDefault();
    try {
      setIsSavingSPJ(true);
      setSpjSaveMsg('');
      await saveSPJKontrol(spjFormData);
      setSpjSaveMsg('Data pajak dan SPJ kontrol berhasil disimpan!');
      await loadData();
      if (onRefreshData) onRefreshData();
      setTimeout(() => {
        setSpjSaveMsg('');
        setIsSPJModalOpen(false);
      }, 1200);
    } catch (err) {
      alert(err.message || 'Gagal menyimpan data pajak SPJ');
    } finally {
      setIsSavingSPJ(false);
    }
  };

  // Buka Modal Cetak Kuitansi SPJ
  const handleOpenPrintVoucher = (item) => {
    setSelectedVoucher(item);
    const spj = item.spj_kontrol || {};

    setSpjFormData({
      voucher_key: item.voucher_key || `${item.tahun || '2026'}::${item.no_bukti}`,
      tahun: item.tahun || '2026',
      no_bukti: item.no_bukti,
      nama_vendor: spj.nama_vendor || spj.nama_pelaku || '',
      alamat_vendor: spj.alamat_vendor || '',
      npwp_vendor: spj.npwp_vendor || '',
      pajak_status: spj.pajak_status || 'bebas',
      pajak_tipe: spj.pajak_tipe || '',
      pajak_persen: spj.pajak_persen || 0,
      pajak_dpp: spj.pajak_dpp || item.total_pengeluaran || 0,
      pajak_nominal: spj.pajak_nominal || 0,
      pajak_netto: spj.pajak_netto || item.total_pengeluaran || 0,
      pajak_ntp: spj.pajak_ntp || '',
      pajak_ntpn: spj.pajak_ntpn || '',
      pajak_tgl_setor: spj.pajak_tgl_setor || '',
      pajak_ket: spj.pajak_ket || '',
      pajak_rincian_json: spj.pajak_rincian_json || '{}',
      nama_kepsek: spj.nama_kepsek || kepsekName,
      nip_kepsek: spj.nip_kepsek || kepsekNip,
      nama_bendahara: spj.nama_bendahara || bendaharaName,
      nip_bendahara: spj.nip_bendahara || bendaharaNip
    });

    setPrintDocTab('kuitansi');
    setIsPrintVoucherOpen(true);
  };

  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '60px' }}>
      {/* 1. Header Rekap Pajak */}
      <RekapPajakHeader
        schoolName={schoolName}
        onSchoolNameChange={handleSchoolNameChange}
        onRefresh={() => loadData()}
        onOpenPrint={() => setIsPrintRekapOpen(true)}
        onExportCSV={handleExportCSV}
        totalFiltered={filteredItems.length}
        isLoading={isLoading}
      />

      {/* 2. Filter Bar (Filter Per Periode Bulan "Dari Bulan X s/d Bulan Y", Tahun, Jenis Pajak, NTPN, Search) */}
      <RekapPajakFilterBar
        selectedTahun={selectedTahun}
        setSelectedTahun={setSelectedTahun}
        availableYears={rekapData?.summary?.available_years || ['2026', '2025', '2024']}
        startMonth={startMonth}
        setStartMonth={setStartMonth}
        endMonth={endMonth}
        setEndMonth={setEndMonth}
        pajakType={pajakType}
        setPajakType={setPajakType}
        ntpnStatus={ntpnStatus}
        setNtpnStatus={setNtpnStatus}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        totalFiltered={filteredItems.length}
        totalAll={allItems.length}
        onResetFilter={handleResetFilter}
      />

      {/* 3. Kartu Statistik & Ringkasan Potongan Pajak */}
      <RekapPajakStats summary={summary} />

      {/* 4. Tabel Rincian Rekapitulasi Pajak */}
      <RekapPajakTable
        items={filteredItems}
        onOpenEditTax={handleOpenEditTax}
        onOpenPrintVoucher={handleOpenPrintVoucher}
        isLoading={isLoading}
      />

      {/* 5. Modal Cetak Rekapitulasi Laporan Resmi */}
      <ModalCetakRekapPajak
        isOpen={isPrintRekapOpen}
        onClose={() => setIsPrintRekapOpen(false)}
        items={filteredItems}
        summary={summary}
        selectedTahun={selectedTahun}
        startMonth={startMonth}
        endMonth={endMonth}
        schoolName={schoolName}
        kepsekName={kepsekName}
        kepsekNip={kepsekNip}
        bendaharaName={bendaharaName}
        bendaharaNip={bendaharaNip}
      />

      {/* 6. Modal Edit Pajak SPJ Kontrol */}
      <ModalSPJKontrol
        isOpen={isSPJModalOpen}
        onClose={() => setIsSPJModalOpen(false)}
        selectedVoucher={selectedVoucher}
        spjFormData={spjFormData}
        setSpjFormData={setSpjFormData}
        isSavingSPJ={isSavingSPJ}
        spjSaveMsg={spjSaveMsg}
        onSaveSPJControl={handleSaveSPJControl}
        onOpenPrintPreview={() => {
          setIsSPJModalOpen(false);
          setIsPrintVoucherOpen(true);
        }}
        onOpenAddWithCode={() => {}}
      />

      {/* 7. Modal Pratinjau Cetak Kuitansi / Bukti Potong Voucher */}
      <ModalPrintPreview
        isOpen={isPrintVoucherOpen}
        onClose={() => setIsPrintVoucherOpen(false)}
        voucher={selectedVoucher}
        spjFormData={spjFormData}
        setSpjFormData={setSpjFormData}
        schoolName={schoolName}
        onSchoolNameChange={handleSchoolNameChange}
        verifikator1Name={verifikator1Name}
        onVerifikator1Change={setVerifikator1Name}
        checkedListState={checkedListState}
        onToggleCheck={(id) => setCheckedListState(prev => ({ ...prev, [id]: !prev[id] }))}
        onCheckAll={() => {}}
        onUncheckAll={() => setCheckedListState({})}
        printDocTab={printDocTab}
        setPrintDocTab={setPrintDocTab}
      />
    </div>
  );
}
