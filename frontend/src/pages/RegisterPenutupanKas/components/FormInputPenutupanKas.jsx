import React, { useMemo } from 'react';
import {
  Calendar, User, Coins, Banknote, Landmark, ShieldCheck,
  RotateCcw, Sparkles, Save, Printer, AlertCircle, CheckCircle2,
  Clock, ArrowRight
} from 'lucide-react';
import { formatRupiah } from '../../../services/api';
import {
  DENOMINASI_KERTAS,
  DENOMINASI_LOGAM,
  formatCetakNumber,
  getBKUMonthlyDetails
} from '../penutupanKasUtils';

export default function FormInputPenutupanKas({
  data = {},
  onChange,
  onAutoCalculateBKU,
  onSave,
  onOpenPrint,
  schoolName = 'SDN 007 LONG IKIS',
  allTransactions = [],
  selectedTahun = '2026',
  selectedBulan = 9
}) {
  const kertasCounts = data.kertas_counts || {};
  const logamCounts = data.logam_counts || {};

  // Analisis data transaksi riil dari halaman Kas & Upload
  const bkuDetails = useMemo(() => {
    return getBKUMonthlyDetails(allTransactions, selectedTahun, selectedBulan);
  }, [allTransactions, selectedTahun, selectedBulan]);

  const handleKertasChange = (denomKey, val) => {
    const num = Math.max(0, parseInt(val, 10) || 0);
    onChange('kertas_counts', {
      ...kertasCounts,
      [denomKey]: num
    });
  };

  const handleLogamChange = (denomKey, val) => {
    const num = Math.max(0, parseInt(val, 10) || 0);
    onChange('logam_counts', {
      ...logamCounts,
      [denomKey]: num
    });
  };

  // Sub total uang kertas
  const subJumlah1 = DENOMINASI_KERTAS.reduce((sum, item) => {
    return sum + ((parseInt(kertasCounts[item.key], 10) || 0) * item.nominal);
  }, 0);

  // Sub total uang logam
  const subJumlah2 = DENOMINASI_LOGAM.reduce((sum, item) => {
    return sum + ((parseInt(logamCounts[item.key], 10) || 0) * item.nominal);
  }, 0);

  const saldoKasFisik = subJumlah1 + subJumlah2;
  const penerimaan = Number(data.penerimaan_total) || 0;
  const pengeluaran = Number(data.pengeluaran_total) || 0;
  const saldoBuku = Number(data.saldo_buku !== undefined ? data.saldo_buku : Math.max(0, penerimaan - pengeluaran));

  const saldoBank = Number(data.saldo_bank !== undefined ? data.saldo_bank : Math.max(0, saldoBuku - saldoKasFisik));
  const suratBerharga = Number(data.surat_berharga || 0);
  const subJumlah3 = saldoBank + suratBerharga;
  const totalKas123 = saldoKasFisik + subJumlah3;
  const selisih = totalKas123 - saldoBuku;

  const handleNolkanFisik = () => {
    const zeroK = {};
    DENOMINASI_KERTAS.forEach(d => { zeroK[d.key] = 0; });
    const zeroL = {};
    DENOMINASI_LOGAM.forEach(d => { zeroL[d.key] = 0; });
    onChange('kertas_counts', zeroK);
    onChange('logam_counts', zeroL);
    onChange('saldo_bank', saldoBuku);
  };

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg, 12px)',
      padding: '24px',
      marginBottom: '24px',
      boxShadow: 'var(--shadow-sm)'
    }}>
      {/* Header Form */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        paddingBottom: '16px',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Pengaturan Data Register Penutupan Kas
            </span>
            <span style={{
              background: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '4px',
              fontWeight: 700
            }}>
              {schoolName}
            </span>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Lengkapi data penutupan kas, rincian fisik uang brankas, saldo bank, dan legalitas Berita Acara.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onAutoCalculateBKU}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              background: 'rgba(99, 102, 241, 0.15)',
              color: '#818cf8',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
            title="Hitung otomatis penerimaan, pengeluaran & saldo dari BKU hingga bulan ini"
          >
            <Sparkles size={14} />
            <span>Auto-Hitung dari BKU</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              background: '#059669',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(5, 150, 105, 0.3)'
            }}
          >
            <Save size={14} />
            <span>Simpan Data</span>
          </button>

          <button
            type="button"
            onClick={onOpenPrint}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 16px',
              borderRadius: '6px',
              background: '#8b5cf6',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)'
            }}
          >
            <Printer size={14} />
            <span>Buka Lembar Cetak &rarr;</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: TANGGAL & INFORMASI PENUTUPAN KAS */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '10px'
        }}>
          <div style={sectionTitleStyle}>
            <Calendar size={14} color="#38bdf8" />
            <span>1. TANGGAL &amp; INFORMASI PENUTUPAN KAS</span>
          </div>

          {bkuDetails.countBulanIni > 0 && (
            <button
              type="button"
              onClick={() => {
                onChange('tgl_penutupan', bkuDetails.tanggalTransaksiAkhir);
                onChange('tgl_awal_bulan', bkuDetails.tanggalTransaksiAwal);
                onChange('tgl_penutupan_lalu', bkuDetails.tanggalTransaksiLalu);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 8px',
                borderRadius: '4px',
                background: 'rgba(56, 189, 248, 0.12)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title="Ambil tanggal riil dari transaksi di halaman Kas & Upload"
            >
              <Clock size={12} />
              <span>Sesuaikan Tanggal dari BKU ({bkuDetails.tanggalTransaksiAwal} s/d {bkuDetails.tanggalTransaksiAkhir})</span>
            </button>
          )}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={labelStyle}>Tanggal Penutupan Kas:</label>
              {bkuDetails.tanggalTransaksiAkhir && (
                <button
                  type="button"
                  onClick={() => onChange('tgl_penutupan', bkuDetails.tanggalTransaksiAkhir)}
                  style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '10.5px', cursor: 'pointer', padding: 0 }}
                  title="Gunakan tanggal transaksi terakhir dari upload kas"
                >
                  ⚡ Pakai {bkuDetails.tanggalTransaksiAkhir}
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="30 Mei 2026"
              value={data.tgl_penutupan || ''}
              onChange={(e) => onChange('tgl_penutupan', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Nama Penutup Kas (Bendahara):</label>
            <input
              type="text"
              placeholder="Tika Nofela, S.Pd"
              value={data.nama_penutup || ''}
              onChange={(e) => onChange('nama_penutup', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={labelStyle}>Tanggal Penutupan Kas Yang Lalu:</label>
              {bkuDetails.tanggalTransaksiLalu && (
                <button
                  type="button"
                  onClick={() => onChange('tgl_penutupan_lalu', bkuDetails.tanggalTransaksiLalu)}
                  style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '10.5px', cursor: 'pointer', padding: 0 }}
                  title="Gunakan tanggal penutupan bulan lalu dari upload kas"
                >
                  ⚡ Pakai {bkuDetails.tanggalTransaksiLalu}
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="30 April 2026"
              value={data.tgl_penutupan_lalu || ''}
              onChange={(e) => onChange('tgl_penutupan_lalu', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={labelStyle}>Jumlah Transaksi s/d Bulan (Tgl Awal):</label>
              {bkuDetails.tanggalTransaksiAwal && (
                <button
                  type="button"
                  onClick={() => onChange('tgl_awal_bulan', bkuDetails.tanggalTransaksiAwal)}
                  style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '10.5px', cursor: 'pointer', padding: 0 }}
                  title="Gunakan tanggal transaksi pertama dari upload kas"
                >
                  ⚡ Pakai {bkuDetails.tanggalTransaksiAwal}
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="01 Mei 2026"
              value={data.tgl_awal_bulan || ''}
              onChange={(e) => onChange('tgl_awal_bulan', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: POSISI REKAP BKU (PENERIMAAN, PENGELUARAN & SALDO BUKU) */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '10px'
        }}>
          <div style={sectionTitleStyle}>
            <Landmark size={14} color="#10b981" />
            <span>2. REKAPITULASI BUKU KAS UMUM (PENERIMAAN, PENGELUARAN &amp; SALDO BUKU)</span>
          </div>

          {/* Quick sync tombol pengeluaran per bulan */}
          {bkuDetails.countBulanIni > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  onChange('pengeluaran_total', bkuDetails.pengeluaranBulanIni);
                  onChange('tgl_penutupan', bkuDetails.tanggalTransaksiAkhir);
                  onChange('tgl_awal_bulan', bkuDetails.tanggalTransaksiAwal);
                  onChange('tgl_penutupan_lalu', bkuDetails.tanggalTransaksiLalu);
                  if (bkuDetails.saldoAkhirBulanIni > 0) {
                    onChange('saldo_buku', bkuDetails.saldoAkhirBulanIni);
                    onChange('saldo_bank', bkuDetails.saldoAkhirBulanIni);
                    onChange('penerimaan_total', bkuDetails.saldoAkhirBulanIni + bkuDetails.pengeluaranBulanIni);
                  }
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: '#10b981',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                title="Sesuaikan tanggal dan pengeluaran bulan ini dari upload kas"
              >
                <Sparkles size={12} />
                <span>Pakai Pengeluaran Bulan Ini (Rp {formatCetakNumber(bkuDetails.pengeluaranBulanIni)}) &amp; Tgl Riil</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange('pengeluaran_total', bkuDetails.pengeluaranKumulatif);
                  onChange('tgl_penutupan', bkuDetails.tanggalTransaksiAkhir);
                  onChange('tgl_awal_bulan', bkuDetails.tanggalTransaksiAwal);
                  onChange('tgl_penutupan_lalu', bkuDetails.tanggalTransaksiLalu);
                  if (bkuDetails.saldoAkhirBulanIni > 0) {
                    onChange('saldo_buku', bkuDetails.saldoAkhirBulanIni);
                    onChange('saldo_bank', bkuDetails.saldoAkhirBulanIni);
                    onChange('penerimaan_total', bkuDetails.saldoAkhirBulanIni + bkuDetails.pengeluaranKumulatif);
                  }
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#38bdf8',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                title="Sesuaikan tanggal dan pengeluaran kumulatif dari upload kas"
              >
                <Sparkles size={12} />
                <span>Pakai Kumulatif (Rp {formatCetakNumber(bkuDetails.pengeluaranKumulatif)})</span>
              </button>
            </div>
          )}
        </div>

        {/* Info Box Data Transaksi Upload Kas */}
        {bkuDetails.countBulanIni > 0 && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.06)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: '8px',
            padding: '8px 14px',
            marginBottom: '12px',
            fontSize: '11.5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="#10b981" />
              <span style={{ color: 'var(--text-primary)' }}>
                <strong>Data Kas &amp; Upload:</strong> Ditemukan <strong>{bkuDetails.countBulanIni} transaksi</strong> ({bkuDetails.tanggalTransaksiAwal} s/d {bkuDetails.tanggalTransaksiAkhir}).
              </span>
            </div>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <span>Pengeluaran Bulan Ini: <strong style={{ color: '#ef4444' }}>Rp {formatCetakNumber(bkuDetails.pengeluaranBulanIni)}</strong></span>
              <span>Kumulatif: <strong style={{ color: '#f59e0b' }}>Rp {formatCetakNumber(bkuDetails.pengeluaranKumulatif)}</strong></span>
              <span>Saldo Akhir BKU: <strong style={{ color: '#38bdf8' }}>Rp {formatCetakNumber(bkuDetails.saldoAkhirBulanIni)}</strong></span>
            </div>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={labelStyle}>Jumlah Penerimaan s/d Tanggal:</label>
              <span style={{ fontSize: '10.5px', color: '#10b981', fontWeight: 600 }}>s/d {data.tgl_penutupan || '30 Mei 2026'}</span>
            </div>
            <input
              type="number"
              value={data.penerimaan_total !== undefined ? data.penerimaan_total : 0}
              onChange={(e) => onChange('penerimaan_total', parseFloat(e.target.value) || 0)}
              style={{ ...inputStyle, fontWeight: 700 }}
            />
            <div style={{ fontSize: '11px', color: '#10b981', marginTop: '3px' }}>
              Rp {formatCetakNumber(penerimaan)}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={labelStyle}>Jumlah Pengeluaran s/d Tanggal:</label>
              <span style={{ fontSize: '10.5px', color: '#ef4444', fontWeight: 600 }}>s/d {data.tgl_penutupan || '30 Mei 2026'}</span>
            </div>
            <input
              type="number"
              value={data.pengeluaran_total !== undefined ? data.pengeluaran_total : 0}
              onChange={(e) => onChange('pengeluaran_total', parseFloat(e.target.value) || 0)}
              style={{ ...inputStyle, fontWeight: 700 }}
            />
            <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '3px' }}>
              Rp {formatCetakNumber(pengeluaran)}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={labelStyle}>Saldo Buku (A = D - K):</label>
              <span style={{ fontSize: '10.5px', color: '#38bdf8', fontWeight: 600 }}>Penerimaan - Pengeluaran</span>
            </div>
            <input
              type="number"
              value={saldoBuku}
              onChange={(e) => onChange('saldo_buku', parseFloat(e.target.value) || 0)}
              style={{ ...inputStyle, fontWeight: 800, color: '#38bdf8' }}
            />
            <div style={{ fontSize: '11px', color: '#38bdf8', marginTop: '3px', fontWeight: 600 }}>
              Rp {formatCetakNumber(saldoBuku)}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: RINCIAN PECAHAN FISIK KAS (UANG KERTAS & UANG LOGAM) */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px'
        }}>
          <div style={sectionTitleStyle}>
            <Coins size={14} color="#f59e0b" />
            <span>3. RINCIAN PECAHAN FISIK KAS DI BRANKAS (UANG KERTAS &amp; LOGAM)</span>
          </div>

          <button
            type="button"
            onClick={handleNolkanFisik}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              borderRadius: '4px',
              background: 'rgba(239, 68, 68, 0.12)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              fontSize: '11px',
              cursor: 'pointer'
            }}
            title="Set semua lembar uang menjadi 0 (semua saldo di bank)"
          >
            <RotateCcw size={12} />
            <span>Set Fisik Tunai Rp 0 (Semua di Bank)</span>
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '16px'
        }}>
          {/* Kolom Kiri: Pecahan Uang Kertas */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '14px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
              borderBottom: '1px solid var(--border-subtle)',
              paddingBottom: '6px'
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Banknote size={14} color="#10b981" />
                1. Uang Kertas
              </span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#10b981' }}>
                Sub 1: Rp {formatCetakNumber(subJumlah1)}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DENOMINASI_KERTAS.map(denom => {
                const count = kertasCounts[denom.key] !== undefined ? kertasCounts[denom.key] : 0;
                const sub = count * denom.nominal;
                return (
                  <div key={denom.key} style={{ display: 'grid', gridTemplateColumns: '95px 1fr 100px', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      Rp {denom.label}
                    </span>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={count}
                      onChange={(e) => handleKertasChange(denom.key, e.target.value)}
                      style={{ ...inputStyle, padding: '4px 8px', fontSize: '11.5px' }}
                    />
                    <span style={{ fontSize: '11px', textAlign: 'right', fontWeight: 600, color: sub > 0 ? '#10b981' : 'var(--text-muted)' }}>
                      Rp {formatCetakNumber(sub)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kolom Kanan: Pecahan Uang Logam */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '14px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
              borderBottom: '1px solid var(--border-subtle)',
              paddingBottom: '6px'
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Coins size={14} color="#f59e0b" />
                2. Uang Logam
              </span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#f59e0b' }}>
                Sub 2: Rp {formatCetakNumber(subJumlah2)}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DENOMINASI_LOGAM.map(denom => {
                const count = logamCounts[denom.key] !== undefined ? logamCounts[denom.key] : 0;
                const sub = count * denom.nominal;
                return (
                  <div key={denom.key} style={{ display: 'grid', gridTemplateColumns: '95px 1fr 100px', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      Rp {denom.label}
                    </span>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={count}
                      onChange={(e) => handleLogamChange(denom.key, e.target.value)}
                      style={{ ...inputStyle, padding: '4px 8px', fontSize: '11.5px' }}
                    />
                    <span style={{ fontSize: '11px', textAlign: 'right', fontWeight: 600, color: sub > 0 ? '#f59e0b' : 'var(--text-muted)' }}>
                      Rp {formatCetakNumber(sub)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: SALDO BANK, SURAT BERHARGA & SELISIH KAS */}
      <div style={{ marginBottom: '22px' }}>
        <div style={sectionTitleStyle}>
          <Landmark size={14} color="#a855f7" />
          <span>4. SALDO BANK, SURAT BERHARGA &amp; STATUS PERBEDAAN (SELISIH)</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
          marginBottom: '10px'
        }}>
          <div>
            <label style={labelStyle}>Saldo Bank (Rekening Sekolah):</label>
            <input
              type="number"
              placeholder="34726000"
              value={saldoBank}
              onChange={(e) => onChange('saldo_bank', parseFloat(e.target.value) || 0)}
              style={{ ...inputStyle, fontWeight: 700 }}
            />
            <div style={{ fontSize: '11px', color: '#a855f7', marginTop: '3px' }}>
              Rp {formatCetakNumber(saldoBank)}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Surat Berharga / Benda Berharga Lain:</label>
            <input
              type="number"
              placeholder="0"
              value={suratBerharga}
              onChange={(e) => onChange('surat_berharga', parseFloat(e.target.value) || 0)}
              style={inputStyle}
            />
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
              Rp {formatCetakNumber(suratBerharga)}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Total Kas Fisik &amp; Bank (1+2+3):</label>
            <input
              type="text"
              readOnly
              value={`Rp ${formatCetakNumber(totalKas123)}`}
              style={{ ...inputStyle, background: 'rgba(255, 255, 255, 0.05)', fontWeight: 800, color: '#38bdf8' }}
            />
            <div style={{ fontSize: '11px', color: '#38bdf8', marginTop: '3px' }}>
              Kas Fisik (Rp {formatCetakNumber(saldoKasFisik)}) + Bank (Rp {formatCetakNumber(subJumlah3)})
            </div>
          </div>
        </div>

        {/* Status Selisih */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          background: selisih === 0 ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
          border: `1px solid ${selisih === 0 ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`,
          borderRadius: '8px',
          padding: '10px 14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {selisih === 0 ? <CheckCircle2 size={16} color="#10b981" /> : <AlertCircle size={16} color="#ef4444" />}
            <div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: selisih === 0 ? '#10b981' : '#ef4444' }}>
                {selisih === 0 ? 'KAS COCOK & SEIMBANG (TIDAK ADA SELISIH)' : `TERDAPAT SELISIH KAS SEBESAR Rp ${formatCetakNumber(Math.abs(selisih))}`}
              </span>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Perbedaan antara Saldo Buku BKU dan Total Uang Kas (1+2+3)
              </div>
            </div>
          </div>

          <div style={{ minWidth: '220px' }}>
            <label style={{ ...labelStyle, marginBottom: '2px', fontSize: '10.5px' }}>
              Teks Penjelasan Perbedaan:
            </label>
            <input
              type="text"
              placeholder="Tidak ada selisih"
              value={data.penjelasan_perbedaan || ''}
              onChange={(e) => onChange('penjelasan_perbedaan', e.target.value)}
              style={{ ...inputStyle, padding: '4px 8px', fontSize: '11.5px' }}
            />
          </div>
        </div>
      </div>

      {/* SECTION 5: DATA PEJABAT & LEGALITAS BERITA ACARA PEMERIKSAAN KAS */}
      <div>
        <div style={sectionTitleStyle}>
          <ShieldCheck size={14} color="#38bdf8" />
          <span>5. DATA PEJABAT &amp; LEGALITAS SK BERITA ACARA PEMERIKSAAN KAS</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px'
        }}>
          <div>
            <label style={labelStyle}>Nama Kepala Sekolah:</label>
            <input
              type="text"
              placeholder="Mustasiuddin, S.Pd"
              value={data.nama_kepsek || ''}
              onChange={(e) => onChange('nama_kepsek', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>NIP Kepala Sekolah:</label>
            <input
              type="text"
              placeholder="19800810 200502 1 004"
              value={data.nip_kepsek || ''}
              onChange={(e) => onChange('nip_kepsek', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Nama Bendahara:</label>
            <input
              type="text"
              placeholder="Tika Nofela, S.Pd"
              value={data.nama_bendahara || ''}
              onChange={(e) => onChange('nama_bendahara', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>NIP Bendahara:</label>
            <input
              type="text"
              placeholder="19720611 200312 1 003"
              value={data.nip_bendahara || ''}
              onChange={(e) => onChange('nip_bendahara', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Nomor SK Penunjukan Bendahara:</label>
            <input
              type="text"
              placeholder="422/001/SDN-007/LI/I/2026"
              value={data.nomor_sk || ''}
              onChange={(e) => onChange('nomor_sk', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Tanggal SK Penunjukan:</label>
            <input
              type="text"
              placeholder="03 Januari 2026"
              value={data.tanggal_sk || ''}
              onChange={(e) => onChange('tanggal_sk', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>Dasar Hukum / Peraturan Daerah:</label>
            <input
              type="text"
              placeholder="Peraturan Bupati Paser Nomor 17 Tahun 2011"
              value={data.dasar_perbup || ''}
              onChange={(e) => onChange('dasar_perbup', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const sectionTitleStyle = {
  fontSize: '12px',
  fontWeight: 700,
  color: 'var(--text-primary, #f8fafc)',
  letterSpacing: '0.3px',
  textTransform: 'uppercase',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  marginBottom: '10px'
};

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 600,
  color: 'var(--text-secondary, #94a3b8)',
  marginBottom: '4px'
};

const inputStyle = {
  width: '100%',
  padding: '6px 10px',
  borderRadius: '6px',
  background: 'var(--bg-primary, #0f172a)',
  border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
  color: 'var(--text-primary, #ffffff)',
  fontSize: '12px',
  outline: 'none',
  boxSizing: 'border-box'
};
