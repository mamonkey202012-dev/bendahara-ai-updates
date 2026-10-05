import React from 'react';
import { formatNomorSurat } from './laporanConstants';

/**
 * Helper mengubah angka nominal menjadi terbilang bahasa Indonesia (huruf kecil)
 * Contoh: 9929000 -> "sembilan juta sembilan ratus dua puluh sembilan ribu rupiah"
 */
function terbilangKecil(n) {
  const angka = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  n = Math.floor(Math.abs(Number(n))) || 0;
  if (n === 0) return "nol rupiah";

  function kata(num) {
    if (num < 12) return angka[num];
    if (num < 20) return kata(num - 10) + " belas";
    if (num < 100) return kata(Math.floor(num / 10)) + " puluh " + (num % 10 !== 0 ? kata(num % 10) : "");
    if (num < 200) return "seratus " + kata(num - 100);
    if (num < 1000) return kata(Math.floor(num / 100)) + " ratus " + (num % 100 !== 0 ? kata(num % 100) : "");
    if (num < 2000) return "seribu " + kata(num - 1000);
    if (num < 1000000) return kata(Math.floor(num / 1000)) + " ribu " + (num % 1000 !== 0 ? kata(num % 1000) : "");
    if (num < 1000000000) return kata(Math.floor(num / 1000000)) + " juta " + (num % 1000000 !== 0 ? kata(num % 1000000) : "");
    if (num < 1000000000000) return kata(Math.floor(num / 1000000000)) + " milyar " + (num % 1000000000 !== 0 ? kata(num % 1000000000) : "");
    return kata(Math.floor(num / 1000000000000)) + " triliun " + (num % 1000000000000 !== 0 ? kata(num % 1000000000000) : "");
  }

  return `${kata(n).replace(/\s+/g, ' ').trim()} rupiah`;
}

/**
 * Helper memformat tanggal ke DD/MM/YYYY
 */
function formatTglIndo(tglStr) {
  if (!tglStr) return "07/05/2026";
  if (typeof tglStr === 'string' && tglStr.includes('/')) return tglStr;
  try {
    const d = new Date(tglStr);
    if (isNaN(d.getTime())) return tglStr;
    const day = String(d.getDate()).padStart(2, '0');
    const mon = String(d.getMonth() + 1).padStart(2, '0');
    const yr = d.getFullYear();
    return `${day}/${mon}/${yr}`;
  } catch (e) {
    return tglStr;
  }
}

/**
 * Komponen Lembar Cetak BUKTI PENGELUARAN KAS Resmi
 * Sesuai Standar Resmi Dinas Pendidikan dan Kebudayaan Pemerintah Kabupaten Paser
 * Digunakan untuk:
 * - Blok BHM (Belanja Modal Aset & Belanja Modal Peralatan Mesin)
 * - Blok BHP (Belanja Habis Pakai)
 * - Blok BJJ (Belanja Pemasangan & Pemeliharaan)
 * - Blok BBJ (Belanja Jasa / Honorarium)
 */
