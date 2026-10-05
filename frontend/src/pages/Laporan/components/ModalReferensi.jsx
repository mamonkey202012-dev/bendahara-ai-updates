import React from 'react';
import { BookOpen, Plus, X, Search, Edit2, Trash2 } from 'lucide-react';

/**
 * Modal Pop-up Master Kode Referensi Rekening Belanja
 * Digunakan untuk memastikan dan cross-check aturan potongan pajak (PPN, PPh, SSPD) dan blok belanja
 */
export default function ModalReferensi({
  isOpen,
  onClose,
  referensiList = [],
  refSearch,
  setRefSearch,
  refFilterBlok,
  setRefFilterBlok,
  refFilterPajak,
  setRefFilterPajak,
  onOpenAdd,
  onOpenEdit,
  onDeleteReferensi
}) {
  if (!isOpen) return null;

  return (
    <div style={{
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
      padding: '24px'
    }}>
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        width: '100%',
        maxWidth: '1050px',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} color="#818cf8" />
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Master Kode Referensi Rekening Belanja
              </h3>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Halaman referensi ini digunakan untuk memastikan aturan potongan pajak (PPN, PPh 21, PPh 23, PPh 4) &amp; blok belanja.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={onOpenAdd}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: '#fff',
                border: 'none',
                padding: '7px 14px',
                fontSize: '12.5px',
                borderRadius: '6px'
              }}
            >
              <Plus size={14} />
              <span>Tambah Kode</span>
            </button>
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
        </div>

        {/* Modal Toolbar: Search & Filter Chips */}
        <div style={{
          padding: '14px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          background: 'rgba(255, 255, 255, 0.01)'
        }}>
          {/* Search */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '6px',
            padding: '7px 12px',
            minWidth: '280px',
            flex: '1 1 280px'
          }}>
            <Search size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Cari kode (misal 5.1.02) atau nama rincian objek..."
              value={refSearch}
              onChange={(e) => setRefSearch(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '13px',
                width: '100%',
                outline: 'none'
              }}
            />
          </div>

          {/* Blok Filter Chips */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Blok:</span>
            {['semua', 'bhp', 'bbj', 'bjj', 'bhm'].map(b => (
              <button
                key={b}
                onClick={() => setRefFilterBlok(b)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  background: refFilterBlok === b ? 'var(--accent-primary)' : 'var(--bg-primary)',
                  color: refFilterBlok === b ? '#fff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                {b}
              </button>
            ))}
          </div>

          {/* Pajak Filter Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Pajak:</span>
            <select
              value={refFilterPajak}
              onChange={(e) => setRefFilterPajak(e.target.value)}
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                padding: '5px 10px',
                color: 'var(--text-primary)',
                fontSize: '12px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="semua">Semua Pajak</option>
              <option value="ppn">Kena PPN</option>
              <option value="pph21">Kena PPh 21</option>
              <option value="pph22">Kena PPh 22</option>
              <option value="pph23">Kena PPh 23</option>
              <option value="pph4">Kena PPh 4</option>
              <option value="pb1">Kena PB1 (Restoran)</option>
              <option value="sspd">SSPD</option>
            </select>
          </div>
        </div>

        {/* Modal Table Container (Scrollable) */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--bg-secondary)' }}>
              <tr style={{
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontWeight: 700,
                textTransform: 'uppercase',
                fontSize: '10.5px'
              }}>
                <th style={{ padding: '10px 14px', width: '40px' }}>No</th>
                <th style={{ padding: '10px 14px', width: '170px' }}>Kode Rekening</th>
                <th style={{ padding: '10px 14px' }}>Rincian Objek</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '45px' }}>PPN</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '50px' }}>PPh21</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '50px' }}>PPh22</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '50px' }}>PPh23</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '45px' }}>PPh4</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '45px' }}>PB1</th>
                <th style={{ padding: '10px 6px', textAlign: 'center', width: '45px' }}>SSPD</th>
                <th style={{ padding: '10px 14px', textAlign: 'center', width: '70px' }}>Blok</th>
                <th style={{ padding: '10px 14px', textAlign: 'center', width: '80px' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {referensiList.length === 0 ? (
                <tr>
                  <td colSpan="12" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Tidak ditemukan kode referensi yang cocok.
                  </td>
                </tr>
              ) : (
                referensiList.map((ref, idx) => (
                  <tr
                    key={ref.id}
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <td style={{ padding: '10px 14px', color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td style={{ padding: '10px 14px', fontFamily: 'monospace', fontWeight: 700, color: '#818cf8' }}>
                      {ref.kode_rekening}
                    </td>
                    <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {ref.rincian_objek}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.ppn ? <span style={{ color: '#10b981', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.pph21 ? <span style={{ color: '#38bdf8', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.pph22 ? <span style={{ color: '#f59e0b', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.pph23 ? <span style={{ color: '#f59e0b', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.pph4 ? <span style={{ color: '#c084fc', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.pb1 ? <span style={{ color: '#eab308', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {ref.sspd ? <span style={{ color: '#2dd4bf', fontWeight: 800 }}>✓</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        background: ref.blok_belanja === 'bhp'
                          ? 'rgba(16, 185, 129, 0.15)'
                          : ref.blok_belanja === 'bhm'
                            ? 'rgba(245, 158, 11, 0.15)'
                            : ref.blok_belanja === 'bjj'
                              ? 'rgba(168, 85, 247, 0.15)'
                              : 'rgba(56, 189, 248, 0.15)',
                        color: ref.blok_belanja === 'bhp'
                          ? '#10b981'
                          : ref.blok_belanja === 'bhm'
                            ? '#f59e0b'
                            : ref.blok_belanja === 'bjj'
                              ? '#c084fc'
                              : '#38bdf8'
                      }}>
                        {ref.blok_belanja}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '4px' }}>
                        <button
                          onClick={() => onOpenEdit(ref)}
                          title="Edit Kode"
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-secondary)',
                            borderRadius: '4px',
                            padding: '3px 5px',
                            cursor: 'pointer'
                          }}
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => onDeleteReferensi(ref)}
                          title="Hapus Kode"
                          style={{
                            background: 'rgba(244, 63, 94, 0.1)',
                            border: '1px solid rgba(244, 63, 94, 0.2)',
                            color: '#f43f5e',
                            borderRadius: '4px',
                            padding: '3px 5px',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '12px 24px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.02)',
          fontSize: '12px',
          color: 'var(--text-muted)'
        }}>
          <span>Total Referensi Aktif: <strong>{referensiList.length}</strong> Akun</span>
          <button
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: '6px 14px', fontSize: '12.5px' }}
          >
            Tutup Pop-up
          </button>
        </div>
      </div>
    </div>
  );
}
