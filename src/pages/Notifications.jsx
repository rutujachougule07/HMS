import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { auth } from '../firebase';
import { hydrateAuthenticatedFromFirestore } from '../services/firestoreSync';
import { Bell, CheckCheck, Calendar, FileText, Pill, HeartPulse, CheckCircle2, TestTube, ShoppingBag } from 'lucide-react';

export default function Notifications() {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    if (auth.currentUser) {
      hydrateAuthenticatedFromFirestore(auth.currentUser).catch(() => {});
    }
  }, []);

  const filtered = notifications.filter((n) => {
    if (filter === 'Unread') return !n.read;
    if (filter === 'Appointments') return n.type === 'appointment';
    if (filter === 'Reports') return n.type === 'report' || n.type === 'lab';
    return true;
  });

  const getIcon = (type) => {
    switch (type) {
      case 'appointment':
        return <Calendar size={20} color="#0D47A1" />;
      case 'report':
        return <FileText size={20} color="#00BFA5" />;
      case 'lab':
        return <TestTube size={20} color="#7C3AED" />;
      case 'prescription':
        return <Pill size={20} color="#43A047" />;
      case 'pharmacy':
        return <ShoppingBag size={20} color="#D97706" />;
      default:
        return <HeartPulse size={20} color="#1976D2" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
            {t.notificationsHeading || 'Notifications & Health Alerts'}
          </h1>
          <p style={{ fontSize: '14px', color: '#64748B' }}>
            {t.notificationsSubtitle || 'Real-time updates regarding your upcoming clinic visits, reports, and medication regimens.'}
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsAsRead}
          className="btn btn-outline-primary"
          style={{ gap: '8px' }}
        >
          <CheckCheck size={18} /> {t.markAllReadBtn || 'Mark All as Read'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="card" style={{ padding: '14px 20px', display: 'flex', gap: '8px' }}>
        {['All', 'Unread', 'Appointments', 'Reports'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 700,
              border: 'none',
              backgroundColor: filter === tab ? '#0D47A1' : '#F1F5F9',
              color: filter === tab ? '#FFFFFF' : '#475569',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ padding: '48px 20px', textAlign: 'center', color: '#64748B' }}>
            <Bell size={40} color="#CBD5E1" style={{ margin: '0 auto 12px auto' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B', marginBottom: '4px' }}>
              {t.noNewNotifications || 'No new notifications at the moment.'}
            </h3>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="card"
              onClick={() => {
                markNotificationAsRead(item.id);
                if (item.link) {
                  const targetTab =
                    item.tab ||
                    (item.type === 'pharmacy'
                      ? 'orders'
                      : item.type === 'prescription'
                      ? 'prescriptions'
                      : undefined);
                  navigate(item.link, targetTab ? { state: { tab: targetTab } } : undefined);
                }
              }}
              style={{
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                backgroundColor: item.read ? '#FFFFFF' : '#F0FDF4',
                borderColor: item.read ? '#E2E8F0' : '#86EFAC',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {getIcon(item.type)}
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B' }}>
                      {item.title}
                    </h4>
                    {!item.read && (
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#43A047' }} />
                    )}
                  </div>
                  <p style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                    {item.description || item.message}
                  </p>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: '#94A3B8', whiteSpace: 'nowrap' }}>
                {item.time}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
