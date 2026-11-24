import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, FileText, CheckCircle2 } from 'lucide-react';
import DokumenRegisterPenutupanKas from './DokumenRegisterPenutupanKas';
import DokumenBeritaAcaraKas from './DokumenBeritaAcaraKas';
import { printElementById, usePrintModalBodyClass } from '../../../utils/printDocument';

export default function ModalCetakPenutupanKas({
  isOpen,
  onClose,
  data = {},
  schoolName = 'SDN 007 LONG IKIS',
  schoolAddress = 'Jln. Teluk Adang, Desa Muara Adang Kecamatan Long Ikis Kode POS 76282',
  initialTab = 'register'
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  usePrintModalBodyClass(isOpen, 'portrait');

  if (!isOpen) return null;

  const handlePrint = () => {
    const title = activeTab === 'register'
      ? 'Register Penutupan Kas'
      : activeTab === 'berita-acara'
        ? 'Berita Acara Pemeriksaan Kas'
        : 'Register Penutupan Kas & Berita Acara';
    printElementById('printable-document', {
      title,
      orientation: 'portrait'
    });
  };

  return createPortal(
    <div className="print-modal-overlay modal-print-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      zIndex: 9999,
      overflowY: 'auto',
      padding: '20px 10px'
    }}>
      {/* Floating Top Control Bar (Hidden on Print) */}
      <div className="no-print" style={{
        width: '100%',
        maxWidth: '850px',
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '10px',
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '16px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
      }}>
        {/* Tab Selection */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'register' ? '#2563eb' : 'rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            1. Register Penutupan Kas
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('berita-acara')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'berita-acara' ? '#2563eb' : 'rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            2. Berita Acara Pemeriksaan Kas
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('all')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'all' ? '#059669' : 'rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Cetak Keduanya (Lengkap)
          </button>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={handlePrint}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 18px',
              fontSize: '12.5px',
              fontWeight: 800,
              background: '#059669',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(5, 150, 105, 0.4)'
            }}
          >
            <Printer size={15} />
            <span>Cetak Dokumen (Ctrl+P)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '7px 12px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#cbd5e1',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            <X size={15} />
            <span>Tutup</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet Container */}
      <div id="printable-document" style={{
        width: '100%',
        maxWidth: '850px',
        backgroundColor: '#ffffff',
        color: '#000000',
        borderRadius: '4px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
        boxSizing: 'border-box'
      }}>
        {(activeTab === 'register' || activeTab === 'all') && (
          <DokumenRegisterPenutupanKas
            data={data}
            schoolName={schoolName}
            schoolAddress={schoolAddress}
          />
        )}

        {(activeTab === 'berita-acara' || activeTab === 'all') && (
          <DokumenBeritaAcaraKas
            data={data}
            schoolName={schoolName}
            schoolAddress={schoolAddress}
          />
        )}
      </div>
    </div>,
    document.body
  );
}
