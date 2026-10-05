import React from 'react';
import {
  DENOMINASI_KERTAS,
  DENOMINASI_LOGAM,
  formatCetakNumber
} from '../penutupanKasUtils';

/**
 * Komponen Dokumen Cetak 1: REGISTER PENUTUPAN KAS
 * Dibuat persis sesuai format resmi pada Gambar Referensi Pengguna.
 */
export default function DokumenRegisterPenutupanKas({
  data = {},
  schoolName = 'SDN 007 LONG IKIS',
  schoolAddress = 'Jln. Teluk Adang, Desa Muara Adang Kecamatan Long Ikis Kode POS 76282'
}) {
  const tglPenutupan = data.tgl_penutupan || '30 Mei 2026';
  const namaPenutup = data.nama_penutup || data.nama_bendahara || 'Tika Nofela, S.Pd';
  const tglPenutupanLalu = data.tgl_penutupan_lalu || '30 April 2026';
  const tglAwalBulan = data.tgl_awal_bulan || '01 Mei 2026';

  const penerimaan = Number(data.penerimaan_total) || 75359000;
  const pengeluaran = Number(data.pengeluaran_total) || 40633000;
  const saldoBuku = Number(data.saldo_buku !== undefined ? data.saldo_buku : (penerimaan - pengeluaran)) || 34726000;

  const kertasCounts = data.kertas_counts || {};
  const logamCounts = data.logam_counts || {};

  // Hitung sub total uang kertas
  const subJumlah1 = DENOMINASI_KERTAS.reduce((sum, item) => {
    const count = parseInt(kertasCounts[item.key], 10) || 0;
    return sum + (count * item.nominal);
  }, 0);

  // Hitung sub total uang logam
  const subJumlah2 = DENOMINASI_LOGAM.reduce((sum, item) => {
    const count = parseInt(logamCounts[item.key], 10) || 0;
    return sum + (count * item.nominal);
  }, 0);

  // Saldo Kas Tunai Fisik di Brankas (B)
  const saldoKasB = subJumlah1 + subJumlah2;

  // Sub Jumlah 3: Saldo Bank, Surat Berharga, dll
  const saldoBank = Number(data.saldo_bank !== undefined ? data.saldo_bank : Math.max(0, saldoBuku - saldoKasB));
  const suratBerharga = Number(data.surat_berharga || 0);
  const subJumlah3 = saldoBank + suratBerharga;

  // Total Kas (1+2+3)
  const totalKas123 = subJumlah1 + subJumlah2 + subJumlah3;

  // Selisih
  const selisih = totalKas123 - saldoBuku;
  const penjelasanPerbedaan = data.penjelasan_perbedaan || (selisih === 0 ? 'Tidak ada selisih' : `Selisih Rp ${formatCetakNumber(selisih)}`);

  // Pejabat
  const kepsekName = data.nama_kepsek || 'Mustasiuddin, S.Pd';
  const kepsekNip = data.nip_kepsek || '19800810 200502 1 004';
  const bendaharaName = data.nama_bendahara || 'Tika Nofela, S.Pd';
  const bendaharaNip = data.nip_bendahara || '19720611 200312 1 003';

  // Helper baris dengan garis penghubung Rp --------- Nilai
  const renderRpLine = (val, width = '150px') => (
    <div style={{ display: 'inline-flex', alignItems: 'center', width, fontSize: '11px' }}>
      <span style={{ minWidth: '22px' }}>Rp</span>
      <span style={{ flex: 1, borderBottom: '1px solid #000000', margin: '0 4px 3px 4px' }} />
      <span style={{ minWidth: '65px', textAlign: 'right', fontWeight: 'bold' }}>
        {formatCetakNumber(val)}
      </span>
    </div>
  );

  return (
    <div className="doc-register-penutupan-kas" style={{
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
      {/* 1. KOP SURAT RESMI PEMKAB PASER */}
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
      <div style={{
        borderBottom: '2.5px solid #000000',
        marginBottom: '2px'
      }} />
      <div style={{
        borderBottom: '1px solid #000000',
        marginBottom: '18px'
      }} />

      {/* 2. JUDUL DOKUMEN */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{
          fontSize: '13.5px',
          fontWeight: 'bold',
          letterSpacing: '0.5px'
        }}>
          REGISTER PENUTUPAN KAS
        </div>
      </div>

      {/* 3. INFORMASI PENUTUPAN KAS */}
      <div style={{ marginBottom: '14px', fontSize: '11px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '230px', padding: '2px 0' }}>Tanggal Penutupan Kas</td>
              <td style={{ width: '15px', padding: '2px 0' }}>:</td>
              <td style={{ padding: '2px 0' }}>{tglPenutupan}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0' }}>Nama Penutup Kas</td>
              <td style={{ padding: '2px 0' }}>:</td>
              <td style={{ padding: '2px 0' }}>{namaPenutup}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0' }}>Tanggal Penutupan Kas Yang Lalu</td>
              <td style={{ padding: '2px 0' }}>:</td>
              <td style={{ padding: '2px 0' }}>{tglPenutupanLalu}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0' }}>Jumlah Transaksi s/d Bulan</td>
              <td style={{ padding: '2px 0' }}>:</td>
              <td style={{ padding: '2px 0' }}>{tglAwalBulan}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0 2px 14px' }}>- Jumlah Penerimaan s/d Tanggal</td>
              <td style={{ padding: '2px 0' }}>:</td>
              <td style={{ padding: '2px 0' }}>
                <span style={{ display: 'inline-block', width: '150px' }}>{tglPenutupan}</span>
                <span style={{ display: 'inline-flex', width: '160px', justifyContent: 'space-between' }}>
                  <span>Rp</span>
                  <span style={{ fontWeight: 'bold' }}>{formatCetakNumber(penerimaan)}</span>
                </span>
              </td>
            </tr>
            <tr>
              <td style={{ padding: '2px 0 2px 14px' }}>- Jumlah Pengeluaran s/d Tanggal</td>
              <td style={{ padding: '2px 0' }}>:</td>
              <td style={{ padding: '2px 0' }}>
                <span style={{ display: 'inline-block', width: '150px' }}>{tglPenutupan}</span>
                <span style={{ display: 'inline-flex', width: '160px', justifyContent: 'space-between' }}>
                  <span>Rp</span>
                  <span style={{ fontWeight: 'bold' }}>{formatCetakNumber(pengeluaran)}</span>
                </span>
              </td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', fontWeight: 'bold' }}>Saldo Buku (A=D-K)</td>
              <td style={{ padding: '3px 0' }}></td>
              <td style={{ padding: '3px 0' }}>
                <span style={{ display: 'inline-block', width: '150px' }}></span>
                {renderRpLine(saldoBuku, '160px')}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0' }}>Saldo Kas (B)</td>
              <td style={{ padding: '3px 0' }}></td>
              <td style={{ padding: '3px 0' }}>
                <span style={{ display: 'inline-block', width: '150px' }}></span>
                <span style={{ display: 'inline-flex', width: '160px', justifyContent: 'space-between' }}>
                  <span>Rp</span>
                  <span style={{ fontWeight: 'bold' }}>{formatCetakNumber(saldoKasB)}</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 4. RINCIAN PECAHAN UANG (TERDIRI DARI) */}
      <div style={{ marginBottom: '14px', fontSize: '11px' }}>
        <div style={{ fontWeight: 'normal', marginBottom: '4px' }}>Terdiri dari</div>

        {/* 1. Uang Kertas */}
        <div style={{ marginBottom: '10px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>1 Uang Kertas</div>
          {DENOMINASI_KERTAS.map((denom) => {
            const count = parseInt(kertasCounts[denom.key], 10) || 0;
            const sub = count * denom.nominal;
            return (
              <div key={denom.key} style={{ display: 'flex', alignItems: 'center', width: '555px', paddingLeft: '20px', marginBottom: '2px' }}>
                <span style={{ width: '60px' }}>Pecahan</span>
                <span style={{ width: '25px' }}>Rp</span>
                <span style={{ width: '75px', textAlign: 'right', paddingRight: '25px' }}>{denom.label}</span>
                <span style={{ flex: 1 }}>{count} Lembar</span>
                {renderRpLine(sub, '160px')}
              </div>
            );
          })}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: '555px', marginTop: '3px' }}>
            <span style={{ fontWeight: 'bold', marginRight: '20px' }}>Sub Jumlah 1</span>
            {renderRpLine(subJumlah1, '160px')}
          </div>
        </div>

        {/* 2. Uang Logam */}
        <div style={{ marginBottom: '10px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>2 Uang Logam</div>
          {DENOMINASI_LOGAM.map((denom) => {
            const count = parseInt(logamCounts[denom.key], 10) || 0;
            const sub = count * denom.nominal;
            return (
              <div key={denom.key} style={{ display: 'flex', alignItems: 'center', width: '555px', paddingLeft: '20px', marginBottom: '2px' }}>
                <span style={{ width: '60px' }}>Pecahan</span>
                <span style={{ width: '25px' }}>Rp</span>
                <span style={{ width: '75px', textAlign: 'right', paddingRight: '25px' }}>{denom.label}</span>
                <span style={{ flex: 1 }}>{count} Keping</span>
                {renderRpLine(sub, '160px')}
              </div>
            );
          })}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: '555px', marginTop: '3px' }}>
            <span style={{ fontWeight: 'bold', marginRight: '20px' }}>Sub Jumlah 2</span>
            {renderRpLine(subJumlah2, '160px')}
          </div>
        </div>

        {/* 3. Saldo Bank, Surat Berharga, dll */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '555px', marginBottom: '4px' }}>
            <span>3 Saldo Bank, Surat Berharga, dll</span>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontWeight: 'bold', marginRight: '20px' }}>Sub Jumlah 3</span>
              {renderRpLine(subJumlah3, '160px')}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: '555px' }}>
            <span style={{ fontWeight: 'bold', marginRight: '20px' }}>Jumlah (1+2+3)</span>
            {renderRpLine(totalKas123, '160px')}
          </div>
        </div>

        {/* 4. Penjelasan Perbedaan */}
        <div style={{ width: '555px', marginTop: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>4</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>:</span>
              {renderRpLine(Math.abs(selisih), '160px')}
            </div>
          </div>
          <div style={{ paddingLeft: '16px', marginTop: '2px' }}>
            <span>Penjelasan Perbedaan : </span>
            <span style={{ marginLeft: '6px' }}>{penjelasanPerbedaan}</span>
          </div>
        </div>
      </div>

      {/* 5. TANDA TANGAN (KEPALA SEKOLAH DI KIRI & BENDAHARA BOSNAS DI KANAN) */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginTop: '35px',
        fontSize: '11px',
        pageBreakInside: 'avoid'
      }}>
        {/* Sisi Kiri: Kepala Sekolah */}
        <div style={{ textAlign: 'center', minWidth: '220px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '60px' }}>
            Kepala Sekolah
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {kepsekName}
          </div>
          <div>NIP. {kepsekNip}</div>
        </div>

        {/* Sisi Kanan: Bendahara Bosnas */}
        <div style={{ textAlign: 'center', minWidth: '220px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '60px' }}>
            Bendahara Bosnas
          </div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
            {bendaharaName}
          </div>
          <div>NIP. {bendaharaNip}</div>
        </div>
      </div>
    </div>
  );
}
