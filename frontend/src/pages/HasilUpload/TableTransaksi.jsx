import React from 'react';
import { formatRupiah } from '../../services/api';

export default function TableTransaksi({
  transactions,
  totalAll,
  density = 'compact',
  selectedId = null,
  onSelectRow,
}) {
  if (!transactions || transactions.length === 0) {
    return (
      <div
        style={{
          padding: '44px 20px',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ fontSize: '26px', marginBottom: '6px' }}>📭</div>
        <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Tidak ada baris belanja yang sesuai filter
        </div>
        <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
          Ubah kata kunci pencarian, reset filter aktif, atau unggah dokumen PDF BKU baru.
        </div>
      </div>
    );
  }

  const sumOut = transactions.reduce((acc, t) => acc + (t.pengeluaran || 0), 0);
  const sumIn = transactions.reduce((acc, t) => acc + (t.penerimaan || 0), 0);
  const maxOut = transactions.reduce((acc, t) => Math.max(acc, t.pengeluaran || 0), 0) || 1;
  const uniqueBukti = new Set(transactions.map((t) => t.no_bukti).filter(Boolean)).size;

  return (
    <div>
      <div className="erp-table-scroll">
        <table className={`erp-table ${density === 'comfortable' ? 'erp-density-comfortable' : ''}`}>
          <thead>
            <tr>
              <th style={{ width: '40px', textAlign: 'center' }}>#</th>
              <th style={{ width: '98px' }}>Tanggal</th>
              <th style={{ width: '94px' }}>Kegiatan</th>
              <th style={{ width: '148px' }}>Kode Rekening</th>
              <th style={{ width: '78px' }}>No. Bukti</th>
              <th>Uraian Belanja</th>
              <th style={{ width: '150px', textAlign: 'right' }}>Pengeluaran (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((item, idx) => {
              const rowKey = item.id ?? idx;
              const isSelected = selectedId !== null && selectedId === rowKey;
              const amount = item.pengeluaran || 0;
              const pctOfTotal = sumOut > 0 ? (amount / sumOut) * 100 : 0;
              const barWidth = Math.min(100, (amount / maxOut) * 100);
              const year =
                item.tahun ||
                (item.tanggal && String(item.tanggal).match(/\b(20\d{2}|19\d{2})\b/)?.[1]) ||
                '';

              return (
                <tr
                  key={rowKey}
                  className={isSelected ? 'erp-row-selected' : ''}
                  onClick={() => onSelectRow && onSelectRow(item, rowKey)}
                  style={{ cursor: onSelectRow ? 'pointer' : 'default' }}
                  title={onSelectRow ? 'Klik untuk melihat detail transaksi di panel kanan' : undefined}
                >
                  <td
                    className="erp-mono"
                    style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '10.5px' }}
                  >
                    {idx + 1}
                  </td>
                  <td className="erp-mono" style={{ whiteSpace: 'nowrap', fontSize: '11px' }}>
                    <span style={{ fontWeight: 600 }}>{item.tanggal || '-'}</span>
                    {year && !String(item.tanggal || '').includes(year) && (
                      <span
                        style={{
                          marginLeft: '4px',
                          fontSize: '9.5px',
                          padding: '0 4px',
                          borderRadius: '3px',
                          background: 'var(--erp-accent-soft)',
                          color: 'var(--erp-accent-text)',
                        }}
                      >
                        {year}
                      </span>
                    )}
                  </td>
                  <td className="erp-mono" style={{ fontSize: '11px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                    {item.kode_kegiatan || '-'}
                  </td>
                  <td className="erp-mono" style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>
                    {item.kode_rekening ? (
                      <span
                        style={{
                          padding: '1px 5px',
                          borderRadius: '4px',
                          background: 'var(--erp-chip-bg)',
                          color: 'var(--erp-chip-text)',
                          border: '1px solid var(--erp-border)',
                        }}
                      >
                        {item.kode_rekening}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {item.no_bukti ? (
                      <span
                        className="erp-mono"
                        style={{
                          display: 'inline-block',
                          fontWeight: 700,
                          fontSize: '10.5px',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          background: 'var(--erp-accent-soft)',
                          color: 'var(--erp-accent-text)',
                          border: '1px solid var(--erp-accent-border)',
                        }}
                      >
                        {item.no_bukti}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </td>
                  <td
                    style={{
                      maxWidth: '460px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: density === 'compact' ? 'nowrap' : 'normal',
                    }}
                    title={item.uraian || ''}
                  >
                    {item.uraian || '-'}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div
                      className="erp-mono"
                      style={{ fontWeight: 700, fontSize: '11.5px', color: 'var(--expense)' }}
                    >
                      {formatRupiah(amount)}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '5px',
                        marginTop: '2px',
                      }}
                    >
                      <div
                        style={{
                          width: '54px',
                          height: '3px',
                          borderRadius: '99px',
                          background: 'var(--erp-chip-bg)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${barWidth}%`,
                            height: '100%',
                            background: 'var(--expense)',
                            opacity: 0.72,
                            borderRadius: '99px',
                          }}
                        />
                      </div>
                      <span className="erp-mono" style={{ fontSize: '9.5px', color: 'var(--text-muted)', minWidth: '30px' }}>
                        {pctOfTotal.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Compact ERP Totals Footer */}
      <div
        style={{
          padding: '8px 12px',
          background: 'var(--erp-header-bg)',
          borderTop: '1px solid var(--erp-border-strong)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          fontSize: '11.5px',
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span>
            Baris: <b className="erp-mono" style={{ color: 'var(--text-primary)' }}>{transactions.length}</b>
            {transactions.length !== totalAll && (
              <span style={{ color: 'var(--text-muted)' }}> (dari {totalAll})</span>
            )}
          </span>
          <span style={{ color: 'var(--erp-border-strong)' }}>|</span>
          <span>
            No. Bukti Unik: <b className="erp-mono" style={{ color: 'var(--text-primary)' }}>{uniqueBukti}</b>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          {sumIn > 0 && (
            <span>
              Penerimaan: <b className="erp-mono" style={{ color: 'var(--income)' }}>{formatRupiah(sumIn)}</b>
            </span>
          )}
          <span style={{ fontSize: '12.5px' }}>
            Total Pengeluaran:{' '}
            <b className="erp-mono" style={{ color: 'var(--expense)' }}>{formatRupiah(sumOut)}</b>
          </span>
        </div>
      </div>
    </div>
  );
}
