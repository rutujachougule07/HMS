import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  LayoutDashboard,
  UserCheck,
  CalendarClock,
  CalendarCheck2,
  Users,
  Activity,
  FileText,
  ClipboardCheck,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function DoctorSidebar({ isOpen, onClose, isCollapsed, setIsCollapsed }) {
  const { stats } = useDoctor();
  const { logout } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navItems = [
    {
      to: '/doctor/dashboard',
      label: lang === 'mr' ? 'डॅशबोर्ड' : lang === 'hi' ? 'डैशबोर्ड' : 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/doctor/profile',
      label: lang === 'mr' ? 'डॉक्टर प्रोफाइल' : lang === 'hi' ? 'डॉक्टर प्रोफाइल' : 'Doctor Profile',
      icon: UserCheck,
    },
    {
      to: '/doctor/schedule',
      label: lang === 'mr' ? 'वेळापत्रक व्यवस्थापन' : lang === 'hi' ? 'शेड्यूल प्रबंधन' : 'Schedule Management',
      icon: CalendarClock,
    },
    {
      to: '/doctor/appointments',
      label: lang === 'mr' ? 'अपॉइंटमेंट व्यवस्थापन' : lang === 'hi' ? 'अपॉइंटमेंट प्रबंधन' : 'Appointment Management',
      icon: CalendarCheck2,
      badge: stats.pendingAppointments > 0 ? stats.pendingAppointments : null,
    },
    {
      to: '/doctor/patients',
      label: lang === 'mr' ? 'रुग्ण व्यवस्थापन' : lang === 'hi' ? 'मरीज प्रबंधन' : 'Patient Management',
      icon: Users,
    },
    {
      to: '/doctor/medical-history',
      label: lang === 'mr' ? 'वैद्यकीय इतिहास' : lang === 'hi' ? 'मेडिकल हिस्ट्री' : 'Medical History',
      icon: Activity,
    },
    {
      to: '/doctor/prescriptions',
      label: lang === 'mr' ? 'प्रिस्क्रिप्शन व्यवस्थापन' : lang === 'hi' ? 'प्रिस्क्रिप्शन प्रबंधन' : 'Prescription Management',
      icon: FileText,
    },
    {
      to: '/doctor/consultations',
      label: lang === 'mr' ? 'सल्लामसलत नोंदी' : lang === 'hi' ? 'परामर्श रिकॉर्ड्स' : 'Consultation Records',
      icon: ClipboardCheck,
    },
    {
      to: '/doctor/settings',
      label: lang === 'mr' ? 'सेटिंग्ज' : lang === 'hi' ? 'सेटिंग्स' : 'Settings',
      icon: Settings,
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
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1040,
          }}
          className="hide-on-desktop"
        />
      )}

      <aside
        style={{
          width: isCollapsed ? '78px' : '270px',
          minWidth: isCollapsed ? '78px' : '270px',
          background: 'linear-gradient(180deg, #064E54 0%, #075960 45%, #09666D 100%)',
          borderRight: '1px solid #053E43',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '4px 0 24px rgba(6, 78, 84, 0.22)',
          overflow: 'hidden',
          flexShrink: 0,
        }}
        className="doctor-sidebar-desktop"
      >
        {/* Top Section: Scrollable nav */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}
          className="doctor-sidebar-scroll"
        >
          {/* Header Brand: Official INOCARE 360 Logo Matching Teal Sidebar Background */}
          <div
            style={{
              height: isCollapsed ? '70px' : '82px',
              padding: isCollapsed ? '0 14px' : '0 14px 0 16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'space-between',
              gap: '8px',
              flexShrink: 0,
            }}
          >
            {!isCollapsed ? (
              <NavLink
                to="/doctor/dashboard"
                style={{
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  minWidth: 0,
                  flex: 1,
                }}
              >
                <img
                  src="/inocare-logo-doctor-teal.png?v=1"
                  alt="INOCARE 360 – A Complete Healthcare Ecosystem"
                  style={{
                    height: '52px',
                    width: 'auto',
                    maxWidth: '185px',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              </NavLink>
            ) : (
              <NavLink
                to="/doctor/dashboard"
                style={{
                  width: '42px',
                  height: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none',
                }}
                title="INOCARE 360° Doctor Console"
              >
                <img
                  src="/inocare-emblem-doctor.png?v=3"
                  alt="INOCARE 360"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </NavLink>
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
          </div>

          {/* Navigation Links */}
          <div style={{ padding: isCollapsed ? '12px 8px' : '16px 12px 4px 12px', display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            {!isCollapsed && (
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  color: '#99E6EB',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  padding: '6px 12px 4px 12px',
                }}
              >
                {lang === 'mr' ? 'मुख्य मेनू' : lang === 'hi' ? 'मुख्य मेनू' : 'CLINICAL MODULES'}
              </div>
            )}

            {navItems.map((item) => {
              const IconComp = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  title={isCollapsed ? item.label : undefined}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'space-between',
                    padding: isCollapsed ? '10px' : '10px 14px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#075960' : '#E0F5F6',
                    backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                    textDecoration: 'none',
                    boxShadow: isActive ? '0 4px 14px rgba(0, 0, 0, 0.16)' : 'none',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                  })}
                  onMouseEnter={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.14)';
                      e.currentTarget.style.color = '#FFFFFF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#E0F5F6';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                    <IconComp size={18} strokeWidth={2.3} style={{ flexShrink: 0 }} />
                    {!isCollapsed && (
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </span>
                    )}
                  </div>

                  {!isCollapsed && item.badge && (
                    <span
                      style={{
                        padding: '1.5px 7px',
                        borderRadius: '999px',
                        backgroundColor: '#EF4444',
                        color: '#FFFFFF',
                        fontSize: '11px',
                        fontWeight: 800,
                        flexShrink: 0,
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
                        border: '1.5px solid #075960',
                      }}
                    />
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions */}
        <div
          style={{
            padding: isCollapsed ? '12px 8px' : '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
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

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? (lang === 'mr' ? 'लॉगआउट' : lang === 'hi' ? 'लॉगआउट' : 'Logout Doctor') : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              padding: isCollapsed ? '10px' : '10px 14px',
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2F5F5',
              color: '#075960',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F0FDFA';
              e.currentTarget.style.color = '#DC2626';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.color = '#075960';
            }}
          >
            <LogOut size={17} strokeWidth={2.2} />
            {!isCollapsed && <span>{lang === 'mr' ? 'लॉगआउट' : lang === 'hi' ? 'लॉगआउट' : 'Logout Doctor'}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
