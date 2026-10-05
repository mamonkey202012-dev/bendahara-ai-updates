import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Receipt, Percent, Calculator, CheckCircle2, AlertCircle,
  Calendar, Hash, Sparkles, FileCheck2, ShieldCheck, Info,
  RotateCcw, ArrowRight
} from 'lucide-react';
import { formatRupiah } from '../../../services/api';
import { angkaTerbilang } from './laporanConstants';

/**
 * Komponen Form Input Pajak Belanja Terpadu
 * Disesuaikan secara dinamis untuk SETIAP JENIS BELANJA:
 * 1. BHP (Barang Habis Pakai) -> PPN (11%), PPh 22 (1.5%/3%), PPh 23 (Cetak/Penggandaan)
 * 2. BBJ (Honorarium & Jasa)   -> PPh 21 (5%/6%/15%), PPh 23 (2%), PB1 Restoran (10%), PPh 4(2)
 * 3. BJJ (Pemeliharaan & Pemasangan) -> PPh 21 Tukang (2.5%/5%), PPh 23 Servis (2%), PPh 4(2) Konstruksi (1.75%)
 * 4. BHM (Belanja Modal Aset)  -> PPN (11%), PPh 22 (1.5%/3%), PPh 4(2) Fisik
 * 5. Transportasi / Perjadin   -> Bebas Pajak Riil, PPh 21 Uang Saku (5%/15%), PPh 23 Sewa Armada (2%)
 */
