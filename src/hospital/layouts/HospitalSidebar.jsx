import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  UserPlus,
  Users,
  DoorOpen,
  LogOut,
  Bed,
  Stethoscope,
  UserCheck,
  CalendarClock,
  FileText,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  User,
  KeyRound,
  Power,
  ChevronLeft,
  ChevronRight,
  Activity,
  HeartPulse,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';

export default function HospitalSidebar({ isCollapsed, setIsCollapsed }) {
  const {
    hospitalAdmin,
    hospitalProfile,
    hospitalLogout,
    admissions,
    appointments,
    notifications,
    beds,
  } = useHospital();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadNotifsCount = (notifications || []).filter((n) => !n.read).length;
  const activeAdmissionsCount = (admissions || []).filter((a) => a.status === 'Admitted').length;
  const availableBedsCount = (beds || []).filter((b) => b.bedStatus === 'Available').length;

  // Comprehensive Hospital Navigation Sections
  const navSections = [
    {
      heading: 'Hospital Overview',
      items: [
        {
          to: '/hospital/dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
        },
        {
          to: '/hospital/profile',
          label: 'Hospital Profile',
          icon: Building2,
        },
      ],
    },
    {
      heading: 'Patient Care & Admissions',
      items: [
        {
          to: '/hospital/patient-registration',
          label: 'Patient Registration',
          icon: UserPlus,
        },
        {
          to: '/hospital/patients',
          label: 'Patient Management',
          icon: Users,
        },
        {
          to: '/hospital/admissions',
          label: 'Admission Management',
          icon: DoorOpen,
          badge: activeAdmissionsCount > 0 ? activeAdmissionsCount : null,
          badgeColor: '#007A52',
        },
        {
          to: '/hospital/discharges',
          label: 'Discharge Management',
          icon: HeartPulse,
        },
        {
          to: '/hospital/beds',
          label: 'Bed Management',
          icon: Bed,
        },
      ],
    },
    {
      heading: 'Clinical & Operations',
      items: [
        {
          to: '/hospital/doctors',
          label: 'Doctor Management',
          icon: Stethoscope,
        },
        {
          to: '/hospital/staff',
          label: 'Staff Management',
          icon: UserCheck,
        },
        {
          to: '/hospital/appointments',
          label: 'Appointments',
          icon: CalendarClock,
        },
        {
          to: '/hospital/medical-records',
          label: 'Medical Records',
          icon: FileText,
        },
        {
          to: '/hospital/billing',
          label: 'Billing Management',
          icon: CreditCard,
        },
      ],
    },
    {
      heading: 'Analytics & Alerts',
      items: [
        {
          to: '/hospital/reports',
          label: 'Reports & Analytics',
          icon: BarChart3,
        },
        {
          to: '/hospital/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadNotifsCount > 0 ? unreadNotifsCount : null,
          badgeColor: '#DC2626',
        },
      ],
    },
    {
      heading: 'Settings & Account',
      items: [
        {
          to: '/hospital/settings',
          label: 'Hospital Settings',
          icon: Settings,
        },
        {
          to: '/hospital/my-profile',
          label: 'My Profile',
          icon: User,
        },
      ],
    },
  ];

  const handleLogout = () => {
    hospitalLogout();
    if (logout) logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      style={{
        width: isCollapsed ? '78px' : '270px',
        background: 'linear-gradient(180deg, #004D34 0%, #005C3F 35%, #00684A 70%, #047857 100%)',
        color: '#FFFFFF',
        height: '100vh',
        position: 'sticky',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 1000,
        boxShadow: '4px 0 25px rgba(0, 77, 52, 0.3)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* Sidebar Hospital Branding Header: Official INOCARE 360 Logo Matching Green Theme */}
      <div
        style={{
          height: isCollapsed ? '70px' : '82px',
          padding: isCollapsed ? '0 16px' : '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
          backgroundColor: 'transparent',
          position: 'relative',
        }}
      >
        {!isCollapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', flex: 1, minWidth: 0 }}>
            <img
              src="/inocare-logo-hospital.png?v=2"
              alt="INOCARE 360 – A Complete Healthcare Ecosystem"
              style={{
                height: '52px',
                width: 'auto',
                maxWidth: '195px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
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
            title="INOCARE 360° Hospital Admin Portal"
          >
            <img
              src="/inocare-emblem-hospital.png?v=3"
              alt="INOCARE 360"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        )}

        {!isCollapsed && setIsCollapsed && (
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              borderRadius: '8px',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              flexShrink: 0,
              marginLeft: '6px',
            }}
            title="Collapse Sidebar"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.24)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
            }}
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Scrollable Navigation Sections */}
      <div
        className="hospital-sidebar-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: isCollapsed ? '12px 8px' : '10px 14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {navSections.map((sec, secIdx) => (
          <div key={secIdx}>
            {!isCollapsed && (
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: '#A7F3D0',
                  letterSpacing: '0.06em',
                  padding: '6px 8px 4px',
                  opacity: 0.95,
                }}
              >
                {sec.heading}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {sec.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.to ||
                  (item.to === '/hospital/dashboard' && location.pathname === '/hospital');

                return (
                  <div
                    key={item.to}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(item.to)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(item.to);
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: isCollapsed ? 'center' : 'space-between',
                      padding: isCollapsed ? '10px' : '10px 14px',
                      borderRadius: '10px',
                      color: isActive ? '#004D34' : 'rgba(255, 255, 255, 0.95)',
                      background: isActive
                        ? 'linear-gradient(180deg, #DCFCE7 0%, #D1FAE5 100%)'
                        : 'transparent',
                      fontSize: '14px',
                      fontWeight: isActive ? 700 : 500,
                      cursor: 'pointer',
                      userSelect: 'none',
                      transition: 'all 0.15s ease',
                      boxShadow: isActive ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none',
                    }}
                    onMouseOver={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.14)';
                        e.currentTarget.style.color = '#FFFFFF';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = 'rgba(255, 255, 255, 0.95)';
                      }
                    }}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCollapsed ? 'center' : 'flex-start',
                        gap: isCollapsed ? 0 : '11px',
                        minWidth: 0,
                        flex: isCollapsed ? 'initial' : 1,
                      }}
                    >
                      <Icon
                        size={18}
                        color={isActive ? '#004D34' : '#FFFFFF'}
                        strokeWidth={isActive ? 2.3 : 2}
                        style={{ flexShrink: 0 }}
                      />
                      {!isCollapsed && (
                        <span
                          style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            fontSize: '14px',
                            fontWeight: isActive ? 700 : 500,
                          }}
                        >
                          {item.label}
                        </span>
                      )}
                    </div>

                    {!isCollapsed && item.badge && (
                      <span
                        style={{
                          padding: '1.5px 7px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 800,
                          backgroundColor: isActive ? '#004D34' : '#FFFFFF',
                          color: isActive ? '#FFFFFF' : '#004D34',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          marginLeft: '8px',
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
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: '#EF4444',
                          border: '1.5px solid #004D34',
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Pinned Bottom Area with Expand Button and Logout */}
      <div
        style={{
          padding: isCollapsed ? '12px 8px' : '14px',
          borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          backgroundColor: 'transparent',
        }}
      >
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
              background: 'rgba(255, 255, 255, 0.12)',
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
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
            }}
          >
            <ChevronRight size={18} />
          </button>
        )}

        <div
          role="button"
          tabIndex={0}
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            width: '100%',
            padding: isCollapsed ? '10px' : '10px 14px',
            borderRadius: '10px',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            backgroundColor: 'rgba(239, 68, 68, 0.14)',
            color: '#FCA5A5',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.25)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.14)';
          }}
          title={isCollapsed ? 'Logout Hospital' : undefined}
        >
          <Power size={17} strokeWidth={2.2} color="#FCA5A5" />
          {!isCollapsed && <span>Logout Hospital</span>}
        </div>
      </div>



      <style>{`
        .hospital-sidebar-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .hospital-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .hospital-sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 4px;
        }
        .hospital-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.4);
        }
      `}</style>
    </aside>
  );
}
