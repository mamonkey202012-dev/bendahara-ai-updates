import React from 'react';
import { Settings, Lightbulb, Calculator } from 'lucide-react';
import { SATUAN_KERJA_BBJ_OPTIONS, normalizeSatuanBBJ } from './laporanConstants';
import { formatRupiah } from '../../../services/api';

/**
 * Form Input Tambahan Khusus Blok Belanja BBJ
 * "Pengaturan Dinamis Pejabat & Pekerja SPJ Jasa"
 * Digunakan di ModalSPJKontrol dan ModalPrintPreview
 */
export default function FormPejabatPekerjaBBJ({
  formData = {},
  onChange,
  totalNominal = 0
}) {
  const vol = Number(formData.vol_pekerja) > 0 ? Number(formData.vol_pekerja) : 1;
  const satuanInfo = normalizeSatuanBBJ(formData.satuan_pekerja || 'Per Bulan');
  const autoPerUnit = totalNominal > 0 ? Math.round(totalNominal / vol) : 0;
  const customPerUnit = Number(formData.biaya_satuan_pekerja) > 0 ? Number(formData.biaya_satuan_pekerja) : 0;
  const effectivePerUnit = customPerUnit > 0 ? customPerUnit : autoPerUnit;

  // Hitung saran volume otomatis jika totalNominal & biaya_satuan_pekerja sama-sama terisi
  const suggestedVol =
    totalNominal > 0 && customPerUnit > 0 && totalNominal >= customPerUnit
      ? Math.max(1, Math.round((totalNominal / customPerUnit) * 100) / 100)
      : 0;

  return (
    <div style={{
      background: 'rgba(99, 102, 241, 0.04)',
      border: '1px solid rgba(99, 102, 241, 0.25)',
      borderRadius: 'var(--radius-md, 10px)',
      padding: '16px 20px',
      marginBottom: '16px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
    }}>
      {/* Header Form */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        marginBottom: '14px',
        color: '#818cf8',
        fontSize: '13.5px',
        fontWeight: 700
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={16} />
          <span>Pengaturan Dinamis Pejabat &amp; Pekerja SPJ Jasa</span>
        </div>
        {totalNominal > 0 && (
          <span style={{ fontSize: '11.5px', color: '#38bdf8', fontWeight: 700 }}>
            Total Transaksi: {formatRupiah(totalNominal)} ({vol} {satuanInfo.label} × {formatRupiah(effectivePerUnit)} / {satuanInfo.per})
          </span>
        )}
      </div>

      {/* Grid 4 Kolom Baris 1: Data Kepala Sekolah & Bendahara */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '12px',
        marginBottom: '12px'
      }}>
        <div>
          <label style={labelStyle}>Nama Kepala Sekolah:</label>
          <input
            type="text"
            placeholder="Mustasiuddin, S.Pd"
            value={formData.nama_kepsek || ''}
            onChange={(e) => onChange('nama_kepsek', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>NIP Kepala Sekolah:</label>
          <input
            type="text"
            placeholder="198008102005021004"
            value={formData.nip_kepsek || ''}
            onChange={(e) => onChange('nip_kepsek', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Nama Bendahara:</label>
          <input
            type="text"
            placeholder="Rahmat Sutanto, S.Pd"
            value={formData.nama_bendahara || ''}
            onChange={(e) => onChange('nama_bendahara', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>NIP Bendahara:</label>
          <input
            type="text"
            placeholder="199101032020121013"
            value={formData.nip_bendahara || ''}
            onChange={(e) => onChange('nip_bendahara', e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Grid 4 Kolom Baris 2: Data Pekerja, Jabatan, Volume, & Satuan */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '12px',
        marginBottom: '12px'
      }}>
        <div>
          <label style={labelStyle}>Nama Pekerja / Penyedia (Penandatangan):</label>
          <input
            type="text"
            placeholder="Nur Jannah, S.Pd"
            value={formData.nama_vendor || ''}
            onChange={(e) => onChange('nama_vendor', e.target.value)}
            style={{ ...inputStyle, fontWeight: 700 }}
          />
        </div>

        <div>
          <label style={labelStyle}>Jabatan / Kategori Pekerjaan:</label>
          <input
            type="text"
            placeholder="Pekerja Jasa Administrasi / Layanan Internet"
            value={formData.jabatan_pekerja || ''}
            onChange={(e) => onChange('jabatan_pekerja', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Volume / Lama Pembayaran (Angka):</label>
          <input
            type="number"
            min="1"
            step="any"
            placeholder="1 (mis: 12 untuk setahun)"
            value={formData.vol_pekerja || '1'}
            onChange={(e) => onChange('vol_pekerja', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Satuan Waktu / Jasa:</label>
          <select
            value={formData.satuan_pekerja || 'Per Bulan'}
            onChange={(e) => onChange('satuan_pekerja', e.target.value)}
            style={{ ...inputStyle, cursor: 'pointer' }}
          >
            {SATUAN_KERJA_BBJ_OPTIONS.map((opt) => (
              <option key={opt} value={opt} style={{ background: '#1e293b', color: '#fff' }}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Baris 3: Pembagian Harga per Bulan / Satuan & Rincian Tanda Terima */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '12px',
        paddingTop: '10px',
        borderTop: '1px dashed rgba(99, 102, 241, 0.25)',
        marginBottom: '10px'
      }}>
        <div>
          <label style={labelStyle}>
            Biaya {formData.satuan_pekerja || 'Per Bulan'} (Rp):
          </label>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <input
              type="number"
              min="0"
              step="1000"
              placeholder={autoPerUnit > 0 ? `Otomatis: ${autoPerUnit}` : 'Misal: 350000'}
              value={formData.biaya_satuan_pekerja || ''}
              onChange={(e) => onChange('biaya_satuan_pekerja', e.target.value)}
              style={inputStyle}
            />
            {suggestedVol > 1 && suggestedVol !== vol && (
              <button
                type="button"
                onClick={() => onChange('vol_pekerja', String(suggestedVol))}
                title={`Set Volume otomatis menjadi ${suggestedVol} ${satuanInfo.label}`}
                style={{
                  padding: '7px 10px',
                  borderRadius: '6px',
                  background: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: '#34d399',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Calculator size={12} />
                <span>Pakai {suggestedVol} {satuanInfo.label}</span>
              </button>
            )}
          </div>
          <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '3px' }}>
            Kosongkan jika ingin membagi rata otomatis ({formatRupiah(autoPerUnit)} / {satuanInfo.per}).
          </div>
        </div>

        <div>
          <label style={labelStyle}>Keterangan Periode / Pembagian (Kolom Tanda Terima):</label>
          <input
            type="text"
            placeholder={`Misal: Januari–Desember 2026 (${vol} ${satuanInfo.label})`}
            value={formData.keterangan_pembagian || ''}
            onChange={(e) => onChange('keterangan_pembagian', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <label style={labelStyle}>Tampilan Tabel Tanda Terima:</label>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 10px',
            borderRadius: '6px',
            background: 'var(--bg-primary, #0f172a)',
            border: '1px solid var(--border-subtle, #334155)',
            color: 'var(--text-primary, #f8fafc)',
            fontSize: '12px',
            cursor: 'pointer'
          }}>
            <input
              type="checkbox"
              checked={Boolean(formData.rincian_per_periode)}
              onChange={(e) => onChange('rincian_per_periode', e.target.checked)}
              style={{ width: '15px', height: '15px', accentColor: '#6366f1', cursor: 'pointer' }}
            />
            <span>Rincikan baris per {satuanInfo.per} ({Math.min(24, Math.max(1, Math.round(vol)))} baris)</span>
          </label>
        </div>
      </div>

      {/* Helper Info */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '11.5px',
        color: '#94a3b8',
        marginTop: '4px'
      }}>
        <Lightbulb size={13} color="#f59e0b" style={{ flexShrink: 0 }} />
        <span>
          Contoh sewa internet 1 tahun: isi <b>Biaya Per Bulan</b> = 350000, lalu klik <b>Pakai 12 Bulan</b> (atau centang <b>Rincikan baris per bulan</b> untuk mencetak 12 baris tanda terima).
        </span>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '11.5px',
  fontWeight: 600,
  color: 'var(--text-secondary, #94a3b8)',
  marginBottom: '5px'
};

const inputStyle = {
  width: '100%',
  padding: '7px 11px',
  borderRadius: '6px',
  background: 'var(--bg-primary, #0f172a)',
  border: '1px solid var(--border-subtle, #334155)',
  color: 'var(--text-primary, #f8fafc)',
  fontSize: '12.5px',
  outline: 'none'
};
