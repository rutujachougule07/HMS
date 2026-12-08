import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Home,
  User,
  Users,
  Calendar,
  FileText,
  Pill,
  FlaskConical,
  CreditCard,
  Bell,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose, isCollapsed, setIsCollapsed }) {
  const { logout } = useAuth();
  const { unreadCount } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm(t.logoutConfirmation || 'Are you sure you want to log out of INOCARE 360?')) {
      logout();
      navigate('/login');
    }
  };

  // Exactly matching the 9 items from the user's reference image
  const navItems = [
    { label: t.navDashboard || 'Dashboard', path: '/dashboard', icon: Home },
    { label: t.navProfile || 'My Profile', path: '/dashboard/profile', icon: User },
    { label: t.navDoctors || 'Doctors', path: '/dashboard/doctors', icon: Users },
    { label: t.navAppointments || 'Appointments', path: '/dashboard/appointments', icon: Calendar },
    { label: t.navRecords || 'Medical Records', path: '/dashboard/records', icon: FileText },
    { label: t.navPrescriptions || 'Prescriptions', path: '/dashboard/prescriptions', icon: Pill },
    { label: t.navLabReports || 'Lab Tests & Reports', path: '/dashboard/lab-reports', icon: FlaskConical },
    { label: t.navPayments || 'Payments', path: '/dashboard/payments', icon: CreditCard },
    { label: t.navNotifications || 'Notifications', path: '/dashboard/notifications', icon: Bell, badge: unreadCount },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(7, 24, 56, 0.6)',
            backdropFilter: 'blur(3px)',
            zIndex: 950,
          }}
          className="sidebar-backdrop"
        />
      )}

      {/* Solid Plain Color Sidebar Container */}
      <aside
        style={{
          width: isCollapsed ? '78px' : '270px',
          backgroundColor: '#0D47A1',
          color: '#FFFFFF',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 999,
          boxShadow: '2px 0 10px rgba(0, 0, 0, 0.06)',
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s ease',
          overflow: 'hidden',
        }}
        className={`dashboard-sidebar ${isOpen ? 'open' : ''}`}
      >
        {/* Top Header Logo & Navigation */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Logo Area (Prominently sized, clean, seamlessly padded) */}
          <div
            style={{
              height: isCollapsed ? '70px' : '82px',
              padding: isCollapsed ? '0 14px' : '0 16px 0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
              gap: '10px',
            }}
          >
            {!isCollapsed ? (
              <div style={{ minWidth: 0, flex: 1, display: 'flex', alignItems: 'center' }}>
                <Logo variant="patient" size={56} showTagline={true} />
              </div>
            ) : (
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="INOCARE 360° Patient Portal"
              >
                <Logo variant="patient" iconOnly={true} size={40} />
              </div>
            )}

            {!isCollapsed && setIsCollapsed && (
              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                style={{
                  background: 'rgba(255, 255, 255, 0.14)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  borderRadius: '7px',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                title="Collapse Sidebar"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.24)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.14)';
                }}
              >
                <ChevronLeft size={16} />
              </button>
            )}

            <button
              onClick={onClose}
              className="sidebar-close-btn"
              style={{
                background: 'none',
                border: 'none',
                color: '#CBD5E1',
                cursor: 'pointer',
                display: 'none',
              }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav
            style={{
              padding: isCollapsed ? '12px 8px' : '16px 12px 4px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              maxHeight: 'calc(100vh - 180px)',
              overflowY: 'auto',
            }}
          >
            {!isCollapsed && (
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  color: '#93C5FD',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  padding: '6px 12px 4px 12px',
                }}
              >
                {t.navPatientModules && t.navPatientModules !== 'navPatientModules' ? t.navPatientModules : 'PATIENT MODULES'}
              </div>
            )}

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'space-between',
                    padding: isCollapsed ? '10px' : '10px 14px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: isActive ? 700 : 500,
                    color: '#FFFFFF',
                    background: isActive
                      ? 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)'
                      : 'transparent',
                    border: isActive
                      ? '1px solid rgba(255, 255, 255, 0.4)'
                      : '1px solid transparent',
                    boxShadow: isActive
                      ? '0 4px 14px rgba(2, 132, 199, 0.35)'
                      : 'none',
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                  })}
                  onMouseEnter={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                    <Icon size={18} strokeWidth={2.3} style={{ flexShrink: 0 }} />
                    {!isCollapsed && (
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </span>
                    )}
                  </div>

                  {!isCollapsed && item.badge > 0 && (
                    <span
                      style={{
                        background: '#EF4444',
                        color: '#FFFFFF',
                        borderRadius: '999px',
                        padding: '1.5px 7px',
                        fontSize: '11px',
                        fontWeight: 800,
                        boxShadow: '0 2px 6px rgba(239, 68, 68, 0.35)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        flexShrink: 0,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}

                  {isCollapsed && item.badge > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#EF4444',
                        border: '1.5px solid #0D47A1',
                      }}
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions: Logout Button */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: isCollapsed ? '12px 8px' : '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {/* Expand Button in Collapsed Mode */}
          {isCollapsed && setIsCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                color: '#FFFFFF',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                width: '100%',
              }}
              title="Expand Sidebar"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.24)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.14)';
              }}
            >
              <ChevronRight size={18} />
            </button>
          )}

          <button
            onClick={handleLogout}
            title={isCollapsed ? (t.navLogout || 'Logout') : undefined}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: isCollapsed ? '10px' : '10px 14px',
              borderRadius: '10px',
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.15s ease',
              outline: 'none',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.color = '#DC2626';
              e.currentTarget.style.borderColor = '#FFFFFF';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.color = '#FFFFFF';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }}
          >
            <LogOut size={17} strokeWidth={2.2} />
            {!isCollapsed && <span>{t.navLogout || 'Logout'}</span>}
          </button>
        </div>
      </aside>

      <style>{`
        @media (max-width: 1024px) {
          .dashboard-sidebar {
            transform: translateX(-100%);
          }
          .dashboard-sidebar.open {
            transform: translateX(0);
          }
          .sidebar-close-btn {
            display: block !important;
          }
        }
      `}</style>
    </>
  );
}
