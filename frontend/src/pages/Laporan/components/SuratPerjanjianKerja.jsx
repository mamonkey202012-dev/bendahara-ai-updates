import React from 'react';
import { formatRupiah } from '../../../services/api';
import { formatNomorSurat } from './laporanConstants';

/**
 * Komponen Dokumen Cetak: SURAT PERJANJIAN KERJA (SPK)
 * Khusus untuk Transaksi Blok Belanja BBJ (Jasa Tenaga, Honorarium, Outsourcing)
 */
export default function SuratPerjanjianKerja({
  voucher,
  spjData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  schoolAddress = "Alamat: Jl. Desa Muara Adang RT 002 Kec. Long Ikis, Kab. Paser",
  kepsekName = "Mustasiuddin, S.Pd",
  kepsekNip = "198008102005021004",
  pekerjaName = "Nur Jannah, S.Pd",
  jabatanPekerja = "Pekerja Jasa Administrasi",
  volKerja = 1,
  satuanKerja = "Per Bulan"
}) {
  if (!voucher) return null;

  const totalPengeluaran = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 0;
  const vol = Number(volKerja) > 0 ? Number(volKerja) : 1;

  // Normalisasi satuan
  let satuanLabel = 'Bulan';
  let satuanPer = 'bulan';
  if (satuanKerja === 'Per Hari' || satuanKerja === 'Hari') {
    satuanLabel = 'Hari';
    satuanPer = 'hari';
  } else if (satuanKerja === 'Per Jam' || satuanKerja === 'Jam') {
    satuanLabel = 'Jam';
    satuanPer = 'jam';
  }

  const biayaSatuan = Math.round(totalPengeluaran / vol);
  const tahunAnggaran = voucher.tahun || '2026';
  const tanggalVoucher = voucher.tanggal || '06/05/2026';
  const namaPekerjaDisplay = pekerjaName || spjData.nama_vendor || "Nur Jannah, S.Pd";
  const jabatanDisplay = jabatanPekerja || voucher.referensi_objek || voucher.uraian || "Pekerja Jasa Administrasi";
  const ruangLingkupDisplay = spjData.catatan || voucher.uraian || voucher.referensi_objek || `Belanja ${jabatanDisplay}`;

  // Nomor SPK dinamis otomatis dari nomor bukti (hanya angka)
  const nomorSPK = formatNomorSurat(voucher, 'SPK', spjData.nomor_spk);

  return (
    <div className="spk-jasa-container" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.4',
      boxSizing: 'border-box',
      padding: '30px 36px',
      border: '1.5px solid #000000'
    }}>
      {/* ============================================================== */}
      {/* 1. KOP SURAT RESMI PEMKAB PASER                                 */}
      {/* ============================================================== */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '10px',
        borderBottom: '2px solid #000000',
        marginBottom: '18px'
      }}>
        {/* Logo Paser */}
        <div style={{ width: '68px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <img
            src="/logo-paser.png"
            alt="Logo Kabupaten Paser"
            style={{ width: '56px', height: 'auto', maxHeight: '68px', objectFit: 'contain' }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        {/* Teks Lembaga */}
        <div style={{ flex: 1, textAlign: 'center', paddingLeft: '8px', paddingRight: '20px' }}>
          <div style={{
            fontSize: '13px',
            fontWeight: 'bold',
            letterSpacing: '0.04em',
            color: '#000000',
            textTransform: 'uppercase'
          }}>
            PEMERINTAH KABUPATEN PASER
          </div>
          <div style={{
            fontSize: '14px',
            fontWeight: 'bold',
            letterSpacing: '0.02em',
            color: '#000000',
            marginTop: '1px',
            textTransform: 'uppercase'
          }}>
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div style={{
            fontSize: '14.5px',
            fontWeight: 'bold',
            letterSpacing: '0.02em',
            color: '#000000',
            marginTop: '1px',
            textTransform: 'uppercase'
          }}>
            {schoolName.toUpperCase()}
          </div>
          <div style={{
            fontSize: '8.5px',
            color: '#333333',
            marginTop: '2px',
            fontWeight: 'normal'
          }}>
            {schoolAddress}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. JUDUL DOKUMEN & NOMOR SPK                                   */}
      {/* ============================================================== */}
      <div style={{ textAlign: 'center', marginBottom: '22px' }}>
        <h2 style={{
          fontSize: '13.5px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          textTransform: 'uppercase',
          margin: 0,
          letterSpacing: '0.03em'
        }}>
          SURAT PERJANJIAN KERJA (SPK)
        </h2>
        <div style={{ fontSize: '11px', marginTop: '4px', color: '#1e293b' }}>
          Nomor: {nomorSPK}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. PARAGRAF PEMBUKA                                             */}
      {/* ============================================================== */}
      <div style={{ textAlign: 'justify', marginBottom: '14px', lineHeight: '1.5' }}>
        Yang bertanda tangan di bawah ini, Kepala Sekolah {schoolName} bertindak selaku Pejabat Pembuat Komitmen, memberikan perintah/tugas kerja kepada:
      </div>

      {/* ============================================================== */}
      {/* 4. IDENTITAS PEKERJA & NILAI KONTRAK                            */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: '16px',
        fontSize: '11px',
        marginLeft: '4px'
      }}>
        <tbody>
          <tr>
            <td style={{ width: '190px', padding: '4px 0', verticalAlign: 'top', fontWeight: 'bold' }}>
              Nama Pekerja
            </td>
            <td style={{ width: '16px', padding: '4px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '4px 0', verticalAlign: 'top', fontWeight: 'bold' }}>
              {namaPekerjaDisplay}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '4px 0', verticalAlign: 'top', fontWeight: 'bold' }}>
              Nilai Kontrak / Biaya
            </td>
            <td style={{ padding: '4px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '4px 0', verticalAlign: 'top', fontWeight: 'bold', color: '#1d4ed8' }}>
              {formatRupiah(totalPengeluaran)} ({vol} {satuanLabel} × {formatRupiah(biayaSatuan)} / {satuanPer})
            </td>
          </tr>
          <tr>
            <td style={{ padding: '4px 0', verticalAlign: 'top', fontWeight: 'bold' }}>
              Ruang Lingkup Jasa
            </td>
            <td style={{ padding: '4px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '4px 0', verticalAlign: 'top' }}>
              {ruangLingkupDisplay}
            </td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 5. KLAUSUL KESEPAKATAN & PENUTUP                                */}
      {/* ============================================================== */}
      <div style={{ textAlign: 'justify', marginBottom: '32px', lineHeight: '1.5' }}>
        Kedua belah pihak sepakat untuk mematuhi semua klausul volume, ketetapan waktu, dan spesifikasi teknis pekerjaan yang dianggarkan melalui dana BOSNAS Tahun Anggaran {tahunAnggaran}. Surat Perjanjian ini dibuat secara sadar untuk mengikat keabsahan hukum belanja barang dan jasa dinas.
      </div>

      {/* ============================================================== */}
      {/* 6. TANDA TANGAN 2 PIHAK                                         */}
      {/* ============================================================== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px',
        textAlign: 'center',
        marginTop: '10px'
      }}>
        {/* Pihak Penyedia / Penerima Tugas */}
        <div>
          <div style={{ fontSize: '11px' }}>Menerima Tugas / Komitmen,</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Pihak Penyedia</div>
          <div style={{ height: '70px' }}></div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline', fontSize: '11.5px' }}>
            {namaPekerjaDisplay}
          </div>
          <div style={{ fontSize: '10px' }}>
            Jabatan: {jabatanDisplay}
          </div>
        </div>

        {/* Pejabat Pembuat Komitmen / Kepala Sekolah */}
        <div>
          <div style={{ fontSize: '11px' }}>Long Ikis, {tanggalVoucher}</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Untuk dan Atas Nama</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>{schoolName}</div>
          <div style={{ height: '52px' }}></div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline', fontSize: '11.5px' }}>
            {kepsekName || "Mustasiuddin, S.Pd"}
          </div>
          <div style={{ fontSize: '10px' }}>
            NIP. {kepsekNip || "198008102005021004"}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 7. MEDIA PRINT CSS                                             */}
      {/* ============================================================== */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 14mm 16mm 14mm 16mm;
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .spk-jasa-container {
            padding: 24px 30px !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            page-break-inside: avoid !important;
            border: 1.5px solid #000000 !important;
          }
        }
      `}</style>
    </div>
  );
}
