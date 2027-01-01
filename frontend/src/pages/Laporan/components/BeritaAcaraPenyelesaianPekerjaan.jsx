import React from 'react';
import { formatRupiah } from '../../../services/api';
import { angkaTerbilang, formatNomorSurat, normalizeSatuanBBJ } from './laporanConstants';
import { terbilangTanggalBeritaAcara } from '../../RegisterPenutupanKas/penutupanKasUtils';

/**
 * Komponen Dokumen Cetak: BERITA ACARA PENYELESAIAN PEKERJAAN (BAPP)
 * Khusus untuk Transaksi Blok Belanja BBJ (Jasa Tenaga, Honorarium, Outsourcing, Pemeliharaan)
 */
export default function BeritaAcaraPenyelesaianPekerjaan({
  voucher,
  spjData = {},
  schoolName = 'SD Negeri 007 Long Ikis',
  schoolAddress = 'Alamat: Jl. Desa Muara Adang RT 002 Kec. Long Ikis, Kab. Paser',
  kepsekName = 'Mustasiuddin, S.Pd',
  kepsekNip = '198008102005021004',
  pekerjaName = 'Nur Jannah, S.Pd',
  jabatanPekerja = 'Pekerja Jasa Administrasi',
  volKerja = 1,
  satuanKerja = 'Per Bulan'
}) {
  if (!voucher) return null;

  const totalPengeluaran = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 0;
  const vol = Number(volKerja) > 0 ? Number(volKerja) : 1;

  const { label: satuanLabel, per: satuanPer } = normalizeSatuanBBJ(satuanKerja);
  const customPerUnit = Number(spjData.biaya_satuan_pekerja) > 0 ? Number(spjData.biaya_satuan_pekerja) : 0;
  const biayaSatuan = customPerUnit > 0 ? customPerUnit : Math.round(totalPengeluaran / vol);
  const tahunAnggaran = voucher.tahun || '2026';
  const tanggalVoucher = voucher.tanggal || '06/05/2026';
  const namaPekerjaDisplay = pekerjaName || spjData.nama_vendor || 'Nur Jannah, S.Pd';
  const alamatPekerjaDisplay = spjData.alamat_vendor || 'Kec. Long Ikis, Kab. Paser';
  const jabatanDisplay = jabatanPekerja || voucher.referensi_objek || voucher.uraian || 'Pekerja Jasa Administrasi';
  const ruangLingkupDisplay = spjData.catatan || voucher.uraian || voucher.referensi_objek || `Belanja ${jabatanDisplay}`;

  const nomorBAPP = formatNomorSurat(voucher, 'BAPP', spjData.nomor_bapp);
  const nomorSPK = formatNomorSurat(voucher, 'SPK', spjData.nomor_spk);
  const terbilangTanggal = terbilangTanggalBeritaAcara(tanggalVoucher);

  return (
    <div
      className="bapp-jasa-container"
      style={{
        width: '100%',
        maxWidth: '780px',
        margin: '0 auto',
        background: '#ffffff',
        color: '#000000',
        fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
        fontSize: '11px',
        lineHeight: '1.42',
        boxSizing: 'border-box',
        padding: '28px 34px',
        border: '1.5px solid #000000'
      }}
    >
      {/* 1. KOP SURAT RESMI PEMKAB PASER */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '10px',
          borderBottom: '2px solid #000000',
          marginBottom: '16px'
        }}
      >
        <div style={{ width: '68px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <img
            src="/logo-paser.png"
            alt="Logo Kabupaten Paser"
            style={{ width: '56px', height: 'auto', maxHeight: '68px', objectFit: 'contain' }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        <div style={{ flex: 1, textAlign: 'center', paddingLeft: '8px', paddingRight: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            PEMERINTAH KABUPATEN PASER
          </div>
          <div style={{ fontSize: '14px', fontWeight: 'bold', letterSpacing: '0.02em', marginTop: '1px', textTransform: 'uppercase' }}>
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div style={{ fontSize: '14.5px', fontWeight: 'bold', letterSpacing: '0.02em', marginTop: '1px', textTransform: 'uppercase' }}>
            {schoolName.toUpperCase()}
          </div>
          <div style={{ fontSize: '8.5px', color: '#333333', marginTop: '2px' }}>
            {schoolAddress}
          </div>
        </div>
      </div>

      {/* 2. JUDUL DOKUMEN & NOMOR BAPP */}
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <h2
          style={{
            fontSize: '13.5px',
            fontWeight: 'bold',
            textDecoration: 'underline',
            textTransform: 'uppercase',
            margin: 0,
            letterSpacing: '0.03em'
          }}
        >
          BERITA ACARA PENYELESAIAN PEKERJAAN
        </h2>
        <div style={{ fontSize: '11px', marginTop: '4px', color: '#1e293b' }}>
          Nomor: {nomorBAPP}
        </div>
      </div>

      {/* 3. NARASI PEMBUKA */}
      <div style={{ textAlign: 'justify', marginBottom: '12px', lineHeight: '1.5' }}>
        Pada hari <strong>{terbilangTanggal}</strong>, kami yang bertanda tangan di bawah ini:
      </div>

      {/* 4. IDENTITAS PIHAK PERTAMA & PIHAK KEDUA */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '12px', fontSize: '11px' }}>
        <tbody>
          <tr>
            <td style={{ width: '24px', verticalAlign: 'top', fontWeight: 'bold', padding: '2px 0' }}>I.</td>
            <td style={{ width: '150px', verticalAlign: 'top', padding: '2px 0' }}>Nama</td>
            <td style={{ width: '14px', verticalAlign: 'top', textAlign: 'center', padding: '2px 0' }}>:</td>
            <td style={{ verticalAlign: 'top', fontWeight: 'bold', padding: '2px 0' }}>{kepsekName || 'Mustasiuddin, S.Pd'}</td>
          </tr>
          <tr>
            <td />
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>NIP</td>
            <td style={{ verticalAlign: 'top', textAlign: 'center', padding: '2px 0' }}>:</td>
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>{kepsekNip || '198008102005021004'}</td>
          </tr>
          <tr>
            <td />
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>Jabatan</td>
            <td style={{ verticalAlign: 'top', textAlign: 'center', padding: '2px 0' }}>:</td>
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>
              Kepala {schoolName} selaku Pejabat Pembuat Komitmen (Selanjutnya disebut <strong>PIHAK PERTAMA</strong>)
            </td>
          </tr>

          <tr>
            <td colSpan={4} style={{ height: '6px' }} />
          </tr>

          <tr>
            <td style={{ width: '24px', verticalAlign: 'top', fontWeight: 'bold', padding: '2px 0' }}>II.</td>
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>Nama</td>
            <td style={{ verticalAlign: 'top', textAlign: 'center', padding: '2px 0' }}>:</td>
            <td style={{ verticalAlign: 'top', fontWeight: 'bold', padding: '2px 0' }}>{namaPekerjaDisplay}</td>
          </tr>
          <tr>
            <td />
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>Pekerjaan / Jabatan</td>
            <td style={{ verticalAlign: 'top', textAlign: 'center', padding: '2px 0' }}>:</td>
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>{jabatanDisplay}</td>
          </tr>
          <tr>
            <td />
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>Alamat</td>
            <td style={{ verticalAlign: 'top', textAlign: 'center', padding: '2px 0' }}>:</td>
            <td style={{ verticalAlign: 'top', padding: '2px 0' }}>
              {alamatPekerjaDisplay} (Selanjutnya disebut <strong>PIHAK KEDUA</strong>)
            </td>
          </tr>
        </tbody>
      </table>

      {/* 5. PERNYATAAN PENYELESAIAN PEKERJAAN */}
      <div style={{ textAlign: 'justify', marginBottom: '12px', lineHeight: '1.5' }}>
        Berdasarkan Surat Perjanjian Kerja (SPK) Nomor: <strong>{nomorSPK}</strong> tanggal <strong>{tanggalVoucher}</strong>, dengan ini menyatakan bahwa <strong>PIHAK KEDUA</strong> telah melaksanakan dan menyelesaikan pekerjaan secara penuh (100%) sesuai ketentuan teknis dan volume yang ditetapkan, dengan rincian sebagai berikut:
      </div>

      {/* 6. TABEL RINCIAN HASIL PEKERJAAN */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1px solid #000000',
          marginBottom: '12px',
          fontSize: '10.5px'
        }}
      >
        <thead>
          <tr style={{ background: '#f1f5f9', textAlign: 'center', fontWeight: 'bold' }}>
            <th style={{ border: '1px solid #000000', padding: '6px 4px', width: '32px' }}>No</th>
            <th style={{ border: '1px solid #000000', padding: '6px 6px' }}>Uraian Pekerjaan / Jasa</th>
            <th style={{ border: '1px solid #000000', padding: '6px 6px', width: '80px' }}>Volume</th>
            <th style={{ border: '1px solid #000000', padding: '6px 6px', width: '105px' }}>Harga Satuan</th>
            <th style={{ border: '1px solid #000000', padding: '6px 6px', width: '115px' }}>Total Biaya</th>
            <th style={{ border: '1px solid #000000', padding: '6px 6px', width: '95px' }}>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #000000', padding: '6px 4px', textAlign: 'center' }}>1</td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px' }}>
              <div style={{ fontWeight: 'bold' }}>{ruangLingkupDisplay}</div>
              <div style={{ fontSize: '9.5px', color: '#334155', marginTop: '2px' }}>
                No. Bukti: {voucher.no_bukti || '-'} · Kode Rek: {voucher.kode_rekening || '-'}
              </div>
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'center' }}>
              {vol} {satuanLabel}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'right', whiteSpace: 'nowrap' }}>
              {formatRupiah(biayaSatuan)} / {satuanPer}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'right', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              {formatRupiah(totalPengeluaran)}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'center', fontWeight: 'bold' }}>
              Selesai 100%
            </td>
          </tr>
          <tr style={{ background: '#f8fafc', fontWeight: 'bold' }}>
            <td colSpan={4} style={{ border: '1px solid #000000', padding: '6px 8px', textAlign: 'right' }}>
              JUMLAH TOTAL PEMBAYARAN
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'right', whiteSpace: 'nowrap' }}>
              {formatRupiah(totalPengeluaran)}
            </td>
            <td style={{ border: '1px solid #000000', padding: '6px 6px', textAlign: 'center' }}>
              Diterima Baik
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ fontSize: '10.5px', marginBottom: '12px', fontStyle: 'italic' }}>
        Terbilang: <strong>{angkaTerbilang(totalPengeluaran)}</strong>
      </div>

      {/* 7. PENUTUP */}
      <div style={{ textAlign: 'justify', marginBottom: '22px', lineHeight: '1.5' }}>
        Hasil pekerjaan telah diperiksa dan diterima dengan baik oleh <strong>PIHAK PERTAMA</strong> untuk dapat dilakukan proses pembayaran melalui Dana BOSNAS Tahun Anggaran {tahunAnggaran}. Demikian Berita Acara Penyelesaian Pekerjaan ini dibuat untuk dipergunakan sebagaimana mestinya.
      </div>

      {/* 8. TANDA TANGAN 2 PIHAK */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          textAlign: 'center',
          pageBreakInside: 'avoid',
          breakInside: 'avoid'
        }}
      >
        <div>
          <div style={{ fontSize: '11px' }}>Yang Menyerahkan Pekerjaan,</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>PIHAK KEDUA</div>
          <div style={{ height: '66px' }} />
          <div style={{ fontWeight: 'bold', textDecoration: 'underline', fontSize: '11.5px' }}>
            {namaPekerjaDisplay}
          </div>
          <div style={{ fontSize: '10px' }}>Jabatan: {jabatanDisplay}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px' }}>Long Ikis, {tanggalVoucher}</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Yang Menerima / Kepala Sekolah,</div>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>PIHAK PERTAMA</div>
          <div style={{ height: '50px' }} />
          <div style={{ fontWeight: 'bold', textDecoration: 'underline', fontSize: '11.5px' }}>
            {kepsekName || 'Mustasiuddin, S.Pd'}
          </div>
          <div style={{ fontSize: '10px' }}>NIP. {kepsekNip || '198008102005021004'}</div>
        </div>
      </div>
    </div>
  );
}
