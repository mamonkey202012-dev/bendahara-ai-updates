/**
 * Rekap Pajak Utilities & Helper Functions
 * Format tanggal, filter bulan, kalkulasi agregat potongan pajak, dan export Excel/CSV
 */

import { formatRupiah } from '../../services/api';

export const BULAN_OPTIONS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' }
];

export const BULAN_PRESETS = [
  { id: 'all', label: 'Semua Bulan (Jan - Des)', startMonth: 1, endMonth: 12 },
  { id: 'q1', label: 'Triwulan I (Jan - Mar)', startMonth: 1, endMonth: 3 },
  { id: 'q2', label: 'Triwulan II (Apr - Jun)', startMonth: 4, endMonth: 6 },
  { id: 'q3', label: 'Triwulan III (Jul - Sep)', startMonth: 7, endMonth: 9 },
  { id: 'q4', label: 'Triwulan IV (Okt - Des)', startMonth: 10, endMonth: 12 },
  { id: 'sem1', label: 'Semester 1 (Jan - Jun)', startMonth: 1, endMonth: 6 },
  { id: 'sem2', label: 'Semester 2 (Jul - Des)', startMonth: 7, endMonth: 12 }
];

/**
 * Parsing tanggal dari berbagai format (DD-MM-YYYY, YYYY-MM-DD, DD/MM/YYYY, teks bulan)
 */
export function parseDateInfo(dateStr, fallbackYear = null) {
  if (!dateStr) return { day: 1, month: null, year: fallbackYear ? parseInt(fallbackYear, 10) : null, formatted: '-' };
  const str = String(dateStr).trim();

  // Format DD-MM-YYYY atau DD/MM/YYYY
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);
    return {
      day,
      month,
      year,
      formatted: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
      monthName: BULAN_OPTIONS[month - 1]?.label || `Bulan ${month}`
    };
  }

  // Format YYYY-MM-DD
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10);
    const month = parseInt(ymdMatch[2], 10);
    const day = parseInt(ymdMatch[3], 10);
    return {
      day,
      month,
      year,
      formatted: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
      monthName: BULAN_OPTIONS[month - 1]?.label || `Bulan ${month}`
    };
  }

  // Format Nama Bulan Indonesia (misal: "06 Agustus 2026")
  const monthNames = [
    'januari', 'februari', 'maret', 'april', 'mei', 'juni',
    'juli', 'agustus', 'september', 'oktober', 'november', 'desember'
  ];
  const lower = str.toLowerCase();
  for (let i = 0; i < monthNames.length; i++) {
    if (lower.includes(monthNames[i])) {
      const yearMatch = str.match(/20\d{2}/);
      const year = yearMatch ? parseInt(yearMatch[0], 10) : (fallbackYear ? parseInt(fallbackYear, 10) : null);
      const dayMatch = str.match(/^(\d{1,2})/);
      const day = dayMatch ? parseInt(dayMatch[1], 10) : 1;
      return {
        day,
        month: i + 1,
        year,
        formatted: `${String(day).padStart(2, '0')}/${String(i + 1).padStart(2, '0')}/${year || ''}`,
        monthName: BULAN_OPTIONS[i]?.label || monthNames[i]
      };
    }
  }

  return {
    day: 1,
    month: null,
    year: fallbackYear ? parseInt(fallbackYear, 10) : null,
    formatted: str,
    monthName: '-'
  };
}

/**
 * Ekstraksi rincian pajak terpadu dari item voucher BKU
 */
