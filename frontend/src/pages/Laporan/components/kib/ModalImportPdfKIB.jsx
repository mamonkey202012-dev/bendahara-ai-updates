import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  FileUp, X, CheckCircle2, AlertCircle, Trash2, UploadCloud, FileText, Loader2
} from 'lucide-react';
import {
  previewImportKibPDF,
  confirmImportKibPDF
} from '../../laporanApi';

export default function ModalImportPdfKIB({
  isOpen,
  onClose,
  onImportSuccess,
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '198008102005021004',
  penyimpanName = 'Tika Nofela, S.Pd',
  penyimpanNip = '1993112122020122020'
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [previewMeta, setPreviewMeta] = useState(null);
  const [filesSummary, setFilesSummary] = useState([]);
  const [previewItems, setPreviewItems] = useState([]);

  // Import options
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [defaultAsalUsul, setDefaultAsalUsul] = useState('');

  if (!isOpen) return null;

  const handleReset = () => {
    setPreviewMeta(null);
    setFilesSummary([]);
    setPreviewItems([]);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFilesSelected = async (fileList) => {
    const pdfs = Array.from(fileList || []).filter((f) =>
      f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length === 0) {
      setErrorMsg('Pilih file berformat PDF (.pdf) Rekapitulasi Realisasi Belanja Barang Modal / Aset (BHM).');
      return;
    }

    try {
      setParsing(true);
      setErrorMsg('');
      const res = await previewImportKibPDF(pdfs);
      if (!res.success || !res.items || res.items.length === 0) {
        setErrorMsg(
          res.error ||
          'Tidak ditemukan baris transaksi BHM di dalam PDF tersebut. Pastikan file adalah Rekapitulasi Realisasi Belanja Dana BOSP (Barang Modal / Aset).'
        );
        return;
      }
      setPreviewMeta(res.metadata || {});
      setFilesSummary(res.files || []);
      setPreviewItems(res.items || []);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal membaca file PDF BHM.');
    } finally {
      setParsing(false);
    }
  };

  const handleUpdateRow = (idx, field, value) => {
    setPreviewItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, [field]: value };
        if (field === 'jumlah_unit' || field === 'harga_unit') {
          const j = Math.max(1, parseInt(updated.jumlah_unit, 10) || 1);
          const h = parseFloat(updated.harga_unit) || 0;
          updated.jumlah_harga = Math.round(j * h);
        }
        return updated;
      })
    );
  };

  const handleRemoveRow = (idx) => {
    setPreviewItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalNilaiPreview = previewItems.reduce(
    (sum, item) => sum + (Number(item.jumlah_harga) || 0),
    0
  );

  const handleConfirmSave = async () => {
    if (previewItems.length === 0) {
      setErrorMsg('Tidak ada item aset untuk disimpan.');
      return;
    }

    try {
      setSaving(true);
      setErrorMsg('');
      const res = await confirmImportKibPDF({
        items: previewItems,
        replace_existing: replaceExisting,
        default_asal_usul: defaultAsalUsul,
        nama_kepsek: previewMeta?.nama_kepsek || kepsekName,
        nip_kepsek: previewMeta?.nip_kepsek || kepsekNip,
        nama_penyimpan: penyimpanName,
        nip_penyimpan: penyimpanNip
      });

      if (onImportSuccess) {
        onImportSuccess(res, previewMeta);
      }
      handleReset();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan data import PDF BHM ke KIB.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.84)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100005,
        padding: '16px'
      }}
    >
      <div
        style={{
          background: 'var(--bg-secondary, #0f172a)',
          border: '1px solid var(--border-subtle, #334155)',
          borderRadius: '14px',
          width: '100%',
          maxWidth: '1100px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                background: 'rgba(99, 102, 241, 0.18)',
                border: '1px solid rgba(99, 102, 241, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#818cf8'
              }}
            >
              <FileUp size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Import PDF Rekapitulasi Belanja Barang Modal / Aset (BHM ARKAS)
              </h3>
              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Otomatis membaca <strong>Tanggal, Kode Rekening, No. Bukti, ID Barang, Uraian Aset, Jumlah Unit, Harga Satuan, &amp; Realisasi</strong> langsung ke Daftar Usulan KIB.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              borderRadius: '7px',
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

        {/* Body */}
        <div style={{ padding: '18px 22px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {errorMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#f87171',
                fontSize: '12.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {previewItems.length === 0 ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => !parsing && fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? '#818cf8' : 'rgba(148, 163, 184, 0.35)'}`,
                background: isDragging ? 'rgba(99, 102, 241, 0.12)' : 'rgba(15, 23, 42, 0.45)',
                borderRadius: '12px',
                padding: '44px 24px',
                textAlign: 'center',
                cursor: parsing ? 'wait' : 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => handleFilesSelected(e.target.files)}
              />

              {parsing ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', color: '#818cf8' }}>
                  <Loader2 size={36} className="animate-spin" />
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>Sedang membaca tabel PDF BHM (Barang Modal/Aset)...</div>
                </div>
              ) : (
                <>
                  <UploadCloud size={44} color="#818cf8" style={{ marginBottom: '10px' }} />
                  <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Klik atau Tarik File PDF BHM ke Sini
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '620px', marginInline: 'auto' }}>
                    Mendukung dokumen <strong>REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG MODAL / ASET)</strong> dari ARKAS. Anda bisa memilih 1 file atau langsung banyak bulan sekaligus.
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginTop: '14px',
                      padding: '8px 18px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      color: '#ffffff',
                      fontSize: '12.5px',
                      fontWeight: 700
                    }}
                  >
                    <FileText size={14} /> Pilih File PDF BHM (.pdf)
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Metadata Summary */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.35)'
                }}
              >
                <div>
                  <div style={metaLbl}>Sekolah / NPSN</div>
                  <div style={metaVal}>{previewMeta?.nama_sekolah || 'Terdeteksi dari PDF'}</div>
                  {previewMeta?.npsn && <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>NPSN: {previewMeta.npsn}</div>}
                </div>
                <div>
                  <div style={metaLbl}>File &amp; Periode</div>
                  <div style={metaVal}>
                    {filesSummary.length} File ({previewMeta?.bulan_nama || `Bln ${previewMeta?.bulan || '-'}`} {previewMeta?.tahun || ''})
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {filesSummary.map((f) => f.filename).join(', ')}
                  </div>
                </div>
                <div>
                  <div style={metaLbl}>Item Barang Modal</div>
                  <div style={{ ...metaVal, color: '#38bdf8' }}>{previewItems.length} Aset KIB</div>
                </div>
                <div>
                  <div style={metaLbl}>Total Nilai Realisasi</div>
                  <div style={{ ...metaVal, color: '#fbbf24' }}>
                    Rp {Math.round(totalNilaiPreview).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Opsi Import */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1.6fr',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={metaLbl}>Asal Usul / Tahap Default (Opsional)</div>
                  <input
                    type="text"
                    value={defaultAsalUsul}
                    onChange={(e) => setDefaultAsalUsul(e.target.value)}
                    placeholder="Kosongkan = Otomatis Tahap 1 / Tahap 2"
                    style={fieldStyle}
                  />
                </div>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '11.5px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={replaceExisting}
                    onChange={(e) => setReplaceExisting(e.target.checked)}
                    style={{ marginTop: '2px' }}
                  />
                  <span>
                    <strong>Ganti data KIB lama pada bulan &amp; tahun yang sama</strong> (disarankan agar Jumlah Unit &amp; Harga/Unit memakai rincian resmi dari PDF BHM)
                  </span>
                </label>
              </div>

              {/* Tabel Pratinjau Item Aset BHM */}
              <div style={{ border: '1px solid var(--border-subtle)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', maxHeight: '340px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontWeight: 700 }}>
                        <th style={{ padding: '9px 7px', textAlign: 'center', width: '32px' }}>No</th>
                        <th style={{ padding: '9px 7px', whiteSpace: 'nowrap' }}>Tgl &amp; Bukti</th>
                        <th style={{ padding: '9px 7px', minWidth: '180px' }}>Nama Barang / Aset</th>
                        <th style={{ padding: '9px 7px', minWidth: '130px' }}>Merk / Type</th>
                        <th style={{ padding: '9px 7px', minWidth: '110px' }}>Bahan</th>
                        <th style={{ padding: '9px 7px', textAlign: 'center', width: '68px' }}>Unit</th>
                        <th style={{ padding: '9px 7px', textAlign: 'right', whiteSpace: 'nowrap' }}>Harga / Unit</th>
                        <th style={{ padding: '9px 7px', textAlign: 'right', whiteSpace: 'nowrap' }}>Jumlah Harga</th>
                        <th style={{ padding: '9px 6px', textAlign: 'center', width: '36px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewItems.map((row, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td style={{ padding: '7px', textAlign: 'center', color: 'var(--text-muted)' }}>{idx + 1}</td>
                          <td style={{ padding: '7px', whiteSpace: 'nowrap' }}>
                            <div style={{ color: 'var(--text-secondary)' }}>{row.tgl_pembelian}</div>
                            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#818cf8' }}>{row.no_bukti || '-'}</div>
                          </td>
                          <td style={{ padding: '7px' }}>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.nama_barang}</div>
                            <div style={{ fontSize: '10px', color: '#38bdf8', fontFamily: 'monospace' }}>
                              {row.kode_rekening} {!row.in_master_referensi && ' (+Auto Ref)'}
                            </div>
                          </td>
                          <td style={{ padding: '7px' }}>
                            <input
                              type="text"
                              value={row.merk_type}
                              onChange={(e) => handleUpdateRow(idx, 'merk_type', e.target.value)}
                              style={cellInputStyle}
                            />
                          </td>
                          <td style={{ padding: '7px' }}>
                            <input
                              type="text"
                              value={row.bahan}
                              onChange={(e) => handleUpdateRow(idx, 'bahan', e.target.value)}
                              style={cellInputStyle}
                            />
                          </td>
                          <td style={{ padding: '7px', textAlign: 'center' }}>
                            <input
                              type="number"
                              min="1"
                              value={row.jumlah_unit}
                              onChange={(e) => handleUpdateRow(idx, 'jumlah_unit', e.target.value)}
                              style={{ ...cellInputStyle, width: '56px', textAlign: 'center', fontWeight: 700 }}
                            />
                          </td>
                          <td style={{ padding: '7px', textAlign: 'right', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                            Rp {Math.round(Number(row.harga_unit) || 0).toLocaleString('id-ID')}
                          </td>
                          <td style={{ padding: '7px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 700, color: '#fbbf24' }}>
                            Rp {Math.round(Number(row.jumlah_harga) || 0).toLocaleString('id-ID')}
                          </td>
                          <td style={{ padding: '7px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => handleRemoveRow(idx)}
                              title="Hapus baris ini"
                              style={{
                                background: 'rgba(239, 68, 68, 0.14)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                color: '#ef4444',
                                padding: '3px 5px',
                                borderRadius: '4px',
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 22px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div>
            {previewItems.length > 0 && (
              <button type="button" onClick={handleReset} className="btn btn-secondary" style={{ fontSize: '12px' }}>
                Pilih Ulang File PDF
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ fontSize: '12.5px' }}>
              Batal
            </button>
            {previewItems.length > 0 && (
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={saving}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  boxShadow: '0 2px 12px rgba(99, 102, 241, 0.4)'
                }}
              >
                <CheckCircle2 size={15} />
                <span>{saving ? 'Menyimpan...' : `Simpan ${previewItems.length} Aset ke Usulan KIB`}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

const metaLbl = {
  fontSize: '10.5px',
  fontWeight: 700,
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  marginBottom: '3px'
};

const metaVal = {
  fontSize: '13px',
  fontWeight: 800,
  color: 'var(--text-primary)'
};

const fieldStyle = {
  width: '100%',
  padding: '6px 9px',
  borderRadius: '6px',
  background: 'var(--bg-primary, #0f172a)',
  border: '1px solid var(--border-subtle, #334155)',
  color: 'var(--text-primary, #f8fafc)',
  fontSize: '12px',
  outline: 'none',
  boxSizing: 'border-box'
};

const cellInputStyle = {
  width: '100%',
  padding: '4px 6px',
  borderRadius: '4px',
  background: 'var(--bg-primary, #0f172a)',
  border: '1px solid var(--border-subtle, #334155)',
  color: 'var(--text-primary, #f8fafc)',
  fontSize: '11.5px',
  outline: 'none',
  boxSizing: 'border-box'
};
