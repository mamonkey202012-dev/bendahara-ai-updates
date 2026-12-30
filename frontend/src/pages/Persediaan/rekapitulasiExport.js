/**
 * Helper Export XLSX untuk sheet "REKAPITULASI PERSEDIAAN" (14 Kolom Bernomor 1–14).
 * Memanggil endpoint backend openpyxl agar file .xlsx memiliki merge header, warna,
 * border, format Rupiah accounting, dan page setup A4 Landscape siap arsip.
 */
export async function exportRekapitulasiPersediaanXlsx({
  rekapData,
  schoolName = 'SD NEGERI 007 LONG IKIS',
  skpd = 'SD Negeri 007 Long Ikis',
  kabKota = 'Kab. Paser',
  provinsi = 'Kalimantan Timur'
}) {
  if (!rekapData || !Array.isArray(rekapData.groups)) {
    throw new Error('Data rekapitulasi belum siap diekspor.');
  }

  const slug = rekapData.periodMeta?.fileSlug || '2026';
  const fileName = `REKAPITULASI_PERSEDIAAN_${slug}.xlsx`;

  const res = await fetch('/api/laporan/persediaan/rekapitulasi/export-xlsx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      school_name: schoolName,
      skpd,
      kab_kota: kabKota,
      provinsi,
      period_title: rekapData.periodMeta?.periodTitle || '',
      saldo_label: rekapData.periodMeta?.saldoLabel || 'Saldo Awal',
      active_label: rekapData.periodMeta?.activeLabel || 'Periode Aktif',
      file_name: fileName,
      groups: rekapData.groups,
      grand_total: rekapData.grandTotal
    })
  });

  if (!res.ok) {
    let errText = `HTTP ${res.status}`;
    try {
      const json = await res.json();
      errText = json.error || errText;
    } catch {
      // ignore non-json
    }
    throw new Error(`Gagal mengekspor XLSX: ${errText}`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { success: true, fileName };
}