export function extractTaxBreakdown(item) {
  const bruto = Number(item.total_pengeluaran || item.pengeluaran || 0);
  const spj = item.spj_kontrol || {};

  let detailObj = {};
  if (spj.pajak_rincian_json) {
    try {
      detailObj = JSON.parse(spj.pajak_rincian_json) || {};
    } catch (e) {
      detailObj = {};
    }
  }

  const isDipungut = spj.pajak_status === 'dipungut';
  const rawNominal = parseFloat(spj.pajak_nominal) || 0;

  // Breakdown per jenis pajak
  let ppn = 0;
  let pph21 = 0;
  let pph22 = 0;
  let pph23 = 0;
  let pph4 = 0;
  let pb1 = 0;

  if (isDipungut) {
    if (detailObj.ppn_aktif) ppn = parseFloat(detailObj.ppn_nominal) || 0;
    if (detailObj.pph21_aktif) pph21 = parseFloat(detailObj.pph21_nominal) || 0;
    if (detailObj.pph22_aktif) pph22 = parseFloat(detailObj.pph22_nominal) || 0;
    if (detailObj.pph23_aktif) pph23 = parseFloat(detailObj.pph23_nominal) || 0;
    if (detailObj.pph4_aktif) pph4 = parseFloat(detailObj.pph4_nominal) || 0;
    if (detailObj.pb1_aktif) pb1 = parseFloat(detailObj.pb1_nominal) || 0;

    // Fallback jika detailObj belum terisi tapi spj_kontrol memiliki tipe dan nominal
    const totalDetail = ppn + pph21 + pph22 + pph23 + pph4 + pb1;
    if (totalDetail === 0 && rawNominal > 0) {
      const tipe = (spj.pajak_tipe || '').toLowerCase();
      if (tipe.includes('ppn')) ppn = rawNominal;
      else if (tipe.includes('pph21')) pph21 = rawNominal;
      else if (tipe.includes('pph22')) pph22 = rawNominal;
      else if (tipe.includes('pph23')) pph23 = rawNominal;
      else if (tipe.includes('pph4')) pph4 = rawNominal;
      else if (tipe.includes('pb1')) pb1 = rawNominal;
      else ppn = rawNominal;
    }
  }

  const totalPotongan = isDipungut ? Math.max(rawNominal, ppn + pph21 + pph22 + pph23 + pph4 + pb1) : 0;
  const netto = isDipungut
    ? (spj.pajak_netto !== undefined && spj.pajak_netto !== '' && !isNaN(parseFloat(spj.pajak_netto))
        ? parseFloat(spj.pajak_netto)
        : Math.max(0, bruto - totalPotongan))
    : bruto;

  const dpp = isDipungut
    ? (parseFloat(spj.pajak_dpp) || (ppn > 0 ? Math.round(bruto / 1.11) : bruto))
    : bruto;

  const ntp = (spj.pajak_ntp || detailObj.ntp || '').trim();
  const ntpn = (spj.pajak_ntpn || detailObj.ntpn || '').trim();
  const tglSetor = spj.pajak_tgl_setor || '';
  const vendor = spj.nama_vendor || spj.nama_pelaku || '-';
  const npwp = spj.npwp_vendor || '-';

  return {
    bruto,
    dpp,
    ppn,
    pph21,
    pph22,
    pph23,
    pph4,
    pb1,
    totalPotongan,
    netto,
    isDipungut,
    hasNtpn: Boolean(ntpn),
    ntp,
    ntpn,
    tglSetor,
    vendor,
    npwp,
    keterangan: spj.pajak_ket || spj.catatan || '',
    detailObj
  };
}

/**
 * Format tanggal dalam format resmi Indonesia: "DD MMMM YYYY" (misal: "11 Juli 2026")
 */
export function formatTanggalBulanIndo(dateStr, fallbackYear = 2026) {
  if (!dateStr) return '-';
  const info = parseDateInfo(dateStr, fallbackYear);
  if (!info.month) return dateStr;
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const mName = monthNames[info.month - 1] || '';
  return `${info.day} ${mName} ${info.year || fallbackYear}`;
}

/**
 * Mengambil daftar baris potongan pajak untuk satu transaksi
 * Menghasilkan array: [{ nominal: number, label: string }]
 * Sesuai referensi format cetak rekapitulasi pajak:
 * - Transaksi SIPLAH (PPN) / (PPN)
 * - Pph 23
 * - Pajak Daerah (PB1)
 * - PPh 21
 * - PPh 22
 * - PPh 4(2)
 */
