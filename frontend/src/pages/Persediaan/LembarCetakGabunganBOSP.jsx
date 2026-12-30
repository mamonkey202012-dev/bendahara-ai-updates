import React from 'react';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const NAMA_BULAN_TITLE = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const LAST_DAY_OF_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const DEFAULT_12_CATEGORIES = [
  { kode_rekening: '5.1.02.01.01.0024', nama_barang: 'Alat Tulis Kantor' },
  { kode_rekening: '5.1.02.01.01.0025', nama_barang: 'Kertas dan cover' },
  { kode_rekening: '5.1.02.01.01.0026', nama_barang: 'Bahan Cetak' },
  { kode_rekening: '5.1.02.01.01.0027', nama_barang: 'Benda Pos' },
  { kode_rekening: '5.1.02.01.01.0029', nama_barang: 'Bahan Komputer' },
  { kode_rekening: '5.1.02.01.01.0031', nama_barang: 'Alat Listrik' },
  { kode_rekening: '5.1.02.01.01.0034', nama_barang: 'Pendukung Olah Raga' },
  { kode_rekening: '5.1.02.01.01.0037', nama_barang: 'Obat-Obatan Lainnya (UKS)' },
  { kode_rekening: '5.1.02.01.01.0030', nama_barang: 'Perabot Kantor' },
  { kode_rekening: '5.1.02.01.01.0001', nama_barang: 'Bahan Bangunan dan Kontruksi' },
  { kode_rekening: '5.1.02.01.01.0004', nama_barang: 'Bahan Bakar dan Pelumas' },
  { kode_rekening: '5.1.02.01.01.0038', nama_barang: 'Obat-Obatan Lainnya (Obat Rumput, dll)' }
];

function computePeriodMeta(startMonth, endMonth, tahun) {
  const s = Math.max(1, Math.min(12, parseInt(startMonth, 10) || 1));
  const e = Math.max(1, Math.min(12, parseInt(endMonth, 10) || 12));
  const m1 = Math.min(s, e);
  const m2 = Math.max(s, e);
  const yr = parseInt(tahun, 10) || 2026;
  const isLeap = yr % 4 === 0 && (yr % 100 !== 0 || yr % 400 === 0);
  const lastDay = m2 === 2 && isLeap ? 29 : LAST_DAY_OF_MONTH[m2 - 1];

  let periodeLabel = `BULAN ${NAMA_BULAN_TITLE[m1 - 1].toUpperCase()} S/D ${NAMA_BULAN_TITLE[m2 - 1].toUpperCase()}`;
  if (m1 === 1 && m2 === 3) periodeLabel = 'TRIWULAN I';
  else if (m1 === 4 && m2 === 6) periodeLabel = 'TRIWULAN II';
  else if (m1 === 7 && m2 === 9) periodeLabel = 'TRIWULAN III';
  else if (m1 === 10 && m2 === 12) periodeLabel = 'TRIWULAN IV';
  else if (m1 === 1 && m2 === 6) periodeLabel = 'SEMESTER I';
  else if (m1 === 7 && m2 === 12) periodeLabel = 'SEMESTER II';
  else if (m1 === 1 && m2 === 12) periodeLabel = 'AKUMULASI BULAN 1 S/D 12 (TAHUN ANGGARAN)';
  else if (m1 === m2) periodeLabel = `BULAN ${NAMA_BULAN_TITLE[m1 - 1].toUpperCase()}`;

  const rangeText = `Tanggal 01 ${NAMA_BULAN_TITLE[m1 - 1]} S/D ${String(lastDay).padStart(2, '0')} ${NAMA_BULAN_TITLE[m2 - 1]}`;
  const bulanRight = m1 === m2 ? NAMA_BULAN_TITLE[m1 - 1] : `${NAMA_BULAN_TITLE[m1 - 1]} - ${NAMA_BULAN_TITLE[m2 - 1]}`;

  return { periodeLabel, rangeText, bulanRight, lastDay, endMonthName: NAMA_BULAN_TITLE[m2 - 1] };
}

