import React, { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { SERVICES } from '../data/mockData';
import ServiceCard from '../components/ServiceCard';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { INITIAL_SERVICES_CONTENT } from '../admin/data/adminMockData';
import { SERVICES_LOCALIZATION } from '../utils/publicPageLocalization';
import {
  Stethoscope,
  Calendar,
  TestTube,
  FileText,
  Pill,
  Ambulance,
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Eye,
  Smile,
  Activity,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  PhoneCall,
  Clock,
  Award,
} from 'lucide-react';

const DEPT_ICON_MAP = {
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Stethoscope,
  Activity,
  Eye,
  Smile,
  Pill,
  TestTube,
  Ambulance,
  ShieldCheck,
};

export default function Services() {
  const { t, lang } = useLanguage();
  const loc = lang !== 'en' ? SERVICES_LOCALIZATION[lang] : null;
  const adminCtx = useAdmin();
  const currentServices = adminCtx?.services || SERVICES;
  const servicesContent = {
    ...INITIAL_SERVICES_CONTENT,
    ...(adminCtx?.servicesContent || {}),
  };
  const outletContext = useOutletContext() || {};
  const onOpenBooking = outletContext.onOpenBooking || (() => {});

  const clinicalDepartments = (
    Array.isArray(servicesContent.clinicalDepartments) && servicesContent.clinicalDepartments.length > 0
      ? servicesContent.clinicalDepartments
      : INITIAL_SERVICES_CONTENT.clinicalDepartments
  ).map((dept) => ({
    ...dept,
    ...(loc?.clinicalDepartments?.[dept.id] || {}),
    icon: dept.icon || DEPT_ICON_MAP[dept.iconName] || HeartPulse,
  }));

  const [activeDepartment, setActiveDepartment] = useState(
    () => clinicalDepartments[0]?.id || 'cardio'
  );

  const currentDept =
    clinicalDepartments.find((d) => d.id === activeDepartment) || clinicalDepartments[0];
  const DeptIcon = currentDept?.icon || HeartPulse;

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '100vh', paddingBottom: '90px' }}>
      {/* Hero Banner */}
      <section
        style={{
          background: 'radial-gradient(circle at 80% 25%, #0089a7 0%, #004b70 42%, #002b44 100%)',
          color: '#FFFFFF',
          padding: '65px 0 75px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: '420px',
            height: '420px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(126, 240, 166, 0.18) 0%, transparent 70%)',
            top: '-100px',
            right: '-60px',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '820px' }}>
            {/* Breadcrumb */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: '#bce8db',
                marginBottom: '16px',
                fontWeight: 600,
              }}
            >
              <Link to="/" style={{ color: '#ffa94d', textDecoration: 'none' }}>
                {t.home || 'Home'}
              </Link>
              <ChevronRight size={14} />
              <span style={{ color: '#FFFFFF' }}>{t.services || 'Services'}</span>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(0, 43, 68, 0.62)',
                border: '1px solid rgba(46, 168, 67, 0.65)',
                borderRadius: '9999px',
                padding: '7px 16px',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#7ef0a6',
                marginBottom: '18px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Sparkles size={14} />
              <span>{loc?.heroBadge || servicesContent.heroBadge || t.servicesHeroBadge || 'COMPREHENSIVE MULTI-SPECIALTY CARE'}</span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.2rem, 5vw, 3.35rem)',
                fontWeight: 600,
                lineHeight: 1.1,
                color: '#FFFFFF',
                marginBottom: '18px',
                letterSpacing: '-0.01em',
              }}
            >
              {loc?.heroTitle || servicesContent.heroTitle || t.servicesHeroTitle || 'World-Class Clinical Expertise & Diagnostics'}
            </h1>

            <p
              style={{
                fontSize: '16px',
                color: 'rgba(255, 255, 255, 0.84)',
                lineHeight: 1.7,
                marginBottom: '26px',
              }}
            >
              {loc?.heroSubtitle || servicesContent.heroSubtitle || t.servicesHeroSubtitle || 'From routine health checkups and preventive screenings to high-precision robotic surgeries and emergency trauma care.'}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="btn btn-gold"
                style={{ minHeight: '46px', padding: '0 26px', fontSize: '14px' }}
              >
                <Calendar size={17} />
                <span>{loc?.secondaryCtaText || servicesContent.primaryCtaText || t.bookAppointment || 'Book Appointment'}</span>
              </button>

              <Link
                to="/doctors"
                className="btn btn-outline-light"
                style={{
                  minHeight: '46px',
                  padding: '0 24px',
                  fontSize: '14px',
                }}
              >
                <Stethoscope size={17} color="#ffa94d" />
                <span>{loc?.primaryCtaText || servicesContent.secondaryCtaText || t.findDoctor || 'Find a Doctor'}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Healthcare Services Grid */}
      <section style={{ transform: 'translateY(-28px)', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
              gap: '24px',
            }}
          >
            {currentServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onSelect={() => onOpenBooking()}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Departments Deep-Dive Tabs */}
      <section style={{ padding: '60px 0 80px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px' }}>
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              {loc?.departmentsEyebrow || servicesContent.departmentsEyebrow || t.servicesHeroBadge || 'SPECIALIZED CLINICAL INSTITUTES'}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.9rem, 3.5vw, 2.75rem)',
                fontWeight: 600,
                color: '#002b44',
                marginBottom: '12px',
                lineHeight: 1.15,
              }}
            >
              {loc?.departmentsTitle || servicesContent.departmentsTitle || t.clinicalDepartmentsTitle || 'Centers of Medical Excellence'}
            </h2>
            <p style={{ fontSize: '15px', color: '#425a6b', lineHeight: 1.65 }}>
              {loc?.departmentsSubtitle || servicesContent.departmentsSubtitle || t.clinicalDepartmentsSubtitle || 'Select a specialized clinical institute below to view our treatment capabilities, technological infrastructure, and specialist consultation timings.'}
            </p>
          </div>

          {/* Department Selection Tabs */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              overflowX: 'auto',
              justifyContent: 'center',
              marginBottom: '32px',
              paddingBottom: '8px',
            }}
            className="no-scrollbar"
          >
            {clinicalDepartments.map((dept) => {
              const Icon = dept.icon;
              const isActive = activeDepartment === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setActiveDepartment(dept.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '11px 20px',
                    borderRadius: '9999px',
                    border: isActive ? '1px solid #004b70' : '1px solid rgba(0, 75, 112, 0.14)',
                    backgroundColor: isActive ? '#004b70' : '#FFFFFF',
                    color: isActive ? '#FFFFFF' : '#0a2233',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.25s ease',
                    boxShadow: isActive ? '0 8px 20px -4px rgba(0, 43, 68, 0.25)' : '0 4px 12px rgba(0, 43, 68, 0.04)',
                  }}
                >
                  <Icon size={18} color={isActive ? '#ffa94d' : dept.color} />
                  <span>{dept.name}</span>
                </button>
              );
            })}
          </div>

          {/* Active Department Details Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '28px',
              padding: '40px',
              border: '1px solid rgba(245, 130, 32, 0.32)',
              boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.14)',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
                gap: '40px',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '14px',
                      backgroundColor: currentDept.bg,
                      color: currentDept.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <DeptIcon size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 600, color: '#002b44' }}>
                      {currentDept.name}
                    </h3>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#c95f08' }}>
                      {currentDept.tagline}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '15px', color: '#425a6b', lineHeight: 1.7, marginBottom: '24px' }}>
                  {currentDept.description}
                </p>

                <div
                  style={{
                    backgroundColor: '#f4fbf9',
                    padding: '12px 18px',
                    borderRadius: '14px',
                    border: '1px solid rgba(0, 75, 112, 0.12)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#0a2233',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '24px',
                  }}
                >
                  <Clock size={16} color="#004b70" />
                  <span>{currentDept.timing}</span>
                </div>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(currentDept.doctorId, currentDept)}
                    className="btn btn-gold"
                    style={{ minHeight: '44px', padding: '0 22px', fontSize: '14px' }}
                  >
                    <Calendar size={16} />
                    <span>{loc?.bookSpecialistBtn || 'Book Specialist'}</span>
                  </button>

                  <Link
                    to={`/doctors?specialty=${encodeURIComponent(currentDept.specialty)}`}
                    className="btn btn-outline-teal"
                    style={{ minHeight: '44px', padding: '0 22px', fontSize: '14px' }}
                  >
                    <span>{loc?.viewDeptDoctorsBtn || 'View Department Doctors'}</span>
                  </Link>
                </div>
              </div>

              {/* Department Features Grid */}
              <div
                style={{
                  backgroundColor: '#f4fbf9',
                  borderRadius: '20px',
                  padding: '28px',
                  border: '1px solid rgba(0, 75, 112, 0.12)',
                }}
              >
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, color: '#002b44', marginBottom: '16px' }}>
                  {loc?.keyCapabilitiesTitle || 'Key Clinical Capabilities & Equipment:'}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {currentDept.features.map((feat, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <CheckCircle2 size={18} color="#2ea843" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <span style={{ fontSize: '14px', color: '#0a2233', lineHeight: 1.5, fontWeight: 500 }}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