export function getTaxRowList(item) {
  const tax = extractTaxBreakdown(item);
  const detail = tax.detailObj || {};
  const list = [];

  const isSiplah = (item.uraian || '').toUpperCase().includes('SIPLAH') || 
                   (tax.vendor || '').toUpperCase().includes('SIPLAH') ||
                   (tax.keterangan || '').toUpperCase().includes('SIPLAH');

  if (tax.isDipungut && tax.totalPotongan > 0) {
    if (tax.ppn > 0) {
      const label = isSiplah ? 'Transaksi SIPLAH (PPN)' : (tax.keterangan && tax.keterangan.toLowerCase().includes('ppn') ? tax.keterangan : '(PPN)');
      list.push({ nominal: tax.ppn, label });
    }
    if (tax.pph21 > 0) {
      list.push({ nominal: tax.pph21, label: 'PPh 21' });
    }
    if (tax.pph22 > 0) {
      const label = isSiplah ? 'Transaksi SIPLAH (PPh 22)' : 'PPh 22';
      list.push({ nominal: tax.pph22, label });
    }
    if (tax.pph23 > 0) {
      list.push({ nominal: tax.pph23, label: 'Pph 23' });
    }
    if (tax.pph4 > 0) {
      list.push({ nominal: tax.pph4, label: 'PPh 4(2)' });
    }
    if (tax.pb1 > 0) {
      list.push({ nominal: tax.pb1, label: 'Pajak Daerah' });
    }

    // Jika belum ada di list per-pajak tapi totalPotongan > 0
    if (list.length === 0) {
      const label = tax.keterangan || (isSiplah ? 'Transaksi SIPLAH (PPN)' : '(PPN)');
      list.push({ nominal: tax.totalPotongan, label });
    }
  }

  return list;
}

/**
 * Filter items berdasarkan Tahun, Rentang Bulan (Start s/d End), Jenis Pajak, NTPN, dan Pencarian
 */
