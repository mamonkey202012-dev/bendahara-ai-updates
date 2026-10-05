import React from 'react';
import {
  Calendar, Filter, Search, X, CheckSquare, Clock,
  ArrowRight, SlidersHorizontal, RotateCcw
} from 'lucide-react';
import { BULAN_OPTIONS, BULAN_PRESETS } from '../rekapPajakUtils';

export default function RekapPajakFilterBar({
  selectedTahun,
  setSelectedTahun,
  availableYears = [],
  startMonth,
  setStartMonth,
  endMonth,
  setEndMonth,
  pajakType,
  setPajakType,
  ntpnStatus,
  setNtpnStatus,
  searchQuery,
  setSearchQuery,
  totalFiltered = 0,
  totalAll = 0,
  onResetFilter
}) {
  // Handle perubahan bulan awal
  const handleStartMonthChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setStartMonth(val);
    if (val > endMonth) {
      setEndMonth(val);
    }
  };

  // Handle perubahan bulan akhir
  const handleEndMonthChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setEndMonth(val);
    if (val < startMonth) {
      setStartMonth(val);
    }
  };

  // Terapkan preset bulan
  const applyMonthPreset = (preset) => {
    setStartMonth(preset.startMonth);
    setEndMonth(preset.endMonth);
  };

  // Cek apakah preset sedang aktif
  const isPresetActive = (preset) => {
    return startMonth === preset.startMonth && endMonth === preset.endMonth;
  };

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: '18px 22px',
      marginBottom: '20px',
      boxShadow: 'var(--shadow-sm)'
    }}>
      {/* BARIS 1: FILTER UTAMA (PERIODE BULAN & TAHUN) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        paddingBottom: '16px',
        borderBottom: '1px solid var(--border-subtle)'
      }}>
        {/* Kontrol Periode Bulan "Dari Bulan X s/d Bulan Y" */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            padding: '4px 12px',
            borderRadius: '8px'
          }}>
            <Calendar size={16} color="#10b981" />
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Filter Bulan:
            </span>
          </div>

          {/* Dari Bulan */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Dari:
            </span>
            <select
              value={startMonth}
              onChange={handleStartMonthChange}
              style={{
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                padding: '7px 12px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {BULAN_OPTIONS.map(b => (
                <option key={`start-${b.value}`} value={b.value}>
                  Bulan {b.value} - {b.label}
                </option>
              ))}
            </select>
          </div>

          <ArrowRight size={15} color="var(--text-muted)" />

          {/* Sampai Bulan */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Sampai:
            </span>
            <select
              value={endMonth}
              onChange={handleEndMonthChange}
              style={{
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                padding: '7px 12px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {BULAN_OPTIONS.map(b => (
                <option key={`end-${b.value}`} value={b.value}>
                  Bulan {b.value} - {b.label}
                </option>
              ))}
            </select>
          </div>

          {/* Dropdown Tahun Anggaran */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginLeft: '6px',
            paddingLeft: '12px',
            borderLeft: '1px solid var(--border-subtle)'
          }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Tahun:
            </span>
            <select
              value={selectedTahun}
              onChange={(e) => setSelectedTahun(e.target.value)}
              style={{
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                padding: '7px 12px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">Semua Tahun</option>
              {(availableYears.length > 0 ? availableYears : ['2026', '2025', '2024']).map(thn => (
                <option key={thn} value={thn}>
                  Tahun Anggaran {thn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Counter items info & Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Menampilkan <strong style={{ color: '#10b981' }}>{totalFiltered}</strong> dari {totalAll} voucher
          </div>

          {(startMonth !== 1 || endMonth !== 12 || selectedTahun !== 'all' || pajakType !== 'all' || ntpnStatus !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={onResetFilter}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#f87171',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
              title="Reset seluruh filter ke default"
            >
              <RotateCcw size={12} />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* BARIS 2: PRESET CEPAT BULAN (TRIWULAN & SEMESTER) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
        margin: '14px 0',
        fontSize: '11.5px'
      }}>
        <span style={{ color: 'var(--text-muted)', fontWeight: 600, marginRight: '4px' }}>
          Pilihan Cepat Periode:
        </span>
        {BULAN_PRESETS.map(preset => {
          const active = isPresetActive(preset);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyMonthPreset(preset)}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '11.5px',
                fontWeight: active ? 800 : 600,
                cursor: 'pointer',
                border: active ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                background: active ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                color: active ? '#34d399' : 'var(--text-secondary)',
                transition: 'all 0.15s ease'
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* BARIS 3: FILTER JENIS PAJAK, STATUS NTPN, DAN PENCARIAN TEKS */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        paddingTop: '12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.04)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Filter Jenis Pajak */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
              Jenis Pajak:
            </span>
            <select
              value={pajakType}
              onChange={(e) => setPajakType(e.target.value)}
              style={{
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">Semua Jenis Pajak</option>
              <option value="dipungut">Hanya Dipungut Pajak</option>
              <option value="bebas">Hanya Bebas Pajak</option>
              <option value="ppn">PPN 11% Saja</option>
              <option value="pph21">PPh 21 Saja</option>
              <option value="pph22">PPh 22 Saja</option>
              <option value="pph23">PPh 23 Saja</option>
              <option value="pph4">PPh 4(2) Saja</option>
              <option value="pb1">PB1 Restoran Saja</option>
            </select>
          </div>

          {/* Filter Status NTPN / Bukti Setor */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
              Status Setor:
            </span>
            <select
              value={ntpnStatus}
              onChange={(e) => setNtpnStatus(e.target.value)}
              style={{
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">Semua Status</option>
              <option value="setor">Sudah Setor (Ada NTPN / ID Billing)</option>
              <option value="belum_setor">Belum Setor / Belum Ada NTPN</option>
            </select>
          </div>
        </div>

        {/* Search Input Box */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(0, 0, 0, 0.3)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          padding: '4px 10px',
          width: '320px',
          maxWidth: '100%'
        }}>
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Cari No. Bukti, Uraian, Rekanan, NTPN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '12px',
              width: '100%',
              outline: 'none'
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 0,
                display: 'flex'
              }}
              title="Bersihkan pencarian"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
