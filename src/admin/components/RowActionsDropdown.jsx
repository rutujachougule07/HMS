import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

/**
 * Reusable table-row Actions dropdown rendered in a document.body portal
 * so menus are never clipped by DataTable scroll containers.
 */
export default function RowActionsDropdown({
  rowId,
  activeMenu,
  setActiveMenu,
  items = [],
  buttonLabel = 'Actions',
}) {
  const buttonRef = useRef(null);
  const fallbackId = useId();
  const effectiveId = rowId ?? fallbackId;
  const isOpen = Boolean(activeMenu && activeMenu.id != null && activeMenu.id === effectiveId);

  useEffect(() => {
    if (!isOpen) return;
    const closeMenu = () => setActiveMenu(null);
    document.addEventListener('click', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    window.addEventListener('resize', closeMenu);
    return () => {
      document.removeEventListener('click', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
      window.removeEventListener('resize', closeMenu);
    };
  }, [isOpen, setActiveMenu]);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (isOpen) {
      setActiveMenu(null);
      return;
    }
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const estimatedHeight = items.length * 38 + 20;
    const openAbove = rect.bottom + estimatedHeight > window.innerHeight;
    setActiveMenu({
      id: effectiveId,
      style: {
        position: 'fixed',
        right: Math.max(12, window.innerWidth - rect.right),
        ...(openAbove
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 }),
      },
    });
  };

  return (
    <div style={{ display: 'inline-block' }} onClick={(e) => e.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          borderRadius: '8px',
          border: isOpen ? '1.5px solid #0D47A1' : '1px solid #CBD5E1',
          backgroundColor: isOpen ? '#EFF6FF' : '#FFFFFF',
          color: isOpen ? '#0D47A1' : '#334155',
          fontSize: '12.5px',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        }}
      >
        <span>{buttonLabel}</span>
        <ChevronDown
          size={14}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease',
          }}
        />
      </button>

      {isOpen &&
        activeMenu?.style &&
        createPortal(
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              ...activeMenu.style,
              zIndex: 1300,
              minWidth: '185px',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16), 0 4px 10px rgba(15, 23, 42, 0.06)',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            {items.map((item) => {
              const IconComp = item.icon;
              return (
                <React.Fragment key={item.label}>
                  {item.dividerBefore && (
                    <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px 0' }} />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(null);
                      item.onClick();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '9px',
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: item.color,
                      fontSize: '12.5px',
                      fontWeight: 600,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = item.hoverBg;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {IconComp && <IconComp size={14} />}
                    <span>{item.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
