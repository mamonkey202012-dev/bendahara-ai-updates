/**
 * Engine Kalkulasi Terpusat:
 *   REKAPITULASI SISA STOK PERSEDIAAN BARANG HABIS PAKAI
 *   (Format 14 Kolom Bernomor 1–14, 12 Kategori BHP, Subtotal & Grand Total)
 *
 * Terpisah total dari komponen UI sehingga dapat dipakai bersama oleh:
 *   - Tabel / Pratinjau Cetak A4 Landscape (LembarCetakRekapitulasiPersediaan.jsx)
 *   - Export XLSX native 1 sheet (rekapitulasiExport.js -> backend openpyxl)
 *   - Sinkronisasi nilai ke Berita Acara Stock Opname
 */

const NAMA_BULAN_UPPER = [
  'JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI',
  'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'
];

const LAST_DAY_OF_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const DEFAULT_12_BHP_CATEGORIES = [
  { kode_rekening: '5.1.02.01.01.0024', nama_barang: 'Alat Tulis Kantor' },
  { kode_rekening: '5.1.02.01.01.0025', nama_barang: 'Kertas dan Cover' },
  { kode_rekening: '5.1.02.01.01.0026', nama_barang: 'Bahan Cetak' },
  { kode_rekening: '5.1.02.01.01.0027', nama_barang: 'Benda Pos' },
  { kode_rekening: '5.1.02.01.01.0029', nama_barang: 'Bahan Komputer' },
  { kode_rekening: '5.1.02.01.01.0031', nama_barang: 'Alat Listrik' },
  { kode_rekening: '5.1.02.01.01.0034', nama_barang: 'Pendukung Olah Raga' },
  { kode_rekening: '5.1.02.01.01.0037', nama_barang: 'Obat-Obatan Lainnya (UKS)' },
  { kode_rekening: '5.1.02.01.01.0030', nama_barang: 'Perabot Kantor' },
  { kode_rekening: '5.1.02.01.01.0001', nama_barang: 'Bahan Bangunan dan Kontruksi' },
  { kode_rekening: '5.1.02.01.01.0004', nama_barang: 'Bahan Bakar dan Pelumas' },
  { kode_rekening: '5.1.02.01.01.0038', nama_barang: 'Obat-Obatan Lainnya' }
];

export function cleanNum(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || Math.abs(num) < 1e-9) return 0;
  return num;
}

export function roundMoney(value) {
  const num = Math.round(cleanNum(value));
  return Object.is(num, -0) || num === 0 ? 0 : num;
}

export function roundQty(value) {
  const num = Math.round(cleanNum(value) * 100) / 100;
  return Object.is(num, -0) || num === 0 ? 0 : num;
}

export function formatQtyDisplay(value) {
  const num = roundQty(value);
  if (num === 0) return '-';
  if (Number.isInteger(num)) return num.toLocaleString('id-ID');
  return num.toLocaleString('id-ID', { maximumFractionDigits: 2 });
}

export function formatRpDisplay(value) {
  const num = roundMoney(value);
  if (num === 0) return '-';
  return num.toLocaleString('id-ID');
}

export function normalizeKodeRek(val) {
  return String(val || '').replace(/\s+/g, '').trim();
}

