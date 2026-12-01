import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  FileUp, X, CheckCircle2, AlertCircle, Trash2, UploadCloud, FileText, Loader2
} from 'lucide-react';
import {
  previewImportPersediaanPDF,
  confirmImportPersediaanPDF
} from '../Laporan/laporanApi';

export default function ModalImportPdfBHP({
  isOpen,
  onClose,
  onImportSuccess,
  satuanOptions = [],
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '19800810 200502 1 004',
  pengurusName = 'Nur Idawati, S.Pd.SD',
  pengurusNip = '19860518 202221 2 014'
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
  const [target, setTarget] = useState('both'); // 'both' | 'penerimaan' | 'pengeluaran'
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [defaultPenyedia, setDefaultPenyedia] = useState('');
  const [defaultPenggunaan, setDefaultPenggunaan] = useState('');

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
      setErrorMsg('Pilih file berformat PDF (.pdf) Rekapitulasi Belanja Barang Habis Pakai (BHP).');
      return;
    }

    try {
      setParsing(true);
      setErrorMsg('');
      const res = await previewImportPersediaanPDF(pdfs);
      if (!res.success || !res.items || res.items.length === 0) {
        setErrorMsg(
          res.error ||
          'Tidak ditemukan baris transaksi BHP di dalam PDF tersebut. Pastikan file adalah Rekapitulasi Realisasi Belanja Dana BOSP (Barang Habis Pakai / BHP).'
        );
        return;
      }
      setPreviewMeta(res.metadata || {});
      setFilesSummary(res.files || []);
      setPreviewItems(res.items || []);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal membaca file PDF BHP.');
    } finally {
      setParsing(false);
    }
  };

  const handleUpdateRow = (idx, field, value) => {
    setPreviewItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, [field]: value };
        if (field === 'jumlah' || field === 'harga_satuan') {
          const j = parseFloat(updated.jumlah) || 0;
          const h = parseFloat(updated.harga_satuan) || 0;
          updated.nilai_total = Math.round(j * h);
        }
        return updated;
      })
    );
  };

  const handleRemoveRow = (idx) => {
    setPreviewItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalNilaiPreview = previewItems.reduce(
    (sum, item) => sum + (Number(item.nilai_total) || 0),
    0
  );

  const handleConfirmSave = async () => {
    if (previewItems.length === 0) {
      setErrorMsg('Tidak ada item untuk disimpan.');
      return;
    }

    try {
      setSaving(true);
      setErrorMsg('');
      const res = await confirmImportPersediaanPDF({
        items: previewItems,
        target,
        replace_existing: replaceExisting,
        default_penyedia: defaultPenyedia,
        default_penggunaan: defaultPenggunaan,
        nama_kepsek: previewMeta?.nama_kepsek || kepsekName,
        nip_kepsek: previewMeta?.nip_kepsek || kepsekNip,
        nama_pengurus_barang: pengurusName,
        nip_pengurus_barang: pengurusNip
      });

      if (onImportSuccess) {
        onImportSuccess(res, previewMeta);
      }
      handleReset();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan data import PDF BHP.');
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
          maxWidth: '1120px',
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
                Import PDF Rekapitulasi Belanja Barang Habis Pakai (BHP ARKAS)
              </h3>
              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Otomatis membaca <strong>Tanggal, Kode Rekening, No. Bukti, ID Barang, Uraian, Jumlah Barang, Harga Satuan, &amp; Realisasi</strong> langsung dari PDF BHP (bisa unggah 1 atau banyak bulan sekaligus).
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

          {/* Area Upload PDF (Drag & Drop / Pilih File) */}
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
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>Sedang membaca tabel PDF BHP...</div>
                </div>
              ) : (
                <>
                  <UploadCloud size={44} color="#818cf8" style={{ marginBottom: '10px' }} />
                  <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Klik atau Tarik File PDF BHP ke Sini
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '620px', marginInline: 'auto' }}>
                    Mendukung dokumen <strong>REKAPITULASI REALISASI BELANJA DANA BOSP (BARANG HABIS PAKAI)</strong> dari ARKAS. Anda bisa memilih 1 file atau langsung banyak bulan (Bulan 1 s/d 12) sekaligus.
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
                    <FileText size={14} /> Pilih File PDF BHP (.pdf)
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Ringkasan Metadata PDF */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.3)'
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
                  <div style={metaLbl}>Baris Barang Terbaca</div>
                  <div style={{ ...metaVal, color: '#38bdf8' }}>{previewItems.length} Baris Barang</div>
                </div>
                <div>
                  <div style={metaLbl}>Total Nilai Realisasi</div>
                  <div style={{ ...metaVal, color: '#34d399' }}>
                    Rp {Math.round(totalNilaiPreview).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Opsi Penyimpanan */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div>
                  <div style={metaLbl}>Simpan Hasil Import ke:</div>
                  <select
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    style={fieldStyle}
                  >
                    <option value="both">Penerimaan + Pengeluaran (Akumulasi Bln 1–12)</option>
                    <option value="penerimaan">Buku Penerimaan Persediaan Saja</option>
                    <option value="pengeluaran">Buku Pengeluaran Persediaan Saja</option>
                  </select>
                </div>
                <div>
                  <div style={metaLbl}>Dari / Penyedia Default (Opsional)</div>
                  <input
                    type="text"
                    value={defaultPenyedia}
                    onChange={(e) => setDefaultPenyedia(e.target.value)}
                    placeholder="Mis: Rumah Flowers / SIPLah"
                    style={fieldStyle}
                  />
                </div>
                <div>
                  <div style={metaLbl}>Penggunaan Default (Opsional)</div>
                  <input
                    type="text"
                    value={defaultPenggunaan}
                    onChange={(e) => setDefaultPenggunaan(e.target.value)}
                    placeholder="Kosongkan = Deteksi Otomatis"
                    style={fieldStyle}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '11.5px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={replaceExisting}
                      onChange={(e) => setReplaceExisting(e.target.checked)}
                      style={{ marginTop: '2px' }}
                    />
                    <span>
                      <strong>Ganti data lama pada bulan yang sama</strong> (disarankan agar Jumlah Barang, Harga Satuan &amp; ID Barang memakai data resmi PDF BHP)
                    </span>
                  </label>
                </div>
              </div>

              {/* Tabel Pratinjau Baris Hasil Ekstraksi */}
              <div style={{ border: '1px solid var(--border-subtle)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', maxHeight: '340px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontWeight: 700 }}>
                        <th style={{ padding: '9px 7px', textAlign: 'center', width: '32px' }}>No</th>
                        <th style={{ padding: '9px 7px', whiteSpace: 'nowrap' }}>Tanggal</th>
                        <th style={{ padding: '9px 7px' }}>No. Bukti</th>
                        <th style={{ padding: '9px 7px' }}>Kode Rekening &amp; Kode Barang</th>
                        <th style={{ padding: '9px 7px', minWidth: '180px' }}>Uraian / Nama Barang</th>
                        <th style={{ padding: '9px 7px', textAlign: 'center', width: '74px' }}>Jumlah</th>
                        <th style={{ padding: '9px 7px', textAlign: 'center', width: '106px' }}>Satuan</th>
                        <th style={{ padding: '9px 7px', textAlign: 'right', whiteSpace: 'nowrap' }}>Harga Satuan</th>
                        <th style={{ padding: '9px 7px', textAlign: 'right', whiteSpace: 'nowrap' }}>Realisasi (Rp)</th>
                        <th style={{ padding: '9px 6px', textAlign: 'center', width: '36px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewItems.map((row, idx) => {
                        const curSat = row.satuan_barang || 'Pcs';
                        const unitList = satuanOptions.includes(curSat) ? satuanOptions : [curSat, ...satuanOptions];
                        return (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                            <td style={{ padding: '7px', textAlign: 'center', color: 'var(--text-muted)' }}>{idx + 1}</td>
                            <td style={{ padding: '7px', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{row.tanggal}</td>
                            <td style={{ padding: '7px', fontWeight: 700, color: 'var(--text-primary)' }}>{row.dokumen_nomor || '-'}</td>
                            <td style={{ padding: '7px' }}>
                              <div style={{ fontFamily: 'monospace', fontSize: '10.5px', color: '#38bdf8', fontWeight: 600 }}>
                                {row.kode_barang}
                              </div>
                              <div style={{ fontSize: '10px', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                                <span>{row.kode_rekening}</span>
                                {!row.in_master_referensi && (
                                  <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', padding: '1px 5px', borderRadius: '4px', fontSize: '9.5px', fontWeight: 700 }}>
                                    + Auto Master Ref
                                  </span>
                                )}
                              </div>
                            </td>
                            <td style={{ padding: '7px', fontWeight: 600, color: 'var(--text-primary)' }}>
                              {row.nama_barang}
                            </td>
                            <td style={{ padding: '7px', textAlign: 'center' }}>
                              <input
                                type="number"
                                min="0.01"
                                step="any"
                                value={row.jumlah}
                                onChange={(e) => handleUpdateRow(idx, 'jumlah', e.target.value)}
                                style={{
                                  width: '62px',
                                  padding: '3px 5px',
                                  textAlign: 'center',
                                  borderRadius: '4px',
                                  background: 'var(--bg-primary)',
                                  border: '1px solid var(--border-subtle)',
                                  color: 'var(--text-primary)',
                                  fontSize: '11.5px',
                                  fontWeight: 700
                                }}
                              />
                            </td>
                            <td style={{ padding: '7px', textAlign: 'center' }}>
                              <select
                                value={curSat}
                                onChange={(e) => handleUpdateRow(idx, 'satuan_barang', e.target.value)}
                                style={{
                                  padding: '3px 5px',
                                  borderRadius: '4px',
                                  background: 'var(--bg-primary)',
                                  border: '1px solid var(--border-subtle)',
                                  color: 'var(--text-primary)',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  maxWidth: '98px'
                                }}
                              >
                                {unitList.map((u) => <option key={u} value={u}>{u}</option>)}
                              </select>
                            </td>
                            <td style={{ padding: '7px', textAlign: 'right', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                              Rp {Math.round(Number(row.harga_satuan) || 0).toLocaleString('id-ID')}
                            </td>
                            <td style={{ padding: '7px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 700, color: '#34d399' }}>
                              Rp {Math.round(Number(row.nilai_total) || 0).toLocaleString('id-ID')}
                            </td>
                            <td style={{ padding: '7px', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => handleRemoveRow(idx)}
                                title="Hapus baris ini dari daftar import"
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
                        );
                      })}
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
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-secondary"
                style={{ fontSize: '12px' }}
              >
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
                <span>{saving ? 'Menyimpan...' : `Simpan ${previewItems.length} Item ke Persediaan`}</span>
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
