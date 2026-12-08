import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Shield,
  UserCheck,
  Building2,
  HeartPulse,
  FlaskConical,
  Pill,
  CalendarClock,
  Ambulance,
  CreditCard,
  BarChart3,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity,
  MessageSquare,
  Globe,
  LayoutTemplate,
  Bell,
  Settings,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '../../context/AuthContext';

export default function AdminSidebar({ isCollapsed, setIsCollapsed }) {
  const {
    adminUser,
    adminLogout,
    hasPermission,
    doctors = [],
    appointments = [],
    hospitals = [],
    inquiries = [],
    labs = [],
    pharmacies = [],
    emergencies = [],
    patients = [],
    payments = [],
    admins = [],
  } = useAdmin();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/admin') ? '/admin' : '/superadmin';

  const todayStr = new Date().toISOString().split('T')[0];

  // Live actionable/pending counters for visual alerts across all sidebar sections
  const newUsersCount = (patients || []).filter(
    (p) => p.status === 'Pending Verification' || p.isNewUser || p.registeredDate === todayStr
  ).length;
  const pendingAdminsCount = (admins || []).filter((a) =>
    (a.status || '').toLowerCase().includes('pending')
  ).length;
  const pendingDoctorsCount = (doctors || []).filter(
    (d) =>
      d.approvalStatus === 'Pending Verification' ||
      d.approvalStatus === 'Pending' ||
      d.accountStatus === 'Pending Verification'
  ).length;
  const pendingHospitalsCount = (hospitals || []).filter((h) =>
    (h.approvalStatus || h.status || '').toLowerCase().includes('pending')
  ).length;
  const newPatientsCount = newUsersCount;
  const pendingLabsCount = (labs || []).filter((l) =>
    (l.approvalStatus || l.status || '').toLowerCase().includes('pending')
  ).length;
  const pendingPharmaciesCount = (pharmacies || []).filter((p) =>
    (p.approvalStatus || p.status || '').toLowerCase().includes('pending')
  ).length;
  const pendingAppointmentsCount = (appointments || []).filter((a) => {
    const s = (a.status || '').toLowerCase();
    return s === 'pending' || s === 'upcoming';
  }).length;
  const activeEmergenciesCount = (emergencies || []).filter((e) => {
    const s = (e.emergencyStatus || e.status || '').toLowerCase();
    return s === 'active' || s === 'new' || s === 'assigned' || s === 'on route';
  }).length;
  const pendingPaymentsCount = (payments || []).filter((p) => {
    const s = (p.status || '').toLowerCase();
    return s.includes('pending') || s === 'failed';
  }).length;
  const newInquiriesCount = (inquiries || []).filter((i) => i.status === 'New').length;

  const navSections = [
    {
      heading: 'Overview',
      items: [
        {
          to: `${basePath}/dashboard`,
          label: 'Dashboard',
          icon: LayoutDashboard,
          module: 'dashboard',
        },
      ],
    },
    {
      heading: 'Administration & Staff',
      items: [
        {
          to: `${basePath}/users`,
          label: 'User Management',
          icon: Users,
          module: 'users',
          badge: newUsersCount > 0 ? newUsersCount : null,
          badgeColor: '#0284C7',
        },
        {
          to: `${basePath}/admin-management`,
          label: 'Admin Management',
          icon: Shield,
          module: 'admin-management',
          badge: pendingAdminsCount > 0 ? pendingAdminsCount : null,
          badgeColor: '#6366F1',
        },
        {
          to: `${basePath}/doctors`,
          label: 'Doctor Management',
          icon: UserCheck,
          module: 'doctors',
          badge: pendingDoctorsCount > 0 ? pendingDoctorsCount : null,
          badgeColor: '#EF4444',
        },
        {
          to: `${basePath}/hospitals`,
          label: 'Hospital Management',
          icon: Building2,
          module: 'hospitals',
          badge: pendingHospitalsCount > 0 ? pendingHospitalsCount : null,
          badgeColor: '#F59E0B',
        },
      ],
    },
    {
      heading: 'Clinical & Operations',
      items: [
        {
          to: `${basePath}/patients`,
          label: 'Patient Management',
          icon: HeartPulse,
          module: 'patients',
          badge: newPatientsCount > 0 ? newPatientsCount : null,
          badgeColor: '#0284C7',
        },
        {
          to: `${basePath}/labs`,
          label: 'Lab Management',
          icon: FlaskConical,
          module: 'labs',
          badge: pendingLabsCount > 0 ? pendingLabsCount : null,
          badgeColor: '#F59E0B',
        },
        {
          to: `${basePath}/pharmacies`,
          label: 'Pharmacy Management',
          icon: Pill,
          module: 'pharmacies',
          badge: pendingPharmaciesCount > 0 ? pendingPharmaciesCount : null,
          badgeColor: '#10B981',
        },
        {
          to: `${basePath}/appointments`,
          label: 'Appointment Management',
          icon: CalendarClock,
          module: 'appointments',
          badge: pendingAppointmentsCount > 0 ? pendingAppointmentsCount : null,
          badgeColor: '#0D47A1',
        },
        {
          to: `${basePath}/emergency`,
          label: 'Emergency Management',
          icon: Ambulance,
          module: 'emergency',
          badge: activeEmergenciesCount > 0 ? activeEmergenciesCount : null,
          badgeColor: '#DC2626',
        },
      ],
    },
    {
      heading: 'Finance & Payments',
      items: [
        {
          to: `${basePath}/payments`,
          label: 'Payment & Transactions',
          icon: CreditCard,
          module: 'payments',
          badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : null,
          badgeColor: '#F59E0B',
        },
      ],
    },
    {
      heading: 'Website & CMS Content',
      items: [
        {
          to: `${basePath}/website-content`,
          label: 'Website CMS & Content',
          icon: LayoutTemplate,
          module: 'website-content',
        },
      ],
    },
    {
      heading: 'Platform & Communication',
      items: [
        {
          to: `${basePath}/cms`,
          label: 'CMS Management',
          icon: FileText,
          module: 'cms',
        },
        {
          to: `${basePath}/inquiries`,
          label: 'Patient Inquiries',
          icon: MessageSquare,
          module: 'inquiries',
          badge: newInquiriesCount > 0 ? newInquiriesCount : null,
          badgeColor: '#EF4444',
        },
      ],
    },
    {
      heading: 'System & Analytics',
      items: [
        {
          to: `${basePath}/reports`,
          label: 'Reports & Analytics',
          icon: BarChart3,
          module: 'reports',
        },
        {
          to: `${basePath}/notifications`,
          label: 'Notifications',
          icon: Bell,
          module: 'notifications',
        },
        {
          to: `${basePath}/roles-permissions`,
          label: 'Roles & Permissions',
          icon: ShieldCheck,
          module: 'roles-permissions',
        },
        {
          to: `${basePath}/settings`,
          label: 'System Settings',
          icon: Settings,
          module: 'settings',
        },
      ],
    },
  ];

  const handleLogout = () => {
    adminLogout();
    if (logout) logout();
    navigate(basePath === '/admin' ? '/admin' : '/superadmin/login', { replace: true });
  };

  return (
    <aside
      style={{
        width: isCollapsed ? '78px' : '270px',
        background: 'linear-gradient(180deg, #02204A 0%, #032A5E 50%, #063A78 100%)',
        color: '#F8FAFC',
        height: '100vh',
        position: 'sticky',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 1000,
        boxShadow: '4px 0 24px rgba(2, 32, 74, 0.35)',
        borderRight: '1px solid #032048',
        flexShrink: 0,
      }}
    >
      {/* Sidebar Branding Header: Official INOCARE 360 Logo Matching Admin Theme */}
      <div
        style={{
          height: isCollapsed ? '70px' : '80px',
          padding: isCollapsed ? '0 16px' : '0 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          backgroundColor: 'transparent',
        }}
      >
        {!isCollapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <img
              src="/inocare-logo-admin.png?v=3"
              alt="INOCARE 360 – A Complete Healthcare Ecosystem"
              style={{
                height: '58px',
                width: 'auto',
                maxWidth: '215px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
        ) : (
          <div
            style={{
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="INOCARE 360° Super Admin"
          >
            <img
              src="/inocare-emblem-admin.png?v=4"
              alt="INOCARE 360"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '6px',
            color: '#93C5FD',
            width: '28px',
            height: '28px',
            display: isCollapsed ? 'none' : 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onMouseOver={(e) => {
            e.currentTarget.style.color = '#FFFFFF';
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.18)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.color = '#93C5FD';
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
          }}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Scrollable Navigation List */}
      <div
        className="admin-sidebar-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: isCollapsed ? '12px 8px' : '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          scrollbarWidth: 'thin',
          scrollbarColor: '#0B4A8F transparent',
        }}
      >
        {navSections.map((sec, secIdx) => {
          // Filter items based on RBAC permissions
          const accessibleItems = sec.items.filter((item) => hasPermission(item.module, 'view'));
          if (accessibleItems.length === 0) return null;

          return (
            <div key={secIdx}>
              {!isCollapsed && (
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    color: '#93C5FD',
                    opacity: 0.9,
                    padding: '0 10px 6px 10px',
                  }}
                >
                  {sec.heading}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {accessibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.to;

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
                        color: isActive ? '#022A5D' : '#E0F2FE',
                        background: isActive
                          ? '#9FD6FF'
                          : 'transparent',
                        fontSize: '14px',
                        fontWeight: isActive ? 800 : 500,
                        cursor: 'pointer',
                        userSelect: 'none',
                        transition: 'all 0.15s ease',
                        boxShadow: isActive ? '0 4px 14px rgba(159, 214, 255, 0.4)' : 'none',
                      }}
                      onMouseOver={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.color = '#FFFFFF';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#E0F2FE';
                        }
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                        <Icon size={18} color={isActive ? '#022A5D' : '#93C5FD'} strokeWidth={isActive ? 2.5 : 2} style={{ flexShrink: 0 }} />
                        {!isCollapsed && <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
                      </div>

                      {!isCollapsed && item.badge && (
                        <span
                          style={{
                            padding: '1.5px 7px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            backgroundColor: isActive ? '#022A5D' : (item.badgeColor || '#EF4444'),
                            color: isActive ? '#FFFFFF' : '#FFFFFF',
                            flexShrink: 0,
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Logout & Footer */}
      <div
        style={{
          padding: isCollapsed ? '14px 8px' : '14px 16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          backgroundColor: 'transparent',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {isCollapsed && (
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            style={{
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#93C5FD',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Expand Sidebar"
          >
            <ChevronRight size={18} />
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'center',
            gap: '8px',
            padding: isCollapsed ? '10px' : '10px 14px',
            borderRadius: '10px',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            color: '#F87171',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s',
            width: '100%',
          }}
          title="Sign Out of Admin"
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
            e.currentTarget.style.borderColor = '#EF4444';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
          }}
        >
          <LogOut size={17} strokeWidth={2.2} />
          {!isCollapsed && <span>Logout Super Admin</span>}
        </button>
      </div>

      {/* Sleek Sidebar Scrollbar Styles */}
      <style>{`
        .admin-sidebar-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-thumb {
          background: #0B4A8F;
          border-radius: 4px;
        }
        .admin-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: #1D4ED8;
        }
      `}</style>
    </aside>
  );
}
