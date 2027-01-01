import React from 'react';
import {
  X, Check, Clock, AlertTriangle, AlertCircle, CheckCircle2,
  Building2, Save, Printer, Plus
} from 'lucide-react';
import { formatRupiah } from '../../../services/api';
import { angkaTerbilang } from './laporanConstants';
import { isBelanjaTransport } from '../LembarCeklistSPJ';
import FormPejabatPekerjaBBJ from './FormPejabatPekerjaBBJ';
import FormPengelolaanPerjadin from './FormPengelolaanPerjadin';
import FormInputPajakBelanja from './FormInputPajakBelanja';

/**
 * Modal Input Kontrol Kelengkapan SPJ & Persiapan Dokumen Cetak
 */
export default function ModalSPJKontrol({
  isOpen,
  onClose,
  selectedVoucher,
  spjFormData,
  setSpjFormData,
  isSavingSPJ,
  spjSaveMsg,
  onSaveSPJControl,
  onOpenPrintPreview,
  onOpenAddWithCode
}) {
  if (!isOpen || !selectedVoucher) return null;

  const isTransport = isBelanjaTransport(selectedVoucher);
  const isBBJ = !isTransport && (
    selectedVoucher.blok_belanja === 'bbj' ||
    selectedVoucher.sub_kategori === 'honorarium' ||
    selectedVoucher.sub_kategori === 'outsourcing' ||
    (selectedVoucher.kode_rekening || '').startsWith('5.1.02.02') ||
    (selectedVoucher.kode_rekening || '').startsWith('5.1.02.01')
  );

  const handleBBJChange = (field, val) => {
    setSpjFormData(prev => ({
      ...prev,
      [field]: val
    }));
    if (field === 'nama_kepsek') localStorage.setItem('bosnas_kepsek_name', val);
    if (field === 'nip_kepsek') localStorage.setItem('bosnas_kepsek_nip', val);
    if (field === 'nama_bendahara') localStorage.setItem('bosnas_bendahara_name', val);
    if (field === 'nip_bendahara') localStorage.setItem('bosnas_bendahara_nip', val);
  };

  const handleTransportChange = (field, val) => {
    setSpjFormData(prev => ({
      ...prev,
      [field]: val
    }));
    if (field === 'nama_kepsek') localStorage.setItem('bosnas_kepsek_name', val);
    if (field === 'nip_kepsek') localStorage.setItem('bosnas_kepsek_nip', val);
    if (field === 'nama_bendahara') localStorage.setItem('bosnas_bendahara_name', val);
    if (field === 'nip_bendahara') localStorage.setItem('bosnas_bendahara_nip', val);
  };

  const handleTaxChange = (field, val) => {
    setSpjFormData(prev => ({
      ...prev,
      [field]: val
    }));
  };

  return (
    <div className="no-print modal-spj-kontrol-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.82)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      padding: '20px'
    }}>
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        width: '100%',
        maxWidth: '850px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.65)',
        overflow: 'hidden'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.02)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                background: '#2563eb',
                color: '#fff',
                padding: '3px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 800
              }}>
                {selectedVoucher.no_bukti}
              </span>
              {selectedVoucher.tahun && (
                <span style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#cbd5e1',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  border: '1px solid var(--border-subtle)'
                }}>
                  T.A. {selectedVoucher.tahun}
                </span>
              )}
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Kontrol & Verifikasi Kelengkapan SPJ
              </h3>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Verifikasi rincian belanja, data rekanan/vendor, serta status kelengkapan sebelum mencetak dokumen kuitansi.
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              borderRadius: '6px',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Alert jika kode rekening belum ada di referensi */}
          {!selectedVoucher.has_referensi && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <AlertTriangle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: 800, color: '#ef4444', fontSize: '13.5px' }}>
                    Kode Rekening Belum Ada di Master Referensi!
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.5 }}>
                    Transaksi ini menggunakan kode <code>{selectedVoucher.kode_rekening}</code> yang belum terdaftar.
                    Silakan buat kode referensi baru agar rincian objek dan aturan pajak otomatis terhubung.
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenAddWithCode(selectedVoucher.missing_kodes?.[0] || selectedVoucher.kode_rekening);
                }}
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Plus size={14} /> Buat Referensi Baru
              </button>
            </div>
          )}

          {/* Ringkasan Voucher & Terbilang */}
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 20px'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  No. Bukti / BKU
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--accent-primary)', marginTop: '2px' }}>
                  {selectedVoucher.no_bukti}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Tanggal Voucher
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {selectedVoucher.tanggal}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Total Pembelanjaan
                </div>
                <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--expense)', marginTop: '2px' }}>
                  {formatRupiah(selectedVoucher.total_pengeluaran)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Status Kelengkapan Saat Ini
                </div>
                <div style={{ marginTop: '4px' }}>
                  {selectedVoucher.status_kelengkapan === 'siap_cetak' && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      backgroundColor: '#dcfce7',
                      color: '#15803d',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      border: '1px solid #bbf7d0'
                    }}>
                      <Check size={13} strokeWidth={2.5} /> Siap Cetak
                    </span>
                  )}
                  {selectedVoucher.status_kelengkapan === 'perlu_vendor' && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      backgroundColor: '#fef3c7',
                      color: '#b45309',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      border: '1px solid #fde68a'
                    }}>
                      <Clock size={13} strokeWidth={2.5} /> Perlu Vendor
                    </span>
                  )}
                  {selectedVoucher.status_kelengkapan === 'belum_ada_referensi' && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      backgroundColor: '#fee2e2',
                      color: '#b91c1c',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      border: '1px solid #fecaca'
                    }}>
                      <AlertTriangle size={13} strokeWidth={2.5} /> Belum Ada Referensi
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Terbilang Nilai Belanja */}
            <div style={{
              padding: '10px 14px',
              background: 'rgba(99, 102, 241, 0.08)',
              borderRadius: 'var(--radius-sm)',
              border: '1px dashed rgba(99, 102, 241, 0.25)',
              fontSize: '12.5px',
              color: '#a5b4fc',
              fontStyle: 'italic'
            }}>
              <strong>Terbilang:</strong> {angkaTerbilang(selectedVoucher.total_pengeluaran)}
            </div>
          </div>

          {/* Rincian Sub-item Belanja (Jika lebih dari 1 transaksi digabungkan) */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Rincian Transaksi Belanja Tergabung ({selectedVoucher.item_count} Sub-Item)
            </div>
            <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '8px 10px', width: '30px' }}>#</th>
                    <th style={{ padding: '8px 10px', width: '150px' }}>Kode Rekening</th>
                    <th style={{ padding: '8px 10px' }}>Uraian Belanja</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center', width: '90px' }}>Pajak</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right', width: '120px' }}>Pengeluaran</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedVoucher.sub_items?.map((sub, idx) => (
                    <tr key={sub.id || idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '8px 10px', color: 'var(--text-muted)' }}>{idx + 1}</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#818cf8' }}>
                        <div>{sub.kode_rekening}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'sans-serif' }}>
                          {sub.referensi_objek}
                        </div>
                      </td>
                      <td style={{ padding: '8px 10px', color: 'var(--text-primary)' }}>{sub.uraian}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: '2px', flexWrap: 'wrap', justifyContent: 'center' }}>
                          {sub.ppn && <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '1px 4px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>PPN</span>}
                          {sub.pph21 && <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '1px 4px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>PPh21</span>}
                          {sub.pph23 && <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '1px 4px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>PPh23</span>}
                          {sub.pph4 && <span style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', padding: '1px 4px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>PPh4</span>}
                          {!sub.ppn && !sub.pph21 && !sub.pph23 && !sub.pph4 && <span style={{ color: 'var(--text-muted)' }}>-</span>}
                        </div>
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: 'var(--expense)' }}>
                        {formatRupiah(sub.pengeluaran)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form Pengaturan Dinamis Pejabat & Pekerja SPJ Jasa (Khusus Blok Belanja BBJ) */}
          {isBBJ && (
            <FormPejabatPekerjaBBJ
              formData={spjFormData}
              onChange={handleBBJChange}
              totalNominal={Number(selectedVoucher?.total_pengeluaran || selectedVoucher?.pengeluaran) || 0}
            />
          )}

          {/* Form Pengelolaan Perjalanan Dinas (Khusus Belanja Transportasi) */}
          {isTransport && (
            <FormPengelolaanPerjadin
              formData={spjFormData}
              onChange={handleTransportChange}
              onSave={onSaveSPJControl}
              onOpenPrint={onOpenPrintPreview}
              totalNominal={Number(selectedVoucher.total_pengeluaran || selectedVoucher.pengeluaran) || 450000}
              voucher={selectedVoucher}
            />
          )}

          {/* Form Input Pajak Terpadu Ditiap Jenis Belanja (BHP, BBJ, BJJ, BHM, Transportasi) */}
          <FormInputPajakBelanja
            blokBelanja={isTransport ? 'transport' : selectedVoucher.blok_belanja || 'bhp'}
            totalNominal={Number(selectedVoucher.total_pengeluaran || selectedVoucher.pengeluaran) || 0}
            voucher={selectedVoucher}
            formData={spjFormData}
            onChange={handleTaxChange}
          />

          {/* Form Input Kontrol Data Rekanan / Vendor (Disembunyikan jika transport karena sudah dihandle lengkap oleh FormPengelolaanPerjadin) */}
          {!isTransport && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '18px 20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Building2 size={16} color="#818cf8" />
                <h4 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Form Kontrol Rekanan / Vendor &amp; Penentuan Status Kelengkapan
                </h4>
              </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                  Nama Rekanan / Penerima / Toko *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Toko Buku Graha / CV. Anugerah / Nama Pribadi"
                  value={spjFormData.nama_vendor}
                  onChange={(e) => setSpjFormData({ ...spjFormData, nama_vendor: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                  NPWP / NIK Rekanan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 01.234.567.8-012.000 / NIK KTP"
                  value={spjFormData.npwp_vendor}
                  onChange={(e) => setSpjFormData({ ...spjFormData, npwp_vendor: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                  Alamat Rekanan / Toko
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Jl. Basuki Rahmat No. 10, Samarinda"
                  value={spjFormData.alamat_vendor}
                  onChange={(e) => setSpjFormData({ ...spjFormData, alamat_vendor: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                  Catatan / Keperluan Tambahan SPJ
                </label>
                <input
                  type="text"
                  placeholder="Catatan verifikasi atau nomor kuitansi toko (opsional)..."
                  value={spjFormData.catatan}
                  onChange={(e) => setSpjFormData({ ...spjFormData, catatan: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Status Kelengkapan Selector */}
              <div style={{ gridColumn: '1 / -1', marginTop: '4px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Tetapkan Status Kelengkapan:
                </label>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: spjFormData.status_kelengkapan === 'siap_cetak' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                    background: spjFormData.status_kelengkapan === 'siap_cetak' ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-primary)',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: spjFormData.status_kelengkapan === 'siap_cetak' ? '#10b981' : 'var(--text-secondary)'
                  }}>
                    <input
                      type="radio"
                      name="status_kelengkapan"
                      value="siap_cetak"
                      checked={spjFormData.status_kelengkapan === 'siap_cetak'}
                      onChange={() => setSpjFormData({ ...spjFormData, status_kelengkapan: 'siap_cetak' })}
                    />
                    <Check size={14} /> <span>Siap Cetak (Lengkap & Terverifikasi)</span>
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: spjFormData.status_kelengkapan === 'perlu_vendor' ? '1px solid #f59e0b' : '1px solid var(--border-subtle)',
                    background: spjFormData.status_kelengkapan === 'perlu_vendor' ? 'rgba(245, 158, 11, 0.12)' : 'var(--bg-primary)',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: spjFormData.status_kelengkapan === 'perlu_vendor' ? '#f59e0b' : 'var(--text-secondary)'
                  }}>
                    <input
                      type="radio"
                      name="status_kelengkapan"
                      value="perlu_vendor"
                      checked={spjFormData.status_kelengkapan === 'perlu_vendor'}
                      onChange={() => setSpjFormData({ ...spjFormData, status_kelengkapan: 'perlu_vendor' })}
                    />
                    <Clock size={14} /> <span>Perlu Vendor (Menunggu Data Toko/Kuitansi)</span>
                  </label>
                </div>
              </div>

              {/* Status Message */}
              {spjSaveMsg && (
                <div style={{
                  gridColumn: '1 / -1',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#10b981',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <CheckCircle2 size={14} /> {spjSaveMsg}
                </div>
              )}

              {/* Status Kelayakan Cetak & Info Transport */}
              {isTransport ? (
                <div style={{
                  gridColumn: '1 / -1',
                  marginTop: '4px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  color: '#38bdf8',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <CheckCircle2 size={15} />
                  <div>
                    <strong>Tersedia Lembar Checklist Perjalanan Dinas &amp; Bimtek (18 Berkas):</strong> Dokumen khusus verifikasi belanja transportasi resmi Kabupaten Paser &amp; Kuitansi siap dicetak.
                  </div>
                </div>
              ) : isBBJ ? (
                <div style={{
                  gridColumn: '1 / -1',
                  marginTop: '4px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(99, 102, 241, 0.12)',
                  border: '1px solid rgba(99, 102, 241, 0.35)',
                  color: '#818cf8',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <CheckCircle2 size={15} />
                  <div>
                    <strong>Tersedia Paket Dokumen Lengkap SPJ Jasa (BBJ):</strong> Surat Perjanjian Kerja (SPK), Daftar Tanda Terima Biaya Jasa, Lembar Ceklist BOSNAS, dan Kuitansi siap dicetak.
                  </div>
                </div>
              ) : (
                <div style={{
                  gridColumn: '1 / -1',
                  marginTop: '4px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  color: '#10b981',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <CheckCircle2 size={15} />
                  <div>
                    <strong>Tersedia Lembar Checklist SPJ BOSNAS (23 Berkas):</strong> Dokumen checklist belanja barang/jasa resmi Pemerintah Kabupaten Paser &amp; Kuitansi Pembayaran siap dicetak.
                  </div>
                </div>
              )}
            </div>
          </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.02)',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: '8px 16px', fontSize: '12.5px' }}
          >
            Tutup
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={onSaveSPJControl}
              disabled={isSavingSPJ}
              className="btn btn-secondary"
              style={{
                padding: '8px 16px',
                fontSize: '12.5px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 600
              }}
            >
              <Save size={14} />
              <span>{isSavingSPJ ? 'Menyimpan...' : 'Simpan Kontrol'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPrintPreview}
              style={{
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 18px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.35)',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            >
              <Printer size={15} /> Cetak Lembar SPJ / Kuitansi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
