export const SATUAN_KERJA_BBJ_OPTIONS = [
  'Per Bulan',
  'Per Tahun',
  'Per Triwulan',
  'Per Semester',
  'Per Minggu',
  'Per Hari',
  'Per Jam',
  'Per Kegiatan',
  'Per Paket',
  'Per Orang',
  'Per Unit',
  'Per Layanan'
];

export function normalizeSatuanBBJ(satuanKerja = 'Per Bulan') {
  const clean = String(satuanKerja || 'Per Bulan').trim();
  const label = clean.replace(/^Per\s+/i, '').trim() || 'Bulan';
  return {
    label,
    per: label.toLowerCase()
  };
}

/**
 * Helper mengubah angka nominal menjadi terbilang bahasa Indonesia resmi
 */
export function angkaTerbilang(nilai) {
  const bilangan = Math.floor(Math.abs(Number(nilai) || 0));
  const satuan = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
  function proses(n) {
    if (n < 12) return satuan[n];
    if (n < 20) return proses(n - 10) + " Belas";
    if (n < 100) return proses(Math.floor(n / 10)) + " Puluh " + proses(n % 10);
    if (n < 200) return "Seratus " + proses(n - 100);
    if (n < 1000) return proses(Math.floor(n / 100)) + " Ratus " + proses(n % 100);
    if (n < 2000) return "Seribu " + proses(n - 1000);
    if (n < 1000000) return proses(Math.floor(n / 1000)) + " Ribu " + proses(n % 1000);
    if (n < 1000000000) return proses(Math.floor(n / 1000000)) + " Juta " + proses(n % 1000000);
    if (n < 1000000000000) return proses(Math.floor(n / 1000000000)) + " Miliar " + proses(n % 1000000000);
    return proses(Math.floor(n / 1000000000000)) + " Triliun " + proses(n % 1000000000000);
  }
  if (bilangan === 0) return "Nol Rupiah";
  return (proses(bilangan).replace(/\s+/g, ' ').trim()) + " Rupiah";
}

/**
 * Ekstrak hanya angka dari nomor bukti (misal: "BNU26" -> "026", "BNU001" -> "001", "26" -> "026")
 */
export function extractNomorUrut(noBukti) {
  if (!noBukti) return "001";
  const rawDigits = String(noBukti).replace(/\D/g, '');
  if (!rawDigits) return "001";
  return rawDigits.padStart(3, '0');
}

/**
 * Konversi angka bulan atau string tanggal ke angka Romawi
 */
export function getBulanRomawi(dateOrMonth) {
  const romawi = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  if (!dateOrMonth) return "V";
  let monthNum = 5;
  if (typeof dateOrMonth === 'number') {
    monthNum = dateOrMonth;
  } else if (typeof dateOrMonth === 'string') {
    if (dateOrMonth.includes('-')) {
      const parts = dateOrMonth.split('-');
      if (parts.length >= 2) monthNum = parseInt(parts[1], 10);
    } else if (dateOrMonth.includes('/')) {
      const parts = dateOrMonth.split('/');
      if (parts.length >= 2) monthNum = parseInt(parts[1], 10);
    } else {
      monthNum = parseInt(dateOrMonth, 10);
    }
  }
  if (monthNum >= 1 && monthNum <= 12) return romawi[monthNum - 1];
  return "V";
}

/**
 * Format nomor surat resmi otomatis berdasarkan jenis dokumen dan voucher
 */
