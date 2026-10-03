import React from 'react';

/**
 * Dokumen 5: SURAT PERJALANAN DINAS HALAMAN 2 (VISUM SPPD)
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function SuratPerjalananDinasHal2Visum({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const tujuan = formData.tempat_tujuan || "Tana Paser";
  const jabatanTujuan = formData.jabatan_tujuan || "Ketua KKKS Kecamatan Long Ikis";
  const namaPejabatTujuan = formData.nama_pejabat_tujuan || "Nama Pejabat Tujuan, S.Pd";
  const nipPejabatTujuan = formData.nip_pejabat_tujuan || "197001011995031001";

  // Parse trip date
  let tglBerangkat = tripData?.tgl_berangkat || "06/05/2026";
  let tglKembali = tripData?.tgl_kembali || "06/05/2026";
  if (!tripData) {
    try {
      if (formData.trips_json) {
        const parsed = JSON.parse(formData.trips_json);
        if (Array.isArray(parsed) && parsed[0]) {
          tglBerangkat = parsed[0].tgl_berangkat || tglBerangkat;
          tglKembali = parsed[0].tgl_kembali || tglKembali;
        }
      }
    } catch (e) {}
  }

  return (
    <div className="doc-spd-hal2-visum" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.35',
      boxSizing: 'border-box',
      padding: '24px 32px',
      pageBreakAfter: 'always'
    }}>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <span style={{ fontSize: '12px', fontWeight: 'bold' }}>
          SURAT PERJALANAN DINAS HALAMAN 2 (VISUM)
        </span>
      </div>

      {/* Grid 4 Kotak Visum */}
      <div style={{
        border: '1.5px solid #000000',
        marginBottom: '40px'
      }}>
        {/* Row 1: Kotak I & Kotak II */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          borderBottom: '1px solid #000000'
        }}>
          {/* Kotak I */}
          <div style={{
            padding: '12px 14px',
            borderRight: '1px solid #000000',
            minHeight: '190px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontWeight: 'bold' }}>I. Berangkat dari : {schoolName}</div>
              <div style={{ marginLeft: '14px' }}>Ke : {tujuan}</div>
              <div style={{ marginLeft: '14px' }}>Pada tanggal : {tglBerangkat}</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '30px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '50px' }}>Kepala Sekolah,</div>
              <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{kepsekName}</div>
              <div style={{ fontSize: '10px' }}>NIP. {kepsekNip}</div>
            </div>
          </div>

          {/* Kotak II */}
          <div style={{
            padding: '12px 14px',
            minHeight: '190px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontWeight: 'bold' }}>II. Tiba di : {tujuan}</div>
              <div style={{ marginLeft: '18px' }}>Pada tanggal : {tglBerangkat}</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '50px' }}>{jabatanTujuan}</div>
              <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{namaPejabatTujuan}</div>
              <div style={{ fontSize: '10px' }}>NIP. {nipPejabatTujuan}</div>
            </div>
          </div>
        </div>

        {/* Row 2: Kotak III & Kotak IV */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr'
        }}>
          {/* Kotak III */}
          <div style={{
            padding: '12px 14px',
            borderRight: '1px solid #000000',
            minHeight: '190px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontWeight: 'bold' }}>III. Berangkat dari : {tujuan}</div>
              <div style={{ marginLeft: '22px' }}>Ke : {schoolName}</div>
              <div style={{ marginLeft: '22px' }}>Pada tanggal : {tglKembali}</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '50px' }}>{jabatanTujuan}</div>
              <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{namaPejabatTujuan}</div>
              <div style={{ fontSize: '10px' }}>NIP. {nipPejabatTujuan}</div>
            </div>
          </div>

          {/* Kotak IV */}
          <div style={{
            padding: '12px 14px',
            minHeight: '190px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontWeight: 'bold' }}>IV. Tiba kembali di : Long Ikis</div>
              <div style={{ marginLeft: '22px' }}>Pada tanggal : {tglKembali}</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '50px' }}>KUASA PENGGUNA ANGGARAN</div>
              <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{kepsekName}</div>
              <div style={{ fontSize: '10px' }}>NIP. {kepsekNip}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Catatan Kaki Kotak Visum */}
      <div style={{
        border: '1px solid #000000',
        padding: '10px 14px',
        fontSize: '10.5px',
        textAlign: 'center',
        fontStyle: 'italic'
      }}>
        *) Telah diperiksa dengan keterangan bahwa perjalanan tersebut atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang sesingkat-singkatnya.
      </div>
    </div>
  );
}
