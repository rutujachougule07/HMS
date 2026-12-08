import React from 'react';

export default function StatusBadge({ status, size = 'md' }) {
  if (!status) return null;

  const normalized = String(status).toLowerCase().trim();

  let bg = '#F1F5F9';
  let color = '#475569';
  let border = '#E2E8F0';
  let dot = '#94A3B8';

  if (['approved', 'active', 'completed', 'paid', 'success', 'published', 'in stock', 'verified'].includes(normalized)) {
    bg = '#ECFDF5';
    color = '#065F46';
    border = '#A7F3D0';
    dot = '#10B981';
  } else if (['pending', 'pending verification', 'pending review', 'processing', 'low stock'].includes(normalized)) {
    bg = '#FFFBEB';
    color = '#92400E';
    border = '#FDE68A';
    dot = '#F59E0B';
  } else if (['rejected', 'inactive', 'cancelled', 'failed', 'blocked', 'suspended', 'out of stock'].includes(normalized)) {
    bg = '#FEF2F2';
    color = '#991B1B';
    border = '#FECACA';
    dot = '#EF4444';
  } else if (['draft', 'unassigned', 'refunded'].includes(normalized)) {
    bg = '#F8FAFC';
    color = '#64748B';
    border = '#CBD5E1';
    dot = '#94A3B8';
  } else if (['super admin', 'urgent', 'critical'].includes(normalized)) {
    bg = '#EFF6FF';
    color = '#1E40AF';
    border = '#BFDBFE';
    dot = '#3B82F6';
  } else if (['hospital admin', 'lab admin', 'pharmacy admin', 'content admin', 'support admin'].includes(normalized)) {
    bg = '#F5F3FF';
    color = '#5B21B6';
    border = '#DDD6FE';
    dot = '#8B5CF6';
  }

  const padding = size === 'sm' ? '2px 8px' : '4px 10px';
  const fontSize = size === 'sm' ? '11px' : '12px';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding,
        borderRadius: '9999px',
        backgroundColor: bg,
        color,
        border: `1px solid ${border}`,
        fontSize,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        letterSpacing: '0.2px',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: dot,
          flexShrink: 0,
        }}
      />
      {status}
    </span>
  );
}
