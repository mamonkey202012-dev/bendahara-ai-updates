import React from 'react';

const NAMA_BULAN = [
  'JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI',
  'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'
];

function buildPeriodSubtitle({ jenis, tahun, startMonth, endMonth, periodSubtitle }) {
  if (periodSubtitle) return periodSubtitle;
  const displayTahun = tahun && tahun !== 'all' ? tahun : '2026';
  const mStart = parseInt(startMonth, 10);
  const mEnd = parseInt(endMonth, 10);

  if (mStart >= 1 && mStart <= 12 && mEnd >= 1 && mEnd <= 12) {
    const startName = NAMA_BULAN[Math.min(mStart, mEnd) - 1];
    const endName = NAMA_BULAN[Math.max(mStart, mEnd) - 1];
    if (mStart === mEnd) {
      return `BULAN ${startName} TAHUN ${displayTahun}`;
    }
    return `BULAN ${startName} - ${endName} TAHUN ${displayTahun}`;
  }

  return jenis === 'pengeluaran'
    ? `BULAN JANUARI - DESEMBER TAHUN ${displayTahun}`
    : `TAHUN ${displayTahun}`;
}

/**
 * Komponen Lembar Cetak Resmi:
 *   - BUKU PENERIMAAN PERSEDIAAN
 *   - BUKU PENGELUARAN PERSEDIAAN (Akumulasi Bulan 1 s/d 12)
 * Format 13 kolom bernomor (1..13) sesuai lampiran resmi Permendagri 47/2021:
 *   1: No
 *   2-4: Dokumen (2: Tanggal | 3: Nomor | 4: Nama)
 *   5: Kode Barang
 *   6: Nama Barang
 *   7-8: Spesifikasi Barang (7: NUSP | 8: Spesifikasi Nama Barang)
 *   9: Jumlah
 *   10: Satuan Barang
 *   11: Harga Satuan
 *   12: Nilai Total (Rp)
 *   13: Keterangan
 */
