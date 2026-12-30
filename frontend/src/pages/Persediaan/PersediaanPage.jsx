import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus, Printer, RefreshCw, Edit2, Trash2, X, Search,
  Download, CheckCircle2, AlertCircle, BookOpen, ChevronDown, ChevronUp,
  ArrowDownLeft, ArrowUpRight, BarChart3, CopyCheck, FileSpreadsheet, Save, Sparkles,
  Layers, FileText, FileUp
} from 'lucide-react';
import {
  fetchPersediaan,
  fetchPersediaanKodeRekening,
  fetchPersediaanAkumulasi,
  fetchPersediaanSatuan,
  autoFillPersediaanSatuan,
  savePersediaan,
  deletePersediaan,
  syncPersediaanFromBHP,
  syncPengeluaranFromPenerimaan
} from '../Laporan/laporanApi';
import LembarCetakPersediaan from './LembarCetakPersediaan';
import LembarCetakKartuPersediaan from './LembarCetakKartuPersediaan';
import LembarCetakGabunganBOSP from './LembarCetakGabunganBOSP';
import LembarCetakBeritaAcaraPersediaan from './LembarCetakBeritaAcaraPersediaan';
import LembarCetakRekapitulasiPersediaan from './LembarCetakRekapitulasiPersediaan';
import { buildRekapitulasiPersediaan } from './rekapitulasiPersediaanEngine';
import { exportRekapitulasiPersediaanXlsx } from './rekapitulasiExport';
import { PersediaanSidebarLayout, PersediaanDashboardView } from './PersediaanSidebarLayout';
import PersediaanProfilView from './PersediaanProfilView';
import ModalImportPdfBHP from './ModalImportPdfBHP';
import { printElementById, usePrintModalBodyClass } from '../../utils/printDocument';

const BULAN_LIST = [
  { value: '01', short: 'Jan', name: 'Januari' },
  { value: '02', short: 'Feb', name: 'Februari' },
  { value: '03', short: 'Mar', name: 'Maret' },
  { value: '04', short: 'Apr', name: 'April' },
  { value: '05', short: 'Mei', name: 'Mei' },
  { value: '06', short: 'Jun', name: 'Juni' },
  { value: '07', short: 'Jul', name: 'Juli' },
  { value: '08', short: 'Agu', name: 'Agustus' },
  { value: '09', short: 'Sep', name: 'September' },
  { value: '10', short: 'Okt', name: 'Oktober' },
  { value: '11', short: 'Nov', name: 'November' },
  { value: '12', short: 'Des', name: 'Desember' }
];

const RANGE_PRESETS = [
  { label: 'Akumulasi Bln 1–12', start: '01', end: '12' },
  { label: 'TW 1 (Jan–Mar)', start: '01', end: '03' },
  { label: 'TW 2 (Apr–Jun)', start: '04', end: '06' },
  { label: 'TW 3 (Jul–Sep)', start: '07', end: '09' },
  { label: 'TW 4 (Okt–Des)', start: '10', end: '12' },
  { label: 'Sem 1 (Jan–Jun)', start: '01', end: '06' },
  { label: 'Sem 2 (Jul–Des)', start: '07', end: '12' }
];

// Daftar lengkap 55+ satuan standar pembelanjaan sekolah / BOS / ARKAS / Permendagri
const DEFAULT_SATUAN_OPTIONS = [
  'Pcs', 'Buah', 'Unit', 'Set', 'Paket', 'Pak', 'Pack', 'Rim', 'Lembar',
  'Eksemplar', 'Buku', 'Jilid', 'Botol', 'Kg', 'Gram', 'Ons', 'Liter', 'Ml',
  'Galon', 'Jerigen', 'Kaleng', 'Pail', 'Tube', 'Sachet', 'Strip', 'Vial',
  'Ampul', 'Kotak', 'Box', 'Dus', 'Dos', 'Karton', 'Lusin', 'Kodi', 'Gross',
  'Roll', 'Gulung', 'Meter', 'Cm', 'Batang', 'Biji', 'Ikat', 'Karung', 'Sak',
  'Pasang', 'Tabung', 'Keping', 'Blok', 'Bungkus', 'KWh', 'VA', 'Kegiatan',
  'Orang', 'Bulan', 'Tahun'
];

const DOKUMEN_OPTIONS = ['Nota Pesanan', 'Kwitansi', 'Faktur', 'Berita Acara Serah Terima', 'Nota Pembelian', 'Surat Pengeluaran Barang'];
const PENGGUNAAN_SUGGESTIONS = ['Kepsek & Guru', 'Petugas Kebersihan', 'Operasional Sekolah', 'Kegiatan Belajar Mengajar', 'Ruang UKS', 'Pemeliharaan Sekolah', 'Kegiatan Olahraga', 'Tata Usaha'];