export function formatNomorSurat(voucher, jenis = 'KAS', customNo = '') {
  if (customNo && customNo.trim()) return customNo.trim();
  const numSeq = extractNomorUrut(voucher?.no_bukti);
  const romanMonth = getBulanRomawi(voucher?.tanggal);
  const year = voucher?.tahun || (voucher?.tanggal ? String(voucher.tanggal).split(/[-/]/)[0] : '2026') || '2026';
  const schoolCode = "SDN007LI";

  switch (jenis) {
    case 'KAS': {
      let prefix = "BM";
      const kode = (voucher?.kode_rekening || '').trim();
      const blok = (voucher?.blok_belanja || '').toLowerCase();
      if (kode.startsWith('5.2') || blok === 'bhm') prefix = "BM";
      else if (kode.startsWith('5.1.02.01') || blok === 'bhp') prefix = "BHP";
      else if (kode.startsWith('5.1.02.02') || blok === 'bbj') prefix = "BBJ";
      else if (kode.startsWith('5.1.02.03') || blok === 'bjj') prefix = "BJJ";
      else if (kode.startsWith('5.1.02.04') || blok === 'transport') prefix = "SPT-PD";
      return `${numSeq}/${prefix}-${schoolCode}/${romanMonth}/${year}`;
    }
    case 'SPK':
      return `${numSeq}/SPK-BBJ/${schoolCode}/${romanMonth}/${year}`;

    case 'BAPP':
      return `${numSeq}/BAPP-BBJ/${schoolCode}/${romanMonth}/${year}`;

    case 'TT_JASA':
      return `${numSeq}/TT-JASA/${schoolCode}/${romanMonth}/${year}`;

    case 'SPT':
      return `${numSeq}/SPT-PD/${schoolCode}/${romanMonth}/${year}`;

    case 'SPD':
      return `${numSeq}/SPD-BOSNAS/${schoolCode}/${romanMonth}/${year}`;

    case 'TELAAHAN':
      return `${numSeq}/TS-PD/${schoolCode}/${romanMonth}/${year}`;

    case 'KIB':
      return `${numSeq}/USUL-KIB/${schoolCode}/${romanMonth}/${year}`;

    default:
      return `${numSeq}/${jenis}-${schoolCode}/${romanMonth}/${year}`;
  }
}

/**
 * Definisi Menu Sidebar Laporan Berdasarkan Blok Belanja
 */
export const SIDEBAR_MENU = [
  {
    id: 'all',
    title: 'Semua Laporan BKU',
    color: '#6366f1',
    badge: 'Semua',
    subs: []
  },
  {
    id: 'bhp',
    title: 'Blok BHP',
    subtitle: 'Barang Habis Pakai',
    color: '#10b981',
    subs: [
      { id: 'all', label: 'Semua BHP' },
      { id: 'atk_cetak', label: 'ATK & Bahan Cetak' },
      { id: 'pakaian_perlengkapan', label: 'Pakaian Dinas & Perlengkapan' },
      { id: 'bahan_operasional', label: 'Bahan Operasional & Lainnya' }
    ]
  },
  {
    id: 'bbj',
    title: 'Blok BBJ',
    subtitle: 'Honorarium & Outsourcing',
    color: '#38bdf8',
    subs: [
      { id: 'all', label: 'Semua BBJ' },
      { id: 'honorarium', label: 'Belanja Honorarium' },
      { id: 'outsourcing', label: 'Tenaga Outsourcing & Staf' },
      { id: 'konsumsi', label: 'Makanan & Minuman Kegiatan' },
      { id: 'operasional', label: 'Tagihan & Operasional Kantor' },
      { id: 'sewa', label: 'Sewa Kendaraan & Perlengkapan' }
    ]
  },
  {
    id: 'bjj',
    title: 'Blok BJJ',
    subtitle: 'Pemasangan & Pemeliharaan',
    color: '#c084fc',
    subs: [
      { id: 'all', label: 'Semua BJJ' },
      { id: 'pemasangan', label: 'Jasa Pemasangan & Reklame' },
      { id: 'pemeliharaan_mesin', label: 'Pemeliharaan Peralatan & Mesin' },
      { id: 'pemeliharaan_gedung', label: 'Pemeliharaan Gedung & Pertukangan' },
      { id: 'jasa_khusus', label: 'Tata Rias & Jasa Khusus' }
    ]
  },
  {
    id: 'bhm',
    title: 'Blok BHM',
    subtitle: 'Belanja Modal & Aset',
    color: '#f59e0b',
    subs: [
      { id: 'all', label: 'Semua BHM' },
      { id: 'peralatan_mesin', label: 'Belanja Modal Peralatan Mesin' },
      { id: 'aset_gedung', label: 'Belanja Modal Aset' },
      { id: 'usul_kib', label: '📋 Usulan KIB (Barang & Aset)' }
    ]
  }
];

export const DEFAULT_EXPANDED_GROUPS = {
  bhp: true,
  bbj: true,
  bjj: true,
  bhm: true
};

export const BLOK_OPTIONS = [
  { value: 'bhp', label: 'BHP - Barang Habis Pakai' },
  { value: 'bbj', label: 'BBJ - Honorarium & Jasa Tenaga Outsourcing' },
  { value: 'bjj', label: 'BJJ - Pemasangan / Pemeliharaan / Pertukangan' },
  { value: 'bhm', label: 'BHM - Belanja Modal (Peralatan Mesin & Aset Gedung)' }
];
