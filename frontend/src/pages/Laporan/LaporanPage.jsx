import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  fetchReferensi, fetchLaporanRekap, createReferensi,
  updateReferensi, deleteReferensi, saveSPJKontrol
} from './laporanApi';
import { SIDEBAR_MENU, DEFAULT_EXPANDED_GROUPS } from './components/laporanConstants';
import LembarCeklistSPJ, { CHECKLIST_ITEMS_SPJ, isBelanjaTransport } from './LembarCeklistSPJ';
import { CHECKLIST_ITEMS_TRANSPORT } from './components/LembarCeklistTransport';

// Sub-components
import LaporanHeader from './components/LaporanHeader';
import LaporanSidebar from './components/LaporanSidebar';
import LaporanStats from './components/LaporanStats';
import LaporanFilterToolbar from './components/LaporanFilterToolbar';
import LaporanTable from './components/LaporanTable';
import ModalReferensi from './components/ModalReferensi';
import ModalEditReferensi from './components/ModalEditReferensi';
import ModalSPJKontrol from './components/ModalSPJKontrol';
import ModalPrintPreview from './components/ModalPrintPreview';
import SubPageUsulKIB from './components/kib/SubPageUsulKIB';
import { parseDateInfo, BULAN_OPTIONS } from '../RekapPajak/rekapPajakUtils';

/**
 * LaporanPage
 * Halaman Utama Laporan Realisasi Kas & Belanja BKU Berdasarkan Blok Belanja
 * Telah dimodularisasi ke dalam sub-komponen untuk mempermudah pemeliharaan jangka panjang.
 */
