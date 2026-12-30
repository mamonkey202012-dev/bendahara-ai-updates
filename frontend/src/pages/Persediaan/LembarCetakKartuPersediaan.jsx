import React from 'react';

const fmtRpValue = (val) => {
  const num = Math.round(Number(val) || 0);
  if (num === 0) return '-';
  return num.toLocaleString('id-ID');
};

/**
 * Merender satu blok KARTU PERSEDIAAN BARANG persis sesuai lampiran standar sekolah:
 * - Judul: KARTU PERSEDIAAN BARANG
 * - Subjudul: [Kategori Barang / Nama Rekening]
 * - Identitas: Nama Sekolah, Gudang, Nama Barang, Satuan (kiri) | Merk, Spesifikasi (kanan)
 * - Tabel 15 kolom:
 *   No Urut | MASUK (Tanggal, No. Bukti Penerimaan, Volume, Harga Satuan, Jumlah)
 *           | KELUAR (Tanggal, No. Bukti Pengeluaran, Penggunaan, Volume, Harga Satuan, Jumlah)
 *           | SISA/SALDO (Volume, Harga Satuan, Jumlah)
 * - Baris JUMLAH dengan sisa volume, harga satuan, dan sisa nilai saldo.
 */
export function KartuPersediaanSingle({
  card,
  schoolName = 'SD NEGERI 007 LONG IKIS'
}) {
  if (!card) return null;

  const {
    kategori_barang = '',
    gudang = 'Gudang Sekolah',
    nama_barang = '',
    satuan_barang = 'Pcs',
    merk = '',
    spesifikasi_barang = '-',
    entries = []
  } = card;

  // Hitung saldo berjalan per baris
  let runningVol = 0;
  let lastHarga = 0;
  const computedRows = entries.map((row) => {
    const volMasuk = Number(row.masuk_volume) || 0;
    const hrgMasuk = Number(row.masuk_harga) || 0;
    const jmlMasuk = row.masuk_jumlah !== undefined ? Number(row.masuk_jumlah) : volMasuk * hrgMasuk;

    const volKeluar = Number(row.keluar_volume) || 0;
    const hrgKeluar = Number(row.keluar_harga) || hrgMasuk;
    const jmlKeluar = row.keluar_jumlah !== undefined ? Number(row.keluar_jumlah) : volKeluar * hrgKeluar;

    const unitPrice = hrgMasuk || hrgKeluar || lastHarga;
    if (unitPrice > 0) lastHarga = unitPrice;

    runningVol = runningVol + volMasuk - volKeluar;
    const sisaVol = Math.max(0, runningVol);
    const sisaJml = sisaVol * unitPrice;

    return {
      ...row,
      masuk_volume: volMasuk,
      masuk_harga: hrgMasuk,
      masuk_jumlah: jmlMasuk,
      keluar_volume: volKeluar,
      keluar_harga: hrgKeluar,
      keluar_jumlah: jmlKeluar,
      sisa_volume: sisaVol,
      sisa_harga: unitPrice,
      sisa_jumlah: sisaJml
    };
  });

  const finalRow = computedRows.length > 0 ? computedRows[computedRows.length - 1] : null;
  const finalSisaVol = finalRow ? finalRow.sisa_volume : 0;
  const finalHarga = finalRow ? finalRow.sisa_harga : 0;
  const finalSisaJml = finalRow ? finalRow.sisa_jumlah : 0;

  return (
    <div
      className="kartu-persediaan-block"
      style={{
        width: '100%',
        background: '#ffffff',
        color: '#000000',
        fontFamily: 'Calibri, Arial, "Helvetica Neue", Helvetica, sans-serif',
        fontSize: '10px',
        lineHeight: '1.3',
        marginBottom: '26px',
        pageBreakInside: 'avoid',
        breakInside: 'avoid'
      }}
    >
      {/* Judul Kartu */}
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <div style={{ fontSize: '13.5px', fontWeight: 'bold', letterSpacing: '0.4px' }}>
          KARTU PERSEDIAAN BARANG
        </div>
        <div style={{ fontSize: '11.5px', fontWeight: 'bold', marginTop: '1px' }}>
          {kategori_barang || 'Belanja Barang Habis Pakai'}
        </div>
      </div>

      {/* Identitas Sekolah, Gudang, Barang, Satuan, Merk, Spesifikasi */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginBottom: '8px',
          fontSize: '10.5px'
        }}
      >
        <tbody>
          <tr>
            <td style={{ width: '98px', fontWeight: 'bold', padding: '1px 0' }}>Nama Sekolah</td>
            <td style={{ width: '12px', textAlign: 'center', fontWeight: 'bold' }}>:</td>
            <td style={{ fontWeight: 'bold' }}>{(schoolName || 'SD NEGERI 007 LONG IKIS').toUpperCase()}</td>
            <td style={{ width: '80px' }}></td>
            <td style={{ width: '12px' }}></td>
            <td style={{ width: '180px' }}></td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', padding: '1px 0', paddingTop: '6px' }}>Gudang</td>
            <td style={{ textAlign: 'center', fontWeight: 'bold', paddingTop: '6px' }}>:</td>
            <td style={{ paddingTop: '6px' }}>{gudang || ''}</td>
            <td style={{ paddingTop: '6px' }}></td>
            <td style={{ paddingTop: '6px' }}></td>
            <td style={{ paddingTop: '6px' }}></td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', padding: '1px 0' }}>Nama Barang</td>
            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>:</td>
            <td style={{ fontWeight: 600 }}>{nama_barang}</td>
            <td style={{ fontWeight: 'bold', padding: '1px 0' }}>Merk</td>
            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>:</td>
            <td>{merk || '-'}</td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', padding: '1px 0' }}>Satuan</td>
            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>:</td>
            <td style={{ fontWeight: 600 }}>{satuan_barang || 'Pcs'}</td>
            <td style={{ fontWeight: 'bold', padding: '1px 0' }}>Spesifikasi</td>
            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>:</td>
            <td>{spesifikasi_barang || '-'}</td>
          </tr>
        </tbody>
      </table>

      {/* Tabel Kartu Persediaan 15 Kolom */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1.5px solid #000000',
          fontSize: '9.3px'
        }}
      >
        <thead>
          <tr style={{ textAlign: 'center', fontWeight: 'bold' }}>
            <th rowSpan={2} style={{ ...kThStyle, width: '32px' }}>
              No<br />Urut
            </th>
            <th colSpan={5} style={kThStyle}>MASUK</th>
            <th colSpan={6} style={kThStyle}>KELUAR</th>
            <th colSpan={3} style={kThStyle}>SISA/SALDO</th>
          </tr>
          <tr style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '8.8px' }}>
            {/* MASUK */}
            <th style={{ ...kThStyle, width: '58px' }}>TANGGAL</th>
            <th style={{ ...kThStyle, width: '112px' }}>No. Bukti Penerimaan</th>
            <th style={{ ...kThStyle, width: '40px' }}>VOLUME</th>
            <th style={{ ...kThStyle, width: '68px' }}>HARGA<br />SATUAN</th>
            <th style={{ ...kThStyle, width: '74px' }}>JUMLAH</th>
            {/* KELUAR */}
            <th style={{ ...kThStyle, width: '58px' }}>TANGGAL</th>
            <th style={{ ...kThStyle, width: '112px' }}>No. Bukti Pengeluaran</th>
            <th style={{ ...kThStyle, width: '78px' }}>Penggunaan</th>
            <th style={{ ...kThStyle, width: '40px' }}>VOLUME</th>
            <th style={{ ...kThStyle, width: '68px' }}>HARGA<br />SATUAN</th>
            <th style={{ ...kThStyle, width: '74px' }}>JUMLAH</th>
            {/* SISA/SALDO */}
            <th style={{ ...kThStyle, width: '42px' }}>VOLUME</th>
            <th style={{ ...kThStyle, width: '68px' }}>HARGA<br />SATUAN</th>
            <th style={{ ...kThStyle, width: '74px' }}>JUMLAH</th>
          </tr>
        </thead>
        <tbody>
          {computedRows.map((row, idx) => (
            <tr key={idx}>
              <td style={{ ...kTdStyle, textAlign: 'center' }}>{idx + 1}</td>

              {/* MASUK */}
              <td style={{ ...kTdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>
                {row.masuk_tanggal || ''}
              </td>
              <td style={{ ...kTdStyle, textAlign: 'center', wordBreak: 'break-word', fontSize: '8.8px' }}>
                {row.masuk_no_bukti || ''}
              </td>
              <td style={{ ...kTdStyle, textAlign: 'center', fontWeight: 600 }}>
                {row.masuk_volume > 0 ? row.masuk_volume : ''}
              </td>
              <td style={{ ...kTdStyle, whiteSpace: 'nowrap' }}>
                {row.masuk_volume > 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                    <span>Rp</span>
                    <span>{fmtRpValue(row.masuk_harga)}</span>
                  </div>
                ) : ''}
              </td>
              <td style={{ ...kTdStyle, whiteSpace: 'nowrap' }}>
                {row.masuk_volume > 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                    <span>Rp</span>
                    <span>{fmtRpValue(row.masuk_jumlah)}</span>
                  </div>
                ) : ''}
              </td>

              {/* KELUAR */}
              <td style={{ ...kTdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>
                {row.keluar_volume > 0 ? (row.keluar_tanggal || '') : ''}
              </td>
              <td style={{ ...kTdStyle, textAlign: 'center', wordBreak: 'break-word', fontSize: '8.8px' }}>
                {row.keluar_volume > 0 ? (row.keluar_no_bukti || '') : ''}
              </td>
              <td style={{ ...kTdStyle, textAlign: 'center', wordBreak: 'break-word' }}>
                {row.keluar_volume > 0 ? (row.penggunaan || 'Operasional Sekolah') : ''}
              </td>
              <td style={{ ...kTdStyle, textAlign: 'center', fontWeight: 600 }}>
                {row.keluar_volume > 0 ? row.keluar_volume : ''}
              </td>
              <td style={{ ...kTdStyle, whiteSpace: 'nowrap' }}>
                {row.keluar_volume > 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                    <span>Rp</span>
                    <span>{fmtRpValue(row.keluar_harga)}</span>
                  </div>
                ) : ''}
              </td>
              <td style={{ ...kTdStyle, whiteSpace: 'nowrap' }}>
                {row.keluar_volume > 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                    <span>Rp</span>
                    <span>{fmtRpValue(row.keluar_jumlah)}</span>
                  </div>
                ) : ''}
              </td>

              {/* SISA/SALDO */}
              <td style={{ ...kTdStyle, textAlign: 'center', fontWeight: 600 }}>
                {row.sisa_volume}
              </td>
              <td style={{ ...kTdStyle, whiteSpace: 'nowrap' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                  <span>Rp</span>
                  <span>{fmtRpValue(row.sisa_harga)}</span>
                </div>
              </td>
              <td style={{ ...kTdStyle, whiteSpace: 'nowrap', fontWeight: 600 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                  <span>Rp</span>
                  <span>{fmtRpValue(row.sisa_jumlah)}</span>
                </div>
              </td>
            </tr>
          ))}

          {/* Baris kosong standar seperti formulir resmi */}
          <tr>
            {Array.from({ length: 15 }).map((_, i) => (
              <td key={i} style={{ ...kTdStyle, height: '20px' }}>&nbsp;</td>
            ))}
          </tr>

          {/* Baris JUMLAH */}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan={12} style={{ ...kTdStyle, textAlign: 'center', padding: '6px 4px', letterSpacing: '0.4px' }}>
              JUMLAH
            </td>
            <td style={{ ...kTdStyle, textAlign: 'center', fontWeight: 'bold' }}>
              {finalSisaVol}
            </td>
            <td style={{ ...kTdStyle, whiteSpace: 'nowrap', fontWeight: 'bold' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                <span>Rp</span>
                <span>{fmtRpValue(finalHarga)}</span>
              </div>
            </td>
            <td style={{ ...kTdStyle, whiteSpace: 'nowrap', fontWeight: 'bold' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3px' }}>
                <span>Rp</span>
                <span>{fmtRpValue(finalSisaJml)}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/**
 * Wrapper cetak satu atau banyak Kartu Persediaan Barang (otomatis 2 kartu per halaman landscape)
 * lengkap dengan opsi blok tanda tangan di bagian bawah.
 */
export default function LembarCetakKartuPersediaan({
  cards = [],
  schoolName = 'SD NEGERI 007 LONG IKIS',
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '198008102005021004',
  pengurusName = 'Tika Nofela, S.Pd',
  pengurusNip = '1993112122020122020',
  tglDokumen = '',
  tahun = '2026',
  showSignature = true,
  kotaTtd = 'Long Ikis',
  defaultGudang = 'Gudang Sekolah'
}) {
  const displayTahun = tahun && tahun !== 'all' ? tahun : '2026';
  const defaultDocDate = tglDokumen || `31 Desember ${displayTahun}`;

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '1080px',
        margin: '0 auto',
        background: '#ffffff',
        color: '#000000',
        padding: '12px 16px',
        boxSizing: 'border-box'
      }}
    >
      {cards.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px', color: '#475569' }}>
          Belum ada data Kartu Persediaan Barang untuk dicetak.
        </div>
      ) : (
        cards.map((card, idx) => (
          <React.Fragment key={card.key || idx}>
            <KartuPersediaanSingle card={{ ...card, gudang: card.gudang || defaultGudang }} schoolName={schoolName} />
            {/* Pisahkan halaman setiap 2 kartu persediaan agar pas A4 Landscape seperti contoh */}
            {idx > 0 && idx % 2 === 1 && idx < cards.length - 1 && (
              <div className="print-page-break" style={{ margin: '10px 0' }} />
            )}
          </React.Fragment>
        ))
      )}

      {showSignature && cards.length > 0 && (
        <div
          style={{
            marginTop: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            padding: '0 32px',
            pageBreakInside: 'avoid',
            breakInside: 'avoid',
            fontFamily: 'Calibri, Arial, sans-serif',
            fontSize: '10.5px',
            color: '#000000'
          }}
        >
          <div style={{ width: '250px', textAlign: 'center' }}>
            <div>Mengetahui,</div>
            <div style={{ fontWeight: 'bold', marginTop: '2px' }}>Kepala Sekolah</div>
            <div style={{ height: '52px' }} />
            <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{kepsekName}</div>
            <div>NIP. {kepsekNip}</div>
          </div>

          <div style={{ width: '250px', textAlign: 'center' }}>
            <div>{kotaTtd || 'Long Ikis'}, {defaultDocDate}</div>
            <div style={{ fontWeight: 'bold', marginTop: '2px' }}>Pengurus Barang</div>
            <div style={{ height: '52px' }} />
            <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{pengurusName}</div>
            <div>NIP. {pengurusNip}</div>
          </div>
        </div>
      )}
    </div>
  );
}

const kThStyle = {
  border: '1px solid #000000',
  padding: '4px 3px',
  fontWeight: 'bold',
  color: '#000000',
  verticalAlign: 'middle'
};

const kTdStyle = {
  border: '1px solid #000000',
  padding: '4px 4px',
  color: '#000000',
  verticalAlign: 'middle'
};