export function filterRekapPajakItems(items = [], {
  selectedTahun = 'all',
  startMonth = 1,
  endMonth = 12,
  pajakType = 'all',
  ntpnStatus = 'all',
  searchQuery = ''
}) {
  const q = (searchQuery || '').toLowerCase().trim();

  return items.filter(item => {
    // 1. Filter Tahun
    if (selectedTahun !== 'all') {
      const itemTahun = String(item.tahun || '').trim();
      if (itemTahun && itemTahun !== String(selectedTahun)) {
        return false;
      }
    }

    // 2. Filter Rentang Bulan (Dari Bulan X s/d Bulan Y)
    const dateInfo = parseDateInfo(item.tanggal, item.tahun);
    if (dateInfo.month !== null) {
      if (dateInfo.month < startMonth || dateInfo.month > endMonth) {
        return false;
      }
    }

    const tax = extractTaxBreakdown(item);

    // 3. Filter Jenis Pajak
    if (pajakType === 'dipungut' && (!tax.isDipungut || tax.totalPotongan <= 0)) return false;
    if (pajakType === 'bebas' && tax.isDipungut && tax.totalPotongan > 0) return false;
    if (pajakType === 'ppn' && tax.ppn <= 0) return false;
    if (pajakType === 'pph21' && tax.pph21 <= 0) return false;
    if (pajakType === 'pph22' && tax.pph22 <= 0) return false;
    if (pajakType === 'pph23' && tax.pph23 <= 0) return false;
    if (pajakType === 'pph4' && tax.pph4 <= 0) return false;
    if (pajakType === 'pb1' && tax.pb1 <= 0) return false;

    // 4. Filter Status Setor / NTPN
    if (ntpnStatus === 'setor' && !tax.hasNtpn) return false;
    if (ntpnStatus === 'belum_setor') {
      if (tax.hasNtpn || !tax.isDipungut || tax.totalPotongan <= 0) return false;
    }

    // 5. Pencarian Cepat
    if (q) {
      const haystack = [
        item.no_bukti || '',
        item.uraian || '',
        item.kode_rekening || '',
        item.referensi_objek || '',
        tax.vendor,
        tax.ntpn,
        tax.npwp,
        item.tanggal || ''
      ].join(' ').toLowerCase();

      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

/**
 * Hitung Ringkasan Total Finansial Pajak untuk Items yang Terfilter
 */
export function calculateRekapPajakSummary(filteredItems = []) {
  let totalBruto = 0;
  let totalDPP = 0;
  let totalPPN = 0;
  let totalPPh21 = 0;
  let totalPPh22 = 0;
  let totalPPh23 = 0;
  let totalPPh4 = 0;
  let totalPB1 = 0;
  let totalPotongan = 0;
  let totalNetto = 0;

  let countDipungut = 0;
  let countBebas = 0;
  let countSetorNTPN = 0;
  let countBelumSetor = 0;

  let nominalSetorNTPN = 0;
  let nominalBelumSetor = 0;

  filteredItems.forEach(item => {
    const tax = extractTaxBreakdown(item);
    totalBruto += tax.bruto;
    totalDPP += tax.dpp;
    totalPPN += tax.ppn;
    totalPPh21 += tax.pph21;
    totalPPh22 += tax.pph22;
    totalPPh23 += tax.pph23;
    totalPPh4 += tax.pph4;
    totalPB1 += tax.pb1;
    totalPotongan += tax.totalPotongan;
    totalNetto += tax.netto;

    if (tax.isDipungut && tax.totalPotongan > 0) {
      countDipungut += 1;
      if (tax.hasNtpn) {
        countSetorNTPN += 1;
        nominalSetorNTPN += tax.totalPotongan;
      } else {
        countBelumSetor += 1;
        nominalBelumSetor += tax.totalPotongan;
      }
    } else {
      countBebas += 1;
    }
  });

  return {
    totalTransactions: filteredItems.length,
    totalBruto,
    totalDPP,
    totalPPN,
    totalPPh21,
    totalPPh22,
    totalPPh23,
    totalPPh4,
    totalPB1,
    totalPotongan,
    totalNetto,
    countDipungut,
    countBebas,
    countSetorNTPN,
    countBelumSetor,
    nominalSetorNTPN,
    nominalBelumSetor
  };
}

/**
 * Ekspor Data Rekapitulasi Pajak ke Format CSV (Excel Compatible)
 */
export function exportRekapPajakCSV(filteredItems = [], meta = {}) {
  const { tahun = '2026', startMonth = 1, endMonth = 12, schoolName = 'SMP NEGERI 2 LONG IKIS' } = meta;
  const startMonthName = BULAN_OPTIONS[startMonth - 1]?.label || `Bulan ${startMonth}`;
  const endMonthName = BULAN_OPTIONS[endMonth - 1]?.label || `Bulan ${endMonth}`;
  const periodLabel = startMonth === endMonth ? startMonthName : `${startMonthName} s.d. ${endMonthName}`;

  const headers = [
    'No',
    'Tanggal',
    'Bulan',
    'Tahun',
    'No. Bukti',
    'Kode Rekening',
    'Uraian Belanja',
    'Nama Rekanan / Vendor',
    'NPWP',
    'Belanja Bruto (Rp)',
    'DPP (Rp)',
    'PPN 11% (Rp)',
    'PPh 21 (Rp)',
    'PPh 22 (Rp)',
    'PPh 23 (Rp)',
    'PPh 4(2) (Rp)',
    'PB1 Restoran (Rp)',
    'Total Potongan Pajak (Rp)',
    'Kas Bersih / Netto (Rp)',
    'Status Pajak',
    'Kode NTPN / ID Billing',
    'Tanggal Setor',
    'Keterangan'
  ];

  const rows = filteredItems.map((item, idx) => {
    const dateInfo = parseDateInfo(item.tanggal, item.tahun);
    const tax = extractTaxBreakdown(item);

    return [
      idx + 1,
      `"${dateInfo.formatted}"`,
      `"${dateInfo.monthName}"`,
      `"${item.tahun || tahun}"`,
      `"${item.no_bukti || ''}"`,
      `"${item.kode_rekening || ''}"`,
      `"${(item.uraian || '').replace(/"/g, '""')}"`,
      `"${(tax.vendor || '').replace(/"/g, '""')}"`,
      `"${tax.npwp || ''}"`,
      tax.bruto,
      tax.dpp,
      tax.ppn,
      tax.pph21,
      tax.pph22,
      tax.pph23,
      tax.pph4,
      tax.pb1,
      tax.totalPotongan,
      tax.netto,
      tax.isDipungut && tax.totalPotongan > 0 ? '"Dipungut Pajak"' : '"Bebas Pajak"',
      `"${tax.ntpn || ''}"`,
      `"${tax.tglSetor || ''}"`,
      `"${(tax.keterangan || '').replace(/"/g, '""')}"`
    ];
  });

  // Gabungkan dengan BOM UTF-8 (\uFEFF) agar Microsoft Excel langsung membaca karakter dan format dengan benar
  const csvContent = '\uFEFF' + [
    `"REKAPITULASI PEMOTONGAN DAN PENYETORAN PAJAK BELANJA BKU"`,
    `"INSTANSI / SEKOLAH: ${schoolName}"`,
    `"PERIODE: ${periodLabel} ${tahun !== 'all' ? tahun : ''}"`,
    `"TANGGAL EKSPOR: ${new Date().toLocaleDateString('id-ID')}"`,
    '',
    headers.join(';'),
    ...rows.map(r => r.join(';'))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Rekap_Pajak_${periodLabel.replace(/\s+/g, '_')}_${tahun}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
