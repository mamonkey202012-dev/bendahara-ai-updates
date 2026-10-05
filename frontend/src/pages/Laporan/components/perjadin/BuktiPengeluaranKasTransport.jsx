import React from 'react';
import { formatNomorSurat } from '../laporanConstants';

/**
 * Dokumen 9: BUKTI PENGELUARAN KAS (Kuitansi SPPD Perjalanan Dinas)
 * Format Resmi Pemerintah Kabupaten Paser - SD Negeri 007 Long Ikis
 */
export default function BuktiPengeluaranKasTransport({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  tripData = null,
  useVoucherTotal = true
}) {
  const kepsekName = formData.nama_kepsek || "Mustasiuddin, S.Pd";
  const kepsekNip = formData.nip_kepsek || "198008102005021004";
  const bendaharaName = formData.nama_bendahara || "Rahmat Sutanto, S.Pd";
  const bendaharaNip = formData.nip_bendahara || "199101032020121013";
  const pelakuName = formData.nama_pelaku || formData.nama_vendor || "Nama Guru / Pegawai, S.Pd";
  const pelakuNip = formData.nip_pelaku || "198001012010011001";
  const noBukti = voucher.no_bukti || "BNU21";
  const kodeRekening = voucher.kode_rekening || "5.1.02.04.01.0003";
  const nomorSpt = formatNomorSurat(voucher, 'SPT', formData.nomor_kas || formData.nomor_spt);

  // Parse trip date, total & maksud
  let tripDate = "06/05/2026";
  let nominal = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000;
  let tripMaksud = null;
  try {
    if (formData.trips_json) {
      const parsed = JSON.parse(formData.trips_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        tripDate = parsed[0].tgl_berangkat || tripDate;
        tripMaksud = parsed[0].maksud_perjalanan || null;
        const sum = parsed.reduce((acc, t) => acc + (parseInt(t.nominal, 10) || 0), 0);
        if (sum > 0) nominal = sum;
      }
    }
  } catch (e) {}

  if (tripData && !useVoucherTotal) {
    tripDate = tripData.tgl_berangkat || tripDate;
    nominal = Number(tripData.nominal) || nominal;
    if (tripData.maksud_perjalanan || tripData.maksud) {
      tripMaksud = tripData.maksud_perjalanan || tripData.maksud;
    }
  }

  const maksud = tripMaksud || formData.maksud_perjadin || voucher.uraian || "Biaya Transportasi Perjalanan Dinas";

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

  const isDipungutPajak = formData.pajak_status === 'dipungut';
  const nominalPajak = isDipungutPajak ? (Number(formData.pajak_nominal) || 0) : 0;
  const nominalNetto = isDipungutPajak && nominalPajak > 0 ? (Number(formData.pajak_netto) || Math.max(0, nominal - nominalPajak)) : nominal;
  const hasTax = isDipungutPajak && nominalPajak > 0;
  const pajakLabel = (formData.pajak_tipe || 'PPh 21').toUpperCase();
  const pajakNtpn = formData.pajak_ntpn ? `(NTPN: ${formData.pajak_ntpn})` : '';

  const terbilangStr = `${terbilang(hasTax ? nominalNetto : nominal).replace(/\s+/g, ' ').trim()} rupiah`;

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
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '22px' }}>
        <span style={{ fontSize: '13.5px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
          BUKTI PENGELUARAN KAS
        </span>
      </div>

      {/* Rincian Kas */}
      <div style={{ marginBottom: '35px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
          <tbody>
            <tr>
              <td style={{ width: '160px', padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>Nomor</td>
              <td style={{ width: '15px', padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold' }}>{nomorSpt}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>Telah Terima dari</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>Kepala Sekolah {schoolName}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: hasTax ? 'normal' : 'bold' }}>
                Uang Sejumlah {hasTax ? '(Bruto)' : ''}
              </td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: hasTax ? 'normal' : 'bold' }}>
                Rp {nominal.toLocaleString('id-ID')}
              </td>
            </tr>
            {hasTax && (
              <tr>
                <td style={{ padding: '3px 0', verticalAlign: 'top', color: '#000000' }}>
                  Potongan Pajak ({pajakLabel})
                </td>
                <td style={{ padding: '3px 0', verticalAlign: 'top', color: '#000000' }}>:</td>
                <td style={{ padding: '3px 0', verticalAlign: 'top', color: '#000000' }}>
                  - Rp {nominalPajak.toLocaleString('id-ID')} {pajakNtpn}
                </td>
              </tr>
            )}
            {hasTax && (
              <tr>
                <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold', borderTop: '1px dashed #000' }}>
                  Jumlah Diterima Bersih (Netto)
                </td>
                <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold', borderTop: '1px dashed #000' }}>:</td>
                <td style={{ padding: '3px 0', verticalAlign: 'top', fontWeight: 'bold', borderTop: '1px dashed #000' }}>
                  Rp {nominalNetto.toLocaleString('id-ID')}
                </td>
              </tr>
            )}
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>Untuk Pembayaran</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>
                Belanja Perjalanan Dinas dalam rangka {maksud}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>Terbilang {hasTax ? '(Netto)' : ''}</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '3px 0', verticalAlign: 'top', fontStyle: 'italic', fontWeight: 'bold' }}>
                {terbilangStr}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 3 Kolom Tanda Tangan */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '12px',
        textAlign: 'center',
        marginBottom: '40px'
      }}>
        {/* Kolom 1: Kepala Sekolah */}
        <div>
          <div>Mengetahui dan Menyetujui,</div>
          <div style={{ fontWeight: 'bold', marginBottom: '55px' }}>Kepala Sekolah</div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{kepsekName}</div>
          <div style={{ fontSize: '10px' }}>NIP. {kepsekNip}</div>
        </div>

        {/* Kolom 2: Bendahara */}
        <div>
          <div>Lunas dibayar,</div>
          <div style={{ fontWeight: 'bold', marginBottom: '55px' }}>Bendahara</div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{bendaharaName}</div>
          <div style={{ fontSize: '10px' }}>NIP. {bendaharaNip}</div>
        </div>

        {/* Kolom 3: Yang Menerima */}
        <div>
          <div>Long Ikis,</div>
          <div style={{ fontWeight: 'bold', marginBottom: '55px' }}>Yang Menerima</div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{pelakuName}</div>
          <div style={{ fontSize: '10px' }}>{pelakuNip}</div>
        </div>
      </div>

      {/* Garis Horizontal */}
      <div style={{ borderBottom: '1.5px solid #000000', marginBottom: '14px' }}></div>

      {/* Kotak Verifikasi Pembukuan BKU & Pajak */}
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
            <span>Barang/Pekerjaan diterima dengan baik</span>
            <span style={{ border: '1px solid #000', padding: '2px 8px', fontSize: '10px' }}>Paraf: ......</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>
              Telah Di Pungut Pajak / SSP: {hasTax ? `Rp ${nominalPajak.toLocaleString('id-ID')} (${pajakLabel} ${pajakNtpn})` : formData.pajak_status === 'bebas' ? 'Bebas Pajak (Biaya Riil)' : '......'}
            </span>
            <span style={{ border: '1px solid #000', padding: '2px 8px', fontSize: '10px' }}>Paraf: ......</span>
          </div>
        </div>

        {/* Kanan: Pembukuan BKU */}
        <div style={{ borderLeft: '1px solid #000', paddingLeft: '14px' }}>
          <div>Telah Dibukukan BKU Tanggal : -</div>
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
    </div>
  );
}
