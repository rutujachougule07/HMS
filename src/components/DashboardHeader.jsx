import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  Search,
  Bell,
  ChevronDown,
  User,
  ShieldCheck,
  Calendar,
  FileText,
  LogOut,
  Menu,
  X,
  Stethoscope,
  Pill,
  TestTube,
  Phone,
  Mail,
  Droplets,
  Home,
  CreditCard,
  ArrowRight,
} from 'lucide-react';

export default function DashboardHeader({ onToggleSidebar, onOpenBookingModal }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useData();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const searchContainerRef = useRef(null);

  // Close profile and search dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setSearchDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out of INOCARE 360?')) {
      logout();
      navigate('/login');
    }
  };

  // Searchable patient modules, specialists & clinical services
  const searchableFeatures = [
    {
      name: 'Dashboard',
      category: 'Portal',
      link: '/dashboard',
      icon: Home,
      keywords: 'dashboard home overview portal main quick health summary',
    },
    {
      name: 'My Profile & ABHA Health Account',
      category: 'Profile',
      link: '/dashboard/profile',
      icon: User,
      keywords: 'profile personal abha health id emergency contact account details blood group',
    },
    {
      name: 'Find Doctors & Specialists',
      category: 'Doctors',
      link: '/dashboard/doctors',
      icon: Stethoscope,
      keywords: 'doctors doctor specialists physician cardiologist pediatrician dermatologist orthopedic neurologist gynecologist opd consult',
    },
    {
      name: 'Book Doctor Appointment',
      category: 'Appointments',
      link: '/dashboard/appointments',
      icon: Calendar,
      keywords: 'appointment appointments book schedule visit doctor slot opd token',
    },
    {
      name: 'Medical Records & Scans',
      category: 'Records',
      link: '/dashboard/records',
      icon: FileText,
      keywords: 'records medical history health locker files scans documents clinical summary',
    },
    {
      name: 'Prescriptions & Medicines',
      category: 'Pharmacy',
      link: '/dashboard/prescriptions',
      icon: Pill,
      keywords: 'prescription prescriptions medicines drugs pharmacy pills tablets dosage order rx',
    },
    {
      name: 'Lab Tests & Diagnostic Reports',
      category: 'Diagnostics',
      link: '/dashboard/lab-reports',
      icon: TestTube,
      keywords: 'lab tests reports pathology blood test cbc diagnostic investigation sample results',
    },
    {
      name: 'Payments & Invoices',
      category: 'Finance',
      link: '/dashboard/payments',
      icon: CreditCard,
      keywords: 'payments payment invoices bills receipt transaction fees billing history',
    },
    {
      name: 'Notifications & Alerts',
      category: 'Alerts',
      link: '/dashboard/notifications',
      icon: Bell,
      keywords: 'notifications notification alerts reminders updates messages unread',
    },
  ];

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredFeatures = trimmedQuery
    ? searchableFeatures.filter(
        (f) =>
          f.name.toLowerCase().includes(trimmedQuery) ||
          f.category.toLowerCase().includes(trimmedQuery) ||
          f.keywords.toLowerCase().includes(trimmedQuery)
      )
    : [];

  const handleSelectSearchItem = (link) => {
    navigate(link);
    setSearchQuery('');
    setSearchDropdownOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredFeatures.length > 0) {
      handleSelectSearchItem(filteredFeatures[0].link);
    }
  };

  return (
    <header
      style={{
        height: '82px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        position: 'sticky',
        top: 0,
        zIndex: 850,
        boxShadow: '0 2px 14px rgba(13, 71, 161, 0.04)',
        gap: '24px',
      }}
    >
      {/* ========================================================================= */}
      {/* 1. LEFT SIDE: MOBILE TOGGLE & HEALTHCARE SEARCH BAR */}
      {/* ========================================================================= */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, maxWidth: '580px' }}>
        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: '#1E293B',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '8px',
          }}
          className="header-mobile-toggle"
          title="Toggle Navigation"
        >
          <Menu size={24} />
        </button>

        {/* Search Input Container */}
        <div ref={searchContainerRef} style={{ position: 'relative', width: '100%' }}>
          <form onSubmit={handleSearchSubmit} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search
              size={18}
              color={searchFocused ? '#0D47A1' : '#94A3B8'}
              style={{
                position: 'absolute',
                left: '14px',
                pointerEvents: 'none',
                transition: 'color 0.2s ease',
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchDropdownOpen(true);
              }}
              onFocus={() => {
                setSearchFocused(true);
                if (searchQuery.trim()) setSearchDropdownOpen(true);
              }}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search doctors, appointments, records, lab tests, medicines..."
              style={{
                width: '100%',
                height: '46px',
                padding: '0 40px 0 44px',
                backgroundColor: searchFocused ? '#FFFFFF' : '#F8FAFC',
                border: searchFocused ? '1.5px solid #0D47A1' : '1.5px solid #E2E8F0',
                borderRadius: '14px',
                fontSize: '13.5px',
                color: '#0F172A',
                outline: 'none',
                boxShadow: searchFocused ? '0 0 0 3px rgba(13, 71, 161, 0.1)' : 'none',
                transition: 'all 0.25s ease',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchDropdownOpen(false);
                }}
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                }}
                title="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </form>

          {/* Quick Search Dropdown Results */}
          {searchDropdownOpen && trimmedQuery && (
            <div
              style={{
                position: 'absolute',
                top: '52px',
                left: 0,
                right: 0,
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1.5px solid #E2E8F0',
                boxShadow: '0 16px 36px -4px rgba(13, 71, 161, 0.15)',
                padding: '8px',
                zIndex: 990,
                maxHeight: '360px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              {filteredFeatures.length === 0 ? (
                <div style={{ padding: '18px 14px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                  No matching modules or services found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#64748B',
                      padding: '6px 12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Quick Clinical Navigation ({filteredFeatures.length})
                  </div>
                  {filteredFeatures.map((item, idx) => {
                    const IconComp = item.icon;
                    return (
                      <div
                        key={idx}
                        onClick={() => handleSelectSearchItem(item.link)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          transition: 'background-color 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#EBF3FF',
                              color: '#0D47A1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <IconComp size={16} />
                          </span>
                          <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#1E293B' }}>{item.name}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#0D47A1',
                              backgroundColor: '#EBF3FF',
                              padding: '2px 8px',
                              borderRadius: '6px',
                            }}
                          >
                            {item.category}
                          </span>
                          <ArrowRight size={14} color="#64748B" />
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. RIGHT SIDE: PATIENT PROFILE & NOTIFICATIONS */}
      {/* ========================================================================= */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }} ref={dropdownRef}>
        {/* Patient Profile Card (Interactive Pill) */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '6px 14px 6px 8px',
              borderRadius: '16px',
              border: profileDropdownOpen ? '1.5px solid #0D47A1' : '1.5px solid #E2E8F0',
              backgroundColor: profileDropdownOpen ? '#F8FAFC' : '#FFFFFF',
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F8FAFC';
              e.currentTarget.style.borderColor = '#CBD5E1';
            }}
            onMouseLeave={(e) => {
              if (!profileDropdownOpen) {
                e.currentTarget.style.backgroundColor = '#FFFFFF';
                e.currentTarget.style.borderColor = '#E2E8F0';
              }
            }}
          >
            {/* Avatar with Online Active Status Dot */}
            <div style={{ position: 'relative' }}>
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                alt={user?.fullName || 'Patient Profile'}
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  border: '2px solid #0D47A1',
                  boxShadow: '0 2px 8px rgba(13, 71, 161, 0.18)',
                  display: 'block',
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 0 6px #10B981',
                }}
              />
            </div>

            {/* Profile Info Details */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '15px', fontWeight: 850, color: '#0F172A', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                  {user?.fullName || user?.name || 'PAYAL'}
                </span>
                <span
                  style={{
                    backgroundColor: '#ECFDF5',
                    color: '#059669',
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: '4px',
                    border: '1px solid #A7F3D0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                  }}
                >
                  <ShieldCheck size={10} /> Verified
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600, marginTop: '2px' }}>
                Patient ID: <strong style={{ color: '#0D47A1' }}>{user?.patientId || 'INO-8842-US'}</strong>
              </div>
            </div>

            {/* Dropdown Chevron */}
            <ChevronDown
              size={18}
              color="#64748B"
              style={{
                marginLeft: '4px',
                transform: profileDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.25s ease',
              }}
            />
          </div>

          {/* ========================================================================= */}
          {/* 3. INTERACTIVE PATIENT PROFILE POPOVER / DROPDOWN MENU */}
          {/* ========================================================================= */}
          {profileDropdownOpen && (
            <div
              style={{
                position: 'absolute',
                top: '62px',
                right: 0,
                width: '320px',
                backgroundColor: '#FFFFFF',
                borderRadius: '20px',
                border: '1.5px solid #E2E8F0',
                boxShadow: '0 20px 45px -8px rgba(13, 71, 161, 0.22)',
                padding: '20px',
                zIndex: 999,
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              {/* Profile Card Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingBottom: '14px', borderBottom: '1px solid #F1F5F9' }}>
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                  alt="Patient"
                  style={{ width: '56px', height: '56px', borderRadius: '14px', objectFit: 'cover', border: '2px solid #0D47A1' }}
                />
                <div style={{ overflow: 'hidden' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {user?.fullName || 'PAYAL'}
                  </h4>
                  <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 700 }}>
                    Patient ID: {user?.patientId || 'INO-8842-US'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#059669', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px', fontWeight: 600 }}>
                    <ShieldCheck size={12} /> ABHA Linked Health Account
                  </div>
                </div>
              </div>

              {/* Patient Quick Vitals & Details Strip */}
              <div style={{ backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Droplets size={12} color="#EF4444" /> Blood Group:
                  </span>
                  <strong style={{ backgroundColor: '#FEE2E2', color: '#B91C1C', padding: '1px 6px', borderRadius: '4px' }}>
                    {user?.bloodGroup || 'O+ Positive'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Mail size={12} /> Registered Email:
                  </span>
                  <strong style={{ color: '#0F172A', fontSize: '11px' }}>
                    {user?.email || 'payal@gmail.com'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Phone size={12} /> Registered Phone:
                  </span>
                  <strong style={{ color: '#0F172A' }}>
                    {user?.phone || '+1 (555) 234-5678'}
                  </strong>
                </div>
              </div>

              {/* Quick Links in Dropdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Link
                  to="/dashboard/profile"
                  onClick={() => setProfileDropdownOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#1E293B',
                    textDecoration: 'none',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <User size={16} color="#0D47A1" /> View & Edit Complete Profile
                </Link>

                <Link
                  to="/dashboard/appointments"
                  onClick={() => setProfileDropdownOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#1E293B',
                    textDecoration: 'none',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Calendar size={16} color="#059669" /> My Doctor Appointments
                </Link>

                <Link
                  to="/dashboard/records"
                  onClick={() => setProfileDropdownOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#1E293B',
                    textDecoration: 'none',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <FileText size={16} color="#0284C7" /> Digital Medical Records
                </Link>
              </div>

              {/* Logout Button in Dropdown */}
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px',
                  borderRadius: '12px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FEE2E2',
                  color: '#DC2626',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#DC2626';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#FEF2F2';
                  e.currentTarget.style.color = '#DC2626';
                }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Notification Bell with Badge */}
        <Link
          to="/dashboard/notifications"
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            backgroundColor: '#F8FAFC',
            border: '1.5px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#475569',
            textDecoration: 'none',
            position: 'relative',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#F1F5F9';
            e.currentTarget.style.borderColor = '#CBD5E1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#F8FAFC';
            e.currentTarget.style.borderColor = '#E2E8F0';
          }}
          title="Notifications"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-3px',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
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
        </Link>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .header-mobile-toggle {
            display: block !important;
          }
        }
      `}</style>
    </header>
  );
}
