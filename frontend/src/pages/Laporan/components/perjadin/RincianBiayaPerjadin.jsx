import React from 'react';
import { formatNomorSurat } from '../laporanConstants';

/**
 * Dokumen 7: RINCIAN BIAYA PERJALANAN DINAS
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function RincianBiayaPerjadin({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null
}) {
  const bendaharaName = formData.nama_bendahara || "Rahmat Sutanto, S.Pd";
  const bendaharaNip = formData.nip_bendahara || "199101032020121013";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pelakuNip = formData.nip_pelaku || "198001012010011001";
  const nomorSpt = formatNomorSurat(voucher, 'SPT', formData.nomor_spt);

  // Parse trip date & total
  let tripDate = tripData?.tgl_berangkat || "06/05/2026";
  let nominal = tripData ? (Number(tripData.nominal) || 0) : (Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000);
  if (!tripData) {
    try {
      if (formData.trips_json) {
        const parsed = JSON.parse(formData.trips_json);
        if (Array.isArray(parsed) && parsed.length > 0) {
          tripDate = parsed[0].tgl_berangkat || tripDate;
          const sum = parsed.reduce((acc, t) => acc + (parseInt(t.nominal, 10) || 0), 0);
          if (sum > 0) nominal = sum;
        }
      }
    } catch (e) {}
  }

  // Terbilang helper
  function terbilang(n) {
    const angka = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
    n = Math.floor(Math.abs(Number(n))) || 0;
    if (n < 12) return angka[n];
    if (n < 20) return terbilang(n - 10) + " belas";
    if (n < 100) return terbilang(Math.floor(n / 10)) + " puluh " + angka[n % 10];
    if (n < 200) return "seratus " + terbilang(n - 100);
    if (n < 1000) return terbilang(Math.floor(n / 100)) + " ratus " + terbilang(n % 100);
    if (n < 2000) return "seribu " + terbilang(n - 1000);
    if (n < 1000000) return terbilang(Math.floor(n / 1000)) + " ribu " + terbilang(n % 1000);
    if (n < 1000000000) return terbilang(Math.floor(n / 1000000)) + " juta " + terbilang(n % 1000000);
    return terbilang(Math.floor(n / 1000000000)) + " milyar " + terbilang(n % 1000000000);
  }

  const terbilangStr = `${terbilang(nominal).replace(/\s+/g, ' ').trim()} rupiah`;

  return (
    <div className="doc-rincian-biaya-perjadin" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '12px',
      lineHeight: '1.45',
      boxSizing: 'border-box',
      padding: '30px 40px',
      pageBreakAfter: 'always'
    }}>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '13.5px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
          RINCIAN BIAYA PERJALANAN DINAS
        </div>
        <div style={{ fontSize: '11px', marginTop: '6px' }}>
          Lampiran SPPD Nomor : {nomorSpt} | Tanggal: {tripDate}
        </div>
      </div>

      {/* Tabel Rincian Biaya */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '16px',
        fontSize: '11.5px'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc' }}>
            <th style={{ width: '45px', border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>NO</th>
            <th style={{ border: '1px solid #000000', padding: '6px', textAlign: 'left' }}>RINCIAN BIAYA</th>
            <th style={{ width: '150px', border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>JUMLAH</th>
            <th style={{ width: '80px', border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>KET</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>1</td>
            <td style={{ border: '1px solid #000000', padding: '6px' }}>Uang Harian 1 hari</td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>Rp 0</td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>-</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>2</td>
            <td style={{ border: '1px solid #000000', padding: '6px' }}>Biaya Penginapan</td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>-</td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>-</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>3</td>
            <td style={{ border: '1px solid #000000', padding: '6px' }}>Biaya Pengeluaran Riil</td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>
              Rp {nominal.toLocaleString('id-ID')}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>-</td>
          </tr>
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>
              Jumlah :
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>
              Rp {nominal.toLocaleString('id-ID')}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px' }}></td>
          </tr>
        </tbody>
      </table>

      {/* Box Terbilang */}
      <div style={{
        border: '1px solid #000000',
        padding: '8px 12px',
        fontSize: '11.5px',
        marginBottom: '60px'
      }}>
        Terbilang: <span style={{ fontStyle: 'italic', fontWeight: 'bold' }}>{terbilangStr}</span>
      </div>

      {/* 2 Kolom Tanda Tangan */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        {/* Kiri: Bendahara */}
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Telah dibayar sejumlah</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '60px' }}>
            Bendahara BOSNAS
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {bendaharaName}
          </div>
          <div style={{ fontSize: '11px' }}>
            NIP. {bendaharaNip}
          </div>
        </div>

        {/* Kanan: Yang Menerima */}
        <div style={{ width: '280px', textAlign: 'center' }}>
          <div>Long Ikis, {tripDate}</div>
          <div>Telah Menerima Jumlah Uang Sebesar</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '60px' }}>
            Yang Menerima
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {pelakuName}
          </div>
          <div style={{ fontSize: '11px' }}>
            {pelakuNip}
          </div>
        </div>
      </div>
    </div>
  );
}
