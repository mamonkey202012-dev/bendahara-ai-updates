import React from 'react';
import { formatRupiah } from '../../services/api';

/**
 * Daftar 23 Item Berkas Checklist Resmi SPJ BOSNAS (Kabupaten Paser)
 * Sumber: Dokumen Resmi Dinas Pendidikan dan Kebudayaan Kabupaten Paser
 */
export const CHECKLIST_ITEMS_SPJ = [
  { id: 1, text: "Surat Pernyataan Tanggung Jawab Mutlak (SPTJ/SPTJM)" },
  { id: 2, text: "Laporan Realisasi Anggaran Per Kode Belanja (SE Mendagri 2017)" },
  { id: 3, text: "Buku Kas Umum (BKU), Pembantu Kas Tunai, Pembantu Bank, Pembantu Pajak" },
  { id: 4, text: "Rekapitulasi Laporan Realisasi Penggunaan Dana Tiap Jenis anggaran (K7a)" },
  { id: 5, text: "Photocopy saldo akhir bulan pada buku tabungan/rekening koran akhir bulan" },
  { id: 6, text: "Surat Bukti Dinas/Kuitansi/Bukti Pembayaran" },
  { id: 7, text: "Kuitansi bermaterai yg di tandatangani Kepsek dan Rekanan" },
  { id: 8, text: "Bukti Pembelian/Nota yg di tandatangani Kepsek dan Rekanan" },
  { id: 9, text: "Berita Acara Serah Terima Barang/Pekerjaan" },
  { id: 10, text: "Berita Acara Pemeriksaan Barang/Pekerjaan utk belanja diatas 5 juta rupiah" },
  { id: 11, text: "Nomor Rekening Pihak Ketiga/rekanan/Copy Buku rekening" },
  { id: 12, text: "Faktur Pajak/E-Billing/SSP*) dan Pajak Restoran" },
  { id: 13, text: "Tanggal dan Nomor SP/BAST/BAPB/Nota/Kuitansidll/" },
  { id: 14, text: "Kartu Inventaris Barang (KIB)" },
  { id: 15, text: "Foto Dokumentasi dan Spesifikasi barang" },
  { id: 16, text: "Faktur pengiriman barang" },
  { id: 17, text: "Daftar hadir dilengkapi tempat dan tanggal acara" },
  { id: 18, text: "Undangan Rapat dan Notulen Rapat" },
  { id: 19, text: "Daftar Pembayaran Honorarium/Daftar tanda Terima" },
  { id: 20, text: "SK. Penetapan/Penunjukan/Penugasan/SK pengangkatandll/" },
  { id: 21, text: "Kesesuaian Harga satuan dengan standar Perbup" },
  { id: 22, text: "Kesesuaian Anggaran/Ketersediaan Dana Pada Anggaran Belanja RKAS/RKA" },
  { id: 23, text: "Kesesuaian Kode Rekening Belanja /Akun belanja" }
];

/**
 * Deteksi apakah sebuah voucher pengeluaran termasuk Belanja Transportasi / Perjalanan Dinas.
 * Sesuai aturan: Lembar checklist ini berlaku untuk SEMUA blok belanja KECUALI belanja transport.
 */
export function isBelanjaTransport(item) {
  if (!item) return false;
  const kode = (item.kode_rekening || '').trim();
  const rincian = (item.referensi_objek || item.rincian_objek || '').toLowerCase();
  const uraian = (item.uraian || '').toLowerCase();
  const sub = (item.sub_kategori || '').toLowerCase();
  const ket = (item.keterangan || '').toLowerCase();

  // Kode Akun 5.1.02.04 adalah standar akun Belanja Perjalanan Dinas
  if (kode.startsWith('5.1.02.04')) return true;
  if (sub === 'transport' || sub === 'transportasi' || sub === 'perjalanan_dinas') return true;

  const keywords = ['transport', 'perjalanan dinas', 'tiket', 'ongkos angkut', 'sppd', 'spd '];
  return keywords.some(k => rincian.includes(k) || uraian.includes(k) || ket.includes(k));
}

/**
 * Komponen Lembar Cetak Check-List Kelengkapan Berkas SPJ BOSNAS
 * Format resmi: Pemerintah Kabupaten Paser - Dinas Pendidikan dan Kebudayaan
 */
