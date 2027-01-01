import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, CheckSquare, Square, FileText, ChevronDown, ChevronUp, Settings } from 'lucide-react';
import { printElementById, usePrintModalBodyClass } from '../../../utils/printDocument';
import LembarCeklistSPJ, { CHECKLIST_ITEMS_SPJ, isBelanjaTransport } from '../LembarCeklistSPJ';
import LembarCeklistTransport, { CHECKLIST_ITEMS_TRANSPORT } from './LembarCeklistTransport';
import KuitansiSPJ from './KuitansiSPJ';
import TandaTerimaJasa from './TandaTerimaJasa';
import SuratPerjanjianKerja from './SuratPerjanjianKerja';
import BeritaAcaraPenyelesaianPekerjaan from './BeritaAcaraPenyelesaianPekerjaan';
import FormPejabatPekerjaBBJ from './FormPejabatPekerjaBBJ';
import FormPengelolaanPerjadin from './FormPengelolaanPerjadin';

// Import Dokumen Khusus Transportasi / Perjalanan Dinas (9 Dokumen Resmi Paser)
import TelaahanStafTransport from './perjadin/TelaahanStafTransport';
import SuratPerintahTugasTransport from './perjadin/SuratPerintahTugasTransport';
import SuratPerjalananDinasHal1 from './perjadin/SuratPerjalananDinasHal1';
import SuratPerjalananDinasHal2Visum from './perjadin/SuratPerjalananDinasHal2Visum';
import DaftarPengeluaranRiilTransport from './perjadin/DaftarPengeluaranRiilTransport';
import RincianBiayaPerjadin from './perjadin/RincianBiayaPerjadin';
import TandaTerimaDanLaporanPerjadin from './perjadin/TandaTerimaDanLaporanPerjadin';
import BuktiPengeluaranKasTransport from './perjadin/BuktiPengeluaranKasTransport';
import BerkasPerjadinLengkap from './perjadin/BerkasPerjadinLengkap';

/**
 * Modal Pratinjau Cetak SPJ & Dokumen Resmi
 * Mendukung:
 * 1. Belanja Transportasi (9 Lembar Lengkap):
 *    - Checklist Perjadin & Bimtek (18 Berkas)
 *    - Telaahan Staf
 *    - Surat Perintah Tugas (SPT)
 *    - Surat Perjalanan Dinas (SPD) Hal 1
 *    - SPD Hal 2 (Visum)
 *    - Daftar Pengeluaran Riil
 *    - Rincian Biaya Perjalanan Dinas
 *    - Daftar Tanda Terima & Laporan Perjadin
 *    - Bukti Pengeluaran Kas (Kuitansi SPPD)
 * 2. Blok Belanja BBJ (5 Lembar): SPK, BA Penyelesaian Pekerjaan, Tanda Terima Jasa, Ceklist, Kuitansi
 * 3. Blok Belanja Umum: Ceklist BOSNAS + Kuitansi
 */
