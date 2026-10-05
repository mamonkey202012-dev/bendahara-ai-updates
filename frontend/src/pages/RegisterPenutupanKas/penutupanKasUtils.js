/**
 * Utility & Helper Functions untuk Register Penutupan Kas & Berita Acara Pemeriksaan Kas
 */

export const BULAN_LIST = [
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

export const DENOMINASI_KERTAS = [
  { key: 'k100k', nominal: 100000, label: '100,000' },
  { key: 'k50k', nominal: 50000, label: '50,000' },
  { key: 'k20k', nominal: 20000, label: '20,000' },
  { key: 'k10k', nominal: 10000, label: '10,000' },
  { key: 'k5k', nominal: 5000, label: '5,000' },
  { key: 'k2k', nominal: 2000, label: '2,000' },
  { key: 'k1k', nominal: 1000, label: '1,000' }
];

export const DENOMINASI_LOGAM = [
  { key: 'l1000', nominal: 1000, label: '1000' },
  { key: 'l500', nominal: 500, label: '500' },
  { key: 'l200', nominal: 200, label: '200' },
  { key: 'l100', nominal: 100, label: '100' },
  { key: 'l50', nominal: 50, label: '50' },
  { key: 'l25', nominal: 25, label: '25' }
];

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const ANGKA_TERBILANG = [
  '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan',
  'Sepuluh', 'Sebelas', 'Dua Belas', 'Tiga Belas', 'Empat Belas', 'Lima Belas',
  'Enam Belas', 'Tujuh Belas', 'Delapan Belas', 'Sembilan Belas'
];

/**
 * Konversi angka bulat ke kalimat terbilang bahasa Indonesia (dengan huruf kapital per kata)
 */
export function angkaKeKataCapital(n) {
  n = Math.floor(Math.abs(Number(n))) || 0;
  if (n === 0) return 'Nol';
  if (n < 20) return ANGKA_TERBILANG[n];
  if (n < 100) {
    const sisa = n % 10;
    return `${ANGKA_TERBILANG[Math.floor(n / 10)]} Puluh${sisa > 0 ? ' ' + ANGKA_TERBILANG[sisa] : ''}`;
  }
  if (n < 200) {
    const sisa = n - 100;
    return `Seratus${sisa > 0 ? ' ' + angkaKeKataCapital(sisa) : ''}`;
  }
  if (n < 1000) {
    const sisa = n % 100;
    return `${ANGKA_TERBILANG[Math.floor(n / 100)]} Ratus${sisa > 0 ? ' ' + angkaKeKataCapital(sisa) : ''}`;
  }
  if (n < 2000) {
    const sisa = n - 1000;
    return `Seribu${sisa > 0 ? ' ' + angkaKeKataCapital(sisa) : ''}`;
  }
  if (n < 1000000) {
    const sisa = n % 1000;
    return `${angkaKeKataCapital(Math.floor(n / 1000))} Ribu${sisa > 0 ? ' ' + angkaKeKataCapital(sisa) : ''}`;
  }
  if (n < 1000000000) {
    const sisa = n % 1000000;
    return `${angkaKeKataCapital(Math.floor(n / 1000000))} Juta${sisa > 0 ? ' ' + angkaKeKataCapital(sisa) : ''}`;
  }
  return String(n);
}

/**
 * Menghasilkan kalimat terbilang resmi untuk Berita Acara Pemeriksaan Kas:
 * Contoh: "Sabtu Tanggal Tiga Puluh Bulan Mei Tahun Dua Ribu Dua Puluh Enam"
 */
export function terbilangTanggalBeritaAcara(dateStr) {
  if (!dateStr) return 'Sabtu Tanggal Tiga Puluh Bulan Mei Tahun Dua Ribu Dua Puluh Enam';

  let day = 30;
  let month = 5;
  let year = 2026;
  let dayOfWeek = 6; // Sabtu

  const str = String(dateStr).trim();

  // Parsing jika format YYYY-MM-DD
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (ymdMatch) {
    year = parseInt(ymdMatch[1], 10);
    month = parseInt(ymdMatch[2], 10);
    day = parseInt(ymdMatch[3], 10);
  } else {
    // Format DD-MM-YYYY atau DD/MM/YYYY
    const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dmyMatch) {
      day = parseInt(dmyMatch[1], 10);
      month = parseInt(dmyMatch[2], 10);
      year = parseInt(dmyMatch[3], 10);
    } else {
      // Coba parse nama bulan teks (misal: "30 Mei 2026")
      const lower = str.toLowerCase();
      for (let i = 0; i < BULAN_NAMES.length; i++) {
        if (lower.includes(BULAN_NAMES[i].toLowerCase())) {
          month = i + 1;
          const dayM = str.match(/^(\d{1,2})/);
          if (dayM) day = parseInt(dayM[1], 10);
          const yearM = str.match(/20\d{2}/);
          if (yearM) year = parseInt(yearM[0], 10);
          break;
        }
      }
    }
  }

  try {
    const dateObj = new Date(year, month - 1, day);
    if (!isNaN(dateObj.getTime())) {
      dayOfWeek = dateObj.getDay();
    }
  } catch (e) {}

  const namaHari = HARI_NAMES[dayOfWeek] || 'Sabtu';
  const hariTerbilang = angkaKeKataCapital(day);
  const bulanName = BULAN_NAMES[month - 1] || 'Mei';
  const tahunTerbilang = angkaKeKataCapital(year);

  return `${namaHari} Tanggal ${hariTerbilang} Bulan ${bulanName} Tahun ${tahunTerbilang}`;
}

