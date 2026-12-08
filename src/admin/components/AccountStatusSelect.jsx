import React from 'react';

/**
 * Pill-styled Active / Inactive account status dropdown for Super Admin tables.
 */
export default function AccountStatusSelect({ value = 'Active', onChange }) {
  const lower = String(value || 'Active').toLowerCase();
  const isInactive = lower !== 'active';
  const currentVal = isInactive ? 'Inactive' : 'Active';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
      <select
        aria-label="Account Status"
        value={currentVal}
        onChange={(e) => onChange && onChange(e.target.value)}
        style={{
          minWidth: '110px',
          height: '28px',
          padding: '2px 8px 2px 10px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: 700,
          cursor: 'pointer',
          border: isInactive ? '1.5px solid #CBD5E1' : '1.5px solid #A7F3D0',
          backgroundColor: isInactive ? '#F8FAFC' : '#ECFDF5',
          color: isInactive ? '#475569' : '#059669',
          outline: 'none',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          transition: 'all 0.15s ease',
        }}
      >
        <option value="Active" style={{ color: '#059669', fontWeight: 700 }}>
          ● Active
        </option>
        <option value="Inactive" style={{ color: '#64748B', fontWeight: 700 }}>
          ○ Inactive
        </option>
      </select>
    </div>
  );
}