export default function PersediaanPage({
  availableYears = ['2026', '2025', '2024', '2023'],
  onRefreshData
}) {
  // Active tab: 'dashboard' | 'profil' | 'master' | 'penerimaan' | 'pengeluaran' | 'kartu' | 'rekapitulasi' | 'gabungan' | 'berita_acara' | 'akumulasi'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Filters & Accumulated Month Range (default Bulan 1 s/d 12)
  const [selectedYear, setSelectedYear] = useState(availableYears?.[0] || '2026');
  const [startMonth, setStartMonth] = useState('01');
  const [endMonth, setEndMonth] = useState('12');
  const [selectedRekening, setSelectedRekening] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Datasets
  const [penerimaanItems, setPenerimaanItems] = useState([]);
  const [pengeluaranItems, setPengeluaranItems] = useState([]);
  const [allPeriodPenerimaan, setAllPeriodPenerimaan] = useState([]);
  const [allPeriodPengeluaran, setAllPeriodPengeluaran] = useState([]);
  const [akumulasiData, setAkumulasiData] = useState(null);
  const [kodeRekeningList, setKodeRekeningList] = useState([]);
  const [satuanOptions, setSatuanOptions] = useState(DEFAULT_SATUAN_OPTIONS);
  const [showRefPanel, setShowRefPanel] = useState(false);
  const [showPrintInfoPanel, setShowPrintInfoPanel] = useState(false);
  const [inlineNamaDrafts, setInlineNamaDrafts] = useState({});
  const [savingNamaId, setSavingNamaId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [syncingBku, setSyncingBku] = useState(false);
  const [syncingKeluar, setSyncingKeluar] = useState(false);
  const [autoFillingSatuan, setAutoFillingSatuan] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  // School & signers
  const [schoolName, setSchoolName] = useState(() => localStorage.getItem('bosnas_school_name') || 'SD Negeri 007 Long Ikis');
  const [kepsekName, setKepsekName] = useState(() => localStorage.getItem('bosnas_kepsek_name') || 'Mustasiuddin, S.Pd');
  const [kepsekNip, setKepsekNip] = useState(() => localStorage.getItem('bosnas_kepsek_nip') || '19800810 200502 1 004');
  const [pengurusName, setPengurusName] = useState(() => localStorage.getItem('bosnas_pengurus_barang_name') || 'Nur Idawati, S.Pd.SD');
  const [pengurusNip, setPengurusNip] = useState(() => localStorage.getItem('bosnas_pengurus_barang_nip') || '19860518 202221 2 014');
  const [tglDokumen, setTglDokumen] = useState(() => localStorage.getItem('persediaan_tgl_dokumen') || '');
  const [kotaTtd, setKotaTtd] = useState(() => localStorage.getItem('persediaan_kota_ttd') || 'Long Ikis');
  const [defaultGudang, setDefaultGudang] = useState(() => localStorage.getItem('persediaan_default_gudang') || 'Gudang Sekolah');
  const [defaultPenyedia, setDefaultPenyedia] = useState(() => localStorage.getItem('persediaan_default_penyedia') || 'Penyedia Barang / SIPLah');
  const [defaultPenggunaan, setDefaultPenggunaan] = useState(() => localStorage.getItem('persediaan_default_penggunaan') || 'Guru dan Tendik');

  // Pengaturan Laporan Gabungan BOSP & Berita Acara Stock Opname
  const [gabunganShowEmpty, setGabunganShowEmpty] = useState(false);
  const [gabunganPeriodeLabel, setGabunganPeriodeLabel] = useState('');
  const [gabunganBulanLabel, setGabunganBulanLabel] = useState('');

  // Pengaturan Rekapitulasi Sisa Stok Persediaan (14 Kolom)
  const [rekapSkpd, setRekapSkpd] = useState(() => localStorage.getItem('persediaan_rekap_skpd') || localStorage.getItem('bosnas_school_name') || 'SD Negeri 007 Long Ikis');
  const [rekapKabKota, setRekapKabKota] = useState(() => localStorage.getItem('persediaan_rekap_kab') || 'Kab. Paser');
  const [rekapProvinsi, setRekapProvinsi] = useState(() => localStorage.getItem('persediaan_rekap_prov') || 'Kalimantan Timur');
  const [exportingRekapXlsx, setExportingRekapXlsx] = useState(false);

  const [baNomor, setBaNomor] = useState(() => localStorage.getItem('persediaan_ba_nomor') || '422/096/SDN.007-LI/IX/2026');
  const [baTanggal, setBaTanggal] = useState(() => localStorage.getItem('persediaan_ba_tanggal') || '30 September 2026');
  const [baBasisHitung, setBaBasisHitung] = useState(() => localStorage.getItem('persediaan_ba_basis_hitung') || 'penerimaan'); // 'penerimaan' | 'pengeluaran' | 'sisa'
  const [baSchoolFullName, setBaSchoolFullName] = useState(() => localStorage.getItem('persediaan_ba_school_full') || 'SEKOLAH DASAR NEGERI 007 LONG IKIS');
  const [baKabupaten, setBaKabupaten] = useState(() => localStorage.getItem('persediaan_ba_kabupaten') || 'PEMERINTAH KABUPATEN PASER');
  const [baDinas, setBaDinas] = useState(() => localStorage.getItem('persediaan_ba_dinas') || 'DINAS PENDIDIKAN DAN KEBUDAYAAN');
  const [baKecamatan, setBaKecamatan] = useState(() => localStorage.getItem('persediaan_ba_kecamatan') || 'KECAMATAN LONG IKIS');
  const [baSchoolAddress, setBaSchoolAddress] = useState(() => localStorage.getItem('persediaan_ba_address') || 'Jl. Teluk Adang Desa Muara Adang Kecamatan Long Ikis Kabupaten Paser Provinsi Kalimantan Timur');
  const [baNpsn, setBaNpsn] = useState(() => localStorage.getItem('persediaan_ba_npsn') || '30405405');
  const [baEmail, setBaEmail] = useState(() => localStorage.getItem('persediaan_ba_email') || 'sdnegeri007li@gmail.com');
  const [baNss, setBaNss] = useState(() => localStorage.getItem('persediaan_ba_nss') || '101160105007');
  const [baKepsekPangkat, setBaKepsekPangkat] = useState(() => localStorage.getItem('persediaan_ba_kepsek_pangkat') || 'Penata Tingkat I / III/d');
  const [baKepsekJabatan, setBaKepsekJabatan] = useState(() => localStorage.getItem('persediaan_ba_kepsek_jabatan') || '');
  const [baLogoKiri, setBaLogoKiri] = useState(() => localStorage.getItem('persediaan_ba_logo_kiri') || '');
  const [baLogoKanan, setBaLogoKanan] = useState(() => localStorage.getItem('persediaan_ba_logo_kanan') || '');
  const [baPengurusPangkat, setBaPengurusPangkat] = useState(() => localStorage.getItem('persediaan_ba_pengurus_pangkat') || 'IX (Sembilan)');
  const [baPengurusJabatan, setBaPengurusJabatan] = useState(() => localStorage.getItem('persediaan_ba_pengurus_jabatan') || 'Guru (Pengurus Barang Pembantu)');

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isImportPdfModalOpen, setIsImportPdfModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printMode, setPrintMode] = useState('pengeluaran'); // 'penerimaan' | 'pengeluaran' | 'both' | 'gabungan' | 'berita_acara' | 'kartu_all'
  const [editingItem, setEditingItem] = useState(null);
  const [formError, setFormError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  // Dedicated Kartu Persediaan Modal (dari tombol Cetak di kolom Aksi)
  const [isKartuModalOpen, setIsKartuModalOpen] = useState(false);
  const [kartuDraft, setKartuDraft] = useState(null);
  const [kartuSaving, setKartuSaving] = useState(false);

  usePrintModalBodyClass(
    isPrintModalOpen || isKartuModalOpen,
    isPrintModalOpen && printMode === 'berita_acara' ? 'portrait' : 'landscape'
  );

  const [formData, setFormData] = useState({
    jenis_transaksi: 'pengeluaran',
    tahun: '2026',
    bulan: '05',
    tanggal: '',
    kode_rekening: '5.1.02.01.01.0024',
    kategori_barang: 'Alat Tulis Kantor',
    dokumen_nomor: '',
    dokumen_nama: 'Nota Pesanan',
    penyedia: '',
    ba_penerimaan_nomor: '',
    ba_penerimaan_tanggal: '',
    kode_barang: '1.1.12.01.03.0001.00001',
    nama_barang: '',
    nusp: '-',
    spesifikasi_barang: '-',
    gudang: 'Gudang Sekolah',
    merk: '',
    penggunaan: 'Guru dan Tendik',
    saldo_awal: 0,
    jumlah: 1,
    satuan_barang: 'Buah',
    harga_satuan: 0,
    nilai_total: 0,
    keterangan: ''
  });

  // Ensure startMonth <= endMonth
  const normalizedRange = useMemo(() => {
    const s = parseInt(startMonth, 10) || 1;
    const e = parseInt(endMonth, 10) || 12;
    return {
      start: String(Math.min(s, e)).padStart(2, '0'),
      end: String(Math.max(s, e)).padStart(2, '0')
    };
  }, [startMonth, endMonth]);

  const periodSubtitle = useMemo(() => {
    const yr = selectedYear && selectedYear !== 'all' ? selectedYear : '2026';
    const sObj = BULAN_LIST.find((b) => b.value === normalizedRange.start);
    const eObj = BULAN_LIST.find((b) => b.value === normalizedRange.end);
    if (sObj && eObj) {
      if (sObj.value === eObj.value) {
        return `BULAN ${sObj.name.toUpperCase()} TAHUN ${yr}`;
      }
      return `BULAN ${sObj.name.toUpperCase()} - ${eObj.name.toUpperCase()} TAHUN ${yr}`;
    }
    return `BULAN JANUARI - DESEMBER TAHUN ${yr}`;
  }, [selectedYear, normalizedRange]);

  const loadMasterMeta = useCallback(async () => {
    try {
      const [rekList, satList] = await Promise.all([
        fetchPersediaanKodeRekening(),
        fetchPersediaanSatuan().catch(() => DEFAULT_SATUAN_OPTIONS)
      ]);
      setKodeRekeningList(rekList);
      if (Array.isArray(satList) && satList.length > 0) {
        const merged = [...DEFAULT_SATUAN_OPTIONS];
        const lowerSet = new Set(merged.map((s) => s.toLowerCase()));
        satList.forEach((u) => {
          if (u && !lowerSet.has(u.toLowerCase())) {
            merged.push(u);
            lowerSet.add(u.toLowerCase());
          }
        });
        setSatuanOptions(merged);
      }
    } catch (err) {
      console.error('Gagal memuat master kode rekening & satuan:', err);
    }
  }, []);

  const loadAllPersediaan = useCallback(async () => {
    try {
      setLoading(true);
      const [terima, keluar, allTerima, allKeluar, akum] = await Promise.all([
        fetchPersediaan({
          tahun: selectedYear,
          kode_rekening: selectedRekening,
          jenis: 'penerimaan',
          start_month: normalizedRange.start,
          end_month: normalizedRange.end
        }),
        fetchPersediaan({
          tahun: selectedYear,
          kode_rekening: selectedRekening,
          jenis: 'pengeluaran',
          start_month: normalizedRange.start,
          end_month: normalizedRange.end
        }),
        fetchPersediaan({
          tahun: 'all',
          kode_rekening: selectedRekening,
          jenis: 'penerimaan',
          start_month: '01',
          end_month: '12'
        }),
        fetchPersediaan({
          tahun: 'all',
          kode_rekening: selectedRekening,
          jenis: 'pengeluaran',
          start_month: '01',
          end_month: '12'
        }),
        fetchPersediaanAkumulasi(selectedYear)
      ]);
      setPenerimaanItems(terima);
      setPengeluaranItems(keluar);
      setAllPeriodPenerimaan(allTerima);
      setAllPeriodPengeluaran(allKeluar);
      setAkumulasiData(akum);
    } catch (err) {
      console.error('Gagal memuat data Persediaan:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedYear, selectedRekening, normalizedRange]);

  useEffect(() => {
    loadMasterMeta();
  }, [loadMasterMeta]);

  useEffect(() => {
    loadAllPersediaan();
  }, [loadAllPersediaan]);

  // Filter helper
  const filterBySearch = useCallback((list) => {
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter((item) =>
      (item.nama_barang && item.nama_barang.toLowerCase().includes(q)) ||
      (item.dokumen_nomor && item.dokumen_nomor.toLowerCase().includes(q)) ||
      (item.kode_barang && item.kode_barang.toLowerCase().includes(q)) ||
      (item.kode_rekening && item.kode_rekening.toLowerCase().includes(q)) ||
      (item.kategori_barang && item.kategori_barang.toLowerCase().includes(q)) ||
      (item.satuan_barang && item.satuan_barang.toLowerCase().includes(q)) ||
      (item.spesifikasi_barang && item.spesifikasi_barang.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredPenerimaan = useMemo(() => filterBySearch(penerimaanItems), [penerimaanItems, filterBySearch]);
  const filteredPengeluaran = useMemo(() => filterBySearch(pengeluaranItems), [pengeluaranItems, filterBySearch]);
  const activeItems = activeTab === 'penerimaan' ? filteredPenerimaan : filteredPengeluaran;

  // Engine Kalkulasi Terpusat Rekapitulasi Sisa Stok Persediaan (14 Kolom)
  const rekapitulasiData = useMemo(() => {
    const srcMasuk = filterBySearch(allPeriodPenerimaan);
    const srcKeluar = filterBySearch(allPeriodPengeluaran);
    return buildRekapitulasiPersediaan({
      allPenerimaan: srcMasuk,
      allPengeluaran: srcKeluar,
      kodeRekeningList,
      tahun: selectedYear,
      startMonth: normalizedRange.start,
      endMonth: normalizedRange.end
    });
  }, [allPeriodPenerimaan, allPeriodPengeluaran, filterBySearch, kodeRekeningList, selectedYear, normalizedRange]);

  const handleExportRekapXlsx = async () => {
    setExportingRekapXlsx(true);
    try {
      const res = await exportRekapitulasiPersediaanXlsx({
        rekapData: rekapitulasiData,
        schoolName,
        skpd: rekapSkpd || schoolName,
        kabKota: rekapKabKota,
        provinsi: rekapProvinsi
      });
      setStatusBanner({
        type: 'success',
        text: `Berhasil mengekspor file Excel: ${res.fileName} (1 sheet bersih siap arsip).`
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message });
    } finally {
      setExportingRekapXlsx(false);
    }
  };

  // Bangun data KARTU PERSEDIAAN BARANG untuk satu baris (mencocokkan pasangan MASUK & KELUAR)
  const buildCardFromItem = useCallback((item) => {
    if (!item) return null;
    const isPengeluaran = item.jenis_transaksi === 'pengeluaran';
    let masukObj = null;
    let keluarObj = null;

    if (isPengeluaran) {
      keluarObj = item;
      masukObj =
        penerimaanItems.find((p) => item.sumber_penerimaan_id && p.id === item.sumber_penerimaan_id) ||
        penerimaanItems.find(
          (p) =>
            p.nama_barang === item.nama_barang &&
            p.dokumen_nomor === item.dokumen_nomor &&
            p.kode_rekening === item.kode_rekening
        ) ||
        penerimaanItems.find((p) => p.nama_barang === item.nama_barang) ||
        null;
    } else {
      masukObj = item;
      keluarObj =
        pengeluaranItems.find((k) => k.sumber_penerimaan_id === item.id) ||
        pengeluaranItems.find(
          (k) =>
            k.nama_barang === item.nama_barang &&
            k.dokumen_nomor === item.dokumen_nomor &&
            k.kode_rekening === item.kode_rekening
        ) ||
        pengeluaranItems.find((k) => k.nama_barang === item.nama_barang) ||
        null;
    }

    const base = masukObj || keluarObj || item;
    const refObj = kodeRekeningList.find((r) => r.kode_rekening === base.kode_rekening);
    const kategoriLabel = base.kategori_barang || refObj?.nama_barang || 'Belanja Barang Habis Pakai';

    const masukVol = masukObj ? Number(masukObj.jumlah) || 0 : 0;
    const masukHarga = masukObj ? Number(masukObj.harga_satuan) || 0 : Number(keluarObj?.harga_satuan) || 0;
    const masukJumlah = masukObj ? Number(masukObj.nilai_total) || masukVol * masukHarga : 0;

    const keluarVol = keluarObj ? Number(keluarObj.jumlah) || 0 : 0;
    const keluarHarga = keluarObj ? Number(keluarObj.harga_satuan) || masukHarga : masukHarga;
    const keluarJumlah = keluarObj ? Number(keluarObj.nilai_total) || keluarVol * keluarHarga : 0;

    return {
      key: `${base.id}-${keluarObj?.id || 'none'}`,
      masuk_id: masukObj?.id || null,
      keluar_id: keluarObj?.id || null,
      sourceItem: item,
      masukObj,
      keluarObj,
      kategori_barang: kategoriLabel,
      kode_rekening: base.kode_rekening || '',
      kode_barang: base.kode_barang || '',
      dokumen_nama: base.dokumen_nama || 'Nota Pesanan',
      nusp: base.nusp || '-',
      saldo_awal: Number(base.saldo_awal) || 0,
      penyedia: base.penyedia || '',
      ba_penerimaan_nomor: base.ba_penerimaan_nomor || '',
      ba_penerimaan_tanggal: base.ba_penerimaan_tanggal || '',
      keterangan: base.keterangan || keluarObj?.keterangan || '',
      gudang: base.gudang || keluarObj?.gudang || defaultGudang || 'Gudang Sekolah',
      nama_barang: base.nama_barang || '',
      satuan_barang: item.satuan_barang || base.satuan_barang || 'Pcs',
      merk: base.merk || keluarObj?.merk || '',
      spesifikasi_barang: base.spesifikasi_barang || keluarObj?.spesifikasi_barang || '-',
      entries: [
        {
          masuk_tanggal: masukObj?.tanggal || '',
          masuk_no_bukti: masukObj?.dokumen_nomor || '',
          masuk_volume: masukVol,
          masuk_harga: masukHarga,
          masuk_jumlah: masukJumlah,
          keluar_tanggal: keluarObj?.tanggal || '',
          keluar_no_bukti: keluarObj?.dokumen_nomor || '',
          penggunaan: keluarObj?.penggunaan || base.penggunaan || 'Operasional Sekolah',
          keluar_volume: keluarVol,
          keluar_harga: keluarHarga,
          keluar_jumlah: keluarJumlah
        }
      ]
    };
  }, [penerimaanItems, pengeluaranItems, kodeRekeningList]);

  // Daftar semua kartu persediaan untuk cetak massal (deduplikasi berdasarkan item sumber)
  const allKartuCards = useMemo(() => {
    const baseList = filteredPenerimaan.length > 0 ? filteredPenerimaan : filteredPengeluaran;
    return baseList.map((item) => buildCardFromItem(item)).filter(Boolean);
  }, [filteredPenerimaan, filteredPengeluaran, buildCardFromItem]);

  // KPI summary metrics for current tab
  const stats = useMemo(() => {
    const totalNilai = activeItems.reduce((sum, i) => sum + (Number(i.nilai_total) || 0), 0);
    const totalQty = activeItems.reduce((sum, i) => sum + (Number(i.jumlah) || 0), 0);
    const uniqueRek = new Set(activeItems.map((i) => i.kode_rekening).filter(Boolean)).size;
    return {
      count: activeItems.length,
      totalNilai,
      totalQty,
      uniqueRek
    };
  }, [activeItems]);

  // Sync Penerimaan from BKU Belanja Barang Habis Pakai
  const handleSyncFromBHP = async () => {
    try {
      setSyncingBku(true);
      setStatusBanner(null);
      const res = await syncPersediaanFromBHP(selectedYear);
      await Promise.all([loadAllPersediaan(), loadMasterMeta()]);
      if (onRefreshData) onRefreshData();
      setStatusBanner({
        type: 'success',
        text: res.message || `Sinkronisasi selesai! ${res.synced_count || 0} item baru ditambahkan dari BKU.`
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'Gagal sinkronisasi dari BKU.' });
    } finally {
      setSyncingBku(false);
    }
  };

  // Sync Pengeluaran from Penerimaan (Month 1 to 12 accumulation)
  const handleSyncPengeluaran = async () => {
    try {
      setSyncingKeluar(true);
      setStatusBanner(null);
      const res = await syncPengeluaranFromPenerimaan(selectedYear);
      await loadAllPersediaan();
      setStatusBanner({
        type: 'success',
        text: res.message || `Sinkronisasi selesai! ${res.synced_count || 0} item pengeluaran disalin dari Buku Penerimaan.`
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'Gagal menyalin pengeluaran dari penerimaan.' });
    } finally {
      setSyncingKeluar(false);
    }
  };

  // Auto-fill satuan for all items based on name & rekening
  const handleAutoFillSatuan = async () => {
    try {
      setAutoFillingSatuan(true);
      setStatusBanner(null);
      const res = await autoFillPersediaanSatuan(selectedYear);
      await Promise.all([loadAllPersediaan(), loadMasterMeta()]);
      setStatusBanner({
        type: 'success',
        text: `Satuan otomatis diperiksa! ${res.updated_count || 0} item diperbarui satuannya sesuai data pembelanjaan.`
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'Gagal mengisi satuan otomatis.' });
    } finally {
      setAutoFillingSatuan(false);
    }
  };

  // Inline edit Nama Barang di Buku Penerimaan (otomatis sinkron ke Buku Pengeluaran)
  const handleInlineNamaChange = async (item, rawValue) => {
    const trimmed = String(rawValue || '').trim();
    const original = String(item.nama_barang || '').trim();
    if (!trimmed || trimmed === original) {
      setInlineNamaDrafts((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      return;
    }

    try {
      setSavingNamaId(item.id);
      const res = await savePersediaan({
        ...item,
        nama_barang: trimmed
      });
      setInlineNamaDrafts((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      await loadAllPersediaan();
      const synced = res?.synced_pengeluaran_count || 0;
      setStatusBanner({
        type: 'success',
        text: synced > 0
          ? `Nama barang diubah menjadi "${trimmed}" & otomatis disinkronkan ke ${synced} baris Buku Pengeluaran.`
          : `Nama barang berhasil diubah menjadi "${trimmed}".`
      });
    } catch (err) {
      alert(err.message || 'Gagal memperbarui nama barang.');
    } finally {
      setSavingNamaId(null);
    }
  };

  // Inline quick-change satuan langsung di kolom tabel
  const handleInlineSatuanChange = async (item, newValue) => {
    let finalSatuan = newValue;
    if (newValue === '__CUSTOM__') {
      const custom = window.prompt('Masukkan nama satuan baru (contoh: Botol, Kg, Eksemplar, Pak, Rim, Kaleng):', item.satuan_barang || '');
      if (!custom || !custom.trim()) return;
      finalSatuan = custom.trim();
      if (!satuanOptions.some((s) => s.toLowerCase() === finalSatuan.toLowerCase())) {
        setSatuanOptions((prev) => [...prev, finalSatuan]);
      }
    }
    try {
      await savePersediaan({
        ...item,
        satuan_barang: finalSatuan
      });
      await loadAllPersediaan();
    } catch (err) {
      alert(err.message || 'Gagal memperbarui satuan barang.');
    }
  };

  // Buka Modal Pratinjau & Cetak Kartu Persediaan dari kolom Aksi
  const handleOpenKartuPersediaan = (item) => {
    const card = buildCardFromItem(item);
    if (!card) return;
    setKartuDraft(card);
    setIsKartuModalOpen(true);
  };

  // Simpan perubahan yang diedit langsung di Modal Kartu Persediaan
  const handleSaveKartuChanges = async () => {
    if (!kartuDraft) return;
    try {
      setKartuSaving(true);
      const entry = kartuDraft.entries[0] || {};
      const promises = [];

      if (kartuDraft.masukObj) {
        const volIn = Number(entry.masuk_volume) || 0;
        const hrgIn = Number(entry.masuk_harga) || 0;
        const effVolIn = volIn > 0 ? volIn : kartuDraft.masukObj.jumlah;
        const refObj = kodeRekeningList.find((r) => r.kode_rekening === kartuDraft.kode_rekening);
        promises.push(
          savePersediaan({
            ...kartuDraft.masukObj,
            kode_rekening: kartuDraft.kode_rekening || kartuDraft.masukObj.kode_rekening,
            kategori_barang: refObj?.nama_barang || kartuDraft.kategori_barang || kartuDraft.masukObj.kategori_barang,
            kode_barang: kartuDraft.kode_barang || kartuDraft.masukObj.kode_barang,
            nama_barang: (kartuDraft.nama_barang || kartuDraft.masukObj.nama_barang || '').trim(),
            dokumen_nama: kartuDraft.dokumen_nama || kartuDraft.masukObj.dokumen_nama || 'Nota Pesanan',
            dokumen_nomor: entry.masuk_no_bukti ?? kartuDraft.masukObj.dokumen_nomor,
            nusp: kartuDraft.nusp || '-',
            saldo_awal: Number(kartuDraft.saldo_awal) || 0,
            penyedia: kartuDraft.penyedia || '',
            ba_penerimaan_nomor: kartuDraft.ba_penerimaan_nomor || '',
            ba_penerimaan_tanggal: kartuDraft.ba_penerimaan_tanggal || '',
            keterangan: kartuDraft.keterangan || '',
            gudang: kartuDraft.gudang,
            merk: kartuDraft.merk,
            spesifikasi_barang: kartuDraft.spesifikasi_barang,
            satuan_barang: kartuDraft.satuan_barang,
            penggunaan: entry.penggunaan || '',
            tanggal: entry.masuk_tanggal || kartuDraft.masukObj.tanggal,
            jumlah: effVolIn,
            harga_satuan: hrgIn,
            nilai_total: effVolIn * hrgIn
          })
        );
      }

      if (kartuDraft.keluarObj) {
        const volOut = Number(entry.keluar_volume) || 0;
        const hrgOut = Number(entry.keluar_harga) || Number(entry.masuk_harga) || 0;
        const effVolOut = volOut > 0 ? volOut : kartuDraft.keluarObj.jumlah;
        const refObj = kodeRekeningList.find((r) => r.kode_rekening === kartuDraft.kode_rekening);
        promises.push(
          savePersediaan({
            ...kartuDraft.keluarObj,
            kode_rekening: kartuDraft.kode_rekening || kartuDraft.keluarObj.kode_rekening,
            kategori_barang: refObj?.nama_barang || kartuDraft.kategori_barang || kartuDraft.keluarObj.kategori_barang,
            kode_barang: kartuDraft.kode_barang || kartuDraft.keluarObj.kode_barang,
            nama_barang: (kartuDraft.nama_barang || kartuDraft.keluarObj.nama_barang || '').trim(),
            dokumen_nama: kartuDraft.dokumen_nama || kartuDraft.keluarObj.dokumen_nama || 'Nota Pesanan',
            dokumen_nomor: entry.keluar_no_bukti ?? kartuDraft.keluarObj.dokumen_nomor,
            nusp: kartuDraft.nusp || '-',
            penyedia: kartuDraft.penyedia || '',
            ba_penerimaan_nomor: kartuDraft.ba_penerimaan_nomor || '',
            ba_penerimaan_tanggal: kartuDraft.ba_penerimaan_tanggal || '',
            keterangan: kartuDraft.keterangan || '',
            gudang: kartuDraft.gudang,
            merk: kartuDraft.merk,
            spesifikasi_barang: kartuDraft.spesifikasi_barang,
            satuan_barang: kartuDraft.satuan_barang,
            penggunaan: entry.penggunaan || defaultPenggunaan || 'Operasional Sekolah',
            tanggal: entry.keluar_tanggal || kartuDraft.keluarObj.tanggal,
            jumlah: effVolOut,
            harga_satuan: hrgOut,
            nilai_total: effVolOut * hrgOut
          })
        );
      }

      await Promise.all(promises);
      await loadAllPersediaan();
      setStatusBanner({
        type: 'success',
        text: `Kartu Persediaan "${kartuDraft.nama_barang}" berhasil disimpan.`
      });
    } catch (err) {
      alert(err.message || 'Gagal menyimpan perubahan Kartu Persediaan.');
    } finally {
      setKartuSaving(false);
    }
  };

  // Open Add Modal
  const handleOpenAdd = (defaultJenis = null) => {
    setEditingItem(null);
    const jenisTarget = defaultJenis || (activeTab === 'penerimaan' ? 'penerimaan' : 'pengeluaran');
    const defaultRek = selectedRekening !== 'all' ? selectedRekening : '5.1.02.01.01.0024';
    const refObj = kodeRekeningList.find((r) => r.kode_rekening === defaultRek);
    const yr = selectedYear !== 'all' ? selectedYear : '2026';
    const bln = normalizedRange.end || '05';
    const listLen = jenisTarget === 'penerimaan' ? penerimaanItems.length : pengeluaranItems.length;
    setFormData({
      jenis_transaksi: jenisTarget,
      tahun: yr,
      bulan: bln,
      tanggal: `15-${bln}-${yr}`,
      kode_rekening: defaultRek,
      kategori_barang: refObj?.nama_barang || 'Alat Tulis Kantor',
      dokumen_nomor: '',
      dokumen_nama: 'Nota Pesanan',
      penyedia: '',
      ba_penerimaan_nomor: '',
      ba_penerimaan_tanggal: `15-${bln}-${yr}`,
      kode_barang: refObj ? `${refObj.kode_barang_prefix}.${String(listLen + 1).padStart(5, '0')}` : '',
      nama_barang: '',
      nusp: '-',
      spesifikasi_barang: '-',
      gudang: 'Gudang Sekolah',
      merk: '',
      penggunaan: 'Guru dan Tendik',
      saldo_awal: 0,
      jumlah: 1,
      satuan_barang: 'Buah',
      harga_satuan: 0,
      nilai_total: 0,
      keterangan: ''
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      id: item.id,
      jenis_transaksi: item.jenis_transaksi || (activeTab === 'penerimaan' ? 'penerimaan' : 'pengeluaran'),
      tahun: item.tahun || selectedYear || '2026',
      bulan: item.bulan && item.bulan !== 'all' ? item.bulan : '01',
      tanggal: item.tanggal || '',
      kode_rekening: item.kode_rekening || '',
      kategori_barang: item.kategori_barang || '',
      dokumen_nomor: item.dokumen_nomor || '',
      dokumen_nama: item.dokumen_nama || 'Nota Pesanan',
      penyedia: item.penyedia || '',
      ba_penerimaan_nomor: item.ba_penerimaan_nomor || '',
      ba_penerimaan_tanggal: item.ba_penerimaan_tanggal || '',
      kode_barang: item.kode_barang || '',
      nama_barang: item.nama_barang || '',
      nusp: item.nusp || '-',
      spesifikasi_barang: item.spesifikasi_barang || '-',
      gudang: item.gudang || 'Gudang Sekolah',
      merk: item.merk || '',
      penggunaan: item.penggunaan || 'Guru dan Tendik',
      saldo_awal: item.saldo_awal ?? 0,
      jumlah: item.jumlah ?? 1,
      satuan_barang: item.satuan_barang || 'Pcs',
      harga_satuan: item.harga_satuan ?? 0,
      nilai_total: item.nilai_total ?? 0,
      keterangan: item.keterangan || ''
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleRekeningSelect = (kodeRek) => {
    const refObj = kodeRekeningList.find((r) => r.kode_rekening === kodeRek);
    const listLen = formData.jenis_transaksi === 'penerimaan' ? penerimaanItems.length : pengeluaranItems.length;
    setFormData((prev) => ({
      ...prev,
      kode_rekening: kodeRek,
      kategori_barang: refObj ? refObj.nama_barang : prev.kategori_barang,
      kode_barang: refObj && (!editingItem || !prev.kode_barang)
        ? `${refObj.kode_barang_prefix}.${String(listLen + 1).padStart(5, '0')}`
        : prev.kode_barang
    }));
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!formData.nama_barang.trim()) {
      setFormError('Nama Barang wajib diisi!');
      return;
    }

    try {
      setSaveLoading(true);
      await savePersediaan({
        ...formData,
        nama_kepsek: kepsekName,
        nip_kepsek: kepsekNip,
        nama_pengurus_barang: pengurusName,
        nip_pengurus_barang: pengurusNip
      });
      setIsFormModalOpen(false);
      await Promise.all([loadAllPersediaan(), loadMasterMeta()]);
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data persediaan.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteItem = async (item) => {
    const label = item.jenis_transaksi === 'pengeluaran' ? 'Buku Pengeluaran Persediaan' : 'Buku Penerimaan Persediaan';
    if (!window.confirm(`Yakin ingin menghapus "${item.nama_barang}" dari ${label}?`)) return;
    try {
      await deletePersediaan(item.id);
      await loadAllPersediaan();
    } catch (err) {
      alert(err.message || 'Gagal menghapus item');
    }
  };

  // Open Print Preview tailored to active tab
  const handleOpenPrint = () => {
    if (activeTab === 'gabungan') setPrintMode('gabungan');
    else if (activeTab === 'rekapitulasi') setPrintMode('rekapitulasi');
    else if (activeTab === 'berita_acara') setPrintMode('berita_acara');
    else if (activeTab === 'penerimaan') setPrintMode('penerimaan');
    else setPrintMode('pengeluaran');
    setIsPrintModalOpen(true);
  };

  // Export CSV (Excel friendly UTF-8 BOM)
  const handleExportCSV = () => {
    let headers = [];
    let rows = [];
    let filename = '';

    if (activeTab === 'akumulasi' && akumulasiData?.months) {
      headers = [
        'Bulan Ke', 'Nama Bulan',
        'Item Penerimaan', 'Nilai Penerimaan (Rp)',
        'Item Pengeluaran', 'Nilai Pengeluaran (Rp)',
        'Akumulasi Pengeluaran s/d Bulan (Rp)', 'Saldo Persediaan (Rp)'
      ];
      rows = akumulasiData.months.map((m) => [
        m.bulan,
        m.nama_bulan,
        m.penerimaan_count,
        Math.round(m.penerimaan_nilai),
        m.pengeluaran_count,
        Math.round(m.pengeluaran_nilai),
        Math.round(m.akumulasi_pengeluaran_nilai),
        Math.round(m.saldo_nilai)
      ]);
      rows.push([
        '', 'TOTAL TAHUN ' + (selectedYear !== 'all' ? selectedYear : '2026'),
        '', Math.round(akumulasiData.total_penerimaan_nilai || 0),
        '', Math.round(akumulasiData.total_pengeluaran_nilai || 0),
        Math.round(akumulasiData.total_pengeluaran_nilai || 0),
        Math.round(akumulasiData.saldo_akhir_nilai || 0)
      ]);
      filename = `Rekap_Akumulasi_Persediaan_Bln1-12_${selectedYear}.csv`;
    } else {
      const isKeluar = activeTab === 'pengeluaran';
      const exportList = isKeluar ? filteredPengeluaran : filteredPenerimaan;
      const totalExport = exportList.reduce((s, i) => s + (Number(i.nilai_total) || 0), 0);
      headers = [
        'No', 'Tanggal', 'Nomor Dokumen', 'Nama Dokumen', 'Kode Rekening',
        'Kode Barang', 'Nama Barang', 'NUSP', 'Spesifikasi Nama Barang',
        'Jumlah', 'Satuan Barang', 'Harga Satuan', 'Nilai Total (Rp)', 'Penggunaan', 'Keterangan'
      ];
      rows = exportList.map((item, idx) => [
        idx + 1,
        item.tanggal || '',
        item.dokumen_nomor || '',
        item.dokumen_nama || 'Nota Pesanan',
        item.kode_rekening || '',
        item.kode_barang || '',
        item.nama_barang || '',
        item.nusp || '-',
        item.spesifikasi_barang || '-',
        item.jumlah ?? 1,
        item.satuan_barang || 'Pcs',
        Math.round(Number(item.harga_satuan) || 0),
        Math.round(Number(item.nilai_total) || 0),
        item.penggunaan || '',
        item.keterangan || ''
      ]);
      rows.push(['', '', '', '', '', '', 'JUMLAH', '', '', '', '', '', Math.round(totalExport), '', '']);
      filename = `${isKeluar ? 'Buku_Pengeluaran_Persediaan' : 'Buku_Penerimaan_Persediaan'}_Bln${normalizedRange.start}-${normalizedRange.end}_${selectedYear}.csv`;
    }

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Jump from Rekap Akumulasi month row directly into Buku Pengeluaran
  const handleInspectMonthAccumulation = (monthStr, mode = 'cumulative') => {
    setStartMonth(mode === 'cumulative' ? '01' : monthStr);
    setEndMonth(monthStr);
    setActiveTab('pengeluaran');
  };

  // Helper update nested entry on Kartu Persediaan draft
  const updateKartuEntry = (field, value) => {
    setKartuDraft((prev) => {
      if (!prev) return prev;
      const entries = [...(prev.entries || [])];
      const e0 = { ...(entries[0] || {}) };
      e0[field] = value;
      if (field === 'masuk_volume' || field === 'masuk_harga') {
        e0.masuk_jumlah = (Number(e0.masuk_volume) || 0) * (Number(e0.masuk_harga) || 0);
      }
      if (field === 'keluar_volume' || field === 'keluar_harga') {
        e0.keluar_jumlah = (Number(e0.keluar_volume) || 0) * (Number(e0.keluar_harga) || 0);
      }
      entries[0] = e0;
      return { ...prev, entries };
    });
  };

  return (
    <PersediaanSidebarLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      penerimaanCount={penerimaanItems.length}
      pengeluaranCount={pengeluaranItems.length}
    >
      {/* 1. Compact Header Bar (ditampilkan di halaman transaksi & laporan, disembunyikan di Dashboard agar persis desain bersih) */}
      {activeTab !== 'dashboard' && activeTab !== 'profil' && (
        <div
          className="glass-card"
          style={{
            padding: '16px 20px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  background: 'rgba(16, 185, 129, 0.18)',
                  color: '#34d399',
                  padding: '3px 9px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 800,
                  border: '1px solid rgba(16, 185, 129, 0.35)'
                }}
              >
                ASET HABIS PAKAI (PERSEDIAAN)
              </span>
              <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Buku Penerimaan, Pengeluaran &amp; Kartu Persediaan
              </h1>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
              Pencatatan 12 Kode Rekening BHP, <strong>Akumulasi Pengeluaran Bulan 1 s/d 12</strong>, Satuan Lengkap (55+ satuan), &amp; cetak <strong>Kartu Persediaan Barang</strong> per item.
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setIsImportPdfModalOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: '#ffffff',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(99, 102, 241, 0.35)'
              }}
            >
              <FileUp size={14} />
              <span>Import PDF BHP</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRefPanel((prev) => !prev)}
              className="btn btn-secondary"
              style={{ fontSize: '12px' }}
            >
              <BookOpen size={14} color="#a5b4fc" />
              <span>12 Kode Rekening BHP</span>
              {showRefPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            <button
              type="button"
              onClick={handleAutoFillSatuan}
              disabled={autoFillingSatuan}
              title="Deteksi & isi otomatis satuan barang (Botol, Kg, Eksemplar, Pak, Rim, Kaleng, dll) sesuai nama barang & rekening"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(139, 92, 246, 0.15)',
                color: '#c4b5fd',
                border: '1px solid rgba(139, 92, 246, 0.35)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: autoFillingSatuan ? 'not-allowed' : 'pointer'
              }}
            >
              <Sparkles size={14} />
              <span>{autoFillingSatuan ? 'Mengisi Satuan...' : 'Auto Isi Satuan'}</span>
            </button>

            {activeTab === 'penerimaan' || activeTab === 'akumulasi' ? (
              <button
                type="button"
                onClick={handleSyncFromBHP}
                disabled={syncingBku}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 13px',
                  borderRadius: '8px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: syncingBku ? 'not-allowed' : 'pointer'
                }}
              >
                <RefreshCw size={14} className={syncingBku ? 'animate-spin' : ''} />
                <span>{syncingBku ? 'Menyinkronkan...' : 'Sinkron Belanja Barang (BKU)'}</span>
              </button>
            ) : null}

            {activeTab === 'pengeluaran' || activeTab === 'akumulasi' ? (
              <button
                type="button"
                onClick={handleSyncPengeluaran}
                disabled={syncingKeluar}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 13px',
                  borderRadius: '8px',
                  background: 'rgba(245, 158, 11, 0.15)',
                  color: '#fbbf24',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: syncingKeluar ? 'not-allowed' : 'pointer'
                }}
              >
                <CopyCheck size={14} />
                <span>{syncingKeluar ? 'Menyalin...' : 'Tarik dari Penerimaan (Bln 1–12)'}</span>
              </button>
            ) : null}

            {(activeTab === 'penerimaan' || activeTab === 'pengeluaran') && (
              <button
                type="button"
                onClick={() => handleOpenAdd(activeTab)}
                className="btn btn-primary"
                style={{ fontSize: '12px' }}
              >
                <Plus size={14} />
                <span>{activeTab === 'pengeluaran' ? 'Tambah Pengeluaran' : 'Tambah Penerimaan'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCSV}
              className="btn btn-secondary"
              style={{ fontSize: '12px' }}
            >
              <Download size={14} color="#34d399" />
              <span>Ekspor Excel</span>
            </button>

            <button
              type="button"
              onClick={handleOpenPrint}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 15px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(16, 185, 129, 0.35)'
              }}
            >
              <Printer size={14} />
              <span>Cetak Buku / Kartu</span>
            </button>
          </div>
        </div>
      )}

      {/* Status Notification Banner */}
      {statusBanner && (
        <div
          style={{
            marginBottom: '14px',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            background: statusBanner.type === 'success' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.14)',
            color: statusBanner.type === 'success' ? '#34d399' : '#f87171',
            border: `1px solid ${statusBanner.type === 'success' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {statusBanner.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{statusBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Panel Terpusat: Input Data Lengkap untuk Semua Lembar Cetak Persediaan */}
      {activeTab !== 'dashboard' && activeTab !== 'profil' && (
        <div className="glass-card no-print" style={{ marginBottom: '14px', overflow: 'hidden' }}>
          <button
            type="button"
            onClick={() => setShowPrintInfoPanel((prev) => !prev)}
            style={{
              width: '100%',
              padding: '10px 16px',
              background: showPrintInfoPanel ? 'rgba(14, 165, 233, 0.14)' : 'rgba(255, 255, 255, 0.025)',
              border: 'none',
              borderBottom: showPrintInfoPanel ? '1px solid var(--border-subtle)' : 'none',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: '12.5px',
              fontWeight: 700
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={14} color="#38bdf8" />
              <span>Data Lembar Cetak Persediaan (Sekolah, SKPD, Kop Surat, Penandatangan &amp; Tanggal)</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#94a3b8' }}>
              <span>{showPrintInfoPanel ? 'Sembunyikan' : 'Isi / Ubah Data Cetak'}</span>
              {showPrintInfoPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </span>
          </button>

          {showPrintInfoPanel && (
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(15, 23, 42, 0.55)' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                Semua kolom di bawah otomatis tersimpan di perangkat dan langsung mengisi seluruh lembar cetak (<b>Buku Penerimaan</b>, <b>Buku Pengeluaran</b>, <b>Kartu Persediaan</b>, <b>Gabungan BOSP</b>, <b>Rekapitulasi 14 Kolom</b>, &amp; <b>Berita Acara Stock Opname</b>).
              </div>

              {/* Baris 1: Identitas Sekolah & Daerah */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
                <div>
                  <div style={miniLabelStyle}>Nama Sekolah (Ringkas)</div>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => {
                      setSchoolName(e.target.value);
                      localStorage.setItem('bosnas_school_name', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Nama Lengkap Sekolah (Kop Surat)</div>
                  <input
                    type="text"
                    value={baSchoolFullName}
                    onChange={(e) => {
                      setBaSchoolFullName(e.target.value);
                      localStorage.setItem('persediaan_ba_school_full', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>SKPD (Rekapitulasi 14 Kolom)</div>
                  <input
                    type="text"
                    value={rekapSkpd}
                    onChange={(e) => {
                      setRekapSkpd(e.target.value);
                      localStorage.setItem('persediaan_rekap_skpd', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Kabupaten / Kota</div>
                  <input
                    type="text"
                    value={rekapKabKota}
                    onChange={(e) => {
                      setRekapKabKota(e.target.value);
                      localStorage.setItem('persediaan_rekap_kab', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Provinsi</div>
                  <input
                    type="text"
                    value={rekapProvinsi}
                    onChange={(e) => {
                      setRekapProvinsi(e.target.value);
                      localStorage.setItem('persediaan_rekap_prov', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
              </div>

              {/* Baris 2: Alamat, NPSN, Email, NSS */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 0.8fr 1.2fr 0.9fr', gap: '8px' }}>
                <div>
                  <div style={miniLabelStyle}>Alamat Sekolah (Kop Surat)</div>
                  <input
                    type="text"
                    value={baSchoolAddress}
                    onChange={(e) => {
                      setBaSchoolAddress(e.target.value);
                      localStorage.setItem('persediaan_ba_address', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>NPSN</div>
                  <input
                    type="text"
                    value={baNpsn}
                    onChange={(e) => {
                      setBaNpsn(e.target.value);
                      localStorage.setItem('persediaan_ba_npsn', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Email Sekolah</div>
                  <input
                    type="text"
                    value={baEmail}
                    onChange={(e) => {
                      setBaEmail(e.target.value);
                      localStorage.setItem('persediaan_ba_email', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>NSS</div>
                  <input
                    type="text"
                    value={baNss}
                    onChange={(e) => {
                      setBaNss(e.target.value);
                      localStorage.setItem('persediaan_ba_nss', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
              </div>

              {/* Baris 3: Kepala Sekolah / Kuasa Pengguna Barang */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
                <div>
                  <div style={miniLabelStyle}>Nama Kepala Sekolah</div>
                  <input
                    type="text"
                    value={kepsekName}
                    onChange={(e) => {
                      setKepsekName(e.target.value);
                      localStorage.setItem('bosnas_kepsek_name', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>NIP Kepala Sekolah</div>
                  <input
                    type="text"
                    value={kepsekNip}
                    onChange={(e) => {
                      setKepsekNip(e.target.value);
                      localStorage.setItem('bosnas_kepsek_nip', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Pangkat / Gol. Kepsek</div>
                  <input
                    type="text"
                    value={baKepsekPangkat}
                    onChange={(e) => {
                      setBaKepsekPangkat(e.target.value);
                      localStorage.setItem('persediaan_ba_kepsek_pangkat', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
              </div>

              {/* Baris 4: Pengurus Barang Pembantu */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px' }}>
                <div>
                  <div style={miniLabelStyle}>Nama Pengurus Barang</div>
                  <input
                    type="text"
                    value={pengurusName}
                    onChange={(e) => {
                      setPengurusName(e.target.value);
                      localStorage.setItem('bosnas_pengurus_barang_name', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>NIP Pengurus Barang</div>
                  <input
                    type="text"
                    value={pengurusNip}
                    onChange={(e) => {
                      setPengurusNip(e.target.value);
                      localStorage.setItem('bosnas_pengurus_barang_nip', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Pangkat / Gol. Pengurus</div>
                  <input
                    type="text"
                    value={baPengurusPangkat}
                    onChange={(e) => {
                      setBaPengurusPangkat(e.target.value);
                      localStorage.setItem('persediaan_ba_pengurus_pangkat', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Jabatan Pengurus</div>
                  <input
                    type="text"
                    value={baPengurusJabatan}
                    onChange={(e) => {
                      setBaPengurusJabatan(e.target.value);
                      localStorage.setItem('persediaan_ba_pengurus_jabatan', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
              </div>

              {/* Baris 5: Tanggal & Nomor Dokumen */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '8px' }}>
                <div>
                  <div style={miniLabelStyle}>Tanggal Cetak Umum (Buku / Kartu / Gabungan)</div>
                  <input
                    type="text"
                    value={tglDokumen}
                    onChange={(e) => setTglDokumen(e.target.value)}
                    placeholder="Contoh: 31 Desember 2026"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Nomor Berita Acara Stock Opname</div>
                  <input
                    type="text"
                    value={baNomor}
                    onChange={(e) => {
                      setBaNomor(e.target.value);
                      localStorage.setItem('persediaan_ba_nomor', e.target.value);
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Tanggal Berita Acara (Terbilang Otomatis)</div>
                  <input
                    type="text"
                    value={baTanggal}
                    onChange={(e) => {
                      setBaTanggal(e.target.value);
                      localStorage.setItem('persediaan_ba_tanggal', e.target.value);
                    }}
                    placeholder="Contoh: 30 September 2026"
                    style={toolbarInputStyle}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Panel Referensi 12 Kode Rekening Belanja Barang Habis Pakai */}
      {showRefPanel && (
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Daftar 12 Kode Rekening Belanja Barang Habis Pakai (Otomatis Terdaftar di Master Kode Referensi)
              </h3>
              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Klik salah satu kode rekening untuk langsung memfilter daftar Persediaan.
              </div>
            </div>
            {selectedRekening !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedRekening('all')}
                className="btn btn-secondary"
                style={{ fontSize: '11px', padding: '4px 10px' }}
              >
                Tampilkan Semua Rekening
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '8px' }}>
            {kodeRekeningList.map((ref) => {
              const isSelected = selectedRekening === ref.kode_rekening;
              return (
                <button
                  key={ref.kode_rekening}
                  type="button"
                  onClick={() => setSelectedRekening(isSelected ? 'all' : ref.kode_rekening)}
                  style={{
                    textAlign: 'left',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    background: isSelected ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg-secondary)',
                    border: `1px solid ${isSelected ? 'rgba(16, 185, 129, 0.5)' : 'var(--border-subtle)'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8', fontFamily: 'monospace' }}>
                      {ref.no}. {ref.kode_rekening}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {ref.nama_barang}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '9999px',
                      background: ref.in_master_referensi ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: ref.in_master_referensi ? '#34d399' : '#fbbf24',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {ref.in_master_referensi ? '✓ Master Ref' : 'Auto Isi'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. KPI Summary Cards */}
      {activeTab === 'akumulasi' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '14px' }}>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Penerimaan (Bln 1–12)
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
              Rp {Math.round(Number(akumulasiData?.total_penerimaan_nilai) || 0).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Akumulasi Pengeluaran (Bln 1–12)
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>
              Rp {Math.round(Number(akumulasiData?.total_pengeluaran_nilai) || 0).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Sisa / Saldo Persediaan Akhir
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
              Rp {Math.round(Number(akumulasiData?.saldo_akhir_nilai) || 0).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Periode Akumulasi Aktif
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#a5b4fc', marginTop: '6px' }}>
              Januari – Desember {selectedYear !== 'all' ? selectedYear : '2026'}
            </div>
          </div>
        </div>
      ) : (activeTab === 'penerimaan' || activeTab === 'pengeluaran') ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '14px' }}>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Baris ({activeTab === 'pengeluaran' ? 'Pengeluaran' : 'Penerimaan'})
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
              {stats.count} Baris
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Kuantitas (Jumlah)
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
              {stats.totalQty.toLocaleString('id-ID')} Unit/Satuan
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Nilai Akumulasi ({BULAN_LIST.find((b) => b.value === normalizedRange.start)?.short}–{BULAN_LIST.find((b) => b.value === normalizedRange.end)?.short})
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: activeTab === 'pengeluaran' ? '#fbbf24' : '#34d399', marginTop: '4px' }}>
              Rp {Math.round(stats.totalNilai).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Kode Rekening Tercatat
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#a5b4fc', marginTop: '4px' }}>
              {stats.uniqueRek} / 12 Rekening
            </div>
          </div>
        </div>
      ) : null}

      {/* 4. Filter & Rentang Akumulasi Bulan 1 s/d 12 Toolbar (tersembunyi di Profil) */}
      {activeTab !== 'profil' && (
        <div className="glass-card" style={{ padding: '12px 18px', marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Tahun:</span>
                <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} style={filterSelectStyle}>
                  <option value="all">Semua Tahun</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>Tahun {yr}</option>
                  ))}
                </select>
              </div>

              {activeTab !== 'akumulasi' && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Akumulasi Bulan:</span>
                    <select value={startMonth} onChange={(e) => setStartMonth(e.target.value)} style={filterSelectStyle}>
                      {BULAN_LIST.map((b) => (
                        <option key={b.value} value={b.value}>{b.value} - {b.name}</option>
                      ))}
                    </select>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 700 }}>s/d</span>
                    <select value={endMonth} onChange={(e) => setEndMonth(e.target.value)} style={filterSelectStyle}>
                      {BULAN_LIST.map((b) => (
                        <option key={b.value} value={b.value}>{b.value} - {b.name}</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Rekening:</span>
                    <select
                      value={selectedRekening}
                      onChange={(e) => setSelectedRekening(e.target.value)}
                      style={{ ...filterSelectStyle, maxWidth: '240px' }}
                    >
                      <option value="all">Semua Kode Rekening BHP (12)</option>
                      {kodeRekeningList.map((r) => (
                        <option key={r.kode_rekening} value={r.kode_rekening}>
                          {r.kode_rekening} — {r.nama_barang}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>

            {activeTab !== 'akumulasi' && (
              <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 260px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari barang, satuan, nomor dokumen..."
                  style={{
                    width: '100%',
                    padding: '6px 10px 6px 32px',
                    borderRadius: '6px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
              </div>
            )}
          </div>

          {activeTab !== 'akumulasi' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>Pilih Cepat:</span>
                {RANGE_PRESETS.map((preset) => {
                  const isActive = normalizedRange.start === preset.start && normalizedRange.end === preset.end;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setStartMonth(preset.start);
                        setEndMonth(preset.end);
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: isActive ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid var(--border-subtle)',
                        background: isActive ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
                        color: isActive ? '#38bdf8' : 'var(--text-secondary)'
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0284c7' }}>
                Periode Cetak: {periodSubtitle}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. MAIN CONTENT */}
      {activeTab === 'dashboard' ? (
        <PersediaanDashboardView
          rekapData={rekapitulasiData}
          onNavigateTab={setActiveTab}
        />
      ) : activeTab === 'profil' ? (
        <PersediaanProfilView
          schoolName={schoolName}
          setSchoolName={setSchoolName}
          baSchoolFullName={baSchoolFullName}
          setBaSchoolFullName={setBaSchoolFullName}
          baKabupaten={baKabupaten}
          setBaKabupaten={setBaKabupaten}
          baDinas={baDinas}
          setBaDinas={setBaDinas}
          baKecamatan={baKecamatan}
          setBaKecamatan={setBaKecamatan}
          rekapSkpd={rekapSkpd}
          setRekapSkpd={setRekapSkpd}
          rekapKabKota={rekapKabKota}
          setRekapKabKota={setRekapKabKota}
          rekapProvinsi={rekapProvinsi}
          setRekapProvinsi={setRekapProvinsi}
          kotaTtd={kotaTtd}
          setKotaTtd={setKotaTtd}
          baSchoolAddress={baSchoolAddress}
          setBaSchoolAddress={setBaSchoolAddress}
          baNpsn={baNpsn}
          setBaNpsn={setBaNpsn}
          baEmail={baEmail}
          setBaEmail={setBaEmail}
          baNss={baNss}
          setBaNss={setBaNss}
          kepsekName={kepsekName}
          setKepsekName={setKepsekName}
          kepsekNip={kepsekNip}
          setKepsekNip={setKepsekNip}
          baKepsekPangkat={baKepsekPangkat}
          setBaKepsekPangkat={setBaKepsekPangkat}
          baKepsekJabatan={baKepsekJabatan}
          setBaKepsekJabatan={setBaKepsekJabatan}
          pengurusName={pengurusName}
          setPengurusName={setPengurusName}
          pengurusNip={pengurusNip}
          setPengurusNip={setPengurusNip}
          baPengurusPangkat={baPengurusPangkat}
          setBaPengurusPangkat={setBaPengurusPangkat}
          baPengurusJabatan={baPengurusJabatan}
          setBaPengurusJabatan={setBaPengurusJabatan}
          defaultGudang={defaultGudang}
          setDefaultGudang={setDefaultGudang}
          defaultPenyedia={defaultPenyedia}
          setDefaultPenyedia={setDefaultPenyedia}
          defaultPenggunaan={defaultPenggunaan}
          setDefaultPenggunaan={setDefaultPenggunaan}
          tglDokumen={tglDokumen}
          setTglDokumen={setTglDokumen}
          baNomor={baNomor}
          setBaNomor={setBaNomor}
          baTanggal={baTanggal}
          setBaTanggal={setBaTanggal}
          baLogoKiri={baLogoKiri}
          setBaLogoKiri={setBaLogoKiri}
          baLogoKanan={baLogoKanan}
          setBaLogoKanan={setBaLogoKanan}
          onNextStep={() => setActiveTab('master')}
        />
      ) : activeTab === 'master' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="pers-white-card" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '16.5px', fontWeight: 800, color: '#0f172a' }}>
                Tahap 2 — Master 12 Kode Rekening BHP &amp; Saldo Awal Barang
              </h2>
              <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '3px' }}>
                Daftar 12 kategori rekening Belanja Barang Habis Pakai serta ringkasan batch barang unik yang aktif pada periode ini.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleOpenAdd('penerimaan')}
                className="btn btn-primary"
                style={{ fontSize: '12px' }}
              >
                <Plus size={14} /> Tambah Barang / Saldo Awal
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('penerimaan')}
                className="btn btn-secondary"
                style={{ fontSize: '12px' }}
              >
                Lanjut: Penerimaan →
              </button>
            </div>
          </div>

          <div className="pers-white-card" style={{ padding: '18px 20px' }}>
            <div className="pers-section-title">12 Kode Rekening Resmi Persediaan (BHP)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
              {kodeRekeningList.map((ref) => {
                const grp = rekapitulasiData.groups.find((g) => g.kode_rekening === ref.kode_rekening);
                const count = grp?.rows?.length || 0;
                return (
                  <button
                    key={ref.kode_rekening}
                    type="button"
                    onClick={() => {
                      setSelectedRekening(ref.kode_rekening);
                      setActiveTab('penerimaan');
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      background: count > 0 ? '#f0f9ff' : '#f8fafc',
                      border: `1px solid ${count > 0 ? '#bae6fd' : '#e2e8f0'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: 'Consolas, monospace', fontSize: '11px', fontWeight: 700, color: '#2563eb' }}>
                        {ref.no}. {ref.kode_rekening}
                      </div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                        {ref.nama_barang}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: count > 0 ? '#dbeafe' : '#e2e8f0',
                      color: count > 0 ? '#1d4ed8' : '#64748b',
                      whiteSpace: 'nowrap'
                    }}>
                      {count > 0 ? `${count} item` : 'NIHIL'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : activeTab === 'kartu' ? (
        <div className="pers-white-card" style={{ overflow: 'hidden' }}>
          <div style={{
            padding: '14px 20px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                Kartu Persediaan Barang ({allKartuCards.length} Kartu)
              </h3>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Otomatis disusun dari mutasi Buku Penerimaan &amp; Pengeluaran. Siap dicetak A4 Landscape.
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                printElementById('printable-kartu-all-tab', {
                  title: `Kartu Persediaan Barang ${periodSubtitle}`,
                  orientation: 'landscape'
                })
              }
              style={{
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '7px',
                padding: '8px 15px',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Printer size={14} /> Cetak Semua Kartu (A4 Landscape)
            </button>
          </div>
          <div id="printable-kartu-all-tab" style={{ padding: '18px', background: '#ffffff', overflowX: 'auto' }}>
            <LembarCetakKartuPersediaan
              cards={allKartuCards}
              schoolName={schoolName}
              kepsekName={kepsekName}
              kepsekNip={kepsekNip}
              pengurusName={pengurusName}
              pengurusNip={pengurusNip}
              tglDokumen={tglDokumen}
              kotaTtd={kotaTtd}
              defaultGudang={defaultGudang}
              tahun={selectedYear}
              showSignature={true}
            />
          </div>
        </div>
      ) : activeTab === 'gabungan' ? (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          {/* Toolbar Pengaturan & Cetak Laporan Gabungan BOSP */}
          <div
            style={{
              padding: '14px 20px',
              background: 'rgba(15, 23, 42, 0.75)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Halaman Cetak: Laporan Penerimaan dan Pengeluaran Barang Persediaan BOSP
                </h3>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Format gabungan 15 kolom bernomor (1–15) dikelompokkan Romawi I–XII sesuai 12 Kode Rekening Persediaan.
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={gabunganShowEmpty}
                    onChange={(e) => setGabunganShowEmpty(e.target.checked)}
                  />
                  Tampilkan kategori kosong (I–XII)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    printElementById('printable-gabungan-bosp-tab', {
                      title: `Laporan Gabungan Persediaan BOSP ${periodSubtitle}`,
                      orientation: 'landscape'
                    })
                  }
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '7px',
                    padding: '8px 16px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 2px 10px rgba(16, 185, 129, 0.35)'
                  }}
                >
                  <Printer size={14} /> Cetak Laporan Gabungan (A4 Landscape / PDF)
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
              <div>
                <div style={miniLabelStyle}>Judul Triwulan / Periode (Opsional)</div>
                <input
                  type="text"
                  value={gabunganPeriodeLabel}
                  onChange={(e) => setGabunganPeriodeLabel(e.target.value)}
                  placeholder="Otomatis (mis: TRIWULAN III)"
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Label Bulan Kanan Atas (Opsional)</div>
                <input
                  type="text"
                  value={gabunganBulanLabel}
                  onChange={(e) => setGabunganBulanLabel(e.target.value)}
                  placeholder="Otomatis (mis: September)"
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Nama SKPD / Sekolah</div>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => {
                    setSchoolName(e.target.value);
                    localStorage.setItem('bosnas_school_name', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Tanggal Tanda Tangan</div>
                <input
                  type="text"
                  value={tglDokumen}
                  onChange={(e) => setTglDokumen(e.target.value)}
                  placeholder="Otomatis akhir periode"
                  style={toolbarInputStyle}
                />
              </div>
            </div>
          </div>

          {/* Pratinjau Dokumen Siap Cetak */}
          <div style={{ padding: '18px', background: '#e2e8f0', overflowX: 'auto' }}>
            <div
              id="printable-gabungan-bosp-tab"
              style={{ background: '#ffffff', boxShadow: '0 8px 30px rgba(0,0,0,0.18)', borderRadius: '4px', padding: '10px', minWidth: '980px' }}
            >
              <LembarCetakGabunganBOSP
                penerimaanItems={filteredPenerimaan}
                pengeluaranItems={filteredPengeluaran}
                kodeRekeningList={kodeRekeningList}
                tahun={selectedYear}
                startMonth={normalizedRange.start}
                endMonth={normalizedRange.end}
                customPeriodeLabel={gabunganPeriodeLabel}
                customBulanLabel={gabunganBulanLabel}
                showEmptyCategories={gabunganShowEmpty}
                schoolName={schoolName}
                kepsekName={kepsekName}
                kepsekNip={kepsekNip}
                pengurusName={pengurusName}
                pengurusNip={pengurusNip}
                tglDokumen={tglDokumen}
                kotaTtd={kotaTtd}
                defaultPenyedia={defaultPenyedia}
                defaultPenggunaan={defaultPenggunaan}
              />
            </div>
          </div>
        </div>
      ) : activeTab === 'rekapitulasi' ? (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          {/* Toolbar Pengaturan, Preset Periode, Cetak A4 Landscape & Export XLSX */}
          <div
            style={{
              padding: '14px 20px',
              background: 'rgba(15, 23, 42, 0.78)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Rekapitulasi Sisa Stok Persediaan Barang Habis Pakai (14 Kolom)
                </h3>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Format persis Excel sheet <b>REKAPITULASI PERSEDIAAN</b> &bull; Rumus terpusat: Jumlah (9) = Saldo (5) + Pembelian (7), Sisa (13) = Jumlah (9) − Pemakaian (11).
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleExportRekapXlsx}
                  disabled={exportingRekapXlsx}
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '7px',
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: exportingRekapXlsx ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Download size={14} /> {exportingRekapXlsx ? 'Menyusun XLSX...' : 'Export XLSX'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    printElementById('printable-rekapitulasi-persediaan-tab', {
                      title: `REKAPITULASI PERSEDIAAN ${rekapitulasiData.periodMeta?.periodTitle || ''}`,
                      orientation: 'landscape'
                    })
                  }
                  style={{
                    background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '7px',
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Printer size={14} /> Cetak A4 Landscape
                </button>
              </div>
            </div>

            {/* Preset Periode Cepat */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', marginRight: '4px' }}>Periode:</span>
              {RANGE_PRESETS.map((p) => {
                const isActive = normalizedRange.start === p.start && normalizedRange.end === p.end;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setStartMonth(p.start);
                      setEndMonth(p.end);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: isActive ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.14)',
                      background: isActive ? 'rgba(14, 165, 233, 0.25)' : 'rgba(255,255,255,0.05)',
                      color: isActive ? '#7dd3fc' : '#cbd5e1'
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Identitas Kop Kiri: SKPD, Kab./Kota, Provinsi, Nama Sekolah */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' }}>
              <div>
                <div style={miniLabelStyle}>Nama Sekolah (Kop Atas)</div>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => {
                    setSchoolName(e.target.value);
                    localStorage.setItem('bosnas_school_name', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>SKPD</div>
                <input
                  type="text"
                  value={rekapSkpd}
                  onChange={(e) => {
                    setRekapSkpd(e.target.value);
                    localStorage.setItem('persediaan_rekap_skpd', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Kab./Kota</div>
                <input
                  type="text"
                  value={rekapKabKota}
                  onChange={(e) => {
                    setRekapKabKota(e.target.value);
                    localStorage.setItem('persediaan_rekap_kab', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Provinsi</div>
                <input
                  type="text"
                  value={rekapProvinsi}
                  onChange={(e) => {
                    setRekapProvinsi(e.target.value);
                    localStorage.setItem('persediaan_rekap_prov', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
            </div>

            {/* Ringkasan Grand Total untuk Sinkronisasi Berita Acara Stock Opname */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', paddingTop: '2px' }}>
              {[
                { label: rekapitulasiData.periodMeta?.saldoLabel || 'Saldo Awal', val: rekapitulasiData.grandTotal?.saldoHarga || 0, color: '#94a3b8' },
                { label: 'Pembelian Aktif', val: rekapitulasiData.grandTotal?.beliHarga || 0, color: '#34d399' },
                { label: 'Jumlah Tersedia', val: rekapitulasiData.grandTotal?.jumlahHarga || 0, color: '#38bdf8' },
                { label: 'Pemakaian Aktif', val: rekapitulasiData.grandTotal?.pakaiHarga || 0, color: '#fbbf24' },
                { label: 'Grand Total Sisa (BA Opname)', val: rekapitulasiData.grandTotal?.sisaHarga || 0, color: '#f472b6' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: 'rgba(15, 23, 42, 0.7)',
                    border: '1px solid rgba(255,255,255,0.08)'
                  }}
                >
                  <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>{stat.label}</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: stat.color, fontFamily: 'Consolas, monospace' }}>
                    Rp {Math.round(stat.val).toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pratinjau Lembar Excel / Cetak 14 Kolom */}
          <div style={{ padding: '18px', background: '#e2e8f0', overflowX: 'auto' }}>
            <div
              id="printable-rekapitulasi-persediaan-tab"
              style={{ background: '#ffffff', boxShadow: '0 8px 30px rgba(0,0,0,0.16)', borderRadius: '4px', minWidth: '1040px', maxWidth: '1220px', margin: '0 auto' }}
            >
              <LembarCetakRekapitulasiPersediaan
                rekapData={rekapitulasiData}
                schoolName={schoolName}
                skpd={rekapSkpd || schoolName}
                kabKota={rekapKabKota}
                provinsi={rekapProvinsi}
              />
            </div>
          </div>
        </div>
      ) : activeTab === 'berita_acara' ? (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          {/* Toolbar Pengaturan & Cetak Berita Acara Stock Opname */}
          <div
            style={{
              padding: '14px 20px',
              background: 'rgba(15, 23, 42, 0.75)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Halaman Cetak: Berita Acara Inventarisasi Barang Persediaan (Stock Opname)
                </h3>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Format resmi Kop Surat Pemkab Paser, 12 Kode Rekening Persediaan, terbilang tanggal otomatis, &amp; tanda tangan Kuasa Pengguna Barang + Pengurus Barang Pembantu.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  printElementById('printable-berita-acara-persediaan-tab', {
                    title: `Berita Acara Stock Opname Persediaan ${selectedYear !== 'all' ? selectedYear : '2026'}`,
                    orientation: 'portrait'
                  })
                }
                style={{
                  background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '7px',
                  padding: '8px 16px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 10px rgba(244, 63, 94, 0.35)'
                }}
              >
                <Printer size={14} /> Cetak Berita Acara (A4 Portrait / PDF)
              </button>
            </div>

            {/* Baris Edit 1: Nomor BA, Tanggal BA, Dasar Hitung, Nama Sekolah Kop */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
              <div>
                <div style={miniLabelStyle}>Nomor Berita Acara</div>
                <input
                  type="text"
                  value={baNomor}
                  onChange={(e) => {
                    setBaNomor(e.target.value);
                    localStorage.setItem('persediaan_ba_nomor', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Tanggal Berita Acara (Terbilang Otomatis)</div>
                <input
                  type="text"
                  value={baTanggal}
                  onChange={(e) => {
                    setBaTanggal(e.target.value);
                    localStorage.setItem('persediaan_ba_tanggal', e.target.value);
                  }}
                  placeholder="30 September 2026"
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Dasar Perhitungan Tabel 12 Rekening</div>
                <select
                  value={baBasisHitung}
                  onChange={(e) => {
                    setBaBasisHitung(e.target.value);
                    localStorage.setItem('persediaan_ba_basis_hitung', e.target.value);
                  }}
                  style={{ ...toolbarInputStyle, background: '#1e293b' }}
                >
                  <option value="penerimaan">Total Penerimaan Persediaan</option>
                  <option value="pengeluaran">Total Pengeluaran Persediaan</option>
                  <option value="sisa">Sisa Stock Opname (Saldo Awal + Masuk − Keluar)</option>
                </select>
              </div>
              <div>
                <div style={miniLabelStyle}>Nama Sekolah (Kop Surat)</div>
                <input
                  type="text"
                  value={baSchoolFullName}
                  onChange={(e) => {
                    setBaSchoolFullName(e.target.value);
                    localStorage.setItem('persediaan_ba_school_full', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
            </div>

            {/* Baris Edit 2: Kuasa Pengguna Barang & Pengurus Barang Pembantu */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '8px' }}>
              <div>
                <div style={miniLabelStyle}>Kepala Sekolah (Kuasa Pengguna Barang)</div>
                <input
                  type="text"
                  value={kepsekName}
                  onChange={(e) => {
                    setKepsekName(e.target.value);
                    localStorage.setItem('bosnas_kepsek_name', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>NIP Kepala Sekolah</div>
                <input
                  type="text"
                  value={kepsekNip}
                  onChange={(e) => {
                    setKepsekNip(e.target.value);
                    localStorage.setItem('bosnas_kepsek_nip', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Pangkat / Gol. Kepsek</div>
                <input
                  type="text"
                  value={baKepsekPangkat}
                  onChange={(e) => {
                    setBaKepsekPangkat(e.target.value);
                    localStorage.setItem('persediaan_ba_kepsek_pangkat', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Pengurus Barang Pembantu</div>
                <input
                  type="text"
                  value={pengurusName}
                  onChange={(e) => {
                    setPengurusName(e.target.value);
                    localStorage.setItem('bosnas_pengurus_barang_name', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>NIP Pengurus Barang</div>
                <input
                  type="text"
                  value={pengurusNip}
                  onChange={(e) => {
                    setPengurusNip(e.target.value);
                    localStorage.setItem('bosnas_pengurus_barang_nip', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Pangkat / Gol. Pengurus</div>
                <input
                  type="text"
                  value={baPengurusPangkat}
                  onChange={(e) => {
                    setBaPengurusPangkat(e.target.value);
                    localStorage.setItem('persediaan_ba_pengurus_pangkat', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
            </div>

            {/* Baris Edit 3: Alamat, NPSN, Email, NSS */}
            <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 0.8fr 1.2fr 0.9fr', gap: '8px' }}>
              <div>
                <div style={miniLabelStyle}>Alamat Sekolah (Kop Surat)</div>
                <input
                  type="text"
                  value={baSchoolAddress}
                  onChange={(e) => {
                    setBaSchoolAddress(e.target.value);
                    localStorage.setItem('persediaan_ba_address', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>NPSN</div>
                <input
                  type="text"
                  value={baNpsn}
                  onChange={(e) => {
                    setBaNpsn(e.target.value);
                    localStorage.setItem('persediaan_ba_npsn', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>Email Sekolah</div>
                <input
                  type="text"
                  value={baEmail}
                  onChange={(e) => {
                    setBaEmail(e.target.value);
                    localStorage.setItem('persediaan_ba_email', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
              <div>
                <div style={miniLabelStyle}>NSS</div>
                <input
                  type="text"
                  value={baNss}
                  onChange={(e) => {
                    setBaNss(e.target.value);
                    localStorage.setItem('persediaan_ba_nss', e.target.value);
                  }}
                  style={toolbarInputStyle}
                />
              </div>
            </div>
          </div>

          {/* Pratinjau Dokumen Berita Acara Stock Opname (A4 Portrait) */}
          <div style={{ padding: '20px', background: '#e2e8f0', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
            <div
              id="printable-berita-acara-persediaan-tab"
              style={{ background: '#ffffff', boxShadow: '0 8px 30px rgba(0,0,0,0.18)', borderRadius: '4px', width: '790px', maxWidth: '100%' }}
            >
              <LembarCetakBeritaAcaraPersediaan
                penerimaanItems={filteredPenerimaan}
                pengeluaranItems={filteredPengeluaran}
                kodeRekeningList={kodeRekeningList}
                basisHitung={baBasisHitung}
                tahun={selectedYear}
                endMonth={normalizedRange.end}
                kabupaten={baKabupaten}
                dinas={baDinas}
                kecamatan={baKecamatan}
                schoolFullName={baSchoolFullName}
                schoolShortName={schoolName}
                schoolAddress={baSchoolAddress}
                npsn={baNpsn}
                schoolEmail={baEmail}
                nss={baNss}
                nomorBA={baNomor}
                tglBeritaAcara={baTanggal}
                kepsekName={kepsekName}
                kepsekNip={kepsekNip}
                kepsekPangkat={baKepsekPangkat}
                kepsekJabatan={baKepsekJabatan}
                pengurusName={pengurusName}
                pengurusNip={pengurusNip}
                pengurusPangkat={baPengurusPangkat}
                pengurusJabatan={baPengurusJabatan}
                kotaTtd={kotaTtd}
                logoKiri={baLogoKiri}
                logoKanan={baLogoKanan}
              />
            </div>
          </div>
        </div>
      ) : activeTab === 'akumulasi' ? (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Rekapitulasi Akumulasi Penerimaan &amp; Pengeluaran Persediaan (Bulan 1 s/d 12)
            </h3>
            <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Klik <strong>Akumulasi 1–N</strong> pada bulan mana saja untuk melihat &amp; mencetak Buku Pengeluaran Persediaan terakumulasi hingga bulan tersebut.
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  <th style={{ padding: '11px 10px', textAlign: 'center', width: '50px' }}>Bln</th>
                  <th style={{ padding: '11px 12px' }}>Nama Bulan</th>
                  <th style={{ padding: '11px 10px', textAlign: 'center' }}>Penerimaan</th>
                  <th style={{ padding: '11px 12px', textAlign: 'right' }}>Nilai Penerimaan</th>
                  <th style={{ padding: '11px 10px', textAlign: 'center' }}>Pengeluaran</th>
                  <th style={{ padding: '11px 12px', textAlign: 'right' }}>Nilai Pengeluaran</th>
                  <th style={{ padding: '11px 12px', textAlign: 'right', color: '#fbbf24' }}>Akumulasi Pengeluaran (s/d Bln Ini)</th>
                  <th style={{ padding: '11px 12px', textAlign: 'right', color: '#38bdf8' }}>Saldo Persediaan</th>
                  <th style={{ padding: '11px 12px', textAlign: 'center' }}>Aksi Cepat</th>
                </tr>
              </thead>
              <tbody>
                {(akumulasiData?.months || []).map((m) => (
                  <tr
                    key={m.bulan}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      background: (m.penerimaan_count > 0 || m.pengeluaran_count > 0) ? 'rgba(255,255,255,0.015)' : 'transparent'
                    }}
                  >
                    <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: 'var(--text-muted)' }}>{m.bulan_str}</td>
                    <td style={{ padding: '9px 12px', fontWeight: 700, color: 'var(--text-primary)' }}>{m.nama_bulan}</td>
                    <td style={{ padding: '9px 10px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      {m.penerimaan_count > 0 ? `${m.penerimaan_count} item` : '-'}
                    </td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', color: m.penerimaan_nilai > 0 ? '#34d399' : 'var(--text-muted)', fontWeight: m.penerimaan_nilai > 0 ? 700 : 400 }}>
                      Rp {Math.round(m.penerimaan_nilai).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      {m.pengeluaran_count > 0 ? `${m.pengeluaran_count} item` : '-'}
                    </td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', color: m.pengeluaran_nilai > 0 ? '#fbbf24' : 'var(--text-muted)', fontWeight: m.pengeluaran_nilai > 0 ? 700 : 400 }}>
                      Rp {Math.round(m.pengeluaran_nilai).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 800, color: '#fbbf24' }}>
                      Rp {Math.round(m.akumulasi_pengeluaran_nilai).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 700, color: m.saldo_nilai < 0 ? '#f87171' : '#38bdf8' }}>
                      Rp {Math.round(m.saldo_nilai).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '9px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleInspectMonthAccumulation(m.bulan_str, 'cumulative')}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '5px',
                            background: 'rgba(245, 158, 11, 0.14)',
                            border: '1px solid rgba(245, 158, 11, 0.35)',
                            color: '#fbbf24',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Akumulasi 1–{m.bulan}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInspectMonthAccumulation(m.bulan_str, 'single')}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '5px',
                            background: 'rgba(56, 189, 248, 0.14)',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            color: '#38bdf8',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          Bln {m.bulan}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                <tr style={{ background: 'rgba(16, 185, 129, 0.08)', fontWeight: 800 }}>
                  <td colSpan={3} style={{ padding: '12px', textAlign: 'center', color: 'var(--text-primary)' }}>
                    TOTAL AKUMULASI BULAN 1 s/d 12 (TAHUN {selectedYear !== 'all' ? selectedYear : '2026'})
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#34d399' }}>
                    Rp {Math.round(Number(akumulasiData?.total_penerimaan_nilai) || 0).toLocaleString('id-ID')}
                  </td>
                  <td style={{ padding: '12px' }}></td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#fbbf24' }}>
                    Rp {Math.round(Number(akumulasiData?.total_pengeluaran_nilai) || 0).toLocaleString('id-ID')}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#fbbf24' }}>
                    Rp {Math.round(Number(akumulasiData?.total_pengeluaran_nilai) || 0).toLocaleString('id-ID')}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#38bdf8' }}>
                    Rp {Math.round(Number(akumulasiData?.saldo_akhir_nilai) || 0).toLocaleString('id-ID')}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleInspectMonthAccumulation('12', 'cumulative')}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '6px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Buka &amp; Cetak 1–12
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto', maxHeight: '560px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
              <thead>
                <tr
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderBottom: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    fontWeight: 700
                  }}
                >
                  <th style={{ padding: '11px 8px', textAlign: 'center', width: '36px' }}>No</th>
                  <th style={{ padding: '11px 8px', whiteSpace: 'nowrap' }}>Tanggal</th>
                  <th style={{ padding: '11px 10px' }}>Dokumen (Nomor / Nama)</th>
                  <th style={{ padding: '11px 10px' }}>Kode Barang &amp; Rekening</th>
                  <th style={{ padding: '11px 10px' }}>Nama Barang</th>
                  <th style={{ padding: '11px 8px', textAlign: 'center' }}>NUSP / Spesifikasi</th>
                  <th style={{ padding: '11px 8px', textAlign: 'center' }}>Jumlah</th>
                  <th style={{ padding: '11px 8px', textAlign: 'center', minWidth: '108px' }}>Satuan Barang</th>
                  <th style={{ padding: '11px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>Harga Satuan</th>
                  <th style={{ padding: '11px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>Nilai Total (Rp)</th>
                  <th style={{ padding: '11px 8px', textAlign: 'center', width: '96px' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={11} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      Memuat {activeTab === 'pengeluaran' ? 'Buku Pengeluaran Persediaan' : 'Buku Penerimaan Persediaan'}...
                    </td>
                  </tr>
                ) : activeItems.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ padding: '42px', textAlign: 'center' }}>
                      <div style={{ color: 'var(--text-muted)', marginBottom: '12px' }}>
                        {activeTab === 'pengeluaran'
                          ? 'Belum ada data Pengeluaran Persediaan untuk rentang bulan ini.'
                          : 'Belum ada data Penerimaan Persediaan untuk rentang bulan ini.'}
                      </div>
                      {activeTab === 'pengeluaran' ? (
                        <div style={{ display: 'inline-flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                          <button
                            type="button"
                            onClick={handleSyncPengeluaran}
                            style={{
                              padding: '8px 14px',
                              borderRadius: '7px',
                              background: 'rgba(245, 158, 11, 0.16)',
                              color: '#fbbf24',
                              border: '1px solid rgba(245, 158, 11, 0.4)',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            📤 Tarik Otomatis Pengeluaran dari Penerimaan (Bln 1–12)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenAdd('pengeluaran')}
                            className="btn btn-secondary"
                            style={{ fontSize: '12px' }}
                          >
                            + Input Pengeluaran Manual
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSyncFromBHP}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '7px',
                            background: 'rgba(56, 189, 248, 0.15)',
                            color: '#38bdf8',
                            border: '1px solid rgba(56, 189, 248, 0.35)',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          🔄 Tarik Otomatis dari Belanja Barang (BKU)
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  activeItems.map((item, idx) => {
                    const rowSatuan = item.satuan_barang || 'Pcs';
                    const rowUnitList = satuanOptions.includes(rowSatuan)
                      ? satuanOptions
                      : [rowSatuan, ...satuanOptions];
                    return (
                      <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '9px 8px', textAlign: 'center', color: 'var(--text-muted)' }}>{idx + 1}</td>
                        <td style={{ padding: '9px 8px', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                          <div>{item.tanggal || '-'}</div>
                          {item.bulan && item.bulan !== 'all' && (
                            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Bln {item.bulan}</div>
                          )}
                        </td>
                        <td style={{ padding: '9px 10px' }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '11.5px' }}>
                            {item.dokumen_nomor || '-'}
                          </div>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                            {item.dokumen_nama || 'Nota Pesanan'}
                          </div>
                        </td>
                        <td style={{ padding: '9px 10px' }}>
                          <div style={{ fontFamily: 'monospace', fontSize: '11px', color: '#38bdf8', fontWeight: 600 }}>
                            {item.kode_barang || '-'}
                          </div>
                          {item.kode_rekening && (
                            <div style={{ fontSize: '10px', color: '#a5b4fc', marginTop: '2px' }}>
                              Rek: {item.kode_rekening} {item.kategori_barang ? `(${item.kategori_barang})` : ''}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '9px 10px', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '280px', minWidth: '210px' }}>
                          {activeTab === 'penerimaan' ? (
                            <input
                              type="text"
                              value={inlineNamaDrafts[item.id] !== undefined ? inlineNamaDrafts[item.id] : (item.nama_barang || '')}
                              onChange={(e) => setInlineNamaDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                              onBlur={(e) => handleInlineNamaChange(item, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.currentTarget.blur();
                                } else if (e.key === 'Escape') {
                                  setInlineNamaDrafts((prev) => {
                                    const next = { ...prev };
                                    delete next[item.id];
                                    return next;
                                  });
                                }
                              }}
                              disabled={savingNamaId === item.id}
                              title="Ubah nama barang di sini lalu tekan Enter — otomatis ikut berubah di Buku Pengeluaran"
                              style={{
                                width: '100%',
                                padding: '5px 8px',
                                borderRadius: '5px',
                                background: 'var(--bg-primary)',
                                border: '1px solid var(--border-subtle)',
                                color: 'var(--text-primary)',
                                fontSize: '12px',
                                fontWeight: 600,
                                fontFamily: 'inherit',
                                outline: 'none'
                              }}
                            />
                          ) : (
                            <div>{item.nama_barang}</div>
                          )}
                          {item.penggunaan && (
                            <div style={{ fontSize: '10px', color: '#fbbf24', marginTop: '3px' }}>
                              Penggunaan: {item.penggunaan}
                            </div>
                          )}
                          {item.keterangan && (
                            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                              Ket: {item.keterangan}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '9px 8px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '11px' }}>
                          <div>{item.nusp || '-'}</div>
                          <div style={{ color: 'var(--text-muted)' }}>{item.spesifikasi_barang || '-'}</div>
                        </td>
                        <td style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {item.jumlah ?? 1}
                        </td>
                        {/* Dropdown Satuan Langsung di Tabel (Botol, Kg, Eksemplar, Pak, Rim, dll) */}
                        <td style={{ padding: '9px 6px', textAlign: 'center' }}>
                          <select
                            value={rowSatuan}
                            onChange={(e) => handleInlineSatuanChange(item, e.target.value)}
                            title="Pilih satuan barang sesuai pembelanjaan"
                            style={{
                              padding: '4px 6px',
                              borderRadius: '5px',
                              background: 'var(--bg-primary)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--text-primary)',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              maxWidth: '102px'
                            }}
                          >
                            {rowUnitList.map((u) => (
                              <option key={u} value={u}>{u}</option>
                            ))}
                            <option value="__CUSTOM__">+ Lainnya...</option>
                          </select>
                        </td>
                        <td style={{ padding: '9px 10px', textAlign: 'right', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                          Rp {Math.round(Number(item.harga_satuan) || 0).toLocaleString('id-ID')}
                        </td>
                        <td
                          style={{
                            padding: '9px 10px',
                            textAlign: 'right',
                            whiteSpace: 'nowrap',
                            fontWeight: 700,
                            color: activeTab === 'pengeluaran' ? '#fbbf24' : '#34d399'
                          }}
                        >
                          Rp {Math.round(Number(item.nilai_total) || 0).toLocaleString('id-ID')}
                        </td>
                        {/* KOLOM AKSI: Hanya Kartu Persediaan */}
                        <td style={{ padding: '9px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => handleOpenKartuPersediaan(item)}
                            title="Buka & Cetak Lampiran Kartu Persediaan Barang"
                            style={{
                              background: 'rgba(16, 185, 129, 0.16)',
                              border: '1px solid rgba(16, 185, 129, 0.45)',
                              color: '#34d399',
                              padding: '5px 10px',
                              borderRadius: '5px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '11.5px',
                              fontWeight: 700
                            }}
                          >
                            <FileSpreadsheet size={13} />
                            <span>Kartu</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL PRATINJAU & CETAK KARTU PERSEDIAAN BARANG (KOLOM AKSI)   */}
      {/* ============================================================== */}
      {isKartuModalOpen && kartuDraft && createPortal(
        <div
          className="print-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            zIndex: 100004,
            padding: '20px 16px',
            overflowY: 'auto'
          }}
        >
          <div
            className="print-modal-card"
            style={{
              background: '#ffffff',
              color: '#1e293b',
              borderRadius: '10px',
              width: '100%',
              maxWidth: '1120px',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              marginBottom: '40px'
            }}
          >
            {/* Toolbar Edit Cepat & Cetak Kartu Persediaan */}
            <div
              className="no-print"
              style={{
                padding: '14px 20px',
                background: '#0f172a',
                color: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileSpreadsheet size={17} color="#34d399" />
                  <span style={{ fontSize: '14px', fontWeight: 800 }}>
                    Lampiran Kartu Persediaan Barang — {kartuDraft.nama_barang}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleSaveKartuChanges}
                    disabled={kartuSaving}
                    style={{
                      background: 'rgba(56, 189, 248, 0.18)',
                      color: '#38bdf8',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      borderRadius: '6px',
                      padding: '7px 13px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: kartuSaving ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Save size={14} /> {kartuSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      printElementById('printable-kartu-persediaan', {
                        title: `Kartu Persediaan - ${kartuDraft.nama_barang}`,
                        orientation: 'landscape'
                      })
                    }
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '7px 16px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Printer size={14} /> Cetak Kartu Persediaan (A4 Landscape / PDF)
                  </button>
                  {kartuDraft.sourceItem && (
                    <button
                      type="button"
                      onClick={async () => {
                        await handleDeleteItem(kartuDraft.sourceItem);
                        setIsKartuModalOpen(false);
                      }}
                      title="Hapus item ini dari database"
                      style={{
                        background: 'rgba(239, 68, 68, 0.16)',
                        color: '#f87171',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        borderRadius: '6px',
                        padding: '7px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsKartuModalOpen(false)}
                    style={{
                      background: 'rgba(255,255,255,0.12)',
                      border: 'none',
                      color: '#ffffff',
                      borderRadius: '6px',
                      padding: '7px 12px',
                      fontSize: '12.5px',
                      cursor: 'pointer'
                    }}
                  >
                    Tutup
                  </button>
                </div>
              </div>

              {/* Baris 1: Identitas Barang Lengkap (Nama, Kode Rek, Kode Barang, Nama Dokumen, NUSP) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1.2fr 1.1fr 0.9fr 0.6fr', gap: '8px', fontSize: '11px' }}>
                <div>
                  <div style={miniLabelStyle}>Nama Barang (Sinkron Penerimaan &amp; Pengeluaran)</div>
                  <input
                    type="text"
                    value={kartuDraft.nama_barang || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, nama_barang: e.target.value })}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Kode Rekening BHP</div>
                  <select
                    value={kartuDraft.kode_rekening || ''}
                    onChange={(e) => {
                      const code = e.target.value;
                      const refObj = kodeRekeningList.find((r) => r.kode_rekening === code);
                      setKartuDraft({
                        ...kartuDraft,
                        kode_rekening: code,
                        kategori_barang: refObj?.nama_barang || kartuDraft.kategori_barang
                      });
                    }}
                    style={{ ...toolbarInputStyle, background: '#1e293b' }}
                  >
                    {kodeRekeningList.map((r) => (
                      <option key={r.kode_rekening} value={r.kode_rekening}>{r.kode_rekening} — {r.nama_barang}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div style={miniLabelStyle}>Kode Barang</div>
                  <input
                    type="text"
                    value={kartuDraft.kode_barang || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, kode_barang: e.target.value })}
                    placeholder="1.1.12.01.03..."
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Nama Dokumen</div>
                  <input
                    type="text"
                    list="kartu-dokumen-list"
                    value={kartuDraft.dokumen_nama || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, dokumen_nama: e.target.value })}
                    placeholder="Nota Pesanan"
                    style={toolbarInputStyle}
                  />
                  <datalist id="kartu-dokumen-list">
                    {DOKUMEN_OPTIONS.map((d) => <option key={d} value={d} />)}
                  </datalist>
                </div>
                <div>
                  <div style={miniLabelStyle}>NUSP</div>
                  <input
                    type="text"
                    value={kartuDraft.nusp || '-'}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, nusp: e.target.value })}
                    style={toolbarInputStyle}
                  />
                </div>
              </div>

              {/* Baris 2: Pengaturan cepat Identitas Kartu (Gudang, Merk, Spesifikasi, Satuan, Penggunaan) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', fontSize: '11px' }}>
                <div>
                  <div style={miniLabelStyle}>Gudang</div>
                  <input
                    type="text"
                    value={kartuDraft.gudang}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, gudang: e.target.value })}
                    placeholder="Gudang Sekolah"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Merk</div>
                  <input
                    type="text"
                    value={kartuDraft.merk}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, merk: e.target.value })}
                    placeholder="Merk barang (opsional)"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Spesifikasi</div>
                  <input
                    type="text"
                    value={kartuDraft.spesifikasi_barang}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, spesifikasi_barang: e.target.value })}
                    placeholder="Spesifikasi"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Satuan Barang</div>
                  <select
                    value={kartuDraft.satuan_barang}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, satuan_barang: e.target.value })}
                    style={{ ...toolbarInputStyle, background: '#1e293b' }}
                  >
                    {(!satuanOptions.includes(kartuDraft.satuan_barang) ? [kartuDraft.satuan_barang, ...satuanOptions] : satuanOptions).map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div style={miniLabelStyle}>Penggunaan (Kolom Keluar)</div>
                  <input
                    type="text"
                    list="kartu-penggunaan-list"
                    value={kartuDraft.entries?.[0]?.penggunaan || ''}
                    onChange={(e) => updateKartuEntry('penggunaan', e.target.value)}
                    placeholder="Petugas Kebersihan / Kepsek & Guru"
                    style={toolbarInputStyle}
                  />
                  <datalist id="kartu-penggunaan-list">
                    {PENGGUNAAN_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
                  </datalist>
                </div>
              </div>

              {/* Baris 3: Mutasi Masuk & Keluar Lengkap (No. Bukti Penerimaan, Tgl, Vol, Harga, Saldo Awal) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', fontSize: '11px' }}>
                <div>
                  <div style={miniLabelStyle}>No. Bukti Penerimaan</div>
                  <input
                    type="text"
                    value={kartuDraft.entries?.[0]?.masuk_no_bukti || ''}
                    onChange={(e) => updateKartuEntry('masuk_no_bukti', e.target.value)}
                    placeholder="BNU55"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Tgl Masuk</div>
                  <input
                    type="text"
                    value={kartuDraft.entries?.[0]?.masuk_tanggal || ''}
                    onChange={(e) => updateKartuEntry('masuk_tanggal', e.target.value)}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Vol Masuk</div>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={kartuDraft.entries?.[0]?.masuk_volume ?? 0}
                    onChange={(e) => updateKartuEntry('masuk_volume', parseFloat(e.target.value) || 0)}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Harga Satuan (Rp)</div>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={kartuDraft.entries?.[0]?.masuk_harga ?? 0}
                    onChange={(e) => {
                      const hrg = parseFloat(e.target.value) || 0;
                      setKartuDraft((prev) => {
                        if (!prev) return prev;
                        const e0 = { ...(prev.entries?.[0] || {}) };
                        e0.masuk_harga = hrg;
                        e0.keluar_harga = hrg;
                        e0.masuk_jumlah = (Number(e0.masuk_volume) || 0) * hrg;
                        e0.keluar_jumlah = (Number(e0.keluar_volume) || 0) * hrg;
                        return { ...prev, entries: [e0] };
                      });
                    }}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Saldo Awal (Qty)</div>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={kartuDraft.saldo_awal ?? 0}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, saldo_awal: parseFloat(e.target.value) || 0 })}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>No. Bukti Pengeluaran</div>
                  <input
                    type="text"
                    value={kartuDraft.entries?.[0]?.keluar_no_bukti || ''}
                    onChange={(e) => updateKartuEntry('keluar_no_bukti', e.target.value)}
                    placeholder="BNU55"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Tgl Keluar</div>
                  <input
                    type="text"
                    value={kartuDraft.entries?.[0]?.keluar_tanggal || ''}
                    onChange={(e) => updateKartuEntry('keluar_tanggal', e.target.value)}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Vol Keluar</div>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={kartuDraft.entries?.[0]?.keluar_volume ?? 0}
                    onChange={(e) => updateKartuEntry('keluar_volume', parseFloat(e.target.value) || 0)}
                    style={toolbarInputStyle}
                  />
                </div>
              </div>

              {/* Baris 4: Info Tambahan Gabungan BOSP & Keterangan */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.9fr 1.4fr', gap: '8px', fontSize: '11px' }}>
                <div>
                  <div style={miniLabelStyle}>Penyedia / Dari (Gabungan BOSP)</div>
                  <input
                    type="text"
                    value={kartuDraft.penyedia || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, penyedia: e.target.value })}
                    placeholder={defaultPenyedia}
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>No. BA Penerimaan (BAST)</div>
                  <input
                    type="text"
                    value={kartuDraft.ba_penerimaan_nomor || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, ba_penerimaan_nomor: e.target.value })}
                    placeholder="Otomatis BAST/No.Bukti"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Tgl BA Penerimaan</div>
                  <input
                    type="text"
                    value={kartuDraft.ba_penerimaan_tanggal || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, ba_penerimaan_tanggal: e.target.value })}
                    placeholder="Contoh: 01-09-2026"
                    style={toolbarInputStyle}
                  />
                </div>
                <div>
                  <div style={miniLabelStyle}>Keterangan</div>
                  <input
                    type="text"
                    value={kartuDraft.keterangan || ''}
                    onChange={(e) => setKartuDraft({ ...kartuDraft, keterangan: e.target.value })}
                    placeholder="Catatan tambahan (opsional)"
                    style={toolbarInputStyle}
                  />
                </div>
              </div>
            </div>

            {/* Area Lembar Cetak Kartu Persediaan */}
            <div id="printable-kartu-persediaan" style={{ padding: '18px', background: '#ffffff' }}>
              <LembarCetakKartuPersediaan
                cards={[kartuDraft]}
                schoolName={schoolName}
                kepsekName={kepsekName}
                kepsekNip={kepsekNip}
                pengurusName={pengurusName}
                pengurusNip={pengurusNip}
                tglDokumen={tglDokumen}
                kotaTtd={kotaTtd}
                defaultGudang={defaultGudang}
                tahun={selectedYear}
                showSignature={true}
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ============================================================== */}
      {/* MODAL FORM TAMBAH / EDIT PERSEDIAAN (PENERIMAAN / PENGELUARAN) */}
      {/* ============================================================== */}
      {isFormModalOpen && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100002,
            padding: '16px'
          }}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '790px',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)'
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {editingItem
                    ? `Edit ${formData.jenis_transaksi === 'pengeluaran' ? 'Pengeluaran' : 'Penerimaan'} Persediaan`
                    : `Tambah ${formData.jenis_transaksi === 'pengeluaran' ? 'Pengeluaran' : 'Penerimaan'} Persediaan`}
                </h3>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Lengkapi dokumen, satuan barang (Botol, Kg, Eksemplar, Pak, Rim, dll), penggunaan, dan nilai persediaan.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: '6px',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={15} />
              </button>
            </div>

            <form
              onSubmit={handleSaveItem}
              style={{ padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {formError && (
                <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', fontSize: '12px' }}>
                  {formError}
                </div>
              )}

              {/* Baris 0: Jenis Buku, Bulan, Tanggal */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Jenis Buku Persediaan</label>
                  <select
                    value={formData.jenis_transaksi}
                    onChange={(e) => setFormData({ ...formData, jenis_transaksi: e.target.value })}
                    style={modalInputStyle}
                  >
                    <option value="penerimaan">Buku Penerimaan Persediaan</option>
                    <option value="pengeluaran">Buku Pengeluaran Persediaan</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Bulan Pencatatan (1–12)</label>
                  <select
                    value={formData.bulan}
                    onChange={(e) => setFormData({ ...formData, bulan: e.target.value })}
                    style={modalInputStyle}
                  >
                    {BULAN_LIST.map((b) => (
                      <option key={b.value} value={b.value}>{b.value} - {b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Tanggal Dokumen</label>
                  <input
                    type="text"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    placeholder="Contoh: 15-09-2026"
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Baris 1: Kode Rekening Belanja Barang */}
              <div>
                <label style={labelStyle}>Kode Rekening Belanja Barang (Otomatis Cek Master Referensi)</label>
                <select
                  value={formData.kode_rekening}
                  onChange={(e) => handleRekeningSelect(e.target.value)}
                  style={modalInputStyle}
                >
                  <option value="">-- Pilih Kode Rekening BHP --</option>
                  {kodeRekeningList.map((r) => (
                    <option key={r.kode_rekening} value={r.kode_rekening}>
                      {r.kode_rekening} — {r.nama_barang}
                    </option>
                  ))}
                </select>
              </div>

              {/* Baris 2: Dokumen Nomor, Nama Dokumen, Kode Barang */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Nomor Dokumen (PO / BAST / No. Bukti)</label>
                  <input
                    type="text"
                    value={formData.dokumen_nomor}
                    onChange={(e) => setFormData({ ...formData, dokumen_nomor: e.target.value })}
                    placeholder="9747540/BAST/PO69B0DA12AB79D"
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Nama Dokumen</label>
                  <input
                    type="text"
                    list="persediaan-doc-list"
                    value={formData.dokumen_nama}
                    onChange={(e) => setFormData({ ...formData, dokumen_nama: e.target.value })}
                    placeholder="Nota Pesanan"
                    style={modalInputStyle}
                  />
                  <datalist id="persediaan-doc-list">
                    {DOKUMEN_OPTIONS.map((opt) => <option key={opt} value={opt} />)}
                  </datalist>
                </div>
                <div>
                  <label style={labelStyle}>Kode Barang Persediaan</label>
                  <input
                    type="text"
                    value={formData.kode_barang}
                    onChange={(e) => setFormData({ ...formData, kode_barang: e.target.value })}
                    placeholder="1.1.12.01.03.0002.00049"
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Baris 3: Nama Barang */}
              <div>
                <label style={labelStyle}>Nama Barang *</label>
                <input
                  type="text"
                  required
                  value={formData.nama_barang}
                  onChange={(e) => setFormData({ ...formData, nama_barang: e.target.value })}
                  placeholder="Contoh: Sabun Pembersih Lantai, Uk. 800 Ml"
                  style={modalInputStyle}
                />
              </div>

              {/* Baris 4: NUSP, Merk, Spesifikasi */}
              <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 1.3fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>NUSP</label>
                  <input
                    type="text"
                    value={formData.nusp}
                    onChange={(e) => setFormData({ ...formData, nusp: e.target.value })}
                    placeholder="-"
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Merk (untuk Kartu Persediaan)</label>
                  <input
                    type="text"
                    value={formData.merk}
                    onChange={(e) => setFormData({ ...formData, merk: e.target.value })}
                    placeholder="Opsional (misal: Nice / Sinar Dunia)"
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Spesifikasi Nama Barang</label>
                  <input
                    type="text"
                    value={formData.spesifikasi_barang}
                    onChange={(e) => setFormData({ ...formData, spesifikasi_barang: e.target.value })}
                    placeholder="-"
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Baris 5: Jumlah, Satuan (55+ pilihan lengkap + ketik bebas), Harga Satuan, Nilai Total */}
              <div style={{ display: 'grid', gridTemplateColumns: '90px 150px 1fr 1.1fr', gap: '10px', alignItems: 'flex-end' }}>
                <div>
                  <label style={labelStyle}>Jumlah / Vol</label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={formData.jumlah}
                    onChange={(e) => {
                      const j = parseFloat(e.target.value) || 0;
                      const h = parseFloat(formData.harga_satuan) || 0;
                      setFormData({ ...formData, jumlah: e.target.value, nilai_total: j * h });
                    }}
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Satuan Barang (55+ Satuan)</label>
                  <input
                    type="text"
                    list="persediaan-satuan-list"
                    value={formData.satuan_barang}
                    onChange={(e) => setFormData({ ...formData, satuan_barang: e.target.value })}
                    placeholder="Botol / Kg / Eksemplar..."
                    style={modalInputStyle}
                  />
                  <datalist id="persediaan-satuan-list">
                    {satuanOptions.map((s) => <option key={s} value={s} />)}
                  </datalist>
                </div>
                <div>
                  <label style={labelStyle}>Harga Satuan (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.harga_satuan}
                    onChange={(e) => {
                      const h = parseFloat(e.target.value) || 0;
                      const j = parseFloat(formData.jumlah) || 1;
                      setFormData({ ...formData, harga_satuan: e.target.value, nilai_total: j * h });
                    }}
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Nilai Total (Rp)</label>
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      color: '#34d399',
                      fontWeight: 800,
                      fontSize: '13px'
                    }}
                  >
                    Rp {Math.round(Number(formData.nilai_total) || 0).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Baris 6: Gudang, Penggunaan, Keterangan */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Gudang (Kartu Persediaan)</label>
                  <input
                    type="text"
                    value={formData.gudang}
                    onChange={(e) => setFormData({ ...formData, gudang: e.target.value })}
                    placeholder="Gudang Sekolah"
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Diserahkan Kepada / Penggunaan</label>
                  <input
                    type="text"
                    list="form-penggunaan-list"
                    value={formData.penggunaan}
                    onChange={(e) => setFormData({ ...formData, penggunaan: e.target.value })}
                    placeholder="Guru dan Tendik / Petugas Kebersihan"
                    style={modalInputStyle}
                  />
                  <datalist id="form-penggunaan-list">
                    {PENGGUNAAN_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
                  </datalist>
                </div>
                <div>
                  <label style={labelStyle}>Keterangan</label>
                  <input
                    type="text"
                    value={formData.keterangan}
                    onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                    placeholder="Opsional"
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Baris 7: Kolom Laporan Gabungan BOSP (Saldo Awal, Dari/Penyedia, No & Tgl BA Penerimaan) */}
              <div style={{ display: 'grid', gridTemplateColumns: '95px 1.1fr 1.3fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Saldo Awal</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.saldo_awal ?? 0}
                    onChange={(e) => setFormData({ ...formData, saldo_awal: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Dari / Penyedia (Toko)</label>
                  <input
                    type="text"
                    value={formData.penyedia || ''}
                    onChange={(e) => setFormData({ ...formData, penyedia: e.target.value })}
                    placeholder="Mis: Rumah Flowers / Sakahandak Corp"
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>No. BA / Surat Penerimaan (BAST)</label>
                  <input
                    type="text"
                    value={formData.ba_penerimaan_nomor || ''}
                    onChange={(e) => setFormData({ ...formData, ba_penerimaan_nomor: e.target.value })}
                    placeholder="11555876/BAST/PO6A8ED..."
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Tgl BA Penerimaan</label>
                  <input
                    type="text"
                    value={formData.ba_penerimaan_tanggal || ''}
                    onChange={(e) => setFormData({ ...formData, ba_penerimaan_tanggal: e.target.value })}
                    placeholder="01/09/2026"
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Footer Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setIsFormModalOpen(false)} className="btn btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={saveLoading} className="btn btn-primary">
                  {saveLoading ? 'Menyimpan...' : 'Simpan Data Persediaan'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* ============================================================== */}
      {/* MODAL PRATINJAU CETAK (BUKU PENERIMAAN / PENGELUARAN / KARTU)  */}
      {/* ============================================================== */}
      {isPrintModalOpen && createPortal(
        <div
          className="print-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            zIndex: 100003,
            padding: '20px 16px',
            overflowY: 'auto'
          }}
        >
          <div
            className="print-modal-card"
            style={{
              background: '#ffffff',
              color: '#1e293b',
              borderRadius: '10px',
              width: '100%',
              maxWidth: '1120px',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              marginBottom: '40px'
            }}
          >
            {/* Toolbar Cetak */}
            <div
              className="no-print"
              style={{
                padding: '14px 20px',
                background: '#0f172a',
                color: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <Printer size={16} color="#34d399" />
                  <span style={{ fontSize: '13.5px', fontWeight: 700 }}>
                    Pratinjau Cetak Persediaan — {periodSubtitle}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const docLabel =
                        printMode === 'penerimaan'
                          ? 'Buku Penerimaan Persediaan'
                          : printMode === 'pengeluaran'
                            ? 'Buku Pengeluaran Persediaan'
                            : printMode === 'gabungan'
                              ? 'Laporan Gabungan Persediaan BOSP'
                              : printMode === 'rekapitulasi'
                                ? 'Rekapitulasi Sisa Stok Persediaan BHP'
                                : printMode === 'berita_acara'
                                  ? 'Berita Acara Stock Opname Persediaan'
                                  : printMode === 'kartu_all'
                                    ? 'Kartu Persediaan Barang'
                                    : 'Buku Penerimaan dan Pengeluaran Persediaan';
                      printElementById('printable-persediaan-document', {
                        title: `${docLabel} ${periodSubtitle}`,
                        orientation: printMode === 'berita_acara' ? 'portrait' : 'landscape'
                      });
                    }}
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '7px 16px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Printer size={14} /> Cetak Sekarang ({printMode === 'berita_acara' ? 'A4 Portrait' : 'A4 Landscape'} / PDF)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPrintModalOpen(false)}
                    style={{
                      background: 'rgba(255,255,255,0.12)',
                      border: 'none',
                      color: '#ffffff',
                      borderRadius: '6px',
                      padding: '7px 12px',
                      fontSize: '12.5px',
                      cursor: 'pointer'
                    }}
                  >
                    Tutup
                  </button>
                </div>
              </div>

              {/* Pilihan Lampiran yang Dicetak */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'pengeluaran', label: `Buku Pengeluaran (${filteredPengeluaran.length})` },
                  { id: 'penerimaan', label: `Buku Penerimaan (${filteredPenerimaan.length})` },
                  { id: 'gabungan', label: 'Laporan Gabungan BOSP' },
                  { id: 'rekapitulasi', label: 'Rekapitulasi Stok (14 Kolom)' },
                  { id: 'berita_acara', label: 'Berita Acara Stock Opname' },
                  { id: 'kartu_all', label: `Kartu Persediaan (${allKartuCards.length})` },
                  { id: 'both', label: 'Penerimaan + Pengeluaran' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrintMode(opt.id)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: printMode === opt.id ? '1px solid rgba(16, 185, 129, 0.7)' : '1px solid rgba(255,255,255,0.15)',
                      background: printMode === opt.id ? 'rgba(16, 185, 129, 0.22)' : 'rgba(255,255,255,0.06)',
                      color: printMode === opt.id ? '#34d399' : '#cbd5e1'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Pengaturan cepat header & penandatangan */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px', fontSize: '11px' }}>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => {
                    setSchoolName(e.target.value);
                    localStorage.setItem('bosnas_school_name', e.target.value);
                  }}
                  placeholder="Nama Sekolah (Pengguna Barang)"
                  style={toolbarInputStyle}
                />
                <input
                  type="text"
                  value={kepsekName}
                  onChange={(e) => {
                    setKepsekName(e.target.value);
                    localStorage.setItem('bosnas_kepsek_name', e.target.value);
                  }}
                  placeholder="Nama Kepala Sekolah"
                  style={toolbarInputStyle}
                />
                <input
                  type="text"
                  value={pengurusName}
                  onChange={(e) => {
                    setPengurusName(e.target.value);
                    localStorage.setItem('bosnas_pengurus_barang_name', e.target.value);
                  }}
                  placeholder="Nama Pengurus Barang"
                  style={toolbarInputStyle}
                />
                <input
                  type="text"
                  value={tglDokumen}
                  onChange={(e) => setTglDokumen(e.target.value)}
                  placeholder="Tanggal Cetak (mis: 31 Desember 2026)"
                  style={toolbarInputStyle}
                />
              </div>
            </div>

            {/* Area Lembar Cetak */}
            <div id="printable-persediaan-document" style={{ padding: '18px', background: '#ffffff' }}>
              {printMode === 'gabungan' ? (
                <LembarCetakGabunganBOSP
                  penerimaanItems={filteredPenerimaan}
                  pengeluaranItems={filteredPengeluaran}
                  kodeRekeningList={kodeRekeningList}
                  tahun={selectedYear}
                  startMonth={normalizedRange.start}
                  endMonth={normalizedRange.end}
                  customPeriodeLabel={gabunganPeriodeLabel}
                  customBulanLabel={gabunganBulanLabel}
                  showEmptyCategories={gabunganShowEmpty}
                  schoolName={schoolName}
                  kepsekName={kepsekName}
                  kepsekNip={kepsekNip}
                  pengurusName={pengurusName}
                  pengurusNip={pengurusNip}
                  tglDokumen={tglDokumen}
                  kotaTtd={kotaTtd}
                  defaultPenyedia={defaultPenyedia}
                  defaultPenggunaan={defaultPenggunaan}
                />
              ) : printMode === 'rekapitulasi' ? (
                <LembarCetakRekapitulasiPersediaan
                  rekapData={rekapitulasiData}
                  schoolName={schoolName}
                  skpd={rekapSkpd || schoolName}
                  kabKota={rekapKabKota}
                  provinsi={rekapProvinsi}
                />
              ) : printMode === 'berita_acara' ? (
                <LembarCetakBeritaAcaraPersediaan
                  penerimaanItems={filteredPenerimaan}
                  pengeluaranItems={filteredPengeluaran}
                  kodeRekeningList={kodeRekeningList}
                  basisHitung={baBasisHitung}
                  tahun={selectedYear}
                  endMonth={normalizedRange.end}
                  kabupaten={baKabupaten}
                  dinas={baDinas}
                  kecamatan={baKecamatan}
                  schoolFullName={baSchoolFullName}
                  schoolShortName={schoolName}
                  schoolAddress={baSchoolAddress}
                  npsn={baNpsn}
                  schoolEmail={baEmail}
                  nss={baNss}
                  nomorBA={baNomor}
                  tglBeritaAcara={baTanggal}
                  kepsekName={kepsekName}
                  kepsekNip={kepsekNip}
                  kepsekPangkat={baKepsekPangkat}
                  kepsekJabatan={baKepsekJabatan}
                  pengurusName={pengurusName}
                  pengurusNip={pengurusNip}
                  pengurusPangkat={baPengurusPangkat}
                  pengurusJabatan={baPengurusJabatan}
                  kotaTtd={kotaTtd}
                  logoKiri={baLogoKiri}
                  logoKanan={baLogoKanan}
                />
              ) : printMode === 'kartu_all' ? (
                <LembarCetakKartuPersediaan
                  cards={allKartuCards}
                  schoolName={schoolName}
                  kepsekName={kepsekName}
                  kepsekNip={kepsekNip}
                  pengurusName={pengurusName}
                  pengurusNip={pengurusNip}
                  tglDokumen={tglDokumen}
                  kotaTtd={kotaTtd}
                  defaultGudang={defaultGudang}
                  tahun={selectedYear}
                  showSignature={true}
                />
              ) : (
                <>
                  {(printMode === 'penerimaan' || printMode === 'both') && (
                    <LembarCetakPersediaan
                      items={filteredPenerimaan}
                      jenis="penerimaan"
                      tahun={selectedYear}
                      startMonth={normalizedRange.start}
                      endMonth={normalizedRange.end}
                      periodSubtitle={periodSubtitle}
                      schoolName={schoolName}
                      kepsekName={kepsekName}
                      kepsekNip={kepsekNip}
                      pengurusName={pengurusName}
                      pengurusNip={pengurusNip}
                      tglDokumen={tglDokumen}
                      kotaTtd={kotaTtd}
                      pengeluaranItems={filteredPengeluaran}
                      showSisaKeterangan={printMode === 'both'}
                    />
                  )}

                  {printMode === 'both' && (
                    <div className="print-page-break" style={{ borderTop: '2px dashed #cbd5e1', margin: '24px 0' }} />
                  )}

                  {(printMode === 'pengeluaran' || printMode === 'both') && (
                    <LembarCetakPersediaan
                      items={filteredPengeluaran}
                      jenis="pengeluaran"
                      tahun={selectedYear}
                      startMonth={normalizedRange.start}
                      endMonth={normalizedRange.end}
                      periodSubtitle={periodSubtitle}
                      schoolName={schoolName}
                      kepsekName={kepsekName}
                      kepsekNip={kepsekNip}
                      pengurusName={pengurusName}
                      pengurusNip={pengurusNip}
                      tglDokumen={tglDokumen}
                      kotaTtd={kotaTtd}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ============================================================== */}
      {/* MODAL IMPORT PDF REKAPITULASI BELANJA BHP (ARKAS)              */}
      {/* ============================================================== */}
      <ModalImportPdfBHP
        isOpen={isImportPdfModalOpen}
        onClose={() => setIsImportPdfModalOpen(false)}
        satuanOptions={satuanOptions}
        kepsekName={kepsekName}
        kepsekNip={kepsekNip}
        pengurusName={pengurusName}
        pengurusNip={pengurusNip}
        onImportSuccess={async (res, meta) => {
          if (meta?.tahun && meta.tahun !== selectedYear) {
            setSelectedYear(meta.tahun);
          }
          if (meta?.nama_sekolah) {
            setSchoolName(meta.nama_sekolah);
            localStorage.setItem('bosnas_school_name', meta.nama_sekolah);
          }
          if (meta?.npsn) {
            setBaNpsn(meta.npsn);
            localStorage.setItem('persediaan_ba_npsn', meta.npsn);
          }
          await Promise.all([loadAllPersediaan(), loadMasterMeta()]);
          if (onRefreshData) onRefreshData();
          setStatusBanner({
            type: 'success',
            text: res.message || 'Import PDF BHP berhasil disimpan ke Buku Persediaan!'
          });
        }}
      />
    </PersediaanSidebarLayout>
  );
}

const tabBadgeStyle = (active, accent) => ({
  padding: '1px 7px',
  borderRadius: '9999px',
  fontSize: '11px',
  fontWeight: 800,
  background: active ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
  color: active ? accent : 'var(--text-muted)'
});

const filterSelectStyle = {
  padding: '6px 10px',
  borderRadius: '6px',
  background: 'var(--bg-primary)',
  border: '1px solid var(--border-subtle)',
  color: 'var(--text-primary)',
  fontSize: '12px',
  fontWeight: 600,
  outline: 'none',
  cursor: 'pointer'
};

const labelStyle = {
  display: 'block',
  fontSize: '11.5px',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '4px'
};

const miniLabelStyle = {
  fontSize: '10px',
  fontWeight: 700,
  color: '#94a3b8',
  marginBottom: '3px'
};

const modalInputStyle = {
  width: '100%',
  padding: '7px 11px',
  borderRadius: '6px',
  background: 'var(--bg-primary, #0f172a)',
  border: '1px solid var(--border-subtle, #334155)',
  color: 'var(--text-primary, #f8fafc)',
  fontSize: '12.5px',
  outline: 'none'
};

const toolbarInputStyle = {
  width: '100%',
  padding: '5px 8px',
  borderRadius: '5px',
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.18)',
  color: '#f8fafc',
  fontSize: '11.5px',
  outline: 'none',
  boxSizing: 'border-box'
};
