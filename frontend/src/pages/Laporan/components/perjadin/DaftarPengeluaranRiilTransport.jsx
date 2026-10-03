import React from 'react';
import { formatRupiah } from '../../../../services/api';
import { formatNomorSurat } from '../laporanConstants';

/**
 * Dokumen 6: DAFTAR PENGELUARAN RIIL Perjalanan Dinas
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function DaftarPengeluaranRiilTransport({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pelakuNip = formData.nip_pelaku || "198001012010011001";
  const tujuan = formData.tempat_tujuan || "Tana Paser";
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

  return (
    <div className="doc-pengeluaran-riil" style={{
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
          DAFTAR PENGELUARAN RIIL
        </div>
        <div style={{ fontSize: '11px', marginTop: '6px' }}>
          Berdasarkan SPPD Tanggal Nomor: {nomorSpt}, dengan ini menyatakan dengan sesungguhnya:
        </div>
      </div>

      {/* Tabel Biaya Riil */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '20px',
        fontSize: '11.5px'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc' }}>
            <th style={{ width: '45px', border: '1px solid #000000', padding: '6px', textAlign: 'center' }}>NO</th>
            <th style={{ border: '1px solid #000000', padding: '6px', textAlign: 'left' }}>URAIAN</th>
            <th style={{ width: '160px', border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>JUMLAH</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #000000', padding: '8px 6px', textAlign: 'center' }}>1</td>
            <td style={{ border: '1px solid #000000', padding: '8px 6px' }}>
              Uang Transport dari {schoolName} ke {tujuan}
            </td>
            <td style={{ border: '1px solid #000000', padding: '8px 6px', textAlign: 'right' }}>
              Rp {nominal.toLocaleString('id-ID')}
            </td>
          </tr>
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>
              Jumlah :
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px', textAlign: 'right' }}>
              Rp {nominal.toLocaleString('id-ID')}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Klausul Tanggung Jawab */}
      <div style={{ fontSize: '11.5px', textAlign: 'justify', lineHeight: '1.5', marginBottom: '50px' }}>
        Badan pengeluaran riil tersebut di atas dikeluarkan atas penugasan dan apabila terdapat kelebihan, kami bersedia menyetorkan ke Kas Daerah.
      </div>

      {/* 2 Kolom Tanda Tangan */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '40px' }}>
        {/* Kiri: Mengetahui Kepala Sekolah */}
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Mengetahui/Menyetujui,</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '60px' }}>
            Kepala Sekolah
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div style={{ fontSize: '11px' }}>
            NIP. {kepsekNip}
          </div>
        </div>

        {/* Kanan: Yang Melakukan Perjalanan Dinas */}
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Long Ikis, {tripDate}</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '60px' }}>
            Yang Melakukan Perjalanan Dinas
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
