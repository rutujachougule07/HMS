import React from 'react';
import { useData } from '../context/DataContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toast } = useData();

  if (!toast.visible) return null;

  const icons = {
    success: <CheckCircle2 size={20} color="#10B981" />,
    error: <AlertCircle size={20} color="#EF4444" />,
    info: <Info size={20} color="#3B82F6" />,
  };

  const borders = {
    success: '#10B981',
    error: '#EF4444',
    info: '#3B82F6',
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        background: '#FFFFFF',
        color: '#1E293B',
        padding: '14px 20px',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(13, 71, 161, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderLeft: `5px solid ${borders[toast.type] || '#10B981'}`,
        maxWidth: '420px',
        animation: 'fadeIn 0.2s ease-out',
      }}
    >
      {icons[toast.type] || icons.success}
      <span style={{ fontSize: '14px', fontWeight: 500, flex: 1 }}>{toast.message}</span>
    </div>
  );
}
