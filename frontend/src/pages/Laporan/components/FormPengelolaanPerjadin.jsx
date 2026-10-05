import React, { useState, useEffect } from 'react';
import { Settings, User, MapPin, Calendar, Plus, Trash2, CheckCircle2, Save, FileText, ChevronRight } from 'lucide-react';

/**
 * Form Input & Pengelolaan Perjalanan Dinas (Khusus Belanja Transportasi)
 * Dibuat persis sesuai desain form input di referensi pengguna.
 */
export default function FormPengelolaanPerjadin({
  formData = {},
  onChange,
  onSave,
  onOpenPrint,
  totalNominal = 0,
  schoolName = "SD Negeri 007 Long Ikis",
  voucher = {}
}) {
  // Parsing atau inisialisasi multi-trip
  const [trips, setTrips] = useState(() => {
    try {
      if (formData.trips_json) {
        const parsed = JSON.parse(formData.trips_json);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => ({
            ...item,
            id: item.id || idx + 1,
            maksud_perjalanan: item.maksud_perjalanan || formData.maksud_perjadin || voucher.uraian || 'Biaya Transportasi Perjalanan Dinas'
          }));
        }
      }
    } catch (e) {}
    
    // Default 1 trip
    const defaultDate = voucher.tanggal ? formatDisplayDate(voucher.tanggal) : "06/05/2026";
    const defaultMaksud = formData.maksud_perjadin || voucher.uraian || 'Biaya Transportasi Perjalanan Dinas';
    return [
      {
        id: 1,
        tgl_berangkat: defaultDate,
        tgl_kembali: defaultDate,
        nominal: totalNominal || 450000,
        maksud_perjalanan: defaultMaksud,
        aktif: true
      }
    ];
  });

  function formatDisplayDate(dStr) {
    if (!dStr) return "06/05/2026";
    if (dStr.includes("/")) return dStr;
    const parts = dStr.split("-");
    if (parts.length === 3) {
      return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
    }
    return dStr;
  }

  // Update trips_json saat trips berubah
  const handleTripsChange = (newTrips) => {
    setTrips(newTrips);
    if (onChange) {
      onChange('trips_json', JSON.stringify(newTrips));
    }
  };

  const addTrip = () => {
    const nextId = trips.length + 1;
    const defaultDate = trips[trips.length - 1]?.tgl_kembali || "06/05/2026";
    const defaultMaksud = trips[trips.length - 1]?.maksud_perjalanan || formData.maksud_perjadin || voucher.uraian || 'Biaya Transportasi Perjalanan Dinas';
    const newTrips = [
      ...trips,
      {
        id: nextId,
        tgl_berangkat: defaultDate,
        tgl_kembali: defaultDate,
        nominal: 0,
        maksud_perjalanan: defaultMaksud,
        aktif: true
      }
    ];
    handleTripsChange(newTrips);
  };

  const removeTrip = (index) => {
    if (trips.length <= 1) return;
    const newTrips = trips.filter((_, i) => i !== index);
    handleTripsChange(newTrips);
  };

  const updateTripField = (index, field, value) => {
    const newTrips = [...trips];
    newTrips[index] = {
      ...newTrips[index],
      [field]: field === 'nominal' ? (parseInt(value, 10) || 0) : value
    };
    handleTripsChange(newTrips);
  };

  // Hitung total trips aktif
  const totalTripsNominal = trips
    .filter(t => t.aktif)
    .reduce((sum, t) => sum + (parseInt(t.nominal, 10) || 0), 0);

  const displayTotal = totalTripsNominal || totalNominal || 450000;

  return (
    <div style={{
      background: 'rgba(99, 102, 241, 0.03)',
      border: '1px solid rgba(99, 102, 241, 0.25)',
      borderRadius: 'var(--radius-lg, 12px)',
      padding: '20px 24px',
      marginBottom: '20px',
      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.05)'
    }}>
      {/* Header Form */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        paddingBottom: '14px',
        borderBottom: '1px solid rgba(99, 102, 241, 0.15)',
        marginBottom: '18px'
      }}>
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#818cf8',
            fontSize: '15px',
            fontWeight: 700
          }}>
            <Settings size={18} />
            <span>Form Input &amp; Pengelolaan Perjalanan Dinas</span>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-secondary, #94a3b8)' }}>
            Atur data master pejabat, pelaku, tujuan, dan rincian multi-trip dokumen SPPD.
          </p>
        </div>

        {onOpenPrint && (
          <button
            type="button"
            onClick={onOpenPrint}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              background: '#8b5cf6',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)'
            }}
          >
            <FileText size={14} />
            <span>Buka Berkas &amp; Lampiran Cetak &rarr;</span>
          </button>
        )}
      </div>

      {/* SECTION 1: PEJABAT PENANDATANGAN SEKOLAH */}
      <div style={{ marginBottom: '18px' }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: 'var(--text-primary, #f8fafc)',
          marginBottom: '10px',
          letterSpacing: '0.3px',
          textTransform: 'uppercase',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <span>1. PEJABAT PENANDATANGAN SEKOLAH</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '12px'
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
              style={inputStyle}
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
              style={inputStyle}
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
              style={inputStyle}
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
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: PELAKU PERJALANAN & MAKSUD KEGIATAN */}
      <div style={{ marginBottom: '18px' }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: 'var(--text-primary, #f8fafc)',
          marginBottom: '10px',
          letterSpacing: '0.3px',
          textTransform: 'uppercase'
        }}>
          <span>2. PELAKU PERJALANAN &amp; MAKSUD KEGIATAN</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '12px',
          marginBottom: '10px'
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Nama Pelaku Perjalanan:
            </label>
            <input
              type="text"
              placeholder="Nama Guru / Pegawai, S.Pd"
              value={formData.nama_pelaku || formData.nama_vendor || ''}
              onChange={(e) => {
                onChange('nama_pelaku', e.target.value);
                onChange('nama_vendor', e.target.value);
              }}
              style={{ ...inputStyle, fontWeight: 700 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              NIP Pelaku:
            </label>
            <input
              type="text"
              placeholder="198001012010011001"
              value={formData.nip_pelaku || ''}
              onChange={(e) => onChange('nip_pelaku', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Pangkat / Golongan:
            </label>
            <input
              type="text"
              placeholder="Penata Muda / III/a"
              value={formData.pangkat_gol || 'Penata Muda / III/a'}
              onChange={(e) => onChange('pangkat_gol', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Jabatan Pelaku:
            </label>
            <input
              type="text"
              placeholder="Guru Kelas / Pegawai"
              value={formData.jabatan_pelaku || 'Guru Kelas / Pegawai'}
              onChange={(e) => onChange('jabatan_pelaku', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '12px'
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Maksud Perjalanan Dinas:
            </label>
            <input
              type="text"
              placeholder="Biaya Transportasi Perjalanan Dinas"
              value={formData.maksud_perjadin || 'Biaya Transportasi Perjalanan Dinas'}
              onChange={(e) => onChange('maksud_perjadin', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Tempat Tujuan (Kota/Instansi):
            </label>
            <input
              type="text"
              placeholder="Tana Paser"
              value={formData.tempat_tujuan || 'Tana Paser'}
              onChange={(e) => onChange('tempat_tujuan', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: PIHAK / PEJABAT DI TEMPAT TUJUAN (UNTUK VISUM SPPD) */}
      <div style={{ marginBottom: '18px' }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: 'var(--text-primary, #f8fafc)',
          marginBottom: '10px',
          letterSpacing: '0.3px',
          textTransform: 'uppercase'
        }}>
          <span>3. PIHAK / PEJABAT DI TEMPAT TUJUAN (UNTUK VISUM SPPD)</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '12px'
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Jabatan di Tujuan:
            </label>
            <input
              type="text"
              placeholder="Ketua KKKS Kecamatan Long Ikis"
              value={formData.jabatan_tujuan || 'Ketua KKKS Kecamatan Long Ikis'}
              onChange={(e) => onChange('jabatan_tujuan', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              Nama Pejabat Tujuan:
            </label>
            <input
              type="text"
              placeholder="Nama Pejabat Tujuan, S.Pd"
              value={formData.nama_pejabat_tujuan || 'Nama Pejabat Tujuan, S.Pd'}
              onChange={(e) => onChange('nama_pejabat_tujuan', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '5px' }}>
              NIP Pejabat Tujuan:
            </label>
            <input
              type="text"
              placeholder="197001011995031001"
              value={formData.nip_pejabat_tujuan || '197001011995031001'}
              onChange={(e) => onChange('nip_pejabat_tujuan', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* SECTION 4: RINCIAN MULTI-TRIP (TANGGAL BERANGKAT, KEMBALI & NOMINAL) */}
      <div style={{ marginBottom: '18px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px'
        }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 700,
            color: 'var(--text-primary, #f8fafc)',
            letterSpacing: '0.3px',
            textTransform: 'uppercase'
          }}>
            <span>4. RINCIAN MULTI-TRIP (TANGGAL, MAKSUD PERJALANAN &amp; NOMINAL)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary, #94a3b8)' }}>Frekuensi:</span>
            <span style={{
              padding: '2px 8px',
              borderRadius: '4px',
              background: 'rgba(99, 102, 241, 0.15)',
              color: '#818cf8',
              fontWeight: 700,
              fontSize: '12px'
            }}>
              {trips.length}
            </span>
            <button
              type="button"
              onClick={addTrip}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 8px',
                borderRadius: '4px',
                background: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              <Plus size={12} /> Tambah Trip
            </button>
          </div>
        </div>

        {/* Trips List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {trips.map((trip, idx) => (
            <div
              key={trip.id || idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: '8px',
                background: 'rgba(99, 102, 241, 0.05)',
                border: '1px solid rgba(99, 102, 241, 0.3)'
              }}
            >
              {/* Baris 1: Informasi Trip, Tanggal, Nominal & Status */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '75px 1fr 1fr 1.2fr 110px auto',
                gap: '10px',
                alignItems: 'center'
              }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#818cf8' }}>
                  Trip #{idx + 1}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>
                    Tgl Berangkat:
                  </label>
                  <input
                    type="text"
                    placeholder="06/05/2026"
                    value={trip.tgl_berangkat || ''}
                    onChange={(e) => updateTripField(idx, 'tgl_berangkat', e.target.value)}
                    style={{ ...inputStyle, padding: '5px 8px', fontSize: '11.5px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>
                    Tgl Kembali:
                  </label>
                  <input
                    type="text"
                    placeholder="06/05/2026"
                    value={trip.tgl_kembali || ''}
                    onChange={(e) => updateTripField(idx, 'tgl_kembali', e.target.value)}
                    style={{ ...inputStyle, padding: '5px 8px', fontSize: '11.5px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>
                    Nominal Trip Ini:
                  </label>
                  <input
                    type="number"
                    placeholder="450000"
                    value={trip.nominal !== undefined ? trip.nominal : 450000}
                    onChange={(e) => updateTripField(idx, 'nominal', e.target.value)}
                    style={{ ...inputStyle, padding: '5px 8px', fontSize: '11.5px', fontWeight: 700 }}
                  />
                </div>

                <div>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 600,
                    width: '100%',
                    justifyContent: 'center'
                  }}>
                    <CheckCircle2 size={12} /> Trip Aktif
                  </span>
                </div>

                {trips.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTrip(idx)}
                    title="Hapus trip ini"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      padding: '4px'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              {/* Baris 2: Maksud Perjalanan Khusus Trip Ini */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingTop: '8px',
                borderTop: '1px dashed rgba(99, 102, 241, 0.2)'
              }}>
                <label style={{
                  fontSize: '11px',
                  color: '#94a3b8',
                  whiteSpace: 'nowrap',
                  fontWeight: 600,
                  minWidth: '105px'
                }}>
                  Maksud Perjalanan:
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Mengikuti Rapat Koordinasi Bendahara BOS di Dinas Pendidikan..."
                  value={trip.maksud_perjalanan || ''}
                  onChange={(e) => updateTripField(idx, 'maksud_perjalanan', e.target.value)}
                  style={{
                    ...inputStyle,
                    padding: '5px 10px',
                    fontSize: '11.5px',
                    flex: 1
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER BAR: TOTAL & ACTION BUTTONS */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        padding: '14px 16px',
        background: 'rgba(15, 23, 42, 0.6)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#f59e0b', fontSize: '13px' }}>✨</span>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary, #cbd5e1)' }}>Total Akumulasi BKU:</span>
            <span style={{ fontSize: '15px', fontWeight: 800, color: '#38bdf8' }}>
              Rp {displayTotal.toLocaleString('id-ID')}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
            Klik tombol di samping untuk menyimpan data secara permanen ke database &amp; mencetak dokumen.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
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
              <Save size={14} />
              <span>Simpan Data Perjadin</span>
            </button>
          )}

          {onOpenPrint && (
            <button
              type="button"
              onClick={onOpenPrint}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '6px',
                background: '#8b5cf6',
                color: '#ffffff',
                border: 'none',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)'
              }}
            >
              <FileText size={14} />
              <span>Buka Berkas Cetak &rarr;</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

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
