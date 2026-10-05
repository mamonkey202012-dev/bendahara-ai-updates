import React from 'react';
import { formatNomorSurat } from '../laporanConstants';

/**
 * Dokumen 4: SURAT PERJALANAN DINAS (SPD) HALAMAN 1
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function SuratPerjalananDinasHal1({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pangkatGol = formData.pangkat_gol || "Penata Muda / III/a";
  const pelakuJabatan = formData.jabatan_pelaku || "Guru Kelas / Pegawai";
  const tujuan = formData.tempat_tujuan || "Tana Paser";
  const kodeRekening = voucher.kode_rekening || "5.1.02.04.01.0003";
  const nomorSpd = formatNomorSurat(voucher, 'SPD', formData.nomor_spd);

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

  return (
    <div className="doc-spd-hal1" style={{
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
      {/* Top Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '12px'
      }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>PEMERINTAH KABUPATEN PASER</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>{schoolName.toUpperCase()}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>SURAT PERJALANAN DINAS (SPD) HALAMAN 1</div>
          <div style={{ fontSize: '10px', marginTop: '2px' }}>Nomor: <strong>{nomorSpd}</strong></div>
        </div>
      </div>

      {/* Tabel 10 Poin SPD */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '20px'
      }}>
        <tbody>
          <tr>
            <td style={{ width: '28px', border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>1.</td>
            <td style={{ width: '220px', border: '1px solid #000000', padding: '5px', verticalAlign: 'top', fontWeight: 'bold' }}>
              Pejabat Yang Berwenang
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              : Kuasa Pengguna Anggaran {schoolName}
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>2.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top', fontWeight: 'bold' }}>
              Nama pegawai yang diperintah
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top', fontWeight: 'bold' }}>
              : {pelakuName}
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>3.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 'bold' }}>a. Pangkat dan golongan</div>
              <div style={{ fontWeight: 'bold' }}>b. Jabatan</div>
              <div style={{ fontWeight: 'bold' }}>c. Tingkat biaya</div>
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div>a. {pangkatGol}</div>
              <div>b. {pelakuJabatan}</div>
              <div>: Tingkat VI</div>
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>4.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top', fontWeight: 'bold' }}>
              Maksud perjalanan dinas
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              : {maksud}
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>5.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top', fontWeight: 'bold' }}>
              Alat angkut yang dipergunakan
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              : Kendaraan Umum
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>6.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 'bold' }}>a. Tempat berangkat</div>
              <div style={{ fontWeight: 'bold' }}>b. Tempat tujuan</div>
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div>a. : {schoolName}</div>
              <div>b. : {tujuan}</div>
            </td>
          </tr>

          <tr>
            <td rowSpan="2" style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>7.</td>
            <td rowSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 'bold' }}>a. Lamanya berangkat</div>
              <div style={{ fontWeight: 'bold' }}>b. Tanggal berangkat</div>
              <div style={{ fontWeight: 'bold' }}>c. Tanggal harus kembali</div>
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div>a. : 1 Hari</div>
              <div>b. : {tglBerangkat}</div>
              <div>c. : {tglKembali}</div>
            </td>
          </tr>

          <tr>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <span style={{ fontWeight: 'bold' }}>Pengikut:</span> :-
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>9.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 'bold' }}>Pembebanan Anggaran</div>
              <div>a. Instansi</div>
              <div>b. Mata anggaran</div>
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              <div>a. : Dinas Pendidikan dan Kebudayaan {schoolName}</div>
              <div>b. : {kodeRekening} / {maksud}</div>
            </td>
          </tr>

          <tr>
            <td style={{ border: '1px solid #000000', textAlign: 'center', padding: '5px', verticalAlign: 'top' }}>10.</td>
            <td style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top', fontWeight: 'bold' }}>
              Keterangan lain-lain
            </td>
            <td colSpan="2" style={{ border: '1px solid #000000', padding: '5px', verticalAlign: 'top' }}>
              :-
            </td>
          </tr>
        </tbody>
      </table>

      {/* Blok Tanda Tangan */}
      <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ width: '260px', textAlign: 'center' }}>
          <div>Dikeluarkan di : Long Ikis</div>
          <div>Pada Tanggal : {tglBerangkat}</div>
          <div style={{ fontWeight: 'bold', marginTop: '4px', marginBottom: '55px' }}>
            Kuasa Pengguna Anggaran,
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div style={{ fontSize: '10.5px' }}>
            NIP. {kepsekNip}
          </div>
        </div>
      </div>
    </div>
  );
}
