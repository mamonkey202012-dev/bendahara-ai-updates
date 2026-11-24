import React from 'react';
import { formatRupiah } from '../../../services/api';

/**
 * Daftar 18 Item Berkas Checklist Resmi Perjalanan Dinas & Bimtek (Kabupaten Paser)
 * Sumber: Format Resmi Verifikasi/Penelitian Kelengkapan Berkas Perjalanan Dinas & Bimtek
 * Pemerintah Kabupaten Paser - Dinas Pendidikan dan Kebudayaan
 */
export const CHECKLIST_ITEMS_TRANSPORT = [
  { id: 1, text: "Telaahan Staf/Nota Dinas, Tanggal Telaahan staf/Nota Dinas" },
  { id: 2, text: "Surat Tugas/ Nomor Surat Tugas/Tanggal Surat tugas" },
  { id: 3, text: "SPPD, Nomor SPPD, Tgl Berangkat/Kembali, Tgl Tiba/Kembali" },
  { id: 4, text: "Kesesuaian Maksud dan Tujuan Surat Tugas dengan  SPPD" },
  { id: 5, text: "Rincian Biaya, kesesuaian dg Standar pada Perbup" },
  { id: 6, text: "Daftar Biaya Riil/Surat Pernyataan" },
  { id: 7, text: "Tiket PP, Tgl berangkat/kembali, nilai nominal" },
  { id: 8, text: "Boarding Pass PP, Tgl berangkat/kembali" },
  { id: 9, text: "Nota BBM, kesesuaian dg standar,  kesesuaian tanggal" },
  { id: 10, text: "Bill Hotel,  kesesuaian dg standar,  kesesuaian tanggal" },
  { id: 11, text: "Surat Bukti/Bukti Pembayaran, kesesuaian nominal/terbilang" },
  { id: 12, text: "Laporan Pelaksanaan Tugas" },
  { id: 13, text: "Daftar Tanda Terima uang harian/saku, Kontribusi dan Uang transport" },
  { id: 14, text: "Surat Undangan/penawaran/Panggilan dari penyelenggaran" },
  { id: 15, text: "Bukti setoran kontribusi dan kesesuaian dg Standar Perbup" },
  { id: 16, text: "Copy Sertifikat/STTP" },
  { id: 17, text: "KESESUAIAN ANGGARAN/KETERSEDIAAN DANA/ANGGARAN KAS & AKUN BELANJA RKA/RKAS" },
  { id: 18, text: "Kesesuaian Kode Rekening Belanja /Akun belanja" }
];

/**
 * Komponen Lembar Cetak Check-List Kelengkapan Berkas Perjalanan Dinas & Bimtek
 * Format Resmi: Pemerintah Kabupaten Paser - Dinas Pendidikan dan Kebudayaan
 */