export default function KuitansiSPJ({
  voucher,
  spjData = {},
  schoolName = "SD Negeri 007 Long Ikis"
}) {
  if (!voucher) return null;

  const kepsekName = spjData.nama_kepsek || localStorage.getItem('bosnas_kepsek_name') || "Mustasiuddin, S.Pd";
  const kepsekNip = spjData.nip_kepsek || localStorage.getItem('bosnas_kepsek_nip') || "198008102005021004";
  const bendaharaName = spjData.nama_bendahara || localStorage.getItem('bosnas_bendahara_name') || "Rahmat Sutanto, S.Pd";
  const bendaharaNip = spjData.nip_bendahara || localStorage.getItem('bosnas_bendahara_nip') || "199101032020121013";
  
  // Rekanan / Vendor
  const vendorName = spjData.nama_vendor || voucher.rekanan || voucher.penerima || "CV / Toko Rekanan Modal";
  const vendorRole = spjData.jabatan_pekerja || spjData.jabatan_vendor || "Direktur / Pemilik Toko";

  const totalNominal = Number(voucher.total_pengeluaran || voucher.pengeluaran || voucher.nominal) || 0;
  const isDipungutPajak = spjData.pajak_status === 'dipungut';
  const nominalPajak = isDipungutPajak ? (Number(spjData.pajak_nominal) || 0) : 0;
  const nominalNetto = isDipungutPajak && nominalPajak > 0 ? (Number(spjData.pajak_netto) || Math.max(0, totalNominal - nominalPajak)) : totalNominal;
  const hasTax = isDipungutPajak && nominalPajak > 0;
  const pajakLabel = (spjData.pajak_tipe || 'Pajak').toUpperCase();
  const pajakNtpn = spjData.pajak_ntpn ? `(NTPN: ${spjData.pajak_ntpn})` : '';

  const noBukti = voucher.no_bukti || "BNU26";
  const kodeRekening = voucher.kode_rekening || "5.2.02.10.01.0002";
  const tanggalFormat = formatTglIndo(voucher.tanggal || "2026-05-07");

  // Format Nomor Surat Otomatis dari Nomor Bukti (Hanya Angka)
  const formattedNo = formatNomorSurat(voucher, 'KAS', spjData.nomor_kas);

  const uraianBelanja = voucher.uraian || voucher.referensi_objek || "Belanja Operasional Sekolah";
  const terbilangStr = terbilangKecil(hasTax ? nominalNetto : totalNominal);

  return (
    <div className="doc-bukti-pengeluaran-kas" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11.5px',
      lineHeight: '1.4',
      boxSizing: 'border-box',
      padding: '24px 30px',
      border: '1.5px solid #000000',
      pageBreakAfter: 'always'
    }}>
      {/* Judul Dokumen */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <span style={{
          fontSize: '14px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          letterSpacing: '0.5px'
        }}>
          BUKTI PENGELUARAN KAS
        </span>
      </div>

      {/* Tabel Data Kas */}
      <div style={{ marginBottom: '32px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
          <tbody>
            <tr>
              <td style={{ width: '160px', padding: '3.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Nomor</td>
              <td style={{ width: '18px', padding: '3.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>
                {formattedNo}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>Telah Terima dari</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>
                Kepala Sekolah {schoolName}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontWeight: hasTax ? 'normal' : 'bold' }}>
                Uang Sejumlah {hasTax ? '(Bruto)' : ''}
              </td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontWeight: hasTax ? 'normal' : 'bold' }}>
                Rp {totalNominal.toLocaleString('id-ID')}
              </td>
            </tr>
            {hasTax && (
              <tr>
                <td style={{ padding: '3.5px 0', verticalAlign: 'top', color: '#000000' }}>
                  Potongan Pajak ({pajakLabel})
                </td>
                <td style={{ padding: '3.5px 0', verticalAlign: 'top', color: '#000000' }}>:</td>
                <td style={{ padding: '3.5px 0', verticalAlign: 'top', color: '#000000' }}>
                  - Rp {nominalPajak.toLocaleString('id-ID')} {pajakNtpn}
                </td>
              </tr>
            )}
            {hasTax && (
              <tr>
                <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontWeight: 'bold', borderTop: '1px dashed #000' }}>
                  Jumlah Diterima Bersih (Netto)
                </td>
                <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontWeight: 'bold', borderTop: '1px dashed #000' }}>:</td>
                <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontWeight: 'bold', borderTop: '1px dashed #000' }}>
                  Rp {nominalNetto.toLocaleString('id-ID')}
                </td>
              </tr>
            )}
            <tr>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>Untuk Pembayaran</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>
                {uraianBelanja}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>Terbilang {hasTax ? '(Netto)' : ''}</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3.5px 0', verticalAlign: 'top', fontStyle: 'italic', fontWeight: 'bold' }}>
                : {terbilangStr}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Kolom Tanda Tangan 3 Pihak */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '12px',
        textAlign: 'center',
        marginBottom: '38px'
      }}>
        {/* Kolom 1: Mengetahui dan Menyetujui, Kepala Sekolah */}
        <div>
          <div>Mengetahui dan Menyetujui,</div>
          <div style={{ fontWeight: 'bold', marginBottom: '55px' }}>Kepala Sekolah</div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{kepsekName}</div>
          <div style={{ fontSize: '10px' }}>NIP. {kepsekNip}</div>
        </div>

        {/* Kolom 2: Lunas dibayar, Bendahara */}
        <div>
          <div>Lunas dibayar,</div>
          <div style={{ fontWeight: 'bold', marginBottom: '55px' }}>Bendahara</div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{bendaharaName}</div>
          <div style={{ fontSize: '10px' }}>NIP. {bendaharaNip}</div>
        </div>

        {/* Kolom 3: Rekanan / Penyedia */}
        <div>
          <div>Long Ikis, {tanggalFormat}</div>
          <div style={{ fontWeight: 'bold', marginBottom: '55px' }}>Rekanan/Penyedia</div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{vendorName}</div>
          <div style={{ fontSize: '10px' }}>Jabatan: {vendorRole}</div>
        </div>
      </div>

      {/* Garis Horizontal Pembatas */}
      <div style={{ borderBottom: '1.5px solid #000000', marginBottom: '14px' }}></div>

      {/* Kotak Verifikasi Pembukuan BKU & Paraf Penerimaan */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '16px',
        fontSize: '11px',
        alignItems: 'center'
      }}>
        {/* Kiri: Paraf Barang & Pajak */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span>Barang itu diterima dengan cukup dan baik</span>
            <span style={{ border: '1px solid #000', padding: '2px 8px', fontSize: '10px' }}>Paraf: ......</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>
              Telah Di Pungut Pajak / SSP: {hasTax ? `Rp ${nominalPajak.toLocaleString('id-ID')} (${pajakLabel} ${pajakNtpn})` : spjData.pajak_status === 'bebas' ? 'Bebas Pajak (Non-Objek)' : '......'}
            </span>
            <span style={{ border: '1px solid #000', padding: '2px 8px', fontSize: '10px' }}>Paraf: ......</span>
          </div>
        </div>

        {/* Kanan: Pembukuan BKU */}
        <div style={{ borderLeft: '1px solid #000', paddingLeft: '14px' }}>
          <div>Telah Dibukukan BKU Tanggal : {tanggalFormat}</div>
          <div style={{ display: 'flex', marginTop: '3px' }}>
            <span style={{ width: '100px' }}>No. Transaksi</span>
            <span>: {noBukti}</span>
          </div>
          <div style={{ display: 'flex', marginTop: '3px' }}>
            <span style={{ width: '100px' }}>Kode Rekening</span>
            <span>: {kodeRekening}</span>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          .doc-bukti-pengeluaran-kas {
            border: 1.5px solid #000000 !important;
            padding: 24px 30px !important;
            margin: 0 auto !important;
            width: 100% !important;
            max-width: 100% !important;
            page-break-after: always !important;
            break-after: page !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
