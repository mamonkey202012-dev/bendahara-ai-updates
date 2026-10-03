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
  readOnly = false,
  selectedTripId = 'all',
  tripsList = null
}) {
  // Parse trips list
  let activeTrips = tripsList;
  if (!activeTrips) {
    try {
      if (formData.trips_json) {
        const parsed = JSON.parse(formData.trips_json);
        if (Array.isArray(parsed) && parsed.length > 0) {
          activeTrips = parsed.filter(t => t.aktif !== false);
        }
      }
    } catch (e) {}
  }

  if (!activeTrips || activeTrips.length === 0) {
    const defaultDate = voucher.tanggal || "06/05/2026";
    const defaultNominal = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000;
    activeTrips = [{ id: 1, tgl_berangkat: defaultDate, tgl_kembali: defaultDate, nominal: defaultNominal }];
  }

  // Filter if a specific trip is selected
  const displayTrips = selectedTripId === 'all'
    ? activeTrips
    : activeTrips.filter((t, idx) => (t.id === selectedTripId || (idx + 1).toString() === selectedTripId.toString() || idx.toString() === selectedTripId.toString()));

  const tripsToRender = displayTrips.length > 0 ? displayTrips : activeTrips;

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

      {/* Render Lampiran SPPD Per-Trip */}
      {tripsToRender.map((trip, idx) => {
        const tripNum = activeTrips.findIndex(t => t.id === trip.id) + 1 || (idx + 1);
        return (
          <React.Fragment key={trip.id || idx}>
            {/* Sub-header penanda Multi-Trip (Disembunyikan saat dicetak) */}
            {activeTrips.length > 1 && (
              <div className="no-print" style={{
                background: 'rgba(99, 102, 241, 0.1)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '8px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 700,
                color: '#6366f1',
                margin: '10px 0'
              }}>
                📌 Berkas Dokumen SPPD — Trip #{tripNum} (Tgl Berangkat: {trip.tgl_berangkat} - Nominal: Rp {(Number(trip.nominal)||0).toLocaleString('id-ID')})
              </div>
            )}

            {/* 2. Telaahan Staf */}
            <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
              <TelaahanStafTransport
                voucher={voucher}
                formData={formData}
                schoolName={schoolName}
                tripData={trip}
              />
            </div>

            {/* 3. Surat Perintah Tugas (SPT) */}
            <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
              <SuratPerintahTugasTransport
                voucher={voucher}
                formData={formData}
                schoolName={schoolName}
                tripData={trip}
              />
            </div>

            {/* 4. SPD Halaman 1 */}
            <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
              <SuratPerjalananDinasHal1
                voucher={voucher}
                formData={formData}
                schoolName={schoolName}
                tripData={trip}
              />
            </div>

            {/* 5. SPD Halaman 2 (Visum) */}
            <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
              <SuratPerjalananDinasHal2Visum
                voucher={voucher}
                formData={formData}
                schoolName={schoolName}
                tripData={trip}
              />
            </div>

            {/* 6. Daftar Pengeluaran Riil */}
            <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
              <DaftarPengeluaranRiilTransport
                voucher={voucher}
                formData={formData}
                schoolName={schoolName}
                tripData={trip}
              />
            </div>

            {/* 7. Rincian Biaya Perjalanan Dinas */}
            <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
              <RincianBiayaPerjadin
                voucher={voucher}
                formData={formData}
                schoolName={schoolName}
                tripData={trip}
              />
            </div>
          </React.Fragment>
        );
      })}

      {/* 8. Daftar Tanda Terima & Laporan (Rekap Total Seluruh Trips) */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <TandaTerimaDanLaporanPerjadin
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
          tripsList={activeTrips}
        />
      </div>

      {/* 9. Bukti Pengeluaran Kas (Kuitansi Resmi BKU Total matching Lembar Ceklist) */}
      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
        <BuktiPengeluaranKasTransport
          voucher={voucher}
          formData={formData}
          schoolName={schoolName}
          useVoucherTotal={true}
        />
      </div>
    </div>
  );
}