export default function LembarCeklistSPJ({
  voucher,
  sekolah = "SD Negeri 007 Long Ikis",
  verifikator1 = "",
  catatan = "",
  checkedItems = {},
  onToggleCheck,
  readOnly = false
}) {
  if (!voucher) return null;

  const tahunAnggaran = voucher.tahun || '2026';
  const jenisBelanja = voucher.referensi_objek || voucher.uraian || 'Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor';
  const nilaiBelanja = Number(voucher.total_pengeluaran) || 0;

  return (
    <div className="lembar-ceklist-container" style={{
      width: '100%',
      maxWidth: '780px',
      margin: '0 auto',
      background: '#ffffff',
      color: '#000000',
      fontFamily: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: '1.25',
      boxSizing: 'border-box',
      padding: '24px 28px'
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
              // Fallback jika logo tidak terload
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        {/* Teks Lembaga */}
        <div style={{ flex: 1, textAlign: 'center', paddingLeft: '8px', paddingRight: '20px' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 'bold',
            letterSpacing: '0.04em',
            color: '#000000',
            textTransform: 'uppercase'
          }}>
            PEMERINTAH KABUPATEN PASER
          </div>
          <div style={{
            fontSize: '13px',
            fontWeight: 'bold',
            letterSpacing: '0.02em',
            color: '#000000',
            marginTop: '1px',
            textTransform: 'uppercase'
          }}>
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div style={{
            fontSize: '13.5px',
            fontWeight: 'bold',
            letterSpacing: '0.02em',
            color: '#000000',
            marginTop: '1px',
            textTransform: 'uppercase'
          }}>
            {sekolah.toUpperCase().includes('SEKOLAH DASAR') ? sekolah.toUpperCase() : (sekolah.toUpperCase().startsWith('SD') ? sekolah.toUpperCase().replace(/^SD\b/, 'SEKOLAH DASAR') : `SEKOLAH DASAR ${sekolah.toUpperCase()}`)}
          </div>
          <div style={{
            fontSize: '8.5px',
            color: '#333333',
            marginTop: '2px',
            fontWeight: 'normal'
          }}>
            Alamat: Jl. Desa Muara Adang RT 002 Kec. Long Ikis, Kab. Paser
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
          CHECK-LIST KELENGKAPAN BERKAS SPJ BOSNAS
        </div>
        <div style={{
          fontSize: '9.5px',
          fontWeight: 'bold',
          marginTop: '3px',
          textTransform: 'uppercase',
          letterSpacing: '0.02em'
        }}>
          SPJ BELANJA PEGAWAI / BELANJA BARANG JASA / BELANJA MODAL
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. METADATA IDENTITAS BELANJA                                  */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: '10px',
        fontSize: '10px'
      }}>
        <tbody>
          <tr>
            <td style={{ width: '175px', padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>SEKOLAH</td>
            <td style={{ width: '14px', padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: '500' }}>{sekolah}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>KODE REKENING BELANJA</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>{voucher.kode_rekening || '-'}</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>PROGRAM</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>Wajib Belajar Pendidikan Dasar Sembilan Tahun</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>KEGIATAN</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>Biaya Operasional Sekolah (BOSNAS)</td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>JENIS BELANJA / URAIAN</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', fontWeight: 'bold' }}>
              {jenisBelanja}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>JUMLAH NILAI BELANJA</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{
              padding: '1.5px 0',
              verticalAlign: 'top',
              fontWeight: 'bold',
              color: '#1d4ed8' // Teks biru khas dokumen resmi Paser
            }}>
              {formatRupiah(nilaiBelanja)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', color: '#111827' }}>SUMBER DANA</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top', textAlign: 'center' }}>:</td>
            <td style={{ padding: '1.5px 0', verticalAlign: 'top' }}>BOSNAS {tahunAnggaran}</td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 4. TABEL UTAMA 23 BERKAS KELENGKAPAN SPJ                       */}
      {/* ============================================================== */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000000',
        marginBottom: '10px',
        fontSize: '9px',
        lineHeight: '1.2'
      }}>
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '1.5px solid #000000' }}>
            <th style={{
              width: '28px',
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
              width: '42px',
              padding: '4px 2px',
              textAlign: 'center',
              borderRight: '1px solid #000000',
              fontWeight: 'bold'
            }}>
              Ada
            </th>
            <th style={{
              width: '48px',
              padding: '4px 2px',
              textAlign: 'center',
              fontWeight: 'bold'
            }}>
              Sesuai
            </th>
          </tr>
        </thead>
        <tbody>
          {CHECKLIST_ITEMS_SPJ.map((item) => {
            const isAda = !!checkedItems[`${item.id}_ada`];
            const isSesuai = !!checkedItems[`${item.id}_sesuai`];

            return (
              <tr key={item.id} style={{ borderBottom: '1px solid #000000' }}>
                <td style={{
                  padding: '2.5px 2px',
                  textAlign: 'center',
                  borderRight: '1px solid #000000',
                  verticalAlign: 'middle'
                }}>
                  {item.id}
                </td>
                <td style={{
                  padding: '2.5px 6px',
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
                      onToggleCheck(`${item.id}_ada`);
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
                      onToggleCheck(`${item.id}_sesuai`);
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
        <div style={{ fontSize: '9px', color: '#1e293b', marginTop: '2px', whiteSpace: 'pre-wrap', lineHeight: '1.35' }}>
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
              width: '28px',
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
              PARAF & TANGGAL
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
              <strong>Verifikator 1</strong> &nbsp; Nama : {verifikator1 || '...............................................'}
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
              <strong>Verifikator 2</strong> &nbsp; Kasubag. Keuangan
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

      {/* Global Print-specific CSS injected for single page print */}
      <style>{`
        @media print {
          .lembar-ceklist-container {
            padding: 0 !important;
            margin: 0 auto !important;
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
          }
          .lembar-ceklist-container table {
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}
