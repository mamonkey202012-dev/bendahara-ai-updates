import React from 'react';
import { formatNomorSurat } from '../laporanConstants';

/**
 * Dokumen 3: SURAT PERINTAH TUGAS (SPT) Perjalanan Dinas
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function SuratPerintahTugasTransport({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pelakuNip = formData.nip_pelaku || "198001012010011001";
  const pangkatGol = formData.pangkat_gol || "Penata Muda / III/a";
  const pelakuJabatan = formData.jabatan_pelaku || "Guru Kelas / Pegawai";
  const tujuan = formData.tempat_tujuan || "Tana Paser";

  // Parse trip date & maksud
  let tglBerangkat = tripData?.tgl_berangkat || "06/05/2026";
  let tglKembali = tripData?.tgl_kembali || "06/05/2026";
  let tripMaksud = tripData?.maksud_perjalanan || tripData?.maksud || null;
  if (!tripData) {
    try {
      if (formData.trips_json) {
        const parsed = JSON.parse(formData.trips_json);
        if (Array.isArray(parsed) && parsed[0]) {
          tglBerangkat = parsed[0].tgl_berangkat || tglBerangkat;
          tglKembali = parsed[0].tgl_kembali || tglKembali;
          if (parsed[0].maksud_perjalanan) tripMaksud = parsed[0].maksud_perjalanan;
        }
      }
    } catch (e) {}
  }
  const maksud = tripMaksud || formData.maksud_perjadin || voucher.uraian || "Biaya Transportasi Perjalanan Dinas";

  // Generate Nomor SPT Otomatis dari nomor bukti
  const nomorSpt = formatNomorSurat(voucher, 'SPT', formData.nomor_spt);

  return (
    <div className="doc-spt-transport" style={{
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
      {/* Kop Surat Sekolah */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '10px',
        borderBottom: '2px solid #000000',
        marginBottom: '20px'
      }}>
        <div style={{ width: '64px', display: 'flex', justifyContent: 'center' }}>
          <img
            src="/logo-paser.png"
            alt="Logo Paser"
            style={{ width: '52px', height: 'auto', maxHeight: '64px', objectFit: 'contain' }}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </div>
        <div style={{ flex: 1, textAlign: 'center', paddingLeft: '8px', paddingRight: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase' }}>
            PEMERINTAH KABUPATEN PASER
          </div>
          <div style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase' }}>
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div style={{ fontSize: '15px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {schoolName.toUpperCase()}
          </div>
          <div style={{ fontSize: '10px', color: '#333333', marginTop: '2px' }}>
            Alamat: JL. Desa Muara Adang RT 002 Kec. Long Ikis, Kab. Paser
          </div>
        </div>
      </div>

      {/* Judul Dokumen & Nomor */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{
          fontSize: '13.5px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          letterSpacing: '0.5px'
        }}>
          SURAT PERINTAH TUGAS
        </div>
        <div style={{ fontSize: '11.5px', fontWeight: 'bold', marginTop: '4px' }}>
          NOMOR: {nomorSpt}
        </div>
      </div>

      {/* Dasar Perintah */}
      <div style={{ marginBottom: '16px', display: 'flex' }}>
        <div style={{ width: '130px', fontWeight: 'bold' }}>DASAR</div>
        <div style={{ width: '15px' }}>:</div>
        <div style={{ flex: 1 }}>Surat perintah perjalanan tanggal {tglBerangkat}</div>
      </div>

      {/* Memerintahkan */}
      <div style={{ textAlign: 'center', fontWeight: 'bold', margin: '20px 0 16px 0', letterSpacing: '0.5px' }}>
        MEMERINTAHKAN
      </div>

      {/* Kepada & Rincian Personil */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>KEPADA :</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginLeft: '20px' }}>
          <tbody>
            <tr>
              <td style={{ width: '140px', padding: '3px 0', fontWeight: 'bold' }}>NAMA</td>
              <td style={{ width: '15px', padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{pelakuName}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>NIP</td>
              <td style={{ padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{pelakuNip}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>PANGKAT/GOL</td>
              <td style={{ padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{pangkatGol}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>JABATAN</td>
              <td style={{ padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{pelakuJabatan}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Rincian Tugas */}
      <div style={{ marginTop: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '130px', padding: '3px 0', fontWeight: 'bold' }}>UNTUK</td>
              <td style={{ width: '15px', padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{maksud}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>TUJUAN</td>
              <td style={{ padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{tujuan}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>BERANGKAT</td>
              <td style={{ padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{tglBerangkat}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>KEMBALI</td>
              <td style={{ padding: '3px 0' }}>:</td>
              <td style={{ padding: '3px 0' }}>{tglKembali}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Blok Tanda Tangan */}
      <div style={{ marginTop: '60px', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Long Ikis, {tglBerangkat}</div>
          <div style={{ fontWeight: 'bold', marginTop: '2px', marginBottom: '60px' }}>
            Kepala Sekolah,
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div style={{ fontSize: '11px' }}>
            NIP. {kepsekNip}
          </div>
        </div>
      </div>
    </div>
  );
}
