import React from 'react';
import { Building2, UserCheck, CalendarDays, Package, Image as ImageIcon, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';

export default function PersediaanProfilView({
  schoolName,
  setSchoolName,
  baSchoolFullName,
  setBaSchoolFullName,
  baKabupaten,
  setBaKabupaten,
  baDinas,
  setBaDinas,
  baKecamatan,
  setBaKecamatan,
  rekapSkpd,
  setRekapSkpd,
  rekapKabKota,
  setRekapKabKota,
  rekapProvinsi,
  setRekapProvinsi,
  kotaTtd,
  setKotaTtd,
  baSchoolAddress,
  setBaSchoolAddress,
  baNpsn,
  setBaNpsn,
  baEmail,
  setBaEmail,
  baNss,
  setBaNss,
  kepsekName,
  setKepsekName,
  kepsekNip,
  setKepsekNip,
  baKepsekPangkat,
  setBaKepsekPangkat,
  baKepsekJabatan,
  setBaKepsekJabatan,
  pengurusName,
  setPengurusName,
  pengurusNip,
  setPengurusNip,
  baPengurusPangkat,
  setBaPengurusPangkat,
  baPengurusJabatan,
  setBaPengurusJabatan,
  defaultGudang,
  setDefaultGudang,
  defaultPenyedia,
  setDefaultPenyedia,
  defaultPenggunaan,
  setDefaultPenggunaan,
  tglDokumen,
  setTglDokumen,
  baNomor,
  setBaNomor,
  baTanggal,
  setBaTanggal,
  baLogoKiri,
  setBaLogoKiri,
  baLogoKanan,
  setBaLogoKanan,
  onNextStep
}) {
  const save = (key, setter) => (e) => {
    const val = e.target.value;
    setter(val);
    if (key) localStorage.setItem(key, val);
  };

  const handleLogoUpload = (storageKey, setter) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Mohon pilih file gambar (PNG, JPG, WEBP, atau SVG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran logo maksimal 2 MB agar ringan saat dicetak.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setter(dataUrl);
      try {
        localStorage.setItem(storageKey, dataUrl);
      } catch {
        alert('Gambar terlalu besar untuk disimpan di browser, gunakan gambar di bawah 1 MB.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const resetLogo = (storageKey, setter) => () => {
    setter('');
    localStorage.removeItem(storageKey);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="pers-white-card" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '16.5px', fontWeight: 800, color: '#0f172a' }}>
            Tahap 1 — Profil Sekolah, Kop Surat, Pejabat &amp; Default Cetak
          </h2>
          <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '3px' }}>
            Seluruh isian tersimpan otomatis dan langsung tersambung ke <b>Buku Penerimaan</b>, <b>Buku Pengeluaran</b>, <b>Kartu Persediaan</b>, <b>Gabungan BOSP</b>, <b>Rekapitulasi 14 Kolom</b>, &amp; <b>Berita Acara (A4)</b>.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '5px 10px', borderRadius: '999px', border: '1px solid #a7f3d0' }}>
            <CheckCircle2 size={14} /> Tersimpan Otomatis
          </span>
          {onNextStep && (
            <button
              type="button"
              onClick={onNextStep}
              style={{
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '7px 14px',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Lanjut: Master &amp; Saldo Awal</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* 1. Identitas Instansi, Kop Surat & Daerah */}
      <div className="pers-white-card" style={{ padding: '18px 22px' }}>
        <div className="pers-section-title">
          <Building2 size={16} color="#2563eb" />
          <span>Identitas Instansi, Kop Surat &amp; Daerah (Semua Lembar Cetak)</span>
        </div>
        <div className="pers-form-grid">
          <label className="pers-field">
            <span>Pemerintah Kabupaten / Kota (Kop BA)</span>
            <input type="text" value={baKabupaten} onChange={save('persediaan_ba_kabupaten', setBaKabupaten)} placeholder="PEMERINTAH KABUPATEN PASER" />
          </label>
          <label className="pers-field">
            <span>Dinas / Instansi Induk (Kop BA)</span>
            <input type="text" value={baDinas} onChange={save('persediaan_ba_dinas', setBaDinas)} placeholder="DINAS PENDIDIKAN DAN KEBUDAYAAN" />
          </label>
          <label className="pers-field">
            <span>Kecamatan (Kop BA)</span>
            <input type="text" value={baKecamatan} onChange={save('persediaan_ba_kecamatan', setBaKecamatan)} placeholder="KECAMATAN LONG IKIS" />
          </label>
          <label className="pers-field">
            <span>Nama Sekolah (Ringkas)</span>
            <input type="text" value={schoolName} onChange={save('bosnas_school_name', setSchoolName)} />
          </label>
          <label className="pers-field" style={{ gridColumn: 'span 2' }}>
            <span>Nama Lengkap Sekolah (Kop Surat BA)</span>
            <input type="text" value={baSchoolFullName} onChange={save('persediaan_ba_school_full', setBaSchoolFullName)} />
          </label>
          <label className="pers-field">
            <span>SKPD (Rekapitulasi 14 Kolom)</span>
            <input type="text" value={rekapSkpd} onChange={save('persediaan_rekap_skpd', setRekapSkpd)} />
          </label>
          <label className="pers-field">
            <span>Kabupaten / Kota (Rekapitulasi)</span>
            <input type="text" value={rekapKabKota} onChange={save('persediaan_rekap_kab', setRekapKabKota)} />
          </label>
          <label className="pers-field">
            <span>Provinsi (Rekapitulasi)</span>
            <input type="text" value={rekapProvinsi} onChange={save('persediaan_rekap_prov', setRekapProvinsi)} />
          </label>
          <label className="pers-field" style={{ gridColumn: 'span 2' }}>
            <span>Alamat Sekolah (Kop Surat)</span>
            <input type="text" value={baSchoolAddress} onChange={save('persediaan_ba_address', setBaSchoolAddress)} />
          </label>
          <label className="pers-field">
            <span>Tempat / Kota Tanda Tangan</span>
            <input type="text" value={kotaTtd} onChange={save('persediaan_kota_ttd', setKotaTtd)} placeholder="Long Ikis" />
          </label>
          <label className="pers-field">
            <span>NPSN</span>
            <input type="text" value={baNpsn} onChange={save('persediaan_ba_npsn', setBaNpsn)} />
          </label>
          <label className="pers-field">
            <span>Email Sekolah</span>
            <input type="text" value={baEmail} onChange={save('persediaan_ba_email', setBaEmail)} />
          </label>
          <label className="pers-field">
            <span>NSS</span>
            <input type="text" value={baNss} onChange={save('persediaan_ba_nss', setBaNss)} />
          </label>
        </div>
      </div>

      {/* 2. Pejabat Penandatangan */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        <div className="pers-white-card" style={{ padding: '18px 22px' }}>
          <div className="pers-section-title">
            <UserCheck size={16} color="#4f46e5" />
            <span>Kepala Sekolah (Kuasa Pengguna Barang)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label className="pers-field">
              <span>Nama Lengkap &amp; Gelar</span>
              <input type="text" value={kepsekName} onChange={save('bosnas_kepsek_name', setKepsekName)} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <label className="pers-field">
                <span>NIP</span>
                <input type="text" value={kepsekNip} onChange={save('bosnas_kepsek_nip', setKepsekNip)} />
              </label>
              <label className="pers-field">
                <span>Pangkat / Golongan</span>
                <input type="text" value={baKepsekPangkat} onChange={save('persediaan_ba_kepsek_pangkat', setBaKepsekPangkat)} />
              </label>
            </div>
            <label className="pers-field">
              <span>Jabatan (Opsional, kosong = otomatis Kepala Sekolah)</span>
              <input type="text" value={baKepsekJabatan} onChange={save('persediaan_ba_kepsek_jabatan', setBaKepsekJabatan)} placeholder={`Kepala ${schoolName} (Kuasa Pengguna Barang)`} />
            </label>
          </div>
        </div>

        <div className="pers-white-card" style={{ padding: '18px 22px' }}>
          <div className="pers-section-title">
            <UserCheck size={16} color="#059669" />
            <span>Pengurus Barang Pembantu</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label className="pers-field">
              <span>Nama Lengkap &amp; Gelar</span>
              <input type="text" value={pengurusName} onChange={save('bosnas_pengurus_barang_name', setPengurusName)} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <label className="pers-field">
                <span>NIP</span>
                <input type="text" value={pengurusNip} onChange={save('bosnas_pengurus_barang_nip', setPengurusNip)} />
              </label>
              <label className="pers-field">
                <span>Pangkat / Golongan</span>
                <input type="text" value={baPengurusPangkat} onChange={save('persediaan_ba_pengurus_pangkat', setBaPengurusPangkat)} />
              </label>
            </div>
            <label className="pers-field">
              <span>Jabatan Pengurus Barang</span>
              <input type="text" value={baPengurusJabatan} onChange={save('persediaan_ba_pengurus_jabatan', setBaPengurusJabatan)} />
            </label>
          </div>
        </div>
      </div>

      {/* 3. Default Kolom Kartu Persediaan & Laporan Gabungan BOSP */}
      <div className="pers-white-card" style={{ padding: '18px 22px' }}>
        <div className="pers-section-title">
          <Package size={16} color="#059669" />
          <span>Nilai Default Kolom Cetak (Kartu Persediaan &amp; Gabungan BOSP)</span>
        </div>
        <div className="pers-form-grid">
          <label className="pers-field">
            <span>Gudang Default (Kartu Persediaan)</span>
            <input type="text" value={defaultGudang} onChange={save('persediaan_default_gudang', setDefaultGudang)} placeholder="Gudang Sekolah" />
          </label>
          <label className="pers-field">
            <span>Dari / Penyedia Default (Gabungan BOSP)</span>
            <input type="text" value={defaultPenyedia} onChange={save('persediaan_default_penyedia', setDefaultPenyedia)} placeholder="Penyedia Barang / SIPLah" />
          </label>
          <label className="pers-field">
            <span>Diserahkan Kepada / Penggunaan Default</span>
            <input type="text" value={defaultPenggunaan} onChange={save('persediaan_default_penggunaan', setDefaultPenggunaan)} placeholder="Guru dan Tendik" />
          </label>
        </div>
      </div>

      {/* 4. Logo Kop Surat Berita Acara */}
      <div className="pers-white-card" style={{ padding: '18px 22px' }}>
        <div className="pers-section-title">
          <ImageIcon size={16} color="#2563eb" />
          <span>Logo Kop Surat Berita Acara Stock Opname</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '8px', background: '#ffffff', border: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              <img src={baLogoKiri || '/logo-paser.png'} alt="Logo Kiri" style={{ maxWidth: '48px', maxHeight: '48px', objectFit: 'contain' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>Logo Kiri (Pemda / Kabupaten)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <label style={{ padding: '5px 10px', borderRadius: '6px', background: '#2563eb', color: '#ffffff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>
                  Pilih Gambar
                  <input type="file" accept="image/*" onChange={handleLogoUpload('persediaan_ba_logo_kiri', setBaLogoKiri)} style={{ display: 'none' }} />
                </label>
                {baLogoKiri && (
                  <button type="button" onClick={resetLogo('persediaan_ba_logo_kiri', setBaLogoKiri)} style={{ padding: '5px 9px', borderRadius: '6px', background: '#e2e8f0', color: '#334155', border: 'none', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <RotateCcw size={11} /> Default
                  </button>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '8px', background: '#ffffff', border: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              {baLogoKanan ? (
                <img src={baLogoKanan} alt="Logo Kanan" style={{ maxWidth: '48px', maxHeight: '48px', objectFit: 'contain' }} />
              ) : (
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textAlign: 'center', padding: '4px' }}>Tut Wuri (Default)</span>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>Logo Kanan (Tut Wuri / Sekolah)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <label style={{ padding: '5px 10px', borderRadius: '6px', background: '#059669', color: '#ffffff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>
                  Pilih Gambar
                  <input type="file" accept="image/*" onChange={handleLogoUpload('persediaan_ba_logo_kanan', setBaLogoKanan)} style={{ display: 'none' }} />
                </label>
                {baLogoKanan && (
                  <button type="button" onClick={resetLogo('persediaan_ba_logo_kanan', setBaLogoKanan)} style={{ padding: '5px 9px', borderRadius: '6px', background: '#e2e8f0', color: '#334155', border: 'none', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <RotateCcw size={11} /> Default
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Nomor & Tanggal Dokumen */}
      <div className="pers-white-card" style={{ padding: '18px 22px' }}>
        <div className="pers-section-title">
          <CalendarDays size={16} color="#d97706" />
          <span>Tanggal Cetak &amp; Nomor Berita Acara Stock Opname</span>
        </div>
        <div className="pers-form-grid">
          <label className="pers-field">
            <span>Tanggal Cetak Umum (Buku / Kartu / Gabungan)</span>
            <input type="text" value={tglDokumen} onChange={save('persediaan_tgl_dokumen', setTglDokumen)} placeholder="Contoh: 31 Desember 2026" />
          </label>
          <label className="pers-field">
            <span>Nomor Berita Acara Stock Opname</span>
            <input type="text" value={baNomor} onChange={save('persediaan_ba_nomor', setBaNomor)} />
          </label>
          <label className="pers-field">
            <span>Tanggal Berita Acara (Terbilang Otomatis)</span>
            <input type="text" value={baTanggal} onChange={save('persediaan_ba_tanggal', setBaTanggal)} placeholder="Contoh: 30 September 2026" />
          </label>
        </div>
      </div>
    </div>
  );
}
