import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Bell,
  X,
  LayoutDashboard,
  User,
  Clock,
  CalendarCheck,
  Users,
  Activity,
  FileText,
  ClipboardList,
  Settings,
  ArrowRight,
} from 'lucide-react';

export default function DoctorHeader() {
  const { currentDoctor, patients = [], appointments = [], stats = {} } = useDoctor();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef(null);

  const doctorDisplayName = currentDoctor?.name || user?.name || 'Dr. Rahul Patil';
  const doctorAvatar = currentDoctor?.image || user?.avatar || '/hero-doctor.jpg';
  const pendingCount = stats.pendingAppointments || appointments.filter((a) => a.status === 'Pending').length;

  // 9 Doctor Clinical Modules
  const doctorModules = [
    {
      to: '/doctor/dashboard',
      label: 'Dashboard',
      desc: 'Clinical overview, today appointments & OPD metrics',
      icon: LayoutDashboard,
      keywords: 'dashboard overview home opd stats analytics clinical metrics main',
    },
    {
      to: '/doctor/profile',
      label: 'Doctor Profile',
      desc: 'Specialization, qualification, hospital & fee details',
      icon: User,
      keywords: 'profile doctor details qualification degree experience fee specialization bio doctor-profile',
    },
    {
      to: '/doctor/schedule',
      label: 'Schedule Management',
      desc: 'OPD working days, slots timing & availability',
      icon: Clock,
      keywords: 'schedule timing slots opd hours available working days shifts roster',
    },
    {
      to: '/doctor/appointments',
      label: 'Appointment Management',
      desc: 'Patient appointment bookings, queue & status',
      icon: CalendarCheck,
      keywords: 'appointments appointment bookings schedule visit patient queue status pending consultation',
    },
    {
      to: '/doctor/patients',
      label: 'Patient Management',
      desc: 'Registered patient directory & consultation history',
      icon: Users,
      keywords: 'patients patient directory records list profile history active uhid',
    },
    {
      to: '/doctor/medical-history',
      label: 'Medical History',
      desc: 'Patient diagnoses, past treatments & clinical timeline',
      icon: Activity,
      keywords: 'medical history diagnoses treatment timeline past conditions clinical notes allergy surgery',
    },
    {
      to: '/doctor/prescriptions',
      label: 'Prescription Management',
      desc: 'Create e-prescriptions, medications & dosage instructions',
      icon: FileText,
      keywords: 'prescription prescriptions rx medicines drugs dosage instructions create generate rx-pad',
    },
    {
      to: '/doctor/consultations',
      label: 'Consultation Records',
      desc: 'Clinical consultation notes, vitals & case reports',
      icon: ClipboardList,
      keywords: 'consultations consultation notes records vitals examination diagnosis reports summaries',
    },
    {
      to: '/doctor/settings',
      label: 'Settings',
      desc: 'Account preferences, security, notifications & password',
      icon: Settings,
      keywords: 'settings preferences account password security notification configuration',
    },
  ];

  // Live filtered results (Modules, Patients, and Appointments)
  const trimmed = searchQuery.trim().toLowerCase();

  const filteredModules = trimmed
    ? doctorModules.filter(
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
            p.phone?.toLowerCase().includes(trimmed) ||
            p.uhid?.toLowerCase().includes(trimmed) ||
            p.email?.toLowerCase().includes(trimmed)
        )
        .slice(0, 4)
    : [];

  const filteredAppointments = trimmed
    ? appointments
        .filter(
          (a) =>
            a.patientName?.toLowerCase().includes(trimmed) ||
            a.time?.toLowerCase().includes(trimmed) ||
            a.status?.toLowerCase().includes(trimmed) ||
            a.type?.toLowerCase().includes(trimmed) ||
            a.reason?.toLowerCase().includes(trimmed)
        )
        .slice(0, 4)
    : [];

  const totalResultsCount = filteredModules.length + filteredPatients.length + filteredAppointments.length;

  // Close dropdown on outside click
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
      handleSelectDestination('/doctor/patients');
    } else if (filteredAppointments.length > 0) {
      handleSelectDestination('/doctor/appointments');
    }
  };

  return (
    <header
      style={{
        height: '70px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 900,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        gap: '16px',
      }}
    >
      {/* 1. Left: Live Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', flex: '0 1 480px', minWidth: '220px' }}>
        {/* Live Search Container */}
        <div
          ref={searchContainerRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '460px',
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
              color="#0B646B"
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
              placeholder="Search modules, patients, appointments..."
              style={{
                width: '100%',
                height: '42px',
                padding: '0 38px 0 44px',
                borderRadius: '999px',
                border: '1.5px solid #CFEBEE',
                backgroundColor: '#F0FAFA',
                color: '#0F172A',
                fontSize: '13.5px',
                fontWeight: 500,
                outline: 'none',
                transition: 'all 0.2s ease',
                boxShadow: 'inset 0 1px 2px rgba(11, 100, 107, 0.04)',
              }}
              onFocusCapture={(e) => {
                e.target.style.borderColor = '#0B646B';
                e.target.style.backgroundColor = '#FFFFFF';
                e.target.style.boxShadow = '0 0 0 3px rgba(11, 100, 107, 0.14)';
              }}
              onBlurCapture={(e) => {
                e.target.style.borderColor = '#CFEBEE';
                e.target.style.backgroundColor = '#F0FAFA';
                e.target.style.boxShadow = 'inset 0 1px 2px rgba(11, 100, 107, 0.04)';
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
                border: '1.5px solid #9FDCE0',
                boxShadow: '0 12px 28px -5px rgba(11, 100, 107, 0.18), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
                zIndex: 950,
                maxHeight: '380px',
                overflowY: 'auto',
                padding: '8px',
              }}
            >
              {totalResultsCount === 0 ? (
                <div style={{ padding: '20px 16px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                  No matching clinical modules, patients or appointments found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <>
                  {/* Matching Clinical Modules */}
                  {filteredModules.length > 0 && (
                    <div style={{ marginBottom: filteredPatients.length || filteredAppointments.length ? '8px' : '0' }}>
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.6px',
                          color: '#075960',
                          padding: '6px 10px',
                        }}
                      >
                        Clinical Modules ({filteredModules.length})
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
                              backgroundColor: 'transparent',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#ECF9F9';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                              <div
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  backgroundColor: '#DFF3F4',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <Icon size={17} color="#0B646B" />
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
                            <ArrowRight size={15} color="#0B646B" style={{ flexShrink: 0, marginLeft: '8px' }} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Matching Patients */}
                  {filteredPatients.length > 0 && (
                    <div style={{ marginBottom: filteredAppointments.length ? '8px' : '0' }}>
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
                        Patients ({filteredPatients.length})
                      </div>
                      {filteredPatients.map((patient) => (
                        <div
                          key={patient.id || patient.uhid || patient.name}
                          onClick={() => handleSelectDestination('/doctor/patients')}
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
                              <Users size={17} color="#059669" />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                                {patient.name}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                                {patient.uhid ? `UHID: ${patient.uhid}` : ''}{' '}
                                {patient.phone ? `• ${patient.phone}` : ''}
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
                            Patient
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Matching Appointments */}
                  {filteredAppointments.length > 0 && (
                    <div>
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.6px',
                          color: '#7C3AED',
                          padding: '6px 10px',
                          borderTop: (filteredModules.length > 0 || filteredPatients.length > 0) ? '1px solid #F1F5F9' : 'none',
                          marginTop: (filteredModules.length > 0 || filteredPatients.length > 0) ? '4px' : '0',
                        }}
                      >
                        Appointments ({filteredAppointments.length})
                      </div>
                      {filteredAppointments.map((appt) => (
                        <div
                          key={appt.id || appt.patientName + appt.time}
                          onClick={() => handleSelectDestination('/doctor/appointments')}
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
                              <CalendarCheck size={17} color="#7C3AED" />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                                {appt.patientName}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                                {appt.date || 'Today'} • {appt.time || 'Schedule'} • {appt.status || 'Active'}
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
                            {appt.status || 'Appt'}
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
      </div>

      {/* 2. Right: ONLY Doctor's Profile Pill & Notification Bell */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Doctor Profile Pill */}
        <Link
          to="/doctor/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            padding: '4px 14px 4px 6px',
            borderRadius: '999px',
            backgroundColor: '#F0FAFA',
            border: '1px solid #CBE9EC',
            boxShadow: '0 1px 3px rgba(11, 100, 107, 0.08)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E2F4F5')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F0FAFA')}
          title="View Doctor Profile"
        >
          <img
            src={doctorAvatar}
            alt={doctorDisplayName}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1.5px solid #0B646B',
            }}
          />
          <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>
            {doctorDisplayName}
          </span>
        </Link>

        {/* Notification Bell */}
        <button
          type="button"
          onClick={() => navigate('/doctor/appointments')}
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            backgroundColor: '#F0FAFA',
            border: '1px solid #CFEBEE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
            color: '#0B646B',
            transition: 'all 0.15s ease',
          }}
          title={pendingCount > 0 ? `${pendingCount} Pending Appointments` : 'Notifications'}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E2F4F5')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F0FAFA')}
        >
          <Bell size={18} />
          {pendingCount > 0 ? (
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
              {pendingCount}
            </span>
          ) : (
            <span
              style={{
                position: 'absolute',
                top: '8px',
                right: '9px',
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#0B646B',
              }}
            />
          )}
        </button>
      </div>
    </header>
  );
}
