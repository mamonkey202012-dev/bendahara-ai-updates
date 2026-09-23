/**
 * Modul Layanan API Khusus Halaman Hasil Upload (BKU Digital)
 * Berkomunikasi langsung dengan Blueprint backend/upload/ (upload_router.py)
 */

const API_BASE = '/api';

export async function fetchSummary() {
  const res = await fetch(`${API_BASE}/summary`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  const data = await res.json();
  return data.data;
}

export async function fetchTransactions() {
  const res = await fetch(`${API_BASE}/transactions`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchFiles() {
  const res = await fetch(`${API_BASE}/files`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  const data = await res.json();
  return data.files || [];
}

export async function uploadPdfFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Gagal mengunggah berkas PDF.");
  }
  return json;
}

export async function clearAllTransactions() {
  const res = await fetch(`${API_BASE}/transactions/clear`, {
    method: 'POST'
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Gagal mengosongkan database.");
  }
  return json;
}

export async function deleteTransactionsByFile(filename) {
  const res = await fetch(`${API_BASE}/transactions/by-file`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || `Gagal menghapus data dari berkas ${filename}.`);
  }
  return json;
}