export function normalizeText(val) {
  return String(val || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function getLastDayOfMonth(year, month1To12) {
  const y = parseInt(year, 10) || 2026;
  const m = Math.max(1, Math.min(12, parseInt(month1To12, 10) || 1));
  if (m === 2 && (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))) return 29;
  return LAST_DAY_OF_MONTH[m - 1];
}

function extractMonthInt(item) {
  if (item?.bulan) {
    const m = parseInt(item.bulan, 10);
    if (m >= 1 && m <= 12) return m;
  }
  const t = String(item?.tanggal || '').trim();
  const iso = t.match(/^(20\d{2}|19\d{2})[-/](\d{1,2})[-/](\d{1,2})/);
  if (iso) return parseInt(iso[2], 10);
  const dmy = t.match(/^(\d{1,2})[-/](\d{1,2})[-/](20\d{2}|19\d{2})/);
  if (dmy) return parseInt(dmy[2], 10);
  return 0;
}

function extractYearInt(item) {
  if (item?.tahun) {
    const y = parseInt(item.tahun, 10);
    if (y >= 1900 && y <= 2100) return y;
  }
  const m = String(item?.tanggal || '').match(/\b(20\d{2}|19\d{2})\b/);
  return m ? parseInt(m[1], 10) : 0;
}

function resolveCategoryCode(item, categories) {
  const rawCode = normalizeKodeRek(item?.kode_rekening);
  const validCodes = new Set(categories.map((c) => normalizeKodeRek(c.kode_rekening)));
  if (rawCode && validCodes.has(rawCode)) return rawCode;

  const kat = normalizeText(item?.kategori_barang);
  const nama = normalizeText(item?.nama_barang);

  if (kat) {
    const exact = categories.find((c) => normalizeText(c.nama_barang) === kat);
    if (exact) return normalizeKodeRek(exact.kode_rekening);

    const partial = categories.find((c) => {
      const cn = normalizeText(c.nama_barang);
      return cn.includes(kat) || kat.includes(cn) ||
        (kat.includes('kertas') && cn.includes('kertas')) ||
        (kat.includes('atk') && cn.includes('alat tulis')) ||
        (kat.includes('komputer') && cn.includes('komputer')) ||
        (kat.includes('tinta') && cn.includes('komputer')) ||
        (kat.includes('listrik') && cn.includes('listrik')) ||
        (kat.includes('cetak') && cn.includes('cetak')) ||
        (kat.includes('pos') && cn.includes('pos')) ||
        ((kat.includes('olahraga') || kat.includes('olah raga')) && cn.includes('olah raga')) ||
        (kat.includes('perabot') && cn.includes('perabot')) ||
        (kat.includes('bangunan') && cn.includes('bangunan')) ||
        (kat.includes('bakar') && cn.includes('bakar')) ||
        (kat.includes('uks') && cn.includes('uks')) ||
        (kat.includes('rumput') && cn.includes('rumput'));
    });
    if (partial) return normalizeKodeRek(partial.kode_rekening);
  }

  if (!rawCode && nama) {
    if (nama.includes('kertas') || nama.includes('hvs') || nama.includes('cover') || nama.includes('bufalo')) {
      return '5.1.02.01.01.0025';
    }
    if (nama.includes('tinta') || nama.includes('toner') || nama.includes('hdmi')) {
      return '5.1.02.01.01.0029';
    }
    if (nama.includes('spidol') || nama.includes('pulpen') || nama.includes('map ') || nama.includes('stiky')) {
      return '5.1.02.01.01.0024';
    }
  }

  return rawCode;
}

/**
 * Menghasilkan label periode dinamis untuk header kop & kolom 5–14
 * (contoh: Triwulan III ( 1 JULI - 30 SEPTEMBER 2026 ), Saldo TW 2 Thn 2026, TW 3 Thn 2026).
 */
export function getRekapPeriodLabels({ tahun = '2026', startMonth = '01', endMonth = '12' } = {}) {
  const isAllYears = !tahun || tahun === 'all';
  const yr = isAllYears ? 2026 : (parseInt(tahun, 10) || 2026);
  const sRaw = Math.max(1, Math.min(12, parseInt(startMonth, 10) || 1));
  const eRaw = Math.max(1, Math.min(12, parseInt(endMonth, 10) || 12));
  const m1 = Math.min(sRaw, eRaw);
  const m2 = Math.max(sRaw, eRaw);
  const lastDay = getLastDayOfMonth(yr, m2);
  const rangeUpper = `1 ${NAMA_BULAN_UPPER[m1 - 1]} - ${lastDay} ${NAMA_BULAN_UPPER[m2 - 1]} ${yr}`;

  if (m1 === 1 && m2 === 3) {
    return {
      periodTitle: `Triwulan I ( ${rangeUpper} )`,
      saldoLabel: `Saldo TW 4 Thn ${yr - 1}`,
      activeLabel: `TW 1 Thn ${yr}`,
      fileSlug: `TW1_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === 4 && m2 === 6) {
    return {
      periodTitle: `Triwulan II ( ${rangeUpper} )`,
      saldoLabel: `Saldo TW 1 Thn ${yr}`,
      activeLabel: `TW 2 Thn ${yr}`,
      fileSlug: `TW2_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === 7 && m2 === 9) {
    return {
      periodTitle: `Triwulan III ( ${rangeUpper} )`,
      saldoLabel: `Saldo TW 2 Thn ${yr}`,
      activeLabel: `TW 3 Thn ${yr}`,
      fileSlug: `TW3_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === 10 && m2 === 12) {
    return {
      periodTitle: `Triwulan IV ( ${rangeUpper} )`,
      saldoLabel: `Saldo TW 3 Thn ${yr}`,
      activeLabel: `TW 4 Thn ${yr}`,
      fileSlug: `TW4_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === 1 && m2 === 6) {
    return {
      periodTitle: `Semester I ( ${rangeUpper} )`,
      saldoLabel: `Saldo Thn ${yr - 1}`,
      activeLabel: `Sem I Thn ${yr}`,
      fileSlug: `SEM1_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === 7 && m2 === 12) {
    return {
      periodTitle: `Semester II ( ${rangeUpper} )`,
      saldoLabel: `Saldo Sem I Thn ${yr}`,
      activeLabel: `Sem II Thn ${yr}`,
      fileSlug: `SEM2_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === 1 && m2 === 12) {
    return {
      periodTitle: isAllYears ? 'SEMUA TAHUN ANGGARAN' : `Tahun Anggaran ${yr} ( ${rangeUpper} )`,
      saldoLabel: isAllYears ? 'Saldo Awal' : `Saldo Thn ${yr - 1}`,
      activeLabel: isAllYears ? 'Semua Tahun' : `Thn ${yr}`,
      fileSlug: isAllYears ? 'SemuaTahun' : `TA_${yr}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  if (m1 === m2) {
    const prevM = m1 === 1 ? 12 : m1 - 1;
    const prevY = m1 === 1 ? yr - 1 : yr;
    return {
      periodTitle: `Bulan ${NAMA_BULAN_UPPER[m1 - 1]} ( ${rangeUpper} )`,
      saldoLabel: `Saldo ${NAMA_BULAN_UPPER[prevM - 1].slice(0, 3)} ${prevY}`,
      activeLabel: `${NAMA_BULAN_UPPER[m1 - 1].slice(0, 3)} ${yr}`,
      fileSlug: `${yr}_${String(m1).padStart(2, '0')}`,
      mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
    };
  }
  return {
    periodTitle: `Periode ${NAMA_BULAN_UPPER[m1 - 1]} - ${NAMA_BULAN_UPPER[m2 - 1]} ( ${rangeUpper} )`,
    saldoLabel: `Saldo Sebelum ${NAMA_BULAN_UPPER[m1 - 1].slice(0, 3)} ${yr}`,
    activeLabel: `Bln ${m1}–${m2} Thn ${yr}`,
    fileSlug: `${yr}_B${String(m1).padStart(2, '0')}-B${String(m2).padStart(2, '0')}`,
    mStart: m1, mEnd: m2, yearNum: isAllYears ? 0 : yr
  };
}

function classifyPeriod(item, yearNum, mStart, mEnd) {
  const iy = extractYearInt(item);
  const im = extractMonthInt(item);
  if (yearNum > 0 && iy > 0) {
    if (iy < yearNum) return 'prior';
    if (iy > yearNum) return 'future';
  }
  if (im > 0) {
    if (im < mStart) return 'prior';
    if (im > mEnd) return 'future';
  }
  return 'active';
}

function makeEmptyTotals() {
  return {
    saldoQty: 0,
    saldoHarga: 0,
    beliQty: 0,
    beliHarga: 0,
    jumlahQty: 0,
    jumlahHarga: 0,
    pakaiQty: 0,
    pakaiHarga: 0,
    sisaQty: 0,
    sisaHarga: 0
  };
}

function addIntoTotals(target, row) {
  target.saldoQty = roundQty(target.saldoQty + cleanNum(row.saldoQty));
  target.saldoHarga = roundMoney(target.saldoHarga + cleanNum(row.saldoHarga));
  target.beliQty = roundQty(target.beliQty + cleanNum(row.beliQty));
  target.beliHarga = roundMoney(target.beliHarga + cleanNum(row.beliHarga));
  target.jumlahQty = roundQty(target.jumlahQty + cleanNum(row.jumlahQty));
  target.jumlahHarga = roundMoney(target.jumlahHarga + cleanNum(row.jumlahHarga));
  target.pakaiQty = roundQty(target.pakaiQty + cleanNum(row.pakaiQty));
  target.pakaiHarga = roundMoney(target.pakaiHarga + cleanNum(row.pakaiHarga));
  target.sisaQty = roundQty(target.sisaQty + cleanNum(row.sisaQty));
  target.sisaHarga = roundMoney(target.sisaHarga + cleanNum(row.sisaHarga));
}

/**
 * Fungsi kalkulasi utama Rekapitulasi Sisa Stok Persediaan (14 kolom).
 */
export function buildRekapitulasiPersediaan({
  allPenerimaan = [],
  allPengeluaran = [],
  kodeRekeningList = [],
  tahun = '2026',
  startMonth = '01',
  endMonth = '12'
} = {}) {
  const periodMeta = getRekapPeriodLabels({ tahun, startMonth, endMonth });
  const { mStart, mEnd, yearNum } = periodMeta;

  // Normalisasi daftar 12 kategori resmi (selalu tepat 12 urutan standar)
  const categories = DEFAULT_12_BHP_CATEGORIES.map((def) => {
    const matched = (kodeRekeningList || []).find(
      (r) => normalizeKodeRek(r.kode_rekening) === def.kode_rekening
    );
    return {
      kode_rekening: def.kode_rekening,
      nama_kategori: def.nama_barang,
      master_label: matched?.nama_barang || def.nama_barang
    };
  });

  // Kelompokkan batch barang berdasarkan (kode_rekening, nama_barang, satuan, harga_satuan)
  const batchMap = new Map();
  const penerimaanById = new Map();

  const ensureBatch = (item, fallbackKode, fallbackHarga) => {
    const resolvedKode = fallbackKode || resolveCategoryCode(item, categories) || 'LAINNYA';
    const nama = String(item?.nama_barang || '-').replace(/\s+/g, ' ').trim();
    const satuan = String(item?.satuan_barang || 'Pcs').trim() || 'Pcs';
    const harga = roundMoney(
      cleanNum(item?.harga_satuan) ||
      (cleanNum(item?.jumlah) > 0 ? cleanNum(item?.nilai_total) / cleanNum(item?.jumlah) : 0) ||
      fallbackHarga ||
      0
    );
    const key = `${resolvedKode}||${normalizeText(nama)}||${normalizeText(satuan)}||${harga}`;
    if (!batchMap.has(key)) {
      batchMap.set(key, {
        key,
        kode_rekening: resolvedKode,
        nama_barang: nama,
        satuan,
        harga_satuan: harga,
        saldoAwalFieldQty: 0,
        priorMasukQty: 0,
        priorMasukHarga: 0,
        priorKeluarQty: 0,
        priorKeluarHarga: 0,
        beliQty: 0,
        beliHarga: 0,
        pakaiQty: 0,
        pakaiHarga: 0
      });
    }
    return batchMap.get(key);
  };

  // Proses seluruh baris PENERIMAAN
  (allPenerimaan || []).forEach((p) => {
    const bucket = classifyPeriod(p, yearNum, mStart, mEnd);
    const resolvedKode = resolveCategoryCode(p, categories) || 'LAINNYA';
    const qty = roundQty(cleanNum(p.jumlah));
    const harga = roundMoney(
      cleanNum(p.harga_satuan) || (qty > 0 ? cleanNum(p.nilai_total) / qty : 0)
    );
    const nilai = roundMoney(cleanNum(p.nilai_total) || qty * harga);
    if (p.id !== undefined && p.id !== null) {
      penerimaanById.set(String(p.id), { resolvedKode, harga, item: p });
    }
    if (bucket === 'future') return;

    const batch = ensureBatch(p, resolvedKode, harga);
    const explicitSaldoAwal = roundQty(cleanNum(p.saldo_awal));
    if (explicitSaldoAwal > 0) {
      batch.saldoAwalFieldQty = roundQty(batch.saldoAwalFieldQty + explicitSaldoAwal);
    }

    if (bucket === 'prior') {
      batch.priorMasukQty = roundQty(batch.priorMasukQty + qty);
      batch.priorMasukHarga = roundMoney(batch.priorMasukHarga + nilai);
    } else {
      batch.beliQty = roundQty(batch.beliQty + qty);
      batch.beliHarga = roundMoney(batch.beliHarga + nilai);
    }
  });

  // Proses seluruh baris PENGELUARAN
  (allPengeluaran || []).forEach((k) => {
    const bucket = classifyPeriod(k, yearNum, mStart, mEnd);
    if (bucket === 'future') return;

    const linked = k.sumber_penerimaan_id != null ? penerimaanById.get(String(k.sumber_penerimaan_id)) : null;
    const resolvedKode = linked?.resolvedKode || resolveCategoryCode(k, categories) || 'LAINNYA';
    const qty = roundQty(cleanNum(k.jumlah));
    const harga = roundMoney(
      cleanNum(k.harga_satuan) ||
      (qty > 0 ? cleanNum(k.nilai_total) / qty : 0) ||
      linked?.harga ||
      0
    );
    const nilai = roundMoney(cleanNum(k.nilai_total) || qty * harga);

    const batch = ensureBatch(linked ? { ...k, nama_barang: linked.item.nama_barang, satuan_barang: k.satuan_barang || linked.item.satuan_barang } : k, resolvedKode, harga);

    if (bucket === 'prior') {
      batch.priorKeluarQty = roundQty(batch.priorKeluarQty + qty);
      batch.priorKeluarHarga = roundMoney(batch.priorKeluarHarga + nilai);
    } else {
      batch.pakaiQty = roundQty(batch.pakaiQty + qty);
      batch.pakaiHarga = roundMoney(batch.pakaiHarga + nilai);
    }
  });

  // Hitung kolom wajib 5..14 untuk setiap batch yang aktif / masih bersaldo
  const finalizedBatches = [];
  batchMap.forEach((b) => {
    const saldoQty = roundQty(b.saldoAwalFieldQty + b.priorMasukQty - b.priorKeluarQty);
    const saldoHarga = roundMoney(b.saldoAwalFieldQty * b.harga_satuan + b.priorMasukHarga - b.priorKeluarHarga);
    const beliQty = roundQty(b.beliQty);
    const beliHarga = roundMoney(b.beliHarga);

    // Rumus wajib: Jumlah (9) = Saldo Awal (5) + Pembelian (7)
    const jumlahQty = roundQty(saldoQty + beliQty);
    const jumlahHarga = roundMoney(saldoHarga + beliHarga);

    const pakaiQty = roundQty(b.pakaiQty);
    const pakaiHarga = roundMoney(b.pakaiHarga);

    // Rumus wajib: Sisa (13) = Jumlah (9) - Pemakaian (11)
    const sisaQty = roundQty(jumlahQty - pakaiQty);
    const sisaHarga = roundMoney(jumlahHarga - pakaiHarga);

    // Lewati batch yang tidak memiliki saldo maupun mutasi sama sekali pada periode terpilih
    if (saldoQty === 0 && beliQty === 0 && pakaiQty === 0 && sisaQty === 0 &&
        saldoHarga === 0 && beliHarga === 0 && pakaiHarga === 0 && sisaHarga === 0) {
      return;
    }

    finalizedBatches.push({
      key: b.key,
      kode_rekening: b.kode_rekening,
      nama_barang: b.nama_barang,
      satuan: b.satuan,
      harga_satuan: b.harga_satuan,
      saldoQty,
      saldoHarga,
      beliQty,
      beliHarga,
      jumlahQty,
      jumlahHarga,
      pakaiQty,
      pakaiHarga,
      sisaQty,
      sisaHarga
    });
  });

  // Kelompokkan ke 12 kategori resmi + opsional LAINNYA
  const grandTotal = makeEmptyTotals();
  const knownCodes = new Set(categories.map((c) => c.kode_rekening));

  const groups = categories.map((cat) => {
    const rows = finalizedBatches
      .filter((b) => b.kode_rekening === cat.kode_rekening)
      .sort((a, b) => a.nama_barang.localeCompare(b.nama_barang, 'id'))
      .map((r, i) => ({ ...r, no: i + 1 }));

    const subtotal = makeEmptyTotals();
    rows.forEach((r) => addIntoTotals(subtotal, r));
    addIntoTotals(grandTotal, subtotal);

    return {
      kode_rekening: cat.kode_rekening,
      nama_kategori: cat.nama_kategori,
      isNihil: rows.length === 0,
      rows,
      subtotal
    };
  });

  const otherRows = finalizedBatches
    .filter((b) => !knownCodes.has(b.kode_rekening))
    .sort((a, b) => a.nama_barang.localeCompare(b.nama_barang, 'id'))
    .map((r, i) => ({ ...r, no: i + 1 }));

  if (otherRows.length > 0) {
    const subtotal = makeEmptyTotals();
    otherRows.forEach((r) => addIntoTotals(subtotal, r));
    addIntoTotals(grandTotal, subtotal);
    groups.push({
      kode_rekening: 'LAINNYA',
      nama_kategori: 'Persediaan Barang Lainnya',
      isNihil: false,
      rows: otherRows,
      subtotal
    });
  }

  return {
    periodMeta,
    groups,
    grandTotal,
    totalItemRows: finalizedBatches.length
  };
}
