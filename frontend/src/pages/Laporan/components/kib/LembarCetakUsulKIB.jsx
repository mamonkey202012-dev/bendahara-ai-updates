import React from 'react';

/**
 * Komponen Lembar Cetak Resmi DAFTAR USULAN BELANJA BARANG/ASET (KIB)
 * Format presisi sesuai dokumen Kabupaten Paser - Dinas Pendidikan dan Kebudayaan
 */
export default function LembarCetakUsulKIB({
  items = [],
  tahun = "2026",
  bulan = "all",
  schoolName = "SDN 007 Long Ikis",
  kepsekName = "Mustasiuddin, S.Pd",
  kepsekNip = "198008102005021004",
  penyimpanName = "Tika Nofela, S.Pd",
  penyimpanNip = "1993112122020122020",
  tglDokumen = ""
}) {
  const totalHarga = items.reduce((sum, item) => sum + (Number(item.jumlah_harga) || 0), 0);
  const displayTahun = tahun && tahun !== 'all' ? tahun : '2026';

  // Format tanggal dokumen default
  const defaultDocDate = tglDokumen || `15 Mei ${displayTahun}`;

  // Helper format tanggal display (DD-Mon-YY)
  function formatTglDisplay(tglStr) {
    if (!tglStr) return "-";
    if (tglStr.includes("-") && tglStr.length === 10) {
      const parts = tglStr.split("-");
      const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
      const mIdx = parseInt(parts[1], 10) - 1;
      const mStr = months[mIdx] || parts[1];
      const yr = parts[0].slice(-2);
      return `${parts[2]}-${mStr}-${yr}`;
    }
    return tglStr;
  }

  return (
    <div className="lembar-cetak-usul-kib" style={{
      width: '100%',
      maxWidth: '1000px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.3',
      boxSizing: 'border-box',
      padding: '24px 28px'
    }}>
      {/* 1. Header Judul Dokumen */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{
          fontSize: '13px',
          fontWeight: 'bold',
          letterSpacing: '0.5px'
        }}>
          DAFTAR USULAN BELANJA BARANG/ASET
        </div>
        <div style={{
          fontSize: '13px',
          fontWeight: 'bold',
          letterSpacing: '0.5px',
          marginTop: '2px'
        }}>
          TAHUN ANGGARAN {displayTahun}
        </div>
      </div>

      {/* 2. Metadata Lembaga & Organisasi */}
      <div style={{ marginBottom: '16px', fontSize: '11px' }}>
        <table style={{ borderCollapse: 'collapse', width: 'auto' }}>
          <tbody>
            <tr>
              <td style={{ width: '150px', padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>Provinsi</td>
              <td style={{ width: '15px', padding: '1.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>KALIMANTAN TIMUR</td>
            </tr>
            <tr>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>Kabupaten/Kota</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Kabupaten Paser</td>
            </tr>
            <tr>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>Bidang</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Pendidikan dan Kebudayaan</td>
            </tr>
            <tr>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>Unit Organisasi</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Dinas Pendidikan dan Kebudayaan Kabupaten Paser</td>
            </tr>
            <tr>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>Sub Unit Organisasi</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>{schoolName}</td>
            </tr>
            <tr>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>UPB</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>{schoolName}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 3. Tabel Daftar Usulan Belanja Barang/Aset KIB */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '6px',
        fontSize: '10.5px'
      }}>
        <thead>
          <tr style={{ background: '#ffffff', textAlign: 'center', fontWeight: 'bold' }}>
            <th style={{ width: '30px', border: '1px solid #000000', padding: '6px 4px' }}>No</th>
            <th style={{ width: '130px', border: '1px solid #000000', padding: '6px 4px' }}>Jenis Barang/Nama Barang</th>
            <th style={{ width: '85px', border: '1px solid #000000', padding: '6px 4px' }}>Merk/Type</th>
            <th style={{ width: '70px', border: '1px solid #000000', padding: '6px 4px' }}>Bahan</th>
            <th style={{ width: '85px', border: '1px solid #000000', padding: '6px 4px' }}>Tanggal/Bulan/ Tahun Pembelian</th>
            <th style={{ width: '95px', border: '1px solid #000000', padding: '6px 4px' }}>Asal Usul</th>
            <th style={{ width: '50px', border: '1px solid #000000', padding: '6px 4px' }}>Jumlah Unit</th>
            <th style={{ width: '90px', border: '1px solid #000000', padding: '6px 4px' }}>Harga/Unit</th>
            <th style={{ width: '95px', border: '1px solid #000000', padding: '6px 4px' }}>Jumlah Harga</th>
            <th style={{ width: '90px', border: '1px solid #000000', padding: '6px 4px' }}>Foto Barang</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan="10" style={{ border: '1px solid #000000', padding: '24px', textAlign: 'center', color: '#64748b' }}>
                Belum ada data usulan belanja barang/aset untuk filter tahun {displayTahun}.
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {idx + 1}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 6px', verticalAlign: 'middle', fontWeight: '500' }}>
                  {item.nama_barang}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.merk_type || '-'}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.bahan || '-'}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {formatTglDisplay(item.tgl_pembelian)}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.asal_usul || 'Dana BOSNAS'}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.jumlah_unit || 1}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'right', verticalAlign: 'middle' }}>
                  Rp {Number(item.harga_unit || 0).toLocaleString('id-ID')}
                </td>
                <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'right', verticalAlign: 'middle', fontWeight: 'bold' }}>
                  Rp {Number(item.jumlah_harga || 0).toLocaleString('id-ID')}
                </td>
                <td style={{ border: '1px solid #000000', padding: '4px', textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.foto_barang ? (
                    <img
                      src={item.foto_barang}
                      alt={item.nama_barang}
                      style={{ maxWidth: '75px', maxHeight: '55px', objectFit: 'cover', borderRadius: '2px', border: '1px solid #e2e8f0' }}
                    />
                  ) : (
                    <div style={{
                      width: '70px',
                      height: '45px',
                      border: '1px dashed #94a3b8',
                      margin: '0 auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '9px',
                      color: '#94a3b8'
                    }}>
                      (Foto)
                    </div>
                  )}
                </td>
              </tr>
            ))
          )}

          {/* Baris Total */}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan="8" style={{ border: '1px solid #000000', padding: '6px 8px', textAlign: 'center' }}>
              Total
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'right' }}>
              Rp {totalHarga.toLocaleString('id-ID')}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 4px' }}></td>
          </tr>
        </tbody>
      </table>

      {/* 4. Blok Tanda Tangan */}
      <div style={{
        marginTop: '36px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        pageBreakInside: 'avoid'
      }}>
        {/* Kiri: Mengetahui Kepala Sekolah */}
        <div style={{ width: '280px', textAlign: 'center' }}>
          <div>Mengetahui</div>
          <div style={{ fontWeight: 'bold', marginTop: '1px' }}>Kepala Sekolah</div>
          <div style={{ height: '65px' }}></div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {items[0]?.nama_kepsek || kepsekName}
          </div>
          <div style={{ fontSize: '10.5px' }}>
            NIP. {items[0]?.nip_kepsek || kepsekNip}
          </div>
        </div>

        {/* Kanan: Penyimpan Barang */}
        <div style={{ width: '280px', textAlign: 'center' }}>
          <div>Long Ikis, {defaultDocDate}</div>
          <div style={{ fontWeight: 'bold', marginTop: '1px' }}>Penyimpan Barang</div>
          <div style={{ height: '65px' }}></div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {items[0]?.nama_penyimpan || penyimpanName}
          </div>
          <div style={{ fontSize: '10.5px' }}>
            NIP. {items[0]?.nip_penyimpan || penyimpanNip}
          </div>
        </div>
      </div>
    </div>
  );
}