export default function LembarCeklistTransport({
  voucher,
  sekolah = "SD Negeri 007 Long Ikis",
  verifikator1 = "",
  checkedItems = {},
  onToggleCheck,
  catatan = "",
  readOnly = false
}) {
  if (!voucher) return null;

  const tahunAnggaran = voucher.tahun || '2026';
  const objekBelanja = voucher.referensi_objek || voucher.uraian || 'BIAYA TRANSPORTASI PERJALANAN DINAS';
  const nilaiBelanja = Number(voucher.total_pengeluaran || voucher.pengeluaran) || 0;

  return (
    <div className="lembar-ceklist-transport-container" style={{
      width: '100%',
      maxWidth: '100%',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11.5px',
      lineHeight: '1.35',
      boxSizing: 'border-box',
      padding: '10px 14px'
    }}>
      {/* ============================================================== */}
      {/* 1. KOP SURAT RESMI PEMKAB PASER                                 */}
      {/* ============================================================== */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '8px',
        borderBottom: '2px solid #000000',
        marginBottom: '10px'
      }}>
        {/* Logo Kabupaten Paser */}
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

        {/* Teks Lembaga */}
        <div style={{ flex: 1, textAlign: 'center', paddingLeft: '8px', paddingRight: '20px' }}>
          <div style={{
            fontSize: '13px',
            fontWeight: 'bold',
            letterSpacing: '0.04em',
            color: '#000000',
            textTransform: 'uppercase'
          }}>
            PEMERINTAH KABUPATEN PASER
          </div>
          <div style={{
            fontSize: '15px',
            fontWeight: 'bold',
            letterSpacing: '0.02em',
            color: '#000000',
            marginTop: '1px',
            textTransform: 'uppercase'
          }}>
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div style={{
            fontSize: '8.5px',
            color: '#333333',
            marginTop: '2px',
            fontWeight: 'normal'
          }}>
            Komplek Perkantoran, Jalan Kesuma Bangsa KM.5 Gedung B Lantai Dasar Kav.2, Tana Paser
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. JUDUL DOKUMEN & SUBTITLE                                     */}
      {/* ============================================================== */}
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <div style={{
          fontSize: '12.5px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          textTransform: 'uppercase',
          letterSpacing: '0.03em'
        }}>
          CHEK-LIST
        </div>
        <div style={{
          fontSize: '11px',
          fontWeight: 'bold',
          marginTop: '3px',
          textTransform: 'uppercase',
          letterSpacing: '0.02em'
        }}>
          VERIFIKASI/PENELITIAN KELENGKAPAN BERKAS PERJALANAN DINAS &amp; BIMTEK
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. TABEL INFORMASI BELANJA PERJALANAN DINAS (BOXED BORDER)      */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '10px',
        fontSize: '10px'
      }}>
        <tbody>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ width: '220px', padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              BIDANG/SEKOLAH/UPT
            </td>
            <td style={{ padding: '3.5px 8px' }}>
              : {sekolah}
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              KODE REKENING
            </td>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', fontFamily: 'monospace', fontSize: '11px' }}>
              : {voucher.kode_rekening || '-'}
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              PROGRAM
            </td>
            <td style={{ padding: '3.5px 8px' }}>
              : Wajib Belajar Pendidikan Dasar Sembilan Tahun
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              KEGIATAN
            </td>
            <td style={{ padding: '3.5px 8px' }}>
              : Biaya Operasional Sekolah (BOSNAS)
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              OBJEK BELANJA
            </td>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', textTransform: 'uppercase' }}>
              : {objekBelanja}
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              JUMLAH NILAI BELANJA
            </td>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', color: '#1d4ed8', fontSize: '11px' }}>
              : {formatRupiah(nilaiBelanja)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold', borderRight: '1px solid #000000' }}>
              SUMBER DANA
            </td>
            <td style={{ padding: '3.5px 8px', fontWeight: 'bold' }}>
              : BOSNAS {tahunAnggaran}
            </td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 4. TABEL 18 ITEM BERKAS PERJALANAN DINAS & BIMTEK              */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '10px',
        fontSize: '10.5px',
        lineHeight: '1.3'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '1.5px solid #000000' }}>
            <th style={{
              width: '32px',
              padding: '4px 2px',
              textAlign: 'center',
              borderRight: '1px solid #000000',
              fontWeight: 'bold'
            }}>
              No
            </th>
            <th style={{
              padding: '4px 6px',
              textAlign: 'left',
              borderRight: '1px solid #000000',
              fontWeight: 'bold'
            }}>
              URAIAN BERKAS
            </th>
            <th style={{
              width: '46px',
              padding: '4px 2px',
              textAlign: 'center',
              borderRight: '1px solid #000000',
              fontWeight: 'bold'
            }}>
              Ada
            </th>
            <th style={{
              width: '52px',
              padding: '4px 2px',
              textAlign: 'center',
              fontWeight: 'bold'
            }}>
              Sesuai
            </th>
          </tr>
        </thead>
        <tbody>
          {CHECKLIST_ITEMS_TRANSPORT.map((item) => {
            const isAda = !!checkedItems[`transport_${item.id}_ada`];
            const isSesuai = !!checkedItems[`transport_${item.id}_sesuai`];

            return (
              <tr key={item.id} style={{ borderBottom: '1px solid #000000' }}>
                <td style={{
                  padding: '2.8px 2px',
                  textAlign: 'center',
                  borderRight: '1px solid #000000',
                  verticalAlign: 'middle'
                }}>
                  {item.id}
                </td>
                <td style={{
                  padding: '2.8px 6px',
                  borderRight: '1px solid #000000',
                  verticalAlign: 'middle'
                }}>
                  {item.text}
                </td>
                {/* Kolom Ada */}
                <td
                  style={{
                    padding: '2px',
                    textAlign: 'center',
                    borderRight: '1px solid #000000',
                    verticalAlign: 'middle',
                    cursor: readOnly ? 'default' : 'pointer',
                    userSelect: 'none'
                  }}
                  onClick={() => {
                    if (!readOnly && onToggleCheck) {
                      onToggleCheck(`transport_${item.id}_ada`);
                    }
                  }}
                >
                  <div style={{
                    width: '13px',
                    height: '13px',
                    border: '1px solid #000000',
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    background: isAda ? '#f1f5f9' : 'transparent'
                  }}>
                    {isAda ? '✓' : ''}
                  </div>
                </td>
                {/* Kolom Sesuai */}
                <td
                  style={{
                    padding: '2px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    cursor: readOnly ? 'default' : 'pointer',
                    userSelect: 'none'
                  }}
                  onClick={() => {
                    if (!readOnly && onToggleCheck) {
                      onToggleCheck(`transport_${item.id}_sesuai`);
                    }
                  }}
                >
                  <div style={{
                    width: '13px',
                    height: '13px',
                    border: '1px solid #000000',
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    background: isSesuai ? '#f1f5f9' : 'transparent'
                  }}>
                    {isSesuai ? '✓' : ''}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 5. KOTAK CATATAN                                                */}
      {/* ============================================================== */}
      <div style={{
        border: '1.5px solid #000000',
        padding: '5px 8px',
        marginBottom: '8px',
        height: '200px',
        boxSizing: 'border-box',
        fontSize: '9.5px',
        lineHeight: '1.3',
        overflow: 'hidden'
      }}>
        <div style={{ fontWeight: 'bold' }}>Catatan :</div>
        <div style={{ fontSize: '9px', color: '#1e293b', marginTop: '2px' }}>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 6. TABEL VERIFIKATOR KELENGKAPAN BERKAS                        */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        fontSize: '9.5px',
        lineHeight: '1.2'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '1.5px solid #000000' }}>
            <th style={{
              width: '32px',
              padding: '4px 2px',
              textAlign: 'center',
              borderRight: '1px solid #000000',
              fontWeight: 'bold'
            }}>
              No
            </th>
            <th style={{
              padding: '4px 6px',
              textAlign: 'left',
              borderRight: '1px solid #000000',
              fontWeight: 'bold'
            }}>
              VERIFIKATOR KELENGKAPAN BERKAS
            </th>
            <th style={{
              width: '170px',
              padding: '4px 6px',
              textAlign: 'center',
              fontWeight: 'bold'
            }}>
              PARAF &amp; TANGGAL
            </th>
          </tr>
        </thead>
        <tbody>
          {/* Row 1: Verifikator 1 */}
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{
              padding: '5px 2px',
              textAlign: 'center',
              borderRight: '1px solid #000000',
              verticalAlign: 'middle'
            }}>
              1
            </td>
            <td style={{
              padding: '5px 6px',
              borderRight: '1px solid #000000',
              verticalAlign: 'middle'
            }}>
              Verifikator 1 &nbsp; Nama : {verifikator1}
            </td>
            <td style={{
              padding: '5px 6px',
              textAlign: 'center',
              verticalAlign: 'middle',
              height: '24px'
            }}>
              {/* Tempat tanda tangan paraf & tanggal */}
            </td>
          </tr>
          {/* Row 2: Verifikator 2 Kasubag Keuangan */}
          <tr>
            <td style={{
              padding: '5px 2px',
              textAlign: 'center',
              borderRight: '1px solid #000000',
              verticalAlign: 'middle'
            }}>
              2
            </td>
            <td style={{
              padding: '5px 6px',
              borderRight: '1px solid #000000',
              verticalAlign: 'middle'
            }}>
              Verifikator 2 &nbsp; Kasubag. Keuangan
            </td>
            <td style={{
              padding: '5px 6px',
              textAlign: 'center',
              verticalAlign: 'middle',
              height: '24px'
            }}>
              {/* Tempat tanda tangan paraf & tanggal */}
            </td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 7. PRINT MEDIA STYLES                                          */}
      {/* ============================================================== */}
      <style>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .lembar-ceklist-transport-container {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            page-break-inside: avoid !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
