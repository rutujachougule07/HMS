import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Building2,
  Bell,
  X,
  LayoutDashboard,
  UserPlus,
  Users,
  DoorOpen,
  HeartPulse,
  Bed,
  Stethoscope,
  UserCheck,
  CalendarClock,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
  User,
  ArrowRight,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalHeader() {
  const { hospitalProfile, notifications, patients = [], doctors = [] } = useHospital();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef(null);

  const hospitalName = hospitalProfile?.name || 'INOCARE Central Multi-Specialty Hospital';
  const hospitalId = hospitalProfile?.id || 'HOSP-001';
  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  // All 16 Hospital Modules searchable by name & keywords
  const hospitalModules = [
    {
      to: '/hospital/dashboard',
      label: 'Dashboard',
      desc: 'Hospital operational summary, KPIs & live status',
      icon: LayoutDashboard,
      keywords: 'dashboard home overview metrics summary main command center',
    },
    {
      to: '/hospital/profile',
      label: 'Hospital Profile',
      desc: 'Hospital identity, accreditation, NABH & facilities',
      icon: Building2,
      keywords: 'hospital profile details nabh jci license facility registration',
    },
    {
      to: '/hospital/patient-registration',
      label: 'Patient Registration',
      desc: 'Register new OPD/IPD patient & assign UHID',
      icon: UserPlus,
      keywords: 'register registration new patient uhid enroll intake opd ipd',
    },
    {
      to: '/hospital/patients',
      label: 'Patient Management',
      desc: 'Active patient directory, demographics & records',
      icon: Users,
      keywords: 'patients patient directory list demographics records history',
    },
    {
      to: '/hospital/admissions',
      label: 'Admission Management',
      desc: 'Inpatient IPD admissions, ward allocation & status',
      icon: DoorOpen,
      keywords: 'admission admissions ipd admit ward inpatient intake',
    },
    {
      to: '/hospital/discharges',
      label: 'Discharge Management',
      desc: 'Discharge summaries, clearance & final bills',
      icon: HeartPulse,
      keywords: 'discharge discharges summary release exit clearance ipd',
    },
    {
      to: '/hospital/beds',
      label: 'Bed Management',
      desc: 'ICU, general ward, private room & bed vacancy',
      icon: Bed,
      keywords: 'bed beds icu ward room vacancy occupancy availability allocation',
    },
    {
      to: '/hospital/doctors',
      label: 'Doctor Management',
      desc: 'Hospital consultants, specialists & duty roster',
      icon: Stethoscope,
      keywords: 'doctors doctor specialists consultants physicians roster opd',
    },
    {
      to: '/hospital/staff',
      label: 'Staff Management',
      desc: 'Nurses, lab technicians, receptionists & shifts',
      icon: UserCheck,
      keywords: 'staff nurses technicians receptionists employees shifts payroll',
    },
    {
      to: '/hospital/appointments',
      label: 'Appointments',
      desc: 'Scheduled OPD visits, tokens & doctor queue',
      icon: CalendarClock,
      keywords: 'appointments appointment schedule opd visit slot queue token',
    },
    {
      to: '/hospital/medical-records',
      label: 'Medical Records',
      desc: 'EMR clinical charts, diagnostic reports & scans',
      icon: FileText,
      keywords: 'medical records emr clinical notes scans diagnosis files',
    },
    {
      to: '/hospital/billing',
      label: 'Billing Management',
      desc: 'Hospital invoices, TPA insurance & payments',
      icon: CreditCard,
      keywords: 'billing invoices bills tpa insurance payments revenue accounts',
    },
    {
      to: '/hospital/reports',
      label: 'Reports & Analytics',
      desc: 'Bed occupancy, revenue analytics & department stats',
      icon: BarChart3,
      keywords: 'reports analytics statistics charts occupancy financial audit',
    },
    {
      to: '/hospital/notifications',
      label: 'Notifications',
      desc: 'Ward alerts, emergency requests & system notices',
      icon: Bell,
      keywords: 'notifications alerts notices warnings updates messages',
    },
    {
      to: '/hospital/settings',
      label: 'Hospital Settings',
      desc: 'System preferences, security & configurations',
      icon: Settings,
      keywords: 'settings preferences security configuration admin setup',
    },
    {
      to: '/hospital/my-profile',
      label: 'My Profile',
      desc: 'Medical director / admin account details',
      icon: User,
      keywords: 'my profile account admin user password credentials',
    },
  ];

  const trimmed = searchQuery.trim().toLowerCase();

  const filteredModules = trimmed
    ? hospitalModules.filter(
        (m) =>
          m.label.toLowerCase().includes(trimmed) ||
          m.desc.toLowerCase().includes(trimmed) ||
          m.keywords.toLowerCase().includes(trimmed)
      )
    : [];

  const filteredPatients = trimmed
    ? patients
        .filter(
          (p) =>
            p.name?.toLowerCase().includes(trimmed) ||
            p.uhid?.toLowerCase().includes(trimmed) ||
            p.phone?.toLowerCase().includes(trimmed)
        )
        .slice(0, 4)
    : [];

  const filteredDoctors = trimmed
    ? doctors
        .filter(
          (d) =>
            d.name?.toLowerCase().includes(trimmed) ||
            d.specialization?.toLowerCase().includes(trimmed) ||
            d.department?.toLowerCase().includes(trimmed)
        )
        .slice(0, 4)
    : [];

  const totalResultsCount = filteredModules.length + filteredPatients.length + filteredDoctors.length;

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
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
    } else if (filteredPatients.length > 0) {
      handleSelectDestination(`/hospital/patients?search=${encodeURIComponent(searchQuery.trim())}`);
    } else if (filteredDoctors.length > 0) {
      handleSelectDestination('/hospital/doctors');
    } else if (searchQuery.trim()) {
      handleSelectDestination(`/hospital/patients?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header
      style={{
        height: '72px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '24px',
        position: 'sticky',
        top: 0,
        zIndex: 900,
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      {/* 1. Left Section: Live Global Search Bar */}
      <div
        ref={searchContainerRef}
        style={{
          flex: '0 1 480px',
          maxWidth: '520px',
          minWidth: '240px',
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
            color="#047857"
            style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }}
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
            placeholder="Search modules, patients, doctors, admissions, beds..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 38px 0 40px',
              borderRadius: '12px',
              border: '1.5px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#0F172A',
              fontSize: '13px',
              fontWeight: 600,
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)',
            }}
            onFocusCapture={(e) => {
              e.target.style.borderColor = '#00684A';
              e.target.style.backgroundColor = '#FFFFFF';
              e.target.style.boxShadow = '0 0 0 3px rgba(0, 104, 74, 0.12)';
            }}
            onBlurCapture={(e) => {
              e.target.style.borderColor = '#E2E8F0';
              e.target.style.backgroundColor = '#F8FAFC';
              e.target.style.boxShadow = 'inset 0 1px 2px rgba(0,0,0,0.02)';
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
                right: '12px',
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
              <X size={15} />
            </button>
          )}
        </form>

        {/* Live Search Dropdown */}
        {isDropdownOpen && trimmed && (
          <div
            style={{
              position: 'absolute',
              top: '48px',
              left: 0,
              right: 0,
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1.5px solid #A7F3D0',
              boxShadow: '0 12px 28px -5px rgba(0, 104, 74, 0.16), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
              zIndex: 950,
              maxHeight: '380px',
              overflowY: 'auto',
              padding: '8px',
            }}
          >
            {totalResultsCount === 0 ? (
              <div style={{ padding: '20px 16px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                No matching modules, patients, or doctors found for &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              <>
                {filteredModules.length > 0 && (
                  <div style={{ marginBottom: filteredPatients.length || filteredDoctors.length ? '8px' : '0' }}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#047857',
                        padding: '6px 10px',
                      }}
                    >
                      Hospital Modules ({filteredModules.length})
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
                              <Icon size={17} color="#047857" />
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
                          <ArrowRight size={15} color="#047857" style={{ flexShrink: 0, marginLeft: '8px' }} />
                        </div>
                      );
                    })}
                  </div>
                )}

                {filteredPatients.length > 0 && (
                  <div style={{ marginBottom: filteredDoctors.length ? '8px' : '0' }}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#0284C7',
                        padding: '6px 10px',
                        borderTop: filteredModules.length > 0 ? '1px solid #F1F5F9' : 'none',
                        marginTop: filteredModules.length > 0 ? '4px' : '0',
                      }}
                    >
                      Patients ({filteredPatients.length})
                    </div>
                    {filteredPatients.map((patient) => (
                      <div
                        key={patient.id || patient.uhid || patient.name}
                        onClick={() => handleSelectDestination(`/hospital/patients?search=${encodeURIComponent(patient.name || '')}`)}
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
                            <Users size={17} color="#0284C7" />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                              {patient.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                              {patient.uhid ? `UHID: ${patient.uhid}` : ''} {patient.phone ? `• ${patient.phone}` : ''}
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

                {filteredDoctors.length > 0 && (
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: '#7C3AED',
                        padding: '6px 10px',
                        borderTop: filteredModules.length > 0 || filteredPatients.length > 0 ? '1px solid #F1F5F9' : 'none',
                        marginTop: filteredModules.length > 0 || filteredPatients.length > 0 ? '4px' : '0',
                      }}
                    >
                      Doctors ({filteredDoctors.length})
                    </div>
                    {filteredDoctors.map((doc) => (
                      <div
                        key={doc.id || doc.name}
                        onClick={() => handleSelectDestination('/hospital/doctors')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '9px 12px',
                          borderRadius: '9px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: '#EDE9FE',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Stethoscope size={17} color="#7C3AED" />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                              {doc.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                              {doc.specialization || doc.department || 'Consultant'}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: '#EDE9FE',
                            color: '#6D28D9',
                          }}
                        >
                          Doctor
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

      {/* 2. Right Section: ONLY Hospital Profile & Bell Icon */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
        {/* Hospital Profile Badge */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/hospital/profile')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/hospital/profile');
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '6px 14px',
            borderRadius: '14px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#ECFDF5';
            e.currentTarget.style.borderColor = '#A7F3D0';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#F8FAFC';
            e.currentTarget.style.borderColor = '#E2E8F0';
          }}
          title="View Hospital Profile"
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#ECFDF5',
              border: '1.5px solid #A7F3D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Building2 size={20} color="#00684A" strokeWidth={2.4} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontSize: '14.5px',
                fontWeight: 850,
                color: '#0F172A',
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              {hospitalName}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 750,
                  color: '#047857',
                  backgroundColor: '#ECFDF5',
                  padding: '1px 7px',
                  borderRadius: '999px',
                  border: '1px solid #A7F3D0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#059669' }}></span>
                {hospitalId} • Main Facility
              </span>
            </div>
          </div>
        </div>

        {/* Notifications Bell Icon Button */}
        <button
          type="button"
          onClick={() => navigate('/hospital/notifications')}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            backgroundColor: '#F8FAFC',
            border: '1.5px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155',
            cursor: 'pointer',
            position: 'relative',
            transition: 'all 0.15s ease',
          }}
          title="Hospital Notifications"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#F1F5F9';
            e.currentTarget.style.borderColor = '#CBD5E1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#F8FAFC';
            e.currentTarget.style.borderColor = '#E2E8F0';
          }}
        >
          <Bell size={19} color="#334155" />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                minWidth: '18px',
                height: '18px',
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
      </div>
    </header>
  );
}