export default function LembarCetakPersediaan({
  items = [],
  jenis = 'penerimaan',
  tahun = '2026',
  startMonth = '01',
  endMonth = '12',
  periodSubtitle = '',
  schoolName = 'SD Negeri 007 Long Ikis',
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '198008102005021004',
  pengurusName = 'Tika Nofela, S.Pd',
  pengurusNip = '1993112122020122020',
  tglDokumen = '',
  kotaTtd = 'Long Ikis'
}) {
  const isPengeluaran = jenis === 'pengeluaran';
  const displayTahun = tahun && tahun !== 'all' ? tahun : '2026';
  const totalNilai = items.reduce((sum, item) => sum + (Number(item.nilai_total) || 0), 0);
  const defaultDocDate = tglDokumen || `31 Desember ${displayTahun}`;
  const docTitle = isPengeluaran
    ? 'BUKU PENGELUARAN PERSEDIAAN'
    : 'BUKU PENERIMAAN PERSEDIAAN';
  const subtitle = buildPeriodSubtitle({
    jenis,
    tahun: displayTahun,
    startMonth,
    endMonth,
    periodSubtitle
  });

  const fmtRupiah = (val) => {
    const num = Math.round(Number(val) || 0);
    return num.toLocaleString('id-ID');
  };

  return (
    <div
      className="lembar-cetak-persediaan"
      style={{
        width: '100%',
        maxWidth: '1080px',
        margin: '0 auto',
        background: '#ffffff',
        color: '#000000',
        fontFamily: 'Calibri, Arial, "Helvetica Neue", Helvetica, sans-serif',
        fontSize: '10.5px',
        lineHeight: '1.35',
        boxSizing: 'border-box',
        padding: '14px 18px'
      }}
    >
      {/* 1. Judul Resmi Dokumen */}
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', letterSpacing: '0.4px' }}>
          {docTitle}
        </div>
        <div style={{ fontSize: '12.5px', fontWeight: 'bold', marginTop: '2px' }}>
          {subtitle}
        </div>
      </div>

      {/* 2. Identitas Pengguna Barang / Unit Kerja */}
      <div style={{ marginBottom: '8px', fontSize: '11px', fontWeight: 600 }}>
        <span>Pengguna Barang : {schoolName}</span>
      </div>

      {/* 3. Tabel Resmi 13 Kolom + Baris Nomor Kolom (1 - 13) */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1.5px solid #000000',
          fontSize: '9.8px'
        }}
      >
        <thead>
          <tr style={{ background: '#ffffff', textAlign: 'center', fontWeight: 'bold' }}>
            <th rowSpan={2} style={{ ...thStyle, width: '26px' }}>
              No
            </th>
            <th colSpan={3} style={thStyle}>
              Dokumen
            </th>
            <th rowSpan={2} style={{ ...thStyle, width: '116px' }}>
              Kode Barang
            </th>
            <th rowSpan={2} style={{ ...thStyle, minWidth: '150px' }}>
              Nama Barang
            </th>
            <th colSpan={2} style={thStyle}>
              Spesifikasi Barang
            </th>
            <th rowSpan={2} style={{ ...thStyle, width: '44px' }}>
              Jumlah
            </th>
            <th rowSpan={2} style={{ ...thStyle, width: '54px' }}>
              Satuan<br />Barang
            </th>
            <th rowSpan={2} style={{ ...thStyle, width: '86px' }}>
              Harga Satuan
            </th>
            <th rowSpan={2} style={{ ...thStyle, width: '96px' }}>
              Nilai Total (Rp)
            </th>
            <th rowSpan={2} style={{ ...thStyle, width: '72px' }}>
              Keterangan
            </th>
          </tr>
          <tr style={{ background: '#ffffff', textAlign: 'center', fontWeight: 'bold' }}>
            <th style={{ ...thStyle, width: '64px' }}>Tanggal</th>
            <th style={{ ...thStyle, width: '96px' }}>Nomor</th>
            <th style={{ ...thStyle, width: '76px' }}>Nama</th>
            <th style={{ ...thStyle, width: '42px' }}>NUSP</th>
            <th style={{ ...thStyle, width: '100px' }}>
              Spesifikasi Nama<br />Barang
            </th>
          </tr>
          {/* Baris Penomoran Kolom 1 s/d 13 sesuai format lampiran */}
          <tr style={{ background: '#ffffff', textAlign: 'center', fontSize: '9px' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((num) => (
              <th key={num} style={{ ...thStyle, padding: '2px 3px', fontWeight: 600 }}>
                {num}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={13} style={{ ...tdStyle, textAlign: 'center', padding: '24px', color: '#475569' }}>
                Belum ada data {isPengeluaran ? 'pengeluaran' : 'penerimaan'} persediaan pada periode ini.
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td style={{ ...tdStyle, textAlign: 'center' }}>{idx + 1}</td>
                <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>
                  {item.tanggal || '-'}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center', wordBreak: 'break-word' }}>
                  {item.dokumen_nomor || '-'}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {item.dokumen_nama || 'Nota Pesanan'}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center', fontFamily: 'Consolas, monospace', fontSize: '9.2px' }}>
                  {item.kode_barang || item.kode_rekening || '-'}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {item.nama_barang}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {item.nusp || '-'}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {item.spesifikasi_barang || '-'}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 600 }}>
                  {item.jumlah ?? 1}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {item.satuan_barang || 'Pcs'}
                </td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                    <span>Rp</span>
                    <span>{fmtRupiah(item.harga_satuan)}</span>
                  </div>
                </td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap', fontWeight: 600 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                    <span>Rp</span>
                    <span>{fmtRupiah(item.nilai_total)}</span>
                  </div>
                </td>
                <td style={{ ...tdStyle, textAlign: 'left' }}>
                  {item.keterangan || ''}
                </td>
              </tr>
            ))
          )}

          {/* Baris JUMLAH */}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan={8} style={{ ...tdStyle, textAlign: 'center', padding: '7px 6px', letterSpacing: '0.4px' }}>
              JUMLAH
            </td>
            <td style={tdStyle}></td>
            <td style={tdStyle}></td>
            <td style={tdStyle}></td>
            <td style={{ ...tdStyle, whiteSpace: 'nowrap', fontWeight: 'bold' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                <span>Rp</span>
                <span>{fmtRupiah(totalNilai)}</span>
              </div>
            </td>
            <td style={tdStyle}></td>
          </tr>
        </tbody>
      </table>

      {/* 4. Blok Tanda Tangan */}
      <div
        style={{
          marginTop: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          padding: '0 24px',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
          fontSize: '10.5px'
        }}
      >
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Mengetahui,</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px' }}>Kepala Sekolah</div>
          <div style={{ height: '56px' }} />
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div>NIP. {kepsekNip}</div>
        </div>

        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>{kotaTtd || 'Long Ikis'}, {defaultDocDate}</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px' }}>Pengurus Barang</div>
          <div style={{ height: '56px' }} />
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {pengurusName}
          </div>
          <div>NIP. {pengurusNip}</div>
        </div>
      </div>
    </div>
  );
}

const thStyle = {
  border: '1px solid #000000',
  padding: '4px 4px',
  fontWeight: 'bold',
  color: '#000000',
  verticalAlign: 'middle'
};

const tdStyle = {
  border: '1px solid #000000',
  padding: '4.5px 5px',
  color: '#000000',
  verticalAlign: 'middle'
};