function normalizeText(val) {
  return String(val || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function normalizeKodeRek(val) {
  return String(val || '').replace(/\s+/g, '').trim();
}

function resolveCategoryCode(item, categories) {
  const rawCode = normalizeKodeRek(item.kode_rekening);
  const validCodes = new Set(categories.map((c) => normalizeKodeRek(c.kode_rekening)));
  if (rawCode && validCodes.has(rawCode)) return rawCode;

  // Fallback pencocokan berdasarkan kategori_barang atau nama_barang (mis. "kertas cover" -> Kertas dan cover)
  const kat = normalizeText(item.kategori_barang);
  const nama = normalizeText(item.nama_barang);

  if (kat) {
    const exactKat = categories.find((c) => normalizeText(c.nama_barang) === kat);
    if (exactKat) return normalizeKodeRek(exactKat.kode_rekening);

    const partialKat = categories.find((c) => {
      const cn = normalizeText(c.nama_barang);
      return cn.includes(kat) || kat.includes(cn) ||
        (kat.includes('kertas') && cn.includes('kertas')) ||
        (kat.includes('atk') && cn.includes('alat tulis')) ||
        (kat.includes('komputer') && cn.includes('komputer')) ||
        (kat.includes('tinta') && cn.includes('komputer')) ||
        (kat.includes('listrik') && cn.includes('listrik')) ||
        (kat.includes('cetak') && cn.includes('cetak')) ||
        (kat.includes('pos') && cn.includes('pos')) ||
        (kat.includes('olahraga') && cn.includes('olah raga')) ||
        (kat.includes('olah raga') && cn.includes('olah raga')) ||
        (kat.includes('perabot') && cn.includes('perabot')) ||
        (kat.includes('bangunan') && cn.includes('bangunan')) ||
        (kat.includes('bakar') && cn.includes('bakar')) ||
        (kat.includes('uks') && cn.includes('uks')) ||
        (kat.includes('rumput') && cn.includes('rumput'));
    });
    if (partialKat) return normalizeKodeRek(partialKat.kode_rekening);
  }

  // Fallback ringan jika kode_rekening & kategori_barang sama-sama kosong
  if (!rawCode && nama) {
    if (nama.includes('kertas') || nama.includes('hvs') || nama.includes('cover') || nama.includes('bufalo')) {
      return '5.1.02.01.01.0025';
    }
    if (nama.includes('tinta') || nama.includes('toner') || nama.includes('hdmi') || nama.includes('usb')) {
      return '5.1.02.01.01.0029';
    }
    if (nama.includes('spidol') || nama.includes('pulpen') || nama.includes('map ') || nama.includes('stiky')) {
      return '5.1.02.01.01.0024';
    }
  }

  return rawCode;
}

/**
 * Membangun baris gabungan Penerimaan + Pengeluaran dikelompokkan berdasarkan 12 kategori rekening BHP.
 */
export function buildGabunganRowsByCategory(
  penerimaanItems = [],
  pengeluaranItems = [],
  kodeRekeningList = [],
  defaults = {}
) {
  const defaultPenyedia = defaults.defaultPenyedia || 'Penyedia Barang / SIPLah';
  const defaultPenggunaan = defaults.defaultPenggunaan || 'Guru dan Tendik';
  const categories = kodeRekeningList.length > 0 ? kodeRekeningList : DEFAULT_12_CATEGORIES;

  // Pass 1: kelompokkan seluruh pengeluaran yang terhubung langsung lewat sumber_penerimaan_id
  const usedKeluarIds = new Set();
  const keluarBySumber = new Map();
  pengeluaranItems.forEach((k, kIdx) => {
    const kKey = k.id ?? `k-${kIdx}`;
    if (k.sumber_penerimaan_id !== undefined && k.sumber_penerimaan_id !== null && k.sumber_penerimaan_id !== '') {
      const pid = String(k.sumber_penerimaan_id);
      if (!keluarBySumber.has(pid)) keluarBySumber.set(pid, []);
      keluarBySumber.get(pid).push(k);
      usedKeluarIds.add(kKey);
    }
  });

  const combinedItems = [];

  penerimaanItems.forEach((p, pIdx) => {
    const saldoAwal = Number(p.saldo_awal) || 0;
    const masukQty = Number(p.jumlah) || 0;
    const available = saldoAwal + masukQty;
    const pKey = p.id !== undefined && p.id !== null ? String(p.id) : `p-${pIdx}`;

    let matchedList = keluarBySumber.get(pKey) ? [...keluarBySumber.get(pKey)] : [];
    let keluarQty = matchedList.reduce((s, k) => s + (Number(k.jumlah) || 0), 0);

    // Pass 2: fallback pencocokan nama+dokumen+rekening lalu nama+rekening
    if (matchedList.length === 0) {
      const pName = normalizeText(p.nama_barang);
      const pDoc = normalizeText(p.dokumen_nomor);
      const pRek = normalizeKodeRek(p.kode_rekening);

      if (pName && pDoc) {
        pengeluaranItems.forEach((k, kIdx) => {
          const kKey = k.id ?? `k-${kIdx}`;
          if (usedKeluarIds.has(kKey) || keluarQty >= available) return;
          if (
            normalizeText(k.nama_barang) === pName &&
            normalizeText(k.dokumen_nomor) === pDoc &&
            (!pRek || !normalizeKodeRek(k.kode_rekening) || normalizeKodeRek(k.kode_rekening) === pRek)
          ) {
            matchedList.push(k);
            keluarQty += Number(k.jumlah) || 0;
            usedKeluarIds.add(kKey);
          }
        });
      }

      if (matchedList.length === 0 && pName) {
        pengeluaranItems.forEach((k, kIdx) => {
          const kKey = k.id ?? `k-${kIdx}`;
          if (usedKeluarIds.has(kKey) || keluarQty >= available) return;
          if (
            normalizeText(k.nama_barang) === pName &&
            (!pRek || !normalizeKodeRek(k.kode_rekening) || normalizeKodeRek(k.kode_rekening) === pRek)
          ) {
            matchedList.push(k);
            keluarQty += Number(k.jumlah) || 0;
            usedKeluarIds.add(kKey);
          }
        });
      }
    }

    const firstKeluar = matchedList[0] || null;
    const hargaSatuan = Number(p.harga_satuan) || Number(firstKeluar?.harga_satuan) || 0;
    const masukNilai = Number(p.nilai_total) || masukQty * hargaSatuan;
    const sisaQty = Math.max(0, available - keluarQty);
    const resolvedRek = resolveCategoryCode(p, categories);

    combinedItems.push({
      id: `in-${p.id ?? pIdx}`,
      kode_rekening: resolvedRek,
      kategori_barang: p.kategori_barang || '',
      saldo_awal: saldoAwal,
      terima_tanggal: p.tanggal || '',
      dari: p.penyedia || defaultPenyedia,
      dokumen_nomor: p.dokumen_nomor || '-',
      banyaknya_masuk: masukQty,
      nama_barang: p.nama_barang || '',
      satuan_barang: p.satuan_barang || 'Pcs',
      harga_satuan: hargaSatuan,
      jumlah_nilai: masukNilai,
      ba_nomor: p.ba_penerimaan_nomor || (p.dokumen_nomor ? `BAST/${p.dokumen_nomor}` : '-'),
      ba_tanggal: p.ba_penerimaan_tanggal || p.tanggal || '',
      diserahkan_kepada: firstKeluar?.penggunaan || p.penggunaan || defaultPenggunaan,
      banyaknya_keluar: keluarQty,
      tanggal_penyerahan: firstKeluar?.tanggal || '',
      sisa_qty: sisaQty,
      sisa_nilai: sisaQty * hargaSatuan
    });
  });

  // Tambahkan pengeluaran mandiri yang tidak punya pasangan penerimaan
  pengeluaranItems.forEach((k, kIdx) => {
    const kKey = k.id ?? `k-${kIdx}`;
    if (usedKeluarIds.has(kKey)) return;
    const saldoAwal = Number(k.saldo_awal) || 0;
    const keluarQty = Number(k.jumlah) || 0;
    const hargaSatuan = Number(k.harga_satuan) || 0;
    const sisaQty = Math.max(0, saldoAwal - keluarQty);
    const resolvedRek = resolveCategoryCode(k, categories);

    combinedItems.push({
      id: `out-${k.id ?? kIdx}`,
      kode_rekening: resolvedRek,
      kategori_barang: k.kategori_barang || '',
      saldo_awal: saldoAwal,
      terima_tanggal: '',
      dari: k.penyedia || '-',
      dokumen_nomor: k.dokumen_nomor || '-',
      banyaknya_masuk: 0,
      nama_barang: k.nama_barang || '',
      satuan_barang: k.satuan_barang || 'Pcs',
      harga_satuan: hargaSatuan,
      jumlah_nilai: 0,
      ba_nomor: k.ba_penerimaan_nomor || '-',
      ba_tanggal: k.ba_penerimaan_tanggal || '',
      diserahkan_kepada: k.penggunaan || defaultPenggunaan,
      banyaknya_keluar: keluarQty,
      tanggal_penyerahan: k.tanggal || '',
      sisa_qty: sisaQty,
      sisa_nilai: sisaQty * hargaSatuan
    });
  });

  // Kelompokkan per kategori 12 kode rekening resmi
  const grouped = categories.map((cat, idx) => {
    const code = normalizeKodeRek(cat.kode_rekening);
    const rows = combinedItems.filter((item) => item.kode_rekening === code);
    return {
      roman: ROMAN_NUMERALS[idx] || String(idx + 1),
      kode_rekening: code,
      nama_kategori: cat.nama_barang,
      rows
    };
  });

  // Cek bila ada item di luar 12 kode rekening agar tidak hilang
  const knownCodes = new Set(grouped.map((g) => g.kode_rekening));
  const otherRows = combinedItems.filter((item) => !knownCodes.has(item.kode_rekening));
  if (otherRows.length > 0) {
    grouped.push({
      roman: 'XIII',
      kode_rekening: 'LAINNYA',
      nama_kategori: 'Persediaan Barang Lainnya',
      rows: otherRows
    });
  }

  return grouped;
}

/**
 * Komponen Lembar Cetak Resmi:
 *   Laporan Penerimaan dan Pengeluaran Barang Persediaan BOSP
 * Format 15 kolom bernomor (1..15) dikelompokkan Romawi I s/d XII sesuai lampiran resmi.
 */
export default function LembarCetakGabunganBOSP({
  penerimaanItems = [],
  pengeluaranItems = [],
  kodeRekeningList = [],
  tahun = '2026',
  startMonth = '01',
  endMonth = '12',
  customPeriodeLabel = '',
  customBulanLabel = '',
  showEmptyCategories = false,
  schoolName = 'SD NEGERI 007 LONG IKIS',
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '19800810 200502 1 004',
  pengurusName = 'Nur Idawati, S.Pd.SD',
  pengurusNip = '19860518 202221 2 014',
  tglDokumen = '',
  kotaTtd = 'Long Ikis',
  defaultPenyedia = 'Penyedia Barang / SIPLah',
  defaultPenggunaan = 'Guru dan Tendik'
}) {
  const displayTahun = tahun && tahun !== 'all' ? tahun : '2026';
  const periodMeta = computePeriodMeta(startMonth, endMonth, displayTahun);
  const periodeTitle = customPeriodeLabel || periodMeta.periodeLabel;
  const bulanRight = customBulanLabel || periodMeta.bulanRight;
  const defaultDocDate = tglDokumen || `${periodMeta.lastDay} ${periodMeta.endMonthName} ${displayTahun}`;

  const allGroups = buildGabunganRowsByCategory(penerimaanItems, pengeluaranItems, kodeRekeningList, {
    defaultPenyedia,
    defaultPenggunaan
  });
  const visibleGroups = showEmptyCategories
    ? allGroups
    : allGroups.filter((g) => g.rows.length > 0);

  const flatRows = visibleGroups.flatMap((g) => g.rows);
  const totalSaldoAwal = flatRows.reduce((s, r) => s + r.saldo_awal, 0);
  const totalMasukQty = flatRows.reduce((s, r) => s + r.banyaknya_masuk, 0);
  const totalMasukNilai = flatRows.reduce((s, r) => s + r.jumlah_nilai, 0);
  const totalKeluarQty = flatRows.reduce((s, r) => s + r.banyaknya_keluar, 0);
  const totalSisaQty = flatRows.reduce((s, r) => s + r.sisa_qty, 0);

  const fmtRp = (val) => {
    const num = Math.round(Number(val) || 0);
    if (num === 0) return '-';
    return num.toLocaleString('id-ID');
  };

  return (
    <div
      className="lembar-cetak-gabungan-bosp"
      style={{
        width: '100%',
        maxWidth: '1120px',
        margin: '0 auto',
        background: '#ffffff',
        color: '#000000',
        fontFamily: 'Calibri, Arial, "Helvetica Neue", Helvetica, sans-serif',
        fontSize: '9.5px',
        lineHeight: '1.28',
        boxSizing: 'border-box',
        padding: '12px 14px'
      }}
    >
      {/* 1. Header Judul Resmi */}
      <div style={{ textAlign: 'center', marginBottom: '10px' }}>
        <div style={{ fontSize: '13.5px', fontWeight: 'bold' }}>
          Laporan Penerimaan dan Pengeluaran Barang Persediaan BOSP
        </div>
        <div style={{ fontSize: '12px', fontWeight: 'bold', marginTop: '2px' }}>
          {periodeTitle}
        </div>
        <div style={{ fontSize: '11.5px', fontWeight: 600, marginTop: '1px' }}>
          {periodMeta.rangeText}
        </div>
        <div style={{ fontSize: '11.5px', fontWeight: 600, marginTop: '1px' }}>
          Tahun {displayTahun}
        </div>
      </div>

      {/* 2. Baris Identitas SKPD & Bulan */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px',
          fontSize: '10.5px',
          fontWeight: 'bold'
        }}
      >
        <div>
          <span style={{ marginRight: '14px' }}>SKPD</span>
          <span>{(schoolName || 'SD NEGERI 007 LONG IKIS').toUpperCase()}</span>
        </div>
        <div>Bulan : {bulanRight}</div>
      </div>

      {/* 3. Tabel Gabungan 15 Kolom (Persis Format Lampiran BOSP) */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1.5px solid #000000',
          fontSize: '8.7px'
        }}
      >
        <thead>
          <tr style={{ textAlign: 'center', fontWeight: 'bold' }}>
            <th rowSpan={4} style={{ ...gTh, width: '24px' }}>No</th>
            <th colSpan={10} style={gTh}>PENERIMAAN</th>
            <th colSpan={4} style={gTh}>PENGELUARAN</th>
          </tr>
          <tr style={{ textAlign: 'center', fontWeight: 'bold' }}>
            <th rowSpan={3} style={{ ...gTh, width: '36px' }}>Saldo<br />Awal</th>
            <th rowSpan={3} style={{ ...gTh, width: '54px' }}>Terima<br />Tanggal</th>
            <th rowSpan={3} style={{ ...gTh, width: '68px' }}>Dari</th>
            <th style={{ ...gTh, width: '88px' }}>Dokumen/Faktur</th>
            <th rowSpan={3} style={{ ...gTh, width: '40px' }}>Banyak<br />nya</th>
            <th rowSpan={3} style={{ ...gTh, minWidth: '120px' }}>Nama Barang</th>
            <th rowSpan={3} style={{ ...gTh, width: '66px' }}>Harga Satuan</th>
            <th rowSpan={3} style={{ ...gTh, width: '74px' }}>JUMLAH</th>
            <th colSpan={2} style={gTh}>Buku Penerimaan</th>
            <th rowSpan={3} style={{ ...gTh, width: '66px' }}>Diserahkan<br />Kepada</th>
            <th rowSpan={3} style={{ ...gTh, width: '38px' }}>Banyak<br />nya</th>
            <th rowSpan={3} style={{ ...gTh, width: '56px' }}>Tanggal<br />Penyerahan</th>
            <th rowSpan={3} style={{ ...gTh, width: '48px' }}>Keterangan<br />( Sisa )</th>
          </tr>
          <tr style={{ textAlign: 'center', fontWeight: 'bold' }}>
            <th style={gTh}>No. Kontrak/SPK</th>
            <th colSpan={2} style={gTh}>BA/Surat Penerimaan</th>
          </tr>
          <tr style={{ textAlign: 'center', fontWeight: 'bold' }}>
            <th style={gTh}>Nota Pesanan</th>
            <th style={{ ...gTh, width: '108px' }}>Nomor</th>
            <th style={{ ...gTh, width: '52px' }}>Tanggal</th>
          </tr>
          {/* Baris Penomoran Kolom 1 s/d 15 */}
          <tr style={{ textAlign: 'center', fontSize: '8.5px' }}>
            {Array.from({ length: 15 }, (_, idx) => idx + 1).map((num) => (
              <th key={num} style={{ ...gTh, padding: '2px 2px', fontWeight: 600 }}>
                {num}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {visibleGroups.length === 0 ? (
            <tr>
              <td colSpan={15} style={{ ...gTd, textAlign: 'center', padding: '24px', color: '#475569' }}>
                Belum ada data penerimaan / pengeluaran barang persediaan untuk periode ini.
              </td>
            </tr>
          ) : (
            visibleGroups.map((group) => (
              <React.Fragment key={group.kode_rekening}>
                {/* Header Kategori Romawi (I. Alat Tulis Kantor, II. Kertas dan cover, dst) */}
                <tr style={{ background: '#ddebf7', fontWeight: 'bold' }}>
                  <td style={{ ...gTd, textAlign: 'center', fontWeight: 'bold' }}>{group.roman}</td>
                  <td colSpan={14} style={{ ...gTd, fontWeight: 'bold', textDecoration: 'underline', paddingLeft: '6px' }}>
                    {group.nama_kategori}
                  </td>
                </tr>

                {group.rows.length === 0 ? (
                  <tr>
                    <td style={{ ...gTd, textAlign: 'center' }}>-</td>
                    <td colSpan={14} style={{ ...gTd, color: '#64748b', fontStyle: 'italic' }}>
                      Tidak ada transaksi pada periode ini
                    </td>
                  </tr>
                ) : (
                  group.rows.map((row, rIdx) => (
                    <tr key={row.id || rIdx}>
                      <td style={{ ...gTd, textAlign: 'center' }}>{rIdx + 1}</td>
                      <td style={{ ...gTd, textAlign: 'center' }}>
                        {row.saldo_awal > 0 ? row.saldo_awal : ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {row.terima_tanggal || ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', wordBreak: 'break-word' }}>
                        {row.dari || ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', wordBreak: 'break-word', fontSize: '8.2px' }}>
                        {row.dokumen_nomor || ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', fontWeight: 600 }}>
                        {row.banyaknya_masuk > 0 ? row.banyaknya_masuk : ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center' }}>
                        {row.nama_barang}
                      </td>
                      <td style={{ ...gTd, whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                          <span>Rp</span>
                          <span>{fmtRp(row.harga_satuan)}</span>
                        </div>
                      </td>
                      <td style={{ ...gTd, whiteSpace: 'nowrap', fontWeight: 600 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                          <span>Rp</span>
                          <span>{fmtRp(row.jumlah_nilai)}</span>
                        </div>
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', wordBreak: 'break-word', fontSize: '8px' }}>
                        {row.ba_nomor || ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {row.ba_tanggal || ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', wordBreak: 'break-word' }}>
                        {row.banyaknya_keluar > 0 ? row.diserahkan_kepada : ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', fontWeight: 600 }}>
                        {row.banyaknya_keluar > 0 ? row.banyaknya_keluar : ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {row.banyaknya_keluar > 0 ? row.tanggal_penyerahan : ''}
                      </td>
                      <td style={{ ...gTd, textAlign: 'center', fontWeight: 700 }}>
                        {row.sisa_qty > 0 ? row.sisa_qty : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </React.Fragment>
            ))
          )}

          {/* Baris Total Gabungan */}
          <tr style={{ fontWeight: 'bold', background: '#f8fafc' }}>
            <td style={{ ...gTd, textAlign: 'center' }}></td>
            <td style={{ ...gTd, textAlign: 'center' }}>{totalSaldoAwal > 0 ? totalSaldoAwal : '-'}</td>
            <td colSpan={3} style={{ ...gTd, textAlign: 'center', padding: '6px 4px', letterSpacing: '0.4px' }}>
              JUMLAH TOTAL
            </td>
            <td style={{ ...gTd, textAlign: 'center' }}>{totalMasukQty}</td>
            <td style={gTd}></td>
            <td style={gTd}></td>
            <td style={{ ...gTd, whiteSpace: 'nowrap' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                <span>Rp</span>
                <span>{fmtRp(totalMasukNilai)}</span>
              </div>
            </td>
            <td colSpan={3} style={gTd}></td>
            <td style={{ ...gTd, textAlign: 'center' }}>{totalKeluarQty}</td>
            <td style={gTd}></td>
            <td style={{ ...gTd, textAlign: 'center' }}>{totalSisaQty > 0 ? totalSisaQty : '-'}</td>
          </tr>
        </tbody>
      </table>

      {/* 4. Blok Tanda Tangan */}
      <div
        style={{
          marginTop: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          padding: '0 36px',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
          fontSize: '10px'
        }}
      >
        <div style={{ width: '250px', textAlign: 'center' }}>
          <div>Mengetahui,</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px' }}>Kuasa Pengguna Barang</div>
          <div style={{ height: '54px' }} />
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{kepsekName}</div>
          <div>NIP. {kepsekNip}</div>
        </div>

        <div style={{ width: '250px', textAlign: 'center' }}>
          <div>{kotaTtd || 'Long Ikis'}, {defaultDocDate}</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px' }}>Pengurus Barang Pembantu</div>
          <div style={{ height: '54px' }} />
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{pengurusName}</div>
          <div>NIP. {pengurusNip}</div>
        </div>
      </div>
    </div>
  );
}

const gTh = {
  border: '1px solid #000000',
  padding: '3px 3px',
  fontWeight: 'bold',
  color: '#000000',
  verticalAlign: 'middle'
};

const gTd = {
  border: '1px solid #000000',
  padding: '3.5px 4px',
  color: '#000000',
  verticalAlign: 'middle'
};
