import React from 'react';
import { formatRupiah } from '../../../services/api';
import { angkaTerbilang, normalizeSatuanBBJ } from './laporanConstants';

const NAMA_BULAN_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

/**
 * Komponen Dokumen Cetak: DAFTAR TANDA TERIMA BIAYA JASA
 * Khusus untuk Transaksi Blok Belanja BBJ (Jasa Tenaga, Honorarium, Outsourcing)
 */
export default function TandaTerimaJasa({
  voucher,
  spjData = {},
  schoolName = "SD Negeri 007 Long Ikis",
  kepsekName = "Mustasiuddin, S.Pd",
  kepsekNip = "198008102005021004",
  bendaharaName = "Rahmat Sutanto, S.Pd",
  bendaharaNip = "199101032020121013",
  pekerjaName = "Nur Jannah, S.Pd",
  jabatanPekerja = "Pekerja Jasa Administrasi",
  volKerja = 1,
  satuanKerja = "Per Bulan"
}) {
  if (!voucher) return null;

  const totalPengeluaran = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 0;
  const vol = Number(volKerja) > 0 ? Number(volKerja) : 1;

  const { label: satuanLabel, per: satuanPer } = normalizeSatuanBBJ(satuanKerja);
  const customPerUnit = Number(spjData.biaya_satuan_pekerja) > 0 ? Number(spjData.biaya_satuan_pekerja) : 0;
  const biayaSatuan = customPerUnit > 0 ? customPerUnit : Math.round(totalPengeluaran / vol);
  const keteranganPembagian = (spjData.keterangan_pembagian || '').trim();
  const isRincianPerPeriode = Boolean(spjData.rincian_per_periode) && vol > 1;
  const rowCount = isRincianPerPeriode ? Math.min(24, Math.max(1, Math.round(vol))) : 1;

  const periodeSummaryText = keteranganPembagian
    || (vol > 1 ? `${vol} ${satuanLabel} × ${formatRupiah(biayaSatuan)} / ${satuanPer}` : `1 ${satuanLabel}`);

  const tableRows = isRincianPerPeriode
    ? Array.from({ length: rowCount }, (_, i) => {
        const periodeLabel = satuanLabel.toLowerCase() === 'bulan' && rowCount === 12
          ? `${NAMA_BULAN_LIST[i]} ${voucher.tahun || '2026'}`
          : `${satuanLabel} ke-${i + 1}`;
        const rowTotal = customPerUnit > 0
          ? biayaSatuan
          : (i === rowCount - 1
              ? Math.max(0, totalPengeluaran - biayaSatuan * (rowCount - 1))
              : biayaSatuan);
        return {
          no: i + 1,
          volText: `1 ${satuanLabel}`,
          periodeText: keteranganPembagian ? `${periodeLabel} (${keteranganPembagian})` : periodeLabel,
          hargaSatuan: biayaSatuan,
          total: rowTotal
        };
      })
    : [
        {
          no: 1,
          volText: `${vol} ${satuanLabel}`,
          periodeText: periodeSummaryText,
          hargaSatuan: biayaSatuan,
          total: totalPengeluaran
        }
      ];

  const brutoTotal = tableRows.reduce((s, r) => s + r.total, 0);
  const tanggalVoucher = voucher.tanggal || '06/05/2026';
  const namaPekerjaDisplay = pekerjaName || spjData.nama_vendor || "Nur Jannah, S.Pd";
  const jabatanDisplay = jabatanPekerja || voucher.referensi_objek || voucher.uraian || "Pekerja Jasa Administrasi";
  const keperluanDisplay = spjData.catatan || voucher.uraian || voucher.referensi_objek || `Belanja ${jabatanDisplay}`;

  const isDipungutPajak = spjData.pajak_status === 'dipungut';
  const nominalPajak = isDipungutPajak ? (Number(spjData.pajak_nominal) || 0) : 0;
  const nominalNetto = isDipungutPajak && nominalPajak > 0 ? (Number(spjData.pajak_netto) || Math.max(0, brutoTotal - nominalPajak)) : brutoTotal;
  const hasTax = isDipungutPajak && nominalPajak > 0;
  const pajakLabel = (spjData.pajak_tipe || 'PPh 21').toUpperCase();
  const pajakNtpn = spjData.pajak_ntpn ? `(NTPN: ${spjData.pajak_ntpn})` : '';

  const terbilangStr = `*${angkaTerbilang(hasTax ? nominalNetto : brutoTotal).toLowerCase()}*`;

  return (
    <div className="tanda-terima-jasa-container" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.3',
      boxSizing: 'border-box',
      padding: '30px 32px',
      border: '1.5px solid #000000'
    }}>
      {/* ============================================================== */}
      {/* 1. JUDUL DOKUMEN                                                */}
      {/* ============================================================== */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{
          fontSize: '14px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          textTransform: 'uppercase',
          margin: 0,
          letterSpacing: '0.02em'
        }}>
          DAFTAR TANDA TERIMA BIAYA JASA
        </h2>
        <div style={{ fontSize: '11.5px', marginTop: '4px', color: '#1e293b' }}>
          Dana Bantuan Operasional Sekolah (BOSNAS) {schoolName}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. KEPERLUAN PEKERJAAN                                          */}
      {/* ============================================================== */}
      <div style={{
        fontSize: '11px',
        fontWeight: 'bold',
        marginBottom: '10px',
        color: '#000000'
      }}>
        Keperluan Pekerjaan: <span style={{ fontWeight: 'normal' }}>{keperluanDisplay}</span>
      </div>

      {/* ============================================================== */}
      {/* 3. TABEL TANDA TERIMA                                           */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '10px',
        fontSize: '10.5px'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '1.5px solid #000000' }}>
            <th style={{ width: '30px', padding: '6px 4px', textAlign: 'center', borderRight: '1px solid #000000' }}>
              No
            </th>
            <th style={{ width: '140px', padding: '6px 7px', textAlign: 'left', borderRight: '1px solid #000000' }}>
              Nama Pekerja
            </th>
            <th style={{ width: '145px', padding: '6px 7px', textAlign: 'left', borderRight: '1px solid #000000' }}>
              Jabatan / Kategori
            </th>
            <th style={{ width: '68px', padding: '6px 5px', textAlign: 'center', borderRight: '1px solid #000000' }}>
              Vol. Kerja
            </th>
            <th style={{ width: '115px', padding: '6px 7px', textAlign: 'left', borderRight: '1px solid #000000' }}>
              Periode / Pembagian
            </th>
            <th style={{ width: '98px', padding: '6px 7px', textAlign: 'right', borderRight: '1px solid #000000' }}>
              Biaya / {satuanLabel}
            </th>
            <th style={{ width: '100px', padding: '6px 7px', textAlign: 'right', borderRight: '1px solid #000000' }}>
              Total
            </th>
            <th style={{ width: '76px', padding: '6px 6px', textAlign: 'left' }}>
              Tandatangan
            </th>
          </tr>
        </thead>
        <tbody>
          {tableRows.map((row, idx) => (
            <tr
              key={row.no}
              style={{
                borderBottom: idx === tableRows.length - 1 ? '1.5px solid #000000' : '1px solid #000000'
              }}
            >
              <td style={{ padding: '6px 4px', textAlign: 'center', borderRight: '1px solid #000000', verticalAlign: 'middle' }}>
                {row.no}
              </td>
              <td style={{ padding: '6px 7px', borderRight: '1px solid #000000', fontWeight: 'bold', verticalAlign: 'middle' }}>
                {namaPekerjaDisplay}
              </td>
              <td style={{ padding: '6px 7px', borderRight: '1px solid #000000', verticalAlign: 'middle' }}>
                {jabatanDisplay}
              </td>
              <td style={{ padding: '6px 5px', textAlign: 'center', borderRight: '1px solid #000000', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                {row.volText}
              </td>
              <td style={{ padding: '6px 7px', borderRight: '1px solid #000000', verticalAlign: 'middle', fontSize: '9.8px' }}>
                {row.periodeText}
              </td>
              <td style={{ padding: '6px 7px', textAlign: 'right', borderRight: '1px solid #000000', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                {formatRupiah(row.hargaSatuan)}
              </td>
              <td style={{ padding: '6px 7px', textAlign: 'right', borderRight: '1px solid #000000', fontWeight: 'bold', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                {formatRupiah(row.total)}
              </td>
              <td style={{ padding: '6px 6px', textAlign: 'left', verticalAlign: 'middle', fontSize: '9.8px', whiteSpace: 'nowrap' }}>
                {row.no}. ....
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan="6" style={{ padding: '7px 10px', textAlign: 'right', borderRight: '1px solid #000000' }}>
              JUMLAH BRUTO :
            </td>
            <td style={{ padding: '7px 7px', textAlign: 'right', borderRight: '1px solid #000000', color: hasTax ? '#000000' : '#1d4ed8', whiteSpace: 'nowrap' }}>
              {formatRupiah(brutoTotal)}
            </td>
            <td style={{ padding: '7px 6px' }}></td>
          </tr>
          {hasTax && (
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan="6" style={{ padding: '6px 10px', textAlign: 'right', borderRight: '1px solid #000000', color: '#000000' }}>
                POTONGAN PAJAK ({pajakLabel}) {pajakNtpn} :
              </td>
              <td style={{ padding: '6px 7px', textAlign: 'right', borderRight: '1px solid #000000', color: '#000000', whiteSpace: 'nowrap' }}>
                - {formatRupiah(nominalPajak)}
              </td>
              <td style={{ padding: '6px 6px' }}></td>
            </tr>
          )}
          {hasTax && (
            <tr style={{ fontWeight: 'bold', borderTop: '1.5px solid #000000' }}>
              <td colSpan="6" style={{ padding: '7px 10px', textAlign: 'right', borderRight: '1px solid #000000' }}>
                JUMLAH DITERIMA BERSIH (NETTO) :
              </td>
              <td style={{ padding: '7px 7px', textAlign: 'right', borderRight: '1px solid #000000', color: '#1d4ed8', whiteSpace: 'nowrap' }}>
                {formatRupiah(nominalNetto)}
              </td>
              <td style={{ padding: '7px 6px' }}></td>
            </tr>
          )}
        </tfoot>
      </table>

      {/* ============================================================== */}
      {/* 4. TERBILANG                                                    */}
      {/* ============================================================== */}
      <div style={{
        fontSize: '11px',
        marginBottom: '26px',
        fontStyle: 'italic',
        color: '#1e293b'
      }}>
        Terbilang: {terbilangStr}
      </div>

      {/* ============================================================== */}
      {/* 5. TANDA TANGAN 2 PIHAK (Kepala Sekolah & Bendahara)            */}
      {/* ============================================================== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px',
        textAlign: 'center',
        marginTop: '10px'
      }}>
        {/* Kolom Kiri: Mengetahui Kepala Sekolah */}
        <div>
          <div style={{ fontSize: '11px' }}>Mengetahui,</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Kepala Sekolah</div>
          <div style={{ height: '65px' }}></div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline', fontSize: '11.5px' }}>
            {kepsekName || "Mustasiuddin, S.Pd"}
          </div>
          <div style={{ fontSize: '10px' }}>
            NIP. {kepsekNip || "198008102005021004"}
          </div>
        </div>

        {/* Kolom Kanan: Bendahara BOSNAS */}
        <div>
          <div style={{ fontSize: '11px' }}>Long Ikis, {tanggalVoucher}</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Lunas Dibayar,</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Bendahara BOSNAS</div>
          <div style={{ height: '48px' }}></div>
          <div style={{ fontWeight: 'bold', textDecoration: 'underline', fontSize: '11.5px' }}>
            {bendaharaName || "Rahmat Sutanto, S.Pd"}
          </div>
          <div style={{ fontSize: '10px' }}>
            NIP. {bendaharaNip || "199101032020121013"}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 6. MEDIA PRINT CSS                                             */}
      {/* ============================================================== */}
      <style>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .tanda-terima-jasa-container {
            padding: 24px 28px !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            page-break-inside: avoid !important;
            border: 1.5px solid #000000 !important;
          }
        }
      `}</style>
    </div>
  );
}
