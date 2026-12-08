import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  AlertTriangle,
  Info,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Filter,
  ShieldAlert,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalNotifications() {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, addNotification } = useHospital();
  const navigate = useNavigate();

  const [filterType, setFilterType] = useState('ALL'); // ALL, unread, high, medium, info

  const filteredNotifs = useMemo(() => {
    return (notifications || []).filter((n) => {
      if (filterType === 'unread') return !n.read;
      if (filterType === 'high') return n.type === 'danger' || n.priority === 'High';
      if (filterType === 'warning') return n.type === 'warning' || n.priority === 'Medium';
      return true;
    });
  }, [notifications, filterType]);

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  const handleActionClick = (notif) => {
    markNotificationAsRead(notif.id);
    if (notif.actionUrl) {
      navigate(notif.actionUrl);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <Bell size={22} />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: '700',
                color: '#0F172A',
                letterSpacing: '-0.02em',
              }}
            >
              Notifications & Critical Alerts
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Real-time emergency admissions, bed occupancy shortages, pending invoices and clinical updates
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsAsRead}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#007A52',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
            }}
          >
            <CheckCheck size={16} /> Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          backgroundColor: '#FFFFFF',
          padding: '10px 16px',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          width: 'fit-content',
        }}
      >
        {[
          { key: 'ALL', label: 'All Alerts' },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'high', label: 'Critical / High Priority' },
          { key: 'warning', label: 'Warnings & Attention' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterType(tab.key)}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: filterType === tab.key ? '#007A52' : 'transparent',
              color: filterType === tab.key ? '#FFFFFF' : '#475569',
              fontSize: '13px',
              fontWeight: filterType === tab.key ? '700' : '500',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredNotifs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '48px',
              textAlign: 'center',
              color: '#94A3B8',
            }}
          >
            <CheckCircle2 size={48} color="#059669" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px', fontSize: '16px', color: '#0F172A' }}>
              All Clear! No alerts to display
            </h3>
            <p style={{ margin: 0, fontSize: '13px' }}>
              There are no pending clinical or administrative notifications in this view.
            </p>
          </div>
        ) : (
          filteredNotifs.map((n) => {
            const isHigh = n.type === 'danger' || n.priority === 'High';
            const isWarning = n.type === 'warning' || n.priority === 'Medium';

            const borderLeftColor = isHigh ? '#DC2626' : isWarning ? '#D97706' : '#007A52';

            return (
              <div
                key={n.id}
                style={{
                  backgroundColor: n.read ? '#FFFFFF' : '#F0FDF4',
                  borderRadius: '14px',
                  border: '1px solid #E2E8F0',
                  borderLeft: `5px solid ${borderLeftColor}`,
                  padding: '18px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                  transition: 'background-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: isHigh ? '#FEF2F2' : isWarning ? '#FFFBEB' : '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isHigh ? '#DC2626' : isWarning ? '#D97706' : '#007A52',
                      flexShrink: 0,
                    }}
                  >
                    {isHigh ? <AlertCircle size={20} /> : isWarning ? <AlertTriangle size={20} /> : <Info size={20} />}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: '700', color: '#0F172A' }}>
                        {n.title}
                      </h4>
                      {!n.read && (
                        <span
                          style={{
                            padding: '2px 6px',
                            borderRadius: '10px',
                            backgroundColor: '#007A52',
                            color: '#FFFFFF',
                            fontSize: '10px',
                            fontWeight: '700',
                          }}
                        >
                          NEW
                        </span>
                      )}
                    </div>

                    <p style={{ margin: '4px 0 6px', fontSize: '13px', color: '#475569' }}>
                      {n.message}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#94A3B8' }}>
                      <Clock size={12} />
                      <span>{n.time || n.timestamp || 'Just now'}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  {!n.read && (
                    <button
                      onClick={() => markNotificationAsRead(n.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#334155',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      Mark Read
                    </button>
                  )}

                  {n.actionUrl && (
                    <button
                      onClick={() => handleActionClick(n)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: '#00684A',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Take Action</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
