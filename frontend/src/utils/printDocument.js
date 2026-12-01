import { useEffect } from 'react';

/**
 * Hook untuk menandai <body> saat modal pratinjau cetak sedang terbuka.
 * Memastikan shortcut keyboard (Ctrl+P) hanya mencetak dokumen di dalam modal,
 * dan menyembunyikan seluruh Web UI (#root) secara total (display: none).
 */
export function usePrintModalBodyClass(isOpen, orientation = 'portrait') {
  useEffect(() => {
    if (!isOpen) return;

    document.body.classList.add('print-modal-open');
    if (orientation === 'landscape') {
      document.body.classList.add('print-orientation-landscape');
    } else {
      document.body.classList.remove('print-orientation-landscape');
    }

    return () => {
      document.body.classList.remove('print-modal-open');
      document.body.classList.remove('print-orientation-landscape');
    };
  }, [isOpen, orientation]);
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Menyalin nilai aktual dari input/textarea/select pada node hasil cloneNode(true)
 * agar teks yang diketik user atau checkbox yang dicentang ikut tercetak.
 */
function syncFormState(sourceRoot, cloneRoot) {
  const srcInputs = sourceRoot.querySelectorAll('input, textarea, select');
  const dstInputs = cloneRoot.querySelectorAll('input, textarea, select');

  srcInputs.forEach((src, i) => {
    const dst = dstInputs[i];
    if (!dst) return;

    if (src.tagName === 'INPUT') {
      if (src.type === 'checkbox' || src.type === 'radio') {
        if (src.checked) {
          dst.setAttribute('checked', 'checked');
        } else {
          dst.removeAttribute('checked');
        }
      } else {
        dst.setAttribute('value', src.value);
      }
    } else if (src.tagName === 'TEXTAREA') {
      dst.textContent = src.value;
    } else if (src.tagName === 'SELECT') {
      Array.from(dst.options).forEach((opt, idx) => {
        if (idx === src.selectedIndex) {
          opt.setAttribute('selected', 'selected');
        } else {
          opt.removeAttribute('selected');
        }
      });
    }
  });
}

/**
 * Mencetak HANYA elemen dokumen tertentu melalui iframe terisolasi.
 * Web UI aplikasi (navbar, sidebar, tabel belakang, tombol modal) TIDAK PERNAH
 * dimasukkan ke dalam iframe, sehingga 100% dijamin hanya dokumen resmi yang tercetak.
 */
export function printElementById(elementId, options = {}) {
  const {
    title = 'Cetak Dokumen - Bendahara AI',
    orientation = 'portrait',
    pagePadding = '10mm 12mm'
  } = options;

  const sourceEl = document.getElementById(elementId);
  if (!sourceEl) {
    console.warn(`[printElementById] Elemen #${elementId} tidak ditemukan, fallback ke window.print().`);
    window.print();
    return;
  }

  // Hapus iframe cetak lama jika masih ada
  const existingFrame = document.getElementById('bendahara-isolated-print-frame');
  if (existingFrame && existingFrame.parentNode) {
    existingFrame.parentNode.removeChild(existingFrame);
  }

  // Clone elemen dokumen dan bersihkan seluruh elemen .no-print
  const cloned = sourceEl.cloneNode(true);
  syncFormState(sourceEl, cloned);
  cloned.querySelectorAll('.no-print, button').forEach((el) => el.remove());

  // Deteksi apakah dokumen berisi beberapa halaman (.page-print-item)
  const hasPageItems = cloned.querySelectorAll('.page-print-item').length > 0;
  const rootPadding = hasPageItems ? '0' : pagePadding;

  // Buat iframe tersembunyi untuk mencetak secara terisolasi (tanpa popup blocker)
  const iframe = document.createElement('iframe');
  iframe.id = 'bendahara-isolated-print-frame';
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
  const baseUrl = `${window.location.origin}/`;

  const printHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <base href="${escapeHtml(baseUrl)}" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: A4 ${orientation};
      margin: 0;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      width: 100% !important;
      height: auto !important;
      overflow: visible !important;
    }

    .isolated-print-root {
      width: 100% !important;
      margin: 0 !important;
      padding: ${rootPadding} !important;
      background: #ffffff !important;
      color: #000000 !important;
    }

    /* Reset container pembungkus dokumen agar pas dengan lebar kertas */
    #printable-document,
    #printable-kib-document,
    #printable-persediaan-document,
    #print-rekap-pajak-sheet,
    #printable-bku-report {
      position: static !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      overflow: visible !important;
    }

    .berkas-perjadin-lengkap-container {
      display: block !important;
      gap: 0 !important;
    }

    .page-print-item {
      width: 100% !important;
      margin: 0 !important;
      padding: ${pagePadding} !important;
      background: #ffffff !important;
      color: #000000 !important;
      page-break-after: always !important;
      break-after: page !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }

    .page-print-item:last-child {
      page-break-after: auto !important;
      break-after: auto !important;
    }

    /* Cegah double page-break antara .page-print-item dan elemen dokumen di dalamnya */
    .page-print-item > * {
      page-break-after: auto !important;
      break-after: auto !important;
    }

    .lembar-ceklist-transport-container,
    .lembar-ceklist-container,
    .doc-telaahan-staf,
    .doc-spt-transport,
    .doc-spd-hal1,
    .doc-spd-hal2-visum,
    .doc-pengeluaran-riil,
    .doc-rincian-biaya-perjadin,
    .doc-tanda-terima-laporan,
    .doc-bukti-pengeluaran-kas,
    .spk-jasa-container,
    .tanda-terima-jasa-container,
    .lembar-cetak-usul-kib,
    .lembar-cetak-persediaan,
    .doc-register-penutupan-kas,
    .doc-berita-acara-kas {
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 auto !important;
      box-shadow: none !important;
      background: #ffffff !important;
      color: #000000 !important;
    }

    .lembar-ceklist-transport-container,
    .lembar-ceklist-container,
    .doc-telaahan-staf,
    .doc-spt-transport,
    .doc-spd-hal1,
    .doc-spd-hal2-visum,
    .doc-pengeluaran-riil,
    .doc-rincian-biaya-perjadin,
    .doc-tanda-terima-laporan,
    .lembar-cetak-usul-kib,
    .lembar-cetak-persediaan {
      padding: 0 !important;
    }

    .doc-register-penutupan-kas,
    .doc-berita-acara-kas {
      padding: 6mm 8mm !important;
    }

    .doc-register-penutupan-kas:last-child,
    .doc-berita-acara-kas:last-child,
    .doc-bukti-pengeluaran-kas:last-child {
      page-break-after: auto !important;
      break-after: auto !important;
    }

    .print-page-break {
      page-break-before: always !important;
      break-before: page !important;
      height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
    }

    .no-print {
      display: none !important;
      visibility: hidden !important;
    }

    table {
      border-collapse: collapse;
    }

    thead {
      display: table-header-group;
    }

    tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .lembar-ceklist-container table,
    .lembar-ceklist-transport-container table {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }

    img {
      max-width: 100%;
    }

    /* Styling khusus laporan tabel BKU pada halaman Kas & Upload */
    #printable-bku-report .bku-print-header {
      display: block !important;
      margin-bottom: 12px !important;
    }
    #printable-bku-report .glass-card {
      background: #ffffff !important;
      border: 1px solid #cbd5e1 !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      color: #000000 !important;
    }
    #printable-bku-report * {
      color: #000000 !important;
      background-color: transparent !important;
      border-color: #94a3b8 !important;
    }
    #printable-bku-report table {
      width: 100% !important;
      border: 1px solid #000000 !important;
      font-size: 10pt !important;
    }
    #printable-bku-report th,
    #printable-bku-report td {
      border: 1px solid #334155 !important;
      padding: 5px 6px !important;
    }
    #printable-bku-report th {
      background-color: #e2e8f0 !important;
      font-weight: 700 !important;
    }
  </style>
