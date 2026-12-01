import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus, Printer, RefreshCw, Edit2, Trash2, Image, FileText,
  Calendar, Check, X, Building2, Upload, AlertCircle, Sparkles, FileUp, CheckCircle2
} from 'lucide-react';
import { fetchUsulKIB, saveUsulKIB, deleteUsulKIB, syncKIBFromBHM } from '../../laporanApi';
import LembarCetakUsulKIB from './LembarCetakUsulKIB';
import ModalImportPdfKIB from './ModalImportPdfKIB';
import { printElementById, usePrintModalBodyClass } from '../../../../utils/printDocument';

const BULAN_OPTIONS = [
  { value: 'all', label: 'Semua Bulan' },
  { value: '01', label: '01 - Januari' },
  { value: '02', label: '02 - Februari' },
  { value: '03', label: '03 - Maret' },
  { value: '04', label: '04 - April' },
  { value: '05', label: '05 - Mei' },
  { value: '06', label: '06 - Juni' },
  { value: '07', label: '07 - Juli' },
  { value: '08', label: '08 - Agustus' },
  { value: '09', label: '09 - September' },
  { value: '10', label: '10 - Oktober' },
  { value: '11', label: '11 - November' },
  { value: '12', label: '12 - Desember' }
];

export default function SubPageUsulKIB({
  selectedYear = '2026',
  availableYears = ['2026', '2025', '2024', '2023'],
  schoolName = 'SDN 007 Long Ikis'
}) {
  const [kibYear, setKibYear] = useState(selectedYear || '2026');
  const [kibMonth, setKibMonth] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isImportPdfModalOpen, setIsImportPdfModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [statusBanner, setStatusBanner] = useState(null);

  usePrintModalBodyClass(isPrintModalOpen, 'landscape');

  // Form State
  const [formData, setFormData] = useState({
    tahun: selectedYear || '2026',
    bulan: 'all',
    tahap: 'Dana BOSNAS Tahap 1',
    no_bukti: '',
    nama_barang: '',
    merk_type: '',
    bahan: '',
    tgl_pembelian: '',
    asal_usul: 'Dana BOSNAS Tahap 1',
    jumlah_unit: 1,
    harga_unit: 0,
    jumlah_harga: 0,
    foto_barang: '',
    nama_kepsek: localStorage.getItem('bosnas_kepsek_name') || 'Mustasiuddin, S.Pd',
    nip_kepsek: localStorage.getItem('bosnas_kepsek_nip') || '198008102005021004',
    nama_penyimpan: 'Tika Nofela, S.Pd',
    nip_penyimpan: '1993112122020122020',
    tgl_dokumen: ''
  });

  const [formError, setFormError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  // Load KIB Items
  const loadKIBData = async () => {
    try {
      setLoading(true);
      const data = await fetchUsulKIB({ tahun: kibYear, bulan: kibMonth });
      setItems(data);
    } catch (err) {
      console.error('Error loadKIBData:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKIBData();
  }, [kibYear, kibMonth]);

  // Sync from BHM BKU
  const handleSyncFromBHM = async () => {
    try {
      setSyncing(true);
      const res = await syncKIBFromBHM(kibYear);
      await loadKIBData();
      alert(`Sinkronisasi selesai! ${res.synced_count || 0} item baru ditambahkan dari transaksi Belanja Modal (BHM).`);
    } catch (err) {
      alert('Gagal sinkronisasi data: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingItem(null);
    const defaultDate = `15-${kibMonth !== 'all' ? kibMonth : '05'}-${kibYear}`;
    setFormData({
      tahun: kibYear !== 'all' ? kibYear : '2026',
      bulan: kibMonth !== 'all' ? kibMonth : '05',
      tahap: 'Dana BOSNAS Tahap 1',
      no_bukti: '',
      nama_barang: '',
      merk_type: '',
      bahan: '',
      tgl_pembelian: defaultDate,
      asal_usul: 'Dana BOSNAS Tahap 1',
      jumlah_unit: 1,
      harga_unit: 0,
      jumlah_harga: 0,
      foto_barang: '',
      nama_kepsek: localStorage.getItem('bosnas_kepsek_name') || 'Mustasiuddin, S.Pd',
      nip_kepsek: localStorage.getItem('bosnas_kepsek_nip') || '198008102005021004',
      nama_penyimpan: 'Tika Nofela, S.Pd',
      nip_penyimpan: '1993112122020122020',
      tgl_dokumen: `15 Mei ${kibYear !== 'all' ? kibYear : '2026'}`
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      id: item.id,
      tahun: item.tahun || kibYear,
      bulan: item.bulan || 'all',
      tahap: item.tahap || 'Dana BOSNAS Tahap 1',
      no_bukti: item.no_bukti || '',
      nama_barang: item.nama_barang || '',
      merk_type: item.merk_type || '',
      bahan: item.bahan || '',
      tgl_pembelian: item.tgl_pembelian || '',
      asal_usul: item.asal_usul || 'Dana BOSNAS Tahap 1',
      jumlah_unit: item.jumlah_unit || 1,
      harga_unit: item.harga_unit || 0,
      jumlah_harga: item.jumlah_harga || 0,
      foto_barang: item.foto_barang || '',
      nama_kepsek: item.nama_kepsek || 'Mustasiuddin, S.Pd',
      nip_kepsek: item.nip_kepsek || '198008102005021004',
      nama_penyimpan: item.nama_penyimpan || 'Tika Nofela, S.Pd',
      nip_penyimpan: item.nip_penyimpan || '1993112122020122020',
      tgl_dokumen: item.tgl_dokumen || ''
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Handle Photo Upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran foto maksimal 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, foto_barang: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Handle Save
  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!formData.nama_barang.trim()) {
      setFormError('Nama / Jenis Barang wajib diisi!');
      return;
    }

    try {
      setSaveLoading(true);
      await saveUsulKIB(formData);
      setIsFormModalOpen(false);
      await loadKIBData();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan usulan KIB.');
    } finally {
      setSaveLoading(false);
    }
  };

  // Handle Delete
  const handleDeleteItem = async (item) => {
    if (window.confirm(`Yakin ingin menghapus aset/barang "${item.nama_barang}" dari daftar usulan KIB?`)) {
      try {
        await deleteUsulKIB(item.id);
        await loadKIBData();
      } catch (err) {
        alert(err.message || 'Gagal menghapus item');
      }
    }
  };

  // Hitung Total
  const totalJumlahHarga = items.reduce((sum, i) => sum + (Number(i.jumlah_harga) || 0), 0);

  return (
    <div className="subpage-usul-kib-container" style={{ width: '100%' }}>
      {/* Header Bar Sub Halaman KIB */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg, 12px)',
        padding: '18px 22px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              background: 'rgba(245, 158, 11, 0.2)',
              color: '#f59e0b',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 800,
              border: '1px solid rgba(245, 158, 11, 0.35)'
            }}>
              MODUL ASET (KIB)
            </span>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Daftar Usulan Belanja Barang / Aset (KIB)
            </h2>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
            Kelola data usulan barang inventaris, foto fisik barang, rincian harga per unit, dan cetak lembar format resmi Paser.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setIsImportPdfModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)'
            }}
          >
            <FileUp size={14} />
            <span>Import PDF BHM</span>
          </button>

          <button
            type="button"
            onClick={handleSyncFromBHM}
            disabled={syncing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              background: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkron dari BHM (BKU)'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
            }}
          >
            <Plus size={14} />
            <span>Tambah Usulan Aset</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)'
            }}
          >
            <Printer size={14} />
            <span>Cetak Lembar KIB (Print / PDF)</span>
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {statusBanner && (
        <div style={{
          marginBottom: '14px',
          padding: '10px 16px',
          borderRadius: '8px',
          fontSize: '12.5px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          background: 'rgba(16, 185, 129, 0.14)',
          color: '#34d399',
          border: '1px solid rgba(16, 185, 129, 0.35)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} />
            <span>{statusBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Filter Toolbar (Tahun & Bulan) */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md, 8px)',
        padding: '12px 18px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* Filter Tahun */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Tahun:</span>
            <select
              value={kibYear}
              onChange={(e) => setKibYear(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">Semua Tahun</option>
              {availableYears.map(yr => (
                <option key={yr} value={yr}>Tahun {yr}</option>
              ))}
            </select>
          </div>

          {/* Filter Bulan */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Bulan:</span>
            <select
              value={kibMonth}
              onChange={(e) => setKibMonth(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {BULAN_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Ringkasan Nilai Aset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Total {items.length} Item Usulan:
          </span>
          <span style={{
            fontSize: '14px',
            fontWeight: 800,
            color: '#f59e0b',
            background: 'rgba(245, 158, 11, 0.12)',
            padding: '3px 10px',
            borderRadius: '6px',
            border: '1px solid rgba(245, 158, 11, 0.3)'
          }}>
            Rp {totalJumlahHarga.toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      {/* Tabel Data Usulan Belanja Barang/Aset */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg, 12px)',
        overflow: 'hidden',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.05)'
      }}>
        <div style={{ overflowX: 'auto', maxHeight: '520px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
            <thead>
              <tr style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontWeight: 700
              }}>
                <th style={{ padding: '12px 10px', width: '40px', textAlign: 'center' }}>No</th>
                <th style={{ padding: '12px 10px', width: '75px', textAlign: 'center' }}>Foto</th>
                <th style={{ padding: '12px 12px' }}>Nama / Jenis Barang</th>
                <th style={{ padding: '12px 10px' }}>Merk / Type</th>
                <th style={{ padding: '12px 10px' }}>Bahan</th>
                <th style={{ padding: '12px 10px' }}>Tgl Pembelian</th>
                <th style={{ padding: '12px 10px' }}>Asal Usul</th>
                <th style={{ padding: '12px 10px', textAlign: 'center', width: '60px' }}>Unit</th>
                <th style={{ padding: '12px 12px', textAlign: 'right' }}>Harga/Unit</th>
                <th style={{ padding: '12px 12px', textAlign: 'right' }}>Jumlah Harga</th>
                <th style={{ padding: '12px 10px', textAlign: 'center', width: '80px' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="11" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Memuat data usulan KIB...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ padding: '40px', textAlign: 'center' }}>
                    <div style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Belum ada data usulan belanja barang/aset untuk filter Tahun {kibYear}.
                    </div>
                    <button
                      type="button"
                      onClick={handleSyncFromBHM}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: 'rgba(56, 189, 248, 0.15)',
                        color: '#38bdf8',
                        border: '1px solid rgba(56, 189, 248, 0.3)',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      🔄 Sinkronkan Otomatis dari BHM (BKU)
                    </button>
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background 0.15s'
                    }}
                  >
                    <td style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      {idx + 1}
                    </td>
                    <td style={{ padding: '6px', textAlign: 'center' }}>
                      {item.foto_barang ? (
                        <img
                          src={item.foto_barang}
                          alt={item.nama_barang}
                          style={{
                            width: '48px',
                            height: '40px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: '1px solid var(--border-subtle)'
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '48px',
                          height: '40px',
                          borderRadius: '4px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px dashed var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)',
                          margin: '0 auto'
                        }}>
                          <Image size={16} />
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      <div>{item.nama_barang}</div>
                      {item.no_bukti && (
                        <div style={{ fontSize: '10.5px', color: '#818cf8', marginTop: '2px' }}>
                          No Bukti: {item.no_bukti}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                      {item.merk_type || '-'}
                    </td>
                    <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                      {item.bahan || '-'}
                    </td>
                    <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                      {item.tgl_pembelian || '-'}
                    </td>
                    <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                      {item.asal_usul || 'Dana BOSNAS'}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'center', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.jumlah_unit || 1}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', color: 'var(--text-secondary)' }}>
                      Rp {Number(item.harga_unit || 0).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#f59e0b' }}>
                      Rp {Number(item.jumlah_harga || 0).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          title="Edit Aset KIB"
                          style={{
                            background: 'rgba(56, 189, 248, 0.15)',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            color: '#38bdf8',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          title="Hapus Aset KIB"
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#ef4444',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL FORM INPUT / EDIT ITEM KIB                                */}
      {/* ============================================================== */}
      {isFormModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.82)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100002,
          padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg, 12px)',
            width: '100%',
            maxWidth: '740px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(255, 255, 255, 0.02)'
            }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  {editingItem ? 'Edit Data Usulan Belanja Barang/Aset' : 'Tambah Usulan Belanja Barang/Aset KIB'}
                </h3>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Form input inventarisasi barang/aset BOSNAS untuk lembar KIB resmi.
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: '6px',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveItem} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {!editingItem && (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(99, 102, 241, 0.12)',
                  border: '1px solid rgba(99, 102, 241, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ fontSize: '12px', color: '#c7d2fe' }}>
                    <strong>Punya PDF BHM ARKAS?</strong> Tarik otomatis daftar Barang Modal / Aset beserta Jumlah Unit &amp; Harga langsung dari PDF!
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormModalOpen(false);
                      setIsImportPdfModalOpen(true);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    <FileUp size={13} /> Import PDF BHM
                  </button>
                </div>
              )}

              {formError && (
                <div style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  color: '#ef4444',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <AlertCircle size={14} /> {formError}
                </div>
              )}

              {/* Baris 1: Nama Barang & Merk/Type */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Jenis Barang / Nama Barang *
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Speaker Aktive / Laptop Guru"
                    value={formData.nama_barang}
                    onChange={(e) => setFormData({ ...formData, nama_barang: e.target.value })}
                    required
                    style={modalInputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Merk / Type
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: TOA / Acer Aspire"
                    value={formData.merk_type}
                    onChange={(e) => setFormData({ ...formData, merk_type: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Baris 2: Bahan, Tgl Pembelian, Asal Usul */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Bahan
                  </label>
                  <input
                    type="text"
                    placeholder="Plastik / Besi / Kayu"
                    value={formData.bahan}
                    onChange={(e) => setFormData({ ...formData, bahan: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Tanggal Pembelian
                  </label>
                  <input
                    type="text"
                    placeholder="31-Mar-2026"
                    value={formData.tgl_pembelian}
                    onChange={(e) => setFormData({ ...formData, tgl_pembelian: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Asal Usul Anggaran
                  </label>
                  <input
                    type="text"
                    placeholder="Dana BOSNAS Tahap 1"
                    value={formData.asal_usul}
                    onChange={(e) => setFormData({ ...formData, asal_usul: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>
              </div>

              {/* Baris 3: Jumlah Unit, Harga/Unit, Jumlah Total */}
              <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1.2fr', gap: '12px', alignItems: 'flex-end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Jumlah Unit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.jumlah_unit}
                    onChange={(e) => {
                      const u = parseInt(e.target.value, 10) || 1;
                      setFormData({
                        ...formData,
                        jumlah_unit: u,
                        jumlah_harga: u * (parseFloat(formData.harga_unit) || 0)
                      });
                    }}
                    style={modalInputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Harga / Unit (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="385000"
                    value={formData.harga_unit}
                    onChange={(e) => {
                      const h = parseFloat(e.target.value) || 0;
                      setFormData({
                        ...formData,
                        harga_unit: h,
                        jumlah_harga: (parseInt(formData.jumlah_unit, 10) || 1) * h
                      });
                    }}
                    style={modalInputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Jumlah Total Harga (Rp)
                  </label>
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    color: '#f59e0b',
                    fontWeight: 800,
                    fontSize: '13px'
                  }}>
                    Rp {Number(formData.jumlah_harga || 0).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Baris 4: Upload Foto Fisik Barang */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px dashed var(--border-subtle)',
                borderRadius: '8px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                flexWrap: 'wrap'
              }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Foto Fisik Barang / Aset
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Upload foto bukti fisik barang untuk dilampirkan pada lembar KIB.
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {formData.foto_barang && (
                    <img
                      src={formData.foto_barang}
                      alt="Preview"
                      style={{ width: '50px', height: '42px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #38bdf8' }}
                    />
                  )}
                  <label style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: 'rgba(56, 189, 248, 0.15)',
                    color: '#38bdf8',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}>
                    <Upload size={13} />
                    <span>Pilih Foto</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>

              {/* Baris 5: Pejabat Penandatangan */}
              <div style={{
                background: 'rgba(99, 102, 241, 0.03)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                borderRadius: '8px',
                padding: '12px 16px'
              }}>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#818cf8', marginBottom: '8px' }}>
                  Pejabat Penandatangan Lembar KIB
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10.5px', color: '#94a3b8', marginBottom: '2px' }}>Nama Kepala Sekolah:</label>
                    <input
                      type="text"
                      value={formData.nama_kepsek}
                      onChange={(e) => setFormData({ ...formData, nama_kepsek: e.target.value })}
                      style={{ ...modalInputStyle, padding: '5px 8px', fontSize: '11.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10.5px', color: '#94a3b8', marginBottom: '2px' }}>NIP Kepala Sekolah:</label>
                    <input
                      type="text"
                      value={formData.nip_kepsek}
                      onChange={(e) => setFormData({ ...formData, nip_kepsek: e.target.value })}
                      style={{ ...modalInputStyle, padding: '5px 8px', fontSize: '11.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10.5px', color: '#94a3b8', marginBottom: '2px' }}>Nama Penyimpan Barang:</label>
                    <input
                      type="text"
                      value={formData.nama_penyimpan}
                      onChange={(e) => setFormData({ ...formData, nama_penyimpan: e.target.value })}
                      style={{ ...modalInputStyle, padding: '5px 8px', fontSize: '11.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10.5px', color: '#94a3b8', marginBottom: '2px' }}>NIP Penyimpan Barang:</label>
                    <input
                      type="text"
                      value={formData.nip_penyimpan}
                      onChange={(e) => setFormData({ ...formData, nip_penyimpan: e.target.value })}
                      style={{ ...modalInputStyle, padding: '5px 8px', fontSize: '11.5px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: 'var(--text-secondary)',
                    border: 'none',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '6px',
                    background: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(37, 99, 235, 0.4)'
                  }}
                >
                  {saveLoading ? 'Menyimpan...' : 'Simpan Data KIB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL PRATINJAU CETAK LEMBAR KIB                               */}
      {/* ============================================================== */}
      {isPrintModalOpen && createPortal(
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
          zIndex: 100003,
          padding: '20px 16px',
          overflowY: 'auto'
        }}>
          <div className="print-modal-card" style={{
            background: '#ffffff',
            color: '#1e293b',
            borderRadius: '10px',
            width: '100%',
            maxWidth: '1040px',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            marginBottom: '40px'
          }}>
            {/* Toolbar Pratinjau Cetak */}
            <div className="no-print" style={{
              padding: '14px 20px',
              background: '#0f172a',
              color: '#f8fafc',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 700 }}>
                <Printer size={16} color="#f59e0b" />
                <span>Pratinjau Cetak: DAFTAR USULAN BELANJA BARANG/ASET (KIB) T.A. {kibYear}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => printElementById('printable-kib-document', {
                    title: `Daftar Usulan Belanja Barang Aset (KIB) TA ${kibYear}`,
                    orientation: 'landscape'
                  })}
                  style={{
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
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
                    boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)'
                  }}
                >
                  <Printer size={14} /> Cetak Sekarang (Print / PDF)
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintModalOpen(false)}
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

            {/* Area Lembar Cetak */}
            <div id="printable-kib-document" style={{ padding: '20px', background: '#ffffff' }}>
              <LembarCetakUsulKIB
                items={items}
                tahun={kibYear}
                bulan={kibMonth}
                schoolName={schoolName}
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ============================================================== */}
      {/* MODAL IMPORT PDF BHM (BARANG MODAL / ASET ARKAS)               */}
      {/* ============================================================== */}
      <ModalImportPdfKIB
        isOpen={isImportPdfModalOpen}
        onClose={() => setIsImportPdfModalOpen(false)}
        kepsekName={formData.nama_kepsek}
        kepsekNip={formData.nip_kepsek}
        penyimpanName={formData.nama_penyimpan}
        penyimpanNip={formData.nip_penyimpan}
        onImportSuccess={async (res, meta) => {
          if (meta?.tahun && meta.tahun !== kibYear) {
            setKibYear(meta.tahun);
          }
          await loadKIBData();
          setStatusBanner(res.message || 'Import PDF BHM berhasil disimpan ke Daftar Usulan KIB!');
        }}
      />
    </div>
  );
}

const modalInputStyle = {
  width: '100%',
  padding: '7px 11px',
  borderRadius: '6px',
  background: 'var(--bg-primary, #0f172a)',
  border: '1px solid var(--border-subtle, #334155)',
  color: 'var(--text-primary, #f8fafc)',
  fontSize: '12.5px',
  outline: 'none'
};