export default function ModalPrintPreview({
  isOpen,
  onClose,
  voucher,
  spjFormData = {},
  setSpjFormData,
  schoolName,
  onSchoolNameChange,
  verifikator1Name,
  onVerifikator1Change,
  checkedListState = {},
  onToggleCheck,
  onCheckAll,
  onUncheckAll,
  printDocTab,
  setPrintDocTab
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState('all');

  usePrintModalBodyClass(isOpen && Boolean(voucher), 'portrait');

  // Parse active trips from trips_json
  const tripsList = React.useMemo(() => {
    if (!voucher) return [];
    try {
      if (spjFormData.trips_json) {
        const parsed = JSON.parse(spjFormData.trips_json);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(t => t.aktif !== false);
        }
      }
    } catch (e) { }
    const defaultDate = voucher.tanggal ? voucher.tanggal : "06/05/2026";
    const defaultNominal = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000;
    return [{ id: 1, tgl_berangkat: defaultDate, tgl_kembali: defaultDate, nominal: defaultNominal }];
  }, [spjFormData.trips_json, voucher]);

  if (!isOpen || !voucher) return null;

  const isTransport = isBelanjaTransport(voucher);
  const isBBJ = !isTransport && (
    voucher.blok_belanja === 'bbj' ||
    voucher.sub_kategori === 'honorarium' ||
    voucher.sub_kategori === 'outsourcing' ||
    (voucher.kode_rekening || '').startsWith('5.1.02.02') ||
    (voucher.kode_rekening || '').startsWith('5.1.02.01')
  );

  const handlePrint = () => {
    const docTitle = isTransport
      ? `Berkas Perjadin - ${voucher.no_bukti || 'SPPD'}`
      : isBBJ
        ? `Dokumen SPJ Jasa - ${voucher.no_bukti || 'BBJ'}`
        : `Berkas SPJ BOSNAS - ${voucher.no_bukti || 'BKU'}`;
    printElementById('printable-document', {
      title: docTitle,
      orientation: 'portrait'
    });
  };

  const handleFieldChange = (field, val) => {
    if (setSpjFormData) {
      setSpjFormData(prev => ({
        ...prev,
        [field]: val
      }));
    }
    if (field === 'nama_kepsek') localStorage.setItem('bosnas_kepsek_name', val);
    if (field === 'nip_kepsek') localStorage.setItem('bosnas_kepsek_nip', val);
    if (field === 'nama_bendahara') localStorage.setItem('bosnas_bendahara_name', val);
    if (field === 'nip_bendahara') localStorage.setItem('bosnas_bendahara_nip', val);
  };

  return createPortal(
    <div className="print-modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.88)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      zIndex: 100001,
      padding: '20px 16px',
      overflowY: 'auto'
    }}>
      <div className="print-modal-card" style={{
        background: '#ffffff',
        color: '#1e293b',
        borderRadius: '10px',
        width: '100%',
        maxWidth: '860px',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        marginBottom: '40px'
      }}>
        {/* Top Toolbar in Modal (Hidden when printed) */}
        <div className="no-print" style={{
          padding: '14px 20px',
          background: '#0f172a',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 700 }}>
              <Printer size={16} color="#38bdf8" />
              <span>
                Pratinjau Cetak:{' '}
                {isTransport
                  ? 'Berkas Lengkap & Lampiran Perjalanan Dinas'
                  : isBBJ
                    ? 'Paket Dokumen SPJ Jasa (BBJ)'
                    : 'Berkas SPJ BOSNAS & Kuitansi'}
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '4px',
                background: isTransport
                  ? 'rgba(56, 189, 248, 0.2)'
                  : isBBJ
                    ? 'rgba(99, 102, 241, 0.2)'
                    : 'rgba(16, 185, 129, 0.2)',
                color: isTransport ? '#38bdf8' : isBBJ ? '#818cf8' : '#34d399',
                border: `1px solid ${isTransport
                    ? 'rgba(56, 189, 248, 0.4)'
                    : isBBJ
                      ? 'rgba(99, 102, 241, 0.4)'
                      : 'rgba(16, 185, 129, 0.4)'
                  }`
              }}>
                {isTransport
                  ? 'Khusus Transportasi (9 Lembar SPPD Lengkap)'
                  : isBBJ
                    ? 'Blok BBJ (4 Dokumen Jasa)'
                    : 'Blok Belanja Umum (23 Berkas)'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={handlePrint}
                style={{
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 16px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.4)'
                }}
              >
                <Printer size={14} /> Cetak Sekarang (Print / PDF)
              </button>
              <button
                onClick={onClose}
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '6px',
                  padding: '7px 12px',
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Tutup
              </button>
            </div>
          </div>

          {/* Document Switcher Tabs & Tools */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            paddingTop: '8px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            {/* TABS KHUSUS BELANJA TRANSPORTASI (9 LEMBAR PERJADIN) */}
            {isTransport ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                {/* Baris 1: Multi-Trip Filter Selector */}
                {tripsList.length > 1 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(56, 189, 248, 0.1)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{ fontWeight: 700, color: '#38bdf8' }}>🚗 Filter Per-Trip SPPD:</span>
                    <button
                      type="button"
                      onClick={() => setSelectedTripId('all')}
                      style={{
                        padding: '3px 10px',
                        fontSize: '11px',
                        borderRadius: '4px',
                        border: '1px solid',
                        cursor: 'pointer',
                        fontWeight: 700,
                        background: selectedTripId === 'all' ? '#38bdf8' : 'rgba(255, 255, 255, 0.08)',
                        color: selectedTripId === 'all' ? '#0f172a' : '#cbd5e1',
                        borderColor: selectedTripId === 'all' ? '#38bdf8' : 'rgba(255, 255, 255, 0.2)'
                      }}
                    >
                      🌟 Semua Trip ({tripsList.length} Trip)
                    </button>
                    {tripsList.map((t, idx) => {
                      const idStr = (t.id || (idx + 1)).toString();
                      const isSel = selectedTripId.toString() === idStr;
                      return (
                        <button
                          key={t.id || idx}
                          type="button"
                          onClick={() => setSelectedTripId(idStr)}
                          style={{
                            padding: '3px 10px',
                            fontSize: '11px',
                            borderRadius: '4px',
                            border: '1px solid',
                            cursor: 'pointer',
                            fontWeight: isSel ? 700 : 500,
                            background: isSel ? '#38bdf8' : 'rgba(255, 255, 255, 0.08)',
                            color: isSel ? '#0f172a' : '#cbd5e1',
                            borderColor: isSel ? '#38bdf8' : 'rgba(255, 255, 255, 0.2)'
                          }}
                        >
                          Trip #{idx + 1} ({t.tgl_berangkat} - Rp {(Number(t.nominal) || 0).toLocaleString('id-ID')})
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Baris 2: Tab Pilih Jenis Dokumen */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('all')}
                    style={getTabStyle(printDocTab === 'all', '#38bdf8')}
                  >
                    📑 Cetak Semua (9 Berkas SPPD)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('ceklist')}
                    style={getTabStyle(printDocTab === 'ceklist', '#38bdf8')}
                  >
                    1. Ceklist Perjadin
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('telaahan')}
                    style={getTabStyle(printDocTab === 'telaahan', '#38bdf8')}
                  >
                    2. Telaahan Staf
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('spt')}
                    style={getTabStyle(printDocTab === 'spt', '#38bdf8')}
                  >
                    3. SPT
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('spd_hal1')}
                    style={getTabStyle(printDocTab === 'spd_hal1', '#38bdf8')}
                  >
                    4. SPD Hal 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('spd_visum')}
                    style={getTabStyle(printDocTab === 'spd_visum', '#38bdf8')}
                  >
                    5. Visum SPPD
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('pengeluaran_riil')}
                    style={getTabStyle(printDocTab === 'pengeluaran_riil', '#38bdf8')}
                  >
                    6. Biaya Riil
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('rincian_biaya')}
                    style={getTabStyle(printDocTab === 'rincian_biaya', '#38bdf8')}
                  >
                    7. Rincian Biaya
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('tanda_terima_laporan')}
                    style={getTabStyle(printDocTab === 'tanda_terima_laporan', '#38bdf8')}
                  >
                    8. Tanda Terima &amp; Laporan
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('bukti_kas')}
                    style={getTabStyle(printDocTab === 'bukti_kas', '#38bdf8')}
                  >
                    9. Bukti Kas
                  </button>
                </div>
              </div>
            ) : (
              /* TABS UNTUK BBJ & BLOK LAINNYA */
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setPrintDocTab('ceklist')}
                  style={getTabStyle(printDocTab === 'ceklist', '#38bdf8')}
                >
                  📋 Lembar Ceklist (23 Berkas)
                </button>

                {isBBJ && (
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('spk')}
                    style={getTabStyle(printDocTab === 'spk', '#818cf8')}
                  >
                    📜 Surat Perjanjian Kerja (SPK)
                  </button>
                )}

                {isBBJ && (
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('bapp')}
                    style={getTabStyle(printDocTab === 'bapp', '#a78bfa')}
                  >
                    📄 BA Penyelesaian Pekerjaan
                  </button>
                )}

                {isBBJ && (
                  <button
                    type="button"
                    onClick={() => setPrintDocTab('tanda_terima')}
                    style={getTabStyle(printDocTab === 'tanda_terima', '#818cf8')}
                  >
                    📝 Tanda Terima Biaya Jasa
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPrintDocTab('kuitansi')}
                  style={getTabStyle(printDocTab === 'kuitansi', '#34d399')}
                >
                  🧾 Bukti Pengeluaran Kas
                </button>

                <button
                  type="button"
                  onClick={() => setPrintDocTab('all')}
                  style={getTabStyle(printDocTab === 'all', '#38bdf8')}
                >
                  📑 Cetak Semua {isBBJ ? '(5 Dokumen BBJ)' : '(Ceklist + Bukti Kas)'}
                </button>
              </div>
            )}

            {/* Sub-tools jika tab Ceklist aktif */}
            {(printDocTab === 'ceklist' || (!isTransport && printDocTab === 'all')) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={onCheckAll}
                  style={{
                    padding: '5px 10px',
                    fontSize: '11px',
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: '#34d399',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                  title="Centang semua 'Ada' dan 'Sesuai' pada checklist"
                >
                  ✓ Centang Semua Sesuai
                </button>
                <button
                  type="button"
                  onClick={onUncheckAll}
                  style={{
                    padding: '5px 10px',
                    fontSize: '11px',
                    background: 'rgba(239, 68, 68, 0.12)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                  title="Kosongkan semua tanda centang"
                >
                  ✕ Kosongkan Form
                </button>
              </div>
            )}
          </div>

          {/* Pengaturan Nama Sekolah & Verifikator 1 / Toggle Form */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '11.5px',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Nama Sekolah:</span>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => onSchoolNameChange(e.target.value)}
                  placeholder="Nama Sekolah"
                  style={{
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#f8fafc',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '11.5px',
                    width: '190px'
                  }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Verifikator 1:</span>
                <input
                  type="text"
                  value={verifikator1Name}
                  onChange={(e) => onVerifikator1Change(e.target.value)}
                  placeholder="Nama Verifikator 1"
                  style={{
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#f8fafc',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '11.5px',
                    width: '190px'
                  }}
                />
              </div>
            </div>

            {/* Toggle Pengaturan Form Transport / BBJ */}
            {(isTransport || isBBJ) && (
              <button
                type="button"
                onClick={() => setShowSettings(!showSettings)}
                style={{
                  background: isTransport ? 'rgba(56, 189, 248, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                  border: `1px solid ${isTransport ? 'rgba(56, 189, 248, 0.35)' : 'rgba(99, 102, 241, 0.35)'}`,
                  color: isTransport ? '#38bdf8' : '#a5b4fc',
                  padding: '3px 10px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Settings size={12} />
                <span>
                  {showSettings
                    ? `Sembunyikan Form ${isTransport ? 'Perjadin' : 'Jasa'}`
                    : `Edit Data ${isTransport ? 'Perjalanan Dinas' : 'Pejabat & Pekerja'}`}
                </span>
                {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            )}
          </div>

          {/* Form Dinamis Pengaturan Langsung di Preview */}
          {showSettings && (
            <div style={{ marginTop: '4px' }}>
              {isTransport ? (
                <FormPengelolaanPerjadin
                  formData={spjFormData}
                  onChange={handleFieldChange}
                  totalNominal={Number(voucher.total_pengeluaran || voucher.pengeluaran) || 450000}
                  schoolName={schoolName}
                  voucher={voucher}
                />
              ) : isBBJ ? (
                <FormPejabatPekerjaBBJ
                  formData={spjFormData}
                  onChange={handleFieldChange}
                  totalNominal={Number(voucher.total_pengeluaran || voucher.pengeluaran) || 0}
                  schoolName={schoolName}
                  onSchoolNameChange={onSchoolNameChange}
                />
              ) : null}
            </div>
          )}
        </div>

        {/* Printable Area Container */}
        <div id="printable-document" style={{
          background: '#ffffff',
          color: '#000000',
          padding: '16px'
        }}>
          {/* ============================================================== */}
          {/* JIKA KHUSUS BELANJA TRANSPORTASI                                */}
          {/* ============================================================== */}
          {isTransport ? (
            <div>
              {/* CETAK SEMUA 9 DOKUMEN PERJADIN (MENDUKUNG MULTI-TRIP) */}
              {printDocTab === 'all' && (
                <BerkasPerjadinLengkap
                  voucher={voucher}
                  formData={spjFormData}
                  schoolName={schoolName}
                  checkedItems={checkedListState}
                  onToggleCheck={onToggleCheck}
                  selectedTripId={selectedTripId}
                  tripsList={tripsList}
                />
              )}

              {/* 1. Ceklist Perjadin */}
              {printDocTab === 'ceklist' && (
                <LembarCeklistTransport
                  voucher={voucher}
                  sekolah={schoolName}
                  verifikator1={verifikator1Name}
                  checkedItems={checkedListState}
                  onToggleCheck={onToggleCheck}
                  catatan={spjFormData.catatan}
                />
              )}

              {/* Helper untuk mengambil list trip yang akan dirender pada tab spesifik */}
              {(() => {
                if (printDocTab === 'ceklist' || printDocTab === 'all') return null;

                const targetTrips = selectedTripId === 'all'
                  ? tripsList
                  : tripsList.filter((t, idx) => (t.id || (idx + 1)).toString() === selectedTripId.toString());
                const renderTrips = targetTrips.length > 0 ? targetTrips : tripsList;

                return (
                  <div>
                    {renderTrips.map((trip, idx) => (
                      <React.Fragment key={trip.id || idx}>
                        {/* 2. Telaahan Staf */}
                        {printDocTab === 'telaahan' && (
                          <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                            <TelaahanStafTransport
                              voucher={voucher}
                              formData={spjFormData}
                              schoolName={schoolName}
                              tripData={trip}
                            />
                          </div>
                        )}

                        {/* 3. Surat Perintah Tugas (SPT) */}
                        {printDocTab === 'spt' && (
                          <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                            <SuratPerintahTugasTransport
                              voucher={voucher}
                              formData={spjFormData}
                              schoolName={schoolName}
                              tripData={trip}
                            />
                          </div>
                        )}

                        {/* 4. SPD Halaman 1 */}
                        {printDocTab === 'spd_hal1' && (
                          <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                            <SuratPerjalananDinasHal1
                              voucher={voucher}
                              formData={spjFormData}
                              schoolName={schoolName}
                              tripData={trip}
                            />
                          </div>
                        )}

                        {/* 5. SPD Halaman 2 (Visum) */}
                        {printDocTab === 'spd_visum' && (
                          <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                            <SuratPerjalananDinasHal2Visum
                              voucher={voucher}
                              formData={spjFormData}
                              schoolName={schoolName}
                              tripData={trip}
                            />
                          </div>
                        )}

                        {/* 6. Daftar Pengeluaran Riil */}
                        {printDocTab === 'pengeluaran_riil' && (
                          <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                            <DaftarPengeluaranRiilTransport
                              voucher={voucher}
                              formData={spjFormData}
                              schoolName={schoolName}
                              tripData={trip}
                            />
                          </div>
                        )}

                        {/* 7. Rincian Biaya Perjadin */}
                        {printDocTab === 'rincian_biaya' && (
                          <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                            <RincianBiayaPerjadin
                              voucher={voucher}
                              formData={spjFormData}
                              schoolName={schoolName}
                              tripData={trip}
                            />
                          </div>
                        )}
                      </React.Fragment>
                    ))}

                    {/* 8. Daftar Tanda Terima & Laporan Perjadin (1 Dokumen Rekap) */}
                    {printDocTab === 'tanda_terima_laporan' && (
                      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                        <TandaTerimaDanLaporanPerjadin
                          voucher={voucher}
                          formData={spjFormData}
                          schoolName={schoolName}
                          tripsList={renderTrips}
                        />
                      </div>
                    )}

                    {/* 9. Bukti Pengeluaran Kas (Kuitansi BKU Total matching Lembar Ceklist) */}
                    {printDocTab === 'bukti_kas' && (
                      <div className="page-print-item" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
                        <BuktiPengeluaranKasTransport
                          voucher={voucher}
                          formData={spjFormData}
                          schoolName={schoolName}
                          useVoucherTotal={true}
                        />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            /* ============================================================== */
            /* JIKA BLOK UMUM ATAU BBJ                                        */
            /* ============================================================== */
            <div>
              {/* HALAMAN 1: LEMBAR CEKLIST KELENGKAPAN BERKAS (23 BERKAS) */}
              {(printDocTab === 'ceklist' || printDocTab === 'all') && (
                <div>
                  <LembarCeklistSPJ
                    voucher={voucher}
                    sekolah={schoolName}
                    verifikator1={verifikator1Name}
                    catatan={spjFormData.catatan}
                    checkedItems={checkedListState}
                    onToggleCheck={onToggleCheck}
                  />
                </div>
              )}

              {/* HALAMAN 2: SURAT PERJANJIAN KERJA (SPK) - KHUSUS BBJ */}
              {isBBJ && (printDocTab === 'spk' || printDocTab === 'all') && (
                <div>
                  {printDocTab === 'all' && (
                    <div className="print-page-break" style={{ height: '30px', borderTop: '1px dashed #cbd5e1', margin: '20px 0' }} />
                  )}
                  <SuratPerjanjianKerja
                    voucher={voucher}
                    spjData={spjFormData}
                    schoolName={schoolName}
                    kepsekName={spjFormData.nama_kepsek}
                    kepsekNip={spjFormData.nip_kepsek}
                    pekerjaName={spjFormData.nama_vendor}
                    jabatanPekerja={spjFormData.jabatan_pekerja}
                    volKerja={spjFormData.vol_pekerja}
                    satuanKerja={spjFormData.satuan_pekerja}
                  />
                </div>
              )}

              {/* HALAMAN 2B: BERITA ACARA PENYELESAIAN PEKERJAAN (BAPP) - KHUSUS BBJ */}
              {isBBJ && (printDocTab === 'bapp' || printDocTab === 'all') && (
                <div>
                  {printDocTab === 'all' && (
                    <div className="print-page-break" style={{ height: '30px', borderTop: '1px dashed #cbd5e1', margin: '20px 0' }} />
                  )}
                  <BeritaAcaraPenyelesaianPekerjaan
                    voucher={voucher}
                    spjData={spjFormData}
                    schoolName={schoolName}
                    kepsekName={spjFormData.nama_kepsek}
                    kepsekNip={spjFormData.nip_kepsek}
                    pekerjaName={spjFormData.nama_vendor}
                    jabatanPekerja={spjFormData.jabatan_pekerja}
                    volKerja={spjFormData.vol_pekerja}
                    satuanKerja={spjFormData.satuan_pekerja}
                  />
                </div>
              )}

              {/* HALAMAN 3: DAFTAR TANDA TERIMA BIAYA JASA - KHUSUS BBJ */}
              {isBBJ && (printDocTab === 'tanda_terima' || printDocTab === 'all') && (
                <div>
                  {printDocTab === 'all' && (
                    <div className="print-page-break" style={{ height: '30px', borderTop: '1px dashed #cbd5e1', margin: '20px 0' }} />
                  )}
                  <TandaTerimaJasa
                    voucher={voucher}
                    spjData={spjFormData}
                    schoolName={schoolName}
                    kepsekName={spjFormData.nama_kepsek}
                    kepsekNip={spjFormData.nip_kepsek}
                    bendaharaName={spjFormData.nama_bendahara}
                    bendaharaNip={spjFormData.nip_bendahara}
                    pekerjaName={spjFormData.nama_vendor}
                    jabatanPekerja={spjFormData.jabatan_pekerja}
                    volKerja={spjFormData.vol_pekerja}
                    satuanKerja={spjFormData.satuan_pekerja}
                  />
                </div>
              )}

              {/* HALAMAN 4: KUITANSI / BUKTI PEMBAYARAN RESMI PEMKAB PASER */}
              {(printDocTab === 'kuitansi' || printDocTab === 'all') && (
                <div>
                  {printDocTab === 'all' && (
                    <div className="print-page-break" style={{ height: '30px', borderTop: '1px dashed #cbd5e1', margin: '20px 0' }} />
                  )}
                  <KuitansiSPJ
                    voucher={voucher}
                    spjData={spjFormData}
                    schoolName={schoolName}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function getTabStyle(isActive, activeColor = '#38bdf8') {
  return {
    padding: '5px 10px',
    fontSize: '11.5px',
    fontWeight: 600,
    borderRadius: '6px',
    cursor: 'pointer',
    border: '1px solid',
    background: isActive ? activeColor : 'rgba(255, 255, 255, 0.06)',
    color: isActive ? '#0f172a' : '#cbd5e1',
    borderColor: isActive ? activeColor : 'rgba(255, 255, 255, 0.15)',
    transition: 'all 0.15s ease'
  };
}
