import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useLab } from '../context/LabContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  LayoutDashboard,
  Award,
  FlaskConical,
  DollarSign,
  CalendarCheck,
  TestTube,
  Microscope,
  FileUp,
  FileText,
  CreditCard,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function LabSidebar({ isOpen, onClose, isCollapsed, setIsCollapsed }) {
  const { labProfile, bookings, stats } = useLab();
  const { logout } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const pendingBookingsCount = bookings.filter((b) => b.bookingStatus === 'Pending').length;

  // 10 Core Modules in exact specified order
  const navItems = [
    {
      to: '/lab/dashboard',
      label: lang === 'mr' ? 'मुख्य डॅशबोर्ड' : 'Dashboard Overview',
      icon: LayoutDashboard,
    },
    {
      to: '/lab/profile',
      label: lang === 'mr' ? 'लॅब प्रोफाइल' : 'Lab Profile',
      icon: Award,
    },
    {
      to: '/lab/tests',
      label: lang === 'mr' ? 'टेस्ट व्यवस्थापन' : 'Test Management',
      icon: FlaskConical,
      badge: stats.totalTests > 0 ? stats.totalTests : null,
    },
    {
      to: '/lab/pricing',
      label: lang === 'mr' ? 'टेस्ट किंमत सेट' : 'Test Pricing',
      icon: DollarSign,
    },
    {
      to: '/lab/bookings',
      label: lang === 'mr' ? 'टेस्ट बुकिंग' : 'Test Bookings',
      icon: CalendarCheck,
      badge: pendingBookingsCount > 0 ? pendingBookingsCount : null,
      badgeColor: '#EF4444',
    },
    {
      to: '/lab/samples',
      label: lang === 'mr' ? 'सॅम्पल कलेक्शन' : 'Sample Collection',
      icon: TestTube,
    },
    {
      to: '/lab/processing',
      label: lang === 'mr' ? 'टेस्ट प्रोसेसिंग' : 'Test Processing',
      icon: Microscope,
      badge: stats.pendingTests > 0 ? stats.pendingTests : null,
      badgeColor: '#7C3AED',
    },
    {
      to: '/lab/report-upload',
      label: lang === 'mr' ? 'रिपोर्ट अपलोड' : 'Report Upload',
      icon: FileUp,
    },
    {
      to: '/lab/reports',
      label: lang === 'mr' ? 'रिपोर्ट मॅनेजमेंट' : 'Report Management',
      icon: FileText,
      badge: stats.uploadedReports > 0 ? stats.uploadedReports : null,
      badgeColor: '#059669',
    },
    {
      to: '/lab/payments',
      label: lang === 'mr' ? 'पेमेंट व्यवस्थापन' : 'Payment Management',
      icon: CreditCard,
    },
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
            backgroundColor: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(3px)',
            zIndex: 40,
            display: 'block',
          }}
          className="lg:hidden"
        />
      )}

      {/* Main Sidebar Aside */}
      <aside
        style={{
          width: isCollapsed ? '78px' : '270px',
          backgroundColor: '#FFFFFF',
          borderRight: '1.5px solid #DDD6FE',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 50,
          flexShrink: 0,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s ease-in-out',
          overflow: 'hidden',
        }}
        className={`fixed lg:static top-0 bottom-0 left-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header: Clean Native INOCARE 360 Transparent Logo (Prominent Size, Lab Purple Theme) */}
        <div
          style={{
            height: isCollapsed ? '70px' : '82px',
            padding: isCollapsed ? '0 14px' : '0 16px 0 18px',
            borderBottom: '1px solid #F3F4F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'space-between',
            gap: '10px',
          }}
        >
          {!isCollapsed ? (
            <Link
              to="/lab/dashboard"
              style={{
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                minWidth: 0,
                flex: 1,
              }}
            >
              <img
                src="/inocare-logo-purple.png?v=2"
                alt="INOCARE 360 – A Complete Healthcare Ecosystem"
                style={{
                  height: '56px',
                  width: 'auto',
                  maxWidth: '195px',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </Link>
          ) : (
            <Link
              to="/lab/dashboard"
              style={{
                width: '42px',
                height: '42px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
              }}
              title="INOCARE 360° Lab Portal"
            >
              <img
                src="/inocare-emblem-purple.png?v=3"
                alt="INOCARE 360"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </Link>
          )}

          {!isCollapsed && setIsCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              style={{
                background: '#F5F3FF',
                border: '1px solid #DDD6FE',
                borderRadius: '7px',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#7C3AED',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                flexShrink: 0,
              }}
              title="Collapse Sidebar"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#EDE9FE';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F5F3FF';
              }}
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {/* Navigation Modules (10 modules) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: isCollapsed ? '12px 8px' : '12px 12px 4px 12px',
          }}
          className="custom-scrollbar"
        >
          {!isCollapsed && (
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#9CA3AF',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
                padding: '6px 10px',
              }}
            >
              {lang === 'mr' ? 'प्रयोगशाळा मॉड्यूल्स' : 'LAB MANAGEMENT MODULES'}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'space-between',
                    padding: isCollapsed ? '10px' : '10px 14px',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#FFFFFF' : '#374151',
                    background: isActive
                      ? 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)'
                      : 'transparent',
                    boxShadow: isActive ? '0 4px 12px rgba(124, 58, 237, 0.28)' : 'none',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                  })}
                  onMouseEnter={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.backgroundColor = '#F5F3FF';
                      e.currentTarget.style.color = '#6D28D9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#374151';
                    }
                  }}
                >
                  {({ isActive }) => (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                        <Icon
                          size={18}
                          color={isActive ? '#FFFFFF' : '#7C3AED'}
                          strokeWidth={isActive ? 2.3 : 2}
                          style={{ flexShrink: 0 }}
                        />
                        {!isCollapsed && (
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.label}
                          </span>
                        )}
                      </div>

                      {!isCollapsed && item.badge && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            backgroundColor: isActive ? '#FFFFFF' : '#EDE9FE',
                            color: '#6D28D9',
                            padding: '1.5px 7px',
                            borderRadius: '999px',
                            minWidth: '18px',
                            textAlign: 'center',
                            flexShrink: 0,
                            boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          }}
                        >
                          {item.badge}
                        </span>
                      )}

                      {isCollapsed && item.badge && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '6px',
                            right: '6px',
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: '#EF4444',
                            border: '1.5px solid #FFFFFF',
                          }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions: Public Portal Link & Logout */}
        <div
          style={{
            padding: isCollapsed ? '12px 8px' : '14px',
            borderTop: '1px solid #F3F4F6',
            backgroundColor: '#FAFAFA',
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
                background: '#F5F3FF',
                border: '1px solid #DDD6FE',
                color: '#7C3AED',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                width: '100%',
              }}
              title="Expand Sidebar"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#EDE9FE';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F5F3FF';
              }}
            >
              <ChevronRight size={18} />
            </button>
          )}

          <button
            onClick={handleLogout}
            title={isCollapsed ? (lang === 'mr' ? 'लॉगआउट' : 'Logout Lab Portal') : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: isCollapsed ? '10px' : '10px 14px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#DC2626',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FEE2E2',
              borderRadius: '10px',
              cursor: 'pointer',
              width: '100%',
              transition: 'all 0.15s ease',
            }}
          >
            <LogOut size={17} strokeWidth={2.2} />
            {!isCollapsed && <span>{lang === 'mr' ? 'लॉगआउट' : 'Logout Lab Portal'}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
