/**
 * Layanan API Frontend untuk Modul Laporan & Kode Referensi Rekening
 * Berkomunikasi dengan endpoint /api/laporan/...
 */

const API_BASE = '/api/laporan';

export async function fetchReferensi({ search = '', blok = '', pajak = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (blok && blok !== 'semua') params.append('blok', blok);
  if (pajak && pajak !== 'semua') params.append('pajak', pajak);

  const url = `${API_BASE}/referensi${params.toString() ? `?${params.toString()}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat kode referensi (HTTP ${res.status})`);
  }
  const json = await res.json();
  return json.data || [];
}

export async function fetchLaporanRekap(tahun = null) {
  const q = tahun && tahun !== 'all' ? `?tahun=${encodeURIComponent(tahun)}` : '';
  const res = await fetch(`${API_BASE}/rekap${q}`);
  if (!res.ok) {
    throw new Error(`Gagal memuat rekapitulasi laporan (HTTP ${res.status})`);
  }
  return await res.json();
}

export async function createReferensi(payload) {
  const res = await fetch(`${API_BASE}/referensi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menambahkan kode referensi.');
  }
  return json;
}

export async function updateReferensi(id, payload) {
  const res = await fetch(`${API_BASE}/referensi/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal memperbarui kode referensi.');
  }
  return json;
}

export async function deleteReferensi(id) {
  const res = await fetch(`${API_BASE}/referensi/${id}`, {
    method: 'DELETE'
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menghapus kode referensi.');
  }
  return json;
}

export async function getSPJKontrol(noBukti, tahun = null) {
  const q = tahun && tahun !== 'all' ? `?tahun=${encodeURIComponent(tahun)}` : '';
  const res = await fetch(`${API_BASE}/spj-kontrol/${encodeURIComponent(noBukti)}${q}`);
  if (!res.ok) {
    throw new Error(`Gagal memuat data kontrol SPJ (HTTP ${res.status})`);
  }
  const json = await res.json();
  return json.data;
}

export async function saveSPJKontrol(payload) {
  const res = await fetch(`${API_BASE}/spj-kontrol`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menyimpan data kontrol SPJ.');
  }
  return json;
}

// ==============================================================
// API USULAN KIB (BELANJA BARANG / MODAL ASET)
// ==============================================================

export async function fetchUsulKIB({ tahun = 'all', bulan = 'all' } = {}) {
  const params = new URLSearchParams();
  if (tahun && tahun !== 'all') params.append('tahun', tahun);
  if (bulan && bulan !== 'all') params.append('bulan', bulan);

  const url = `${API_BASE}/kib${params.toString() ? `?${params.toString()}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar Usulan KIB (HTTP ${res.status})`);
  }
  const json = await res.json();
  return json.items || [];
}

export async function saveUsulKIB(payload) {
  const res = await fetch(`${API_BASE}/kib`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menyimpan data usulan KIB.');
  }
  return json;
}

export async function deleteUsulKIB(id) {
  const res = await fetch(`${API_BASE}/kib/${id}`, {
    method: 'DELETE'
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menghapus item usulan KIB.');
  }
  return json;
}

export async function syncKIBFromBHM(tahun = '2026') {
  const res = await fetch(`${API_BASE}/kib/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tahun })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal sinkronisasi data BHM ke KIB.');
  }
  return json;
}

export async function previewImportKibPDF(files) {
  const formData = new FormData();
  Array.from(files || []).forEach((f) => {
    formData.append('files', f);
  });
  const res = await fetch(`${API_BASE}/kib/import-pdf`, {
    method: 'POST',
    body: formData
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || `Gagal membaca PDF BHM (HTTP ${res.status})`);
  }
  return json;
}

export async function confirmImportKibPDF(payload) {
  const res = await fetch(`${API_BASE}/kib/import-pdf/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menyimpan hasil import PDF BHM ke KIB.');
  }
  return json;
}

// ==============================================================
// API PENCATATAN ASET HABIS PAKAI (BUKU PENERIMAAN PERSEDIAAN)
// ==============================================================

export async function fetchPersediaanKodeRekening() {
  const res = await fetch(`${API_BASE}/persediaan/kode-rekening`);
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar 12 kode rekening BHP (HTTP ${res.status})`);
  }
  const json = await res.json();
  return json.items || [];
}

export async function fetchPersediaan({
  tahun = 'all',
  bulan = 'all',
  kode_rekening = 'all',
  jenis = 'penerimaan',
  start_month = '',
  end_month = ''
} = {}) {
  const params = new URLSearchParams();
  if (tahun && tahun !== 'all') params.append('tahun', tahun);
  if (bulan && bulan !== 'all') params.append('bulan', bulan);
  if (kode_rekening && kode_rekening !== 'all') params.append('kode_rekening', kode_rekening);
  if (jenis) params.append('jenis', jenis);
  if (start_month && start_month !== 'all') params.append('start_month', start_month);
  if (end_month && end_month !== 'all') params.append('end_month', end_month);

  const url = `${API_BASE}/persediaan${params.toString() ? `?${params.toString()}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat data Buku Persediaan (HTTP ${res.status})`);
  }
  const json = await res.json();
  return json.items || [];
}

export async function syncPengeluaranFromPenerimaan(tahun = 'all') {
  const res = await fetch(`${API_BASE}/persediaan/sync-pengeluaran`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tahun })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menyalin data Penerimaan ke Buku Pengeluaran Persediaan.');
  }
  return json;
}

export async function fetchPersediaanAkumulasi(tahun = 'all') {
  const q = tahun && tahun !== 'all' ? `?tahun=${encodeURIComponent(tahun)}` : '';
  const res = await fetch(`${API_BASE}/persediaan/akumulasi${q}`);
  if (!res.ok) {
    throw new Error(`Gagal memuat rekap akumulasi persediaan bulanan (HTTP ${res.status})`);
  }
  return await res.json();
}

export async function fetchPersediaanSatuan() {
  const res = await fetch(`${API_BASE}/persediaan/satuan`);
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar satuan barang (HTTP ${res.status})`);
  }
  const json = await res.json();
  return json.items || [];
}

export async function autoFillPersediaanSatuan(tahun = 'all') {
  const res = await fetch(`${API_BASE}/persediaan/auto-satuan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tahun })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal mengisi satuan otomatis.');
  }
  return json;
}

export async function previewImportPersediaanPDF(files) {
  const formData = new FormData();
  Array.from(files || []).forEach((f) => {
    formData.append('files', f);
  });
  const res = await fetch(`${API_BASE}/persediaan/import-pdf`, {
    method: 'POST',
    body: formData
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || `Gagal membaca PDF BHP (HTTP ${res.status})`);
  }
  return json;
}

export async function confirmImportPersediaanPDF(payload) {
  const res = await fetch(`${API_BASE}/persediaan/import-pdf/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menyimpan hasil import PDF BHP.');
  }
  return json;
}

export async function savePersediaan(payload) {
  const res = await fetch(`${API_BASE}/persediaan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menyimpan data persediaan barang habis pakai.');
  }
  return json;
}

export async function deletePersediaan(id) {
  const res = await fetch(`${API_BASE}/persediaan/${id}`, {
    method: 'DELETE'
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal menghapus data persediaan.');
  }
  return json;
}

export async function syncPersediaanFromBHP(tahun = 'all') {
  const res = await fetch(`${API_BASE}/persediaan/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tahun })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Gagal sinkronisasi Belanja Barang Habis Pakai dari BKU.');
  }
  return json;
}

