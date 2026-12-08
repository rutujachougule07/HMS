import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  DoorOpen,
  HeartPulse,
  Bed,
  Stethoscope,
  UserCheck,
  CalendarClock,
  CreditCard,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalDashboard() {
  const {
    hospitalAdmin,
    hospitalProfile,
    beds,
    totalPatientsCount,
    todayAdmissionsCount,
    dischargedPatientsCount,
    availableBedsCount,
    totalDoctorsCount,
    totalStaffCount,
    todayAppointmentsCount,
    pendingPaymentsAmount,
  } = useHospital();

  const navigate = useNavigate();

  // 8 Specific KPI Cards
  const kpiCards = [
    {
      id: 1,
      title: 'Total Patients',
      value: totalPatientsCount,
      subtitle: 'Registered Hospital Database',
      icon: Users,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/patients',
    },
    {
      id: 2,
      title: "Today's Admissions",
      value: todayAdmissionsCount,
      subtitle: 'Active Inpatient IPD Cases',
      icon: DoorOpen,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/admissions',
    },
    {
      id: 3,
      title: 'Discharged Patients',
      value: dischargedPatientsCount,
      subtitle: 'Summaries Generated & Released',
      icon: HeartPulse,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/discharges',
    },
    {
      id: 4,
      title: 'Available Beds',
      value: `${availableBedsCount} / ${beds.length}`,
      subtitle: `${Math.round((availableBedsCount / (beds.length || 1)) * 100)}% Bed Vacancy`,
      icon: Bed,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/beds',
    },
    {
      id: 5,
      title: 'Total Doctors',
      value: totalDoctorsCount,
      subtitle: 'Specialists Across 12 Departments',
      icon: Stethoscope,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/doctors',
    },
    {
      id: 6,
      title: 'Total Staff',
      value: totalStaffCount,
      subtitle: 'Nurses, Technicians & Receptionists',
      icon: UserCheck,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/staff',
    },
    {
      id: 7,
      title: "Today's Appointments",
      value: todayAppointmentsCount,
      subtitle: 'OPD Consultations & Video Visits',
      icon: CalendarClock,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/appointments',
    },
    {
      id: 8,
      title: 'Pending Payments',
      value: `₹${pendingPaymentsAmount.toLocaleString()}`,
      subtitle: 'Unsettled Bills & TPA Approvals',
      icon: CreditCard,
      color: '#007A52',
      bgColor: '#D1FAE5',
      borderColor: '#D1FAE5',
      to: '/hospital/billing',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* =========================================================================
          1. HOSPITAL WELCOME & COMMAND CENTER BANNER (GREEN THEMED)
          ========================================================================= */}
      <div
        style={{
          background: 'linear-gradient(135deg, #ECFDF5 0%, #E6FBF2 40%, #D1FAE5 75%, #A7F3D0 100%)',
          borderRadius: '24px',
          padding: '26px 32px',
          border: '1.5px solid #A7F3D0',
          boxShadow: '0 10px 25px -5px rgba(5, 150, 105, 0.1)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Rolling Hills Background Wave along Bottom */}
        <svg
          viewBox="0 0 1200 100"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '68px',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          <path d="M0,100 C320,35 720,80 1200,15 L1200,100 Z" fill="rgba(52, 211, 153, 0.22)" />
          <path d="M200,100 C540,25 860,75 1200,32 L1200,100 Z" fill="rgba(110, 231, 183, 0.42)" />
          <path d="M480,100 C780,45 960,88 1200,52 L1200,100 Z" fill="rgba(5, 150, 105, 0.32)" />
        </svg>

        {/* Two-Column Flex Content: Left (Info + Action Buttons), Right (Hospital Illustration) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* Left Column: Badges, Title, Description & Action Buttons */}
          <div style={{ flex: '1 1 460px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Top Accreditation & Reg No Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(5, 150, 105, 0.25)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#004D34',
                }}
              >
                NABH & JCI ACCREDITED HOSPITAL COMMAND CENTER
              </span>
              <span style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }}>
                Reg: {hospitalProfile.registrationNumber || 'REG-MH-2018-99412'}
              </span>
            </div>

            {/* Banner Title & Description */}
            <div>
              <h1
                style={{
                  fontSize: '25px',
                  fontWeight: 900,
                  margin: '2px 0 6px',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                <span style={{ color: '#0F172A' }}>INOCARE </span>
                <span style={{ color: '#007A52' }}>
                  {hospitalProfile.name
                    ? hospitalProfile.name.replace(/^INOCARE\s*/i, '')
                    : 'Central Multi-Specialty Hospital'}
                </span>
              </h1>

              <p
                style={{
                  margin: 0,
                  fontSize: '13px',
                  color: '#334155',
                  maxWidth: '620px',
                  lineHeight: '1.45',
                }}
              >
                Logged in as <strong>{hospitalAdmin?.fullName || 'Hospital Administrator'}</strong>{' '}
                ({hospitalAdmin?.designation || 'Medical Director & Chief Operating Officer'}). All clinical wards,
                IPD admissions, doctor rosters, medical records, and billing transactions are fully synced.
              </p>
            </div>

            {/* Quick Action Buttons (Cleanly separated from Illustration) */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => navigate('/hospital/patient-registration')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 18px',
                  borderRadius: '9999px',
                  backgroundColor: '#00684A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(0, 104, 74, 0.3)',
                  transition: 'all 0.15s ease',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#004D34';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#00684A';
                }}
              >
                <Plus size={16} /> Register Patient
              </button>

              <button
                type="button"
                onClick={() => navigate('/hospital/admissions')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 18px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFFFFF',
                  color: '#00684A',
                  border: '1.5px solid #00684A',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  transition: 'all 0.15s ease',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#F0FDF4';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                }}
              >
                <DoorOpen size={16} /> New Admission
              </button>
            </div>
          </div>

          {/* Right Column: Dedicated Hospital Building Vector Illustration (Zero Overlap) */}
          <div
            style={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingRight: '8px',
            }}
            className="hospital-hero-illustration"
          >
            <svg
              viewBox="-15 18 205 110"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ width: '250px', height: '142px', display: 'block' }}
            >
              {/* Left Wing */}
              <rect x="15" y="45" width="40" height="75" rx="3" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
              <rect x="22" y="52" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="37" y="52" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="22" y="68" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="37" y="68" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="22" y="84" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="37" y="84" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="22" y="100" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="37" y="100" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />

              {/* Right Wing */}
              <rect x="115" y="45" width="40" height="75" rx="3" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
              <rect x="122" y="52" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="137" y="52" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="122" y="68" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="137" y="68" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="122" y="84" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="137" y="84" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="122" y="100" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />
              <rect x="137" y="100" width="10" height="10" rx="1.5" fill="#38BDF8" opacity="0.85" />

              {/* Central Tower */}
              <rect x="45" y="25" width="80" height="95" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />

              {/* Medical Cross Sign on Central Tower */}
              <rect x="75" y="33" width="20" height="20" rx="4" fill="#059669" />
              <path d="M85 37 V49 M79 43 H91" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

              {/* Central Windows Grid */}
              <rect x="54" y="58" width="14" height="12" rx="2" fill="#38BDF8" opacity="0.85" />
              <rect x="73" y="58" width="14" height="12" rx="2" fill="#38BDF8" opacity="0.85" />
              <rect x="92" y="58" width="14" height="12" rx="2" fill="#38BDF8" opacity="0.85" />

              <rect x="54" y="75" width="14" height="12" rx="2" fill="#38BDF8" opacity="0.85" />
              <rect x="73" y="75" width="14" height="12" rx="2" fill="#38BDF8" opacity="0.85" />
              <rect x="92" y="75" width="14" height="12" rx="2" fill="#38BDF8" opacity="0.85" />

              {/* Ground Floor Entrance */}
              <rect x="68" y="96" width="34" height="24" rx="2" fill="#00684A" opacity="0.92" />
              <line x1="85" y1="96" x2="85" y2="120" stroke="#FFFFFF" strokeWidth="1.5" />
              {/* Canopy */}
              <path d="M63 96 H107 L103 92 H67 Z" fill="#059669" />

              {/* Left Tree */}
              <rect x="3" y="85" width="5" height="25" fill="#78350F" rx="1" />
              <circle cx="5" cy="78" r="14" fill="#10B981" />
              <circle cx="9" cy="74" r="10" fill="#34D399" opacity="0.7" />

              {/* Right Tree */}
              <rect x="162" y="85" width="5" height="25" fill="#78350F" rx="1" />
              <circle cx="165" cy="78" r="14" fill="#059669" />
              <circle cx="168" cy="74" r="10" fill="#34D399" opacity="0.7" />

              {/* Small bushes */}
              <circle cx="48" cy="116" r="6" fill="#10B981" />
              <circle cx="122" cy="116" r="6" fill="#10B981" />
            </svg>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. SECTION 2: 8 CORE OPERATIONAL KEY METRIC CARDS (4x2 GRID COMBO)
          ========================================================================= */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Hospital Operational Key Metrics
            </h2>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '2px 0 0' }}>
              Real-time monitoring of clinical admissions, discharges, bed vacancy, doctors, and finances
            </p>
          </div>
        </div>

        <style>{`
          .hospital-kpi-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
            gap: 16px;
          }
          @media (max-width: 1024px) {
            .hospital-kpi-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
          }
          @media (max-width: 600px) {
            .hospital-kpi-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>

        <div
          className="hospital-kpi-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '16px',
          }}
        >
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => navigate(card.to)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '18px',
                  padding: '20px 22px',
                  border: '1.5px solid #D1FAE5',
                  boxShadow: '0 2px 8px rgba(0, 104, 74, 0.04)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '148px',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 10px 20px -5px rgba(0, 104, 74, 0.12)';
                  e.currentTarget.style.borderColor = '#A7F3D0';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 104, 74, 0.04)';
                  e.currentTarget.style.borderColor = '#D1FAE5';
                }}
              >
                {/* Subtle soft mint wave in bottom-right corner as seen in reference */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: '110px',
                    height: '55px',
                    pointerEvents: 'none',
                    zIndex: 0,
                  }}
                >
                  <svg
                    viewBox="0 0 110 55"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ width: '100%', height: '100%' }}
                  >
                    <path
                      d="M0,55 C35,32 65,48 110,18 L110,55 Z"
                      fill="#ECFDF5"
                    />
                    <path
                      d="M25,55 C60,40 80,48 110,32 L110,55 Z"
                      fill="#D1FAE5"
                      opacity="0.6"
                    />
                  </svg>
                </div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                  {/* Top row: Icon on left, Title on right */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        backgroundColor: '#D1FAE5',
                        color: '#007A52',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={19} strokeWidth={2.4} />
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: 800,
                        color: '#0F172A',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {card.title}
                    </div>
                  </div>

                  {/* Value */}
                  <div
                    style={{
                      fontSize: '28px',
                      fontWeight: 900,
                      color: '#007A52',
                      marginTop: '14px',
                      letterSpacing: '-0.02em',
                      lineHeight: 1.1,
                    }}
                  >
                    {card.value}
                  </div>
                </div>

                {/* Footer with subtitle and green arrow */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '12px',
                    fontSize: '11.5px',
                    color: '#64748B',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <span>{card.subtitle}</span>
                  <span style={{ color: '#007A52', fontWeight: 800, fontSize: '15px' }}>→</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