</head>
<body>
  <div class="isolated-print-root">${cloned.outerHTML}</div>
</body>
</html>`;

  iframeDoc.open();
  iframeDoc.write(printHtml);
  iframeDoc.close();

  const triggerPrint = () => {
    const win = iframe.contentWindow;
    if (!win) return;

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 500);
    };

    win.onafterprint = cleanup;
    // Fallback cleanup agar iframe tidak tertinggal di DOM
    setTimeout(cleanup, 60000);

    try {
      win.focus();
      win.print();
    } catch (err) {
      console.error('[printElementById] Gagal memicu print iframe:', err);
      cleanup();
      window.print();
    }
  };

  // Tunggu semua gambar (logo Pemkab Paser, foto aset KIB, dll.) selesai dimuat
  const images = Array.from(iframeDoc.images || []);
  if (images.length === 0) {
    setTimeout(triggerPrint, 120);
    return;
  }

  let settled = false;
  let remaining = images.length;
  const doneOne = () => {
    remaining -= 1;
    if (remaining <= 0 && !settled) {
      settled = true;
      setTimeout(triggerPrint, 100);
    }
  };

  images.forEach((img) => {
    if (img.complete) {
      doneOne();
    } else {
      img.addEventListener('load', doneOne, { once: true });
      img.addEventListener('error', doneOne, { once: true });
    }
  });

  // Safety timeout agar tidak pernah hang jika ada gambar lambat/gagal
  setTimeout(() => {
    if (!settled) {
      settled = true;
      triggerPrint();
    }
  }, 2000);
}
