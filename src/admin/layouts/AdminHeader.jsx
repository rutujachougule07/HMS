import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Search,
  ChevronDown,
  X,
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
  LayoutTemplate,
  FileText,
  MessageSquare,
  Settings,
  ShieldCheck,
  BarChart3,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '../../context/AuthContext';

export default function AdminHeader() {
  const {
    adminUser,
    adminLogout,
    systemNotifications = [],
    markNotificationRead,
    markAllNotificationsRead,
    doctors = [],
    hospitals = [],
    patients = [],
  } = useAdmin();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/admin') ? '/admin' : '/superadmin';

  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const searchContainerRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadNotifications = systemNotifications.filter((n) => !n.read);
  const unreadCount = unreadNotifications.length;

  const adminName = adminUser?.fullName || adminUser?.name || 'Administrator';
  const adminRole = adminUser?.roleTitle || adminUser?.roleLabel || 'Super Admin';
  const adminAvatar =
    adminUser?.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';

  // 16 Searchable Admin Modules
  const adminModules = [
    {
      to: `${basePath}/dashboard`,
      label: 'Dashboard',
      desc: 'Healthcare platform key metrics, analytics & command center',
      icon: LayoutDashboard,
      keywords: 'dashboard command center overview stats metrics analytics home',
    },
    {
      to: `${basePath}/users`,
      label: 'User Management',
      desc: 'Patient & clinical user directory, profiles & verification',
      icon: Users,
      keywords: 'users user directory accounts patient profiles verification logins',
    },
    {
      to: `${basePath}/admin-management`,
      label: 'Admin Management',
      desc: 'Super admins & staff access, roles & credentials',
      icon: Shield,
      keywords: 'admin staffing rbac roles permissions staff credentials security',
    },
    {
      to: `${basePath}/doctors`,
      label: 'Doctor Management',
      desc: 'Doctor approvals, specialties, hospital ties & licenses',
      icon: UserCheck,
      keywords: 'doctors doctor specialists physicians approvals verification license',
    },
    {
      to: `${basePath}/hospitals`,
      label: 'Hospital Management',
      desc: 'Affiliated hospital branches, facilities, NABH & licenses',
      icon: Building2,
      keywords: 'hospitals hospital branches facilities nabh clinic command centers',
    },
    {
      to: `${basePath}/patients`,
      label: 'Patient Management',
      desc: 'Patient records, medical charts & UHID database',
      icon: HeartPulse,
      keywords: 'patients patient medical records charts uhid admissions history',
    },
    {
      to: `${basePath}/labs`,
      label: 'Lab Management',
      desc: 'Diagnostic centers, pathology tests & lab reports',
      icon: FlaskConical,
      keywords: 'labs laboratory pathology diagnostic tests blood reports scans',
    },
    {
      to: `${basePath}/pharmacies`,
      label: 'Pharmacy Management',
      desc: 'Partner pharmacies, medicine inventory & prescription orders',
      icon: Pill,
      keywords: 'pharmacy pharmacies medicine drugs orders inventory presciption',
    },
    {
      to: `${basePath}/appointments`,
      label: 'Appointment Management',
      desc: 'All-platform OPD consultations, video visits & scheduling',
      icon: CalendarClock,
      keywords: 'appointments appointment bookings visits consultations opd schedule',
    },
    {
      to: `${basePath}/emergency`,
      label: 'Emergency Management',
      desc: 'Emergency SOS requests, ambulance dispatch & GPS telemetry',
      icon: Ambulance,
      keywords: 'emergency ambulance sos trauma dispatch tracking telemetry',
    },
    {
      to: `${basePath}/payments`,
      label: 'Payment & Transactions',
      desc: 'Financial reports, payment gateway transactions & revenue',
      icon: CreditCard,
      keywords: 'payments payment transactions billing invoices revenue refund fees',
    },
    {
      to: `${basePath}/website-content`,
      label: 'Website CMS & Content',
      desc: 'Manage landing page hero, sections, banners & contact info',
      icon: LayoutTemplate,
      keywords: 'website content cms landing hero banner sections about homepage',
    },
    {
      to: `${basePath}/cms`,
      label: 'CMS Management',
      desc: 'Health blogs, disease guides, treatments & educational videos',
      icon: FileText,
      keywords: 'cms articles blogs disease treatment health guides videos media',
    },
    {
      to: `${basePath}/inquiries`,
      label: 'Patient Inquiries',
      desc: 'Incoming contact messages, support tickets & patient inquiries',
      icon: MessageSquare,
      keywords: 'inquiries contact messages support feedback tickets queries leads',
    },
    {
      to: `${basePath}/settings`,
      label: 'System Settings',
      desc: 'Platform preferences, email/SMS gateways & security',
      icon: Settings,
      keywords: 'settings system configuration preferences security api maintenance',
    },
    {
      to: `${basePath}/roles-permissions`,
      label: 'Roles & Permissions',
      desc: 'Access control lists, module permissions & RBAC matrix',
      icon: ShieldCheck,
      keywords: 'roles permissions access control rbac authorization privileges',
    },
    {
      to: `${basePath}/reports`,
      label: 'Reports & Analytics',
      desc: 'Exportable clinical audits, financial statements & metrics',
      icon: BarChart3,
      keywords: 'reports analytics export audits data performance stats excel pdf',
    },
  ];

  // Filter modules, doctors, and hospitals live
  const trimmed = searchQuery.trim().toLowerCase();

  const filteredModules = trimmed
    ? adminModules.filter(
        (m) =>
          m.label.toLowerCase().includes(trimmed) ||
          m.desc.toLowerCase().includes(trimmed) ||
          m.keywords.toLowerCase().includes(trimmed)
      )
    : [];

  const filteredDoctors = trimmed
    ? doctors
        .filter(
          (d) =>
            d.name?.toLowerCase().includes(trimmed) ||
            d.specialty?.toLowerCase().includes(trimmed) ||
            d.hospital?.toLowerCase().includes(trimmed) ||
            d.email?.toLowerCase().includes(trimmed)
        )
        .slice(0, 3)
    : [];

  const filteredHospitals = trimmed
    ? hospitals
        .filter(
          (h) =>
            h.name?.toLowerCase().includes(trimmed) ||
            h.city?.toLowerCase().includes(trimmed) ||
            h.type?.toLowerCase().includes(trimmed)
        )
        .slice(0, 3)
    : [];

  const filteredPatients = trimmed
    ? patients
        .filter(
          (p) =>
            p.name?.toLowerCase().includes(trimmed) ||
            p.phone?.toLowerCase().includes(trimmed) ||
            p.uhid?.toLowerCase().includes(trimmed)
        )
        .slice(0, 3)
    : [];

  const totalResults =
    filteredModules.length + filteredDoctors.length + filteredHospitals.length + filteredPatients.length;

  // Handle outside clicks to close dropdowns
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectDestination = (to) => {
    navigate(to);
    setSearchQuery('');
    setIsDropdownOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredModules.length > 0) {
      handleSelectDestination(filteredModules[0].to);
    } else if (filteredDoctors.length > 0) {
      handleSelectDestination(`${basePath}/doctors`);
    } else if (filteredHospitals.length > 0) {
      handleSelectDestination(`${basePath}/hospitals`);
    } else if (filteredPatients.length > 0) {
      handleSelectDestination(`${basePath}/patients`);
    }
  };

  const handleLogout = () => {
    adminLogout();
    if (logout) logout();
    navigate(basePath === '/admin' ? '/admin' : '/superadmin/login', { replace: true });
  };

  return (
    <header
      style={{
        height: '70px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 900,
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        gap: '20px',
      }}
    >
      {/* 1. Left: Live Global Admin Search Bar */}
      <div
        ref={searchContainerRef}
        style={{
          flex: '0 1 520px',
          maxWidth: '560px',
          minWidth: '220px',
          position: 'relative',
        }}
      >
        <form
          onSubmit={handleSearchSubmit}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Search
            size={17}
            color="#0284C7"
            style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            onFocus={() => {
              if (searchQuery.trim()) setIsDropdownOpen(true);
            }}
            placeholder="Search modules, doctors, hospitals, patients..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 40px 0 44px',
              borderRadius: '999px',
              border: '1.5px solid #BAE6FD',
              backgroundColor: '#F0F9FF',
              color: '#0F172A',
              fontSize: '13.5px',
              fontWeight: 500,
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: 'inset 0 1px 2px rgba(2, 132, 199, 0.04)',
            }}
            onFocusCapture={(e) => {
              e.target.style.borderColor = '#0284C7';
              e.target.style.backgroundColor = '#FFFFFF';
              e.target.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.15)';
            }}
            onBlurCapture={(e) => {
              e.target.style.borderColor = '#BAE6FD';
              e.target.style.backgroundColor = '#F0F9FF';
              e.target.style.boxShadow = 'inset 0 1px 2px rgba(2, 132, 199, 0.04)';
            }}
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setIsDropdownOpen(false);
              }}
              style={{
                position: 'absolute',
                right: '14px',
                background: 'none',
                border: 'none',
                padding: '2px',
                cursor: 'pointer',
                color: '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
              }}
              title="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </form>

        {/* Live Search Results Dropdown */}
        {isDropdownOpen && searchQuery.trim() && (
          <div
            style={{
              position: 'absolute',
              top: '48px',
              left: 0,
              right: 0,
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1.5px solid #BAE6FD',
              boxShadow: '0 14px 30px -5px rgba(2, 132, 199, 0.18), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
              zIndex: 950,
              maxHeight: '400px',
              overflowY: 'auto',
              padding: '8px',
            }}
          >
            {totalResults === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                No matching admin modules, doctors or hospitals found for &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              <>
                {/* 1. Admin Modules */}
                {filteredModules.length > 0 && (
                  <div style={{ marginBottom: (filteredDoctors.length || filteredHospitals.length || filteredPatients.length) ? '8px' : '0' }}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#0369A1',
                        padding: '6px 10px',
                      }}
                    >
                      Admin Modules ({filteredModules.length})
                    </div>
                    {filteredModules.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.to}
                          onClick={() => handleSelectDestination(item.to)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '9px 12px',
                            borderRadius: '9px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0F9FF')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                            <div
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                backgroundColor: '#E0F2FE',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <Icon size={17} color="#0284C7" />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                                {item.label}
                              </div>
                              <div
                                style={{
                                  fontSize: '11.5px',
                                  color: '#64748B',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {item.desc}
                              </div>
                            </div>
                          </div>
                          <ArrowRight size={15} color="#0284C7" style={{ flexShrink: 0, marginLeft: '8px' }} />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 2. Doctors */}
                {filteredDoctors.length > 0 && (
                  <div style={{ marginBottom: (filteredHospitals.length || filteredPatients.length) ? '8px' : '0' }}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#059669',
                        padding: '6px 10px',
                        borderTop: filteredModules.length > 0 ? '1px solid #F1F5F9' : 'none',
                        marginTop: filteredModules.length > 0 ? '4px' : '0',
                      }}
                    >
                      Doctors ({filteredDoctors.length})
                    </div>
                    {filteredDoctors.map((doc) => (
                      <div
                        key={doc.id || doc.name}
                        onClick={() => handleSelectDestination('/superadmin/doctors')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '9px 12px',
                          borderRadius: '9px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ECFDF5')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#D1FAE5',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <UserCheck size={17} color="#059669" />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                              {doc.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                              {doc.specialty || 'Specialist'} • {doc.hospital || 'Hospital'}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: '#D1FAE5',
                            color: '#065F46',
                          }}
                        >
                          Doctor
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. Hospitals */}
                {filteredHospitals.length > 0 && (
                  <div style={{ marginBottom: filteredPatients.length ? '8px' : '0' }}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#D97706',
                        padding: '6px 10px',
                        borderTop: (filteredModules.length > 0 || filteredDoctors.length > 0) ? '1px solid #F1F5F9' : 'none',
                        marginTop: (filteredModules.length > 0 || filteredDoctors.length > 0) ? '4px' : '0',
                      }}
                    >
                      Hospitals ({filteredHospitals.length})
                    </div>
                    {filteredHospitals.map((hosp) => (
                      <div
                        key={hosp.id || hosp.name}
                        onClick={() => handleSelectDestination('/superadmin/hospitals')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '9px 12px',
                          borderRadius: '9px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FFFBEB')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#FEF3C7',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Building2 size={17} color="#D97706" />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                              {hosp.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                              {hosp.city || 'Facility'} • {hosp.type || 'Hospital'}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: '#FEF3C7',
                            color: '#92400E',
                          }}
                        >
                          Hospital
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. Patients */}
                {filteredPatients.length > 0 && (
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#0284C7',
                        padding: '6px 10px',
                        borderTop: (filteredModules.length > 0 || filteredDoctors.length > 0 || filteredHospitals.length > 0) ? '1px solid #F1F5F9' : 'none',
                        marginTop: (filteredModules.length > 0 || filteredDoctors.length > 0 || filteredHospitals.length > 0) ? '4px' : '0',
                      }}
                    >
                      Patients ({filteredPatients.length})
                    </div>
                    {filteredPatients.map((pat) => (
                      <div
                        key={pat.id || pat.uhid || pat.name}
                        onClick={() => handleSelectDestination('/superadmin/patients')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '9px 12px',
                          borderRadius: '9px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0F9FF')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#E0F2FE',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <HeartPulse size={17} color="#0284C7" />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                              {pat.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                              {pat.uhid ? `UHID: ${pat.uhid}` : ''} {pat.phone ? `• ${pat.phone}` : ''}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: '#E0F2FE',
                            color: '#0369A1',
                          }}
                        >
                          Patient
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* 2. Right: Admin Profile first, Bell Icon second (INOCARE 360 removed) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Admin Profile Pill */}
        <div ref={profileRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setProfileDropdownOpen(!profileDropdownOpen);
              setNotificationsOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '4px 14px 4px 6px',
              borderRadius: '999px',
              border: '1.5px solid #BAE6FD',
              backgroundColor: '#F0F9FF',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 3px rgba(2, 132, 199, 0.08)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#E0F2FE';
              e.currentTarget.style.borderColor = '#7DD3FC';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F0F9FF';
              e.currentTarget.style.borderColor = '#BAE6FD';
            }}
          >
            <img
              src={adminAvatar}
              alt={adminName}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid #0284C7',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                {adminName}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#0369A1',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                }}
              >
                {adminRole}
              </span>
            </div>
            <ChevronDown size={14} color="#0284C7" style={{ marginLeft: '2px' }} />
          </button>

          {/* Profile Dropdown Popover */}
          {profileDropdownOpen && (
            <div
              style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                boxShadow: '0 12px 32px rgba(15, 23, 42, 0.15)',
                border: '1.5px solid #BAE6FD',
                width: '230px',
                padding: '8px',
                zIndex: 1000,
              }}
            >
              <div style={{ padding: '8px 10px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                  {adminName}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  {adminUser?.email || 'admin@inocare360.com'}
                </div>
              </div>

              <div style={{ padding: '4px 0' }}>
                <Link
                  to={`${basePath}/settings`}
                  onClick={() => setProfileDropdownOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    color: '#334155',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: 500,
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0F9FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Settings size={15} color="#0284C7" />
                  <span>System Settings</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#DC2626',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <LogOut size={15} color="#DC2626" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notifications Bell Icon Button */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileDropdownOpen(false);
            }}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#F0F9FF',
              border: '1.5px solid #BAE6FD',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              transition: 'all 0.15s ease',
              color: '#0284C7',
            }}
            title="System notifications"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#E0F2FE';
              e.currentTarget.style.borderColor = '#7DD3FC';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F0F9FF';
              e.currentTarget.style.borderColor = '#BAE6FD';
            }}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  minWidth: '17px',
                  height: '17px',
                  padding: '0 4px',
                  borderRadius: '999px',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #FFFFFF',
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Popover */}
          {notificationsOpen && (
            <div
              style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                boxShadow: '0 12px 32px rgba(15, 23, 42, 0.15)',
                border: '1.5px solid #BAE6FD',
                width: '320px',
                maxHeight: '400px',
                overflowY: 'auto',
                zIndex: 1000,
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                  System Notifications
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                    {unreadCount} unread
                  </span>
                  {unreadCount > 0 && markAllNotificationsRead && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead()}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#0284C7',
                        cursor: 'pointer',
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
              </div>

              <div>
                {systemNotifications.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>
                    No system notifications.
                  </div>
                ) : (
                  systemNotifications.slice(0, 8).map((notif) => {
                    const resolveSuperAdminLink = (rawLink) => {
                      if (!rawLink) return null;
                      const map = {
                        '/admin/pharmacy-management': `${basePath}/pharmacies`,
                        '/admin/lab-management': `${basePath}/labs`,
                        '/admin/doctor-management': `${basePath}/doctors`,
                        '/admin/hospital-management': `${basePath}/hospitals`,
                        '/admin/patient-management': `${basePath}/patients`,
                        '/admin/appointment-management': `${basePath}/appointments`,
                        '/admin/emergency-management': `${basePath}/emergency`,
                        '/admin/payments': `${basePath}/payments`,
                        '/admin/support': `${basePath}/inquiries`,
                      };
                      if (map[rawLink]) return map[rawLink];
                      if (basePath === '/admin' && rawLink.startsWith('/superadmin/')) {
                        return rawLink.replace('/superadmin/', '/admin/');
                      }
                      if (basePath === '/superadmin' && rawLink.startsWith('/admin/')) {
                        return rawLink.replace('/admin/', '/superadmin/');
                      }
                      return rawLink;
                    };
                    const targetRoute = resolveSuperAdminLink(notif.link);
                    return (
                      <div
                        key={notif.id}
                        onClick={() => {
                          if (!notif.read && markNotificationRead) markNotificationRead(notif.id);
                          if (targetRoute) {
                            setNotificationsOpen(false);
                            navigate(targetRoute);
                          }
                        }}
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #F8FAFC',
                          backgroundColor: notif.read ? '#FFFFFF' : '#F0F9FF',
                          fontSize: '12px',
                          cursor: targetRoute ? 'pointer' : 'default',
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                          {notif.title}
                        </div>
                        <div style={{ color: '#475569', lineHeight: '1.4' }}>{notif.message}</div>
                        <div style={{ color: '#94A3B8', fontSize: '11px', marginTop: '4px' }}>
                          {notif.date || notif.time || 'Just now'}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div style={{ padding: '10px 16px', textAlign: 'center', backgroundColor: '#FAFCFF', borderTop: '1px solid #F1F5F9' }}>
                <Link
                  to={`${basePath}/notifications`}
                  onClick={() => setNotificationsOpen(false)}
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0284C7',
                    textDecoration: 'none',
                  }}
                >
                  Manage all notifications →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