export default function FormInputPajakBelanja({
  blokBelanja = 'bhp', // 'bhp' | 'bbj' | 'bjj' | 'bhm' | 'transport'
  totalNominal = 0,
  voucher = {},
  formData = {},
  onChange
}) {
  // Tentukan jenis belanja efektif
  const effectiveBlok = useMemo(() => {
    if (voucher?.is_transport || blokBelanja === 'transport') return 'transport';
    const b = (blokBelanja || voucher?.blok_belanja || 'bhp').toLowerCase();
    if (['bhp', 'bbj', 'bjj', 'bhm', 'transport'].includes(b)) return b;
    return 'bhp';
  }, [blokBelanja, voucher]);

  // Status Pemungutan Pajak: 'dipungut' | 'bebas' | 'menunggu'
  const taxStatus = formData.pajak_status || 'bebas';

  // Rincian Nilai Pajak Per-Komponen
  const [taxDetail, setTaxDetail] = useState(() => {
    try {
      if (formData.pajak_rincian_json) {
        const parsed = JSON.parse(formData.pajak_rincian_json);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {
      ppn_aktif: false,
      ppn_persen: 11,
      ppn_nominal: 0,
      ppn_inclusive: true, // true jika total belanja sudah termasuk PPN (DPP = Total / 1.11)

      pph21_aktif: false,
      pph21_persen: 5,
      pph21_nominal: 0,

      pph22_aktif: false,
      pph22_persen: 1.5,
      pph22_nominal: 0,

      pph23_aktif: false,
      pph23_persen: 2,
      pph23_nominal: 0,

      pph4_aktif: false,
      pph4_persen: 1.75,
      pph4_nominal: 0,

      pb1_aktif: false, // Pajak Daerah / PB1 Restoran (10%)
      pb1_persen: 10,
      pb1_nominal: 0,

      dpp_manual: 0,
      dpp_is_custom: false
    };
  });

  const bruto = Number(totalNominal || voucher?.total_pengeluaran || voucher?.pengeluaran || 0);

  // Inisialisasi awal jika ada rekomendasi dari master referensi dan belum pernah diatur
  useEffect(() => {
    if (!formData.pajak_tipe && !formData.pajak_nominal && (voucher?.ppn || voucher?.pph21 || voucher?.pph23 || voucher?.pph4)) {
      setTaxDetail(prev => {
        const next = { ...prev };
        if (voucher.ppn) {
          next.ppn_aktif = true;
          next.ppn_persen = 11;
          const dpp = Math.round(bruto / 1.11);
          next.ppn_nominal = Math.round(dpp * 0.11);
        }
        if (voucher.pph21) {
          next.pph21_aktif = true;
          next.pph21_persen = 5;
          next.pph21_nominal = Math.round(bruto * 0.05);
        }
        if (voucher.pph23) {
          next.pph23_aktif = true;
          next.pph23_persen = 2;
          next.pph23_nominal = Math.round(bruto * 0.02);
        }
        if (voucher.pph4) {
          next.pph4_aktif = true;
          next.pph4_persen = effectiveBlok === 'bbj' ? 10 : 1.75;
          next.pph4_nominal = Math.round(bruto * (next.pph4_persen / 100));
        }
        return next;
      });
    }
  }, [voucher, bruto, formData.pajak_tipe, formData.pajak_nominal, effectiveBlok]);

  // Hitung DPP efektif
  const effectiveDPP = useMemo(() => {
    if (taxDetail.dpp_is_custom && Number(taxDetail.dpp_manual) > 0) {
      return Number(taxDetail.dpp_manual);
    }
    if (taxDetail.ppn_aktif && taxDetail.ppn_inclusive) {
      // Nilai belanja sudah termasuk PPN 11% -> DPP = Bruto / 1.11
      const rate = 1 + (Number(taxDetail.ppn_persen || 11) / 100);
      return Math.round(bruto / rate);
    }
    return bruto;
  }, [bruto, taxDetail.dpp_is_custom, taxDetail.dpp_manual, taxDetail.ppn_aktif, taxDetail.ppn_inclusive, taxDetail.ppn_persen]);

  // Kalkulasi total nominal potongan pajak
  const calculatedTax = useMemo(() => {
    if (taxStatus === 'bebas') {
      return {
        totalPotongan: 0,
        netto: bruto,
        activeTaxes: [],
        dpp: bruto
      };
    }

    let total = 0;
    const active = [];

    if (taxDetail.ppn_aktif) {
      const nom = Number(taxDetail.ppn_nominal) || 0;
      total += nom;
      active.push(`PPN ${taxDetail.ppn_persen}% (${formatRupiah(nom)})`);
    }
    if (taxDetail.pph21_aktif) {
      const nom = Number(taxDetail.pph21_nominal) || 0;
      total += nom;
      active.push(`PPh 21 ${taxDetail.pph21_persen}% (${formatRupiah(nom)})`);
    }
    if (taxDetail.pph22_aktif) {
      const nom = Number(taxDetail.pph22_nominal) || 0;
      total += nom;
      active.push(`PPh 22 ${taxDetail.pph22_persen}% (${formatRupiah(nom)})`);
    }
    if (taxDetail.pph23_aktif) {
      const nom = Number(taxDetail.pph23_nominal) || 0;
      total += nom;
      active.push(`PPh 23 ${taxDetail.pph23_persen}% (${formatRupiah(nom)})`);
    }
    if (taxDetail.pph4_aktif) {
      const nom = Number(taxDetail.pph4_nominal) || 0;
      total += nom;
      active.push(`PPh 4(2) ${taxDetail.pph4_persen}% (${formatRupiah(nom)})`);
    }
    if (taxDetail.pb1_aktif) {
      const nom = Number(taxDetail.pb1_nominal) || 0;
      total += nom;
      active.push(`Pajak Restoran PB1 ${taxDetail.pb1_persen}% (${formatRupiah(nom)})`);
    }

    const netto = Math.max(0, bruto - total);

    return {
      totalPotongan: total,
      netto,
      activeTaxes: active,
      dpp: effectiveDPP
    };
  }, [taxStatus, taxDetail, bruto, effectiveDPP]);

  // Sinkronisasi data pajak ke parent formData
  const syncToParent = useCallback((newDetail, statusVal = taxStatus) => {
    if (!onChange) return;

    let total = 0;
    const activeTypeList = [];

    if (statusVal !== 'bebas') {
      if (newDetail.ppn_aktif) { total += Number(newDetail.ppn_nominal) || 0; activeTypeList.push('ppn'); }
      if (newDetail.pph21_aktif) { total += Number(newDetail.pph21_nominal) || 0; activeTypeList.push('pph21'); }
      if (newDetail.pph22_aktif) { total += Number(newDetail.pph22_nominal) || 0; activeTypeList.push('pph22'); }
      if (newDetail.pph23_aktif) { total += Number(newDetail.pph23_nominal) || 0; activeTypeList.push('pph23'); }
      if (newDetail.pph4_aktif) { total += Number(newDetail.pph4_nominal) || 0; activeTypeList.push('pph4'); }
      if (newDetail.pb1_aktif) { total += Number(newDetail.pb1_nominal) || 0; activeTypeList.push('pb1'); }
    }

    const calculatedNetto = statusVal === 'bebas' ? bruto : Math.max(0, bruto - total);

    onChange('pajak_status', statusVal);
    onChange('pajak_tipe', activeTypeList.join(','));
    onChange('pajak_nominal', total);
    onChange('pajak_netto', calculatedNetto);
    onChange('pajak_dpp', effectiveDPP);
    onChange('pajak_rincian_json', JSON.stringify(newDetail));
  }, [onChange, taxStatus, bruto, effectiveDPP]);

  // Handler update status pemungutan
  const handleStatusChange = (status) => {
    onChange('pajak_status', status);
    syncToParent(taxDetail, status);
  };

  // Handler update nilai per-pajak
  const updateDetailField = (field, val) => {
    const next = { ...taxDetail, [field]: val };
    setTaxDetail(next);
    syncToParent(next);
  };

  // Preset Handlers Spesifik Tiap Jenis Belanja
  const applyPreset = (presetType) => {
    const next = {
      ...taxDetail,
      ppn_aktif: false,
      pph21_aktif: false,
      pph22_aktif: false,
      pph23_aktif: false,
      pph4_aktif: false,
      pb1_aktif: false
    };

    switch (presetType) {
      case 'BEBAS':
        handleStatusChange('bebas');
        return;

      case 'BHP_PPN': {
        next.ppn_aktif = true;
        next.ppn_persen = 11;
        next.ppn_inclusive = true;
        const dpp = Math.round(bruto / 1.11);
        next.ppn_nominal = Math.round(dpp * 0.11);
        break;
      }

      case 'BHP_PPN_PPH22': {
        next.ppn_aktif = true;
        next.ppn_persen = 11;
        next.ppn_inclusive = true;
        const dpp = Math.round(bruto / 1.11);
        next.ppn_nominal = Math.round(dpp * 0.11);
        next.pph22_aktif = true;
        next.pph22_persen = 1.5;
        next.pph22_nominal = Math.round(dpp * 0.015);
        break;
      }

      case 'BHP_PPH22_ONLY': {
        next.pph22_aktif = true;
        next.pph22_persen = 1.5;
        next.pph22_nominal = Math.round(bruto * 0.015);
        break;
      }

      case 'BHP_PPH22_NON_NPWP': {
        next.pph22_aktif = true;
        next.pph22_persen = 3;
        next.pph22_nominal = Math.round(bruto * 0.03);
        break;
      }

      case 'BHP_PPH23_CETAK': {
        next.pph23_aktif = true;
        next.pph23_persen = 2;
        next.pph23_nominal = Math.round(bruto * 0.02);
        break;
      }

      // Presets BBJ
      case 'BBJ_PPH21_5': {
        next.pph21_aktif = true;
        next.pph21_persen = 5;
        next.pph21_nominal = Math.round(bruto * 0.05);
        break;
      }

      case 'BBJ_PPH21_6': {
        next.pph21_aktif = true;
        next.pph21_persen = 6;
        next.pph21_nominal = Math.round(bruto * 0.06);
        break;
      }

      case 'BBJ_PPH21_15': {
        next.pph21_aktif = true;
        next.pph21_persen = 15;
        next.pph21_nominal = Math.round(bruto * 0.15);
        break;
      }

      case 'BBJ_PPH23_JASA': {
        next.pph23_aktif = true;
        next.pph23_persen = 2;
        next.pph23_nominal = Math.round(bruto * 0.02);
        break;
      }

      case 'BBJ_PB1_MAMIN': {
        next.pb1_aktif = true;
        next.pb1_persen = 10;
        const dpp = Math.round(bruto / 1.10);
        next.pb1_nominal = Math.round(dpp * 0.10);
        break;
      }

      case 'BBJ_PPH4_SEWA': {
        next.pph4_aktif = true;
        next.pph4_persen = 10;
        next.pph4_nominal = Math.round(bruto * 0.10);
        break;
      }

      // Presets BJJ
      case 'BJJ_PPH21_TUKANG': {
        next.pph21_aktif = true;
        next.pph21_persen = 2.5;
        next.pph21_nominal = Math.round(bruto * 0.025);
        break;
      }

      case 'BJJ_PPH21_BORONGAN': {
        next.pph21_aktif = true;
        next.pph21_persen = 5;
        next.pph21_nominal = Math.round(bruto * 0.05);
        break;
      }

      case 'BJJ_PPH23_SERVIS': {
        next.pph23_aktif = true;
        next.pph23_persen = 2;
        next.pph23_nominal = Math.round(bruto * 0.02);
        break;
      }

      case 'BJJ_PPH4_KONSTRUKSI': {
        next.pph4_aktif = true;
        next.pph4_persen = 1.75;
        next.pph4_nominal = Math.round(bruto * 0.0175);
        break;
      }

      case 'BJJ_PPN_PPH23': {
        next.ppn_aktif = true;
        next.ppn_persen = 11;
        next.ppn_inclusive = true;
        const dpp = Math.round(bruto / 1.11);
        next.ppn_nominal = Math.round(dpp * 0.11);
        next.pph23_aktif = true;
        next.pph23_persen = 2;
        next.pph23_nominal = Math.round(dpp * 0.02);
        break;
      }

      // Presets BHM
      case 'BHM_PPN_PPH22': {
        next.ppn_aktif = true;
        next.ppn_persen = 11;
        next.ppn_inclusive = true;
        const dpp = Math.round(bruto / 1.11);
        next.ppn_nominal = Math.round(dpp * 0.11);
        next.pph22_aktif = true;
        next.pph22_persen = 1.5;
        next.pph22_nominal = Math.round(dpp * 0.015);
        break;
      }

      case 'BHM_PPN_ONLY': {
        next.ppn_aktif = true;
        next.ppn_persen = 11;
        next.ppn_inclusive = true;
        const dpp = Math.round(bruto / 1.11);
        next.ppn_nominal = Math.round(dpp * 0.11);
        break;
      }

      // Presets Transport
      case 'TRANSPORT_PPH21_5': {
        next.pph21_aktif = true;
        next.pph21_persen = 5;
        next.pph21_nominal = Math.round(bruto * 0.05);
        break;
      }

      case 'TRANSPORT_PPH21_15': {
        next.pph21_aktif = true;
        next.pph21_persen = 15;
        next.pph21_nominal = Math.round(bruto * 0.15);
        break;
      }

      case 'TRANSPORT_PPH23_SEWA': {
        next.pph23_aktif = true;
        next.pph23_persen = 2;
        next.pph23_nominal = Math.round(bruto * 0.02);
        break;
      }

      default:
        break;
    }

    setTaxDetail(next);
    onChange('pajak_status', 'dipungut');
    syncToParent(next, 'dipungut');
  };

  // Metadata Tampilan Header Per Jenis Belanja
  const themeConfig = useMemo(() => {
    switch (effectiveBlok) {
      case 'bhp':
        return {
          title: 'Form Pajak Belanja Barang Habis Pakai (BHP)',
          subtitle: 'Pengelolaan PPN 11%, PPh Pasal 22 (Barang > Rp 2 Juta), atau PPh 23 (Percetakan)',
          badgeText: 'Blok BHP',
          badgeColor: '#10b981',
          badgeBg: 'rgba(16, 185, 129, 0.12)',
          borderColor: 'rgba(16, 185, 129, 0.3)'
        };
      case 'bbj':
        return {
          title: 'Form Pajak Belanja Jasa & Honorarium (BBJ)',
          subtitle: 'Pemotongan PPh 21 Pegawai/Narasumber, PPh 23 Rekanan, atau PB1 Restoran/Konsumsi',
          badgeText: 'Blok BBJ',
          badgeColor: '#38bdf8',
          badgeBg: 'rgba(56, 189, 248, 0.12)',
          borderColor: 'rgba(56, 189, 248, 0.3)'
        };
      case 'bjj':
        return {
          title: 'Form Pajak Belanja Jasa & Pemeliharaan (BJJ)',
          subtitle: 'Pemotongan PPh 21 Upah Tukang/Teknisi, PPh 23 Servis Mesin, atau PPh Final Konstruksi',
          badgeText: 'Blok BJJ',
          badgeColor: '#c084fc',
          badgeBg: 'rgba(192, 132, 252, 0.12)',
          borderColor: 'rgba(192, 132, 252, 0.3)'
        };
      case 'bhm':
        return {
          title: 'Form Pajak Belanja Modal & Aset (BHM)',
          subtitle: 'Pemungutan PPN 11% dan PPh Pasal 22 Belanja Pengadaan Barang Modal Sekolah',
          badgeText: 'Blok BHM',
          badgeColor: '#f59e0b',
          badgeBg: 'rgba(245, 158, 11, 0.12)',
          borderColor: 'rgba(245, 158, 11, 0.3)'
        };
      case 'transport':
      default:
        return {
          title: 'Form Pajak Belanja Perjalanan Dinas & Transportasi',
          subtitle: 'Verifikasi pembebasan pajak biaya riil transport atau pemotongan PPh 21/23 resmi',
          badgeText: 'Belanja Transport',
          badgeColor: '#06b6d4',
          badgeBg: 'rgba(6, 182, 212, 0.12)',
          borderColor: 'rgba(6, 182, 212, 0.3)'
        };
    }
  }, [effectiveBlok]);

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.02)',
      border: `1px solid ${themeConfig.borderColor}`,
      borderRadius: 'var(--radius-md, 12px)',
      padding: '20px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      {/* 1. Header Komponen Pajak */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: themeConfig.badgeBg,
            color: themeConfig.badgeColor,
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px solid ${themeConfig.borderColor}`
          }}>
            <Receipt size={18} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h4 style={{ fontSize: '14.5px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {themeConfig.title}
              </h4>
              <span style={{
                background: themeConfig.badgeBg,
                color: themeConfig.badgeColor,
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 700,
                border: `1px solid ${themeConfig.borderColor}`
              }}>
                {themeConfig.badgeText}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {themeConfig.subtitle}
            </div>
          </div>
        </div>

        {/* Status Pajak Aktif Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '11.5px',
          fontWeight: 700,
          background: taxStatus === 'dipungut' ? 'rgba(16, 185, 129, 0.15)' : taxStatus === 'bebas' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(245, 158, 11, 0.15)',
          color: taxStatus === 'dipungut' ? '#10b981' : taxStatus === 'bebas' ? '#818cf8' : '#f59e0b',
          border: taxStatus === 'dipungut' ? '1px solid #10b981' : taxStatus === 'bebas' ? '1px solid #818cf8' : '1px solid #f59e0b'
        }}>
          {taxStatus === 'dipungut' ? (
            <><ShieldCheck size={13} /> Dipungut Pajak</>
          ) : taxStatus === 'bebas' ? (
            <><CheckCircle2 size={13} /> Bebas Pajak</>
          ) : (
            <><AlertCircle size={13} /> Menunggu Billing</>
          )}
        </div>
      </div>

      {/* 2. Pilihan Status Pemungutan Pajak */}
      <div>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
          Tetapkan Status Pemungutan Pajak:
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <button
            type="button"
            onClick={() => handleStatusChange('dipungut')}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: taxStatus === 'dipungut' ? '1.5px solid #10b981' : '1px solid var(--border-subtle)',
              background: taxStatus === 'dipungut' ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-primary)',
              color: taxStatus === 'dipungut' ? '#10b981' : 'var(--text-secondary)',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 700,
              fontSize: '12px',
              transition: 'all 0.15s ease'
            }}
          >
            <ShieldCheck size={16} color={taxStatus === 'dipungut' ? '#10b981' : 'var(--text-muted)'} />
            <div>
              <div>Dipungut Pajak</div>
              <div style={{ fontSize: '10.5px', fontWeight: 'normal', color: 'var(--text-muted)', marginTop: '2px' }}>
                Ada pemotongan PPN / PPh resmi
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange('bebas')}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: taxStatus === 'bebas' ? '1.5px solid #818cf8' : '1px solid var(--border-subtle)',
              background: taxStatus === 'bebas' ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-primary)',
              color: taxStatus === 'bebas' ? '#818cf8' : 'var(--text-secondary)',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 700,
              fontSize: '12px',
              transition: 'all 0.15s ease'
            }}
          >
            <CheckCircle2 size={16} color={taxStatus === 'bebas' ? '#818cf8' : 'var(--text-muted)'} />
            <div>
              <div>Bebas Pajak (Non-Objek)</div>
              <div style={{ fontSize: '10.5px', fontWeight: 'normal', color: 'var(--text-muted)', marginTop: '2px' }}>
                Di bawah ambang batas / bebas pajak
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange('menunggu')}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: taxStatus === 'menunggu' ? '1.5px solid #f59e0b' : '1px solid var(--border-subtle)',
              background: taxStatus === 'menunggu' ? 'rgba(245, 158, 11, 0.12)' : 'var(--bg-primary)',
              color: taxStatus === 'menunggu' ? '#f59e0b' : 'var(--text-secondary)',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 700,
              fontSize: '12px',
              transition: 'all 0.15s ease'
            }}
          >
            <AlertCircle size={16} color={taxStatus === 'menunggu' ? '#f59e0b' : 'var(--text-muted)'} />
            <div>
              <div>Menunggu Billing / Setor</div>
              <div style={{ fontSize: '10.5px', fontWeight: 'normal', color: 'var(--text-muted)', marginTop: '2px' }}>
                Perlu konfirmasi nomor bukti setor
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* 3. Tombol Cepat (Presets) Sesuai Jenis Belanja */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.015)',
        border: '1px dashed var(--border-subtle)',
        borderRadius: '8px',
        padding: '12px 14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Sparkles size={14} color="#f59e0b" />
          <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Preset Cepat untuk {themeConfig.title}:
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
          {/* Universal Preset: Bebas Pajak */}
          <button
            type="button"
            onClick={() => applyPreset('BEBAS')}
            style={{
              background: taxStatus === 'bebas' ? '#6366f1' : 'rgba(255, 255, 255, 0.06)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '6px',
              padding: '5px 10px',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            ✓ Bebas Pajak (Rp 0)
          </button>

          {/* BHP Specific Presets */}
          {effectiveBlok === 'bhp' && (
            <>
              <button
                type="button"
                onClick={() => applyPreset('BHP_PPN')}
                style={{
                  background: taxDetail.ppn_aktif && !taxDetail.pph22_aktif ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                  color: taxDetail.ppn_aktif && !taxDetail.pph22_aktif ? '#ffffff' : '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPN 11% (Termasuk PPN)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BHP_PPN_PPH22')}
                style={{
                  background: taxDetail.ppn_aktif && taxDetail.pph22_aktif ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                  color: taxDetail.ppn_aktif && taxDetail.pph22_aktif ? '#ffffff' : '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPN 11% + PPh 22 (1.5%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BHP_PPH22_ONLY')}
                style={{
                  background: !taxDetail.ppn_aktif && taxDetail.pph22_aktif && taxDetail.pph22_persen === 1.5 ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                  color: !taxDetail.ppn_aktif && taxDetail.pph22_aktif && taxDetail.pph22_persen === 1.5 ? '#ffffff' : '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 22 (1.5% Belanja &gt; 2 Jt)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BHP_PPH22_NON_NPWP')}
                style={{
                  background: taxDetail.pph22_aktif && taxDetail.pph22_persen === 3 ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                  color: taxDetail.pph22_aktif && taxDetail.pph22_persen === 3 ? '#ffffff' : '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 22 Non-NPWP (3%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BHP_PPH23_CETAK')}
                style={{
                  background: taxDetail.pph23_aktif ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                  color: taxDetail.pph23_aktif ? '#ffffff' : '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 23 Cetak / Penggandaan (2%)
              </button>
            </>
          )}

          {/* BBJ Specific Presets */}
          {effectiveBlok === 'bbj' && (
            <>
              <button
                type="button"
                onClick={() => applyPreset('BBJ_PPH21_5')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 5 ? '#38bdf8' : 'rgba(56, 189, 248, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 5 ? '#ffffff' : '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 (5% - Non-PNS / PNS Gol III)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BBJ_PPH21_6')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 6 ? '#38bdf8' : 'rgba(56, 189, 248, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 6 ? '#ffffff' : '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 (6% - Non-NPWP)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BBJ_PPH21_15')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 15 ? '#38bdf8' : 'rgba(56, 189, 248, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 15 ? '#ffffff' : '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 (15% - PNS Gol IV)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BBJ_PB1_MAMIN')}
                style={{
                  background: taxDetail.pb1_aktif ? '#38bdf8' : 'rgba(56, 189, 248, 0.1)',
                  color: taxDetail.pb1_aktif ? '#ffffff' : '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + Pajak Restoran PB1 (10% Konsumsi)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BBJ_PPH23_JASA')}
                style={{
                  background: taxDetail.pph23_aktif ? '#38bdf8' : 'rgba(56, 189, 248, 0.1)',
                  color: taxDetail.pph23_aktif ? '#ffffff' : '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 23 (2% Jasa / Sewa Rekanan)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BBJ_PPH4_SEWA')}
                style={{
                  background: taxDetail.pph4_aktif ? '#38bdf8' : 'rgba(56, 189, 248, 0.1)',
                  color: taxDetail.pph4_aktif ? '#ffffff' : '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 4(2) (10% Sewa Gedung)
              </button>
            </>
          )}

          {/* BJJ Specific Presets */}
          {effectiveBlok === 'bjj' && (
            <>
              <button
                type="button"
                onClick={() => applyPreset('BJJ_PPH21_TUKANG')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 2.5 ? '#c084fc' : 'rgba(192, 132, 252, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 2.5 ? '#ffffff' : '#c084fc',
                  border: '1px solid rgba(192, 132, 252, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 Tukang (2.5%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BJJ_PPH21_BORONGAN')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 5 ? '#c084fc' : 'rgba(192, 132, 252, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 5 ? '#ffffff' : '#c084fc',
                  border: '1px solid rgba(192, 132, 252, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 Borongan (5%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BJJ_PPH23_SERVIS')}
                style={{
                  background: taxDetail.pph23_aktif ? '#c084fc' : 'rgba(192, 132, 252, 0.1)',
                  color: taxDetail.pph23_aktif ? '#ffffff' : '#c084fc',
                  border: '1px solid rgba(192, 132, 252, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 23 Jasa Reparasi/Servis (2%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BJJ_PPH4_KONSTRUKSI')}
                style={{
                  background: taxDetail.pph4_aktif ? '#c084fc' : 'rgba(192, 132, 252, 0.1)',
                  color: taxDetail.pph4_aktif ? '#ffffff' : '#c084fc',
                  border: '1px solid rgba(192, 132, 252, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh Final 4(2) Konstruksi (1.75%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BJJ_PPN_PPH23')}
                style={{
                  background: taxDetail.ppn_aktif && taxDetail.pph23_aktif ? '#c084fc' : 'rgba(192, 132, 252, 0.1)',
                  color: taxDetail.ppn_aktif && taxDetail.pph23_aktif ? '#ffffff' : '#c084fc',
                  border: '1px solid rgba(192, 132, 252, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPN 11% + PPh 23 (2%)
              </button>
            </>
          )}

          {/* BHM Specific Presets */}
          {effectiveBlok === 'bhm' && (
            <>
              <button
                type="button"
                onClick={() => applyPreset('BHM_PPN_PPH22')}
                style={{
                  background: taxDetail.ppn_aktif && taxDetail.pph22_aktif ? '#f59e0b' : 'rgba(245, 158, 11, 0.1)',
                  color: taxDetail.ppn_aktif && taxDetail.pph22_aktif ? '#ffffff' : '#f59e0b',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPN 11% + PPh 22 (1.5% Modal Barang)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('BHM_PPN_ONLY')}
                style={{
                  background: taxDetail.ppn_aktif && !taxDetail.pph22_aktif ? '#f59e0b' : 'rgba(245, 158, 11, 0.1)',
                  color: taxDetail.ppn_aktif && !taxDetail.pph22_aktif ? '#ffffff' : '#f59e0b',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPN 11% Saja
              </button>
            </>
          )}

          {/* Transport Specific Presets */}
          {effectiveBlok === 'transport' && (
            <>
              <button
                type="button"
                onClick={() => applyPreset('TRANSPORT_PPH21_5')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 5 ? '#06b6d4' : 'rgba(6, 182, 212, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 5 ? '#ffffff' : '#06b6d4',
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 Uang Saku / Transport (5%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('TRANSPORT_PPH21_15')}
                style={{
                  background: taxDetail.pph21_aktif && taxDetail.pph21_persen === 15 ? '#06b6d4' : 'rgba(6, 182, 212, 0.1)',
                  color: taxDetail.pph21_aktif && taxDetail.pph21_persen === 15 ? '#ffffff' : '#06b6d4',
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 21 Gol IV (15%)
              </button>

              <button
                type="button"
                onClick={() => applyPreset('TRANSPORT_PPH23_SEWA')}
                style={{
                  background: taxDetail.pph23_aktif ? '#06b6d4' : 'rgba(6, 182, 212, 0.1)',
                  color: taxDetail.pph23_aktif ? '#ffffff' : '#06b6d4',
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                + PPh 23 Sewa Kendaraan (2%)
              </button>
            </>
          )}
        </div>
      </div>

      {/* 4. Rincian Input Komponen Pajak (Tampil jika Status != Bebas) */}
      {taxStatus !== 'bebas' && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.015)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calculator size={15} color="#818cf8" />
            <span>Kalkulator &amp; Rincian Pajak Terpotong:</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {/* PPN Input */}
            <div style={{
              background: taxDetail.ppn_aktif ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-primary)',
              border: taxDetail.ppn_aktif ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: '#10b981' }}>
                <input
                  type="checkbox"
                  checked={taxDetail.ppn_aktif}
                  onChange={(e) => {
                    const active = e.target.checked;
                    const dpp = Math.round(bruto / 1.11);
                    const nom = active ? Math.round(dpp * ((taxDetail.ppn_persen || 11) / 100)) : 0;
                    const next = { ...taxDetail, ppn_aktif: active, ppn_nominal: nom };
                    setTaxDetail(next);
                    syncToParent(next);
                  }}
                />
                <span>PPN ({taxDetail.ppn_persen || 11}%)</span>
              </label>

              {taxDetail.ppn_aktif && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nominal PPN: Rp</span>
                    <input
                      type="number"
                      value={taxDetail.ppn_nominal}
                      onChange={(e) => updateDetailField('ppn_nominal', Number(e.target.value) || 0)}
                      style={{
                        flex: 1,
                        padding: '4px 8px',
                        background: 'rgba(0, 0, 0, 0.3)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '4px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        outline: 'none',
                        fontWeight: 700
                      }}
                    />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={taxDetail.ppn_inclusive}
                      onChange={(e) => {
                        const inc = e.target.checked;
                        const dpp = inc ? Math.round(bruto / 1.11) : bruto;
                        const nom = Math.round(dpp * ((taxDetail.ppn_persen || 11) / 100));
                        const next = { ...taxDetail, ppn_inclusive: inc, ppn_nominal: nom };
                        setTaxDetail(next);
                        syncToParent(next);
                      }}
                    />
                    <span>Harga kas sudah termasuk PPN (DPP = Total / 1.11)</span>
                  </label>
                </div>
              )}
            </div>

            {/* PPh 21 Input */}
            <div style={{
              background: taxDetail.pph21_aktif ? 'rgba(56, 189, 248, 0.08)' : 'var(--bg-primary)',
              border: taxDetail.pph21_aktif ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: '#38bdf8' }}>
                  <input
                    type="checkbox"
                    checked={taxDetail.pph21_aktif}
                    onChange={(e) => {
                      const active = e.target.checked;
                      const nom = active ? Math.round(effectiveDPP * ((taxDetail.pph21_persen || 5) / 100)) : 0;
                      const next = { ...taxDetail, pph21_aktif: active, pph21_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                  />
                  <span>PPh Pasal 21 (Honor/Upah)</span>
                </label>
                {taxDetail.pph21_aktif && (
                  <select
                    value={taxDetail.pph21_persen}
                    onChange={(e) => {
                      const p = Number(e.target.value) || 5;
                      const nom = Math.round(effectiveDPP * (p / 100));
                      const next = { ...taxDetail, pph21_persen: p, pph21_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid var(--border-subtle)',
                      color: '#38bdf8',
                      borderRadius: '4px',
                      fontSize: '11px',
                      padding: '2px 6px',
                      outline: 'none'
                    }}
                  >
                    <option value={5}>Tarif 5%</option>
                    <option value={6}>Tarif 6%</option>
                    <option value={15}>Tarif 15%</option>
                    <option value={2.5}>Tarif 2.5%</option>
                  </select>
                )}
              </div>

              {taxDetail.pph21_aktif && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nominal: Rp</span>
                  <input
                    type="number"
                    value={taxDetail.pph21_nominal}
                    onChange={(e) => updateDetailField('pph21_nominal', Number(e.target.value) || 0)}
                    style={{
                      flex: 1,
                      padding: '4px 8px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      outline: 'none',
                      fontWeight: 700
                    }}
                  />
                </div>
              )}
            </div>

            {/* PPh 22 Input */}
            <div style={{
              background: taxDetail.pph22_aktif ? 'rgba(245, 158, 11, 0.08)' : 'var(--bg-primary)',
              border: taxDetail.pph22_aktif ? '1px solid rgba(245, 158, 11, 0.35)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: '#f59e0b' }}>
                  <input
                    type="checkbox"
                    checked={taxDetail.pph22_aktif}
                    onChange={(e) => {
                      const active = e.target.checked;
                      const nom = active ? Math.round(effectiveDPP * ((taxDetail.pph22_persen || 1.5) / 100)) : 0;
                      const next = { ...taxDetail, pph22_aktif: active, pph22_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                  />
                  <span>PPh Pasal 22 (Barang)</span>
                </label>
                {taxDetail.pph22_aktif && (
                  <select
                    value={taxDetail.pph22_persen}
                    onChange={(e) => {
                      const p = Number(e.target.value) || 1.5;
                      const nom = Math.round(effectiveDPP * (p / 100));
                      const next = { ...taxDetail, pph22_persen: p, pph22_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid var(--border-subtle)',
                      color: '#f59e0b',
                      borderRadius: '4px',
                      fontSize: '11px',
                      padding: '2px 6px',
                      outline: 'none'
                    }}
                  >
                    <option value={1.5}>1.5% (NPWP)</option>
                    <option value={3}>3.0% (Non-NPWP)</option>
                  </select>
                )}
              </div>

              {taxDetail.pph22_aktif && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nominal: Rp</span>
                  <input
                    type="number"
                    value={taxDetail.pph22_nominal}
                    onChange={(e) => updateDetailField('pph22_nominal', Number(e.target.value) || 0)}
                    style={{
                      flex: 1,
                      padding: '4px 8px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      outline: 'none',
                      fontWeight: 700
                    }}
                  />
                </div>
              )}
            </div>

            {/* PPh 23 Input */}
            <div style={{
              background: taxDetail.pph23_aktif ? 'rgba(168, 85, 247, 0.08)' : 'var(--bg-primary)',
              border: taxDetail.pph23_aktif ? '1px solid rgba(168, 85, 247, 0.35)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: '#c084fc' }}>
                  <input
                    type="checkbox"
                    checked={taxDetail.pph23_aktif}
                    onChange={(e) => {
                      const active = e.target.checked;
                      const nom = active ? Math.round(effectiveDPP * ((taxDetail.pph23_persen || 2) / 100)) : 0;
                      const next = { ...taxDetail, pph23_aktif: active, pph23_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                  />
                  <span>PPh 23 (Jasa/Sewa CV/PT)</span>
                </label>
                {taxDetail.pph23_aktif && (
                  <select
                    value={taxDetail.pph23_persen}
                    onChange={(e) => {
                      const p = Number(e.target.value) || 2;
                      const nom = Math.round(effectiveDPP * (p / 100));
                      const next = { ...taxDetail, pph23_persen: p, pph23_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid var(--border-subtle)',
                      color: '#c084fc',
                      borderRadius: '4px',
                      fontSize: '11px',
                      padding: '2px 6px',
                      outline: 'none'
                    }}
                  >
                    <option value={2}>2% (NPWP)</option>
                    <option value={4}>4% (Non-NPWP)</option>
                  </select>
                )}
              </div>

              {taxDetail.pph23_aktif && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nominal: Rp</span>
                  <input
                    type="number"
                    value={taxDetail.pph23_nominal}
                    onChange={(e) => updateDetailField('pph23_nominal', Number(e.target.value) || 0)}
                    style={{
                      flex: 1,
                      padding: '4px 8px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      outline: 'none',
                      fontWeight: 700
                    }}
                  />
                </div>
              )}
            </div>

            {/* PPh 4(2) Final */}
            <div style={{
              background: taxDetail.pph4_aktif ? 'rgba(236, 72, 153, 0.08)' : 'var(--bg-primary)',
              border: taxDetail.pph4_aktif ? '1px solid rgba(236, 72, 153, 0.35)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: '#f472b6' }}>
                  <input
                    type="checkbox"
                    checked={taxDetail.pph4_aktif}
                    onChange={(e) => {
                      const active = e.target.checked;
                      const nom = active ? Math.round(effectiveDPP * ((taxDetail.pph4_persen || 1.75) / 100)) : 0;
                      const next = { ...taxDetail, pph4_aktif: active, pph4_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                  />
                  <span>PPh 4(2) (Konstruksi/Sewa)</span>
                </label>
                {taxDetail.pph4_aktif && (
                  <select
                    value={taxDetail.pph4_persen}
                    onChange={(e) => {
                      const p = Number(e.target.value) || 1.75;
                      const nom = Math.round(effectiveDPP * (p / 100));
                      const next = { ...taxDetail, pph4_persen: p, pph4_nominal: nom };
                      setTaxDetail(next);
                      syncToParent(next);
                    }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid var(--border-subtle)',
                      color: '#f472b6',
                      borderRadius: '4px',
                      fontSize: '11px',
                      padding: '2px 6px',
                      outline: 'none'
                    }}
                  >
                    <option value={1.75}>1.75% (Konstruksi Kecil)</option>
                    <option value={2.65}>2.65% (Konstruksi Std)</option>
                    <option value={4}>4% (Konstruksi Non)</option>
                    <option value={10}>10% (Sewa Gedung/Tanah)</option>
                  </select>
                )}
              </div>

              {taxDetail.pph4_aktif && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nominal: Rp</span>
                  <input
                    type="number"
                    value={taxDetail.pph4_nominal}
                    onChange={(e) => updateDetailField('pph4_nominal', Number(e.target.value) || 0)}
                    style={{
                      flex: 1,
                      padding: '4px 8px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      outline: 'none',
                      fontWeight: 700
                    }}
                  />
                </div>
              )}
            </div>

            {/* Pajak Daerah PB1 (Restoran / Mamin) */}
            <div style={{
              background: taxDetail.pb1_aktif ? 'rgba(234, 179, 8, 0.08)' : 'var(--bg-primary)',
              border: taxDetail.pb1_aktif ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: '#eab308' }}>
                <input
                  type="checkbox"
                  checked={taxDetail.pb1_aktif}
                  onChange={(e) => {
                    const active = e.target.checked;
                    const dpp = Math.round(bruto / 1.10);
                    const nom = active ? Math.round(dpp * 0.10) : 0;
                    const next = { ...taxDetail, pb1_aktif: active, pb1_nominal: nom };
                    setTaxDetail(next);
                    syncToParent(next);
                  }}
                />
                <span>PB1 / Restoran 10% (Mamin)</span>
              </label>

              {taxDetail.pb1_aktif && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nominal: Rp</span>
                  <input
                    type="number"
                    value={taxDetail.pb1_nominal}
                    onChange={(e) => updateDetailField('pb1_nominal', Number(e.target.value) || 0)}
                    style={{
                      flex: 1,
                      padding: '4px 8px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      outline: 'none',
                      fontWeight: 700
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Live Summary Ringkasan Nominal & Netto */}
      <div style={{
        background: 'var(--bg-primary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        padding: '14px 18px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '14px',
        alignItems: 'center'
      }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            Total Belanja (Bruto)
          </div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
            {formatRupiah(bruto)}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#f59e0b', textTransform: 'uppercase', fontWeight: 700 }}>
            Total Potongan Pajak
          </div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: calculatedTax.totalPotongan > 0 ? '#f43f5e' : 'var(--text-muted)', marginTop: '2px' }}>
            {calculatedTax.totalPotongan > 0 ? `- ${formatRupiah(calculatedTax.totalPotongan)}` : 'Rp 0 (Bebas)'}
          </div>
          {calculatedTax.activeTaxes.length > 0 && (
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {calculatedTax.activeTaxes.join(', ')}
            </div>
          )}
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#10b981', textTransform: 'uppercase', fontWeight: 800 }}>
            Jumlah Diterima Bersih (Netto)
          </div>
          <div style={{ fontSize: '18px', fontWeight: 900, color: '#10b981', marginTop: '2px' }}>
            {formatRupiah(calculatedTax.netto)}
          </div>
        </div>
      </div>

      {/* Terbilang Netto */}
      <div style={{
        padding: '8px 12px',
        background: 'rgba(16, 185, 129, 0.06)',
        border: '1px dashed rgba(16, 185, 129, 0.3)',
        borderRadius: '6px',
        fontSize: '11.5px',
        color: '#6ee7b7',
        fontStyle: 'italic'
      }}>
        <strong>Terbilang Netto:</strong> {angkaTerbilang(calculatedTax.netto)}
      </div>

      {/* 6. Form Identitas Penyetoran Pajak (NTPN / ID Billing & Tanggal Setor) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '12px',
        paddingTop: '6px',
        borderTop: '1px solid var(--border-subtle)'
      }}>
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
            <Hash size={13} color="#38bdf8" />
            <span>Nomor NTP (Pos / Bank):</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: 902250075448"
            value={formData.pajak_ntp || ''}
            onChange={(e) => onChange('pajak_ntp', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
              outline: 'none',
              fontFamily: 'monospace'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
            <Hash size={13} color="#818cf8" />
            <span>Nomor NTPN / ID Billing / Kode Setor:</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: 54848685185STQLF / 0123456789012345"
            value={formData.pajak_ntpn || ''}
            onChange={(e) => onChange('pajak_ntpn', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
              outline: 'none',
              fontFamily: 'monospace'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
            <Calendar size={13} color="#818cf8" />
            <span>Tanggal Setor Pajak:</span>
          </label>
          <input
            type="text"
            placeholder="DD/MM/YYYY (Contoh: 07/05/2026)"
            value={formData.pajak_tgl_setor || voucher?.tanggal || ''}
            onChange={(e) => onChange('pajak_tgl_setor', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
            Keterangan Pemotongan Pajak (Dicetak pada Kuitansi / Bukti SPJ):
          </label>
          <input
            type="text"
            placeholder={
              effectiveBlok === 'bbj'
                ? "Contoh: Pemotongan PPh 21 atas honor narasumber kegiatan workshop"
                : effectiveBlok === 'bhp'
                ? "Contoh: Pemungutan PPN 11% dan PPh 22 atas belanja ATK kantor"
                : effectiveBlok === 'bjj'
                ? "Contoh: Pemotongan PPh 21 atas jasa pertukangan perbaikan gedung"
                : effectiveBlok === 'bhm'
                ? "Contoh: Pemungutan PPN 11% belanja modal laptop dan printer"
                : "Contoh: Pemotongan PPh 21 transport kegiatan dinas"
            }
            value={formData.pajak_ket || ''}
            onChange={(e) => onChange('pajak_ket', e.target.value)}
            style={{
              width: '100%',
              padding: '7px 11px',
              borderRadius: '6px',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
              outline: 'none'
            }}
          />
        </div>
      </div>
    </div>
  );
}
