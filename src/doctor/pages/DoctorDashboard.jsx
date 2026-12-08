import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock3,
  CalendarCheck2,
  FileText,
  ClipboardCheck,
} from 'lucide-react';

export default function DoctorDashboard() {
  const {
    currentDoctor,
    stats,
    appointments,
    patients,
    schedule,
    generateSlots,
    prescriptions = [],
    consultations = [],
  } = useDoctor();
  const { user } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const todayIso = new Date().toISOString().split('T')[0];
  const todaySlotsData = generateSlots(todayIso);

  const todayAppts = appointments.filter((a) => a.date === todayIso);
  const doctorDisplayName = currentDoctor?.name || user?.name || 'varun';

  const kpiCards = [
    {
      title: lang === 'mr' ? 'एकूण अपॉइंटमेंट्स' : 'Total Appointments',
      value: stats.totalAppointments,
      sub: '↑ All time patient visits',
      subColor: '#0B646B',
      subBold: true,
      icon: CalendarCheck2,
    },
    {
      title: lang === 'mr' ? 'आजच्या अपॉइंटमेंट्स' : "Today's Appointments",
      value: stats.todayAppointments,
      sub: todaySlotsData.isWorkingDay ? 'Active OPD schedule' : 'Non-OPD Day',
      subColor: '#64748B',
      icon: Calendar,
    },
    {
      title: lang === 'mr' ? 'मंजुरीसाठी बाकी' : 'Pending Appointments',
      value: stats.pendingAppointments,
      sub: 'All requests reviewed',
      subColor: '#64748B',
      icon: AlertCircle,
    },
    {
      title: lang === 'mr' ? 'पूर्ण झालेल्या' : 'Completed Appointments',
      value: stats.completedAppointments,
      sub: 'Consultation notes saved',
      subColor: '#64748B',
      icon: CheckCircle2,
    },
    {
      title: lang === 'mr' ? 'एकूण रुग्ण' : 'Total Patients',
      value: patients.length,
      sub: 'Active patient records',
      subColor: '#0B646B',
      subBold: true,
      icon: Users,
    },
    {
      title: lang === 'mr' ? 'उपलब्ध वेळा' : 'Available Time Slots',
      value: stats.availableTimeSlots,
      sub: `${schedule.startTime} - ${schedule.endTime} (${schedule.slotDuration} min)`,
      subColor: '#64748B',
      icon: Clock3,
    },
    {
      title: lang === 'mr' ? 'जारी केलेली औषधे' : 'Active Prescriptions',
      value: prescriptions.length,
      sub: 'Digital prescriptions issued',
      subColor: '#64748B',
      icon: FileText,
    },
    {
      title: lang === 'mr' ? 'कन्सल्टेशन नोंदी' : 'Consultation Records',
      value: consultations.length,
      sub: 'Clinical summaries logged',
      subColor: '#64748B',
      icon: ClipboardCheck,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <style>{`
        .doctor-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 16px;
        }
        @media (max-width: 1024px) {
          .doctor-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 600px) {
          .doctor-kpi-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* 1. Welcome Doctor Header Banner (Teal Theme Matching Reference) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3FBFB 0%, #E6F7F7 48%, #BCE8EB 88%, #A3DFE3 100%)',
          borderRadius: '24px',
          padding: '24px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          border: '1.5px solid #B5E4E7',
          boxShadow: '0 8px 25px rgba(11, 100, 107, 0.08)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '145px',
        }}
      >
        {/* Subtle Teal Ribbon Waves at Bottom Right */}
        <svg
          viewBox="0 0 600 110"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: '65%',
            height: '85px',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <path d="M0,110 C180,55 360,95 600,20 L600,110 Z" fill="rgba(13, 148, 136, 0.12)" />
          <path d="M120,110 C300,45 450,88 600,42 L600,110 Z" fill="rgba(11, 100, 107, 0.18)" />
          <path d="M260,110 C410,70 500,98 600,65 L600,110 Z" fill="rgba(7, 89, 96, 0.16)" />
        </svg>

        {/* Column 1: Left Welcome Text */}
        <div style={{ flex: '1 1 auto', minWidth: '260px', maxWidth: '520px', zIndex: 2 }}>
          {/* Hospital/Institute Pill Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '4px 12px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1px solid rgba(11, 100, 107, 0.25)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              fontSize: '11.5px',
              fontWeight: 750,
              color: '#075960',
              marginBottom: '10px',
            }}
          >
            <img
              src="/inocare-emblem-icon.png"
              alt="INOCARE"
              style={{ width: '15px', height: '15px', objectFit: 'contain' }}
            />
            <span>{currentDoctor?.hospital || 'INOCARE Cardiology & Heart Institute'}</span>
          </div>

          {/* Heading: Welcome back, [Doctor Name!] in Deep Teal */}
          <h1
            style={{
              fontSize: 'clamp(22px, 2.3vw, 27px)',
              fontWeight: 850,
              margin: '0 0 8px 0',
              letterSpacing: '-0.4px',
              color: '#0F172A',
              lineHeight: 1.25,
            }}
          >
            Welcome back, <span style={{ color: '#0B646B' }}>{doctorDisplayName}!</span>
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: '13px',
              color: '#334155',
              lineHeight: 1.5,
            }}
          >
            You have {todayAppts.length} clinical appointments scheduled for today. All schedules are up to date.
          </p>
        </div>

        {/* Right Action Buttons */}
        <div
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            zIndex: 2,
          }}
        >
          {/* Button 1: Manage Schedule (White Pill with Teal Border & Text) */}
          <button
            type="button"
            onClick={() => navigate('/doctor/schedule')}
            style={{
              padding: '10px 18px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #B5E4E7',
              color: '#0B646B',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F0FAFA';
              e.currentTarget.style.borderColor = '#0B646B';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.borderColor = '#B5E4E7';
            }}
          >
            <Clock size={16} color="#0B646B" />
            <span>{lang === 'mr' ? 'वेळापत्रक व्यवस्थापन' : 'Manage Schedule'}</span>
          </button>

          {/* Button 2: New Prescription (Solid Deep Teal Pill) */}
          <button
            type="button"
            onClick={() => navigate('/doctor/prescriptions')}
            style={{
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: '#0B646B',
              border: 'none',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 850,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(11, 100, 107, 0.35)',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#075960';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0B646B';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <FileText size={16} color="#FFFFFF" />
            <span>{lang === 'mr' ? 'नवीन प्रिस्क्रिप्शन' : 'New Prescription'}</span>
          </button>
        </div>
      </div>

      {/* 2. Top 8 Stat Cards (2 Rows x 4 Columns) - Soft Teal Theme Matching Reference */}
      <div
        className="doctor-kpi-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '16px',
        }}
      >
        {kpiCards.map((card, idx) => {
          const IconComp = card.icon;
          return (
            <div
              key={idx}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                padding: '20px 22px',
                border: '1.5px solid #D8EFF0',
                boxShadow: '0 2px 10px rgba(11, 100, 107, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '120px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '90px',
                  height: '45px',
                  pointerEvents: 'none',
                  zIndex: 0,
                }}
              >
                <svg viewBox="0 0 90 45" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
                  <path d="M0,45 C25,25 55,38 90,12 L90,45 Z" fill="#EDF9FA" />
                  <path d="M20,45 C45,32 65,38 90,22 L90,45 Z" fill="#D8F1F3" opacity="0.65" />
                </svg>
              </div>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                    {card.title}
                  </span>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: '#E2F5F6',
                      color: '#0B646B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconComp size={20} />
                  </div>
                </div>
                <div style={{ fontSize: '28px', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '12px', color: card.subColor, fontWeight: card.subBold ? 700 : 600, marginTop: '8px' }}>
                  {card.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
