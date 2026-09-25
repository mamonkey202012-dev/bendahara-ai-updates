import React from 'react';
import {
  Layers, Package, Users, Wrench, Landmark, ChevronRight,
  ChevronDown, BookOpen, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

/**
 * Sidebar Navigasi Blok Belanja & Sub-Kategori
 * Mendukung mode minimize / maximize dan pengelompokan menu
 */
export default function LaporanSidebar({
  sidebarMenu = [],
  selectedBlok,
  setSelectedBlok,
  selectedSub,
  setSelectedSub,
  expandedGroups = {},
  toggleGroup,
  isSidebarMinimized,
  setIsSidebarMinimized,
  rekapData,
  onOpenRefModal
}) {
  const getIconForGroup = (id) => {
    switch (id) {
      case 'bhp': return <Package size={17} />;
      case 'bbj': return <Users size={17} />;
      case 'bjj': return <Wrench size={17} />;
      case 'bhm': return <Landmark size={17} />;
      default: return <Layers size={17} />;
    }
  };

  return (
    <aside className="no-print" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: isSidebarMinimized ? '12px 6px' : '14px 10px',
      backdropFilter: 'blur(12px)',
      boxShadow: 'var(--shadow-sm)',
      position: 'sticky',
      top: '80px',
      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      width: isSidebarMinimized ? '60px' : '220px',
      overflow: 'hidden'
    }}>
      {/* Sidebar Header with Minimize / Expand Toggle */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: isSidebarMinimized ? 'center' : 'space-between',
        padding: isSidebarMinimized ? '2px 0 10px 0' : '4px 6px 10px 6px',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '12px'
      }}>
        {!isSidebarMinimized ? (
          <>
            <span style={{
              fontSize: '11px',
              fontWeight: 800,
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase'
            }}>
              BLOK BELANJA
            </span>
            <button
              type="button"
              onClick={() => setIsSidebarMinimized(true)}
              title="Minimize Sidebar (Kecilkan sidebar agar area tabel lebih leluasa)"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                padding: '4px 6px',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.15)';
                e.currentTarget.style.color = '#818cf8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <PanelLeftClose size={14} />
              <span>Lipat</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setIsSidebarMinimized(false)}
            title="Perluas Sidebar (Tampilkan menu lengkap)"
            style={{
              background: 'rgba(99, 102, 241, 0.15)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '6px',
              padding: '6px',
              cursor: 'pointer',
              color: '#818cf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              transition: 'all 0.15s ease'
            }}
          >
            <PanelLeftOpen size={16} />
          </button>
        )}
      </div>

      {/* Nav List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {sidebarMenu.map((group) => {
          const isMainActive = selectedBlok === group.id && (selectedSub === 'all' || !group.subs.length);
          const isGroupPartiallyActive = selectedBlok === group.id;
          const isExpanded = !!expandedGroups[group.id];
          const hasSubs = group.subs && group.subs.length > 0;
          const count = group.id === 'all'
            ? (rekapData?.items?.length || 0)
            : (rekapData?.by_blok?.[group.id]?.count || 0);

          return (
            <div key={group.id} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {/* Main Item Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBlok(group.id);
                    setSelectedSub('all');
                  }}
                  title={isSidebarMinimized ? `${group.title} (${count})` : undefined}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: isSidebarMinimized ? '0' : '10px',
                    justifyContent: isSidebarMinimized ? 'center' : 'flex-start',
                    padding: isSidebarMinimized ? '10px 0' : '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid',
                    borderColor: isMainActive ? group.color : 'transparent',
                    background: isMainActive
                      ? `${group.color}22`
                      : isGroupPartiallyActive
                        ? 'rgba(255, 255, 255, 0.03)'
                        : 'transparent',
                    color: isMainActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: isMainActive ? 700 : 500,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ color: isMainActive ? group.color : 'var(--text-muted)', display: 'flex' }}>
                    {getIconForGroup(group.id)}
                  </span>
                  {!isSidebarMinimized && (
                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {group.title}
                    </span>
                  )}
                  {!isSidebarMinimized && count > 0 && (
                    <span style={{
                      fontSize: '10.5px',
                      padding: '1px 6px',
                      borderRadius: '9999px',
                      background: isMainActive ? `${group.color}33` : 'rgba(255, 255, 255, 0.06)',
                      color: isMainActive ? group.color : 'var(--text-muted)',
                      fontWeight: 700
                    }}>
                      {count}
                    </span>
                  )}
                </button>

                {/* Submenu Expand Chevron */}
                {!isSidebarMinimized && hasSubs && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleGroup(group.id);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      padding: '6px 4px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                )}
              </div>

              {/* Sub-Kategori Menu List */}
              {!isSidebarMinimized && hasSubs && isExpanded && (
                <div style={{
                  paddingLeft: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  marginTop: '2px',
                  borderLeft: '1px dashed var(--border-subtle)',
                  marginLeft: '14px'
                }}>
                  {group.subs.map((sub) => {
                    const isSubActive = selectedBlok === group.id && selectedSub === sub.id;

                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setSelectedBlok(group.id);
                          setSelectedSub(sub.id);
                        }}
                        style={{
                          background: isSubActive ? `${group.color}18` : 'transparent',
                          color: isSubActive ? 'var(--text-primary)' : 'var(--text-muted)',
                          fontWeight: isSubActive ? 700 : 500,
                          fontSize: '11.5px',
                          border: 'none',
                          borderRadius: '4px',
                          padding: '5px 8px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          transition: 'var(--transition)'
                        }}
                      >
                        <span>{sub.label}</span>
                        {isSubActive && <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: group.color }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick trigger box at bottom of sidebar */}
      {!isSidebarMinimized ? (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px dashed var(--border-subtle)',
          fontSize: '11.5px',
          color: 'var(--text-muted)'
        }}>
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
            Memastikan Aturan Pajak?
          </div>
          Gunakan tombol <strong>Master Kode Referensi</strong> di atas untuk mengecek rincian objek &amp; tarif potongan.
        </div>
      ) : (
        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <button
            type="button"
            onClick={onOpenRefModal}
            title="Buka Master Kode Referensi"
            style={{
              width: '100%',
              padding: '8px 0',
              borderRadius: 'var(--radius-sm)',
              border: '1px dashed rgba(99, 102, 241, 0.4)',
              background: 'rgba(99, 102, 241, 0.08)',
              color: '#a5b4fc',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <BookOpen size={16} />
          </button>
        </div>
      )}
    </aside>
  );
}
