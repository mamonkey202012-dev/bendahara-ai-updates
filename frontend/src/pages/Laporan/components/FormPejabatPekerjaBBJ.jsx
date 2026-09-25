import React from 'react';
import { Settings, Lightbulb } from 'lucide-react';

/**
 * Form Input Tambahan Khusus Blok Belanja BBJ
 * "Pengaturan Dinamis Pejabat & Pekerja SPJ Jasa"
 * Digunakan di ModalSPJKontrol dan ModalPrintPreview
 */
export default function FormPejabatPekerjaBBJ({
  formData = {},
  onChange,
  schoolName = "SD Negeri 007 Long Ikis",
  onSchoolNameChange
}) {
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
        gap: '8px',
        marginBottom: '14px',
        color: '#818cf8',
        fontSize: '13.5px',
        fontWeight: 700
      }}>
        <Settings size={16} />
        <span>Pengaturan Dinamis Pejabat &amp; Pekerja SPJ Jasa</span>
      </div>

      {/* Grid 4 Kolom Baris 1: Data Kepala Sekolah & Bendahara */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '12px',
        marginBottom: '12px'
      }}>
        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            Nama Kepala Sekolah:
          </label>
          <input
            type="text"
            placeholder="Mustasiuddin, S.Pd"
            value={formData.nama_kepsek || ''}
            onChange={(e) => onChange('nama_kepsek', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            NIP Kepala Sekolah:
          </label>
          <input
            type="text"
            placeholder="198008102005021004"
            value={formData.nip_kepsek || ''}
            onChange={(e) => onChange('nip_kepsek', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            Nama Bendahara:
          </label>
          <input
            type="text"
            placeholder="Rahmat Sutanto, S.Pd"
            value={formData.nama_bendahara || ''}
            onChange={(e) => onChange('nama_bendahara', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            NIP Bendahara:
          </label>
          <input
            type="text"
            placeholder="199101032020121013"
            value={formData.nip_bendahara || ''}
            onChange={(e) => onChange('nip_bendahara', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Grid 4 Kolom Baris 2: Data Pekerja, Jabatan, Volume, & Satuan */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '12px',
        marginBottom: '10px'
      }}>
        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            Nama Pekerja (Penandatangan):
          </label>
          <input
            type="text"
            placeholder="Nur Jannah, S.Pd"
            value={formData.nama_vendor || ''}
            onChange={(e) => onChange('nama_vendor', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              fontWeight: 700,
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            Jabatan / Kategori Pekerjaan:
          </label>
          <input
            type="text"
            placeholder="Pekerja Jasa Administrasi"
            value={formData.jabatan_pekerja || ''}
            onChange={(e) => onChange('jabatan_pekerja', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            Volume Kerja (Angka):
          </label>
          <input
            type="number"
            min="1"
            step="1"
            placeholder="1"
            value={formData.vol_pekerja || '1'}
            onChange={(e) => onChange('vol_pekerja', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
            Satuan Waktu Kerja:
          </label>
          <select
            value={formData.satuan_pekerja || 'Per Bulan'}
            onChange={(e) => onChange('satuan_pekerja', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-subtle, #334155)',
              color: 'var(--text-primary, #f8fafc)',
              fontSize: '12.5px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="Per Bulan" style={{ background: '#1e293b', color: '#fff' }}>Per Bulan</option>
            <option value="Per Hari" style={{ background: '#1e293b', color: '#fff' }}>Per Hari</option>
            <option value="Per Jam" style={{ background: '#1e293b', color: '#fff' }}>Per Jam</option>
          </select>
        </div>
      </div>

      {/* Helper Info */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '11.5px',
        color: '#94a3b8',
        marginTop: '6px'
      }}>
        <Lightbulb size={13} color="#f59e0b" style={{ flexShrink: 0 }} />
        <span>
          Data di atas otomatis memperbarui seluruh tanda tangan dan nilai upah pada lembar dokumen cetak SPK &amp; Tanda Terima Jasa.
        </span>
      </div>
    </div>
  );
}