export default function LaporanPage({ onRefreshData }) {
  // Navigation State in Laporan Sidebar
  // selectedBlok: 'all' | 'bhp' | 'bbj' | 'bjj' | 'bhm'
  const [selectedBlok, setSelectedBlok] = useState('all');
  // selectedSub: 'all' or sub-slug
  const [selectedSub, setSelectedSub] = useState('all');
  // Filter status kelengkapan: 'all' | 'siap_cetak' | 'perlu_vendor' | 'belum_ada_referensi'
  const [statusFilter, setStatusFilter] = useState('all');
  // Filter Tahun Anggaran: 'all' | '2026' | '2024' ... (Mencegah data bertumpuk)
  const [selectedTahun, setSelectedTahun] = useState('all');
  // Filter Bulan & Periode: 'all' | '1'..'12' | 'q1'..'q4' | 'sem1'..'sem2' | 'custom'
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [startMonth, setStartMonth] = useState(1);
  const [endMonth, setEndMonth] = useState(12);

  const handleMonthChange = (mode, customStart = null, customEnd = null) => {
    setSelectedMonth(mode);
    if (mode === 'all') {
      setStartMonth(1);
      setEndMonth(12);
    } else if (['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].includes(mode)) {
      const m = parseInt(mode, 10);
      setStartMonth(m);
      setEndMonth(m);
    } else if (mode === 'q1') {
      setStartMonth(1);
      setEndMonth(3);
    } else if (mode === 'q2') {
      setStartMonth(4);
      setEndMonth(6);
    } else if (mode === 'q3') {
      setStartMonth(7);
      setEndMonth(9);
    } else if (mode === 'q4') {
      setStartMonth(10);
      setEndMonth(12);
    } else if (mode === 'sem1') {
      setStartMonth(1);
      setEndMonth(6);
    } else if (mode === 'sem2') {
      setStartMonth(7);
      setEndMonth(12);
    } else if (mode === 'custom') {
      if (customStart !== null) setStartMonth(customStart);
      if (customEnd !== null) setEndMonth(customEnd);
    }
  };

  // Sidebar Minimize State
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);

  // Table Scroll Reference untuk navigasi rolling & scroll 4 arah
  const tableScrollRef = useRef(null);

  const scrollToBottom = () => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollTo({
        top: tableScrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  const scrollToTop = () => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  const scrollLeft = () => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollBy({
        left: -280,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollBy({
        left: 280,
        behavior: 'smooth'
      });
    }
  };

  // Expanded Sidebar Groups
  const [expandedGroups, setExpandedGroups] = useState(DEFAULT_EXPANDED_GROUPS);

  // Modal Pop-up Kode Referensi
  const [isRefModalOpen, setIsRefModalOpen] = useState(false);
  const [refSearch, setRefSearch] = useState('');
  const [refFilterBlok, setRefFilterBlok] = useState('semua');
  const [refFilterPajak, setRefFilterPajak] = useState('semua');

  // Data State
  const [loading, setLoading] = useState(true);
  const [referensiList, setReferensiList] = useState([]);
  const [rekapData, setRekapData] = useState(null);
  const [reportSearch, setReportSearch] = useState('');

  // Modal Input Kontrol & Cetak SPJ
  const [isSPJModalOpen, setIsSPJModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);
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
    pajak_ntpn: '',
    pajak_tgl_setor: '',
    pajak_ket: '',
    pajak_rincian_json: '{}'
  });
  const [isSavingSPJ, setIsSavingSPJ] = useState(false);
  const [spjSaveMsg, setSpjSaveMsg] = useState('');

  // Print Preview Modal State
  const [isPrintReceiptOpen, setIsPrintReceiptOpen] = useState(false);
  const [printDocTab, setPrintDocTab] = useState('ceklist'); // 'ceklist' | 'kuitansi' | 'all'
  const [schoolName, setSchoolName] = useState(() => localStorage.getItem('bosnas_school_name') || 'SD Negeri 007 Long Ikis');
  const [verifikator1Name, setVerifikator1Name] = useState(() => localStorage.getItem('bosnas_verifikator1') || '');
  const [checkedListState, setCheckedListState] = useState({});

  const handleToggleCheck = (key) => {
    setCheckedListState(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleCheckAll = () => {
    const next = {};
    if (isBelanjaTransport(selectedVoucher)) {
      CHECKLIST_ITEMS_TRANSPORT.forEach(item => {
        next[`transport_${item.id}_ada`] = true;
        next[`transport_${item.id}_sesuai`] = true;
      });
    } else {
      CHECKLIST_ITEMS_SPJ.forEach(item => {
        next[`${item.id}_ada`] = true;
        next[`${item.id}_sesuai`] = true;
      });
    }
    setCheckedListState(next);
  };

  const handleUncheckAll = () => {
    setCheckedListState({});
  };

  const handleSchoolNameChange = (val) => {
    setSchoolName(val);
    localStorage.setItem('bosnas_school_name', val);
  };

  const handleVerifikator1Change = (val) => {
    setVerifikator1Name(val);
    localStorage.setItem('bosnas_verifikator1', val);
  };

  // Modal Tambah / Edit Referensi
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    kode_rekening: '',
    rincian_objek: '',
    ppn: false,
    pph21: false,
    pph22: false,
    pph23: false,
    pph4: false,
    pb1: false,
    sspd: false,
    blok_belanja: 'bbj',
    keterangan: ''
  });
  const [formError, setFormError] = useState('');

  // Load Data dengan dukungan filter tahun anggaran
  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [refs, rekap] = await Promise.all([
        fetchReferensi({ search: refSearch, blok: refFilterBlok, pajak: refFilterPajak }),
        fetchLaporanRekap(selectedTahun)
      ]);
      setReferensiList(refs);
      setRekapData(rekap);
    } catch (err) {
      console.error("Gagal memuat data laporan:", err);
    } finally {
      setLoading(false);
    }
  }, [refSearch, refFilterBlok, refFilterPajak, selectedTahun]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Sidebar Group Toggle
  const toggleGroup = (grp) => {
    setExpandedGroups(prev => ({ ...prev, [grp]: !prev[grp] }));
  };

  // Hitung jumlah transaksi per-bulan untuk badge informasi
  const monthCounts = useMemo(() => {
    const counts = { all: 0 };
    for (let m = 1; m <= 12; m++) counts[m] = 0;
    counts.q1 = 0; counts.q2 = 0; counts.q3 = 0; counts.q4 = 0;
    counts.sem1 = 0; counts.sem2 = 0;

    if (rekapData?.items) {
      rekapData.items.forEach(item => {
        if (selectedTahun !== 'all' && String(item.tahun || '') !== String(selectedTahun)) return;
        if (selectedBlok !== 'all' && item.blok_belanja !== selectedBlok) return;
        if (selectedSub !== 'all' && item.sub_kategori !== selectedSub) return;
        const d = parseDateInfo(item.tanggal, item.tahun);
        if (d.month) {
          counts[d.month] = (counts[d.month] || 0) + 1;
          if (d.month <= 3) counts.q1 += 1;
          else if (d.month <= 6) counts.q2 += 1;
          else if (d.month <= 9) counts.q3 += 1;
          else counts.q4 += 1;

          if (d.month <= 6) counts.sem1 += 1;
          else counts.sem2 += 1;
        }
        counts.all += 1;
      });
    }
    return counts;
  }, [rekapData, selectedTahun, selectedBlok, selectedSub]);

  // Filtered Items for Main Content Table
  const filteredReportItems = useMemo(() => {
    if (!rekapData || !rekapData.items) return [];

    let list = rekapData.items;

    // Filter by Tahun Anggaran (double safety)
    if (selectedTahun !== 'all') {
      list = list.filter(item => String(item.tahun || '') === String(selectedTahun));
    }

    // Filter by Bulan / Periode
    if (selectedMonth !== 'all') {
      list = list.filter(item => {
        const d = parseDateInfo(item.tanggal, item.tahun);
        if (d.month === null) return true;
        return d.month >= startMonth && d.month <= endMonth;
      });
    }

    // Filter by Blok Belanja
    if (selectedBlok !== 'all') {
      list = list.filter(item => item.blok_belanja === selectedBlok);
    }

    // Filter by Sub-Kategori
    if (selectedSub !== 'all') {
      list = list.filter(item => item.sub_kategori === selectedSub);
    }

    // Filter by Status Kelengkapan
    if (statusFilter !== 'all') {
      list = list.filter(item => item.status_kelengkapan === statusFilter);
    }

    // Filter by Search Input
    if (reportSearch.trim()) {
      const q = reportSearch.toLowerCase().trim();
      list = list.filter(item =>
        (item.uraian && item.uraian.toLowerCase().includes(q)) ||
        (item.no_bukti && item.no_bukti.toLowerCase().includes(q)) ||
        (item.kode_rekening && item.kode_rekening.toLowerCase().includes(q)) ||
        (item.referensi_objek && item.referensi_objek.toLowerCase().includes(q)) ||
        (item.spj_kontrol?.nama_vendor && item.spj_kontrol.nama_vendor.toLowerCase().includes(q))
      );
    }

    return list;
  }, [rekapData, selectedTahun, selectedMonth, startMonth, endMonth, selectedBlok, selectedSub, statusFilter, reportSearch]);

  // Hitung Status Counts dinamis sesuai filter tahun dan bulan
  const currentStatusCounts = useMemo(() => {
    let list = rekapData?.items || [];
    if (selectedTahun !== 'all') {
      list = list.filter(item => String(item.tahun || '') === String(selectedTahun));
    }
    if (selectedBlok !== 'all') {
      list = list.filter(item => item.blok_belanja === selectedBlok);
    }
    if (selectedSub !== 'all') {
      list = list.filter(item => item.sub_kategori === selectedSub);
    }
    if (selectedMonth !== 'all') {
      list = list.filter(item => {
        const d = parseDateInfo(item.tanggal, item.tahun);
        if (d.month === null) return true;
        return d.month >= startMonth && d.month <= endMonth;
      });
    }

    return {
      total: list.length,
      siap_cetak: list.filter(i => i.status_kelengkapan === 'siap_cetak').length,
      perlu_vendor: list.filter(i => i.status_kelengkapan === 'perlu_vendor').length,
      belum_ada_referensi: list.filter(i => i.status_kelengkapan === 'belum_ada_referensi').length
    };
  }, [rekapData, selectedTahun, selectedBlok, selectedSub, selectedMonth, startMonth, endMonth]);

  // Statistics for Current View
  const currentViewStats = useMemo(() => {
    const totalPengeluaran = filteredReportItems.reduce((acc, curr) => acc + (curr.total_pengeluaran || curr.pengeluaran || 0), 0);
    const count = filteredReportItems.length;
    const ppn = filteredReportItems.filter(i => i.ppn).length;
    const pph21 = filteredReportItems.filter(i => i.pph21).length;
    const pph22 = filteredReportItems.filter(i => i.pph22).length;
    const pph23 = filteredReportItems.filter(i => i.pph23).length;
    const pph4 = filteredReportItems.filter(i => i.pph4).length;
    const pb1 = filteredReportItems.filter(i => i.pb1).length;
    const totalPajak = filteredReportItems.reduce((acc, curr) => acc + (parseFloat(curr.spj_kontrol?.pajak_nominal) || 0), 0);
    const totalNetto = filteredReportItems.reduce((acc, curr) => {
      const bruto = curr.total_pengeluaran || curr.pengeluaran || 0;
      const pot = parseFloat(curr.spj_kontrol?.pajak_nominal) || 0;
      return acc + (bruto - pot);
    }, 0);
    const siapCetak = filteredReportItems.filter(i => i.status_kelengkapan === 'siap_cetak').length;
    const perluVendor = filteredReportItems.filter(i => i.status_kelengkapan === 'perlu_vendor').length;
    const belumReferensi = filteredReportItems.filter(i => i.status_kelengkapan === 'belum_ada_referensi').length;

    return { totalPengeluaran, totalPajak, totalNetto, count, ppn, pph21, pph22, pph23, pph4, pb1, siapCetak, perluVendor, belumReferensi };
  }, [filteredReportItems]);

  // Active Menu Label
  const activeMenuInfo = useMemo(() => {
    if (selectedBlok === 'all') {
      return { title: 'Semua Laporan BKU', subTitle: 'Rekapitulasi Total Seluruh Transaksi Belanja', color: '#6366f1' };
    }
    const grp = SIDEBAR_MENU.find(m => m.id === selectedBlok);
    const subItem = grp?.subs.find(s => s.id === selectedSub);
    const subLabel = selectedSub === 'all' ? (grp?.subtitle || '') : (subItem?.label || '');
    return {
      title: `${grp?.title || ''} ${grp?.subtitle ? `— ${grp.subtitle}` : ''}`,
      subTitle: subLabel,
      color: grp?.color || '#6366f1'
    };
  }, [selectedBlok, selectedSub]);

  // Handle Edit/Add Referensi from Popup
  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      kode_rekening: '',
      rincian_objek: '',
      ppn: false,
      pph21: false,
      pph22: false,
      pph23: false,
      pph4: false,
      pb1: false,
      sspd: false,
      blok_belanja: 'bbj',
      keterangan: ''
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  // Langsung buka modal tambah kode referensi baru dari status "Belum Ada Referensi"
  const handleOpenAddWithCode = (kode) => {
    setEditingItem(null);
    setFormData({
      kode_rekening: (kode || '').trim(),
      rincian_objek: '',
      ppn: true,
      pph21: false,
      pph22: false,
      pph23: false,
      pph4: false,
      pb1: false,
      sspd: false,
      blok_belanja: 'bhp',
      keterangan: 'Ditambahkan otomatis dari status kelengkapan BKU'
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      kode_rekening: item.kode_rekening,
      rincian_objek: item.rincian_objek,
      ppn: Boolean(item.ppn),
      pph21: Boolean(item.pph21),
      pph22: Boolean(item.pph22),
      pph23: Boolean(item.pph23),
      pph4: Boolean(item.pph4),
      pb1: Boolean(item.pb1),
      sspd: Boolean(item.sspd),
      blok_belanja: item.blok_belanja || 'bbj',
      keterangan: item.keterangan || ''
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleSaveReferensi = async (e) => {
    e.preventDefault();
    if (!formData.kode_rekening.trim() || !formData.rincian_objek.trim()) {
      setFormError('Kode Rekening dan Rincian Objek wajib diisi!');
      return;
    }

    try {
      if (editingItem) {
        await updateReferensi(editingItem.id, formData);
      } else {
        await createReferensi(formData);
      }
      setIsEditModalOpen(false);
      loadAllData();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan kode referensi.');
    }
  };

  const handleDeleteReferensi = async (item) => {
    if (window.confirm(`Yakin ingin menghapus kode rekening ${item.kode_rekening} (${item.rincian_objek})?`)) {
      try {
        await deleteReferensi(item.id);
        loadAllData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // ==============================================================
  // KONTROL DOKUMEN SPJ & AKSI CETAK
  // ==============================================================
  const handleOpenSPJKontrol = (item) => {
    setSelectedVoucher(item);
    const savedKepsek = localStorage.getItem('bosnas_kepsek_name') || 'Mustasiuddin, S.Pd';
    const savedNipKepsek = localStorage.getItem('bosnas_kepsek_nip') || '198008102005021004';
    const savedBendahara = localStorage.getItem('bosnas_bendahara_name') || 'Rahmat Sutanto, S.Pd';
    const savedNipBendahara = localStorage.getItem('bosnas_bendahara_nip') || '199101032020121013';

    setSpjFormData({
      voucher_key: item.voucher_key || `${item.tahun || '2026'}::${item.no_bukti}`,
      tahun: item.tahun || '2026',
      no_bukti: item.no_bukti,
      nama_vendor: item.spj_kontrol?.nama_vendor || item.spj_kontrol?.nama_pelaku || '',
      alamat_vendor: item.spj_kontrol?.alamat_vendor || '',
      npwp_vendor: item.spj_kontrol?.npwp_vendor || '',
      catatan: item.spj_kontrol?.catatan || '',
      status_kelengkapan: item.status_kelengkapan === 'siap_cetak' ? 'siap_cetak' : 'perlu_vendor',
      // Form Input Pajak Data
      pajak_status: item.spj_kontrol?.pajak_status || (item.ppn || item.pph21 || item.pph23 || item.pph4 ? 'dipungut' : 'bebas'),
      pajak_tipe: item.spj_kontrol?.pajak_tipe || '',
      pajak_persen: item.spj_kontrol?.pajak_persen || 0,
      pajak_dpp: item.spj_kontrol?.pajak_dpp || item.total_pengeluaran || item.pengeluaran || 0,
      pajak_nominal: item.spj_kontrol?.pajak_nominal || 0,
      pajak_netto: item.spj_kontrol?.pajak_netto || item.total_pengeluaran || item.pengeluaran || 0,
      pajak_ntpn: item.spj_kontrol?.pajak_ntpn || '',
      pajak_tgl_setor: item.spj_kontrol?.pajak_tgl_setor || item.tanggal || '',
      pajak_ket: item.spj_kontrol?.pajak_ket || '',
      pajak_rincian_json: item.spj_kontrol?.pajak_rincian_json || '{}',
      nama_kepsek: item.spj_kontrol?.nama_kepsek || savedKepsek,
      nip_kepsek: item.spj_kontrol?.nip_kepsek || savedNipKepsek,
      nama_bendahara: item.spj_kontrol?.nama_bendahara || savedBendahara,
      nip_bendahara: item.spj_kontrol?.nip_bendahara || savedNipBendahara,
      jabatan_pekerja: item.spj_kontrol?.jabatan_pekerja || item.referensi_objek || item.uraian || 'Pekerja Jasa Administrasi',
      vol_pekerja: item.spj_kontrol?.vol_pekerja || '1',
      satuan_pekerja: item.spj_kontrol?.satuan_pekerja || 'Per Bulan',
      // Fields Khusus Belanja Transportasi / Perjalanan Dinas
      nama_pelaku: item.spj_kontrol?.nama_pelaku || item.spj_kontrol?.nama_vendor || 'Nama Guru / Pegawai, S.Pd',
      nip_pelaku: item.spj_kontrol?.nip_pelaku || '198001012010011001',
      pangkat_gol: item.spj_kontrol?.pangkat_gol || 'Penata Muda / III/a',
      jabatan_pelaku: item.spj_kontrol?.jabatan_pelaku || 'Guru Kelas / Pegawai',
      maksud_perjadin: item.spj_kontrol?.maksud_perjadin || item.uraian || 'Biaya Transportasi Perjalanan Dinas',
      tempat_tujuan: item.spj_kontrol?.tempat_tujuan || 'Tana Paser',
      jabatan_tujuan: item.spj_kontrol?.jabatan_tujuan || 'Ketua KKKS Kecamatan Long Ikis',
      nama_pejabat_tujuan: item.spj_kontrol?.nama_pejabat_tujuan || 'Nama Pejabat Tujuan, S.Pd',
      nip_pejabat_tujuan: item.spj_kontrol?.nip_pejabat_tujuan || '197001011995031001',
      trips_json: item.spj_kontrol?.trips_json || ''
    });
    setSpjSaveMsg('');
    setIsSPJModalOpen(true);
  };

  const handleSaveSPJControl = async (e) => {
    if (e) e.preventDefault();
    try {
      setIsSavingSPJ(true);
      setSpjSaveMsg('');
      await saveSPJKontrol(spjFormData);
      setSpjSaveMsg('Data kontrol SPJ berhasil disimpan!');
      await loadAllData();
      setTimeout(() => setSpjSaveMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Gagal menyimpan data kontrol');
    } finally {
      setIsSavingSPJ(false);
    }
  };

  const handleOpenPrintPreview = async () => {
    // Auto-save perubahan kontrol sebelum cetak
    if (spjFormData.nama_vendor.trim() && spjFormData.status_kelengkapan !== 'siap_cetak') {
      spjFormData.status_kelengkapan = 'siap_cetak';
    }
    await saveSPJKontrol(spjFormData);
    await loadAllData();

    // Tutup ModalSPJKontrol agar tidak menumpuk dan membuka ModalPrintPreview secara bersih
    setIsSPJModalOpen(false);
    setPrintDocTab('ceklist');
    setIsPrintReceiptOpen(true);
  };

  return (
    <div style={{
      width: '100%',
      maxWidth: '100%',
      padding: '16px 20px 60px 20px',
      margin: '0 auto',
      boxSizing: 'border-box'
    }}>
      {/* Top Header Bar */}
      <LaporanHeader
        referensiCount={referensiList.length}
        onOpenRefModal={() => setIsRefModalOpen(true)}
        onRefreshData={loadAllData}
      />

      {/* Main 2-Column Layout: Sidebar (Left) + Content (Right) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isSidebarMinimized ? '60px 1fr' : '220px 1fr',
        gap: '14px',
        alignItems: 'start',
        transition: 'grid-template-columns 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
      }}>
        {/* Sidebar Navigasi Blok Belanja & Sub-Kategori */}
        <LaporanSidebar
          sidebarMenu={SIDEBAR_MENU}
          selectedBlok={selectedBlok}
          setSelectedBlok={setSelectedBlok}
          selectedSub={selectedSub}
          setSelectedSub={setSelectedSub}
          expandedGroups={expandedGroups}
          toggleGroup={toggleGroup}
          isSidebarMinimized={isSidebarMinimized}
          setIsSidebarMinimized={setIsSidebarMinimized}
          rekapData={rekapData}
          onOpenRefModal={() => setIsRefModalOpen(true)}
        />

        {/* Content Area (Tabel & Filter atau Sub Halaman KIB) */}
        <main style={{ minWidth: 0, overflow: 'hidden' }}>
          {selectedBlok === 'bhm' && selectedSub === 'usul_kib' ? (
            /* Sub Halaman Khusus Form Input & Pengelolaan Usulan KIB */
            <SubPageUsulKIB
              selectedYear={selectedTahun !== 'all' ? selectedTahun : '2026'}
              availableYears={rekapData?.summary?.available_years || ['2026', '2025', '2024', '2023']}
              schoolName={schoolName}
            />
          ) : (
            <>
              {/* Active Block Summary Card */}
              <LaporanStats
                activeMenuInfo={activeMenuInfo}
                currentViewStats={currentViewStats}
              />

              {/* Search & Filter Toolbar with Month and Year Filter */}
              <LaporanFilterToolbar
                reportSearch={reportSearch}
                setReportSearch={setReportSearch}
                selectedTahun={selectedTahun}
                setSelectedTahun={setSelectedTahun}
                availableYears={rekapData?.summary?.available_years || []}
                selectedMonth={selectedMonth}
                startMonth={startMonth}
                endMonth={endMonth}
                onMonthChange={handleMonthChange}
                monthCounts={monthCounts}
                totalFiltered={filteredReportItems.length}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                statusCounts={currentStatusCounts}
                totalAll={rekapData?.items?.length || 0}
              />

              {/* Transactions Report Table */}
              <LaporanTable
                tableScrollRef={tableScrollRef}
                filteredReportItems={filteredReportItems}
                loading={loading}
                scrollLeft={scrollLeft}
                scrollRight={scrollRight}
                scrollToTop={scrollToTop}
                scrollToBottom={scrollToBottom}
                currentViewStats={currentViewStats}
                handleOpenAddWithCode={handleOpenAddWithCode}
                handleOpenSPJKontrol={handleOpenSPJKontrol}
              />
            </>
          )}
        </main>
      </div>

      {/* Modal Pop-up Master Kode Referensi */}
      <ModalReferensi
        isOpen={isRefModalOpen}
        onClose={() => setIsRefModalOpen(false)}
        referensiList={referensiList}
        refSearch={refSearch}
        setRefSearch={setRefSearch}
        refFilterBlok={refFilterBlok}
        setRefFilterBlok={setRefFilterBlok}
        refFilterPajak={refFilterPajak}
        setRefFilterPajak={setRefFilterPajak}
        onOpenAdd={handleOpenAdd}
        onOpenEdit={handleOpenEdit}
        onDeleteReferensi={handleDeleteReferensi}
      />

      {/* Modal Tambah / Edit Kode Referensi */}
      <ModalEditReferensi
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        editingItem={editingItem}
        formData={formData}
        setFormData={setFormData}
        formError={formError}
        onSave={handleSaveReferensi}
      />

      {/* Modal Kontrol SPJ & Input Data Rekanan */}
      <ModalSPJKontrol
        isOpen={isSPJModalOpen}
        onClose={() => setIsSPJModalOpen(false)}
        selectedVoucher={selectedVoucher}
        spjFormData={spjFormData}
        setSpjFormData={setSpjFormData}
        isSavingSPJ={isSavingSPJ}
        spjSaveMsg={spjSaveMsg}
        onSaveSPJControl={handleSaveSPJControl}
        onOpenPrintPreview={handleOpenPrintPreview}
        onOpenAddWithCode={handleOpenAddWithCode}
      />

      {/* Modal Pratinjau Cetak Lembar Ceklist & Kuitansi SPJ */}
      <ModalPrintPreview
        isOpen={isPrintReceiptOpen}
        onClose={() => setIsPrintReceiptOpen(false)}
        voucher={selectedVoucher}
        spjFormData={spjFormData}
        setSpjFormData={setSpjFormData}
        schoolName={schoolName}
        onSchoolNameChange={handleSchoolNameChange}
        verifikator1Name={verifikator1Name}
        onVerifikator1Change={handleVerifikator1Change}
        checkedListState={checkedListState}
        onToggleCheck={handleToggleCheck}
        onCheckAll={handleCheckAll}
        onUncheckAll={handleUncheckAll}
        printDocTab={printDocTab}
        setPrintDocTab={setPrintDocTab}
      />
    </div>
  );
}
