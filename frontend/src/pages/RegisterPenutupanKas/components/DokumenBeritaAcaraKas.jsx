import React from 'react';
import {
  DENOMINASI_KERTAS,
  DENOMINASI_LOGAM,
  formatCetakNumber,
  terbilangTanggalBeritaAcara
} from '../penutupanKasUtils';

/**
 * Komponen Dokumen Cetak 2: BERITA ACARA PEMERIKSAAN KAS
 * Dibuat persis sesuai format resmi pada Gambar 2 Referensi Pengguna.
 */
export default function DokumenBeritaAcaraKas({
  data = {},
  schoolName = 'SD NEGERI 007 LONG IKIS',
  schoolAddress = 'Jln. Teluk Adang, Desa Muara Adang Kecamatan Long Ikis Kode POS 76282'
}) {
  const tglPenutupan = data.tgl_penutupan || '30 Mei 2026';
  const terbilangTgl = terbilangTanggalBeritaAcara(tglPenutupan);

  const kepsekName = data.nama_kepsek || 'Mustasiuddin, S.Pd';
  const kepsekJabatan = data.jabatan_kepsek || `Kepala ${schoolName}`;
  const kepsekAlamat = data.alamat_kepsek || 'Long Ikis';
  const kepsekNip = data.nip_kepsek || '19800810 200502 1 004';

  const bendaharaName = data.nama_bendahara || 'Tika Nofela, S.Pd';
  const bendaharaJabatan = data.jabatan_bendahara || `Bendahara Bosnas ${schoolName}`;
  const bendaharaAlamat = data.alamat_bendahara || 'Long Ikis';
  const bendaharaNip = data.nip_bendahara || '19720611 200312 1 003';

  const dasarPerbup = data.dasar_perbup || 'Peraturan Bupati Paser Nomor 17 Tahun 2011';
  const nomorSK = data.nomor_sk || '422/001/SDN-007/LI/I/2026';
  const tanggalSK = data.tanggal_sk || '03 Januari 2026';
  const perihalSK = data.perihal_sk || `Tentang Penunjukan Bendahara Bantuan Operasional sekolah (BOS) Pada ${schoolName}`;

  const kertasCounts = data.kertas_counts || {};
  const logamCounts = data.logam_counts || {};

  // Hitung nilai uang fisik
  const uangKertas = DENOMINASI_KERTAS.reduce((sum, item) => {
    const count = parseInt(kertasCounts[item.key], 10) || 0;
    return sum + (count * item.nominal);
  }, 0);

  const uangLogam = DENOMINASI_LOGAM.reduce((sum, item) => {
    const count = parseInt(logamCounts[item.key], 10) || 0;
    return sum + (count * item.nominal);
  }, 0);

  const penerimaan = Number(data.penerimaan_total) || 75359000;
  const pengeluaran = Number(data.pengeluaran_total) || 40633000;
  const saldoBuku = Number(data.saldo_buku !== undefined ? data.saldo_buku : (penerimaan - pengeluaran)) || 34726000;

  const saldoBank = Number(data.saldo_bank !== undefined ? data.saldo_bank : Math.max(0, saldoBuku - (uangKertas + uangLogam)));
  const suratBerharga = Number(data.surat_berharga || 0);

  // Total Kas Dihitung
  const totalKasDihitung = uangKertas + uangLogam + saldoBank + suratBerharga;
  const selisih = totalKasDihitung - saldoBuku;
  const penjelasanPerbedaan = data.penjelasan_perbedaan_ba || (selisih === 0 ? '0 (Nol)' : `${selisih} (Selisih Rp ${formatCetakNumber(selisih)})`);

  // Helper baris dua kolom Rp Rp --------- Nilai (Persis seperti Gambar 2)
  const renderDoubleRpLine = (val, hasLeaderLine = true, width = '175px') => (
    <div style={{ display: 'inline-flex', alignItems: 'center', width, fontSize: '11px' }}>
      <span style={{ minWidth: '22px' }}>Rp</span>
      <span style={{ minWidth: '22px', marginLeft: '6px' }}>Rp</span>
      {hasLeaderLine ? (
        <span style={{ flex: 1, borderBottom: '1px solid #000000', margin: '0 4px 3px 2px' }} />
      ) : (
        <span style={{ flex: 1 }} />
      )}
      <span style={{ minWidth: '70px', textAlign: 'right', fontWeight: 'bold' }}>
        {formatCetakNumber(val)}
      </span>
    </div>
  );

  return (
    <div className="doc-berita-acara-kas" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      backgroundColor: '#ffffff',
      color: '#000000',
      fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.45',
      boxSizing: 'border-box',
      padding: '30px 40px',
      pageBreakAfter: 'always'
    }}>
      {/* 1. KOP SURAT RESMI */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        paddingBottom: '8px',
        marginBottom: '4px'
      }}>
        <div style={{ position: 'absolute', left: '0px', top: '0px' }}>
          <img
            src="/logo-paser.png"
            alt="Logo Paser"
            onError={(e) => { e.target.style.display = 'none'; }}
            style={{ width: '68px', height: 'auto', objectFit: 'contain' }}
          />
        </div>
        <div style={{ textAlign: 'center', width: '100%', paddingLeft: '50px', paddingRight: '50px' }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
            PEMERINTAH KABUPATEN PASER
          </div>
          <div style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div style={{ fontSize: '15px', fontWeight: 'bold', letterSpacing: '0.8px', marginTop: '2px' }}>
            {schoolName.toUpperCase()}
          </div>
          <div style={{ fontSize: '9.5px', marginTop: '3px' }}>
            Alamat : {schoolAddress}
          </div>
        </div>
      </div>

      {/* Garis Ganda Pembatas Kop */}
      <div style={{ borderBottom: '2.5px solid #000000', marginBottom: '2px' }} />
      <div style={{ borderBottom: '1px solid #000000', marginBottom: '16px' }} />

      {/* 2. JUDUL DOKUMEN */}
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div style={{ fontSize: '13.5px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
          BERITA ACARA PEMERIKSAAN KAS
        </div>
      </div>

      {/* 3. PARAGRAF PEMBUKA TERBILANG */}
      <div style={{ textAlign: 'justify', marginBottom: '12px', lineHeight: '1.5' }}>
        Pada hari ini <strong>{terbilangTgl}</strong> yang bertanda tangan dibawah ini :
      </div>

      {/* 4. DATA PEJABAT PEMERIKSA (KEPALA SEKOLAH) */}
      <div style={{ marginLeft: '10px', marginBottom: '12px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '90px', padding: '1px 0' }}>Nama</td>
              <td style={{ width: '15px', padding: '1px 0' }}>:</td>
              <td style={{ padding: '1px 0', fontWeight: 'bold' }}>{kepsekName}</td>
            </tr>
            <tr>
              <td style={{ padding: '1px 0' }}>Jabatan</td>
              <td style={{ padding: '1px 0' }}>:</td>
              <td style={{ padding: '1px 0' }}>{kepsekJabatan}</td>
            </tr>
            <tr>
              <td style={{ padding: '1px 0' }}>Alamat</td>
              <td style={{ padding: '1px 0' }}>:</td>
              <td style={{ padding: '1px 0' }}>{kepsekAlamat}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 5. DASAR PERATURAN */}
      <div style={{ textAlign: 'justify', marginBottom: '12px', lineHeight: '1.5' }}>
        Sesuai dengan {dasarPerbup}, kami melakukan pemeriksaan setempat kepada :
      </div>

      {/* 6. DATA PEJABAT YANG DIPERIKSA (BENDAHARA) */}
      <div style={{ marginLeft: '10px', marginBottom: '12px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '90px', padding: '1px 0' }}>Nama</td>
              <td style={{ width: '15px', padding: '1px 0' }}>:</td>
              <td style={{ padding: '1px 0', fontWeight: 'bold' }}>{bendaharaName}</td>
            </tr>
            <tr>
              <td style={{ padding: '1px 0' }}>Jabatan</td>
              <td style={{ padding: '1px 0' }}>:</td>
              <td style={{ padding: '1px 0' }}>{bendaharaJabatan}</td>
            </tr>
            <tr>
              <td style={{ padding: '1px 0' }}>Alamat</td>
              <td style={{ padding: '1px 0' }}>:</td>
              <td style={{ padding: '1px 0' }}>{bendaharaAlamat}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 7. KLAUSUL DASAR SK PENGANGKATAN BENDAHARA */}
      <div style={{ textAlign: 'justify', marginBottom: '12px', lineHeight: '1.5' }}>
        Berdasarkan Keputusan Kepala Sekolah {schoolName} Nomor {nomorSK} tanggal {tanggalSK} {perihalSK}, berdasarkan hasil pemeriksaan kas serta bukti – bukti yang berada dalam pengurusan itu, kami menemui kenyataan sebagai berikut :
      </div>

      {/* 8. TABEL RINCIAN HASIL PEMERIKSAAN KAS */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ marginBottom: '4px' }}>
          Jumlah uang yang kami hitung dihadapan pejabat tersebut adalah :
        </div>
        <div style={{ marginLeft: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '520px', marginBottom: '2px' }}>
            <span>a. &nbsp;Uang Kertas</span>
            {renderDoubleRpLine(uangKertas, true, '180px')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '520px', marginBottom: '2px' }}>
            <span>b. &nbsp;Uang Logam</span>
            {renderDoubleRpLine(uangLogam, true, '180px')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '520px', marginBottom: '2px' }}>
            <span>c. &nbsp;Saldo Bank</span>
            {renderDoubleRpLine(saldoBank, true, '180px')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '520px', marginBottom: '2px' }}>
            <span>d. &nbsp;Surat/Barang/Benda Berharga yang diizinkan</span>
            {renderDoubleRpLine(suratBerharga, suratBerharga > 0, '180px')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: '520px', marginTop: '2px', fontWeight: 'bold' }}>
            <span style={{ marginRight: '15px' }}>Jumlah</span>
            {renderDoubleRpLine(totalKasDihitung, true, '180px')}
          </div>
        </div>

        {/* Saldo Buku Kas Umum */}
        <div style={{ marginTop: '14px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '520px' }}>
          <div style={{ width: '310px', lineHeight: '1.4' }}>
            Saldo uang menurut Buku Kas Umum Daerah Register<br />dan lain sebagainya berjumlah
          </div>
          <div style={{ paddingTop: '8px' }}>
            {renderDoubleRpLine(saldoBuku, true, '180px')}
          </div>
        </div>

        {/* Perbedaan Saldo */}
        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '520px' }}>
          <div style={{ width: '310px', lineHeight: '1.4' }}>
            Perbedaan positif / negatif antara saldo kas dan<br />Saldo Buku Kas Umum
          </div>
          <div style={{ paddingTop: '8px' }}>
            {renderDoubleRpLine(Math.abs(selisih), true, '180px')}
          </div>
        </div>

        {/* Penjelasan Perbedaan */}
        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', width: '520px' }}>
          <span style={{ width: '310px' }}>Penjelasan perbedaan positif / negative</span>
          <span>: {penjelasanPerbedaan}</span>
        </div>
      </div>

      {/* 9. TANDA TANGAN (BENDAHARA DI KIRI & KEPALA SEKOLAH DI KANAN) */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginTop: '35px',
        fontSize: '11px',
        pageBreakInside: 'avoid'
      }}>
        {/* Sisi Kiri: Bendahara Bosnas */}
        <div style={{ textAlign: 'center', width: '240px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '60px' }}>
            Bendahara Bosnas
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {bendaharaName}
          </div>
          <div>NIP. {bendaharaNip}</div>
        </div>

        {/* Sisi Kanan: Kepala Sekolah */}
        <div style={{ textAlign: 'center', width: '240px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '60px' }}>
            Kepala Sekolah
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div>NIP. {kepsekNip}</div>
        </div>
      </div>
    </div>
  );
}
