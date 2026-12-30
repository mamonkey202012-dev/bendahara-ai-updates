import React from 'react';
import { terbilangTanggalBeritaAcara } from '../RegisterPenutupanKas/penutupanKasUtils';
import { buildGabunganRowsByCategory } from './LembarCetakGabunganBOSP';

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const DEFAULT_12_REKENING = [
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

function formatTerbilangLower(dateStr) {
  const raw = terbilangTanggalBeritaAcara(dateStr);
  // Contoh raw: "Rabu Tanggal Tiga Puluh Bulan September Tahun Dua Ribu Dua Puluh Enam"
  // Format resmi pada Berita Acara Stock Opname:
  // "Rabu tanggal tiga puluh bulan September tahun dua ribu dua puluh enam"
  const bulanList = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const hariList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const tokens = raw.split(/\s+/);
  return tokens
    .map((tok, idx) => {
      if (idx === 0 && hariList.includes(tok)) return tok;
      if (bulanList.includes(tok)) return tok;
      return tok.toLowerCase();
    })
    .join(' ');
}

/**
 * Logo Tut Wuri Handayani inline SVG (100% offline & tajam saat cetak PDF/Printer)
 */
function TutWuriSvgLogo() {
  return (
    <svg width="58" height="58" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="Logo Tut Wuri Handayani">
      <polygon
        points="50,4 94,35 77,90 23,90 6,35"
        fill="#1e88e5"
        stroke="#0f172a"
        strokeWidth="3.5"
      />
      <polygon
        points="50,12 85,38 72,83 28,83 15,38"
        fill="#e3f2fd"
        stroke="#1565c0"
        strokeWidth="2"
      />
      {/* Sayap & Api Pelita */}
      <path d="M50 22 C45 30, 44 37, 50 42 C56 37, 55 30, 50 22 Z" fill="#ef4444" />
      <path d="M50 42 L34 52 L39 63 L50 56 L61 63 L66 52 Z" fill="#1565c0" />
      <path d="M25 46 C31 44, 38 49, 44 57 C35 58, 28 54, 25 46 Z" fill="#0d47a1" />
      <path d="M75 46 C69 44, 62 49, 56 57 C65 58, 72 54, 75 46 Z" fill="#0d47a1" />
      <rect x="42" y="64" width="16" height="8" rx="1.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.2" />
      <text
        x="50"
        y="80"
        textAnchor="middle"
        fontSize="6.3"
        fontWeight="bold"
        fill="#0d47a1"
        fontFamily="Arial, sans-serif"
      >
        TUT WURI HANDAYANI
      </text>
    </svg>
  );
}

/**
 * Komponen Lembar Cetak Resmi (A4 Portrait):
 *   BERITA ACARA INVENTARISASI BARANG PERSEDIAAN (STOCK OPNAME)
 * Persis sesuai format lampiran sekolah (SD Negeri 007 Long Ikis - Kab. Paser):
 * - Kop Surat Resmi (Pemkab Paser + Dinas Pendidikan & Kebudayaan + Nama Sekolah + Alamat + NPSN/Email/NSS)
 * - Judul & Nomor Berita Acara
 * - Narasi hukum terbilang tanggal otomatis
 * - Identitas Kuasa Pengguna Barang (Kepala Sekolah) & Pengurus Barang Pembantu
 * - Tabel 12 Kode Rekening Barang Persediaan (No, Kode Barang, Nama Barang, :, Jumlah, Nilai) + JUMLAH
 * - Rincian Hasil Inventarisasi Persediaan Terlampir + Blok Tanda Tangan
 */
export default function LembarCetakBeritaAcaraPersediaan({
  penerimaanItems = [],
  pengeluaranItems = [],
  kodeRekeningList = [],
  basisHitung = 'sisa', // 'sisa' (Stock Opname: Saldo Awal + Masuk - Keluar) | 'penerimaan' | 'pengeluaran'
  tahun = '2026',
  endMonth = '09',
  // Kop Surat & Identitas
  kabupaten = 'PEMERINTAH KABUPATEN PASER',
  dinas = 'DINAS PENDIDIKAN DAN KEBUDAYAAN',
  schoolFullName = 'SEKOLAH DASAR NEGERI 007 LONG IKIS',
  schoolShortName = 'SD Negeri 007 Long Ikis',
  kecamatan = 'KECAMATAN LONG IKIS',
  schoolAddress = 'Jl. Teluk Adang Desa Muara Adang Kecamatan Long Ikis Kabupaten Paser Provinsi Kalimantan Timur',
  npsn = '30405405',
  schoolEmail = 'sdnegeri007li@gmail.com',
  nss = '101160105007',
  // Nomor & Tanggal Berita Acara
  nomorBA = '',
  tglBeritaAcara = '30 September 2026',
  // Pihak 1: Kuasa Pengguna Barang (Kepala Sekolah)
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '19800810 200502 1 004',
  kepsekPangkat = 'Penata Tingkat I / III/d',
  kepsekJabatan = '',
  // Pihak 2: Pengurus Barang Pembantu
  pengurusName = 'Nur Idawati, S.Pd.SD',
  pengurusNip = '19860518 202221 2 014',
  pengurusPangkat = 'IX (Sembilan)',
  pengurusJabatan = 'Guru (Pengurus Barang Pembantu)',
  kotaTtd = 'Long Ikis',
  logoKiri = '',
  logoKanan = ''
}) {
  const displayTahun = tahun && tahun !== 'all' ? tahun : '2026';
  const endMInt = Math.max(1, Math.min(12, parseInt(endMonth, 10) || 9));
  const romanMonth = ROMAN_MONTHS[endMInt - 1] || 'IX';
  const displayNomorBA = nomorBA || `422/096/SDN.007-LI/${romanMonth}/${displayTahun}`;
  const displayKepsekJabatan = kepsekJabatan || `Kepala ${schoolShortName} (Kuasa Pengguna Barang)`;
  const terbilangDate = formatTerbilangLower(tglBeritaAcara);

  // Hitung rekap 12 kode rekening resmi (+ kategori LAINNYA bila ada barang di luar 12 kode)
  const master12 = kodeRekeningList.length >= 12 ? kodeRekeningList.slice(0, 12) : DEFAULT_12_REKENING;
  const gabunganGroups = buildGabunganRowsByCategory(penerimaanItems, pengeluaranItems, master12);

  const summaryRows = master12.map((ref, idx) => {
    const code = (ref.kode_rekening || '').replace(/\s+/g, '').trim();
    const grp = gabunganGroups.find((g) => g.kode_rekening === code);
    const rows = grp?.rows || [];

    let qty = 0;
    let nilai = 0;
    if (basisHitung === 'penerimaan') {
      qty = rows.reduce((s, r) => s + r.banyaknya_masuk, 0);
      nilai = rows.reduce((s, r) => s + r.jumlah_nilai, 0);
    } else if (basisHitung === 'pengeluaran') {
      qty = rows.reduce((s, r) => s + r.banyaknya_keluar, 0);
      nilai = rows.reduce((s, r) => s + r.banyaknya_keluar * r.harga_satuan, 0);
    } else {
      // Stock Opname (Sisa Persediaan Fisik = Saldo Awal + Masuk - Keluar)
      qty = rows.reduce((s, r) => s + r.sisa_qty, 0);
      nilai = rows.reduce((s, r) => s + r.sisa_nilai, 0);
    }

    return {
      no: idx + 1,
      kode_rekening: code,
      nama_barang: ref.nama_barang,
      jumlah: Math.round(qty * 100) / 100,
      nilai: Math.round(nilai),
      itemCount: rows.length,
      isOther: false
    };
  });

  // Sertakan kelompok LAINNYA jika ada transaksi BHP di luar 12 kode rekening standar
  const otherGrp = gabunganGroups.find((g) => g.kode_rekening === 'LAINNYA');
  if (otherGrp && otherGrp.rows.length > 0) {
    const rows = otherGrp.rows;
    let qty = 0;
    let nilai = 0;
    if (basisHitung === 'penerimaan') {
      qty = rows.reduce((s, r) => s + r.banyaknya_masuk, 0);
      nilai = rows.reduce((s, r) => s + r.jumlah_nilai, 0);
    } else if (basisHitung === 'pengeluaran') {
      qty = rows.reduce((s, r) => s + r.banyaknya_keluar, 0);
      nilai = rows.reduce((s, r) => s + r.banyaknya_keluar * r.harga_satuan, 0);
    } else {
      qty = rows.reduce((s, r) => s + r.sisa_qty, 0);
      nilai = rows.reduce((s, r) => s + r.sisa_nilai, 0);
    }
    summaryRows.push({
      no: summaryRows.length + 1,
      kode_rekening: '-',
      nama_barang: otherGrp.nama_kategori,
      jumlah: Math.round(qty * 100) / 100,
      nilai: Math.round(nilai),
      itemCount: rows.length,
      isOther: true
    });
  }

  const grandTotalNilai = summaryRows.reduce((s, r) => s + r.nilai, 0);

  const fmtRp = (val) => {
    const num = Math.round(Number(val) || 0);
    if (num === 0) return '-';
    return num.toLocaleString('id-ID');
  };

  return (
    <div
      className="lembar-cetak-ba-persediaan"
      style={{
        width: '100%',
        maxWidth: '780px',
        margin: '0 auto',
        background: '#ffffff',
        color: '#000000',
        fontFamily: 'Calibri, Arial, "Helvetica Neue", Helvetica, sans-serif',
        fontSize: '11.5px',
        lineHeight: '1.42',
        boxSizing: 'border-box',
        padding: '22px 32px'
      }}
    >
      {/* 1. KOP SURAT RESMI */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          paddingBottom: '6px'
        }}
      >
        <div style={{ width: '64px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
          <img
            src={logoKiri || '/logo-paser.png'}
            alt="Logo Daerah"
            style={{ width: '54px', height: 'auto', maxHeight: '64px', objectFit: 'contain' }}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </div>

        <div style={{ flex: 1, textAlign: 'center', lineHeight: '1.22' }}>
          <div style={{ fontSize: '13.5px', fontWeight: 'bold', letterSpacing: '0.3px' }}>{kabupaten}</div>
          <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a' }}>{dinas}</div>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0f172a' }}>{schoolFullName}</div>
          <div style={{ fontSize: '13px', fontWeight: 'bold' }}>{kecamatan}</div>
          <div style={{ fontSize: '9px', marginTop: '3px' }}>Alamat : {schoolAddress}</div>
          <div style={{ fontSize: '9px', fontWeight: 600, marginTop: '1px', display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <span>NPSN : {npsn}</span>
            <span>EMAIL : {schoolEmail}</span>
            <span>NSS : {nss}</span>
          </div>
        </div>

        <div style={{ width: '64px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
          {logoKanan ? (
            <img
              src={logoKanan}
              alt="Logo Sekolah / Instansi"
              style={{ width: '56px', height: 'auto', maxHeight: '64px', objectFit: 'contain' }}
            />
          ) : (
            <TutWuriSvgLogo />
          )}
        </div>
      </div>

      {/* Garis Ganda Kop Surat */}
      <div style={{ borderTop: '2.5px solid #000000', borderBottom: '1px solid #000000', height: '2px', marginBottom: '12px' }} />

      {/* 2. Judul Berita Acara & Nomor */}
      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <div style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '0.3px' }}>
          BERITA ACARA INVENTARISASI BARANG PERSEDIAAN (STOCK OPNAME)
        </div>
        <div style={{ fontSize: '11.5px', fontWeight: 'bold', marginTop: '2px' }}>
          NOMOR : {displayNomorBA}
        </div>
      </div>

      {/* 3. Paragraf Pembuka & Identitas Kuasa Pengguna Barang */}
      <p style={{ margin: '0 0 8px 0', textAlign: 'justify' }}>
        Pada hari {terbilangDate} yang bertandatangan di bawah ini :
      </p>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', fontSize: '11.5px' }}>
        <tbody>
          <tr>
            <td style={{ width: '88px', padding: '1.5px 0' }}>Nama</td>
            <td style={{ width: '14px', textAlign: 'center' }}>:</td>
            <td style={{ fontWeight: 600 }}>{kepsekName}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0' }}>NIP</td>
            <td style={{ textAlign: 'center' }}>:</td>
            <td>{kepsekNip}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0' }}>Pangkat</td>
            <td style={{ textAlign: 'center' }}>:</td>
            <td>{kepsekPangkat}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0' }}>Jabatan</td>
            <td style={{ textAlign: 'center' }}>:</td>
            <td>{displayKepsekJabatan}</td>
          </tr>
        </tbody>
      </table>

      {/* 4. Identitas Pengurus Barang Pembantu */}
      <p style={{ margin: '6px 0 8px 0' }}>
        Telah melakukan inventarisasi atas persediaan barang yang dikelola oleh :
      </p>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px', fontSize: '11.5px' }}>
        <tbody>
          <tr>
            <td style={{ width: '88px', padding: '1.5px 0' }}>Nama</td>
            <td style={{ width: '14px', textAlign: 'center' }}>:</td>
            <td style={{ fontWeight: 600 }}>{pengurusName}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0' }}>NIP</td>
            <td style={{ textAlign: 'center' }}>:</td>
            <td>{pengurusNip}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0' }}>Pangkat</td>
            <td style={{ textAlign: 'center' }}>:</td>
            <td>{pengurusPangkat}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0' }}>Jabatan</td>
            <td style={{ textAlign: 'center' }}>:</td>
            <td>{pengurusJabatan}</td>
          </tr>
        </tbody>
      </table>

      {/* 5. Pernyataan Pemeriksaan Fisik */}
      <p style={{ margin: '0 0 10px 0', textAlign: 'justify' }}>
        Telah melakukan pemeriksaan fisik berupa barang persediaan pada sekolah {schoolShortName} ({dinas} — {kabupaten.replace(/^PEMERINTAH\s+/i, '')}) sebagai berikut :
      </p>
      <p style={{ margin: '0 0 6px 0' }}>
        Jumlah barang persediaan yang kami hitung dihadapan pejabat tersebut adalah :
      </p>

      {/* 6. Tabel 12 Kode Rekening Barang Persediaan */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1.5px solid #000000',
          fontSize: '11px',
          marginBottom: '10px'
        }}
      >
        <thead>
          <tr style={{ textAlign: 'center', fontWeight: 'bold' }}>
            <th style={{ ...baTh, width: '38px' }}>No</th>
            <th style={{ ...baTh, width: '132px' }}>Kode Barang</th>
            <th colSpan={2} style={baTh}>Nama Barang</th>
            <th style={{ ...baTh, width: '64px' }}>Jumlah</th>
            <th style={{ ...baTh, width: '148px' }}>Nilai</th>
          </tr>
        </thead>
        <tbody>
          {summaryRows.map((row) => (
            <tr key={`${row.no}-${row.kode_rekening}`}>
              <td style={{ ...baTd, textAlign: 'center' }}>{row.no}</td>
              <td style={{ ...baTd, textAlign: 'center', fontFamily: 'Consolas, monospace', fontSize: '10.5px' }}>
                {row.kode_rekening}
              </td>
              <td style={{ ...baTd, borderRight: 'none', paddingLeft: '6px' }}>
                {row.nama_barang}
              </td>
              <td style={{ ...baTd, borderLeft: 'none', width: '14px', textAlign: 'center' }}>:</td>
              <td style={{ ...baTd, textAlign: 'center', fontWeight: row.jumlah > 0 ? 700 : 400 }}>
                {row.jumlah}
              </td>
              <td style={{ ...baTd, whiteSpace: 'nowrap' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px' }}>
                  <span>Rp</span>
                  <span style={{ fontWeight: row.nilai > 0 ? 600 : 400 }}>{fmtRp(row.nilai)}</span>
                </div>
              </td>
            </tr>
          ))}

          {/* Baris JUMLAH */}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan={5} style={{ ...baTd, textAlign: 'center', padding: '6px 4px', letterSpacing: '0.5px' }}>
              JUMLAH
            </td>
            <td style={{ ...baTd, whiteSpace: 'nowrap', fontWeight: 'bold' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px' }}>
                <span>Rp</span>
                <span>{fmtRp(grandTotalNilai)}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* 7. Kalimat Penutup & Blok Tanda Tangan */}
      <p style={{ margin: '8px 0 22px 0' }}>
        Rincian Hasil Inventarisasi Persediaan Terlampir.
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          padding: '0 14px',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
          fontSize: '11.5px'
        }}
      >
        <div style={{ width: '250px', textAlign: 'center' }}>
          <div style={{ height: '18px' }} />
          <div>Kuasa Pengguna Barang,</div>
          <div style={{ height: '62px' }} />
          <div style={{ fontWeight: 'bold' }}>{kepsekName}</div>
          <div>NIP. {kepsekNip}</div>
        </div>

        <div style={{ width: '250px', textAlign: 'center' }}>
          <div>{kotaTtd || 'Long Ikis'}, {tglBeritaAcara}</div>
          <div>Pengurus Barang Pembantu,</div>
          <div style={{ height: '62px' }} />
          <div style={{ fontWeight: 'bold' }}>{pengurusName}</div>
          <div>NIP. {pengurusNip}</div>
        </div>
      </div>
    </div>
  );
}

const baTh = {
  border: '1px solid #000000',
  padding: '5px 4px',
  fontWeight: 'bold',
  color: '#000000',
  verticalAlign: 'middle'
};

const baTd = {
  border: '1px solid #000000',
  padding: '3.5px 5px',
  color: '#000000',
  verticalAlign: 'middle'
};
