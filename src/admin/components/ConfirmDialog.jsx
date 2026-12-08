import React from 'react';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';
import AdminModal from './AdminModal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed with this action? This operation cannot be undone.',
  confirmText = 'Yes, Proceed',
  cancelText = 'Cancel',
  type = 'danger', // 'danger' | 'warning' | 'info'
  isLoading = false,
}) {
  let iconBg = '#FEF2F2';
  let iconColor = '#DC2626';
  let confirmBtnBg = '#DC2626';
  let IconComp = AlertTriangle;

  if (type === 'warning') {
    iconBg = '#FFFBEB';
    iconColor = '#D97706';
    confirmBtnBg = '#D97706';
    IconComp = AlertCircle;
  } else if (type === 'info') {
    iconBg = '#EFF6FF';
    iconColor = '#2563EB';
    confirmBtnBg = '#2563EB';
    IconComp = Info;
  }

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="480px"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            style={{
              padding: '9px 16px',
              borderRadius: '9px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13px',
              fontWeight: 600,
              cursor: isLoading ? 'not-allowed' : 'pointer',
            }}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            style={{
              padding: '9px 18px',
              borderRadius: '9px',
              border: 'none',
              backgroundColor: confirmBtnBg,
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 700,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
            }}
          >
            {isLoading ? 'Processing...' : confirmText}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            backgroundColor: iconBg,
            color: iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <IconComp size={24} />
        </div>
        <div>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6', color: '#475569' }}>
            {message}
          </p>
        </div>
      </div>
    </AdminModal>
  );
}
