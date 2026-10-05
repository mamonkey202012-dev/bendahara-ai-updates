import React from 'react';
import {
  DollarSign, Receipt, CheckCircle2, Clock,
  ShieldCheck, AlertCircle, ArrowUpRight, Percent
} from 'lucide-react';
import { formatRupiah } from '../../../services/api';

export default function RekapPajakStats({ summary = {} }) {
  const {
    totalTransactions = 0,
    totalBruto = 0,
    totalDPP = 0,
    totalPPN = 0,
    totalPPh21 = 0,
    totalPPh22 = 0,
    totalPPh23 = 0,
    totalPPh4 = 0,
    totalPB1 = 0,
    totalPotongan = 0,
    totalNetto = 0,
    countDipungut = 0,
    countBebas = 0,
    countSetorNTPN = 0,
    countBelumSetor = 0,
    nominalSetorNTPN = 0,
    nominalBelumSetor = 0
  } = summary;

  const pctSetor = totalPotongan > 0 ? Math.round((nominalSetorNTPN / totalPotongan) * 100) : 100;

  return (
    <div style={{ marginBottom: '22px' }}>
      {/* 4 KARTU METRIK UTAMA (BRUTO, DPP, POTONGAN, NETTO) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '14px',
        marginBottom: '14px'
      }}>
        {/* 1. Belanja Bruto */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 700, letterSpacing: '0.04em' }}>
              TOTAL BELANJA BRUTO
            </span>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--expense)'
            }}>
              <DollarSign size={15} />
            </div>
          </div>
          <div style={{ fontSize: '21px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '6px' }}>
            {formatRupiah(totalBruto)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Dari {totalTransactions} voucher transaksi terpilih
          </div>
        </div>

        {/* 2. Dasar Pengenaan Pajak (DPP) */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 700, letterSpacing: '0.04em' }}>
              DASAR PENGENAAN PAJAK (DPP)
            </span>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8'
            }}>
              <Percent size={15} />
            </div>
          </div>
          <div style={{ fontSize: '21px', fontWeight: 800, color: '#38bdf8', marginTop: '6px' }}>
            {formatRupiah(totalDPP)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Nilai dasar perhitungan PPN & PPh
          </div>
        </div>

        {/* 3. Total Potongan Pajak */}
        <div style={{
          background: 'rgba(245, 158, 11, 0.04)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11.5px', color: '#f59e0b', fontWeight: 800, letterSpacing: '0.04em' }}>
              TOTAL POTONGAN PAJAK
            </span>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'rgba(245, 158, 11, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f59e0b'
            }}>
              <Receipt size={15} />
            </div>
          </div>
          <div style={{ fontSize: '21px', fontWeight: 900, color: totalPotongan > 0 ? '#f59e0b' : 'var(--text-muted)', marginTop: '6px' }}>
            {formatRupiah(totalPotongan)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {countDipungut} Dipungut &bull; {countBebas} Bebas Pajak
          </div>
        </div>

        {/* 4. Kas Bersih / Netto */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.05)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11.5px', color: '#10b981', fontWeight: 800, letterSpacing: '0.04em' }}>
              KAS BERSIH DIBAYARKAN (NETTO)
            </span>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10b981'
            }}>
              <ShieldCheck size={15} />
            </div>
          </div>
          <div style={{ fontSize: '22px', fontWeight: 900, color: '#10b981', marginTop: '6px' }}>
            {formatRupiah(totalNetto)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Nilai riil keluar kas bendahara (Bruto - Pajak)
          </div>
        </div>
      </div>

      {/* RINCIAN PER-JENIS PAJAK & STATUS PENYETORAN KAS NEGARA */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        {/* Rincian Komponen Pajak */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)' }}>
            Rincian Pajak:
          </span>

          {/* PPN */}
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ fontWeight: 800, color: '#10b981' }}>PPN 11%:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(totalPPN)}</strong>
          </div>

          {/* PPh 21 */}
          <div style={{
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ fontWeight: 800, color: '#38bdf8' }}>PPh 21:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(totalPPh21)}</strong>
          </div>

          {/* PPh 22 */}
          <div style={{
            background: 'rgba(234, 88, 12, 0.1)',
            border: '1px solid rgba(234, 88, 12, 0.25)',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ fontWeight: 800, color: '#ea580c' }}>PPh 22:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(totalPPh22)}</strong>
          </div>

          {/* PPh 23 */}
          <div style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ fontWeight: 800, color: '#f59e0b' }}>PPh 23:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(totalPPh23)}</strong>
          </div>

          {/* PPh 4(2) */}
          <div style={{
            background: 'rgba(168, 85, 247, 0.1)',
            border: '1px solid rgba(168, 85, 247, 0.25)',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ fontWeight: 800, color: '#c084fc' }}>PPh 4(2):</span>
            <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(totalPPh4)}</strong>
          </div>

          {/* PB1 Restoran */}
          <div style={{
            background: 'rgba(236, 72, 153, 0.1)',
            border: '1px solid rgba(236, 72, 153, 0.25)',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ fontWeight: 800, color: '#ec4899' }}>PB1:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(totalPB1)}</strong>
          </div>
        </div>

        {/* Status Setor Kas Negara / Daerah (NTPN) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '11.5px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle2 size={14} color="#10b981" />
            <span style={{ color: 'var(--text-secondary)' }}>Sudah Setor (NTPN):</span>
            <strong style={{ color: '#10b981' }}>{formatRupiah(nominalSetorNTPN)} ({countSetorNTPN})</strong>
          </div>

          {countBelumSetor > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Clock size={14} color="#f59e0b" />
              <span style={{ color: 'var(--text-secondary)' }}>Belum Setor:</span>
              <strong style={{ color: '#f59e0b' }}>{formatRupiah(nominalBelumSetor)} ({countBelumSetor})</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
