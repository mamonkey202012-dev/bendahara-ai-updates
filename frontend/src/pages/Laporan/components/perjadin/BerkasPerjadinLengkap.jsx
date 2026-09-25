import React from 'react';
import LembarCeklistTransport from '../LembarCeklistTransport';
import TelaahanStafTransport from './TelaahanStafTransport';
import SuratPerintahTugasTransport from './SuratPerintahTugasTransport';
import SuratPerjalananDinasHal1 from './SuratPerjalananDinasHal1';
import SuratPerjalananDinasHal2Visum from './SuratPerjalananDinasHal2Visum';
import DaftarPengeluaranRiilTransport from './DaftarPengeluaranRiilTransport';
import RincianBiayaPerjadin from './RincianBiayaPerjadin';
import TandaTerimaDanLaporanPerjadin from './TandaTerimaDanLaporanPerjadin';
import BuktiPengeluaranKasTransport from './BuktiPengeluaranKasTransport';

/**
 * Komponen Paket Cetak Berkas Lengkap Perjalanan Dinas (9 Halaman Dokumen Resmi)
 * Mencetak seluruh lampiran SPPD dan verifikasi BOSNAS dalam 1 kali klik.
 */
export default function BerkasPerjadinLengkap({
  voucher = {},
  formData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  checkedItems = {},
  onToggleCheck,
  readOnly = false
}) {
  return (
    <div className="berkas-perjadin-lengkap-container" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      {/* 1. Checklist Kelengkapan Berkas */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <LembarCeklistTransport
          voucher={voucher}
          sekolah={schoolName}
          verifikator1={formData.nama_bendahara || "Rahmat Sutanto, S.Pd"}
          checkedItems={checkedItems}
          onToggleCheck={onToggleCheck}
          catatan={formData.catatan || ""}
          readOnly={readOnly}
        />
      </div>

      {/* 2. Telaahan Staf */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <TelaahanStafTransport
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 3. Surat Perintah Tugas (SPT) */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <SuratPerintahTugasTransport
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 4. SPD Halaman 1 */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <SuratPerjalananDinasHal1
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 5. SPD Halaman 2 (Visum) */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <SuratPerjalananDinasHal2Visum
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 6. Daftar Pengeluaran Riil */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <DaftarPengeluaranRiilTransport
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 7. Rincian Biaya Perjalanan Dinas */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <RincianBiayaPerjadin
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 8. Daftar Tanda Terima & Laporan */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <TandaTerimaDanLaporanPerjadin
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>

      {/* 9. Bukti Pengeluaran Kas */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <BuktiPengeluaranKasTransport
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
        />
      </div>
    </div>
  );
}