/**
 * Mendapatkan hari terakhir dalam suatu bulan (contoh: Mei 2026 -> 31, April 2026 -> 30)
 */
export function getLastDayOfMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/**
 * Format string tanggal standar (contoh: "30 Mei 2026")
 */
export function formatDisplayTanggal(day, month, year) {
  const mName = BULAN_NAMES[month - 1] || 'Mei';
  return `${day} ${mName} ${year}`;
}

/**
 * Format angka ribuan rapi untuk laporan cetak (contoh: 34,726,000)
 */
export function formatCetakNumber(val) {
  const n = Number(val) || 0;
  if (n === 0) return '0';
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Mendapatkan ringkasan riil transaksi BKU per bulan dari halaman upload kas:
 * Menghitung pengeluaran bulan ini, pengeluaran kumulatif, tanggal transaksi awal/akhir riil, dan saldo buku riil.
 */
export function getBKUMonthlyDetails(transactions = [], targetTahun = 2026, targetBulan = 9) {
  const yNum = parseInt(targetTahun, 10) || 2026;
  const mNum = parseInt(targetBulan, 10) || 9;

  // Helper parser DD-MM-YYYY atau YYYY-MM-DD
  const parseTxDate = (tx) => {
    if (!tx || !tx.tanggal) return null;
    const str = String(tx.tanggal).trim();
    const dmy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dmy) {
      const d = parseInt(dmy[1], 10);
      const m = parseInt(dmy[2], 10);
      const y = parseInt(dmy[3], 10);
      return {
        day: d,
        month: m,
        year: y,
        rawStr: str,
        dateObj: new Date(y, m - 1, d)
      };
    }
    const ymd = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (ymd) {
      const y = parseInt(ymd[1], 10);
      const m = parseInt(ymd[2], 10);
      const d = parseInt(ymd[3], 10);
      return {
        year: y,
        month: m,
        day: d,
        rawStr: str,
        dateObj: new Date(y, m - 1, d)
      };
    }
    return null;
  };

  const parsedList = (transactions || []).map(tx => {
    const p = parseTxDate(tx);
    const txY = p ? p.year : (parseInt(tx.tahun, 10) || yNum);
    return { ...tx, parsedDate: p, txYear: txY };
  }).filter(t => t.parsedDate !== null && t.txYear === yNum);

  // Transaksi bulan berjalan
  const txBulanIni = parsedList.filter(t => t.parsedDate.month === mNum);
  txBulanIni.sort((a, b) => a.parsedDate.dateObj - b.parsedDate.dateObj || (a.id || 0) - (b.id || 0));

  // Transaksi bulan lalu
  const prevMonth = mNum === 1 ? 12 : mNum - 1;
  const prevYear = mNum === 1 ? yNum - 1 : yNum;
  const txBulanLalu = parsedList.filter(t => t.parsedDate.month === prevMonth && t.txYear === prevYear);
  txBulanLalu.sort((a, b) => a.parsedDate.dateObj - b.parsedDate.dateObj || (a.id || 0) - (b.id || 0));

  // Transaksi kumulatif s/d bulan ini
  const txKumulatif = parsedList.filter(t => t.parsedDate.month <= mNum);

  const pengeluaranBulanIni = txBulanIni.reduce((sum, t) => sum + Number(t.pengeluaran || t.total_pengeluaran || 0), 0);
  const penerimaanBulanIni = txBulanIni.reduce((sum, t) => sum + Number(t.penerimaan || 0), 0);

  const pengeluaranKumulatif = txKumulatif.reduce((sum, t) => sum + Number(t.pengeluaran || t.total_pengeluaran || 0), 0);
  const penerimaanKumulatif = txKumulatif.reduce((sum, t) => sum + Number(t.penerimaan || 0), 0);

  let tanggalTransaksiAwal = null;
  let tanggalTransaksiAkhir = null;
  let saldoAkhirBulanIni = null;

  if (txBulanIni.length > 0) {
    const firstTx = txBulanIni[0];
    const lastTx = txBulanIni[txBulanIni.length - 1];
    tanggalTransaksiAwal = formatDisplayTanggal(String(firstTx.parsedDate.day).padStart(2, '0'), mNum, yNum);
    tanggalTransaksiAkhir = formatDisplayTanggal(String(lastTx.parsedDate.day).padStart(2, '0'), mNum, yNum);
    if (lastTx.saldo !== undefined && lastTx.saldo !== null && Number(lastTx.saldo) > 0) {
      saldoAkhirBulanIni = Number(lastTx.saldo);
    }
  }

  let tanggalTransaksiLalu = null;
  if (txBulanLalu.length > 0) {
    const lastPrevTx = txBulanLalu[txBulanLalu.length - 1];
    tanggalTransaksiLalu = formatDisplayTanggal(String(lastPrevTx.parsedDate.day).padStart(2, '0'), prevMonth, prevYear);
  }

  const lastDayCalendar = getLastDayOfMonth(yNum, mNum);
  const fallbackTanggalAkhir = formatDisplayTanggal(String(lastDayCalendar).padStart(2, '0'), mNum, yNum);
  const fallbackTanggalAwal = formatDisplayTanggal('01', mNum, yNum);
  const lastDayPrevCalendar = getLastDayOfMonth(prevYear, prevMonth);
  const fallbackTanggalLalu = formatDisplayTanggal(String(lastDayPrevCalendar).padStart(2, '0'), prevMonth, prevYear);

  return {
    countBulanIni: txBulanIni.length,
    pengeluaranBulanIni,
    penerimaanBulanIni,
    pengeluaranKumulatif,
    penerimaanKumulatif,
    tanggalTransaksiAwal: tanggalTransaksiAwal || fallbackTanggalAwal,
    tanggalTransaksiAkhir: tanggalTransaksiAkhir || fallbackTanggalAkhir,
    tanggalTransaksiLalu: tanggalTransaksiLalu || fallbackTanggalLalu,
    tanggalKalenderAkhir: fallbackTanggalAkhir,
    saldoAkhirBulanIni: saldoAkhirBulanIni !== null ? saldoAkhirBulanIni : Math.max(0, penerimaanKumulatif - pengeluaranKumulatif)
  };
}

/**
 * Filter data transaksi BKU hingga bulan/tanggal tertentu untuk menghitung total penerimaan, pengeluaran & saldo
 */
export function calculateBKUSaldoSampaiBulan(transactions = [], targetTahun = 2026, targetBulan = 5) {
  const details = getBKUMonthlyDetails(transactions, targetTahun, targetBulan);
  return {
    penerimaanTotal: details.penerimaanKumulatif > 0 ? details.penerimaanKumulatif : (details.saldoAkhirBulanIni + details.pengeluaranKumulatif),
    pengeluaranTotal: details.pengeluaranKumulatif,
    saldoBuku: details.saldoAkhirBulanIni
  };
}

/**
 * Penyimpanan lokal data Register Penutupan Kas
 */
export function getSavedPenutupanKas(year, month) {
  try {
    const raw = localStorage.getItem(`penutupan_kas_${year}_${month}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

export function savePenutupanKas(year, month, data) {
  try {
    localStorage.setItem(`penutupan_kas_${year}_${month}`, JSON.stringify(data));
  } catch (e) {}
}
