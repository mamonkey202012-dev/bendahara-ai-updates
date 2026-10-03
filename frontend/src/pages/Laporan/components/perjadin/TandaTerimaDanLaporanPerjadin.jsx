import React from 'react';

/**
 * Dokumen 8: DAFTAR TANDA TERIMA & LAPORAN PERJALANAN DINAS
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function TandaTerimaDanLaporanPerjadin({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null,
  tripsList = null
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pelakuNip = formData.nip_pelaku || "198001012010011001";
  const pangkatGol = formData.pangkat_gol || "Penata Muda / III/a";
  const pelakuJabatan = formData.jabatan_pelaku || "Guru Kelas / Pegawai";
  const maksud = formData.maksud_perjadin || voucher.uraian || "Biaya Transportasi Perjalanan Dinas";
  const tujuan = formData.tempat_tujuan || "Tana Paser";

  // Parse trips list
  let trips = tripsList;
  if (!trips) {
    if (tripData) {
      trips = [tripData];
    } else {
      try {
        if (formData.trips_json) {
          const parsed = JSON.parse(formData.trips_json);
          if (Array.isArray(parsed) && parsed.length > 0) {
            trips = parsed.filter(t => t.aktif !== false);
          }
        }
      } catch (e) {}
    }
  }

  if (!trips || trips.length === 0) {
    const defaultDate = "06/05/2026";
    const defaultNominal = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000;
    trips = [{ tgl_berangkat: defaultDate, tgl_kembali: defaultDate, nominal: defaultNominal }];
  }

  const tripDate = tripData?.tgl_berangkat || trips[0]?.tgl_berangkat || "06/05/2026";
  const totalNominal = trips.reduce((sum, t) => sum + (parseInt(t.nominal, 10) || 0), 0) || Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000;

  return (
    <div className="doc-tanda-terima-laporan" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.4',
      boxSizing: 'border-box',
      padding: '24px 32px',
      pageBreakAfter: 'always'
    }}>
      {/* 1. DAFTAR TANDA TERIMA */}
      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <div style={{ fontSize: '13px', fontWeight: 'bold' }}>DAFTAR TANDA TERIMA</div>
        <div style={{ fontSize: '11px', fontWeight: 'bold' }}>
          BELANJA PERJALANAN DINAS - {schoolName.toUpperCase()}
        </div>
      </div>

      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '20px',
        fontSize: '10.5px'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc' }}>
            <th style={{ width: '30px', border: '1px solid #000000', padding: '5px', textAlign: 'center' }}>NO</th>
            <th style={{ width: '180px', border: '1px solid #000000', padding: '5px', textAlign: 'left' }}>NAMA / NIP</th>
            <th style={{ width: '100px', border: '1px solid #000000', padding: '5px', textAlign: 'left' }}>PANGKAT GOL</th>
            <th style={{ width: '85px', border: '1px solid #000000', padding: '5px', textAlign: 'center' }}>TANGGAL</th>
            <th style={{ width: '90px', border: '1px solid #000000', padding: '5px', textAlign: 'left' }}>TUJUAN</th>
            <th style={{ width: '110px', border: '1px solid #000000', padding: '5px', textAlign: 'right' }}>JUMLAH</th>
            <th style={{ width: '70px', border: '1px solid #000000', padding: '5px', textAlign: 'center' }}>TTD</th>
          </tr>
        </thead>
        <tbody>
          {trips.map((trip, idx) => (
            <tr key={trip.id || idx}>
              <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center' }}>{idx + 1}</td>
              <td style={{ border: '1px solid #000000', padding: '6px 4px' }}>
                <div style={{ fontWeight: 'bold' }}>{pelakuName}</div>
                <div style={{ fontSize: '9.5px', color: '#333' }}>{pelakuNip}</div>
              </td>
              <td style={{ border: '1px solid #000000', padding: '6px 4px' }}>
                {pangkatGol}
              </td>
              <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center', fontSize: '9.5px' }}>
                {trip.tgl_berangkat || '-'}
              </td>
              <td style={{ border: '1px solid #000000', padding: '6px 4px' }}>
                {tujuan}
              </td>
              <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'right', fontWeight: 'bold', color: '#1d4ed8' }}>
                Rp {(Number(trip.nominal) || 0).toLocaleString('id-ID')}
              </td>
              <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center' }}>
                {idx + 1}. ......
              </td>
            </tr>
          ))}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan="5" style={{ border: '1px solid #000000', padding: '5px', textAlign: 'right' }}>
              TOTAL KESELURUHAN :
            </td>
            <td style={{ border: '1px solid #000000', padding: '5px', textAlign: 'right', color: '#1d4ed8' }}>
              Rp {totalNominal.toLocaleString('id-ID')}
            </td>
            <td style={{ border: '1px solid #000000', padding: '5px' }}></td>
          </tr>
        </tbody>
      </table>

      {/* 2. LAPORAN PERJALANAN DINAS */}
      <div style={{ textAlign: 'center', margin: '20px 0 14px 0' }}>
        <span style={{ fontSize: '12.5px', fontWeight: 'bold', textDecoration: 'underline' }}>
          LAPORAN PERJALANAN DINAS
        </span>
      </div>

      <div style={{ marginLeft: '10px', marginBottom: '35px', fontSize: '11px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '140px', padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>A. Dasar</td>
              <td style={{ width: '15px', padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>Surat Tugas Perjalanan Dinas</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>B. Pelaksana</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>{pelakuJabatan} / {pelakuName}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>C. Tujuan</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>{tujuan}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>D. Maksud</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>{maksud}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>E. Kesimpulan</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>Telah melaksanakan kegiatan dengan tertib dan lancar.</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 2 Kolom Tanda Tangan */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        {/* Kiri: Kepala Sekolah */}
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Mengetahui,</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '50px' }}>
            Kepala Sekolah
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div style={{ fontSize: '10px' }}>
            NIP. {kepsekNip}
          </div>
        </div>

        {/* Kanan: Yang Melaksanakan */}
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Long Ikis, {tripDate}</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '50px' }}>
            Yang Melaksanakan,
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {pelakuName}
          </div>
          <div style={{ fontSize: '10px' }}>
            {pelakuNip}
          </div>
        </div>
      </div>
    </div>
  );
}
