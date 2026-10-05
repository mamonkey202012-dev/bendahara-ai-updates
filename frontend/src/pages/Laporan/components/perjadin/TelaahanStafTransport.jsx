import React from 'react';

/**
 * Dokumen 2: TELAAHAN STAF (Perjalanan Dinas BOS)
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function TelaahanStafTransport({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pelakuNip = formData.nip_pelaku || "198001012010011001";
  const pelakuJabatan = formData.jabatan_pelaku || "Guru Kelas / Pegawai";
  const tujuan = formData.tempat_tujuan || "Tana Paser";
  const jabatanTujuan = formData.jabatan_tujuan || "Ketua KKKS Kecamatan Long Ikis";

  // Parse trip date & maksud
  let tripDate = tripData?.tgl_berangkat || "06/05/2026";
  let tripMaksud = tripData?.maksud_perjalanan || tripData?.maksud || null;
  if (!tripData) {
    try {
      if (formData.trips_json) {
        const parsed = JSON.parse(formData.trips_json);
        if (Array.isArray(parsed) && parsed[0]) {
          if (parsed[0].tgl_berangkat) tripDate = parsed[0].tgl_berangkat;
          if (parsed[0].maksud_perjalanan) tripMaksud = parsed[0].maksud_perjalanan;
        }
      }
    } catch (e) {}
  }
  const maksud = tripMaksud || formData.maksud_perjadin || voucher.uraian || "Biaya Transportasi Perjalanan Dinas";

  return (
    <div className="doc-telaahan-staf" style={{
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
        marginBottom: '16px'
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

      {/* Meta Header Memo */}
      <div style={{ marginBottom: '18px', fontSize: '12px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '110px', padding: '2px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Kepada</td>
              <td style={{ width: '15px', padding: '2px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top' }}>{jabatanTujuan}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Dari</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top' }}>{pelakuName}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Tanggal</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top' }}>{tripDate}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Hal</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '2px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Permohonan Surat Tugas dan SPPD</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Garis Pembatas Halus */}
      <div style={{ borderBottom: '1px solid #000000', marginBottom: '18px' }}></div>

      {/* Judul Dokumen */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <span style={{
          fontSize: '13.5px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          letterSpacing: '0.5px'
        }}>
          TELAAHAN STAF
        </span>
      </div>

      {/* Isi Telaahan Staf */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'justify' }}>
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>I. Persoalan :</div>
          <div style={{ paddingLeft: '16px' }}>
            Perjalanan dinas dilakukan untuk melaksanakan tugas bagi kepentingan sekolah dengan prinsip efektif dan efisien.
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>II. Pra Anggapan :</div>
          <div style={{ paddingLeft: '16px' }}>
            Melaksanakan perjalanan dinas dalam rangka {maksud}.
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>III. Analisis :</div>
          <div style={{ paddingLeft: '16px' }}>
            Melaksanakan perjalanan dinas pada tanggal {tripDate} di {tujuan}.
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>IV. Kesimpulan :</div>
          <div style={{ paddingLeft: '16px' }}>
            1. Personil: {pelakuName} / NIP. {pelakuNip} / {pelakuJabatan}
          </div>
          <div style={{ paddingLeft: '16px' }}>
            2. Pembebanan anggaran pada kegiatan BOS.
          </div>
        </div>
      </div>

      {/* Blok Tanda Tangan */}
      <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Long Ikis, {tripDate}</div>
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
