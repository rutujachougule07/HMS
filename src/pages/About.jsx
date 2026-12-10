import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { INITIAL_ABOUT_CONTENT } from '../admin/data/adminMockData';
import { ABOUT_LOCALIZATION } from '../utils/publicPageLocalization';
import {
  ShieldCheck,
  CheckCircle2,
  Award,
  Users,
  HeartPulse,
  Clock,
  Sparkles,
  Building2,
  Stethoscope,
  Microscope,
  Lock,
  ArrowRight,
  PhoneCall,
  Calendar,
  Activity,
  Heart,
  ChevronRight,
} from 'lucide-react';

const PILLAR_ICON_MAP = {
  HeartPulse,
  Award,
  Lock,
  Clock,
  ShieldCheck,
  Stethoscope,
  Activity,
  Heart,
};

export default function About() {
  const { t, lang } = useLanguage();
  const loc = lang !== 'en' ? ABOUT_LOCALIZATION[lang] : null;
  const adminCtx = useAdmin();
  const dynamicAbout = {
    ...INITIAL_ABOUT_CONTENT,
    ...(adminCtx?.aboutContent || {}),
  };
  const outletContext = useOutletContext() || {};
  const onOpenBooking = outletContext.onOpenBooking || (() => {});

  const fallbackLeadershipTeam = [
    {
      name: 'Dr. Arthur Pendelton',
      role: 'Chief Medical Officer & Clinical Governance',
      qualifications: 'MD, FRCP, Harvard Medical School',
      experience: '24+ Years Experience',
      badge: 'Executive Council',
      badgeColor: '#004b70',
      image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&q=80&w=600',
      bio: 'Former senior fellow at Massachusetts General Hospital, Dr. Pendelton oversees clinical quality, patient safety protocols, and medical accreditation standards across all Inocare centers.',
      specialty: 'Clinical Governance & Internal Medicine',
    },
    {
      name: 'Dr. Sarah Jenkins',
      role: 'Head of Cardiovascular Medicine & Research',
      qualifications: 'MD, FACC, Johns Hopkins Fellow',
      experience: '14+ Years Experience',
      badge: 'Chief Cardiologist',
      badgeColor: '#c95f08',
      image: '/hero-doctor.jpg',
      bio: 'Renowned preventive cardiologist dedicated to reducing cardiovascular risk through cutting-edge non-invasive imaging, digital telemetry, and early risk intervention.',
      specialty: 'Cardiovascular Medicine',
    },
    {
      name: 'Dr. Alexander Vance',
      role: 'Director of Neurosciences Institute',
      qualifications: 'MD, PhD, Stanford University',
      experience: '18+ Years Experience',
      badge: 'Neurosciences Lead',
      badgeColor: '#0089a7',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
      bio: 'Pioneering neurologist leading neurodegenerative therapy clinical trials, acute stroke treatment regimens, and innovative brain-computer diagnostic interfaces.',
      specialty: 'Neurology & Neurosciences',
    },
    {
      name: 'Dr. Emily Chen',
      role: 'Chief of Pediatrics & Neonatal Intensive Care',
      qualifications: 'MBBS, FAAP, Columbia Medical',
      experience: '11+ Years Experience',
      badge: 'Head of Pediatrics',
      badgeColor: '#2ea843',
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600',
      bio: 'Champion for compassionate child health, developmental medicine, and Level-III NICU care, mentoring pediatric fellows and expanding community immunization access.',
      specialty: 'Pediatrics & Neonatal Care',
    },
  ];

  const rawLeadershipTeam =
    dynamicAbout?.leadershipTeam && dynamicAbout.leadershipTeam.length > 0
      ? dynamicAbout.leadershipTeam
      : fallbackLeadershipTeam;

  const leadershipTeam = rawLeadershipTeam.map((leader, idx) =>
    loc?.leadershipTeam?.[idx] ? { ...leader, ...loc.leadershipTeam[idx] } : leader
  );

  const rawMilestones =
    Array.isArray(dynamicAbout?.milestones) && dynamicAbout.milestones.length > 0
      ? dynamicAbout.milestones
      : INITIAL_ABOUT_CONTENT.milestones;

  const milestones = rawMilestones.map((m, idx) =>
    loc?.milestones?.[idx] ? { ...m, ...loc.milestones[idx] } : m
  );

  const pillars = (
    Array.isArray(dynamicAbout?.missionPillars) && dynamicAbout.missionPillars.length > 0
      ? dynamicAbout.missionPillars
      : INITIAL_ABOUT_CONTENT.missionPillars
  ).map((p, idx) => ({
    ...p,
    ...(loc?.pillars?.[idx] || {}),
    icon: p.icon || PILLAR_ICON_MAP[p.iconName] || HeartPulse,
  }));

  const missionBadges =
    loc?.missionBadges ||
    (Array.isArray(dynamicAbout?.missionBadges) && dynamicAbout.missionBadges.length > 0
      ? dynamicAbout.missionBadges
      : INITIAL_ABOUT_CONTENT.missionBadges);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '100vh', paddingBottom: '90px' }}>
      {/* Hero Banner */}
      <section
        style={{
          background: 'radial-gradient(circle at 80% 25%, #0089a7 0%, #004b70 42%, #002b44 100%)',
          color: '#FFFFFF',
          padding: '70px 0 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle background glow circles */}
        <div
          style={{
            position: 'absolute',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(126, 240, 166, 0.18) 0%, transparent 70%)',
            top: '-100px',
            right: '-50px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(245, 130, 32, 0.14) 0%, transparent 70%)',
            bottom: '-120px',
            left: '-60px',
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
              <span style={{ color: '#FFFFFF' }}>{t.about || 'About Us'}</span>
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
                marginBottom: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Sparkles size={14} />
              <span>{loc?.heroBadge || dynamicAbout.heroBadge || t.aboutBadge || 'ABOUT INOCARE 360 HEALTHCARE ECOSYSTEM'}</span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.2rem, 5vw, 3.45rem)',
                fontWeight: 600,
                lineHeight: 1.1,
                color: '#FFFFFF',
                marginBottom: '22px',
                letterSpacing: '-0.01em',
              }}
            >
              {loc?.heroTitle || dynamicAbout.heroTitle || t.aboutHeading || 'Transforming Healthcare with Excellence, Empathy & Innovation'}
            </h1>

            <p
              style={{
                fontSize: '17px',
                color: 'rgba(255, 255, 255, 0.84)',
                lineHeight: 1.7,
                marginBottom: '32px',
              }}
            >
              {loc?.heroSubtitle || dynamicAbout.heroSubtitle || t.aboutSubheading || 'Founded with the conviction that high-quality, compassionate clinical care should be accessible to everyone, everywhere. INOCARE 360 integrates 30+ medical specialties, accredited laboratories, and digital health records into one cohesive patient-first ecosystem.'}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="btn btn-gold"
                style={{ minHeight: '48px', padding: '0 26px', fontSize: '15px' }}
              >
                <Calendar size={18} />
                <span>{loc?.primaryCtaText || dynamicAbout.primaryCtaText || t.bookAppointment || 'Book Appointment'}</span>
              </button>

              <Link
                to="/doctors"
                className="btn btn-outline-light"
                style={{
                  minHeight: '48px',
                  padding: '0 24px',
                  fontSize: '15px',
                }}
              >
                <Users size={18} color="#ffa94d" />
                <span>{loc?.secondaryCtaText || dynamicAbout.secondaryCtaText || t.specialistDoctors || 'Our Specialist Doctors'}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Bar */}
      <section style={{ transform: 'translateY(-30px)', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              padding: '28px 36px',
              boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.14)',
              border: '1px solid rgba(0, 75, 112, 0.12)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '24px',
              alignItems: 'center',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.35rem', fontWeight: 700, color: '#002b44' }}>
                {dynamicAbout.stat1Number || '250+'}
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#425a6b', marginTop: '4px' }}>
                {loc?.stats?.stat1Label || dynamicAbout.stat1Label || t.statDoctors || 'Specialist Doctors'}
              </div>
            </div>

            <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(0, 75, 112, 0.12)' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.35rem', fontWeight: 700, color: '#2ea843' }}>
                {dynamicAbout.stat2Number || '50,000+'}
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#425a6b', marginTop: '4px' }}>
                {loc?.stats?.stat2Label || dynamicAbout.stat2Label || t.statPatients || 'Happy Patients Treated'}
              </div>
            </div>

            <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(0, 75, 112, 0.12)' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.35rem', fontWeight: 700, color: '#0089a7' }}>
                {dynamicAbout.stat3Number || '99.8%'}
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#425a6b', marginTop: '4px' }}>
                {loc?.stats?.stat3Label || dynamicAbout.stat3Label || t.statSatisfaction || 'Clinical Satisfaction'}
              </div>
            </div>

            <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(0, 75, 112, 0.12)' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.35rem', fontWeight: 700, color: '#004b70' }}>
                {dynamicAbout.stat4Number || '30+'}
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#425a6b', marginTop: '4px' }}>
                {loc?.stats?.stat4Label || dynamicAbout.stat4Label || t.multiSpecialty || 'Medical Specialties'}
              </div>
            </div>

            <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(0, 75, 112, 0.12)' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.35rem', fontWeight: 700, color: '#c95f08' }}>
                {dynamicAbout.stat5Number || '< 15 Mins'}
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#425a6b', marginTop: '4px' }}>
                {loc?.stats?.stat5Label || dynamicAbout.stat5Label || t.statResponse || 'Rapid Response'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section style={{ padding: '60px 0 80px' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
              gap: '40px',
              alignItems: 'center',
            }}
          >
            <div>
              <div className="eyebrow">
                {loc?.missionEyebrow || dynamicAbout.missionEyebrow || t.missionTitle || 'OUR MISSION'}
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.9rem, 4vw, 2.75rem)',
                  fontWeight: 600,
                  color: '#002b44',
                  marginBottom: '20px',
                  lineHeight: 1.15,
                }}
              >
                {loc?.missionTitle || dynamicAbout.missionTitle || t.missionDesc || 'Pioneering Integrated Healthcare for Every Family'}
              </h2>
              <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.7, marginBottom: '24px' }}>
                {loc?.missionParagraph1 || dynamicAbout.missionParagraph1 || t.visionDesc || 'To be the most trusted, accessible, and technologically advanced hospital management and healthcare delivery ecosystem across the region.'}
              </p>
              <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.7, marginBottom: '32px' }}>
                {loc?.missionParagraph2 || dynamicAbout.missionParagraph2 || 'Whether you walk into our physical multi-specialty hospital pavilion or book an appointment online from your home, our doctors, laboratories, and pharmacy work as one seamless unit.'}
              </p>

              {/* Accreditations Row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                {missionBadges.map((badgeLabel, bIdx) => {
                  const badgeIcons = [
                    <ShieldCheck key="s" size={20} color="#2ea843" />,
                    <Microscope key="m" size={20} color="#004b70" />,
                    <Lock key="l" size={20} color="#0089a7" />,
                  ];
                  return (
                    <div
                      key={bIdx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        backgroundColor: '#FFFFFF',
                        padding: '10px 18px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(0, 75, 112, 0.12)',
                        boxShadow: '0 4px 12px rgba(0, 43, 68, 0.05)',
                      }}
                    >
                      {badgeIcons[bIdx % badgeIcons.length]}
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#002b44' }}>
                        {badgeLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Core Pillars Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {pillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      padding: '24px',
                      borderRadius: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                      transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '14px',
                        backgroundColor: pillar.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: pillar.color,
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 600, color: '#002b44' }}>
                      {pillar.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#425a6b', lineHeight: 1.6 }}>
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Leadership & Medical Advisory Board */}
      <section
        style={{
          padding: '85px 0 95px',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid rgba(0, 75, 112, 0.1)',
          borderBottom: '1px solid rgba(0, 75, 112, 0.1)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Soft background ambient glow circles */}
        <div
          style={{
            position: 'absolute',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 137, 167, 0.06) 0%, transparent 70%)',
            top: '-150px',
            right: '-100px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(46, 168, 67, 0.05) 0%, transparent 70%)',
            bottom: '-150px',
            left: '-100px',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 55px' }}>
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              {loc?.leadershipEyebrow || dynamicAbout.leadershipEyebrow || t.leadershipTitle || 'OUR MEDICAL LEADERSHIP TEAM'}
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.9rem, 4vw, 2.85rem)',
                fontWeight: 600,
                color: '#002b44',
                marginBottom: '14px',
                letterSpacing: '-0.01em',
                lineHeight: 1.15,
              }}
            >
              {loc?.leadershipTitle || dynamicAbout.leadershipTitle || t.leadershipSubtitle || 'World-renowned medical leaders dedicated to advancing evidence-based patient outcomes.'}
            </h2>

            <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.7, maxWidth: '680px', margin: '0 auto' }}>
              {loc?.leadershipSubtitle || dynamicAbout.leadershipSubtitle || 'Our executive medical council comprises nationally renowned clinical directors, researchers, and fellows with decades of specialized medical leadership.'}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '28px',
            }}
          >
            {leadershipTeam.map((leader, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '24px',
                  border: '1px solid rgba(0, 75, 112, 0.12)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                  transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 24px 60px -15px rgba(0, 43, 68, 0.16)';
                  e.currentTarget.style.borderColor = 'rgba(245, 130, 32, 0.42)';
                  const img = e.currentTarget.querySelector('.leader-avatar');
                  if (img) img.style.transform = 'scale(1.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 35px -10px rgba(0, 43, 68, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(0, 75, 112, 0.12)';
                  const img = e.currentTarget.querySelector('.leader-avatar');
                  if (img) img.style.transform = 'scale(1)';
                }}
              >
                {/* Visual Top Header Image */}
                <div
                  style={{
                    position: 'relative',
                    height: '220px',
                    overflow: 'hidden',
                    backgroundColor: '#e8f5f1',
                  }}
                >
                  <img
                    className="leader-avatar"
                    src={leader.image}
                    alt={leader.name}
                    onError={(e) => {
                      e.currentTarget.src = '/hero-doctor.jpg';
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 20%',
                      transition: 'transform 0.45s ease',
                    }}
                  />

                  {/* Gradient Overlay */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0, 43, 68, 0.85) 100%)',
                    }}
                  />

                  {/* Experience Badge (Top Right) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: 'rgba(0, 43, 68, 0.86)',
                      backdropFilter: 'blur(8px)',
                      borderRadius: '9999px',
                      padding: '5px 12px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#ffa94d',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                    }}
                  >
                    <Clock size={12} color="#ffa94d" />
                    <span>{leader.experience}</span>
                  </div>

                  {/* Department Badge (Bottom Left) */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '12px',
                      left: '14px',
                      backgroundColor: leader.badgeColor,
                      color: '#FFFFFF',
                      borderRadius: '9999px',
                      padding: '4px 11px',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}
                  >
                    {leader.badge}
                  </div>
                </div>

                {/* Card Content Area */}
                <div
                  style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    gap: '14px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.35rem',
                          fontWeight: 600,
                          color: '#002b44',
                          margin: 0,
                        }}
                      >
                        {leader.name}
                      </h3>
                      <ShieldCheck size={18} color="#2ea843" style={{ flexShrink: 0 }} />
                    </div>

                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#c95f08',
                        marginTop: '4px',
                        lineHeight: 1.4,
                      }}
                    >
                      {leader.role}
                    </div>
                  </div>

                  {/* Qualifications */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#f4fbf9',
                      border: '1px solid rgba(0, 75, 112, 0.12)',
                      padding: '8px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#425a6b',
                      lineHeight: 1.4,
                    }}
                  >
                    <Award size={15} color="#004b70" style={{ flexShrink: 0 }} />
                    <span>{leader.qualifications}</span>
                  </div>

                  {/* Bio Description */}
                  <p
                    style={{
                      fontSize: '13.5px',
                      color: '#425a6b',
                      lineHeight: 1.65,
                      flex: 1,
                      margin: 0,
                    }}
                  >
                    {leader.bio}
                  </p>

                  {/* Action Consultation Button */}
                  <div style={{ paddingTop: '14px', borderTop: '1px solid rgba(0, 75, 112, 0.08)', marginTop: 'auto' }}>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking({
                          id: 1,
                          name: leader.name,
                          specialty: leader.specialty,
                          role: leader.role,
                          hospital: 'Inocare Central Pavilion',
                          experience: leader.experience,
                          fee: '$150',
                          rating: 4.95,
                          image: leader.image,
                        })
                      }
                      className="btn btn-outline-teal"
                      style={{
                        width: '100%',
                        minHeight: '42px',
                        fontSize: '13px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                      }}
                    >
                      <Calendar size={15} />
                      <span>{t.bookAppointment || 'Schedule Consultation'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones / Journey */}
      <section style={{ padding: '80px 0', backgroundColor: '#e3f7f2' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 50px' }}>
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              {loc?.milestonesEyebrow || dynamicAbout.milestonesEyebrow || t.milestonesTitle || 'OUR MILESTONES OF GROWTH'}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.9rem, 3.5vw, 2.75rem)',
                fontWeight: 600,
                color: '#002b44',
                marginBottom: '12px',
              }}
            >
              {loc?.milestonesTitle || dynamicAbout.milestonesTitle || t.milestonesSubtitle || 'From a single specialty clinic to a unified digital healthcare ecosystem.'}
            </h2>
            <p style={{ fontSize: '15px', color: '#425a6b', lineHeight: 1.65 }}>
              {loc?.milestonesSubtitle || dynamicAbout.milestonesSubtitle || 'From a single hospital center to an internationally accredited healthcare ecosystem.'}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '20px',
            }}
          >
            {milestones.map((m, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  padding: '24px',
                  borderRadius: '20px',
                  position: 'relative',
                  borderTop: '4px solid #f58220',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.8rem',
                    fontWeight: 700,
                    color: '#004b70',
                    marginBottom: '8px',
                  }}
                >
                  {m.year}
                </div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
                  {m.title}
                </h4>
                <p style={{ fontSize: '13.5px', color: '#425a6b', lineHeight: 1.6 }}>
                  {m.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hospital Campus & Infrastructure */}
      <section style={{ padding: '70px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid rgba(0, 75, 112, 0.1)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
              gap: '40px',
              alignItems: 'center',
            }}
          >
            <div>
              <div className="eyebrow">
                {loc?.campus?.eyebrow || 'STATE-OF-THE-ART FACILITIES'}
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.9rem, 4vw, 2.75rem)',
                  fontWeight: 600,
                  color: '#002b44',
                  marginBottom: '18px',
                }}
              >
                {loc?.campus?.title || 'Next-Generation Hospital Campus'}
              </h2>
              <p style={{ fontSize: '15px', color: '#425a6b', lineHeight: 1.7, marginBottom: '24px' }}>
                {loc?.campus?.subtitle || 'Our 12-acre medical enclave brings together 400+ inpatient beds, 60 multi-disciplinary ICU suites, 8 modular laminar airflow operation theaters, and an automated 24/7 robotic sample analysis lab.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {(loc?.campus?.bullets || [
                  'Dedicated 24/7 Level-1 Adult & Pediatric Trauma Emergency Room',
                  '3 Tesla Wide-Bore MRI & Dual-Source 256-Slice Cardiac CT Scanner',
                  'High-Tech DaVinci Xi Robotic Surgical Console for Minimally Invasive Operations',
                  'Automated In-House Pneumatic Tube Pharmacy & Sample Logistics',
                ]).map((bullet, bIdx) => (
                  <div key={bIdx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <CheckCircle2 size={18} color="#2ea843" />
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#0a2233' }}>
                      {bullet}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#e8f5f1',
                borderRadius: '28px',
                padding: '36px',
                border: '1px solid rgba(245, 130, 32, 0.35)',
                boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44' }}>
                {loc?.campus?.cardTitle || 'Campus Visiting & Contact Info'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: '#425a6b' }}>
                <div>
                  <strong style={{ color: '#0a2233' }}>{loc?.campus?.addressLabel || 'Central Campus Address:'}</strong>
                  <div>{loc?.campus?.addressValue || '742 Healthcare Boulevard, Medical Enclave, Central City'}</div>
                </div>
                <div>
                  <strong style={{ color: '#0a2233' }}>{lang === 'mr' ? 'आपत्कालीन ट्रॉमा केंद्र:' : lang === 'hi' ? 'आपातकालीन ट्रॉमा केंद्र:' : 'Emergency Trauma Center:'}</strong>
                  <div style={{ color: '#e53935', fontWeight: 700 }}>{lang === 'mr' ? '२४ तास • आठवड्याचे ७ ही दिवस सुरू' : lang === 'hi' ? '२४ घंटे • सप्ताह के ७ दिन खुला' : 'Open 24 Hours • 7 Days a Week'}</div>
                </div>
                <div>
                  <strong style={{ color: '#0a2233' }}>{loc?.campus?.hoursLabel || 'OPD Consultation Hours:'}</strong>
                  <div>{lang === 'mr' ? 'सोमवार ते शनिवार: स. ०८:०० – रा. ०८:००' : lang === 'hi' ? 'सोमवार से शनिवार: सुबह ०८:०० – रात ०८:००' : 'Monday to Saturday: 08:00 AM – 08:00 PM'}</div>
                </div>
                <div>
                  <strong style={{ color: '#0a2233' }}>{lang === 'mr' ? 'थेट हेल्पलाइन:' : lang === 'hi' ? 'सीधी हेल्पलाइन:' : 'Direct Helpline:'}</strong>
                  <div style={{ color: '#004b70', fontWeight: 700 }}>{loc?.campus?.emergencyValue || '1800-360-CARE (2273)'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', flexWrap: 'wrap' }}>
                <Link
                  to="/contact"
                  className="btn btn-gold"
                  style={{ flex: 1, minHeight: '44px', fontSize: '14px' }}
                >
                  <PhoneCall size={16} />
                  <span>{loc?.campus?.primaryBtn || 'Contact Hospital'}</span>
                </Link>
                <Link
                  to="/doctors"
                  className="btn btn-outline-teal"
                  style={{ flex: 1, minHeight: '44px', fontSize: '14px' }}
                >
                  <Stethoscope size={16} />
                  <span>{loc?.campus?.secondaryBtn || 'View Doctors'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
