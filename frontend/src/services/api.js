/**
 * Bendahara AI - API Client Service
 * Connects frontend to the Flask REST backend with offline fallback support.
 */

const API_BASE = '/api';

// Fallback initial dataset (matches 2. Buku Kas Pembantu Bank.pdf)
export const FALLBACK_DATA = {
  summary: {
    total_transaksi: 5,
    total_pengeluaran: 14340000.0,
    rata_rata_pengeluaran: 2868000.0
  },
  transactions: [
    {
      id: 3,
      tanggal: "15-06-2024",
      kode_kegiatan: "04.06.05.",
      kode_rekening: "5.1.02.04.01.0003",
      no_bukti: "BNU01",
      uraian: "Biaya Transportasi Long Ikis - Muara Adang-Transport Ibukota Kecamatan ke Desa",
      penerimaan: 0.0,
      pengeluaran: 540000.0,
      saldo: 23523600.0,
      sumber_file: "2. Buku Kas Pembantu Bank.pdf"
    },
    {
      id: 4,
      tanggal: "15-06-2024",
      kode_kegiatan: "07.12.03.",
      kode_rekening: "5.1.02.02.01.0026",
      no_bukti: "BNU02",
      uraian: "Pembayaran Tenaga Outsourcing Jasa Administrasi Sekolah",
      penerimaan: 0.0,
      pengeluaran: 4600000.0,
      saldo: 18923600.0,
      sumber_file: "2. Buku Kas Pembantu Bank.pdf"
    },
    {
      id: 5,
      tanggal: "15-06-2024",
      kode_kegiatan: "07.12.03.",
      kode_rekening: "5.1.02.02.01.0026",
      no_bukti: "BNU02",
      uraian: "Pembayaran Tenaga Outsourcing Jasa Administrasi Sekolah",
      penerimaan: 0.0,
      pengeluaran: 2300000.0,
      saldo: 16623600.0,
      sumber_file: "2. Buku Kas Pembantu Bank.pdf"
    },
    {
      id: 6,
      tanggal: "15-06-2024",
      kode_kegiatan: "07.12.03.",
      kode_rekening: "5.1.02.02.01.0026",
      no_bukti: "BNU03",
      uraian: "Pembayaran Tenaga Outsourcing Jasa Administrasi Sekolah",
      penerimaan: 0.0,
      pengeluaran: 2300000.0,
      saldo: 14323600.0,
      sumber_file: "2. Buku Kas Pembantu Bank.pdf"
    },
    {
      id: 7,
      tanggal: "15-06-2024",
      kode_kegiatan: "07.12.03.",
      kode_rekening: "5.1.02.02.01.0026",
      no_bukti: "BNU03",
      uraian: "Pembayaran Tenaga Outsourcing Jasa Administrasi Sekolah",
      penerimaan: 0.0,
      pengeluaran: 4600000.0,
      saldo: 9723600.0,
      sumber_file: "2. Buku Kas Pembantu Bank.pdf"
    }
  ],
  files: [
    { name: "2. Buku Kas Pembantu Bank.pdf", size_bytes: 3282 }
  ]
};

export async function fetchSummary(tahun = null) {
  try {
    const q = tahun && tahun !== 'all' ? `?tahun=${encodeURIComponent(tahun)}` : '';
    const res = await fetch(`${API_BASE}/summary${q}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.data;
  } catch (err) {
    console.warn("Backend offline, menggunakan data lokal:", err.message);
    return FALLBACK_DATA.summary;
  }
}

export async function fetchTransactions(tahun = null) {
  try {
    const q = tahun && tahun !== 'all' ? `?tahun=${encodeURIComponent(tahun)}` : '';
    const res = await fetch(`${API_BASE}/transactions${q}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.warn("Backend offline, menggunakan data lokal:", err.message);
    return FALLBACK_DATA.transactions;
  }
}

export async function fetchFiles() {
  try {
    const res = await fetch(`${API_BASE}/files`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.files || [];
  } catch (err) {
    console.warn("Backend offline, menggunakan daftar file lokal:", err.message);
    return FALLBACK_DATA.files;
  }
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
    throw new Error(json.error || "Gagal mengunggah file PDF.");
  }
  return json;
}

export function formatRupiah(amount) {
  if (typeof amount !== 'number') {
    amount = parseFloat(amount) || 0;
  }
  return "Rp " + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
