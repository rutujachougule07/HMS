import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';
import { DOCTORS, SERVICES, WHY_CHOOSE_US, HOW_IT_WORKS } from '../data/mockData';
import ServiceCard from '../components/ServiceCard';
import DoctorCard from '../components/DoctorCard';
import IntroVideoDialog from '../components/IntroVideoDialog';
import { useLanguage } from '../context/LanguageContext';
import heroClinicalBg from '../assets/images/hero-clinical-bg.jpg';
import heroBgVideo from '../assets/videos/hero-bg.mp4';
import medicalCommandCenterImg from '../assets/images/medical-command-center.jpg';
import {
  Calendar,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  HeartPulse,
  Activity,
  Award,
  Users,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Send,
  UserCheck,
  Search,
  CalendarCheck,
  PlayCircle,
  BookOpen,
  Pill,
  FileText,
  Building2,
  Microscope,
  Leaf,
  ClipboardList,
  PhoneCall,
  ShieldPlus,
  ArrowDown,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAdmin } from '../admin/context/AdminContext';
import { isPubliclyVisibleDoctor, normalizeDoctorRecord } from '../utils/doctorSync';
import { INITIAL_HERO_CONTENT } from '../admin/data/adminMockData';

let hasShownOpeningIntro = false;

const HEALTH_HUB_CARDS = [
  {
    id: 'articles',
    num: '01',
    title: 'Health Articles',
    tagline: 'Evidence-based clinical guides',
    badge: 'CLINICAL GUIDES',
    description: 'Peer-reviewed medical insights covering early diagnoses, preventative protocols, and advanced therapies.',
    checkpoints: ['Peer-Reviewed by Senior MDs', '150+ In-Depth Medical Guides'],
    cta: 'Explore Articles',
    link: '/health-articles',
    color: '#1D4ED8',
    bgBadge: '#EFF6FF',
    borderBadge: '#BFDBFE',
    icon: BookOpen,
    gradient: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)',
    shadow: 'rgba(29, 78, 216, 0.25)',
    hoverBorder: '#1D4ED8',
    hoverShadow: 'rgba(29, 78, 216, 0.12)',
  },
  {
    id: 'blogs',
    num: '02',
    title: 'Health Blogs',
    tagline: 'Daily wellness & lifestyle tips',
    badge: 'DAILY WELLNESS',
    description: 'Practical nutrition advice, mental well-being habits, workout routines, and family preventive care.',
    checkpoints: ['Nutrition & Fitness Guides', 'Updated Daily by Experts'],
    cta: 'Read Blogs',
    link: '/health-blogs',
    color: '#047857',
    bgBadge: '#ECFDF5',
    borderBadge: '#A7F3D0',
    icon: FileText,
    gradient: 'linear-gradient(135deg, #047857 0%, #10B981 100%)',
    shadow: 'rgba(4, 120, 87, 0.25)',
    hoverBorder: '#047857',
    hoverShadow: 'rgba(4, 120, 87, 0.12)',
  },
  {
    id: 'diseases',
    num: '03',
    title: 'Diseases Info',
    tagline: 'Symptoms, causes & prevention',
    badge: 'SYMPTOMS & CAUSES',
    description: 'Comprehensive directory of 200+ medical conditions with risk factor analysis and prevention steps.',
    checkpoints: ['200+ Documented Diseases', 'Instant Symptom Checker'],
    cta: 'Search Diseases',
    link: '/diseases',
    color: '#4338CA',
    bgBadge: '#EEF2FF',
    borderBadge: '#C7D2FE',
    icon: HeartPulse,
    gradient: 'linear-gradient(135deg, #4338CA 0%, #6366F1 100%)',
    shadow: 'rgba(67, 56, 202, 0.25)',
    hoverBorder: '#4338CA',
    hoverShadow: 'rgba(67, 56, 202, 0.12)',
  },
  {
    id: 'treatments',
    num: '04',
    title: 'Treatments',
    tagline: 'Clinical care & therapies',
    badge: 'CLINICAL CARE',
    description: 'Explore advanced therapeutic protocols, modern surgical procedures, and post-operative recovery timelines.',
    checkpoints: ['State-of-the-Art Therapies', 'Recovery Timelines & Plans'],
    cta: 'View Treatments',
    link: '/treatments',
    color: '#0F766E',
    bgBadge: '#CCFBF1',
    borderBadge: '#99F6E4',
    icon: Pill,
    gradient: 'linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)',
    shadow: 'rgba(15, 118, 110, 0.25)',
    hoverBorder: '#0F766E',
    hoverShadow: 'rgba(15, 118, 110, 0.12)',
  },
  {
    id: 'videos',
    num: '05',
    title: 'Health Videos',
    tagline: 'Physician video lectures',
    badge: 'VIDEO LECTURES',
    description: 'Engaging video explanations from certified physicians on patient health, surgical care, and recovery.',
    checkpoints: ['Senior Physician Lectures', 'Watch Anytime On-Demand'],
    cta: 'Watch Videos',
    link: '/health-videos',
    color: '#B91C1C',
    bgBadge: '#FEE2E2',
    borderBadge: '#FECACA',
    icon: PlayCircle,
    gradient: 'linear-gradient(135deg, #B91C1C 0%, #EF4444 100%)',
    shadow: 'rgba(185, 28, 28, 0.25)',
    hoverBorder: '#B91C1C',
    hoverShadow: 'rgba(185, 28, 28, 0.12)',
  },
];

export default function Home() {
  const { onOpenBooking, onViewDoctor } = useOutletContext();
  const { showToast, addInquiry } = useData();
  const { t, lang } = useLanguage();
  const adminCtx = useAdmin();
  const [heroOverride, setHeroOverride] = useState(null);
  useEffect(() => {
    const syncHeroFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_hero_content');
        if (saved) {
          const parsed = JSON.parse(saved);
          setHeroOverride(parsed);
        }
      } catch {}
    };
    const handleStorage = (e) => {
      if (e.key === 'inocare_hero_content') syncHeroFromStorage();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_hero_updated', syncHeroFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_hero_updated', syncHeroFromStorage);
    };
  }, []);

  const heroData = useMemo(
    () => ({
      ...INITIAL_HERO_CONTENT,
      ...(adminCtx?.heroContent || {}),
      ...(heroOverride || {}),
    }),
    [adminCtx?.heroContent, heroOverride]
  );

  const heroVideoRef = useRef(null);
  const isHeroVideoMode =
    heroData.backgroundMode !== 'gradient' && heroData.backgroundMode !== 'image';
  const [isHeroVideoPaused, setIsHeroVideoPaused] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isIntroOpen, setIsIntroOpen] = useState(() => {
    if (hasShownOpeningIntro) return false;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return false;
    hasShownOpeningIntro = true;
    return true;
  });
  const handleIntroClose = useCallback(() => setIsIntroOpen(false), []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => {
      setIsHeroVideoPaused(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video || !isHeroVideoMode) return;
    if (isHeroVideoPaused) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsHeroVideoPaused(true);
        });
      }
    }
  }, [isHeroVideoPaused, isHeroVideoMode]);
  const currentDoctors = useMemo(() => {
    const source = adminCtx ? (adminCtx.doctors || []) : DOCTORS;
    return source.filter(isPubliclyVisibleDoctor).map((doc) => normalizeDoctorRecord(doc));
  }, [adminCtx]);
  const currentServices = adminCtx?.services || SERVICES;
  const navigate = useNavigate();

  // Services category filtering
  const [servicesCategory, setServicesCategory] = useState('all');

  const filteredServices = useMemo(() => {
    if (servicesCategory === 'all') return currentServices;
    if (servicesCategory === 'clinical') return currentServices.filter((s) => s.id === 'srv-1' || s.id === 'srv-2');
    if (servicesCategory === 'diagnostic') return currentServices.filter((s) => s.id === 'srv-3' || s.id === 'srv-4');
    if (servicesCategory === 'emergency') return currentServices.filter((s) => s.id === 'srv-5' || s.id === 'srv-6');
    return currentServices;
  }, [servicesCategory, currentServices]);

  // Doctors filtering & continuous infinite loop motion
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const doctorSliderRef = useRef(null);
  const progressBarRef = useRef(null);
  const isSliderPausedRef = useRef(false);
  const [isSliderPausedState, setIsSliderPausedState] = useState(false);

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  const specialties = ['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'General Medicine'];

  const getSpecialtyLabel = (spec) => {
    if (spec === 'All') return t.spec_All || 'All';
    const key = `spec_${spec.replace(/\s+/g, '_')}`;
    return t[key] || spec;
  };

  const localizedWhyChooseUs = [
    { title: t.why1_title || WHY_CHOOSE_US[0].title, description: t.why1_desc || WHY_CHOOSE_US[0].description },
    { title: t.why2_title || WHY_CHOOSE_US[1].title, description: t.why2_desc || WHY_CHOOSE_US[1].description },
    { title: t.why3_title || WHY_CHOOSE_US[2].title, description: t.why3_desc || WHY_CHOOSE_US[2].description },
    { title: t.why4_title || WHY_CHOOSE_US[3].title, description: t.why4_desc || WHY_CHOOSE_US[3].description },
    { title: t.why5_title || WHY_CHOOSE_US[4].title, description: t.why5_desc || WHY_CHOOSE_US[4].description },
  ];

  const localizedHowItWorks = [
    { step: 1, title: t.step1_title || HOW_IT_WORKS[0].title, description: t.step1_desc || HOW_IT_WORKS[0].description },
    { step: 2, title: t.step2_title || HOW_IT_WORKS[1].title, description: t.step2_desc || HOW_IT_WORKS[1].description },
    { step: 3, title: t.step3_title || HOW_IT_WORKS[2].title, description: t.step3_desc || HOW_IT_WORKS[2].description },
    { step: 4, title: t.step4_title || HOW_IT_WORKS[3].title, description: t.step4_desc || HOW_IT_WORKS[3].description },
  ];

  const filteredDoctors = selectedSpecialty === 'All'
    ? currentDoctors
    : currentDoctors.filter((d) => d.specialty.toLowerCase() === selectedSpecialty.toLowerCase());

  // Ensure enough copies of filteredDoctors so it seamlessly fills any wide/ultrawide monitor
  const { loopedDoctors, singleSetWidth } = useMemo(() => {
    if (filteredDoctors.length === 0) return { loopedDoctors: [], singleSetWidth: 0 };
    let base = [...filteredDoctors];
    // Ensure one set has at least 8 items so it spans any screen size before repeating
    while (base.length < 8) {
      base = [...base, ...filteredDoctors];
    }
    // Each item is 350px card + 24px gap = 374px
    const setWidth = base.length * 374;
    return {
      loopedDoctors: [...base, ...base],
      singleSetWidth: setWidth,
    };
  }, [filteredDoctors]);

  // Reset scroll position on filter change
  useEffect(() => {
    if (doctorSliderRef.current) {
      doctorSliderRef.current.scrollLeft = 0;
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.left = '0%';
    }
  }, [selectedSpecialty]);

  // Continuous infinite smooth loop motion (60fps requestAnimationFrame)
  useEffect(() => {
    const el = doctorSliderRef.current;
    if (!el || singleSetWidth === 0) return;

    let animId;
    const speed = 0.85; // smooth, steady, comfortable reading speed (~50px/sec)

    const step = () => {
      if (!isSliderPausedRef.current && el) {
        el.scrollLeft += speed;
        if (el.scrollLeft >= singleSetWidth) {
          el.scrollLeft -= singleSetWidth;
        }
        if (progressBarRef.current) {
          const progress = Math.min(1, Math.max(0, (el.scrollLeft % singleSetWidth) / singleSetWidth));
          progressBarRef.current.style.left = `${progress * 70}%`;
        }
      }
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [singleSetWidth]);

  const slideDoctorNext = () => {
    if (doctorSliderRef.current) {
      doctorSliderRef.current.scrollBy({ left: 374, behavior: 'smooth' });
    }
  };

  const slideDoctorPrev = () => {
    if (doctorSliderRef.current && singleSetWidth > 0) {
      const el = doctorSliderRef.current;
      if (el.scrollLeft <= 0) {
        el.scrollLeft += singleSetWidth;
      }
      el.scrollBy({ left: -374, behavior: 'smooth' });
    }
  };

  const handleScrollerTrackClick = (e) => {
    if (doctorSliderRef.current && singleSetWidth > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
      doctorSliderRef.current.scrollLeft = ratio * singleSetWidth;
      if (progressBarRef.current) {
        progressBarRef.current.style.left = `${ratio * 70}%`;
      }
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitting(true);
    setTimeout(() => {
      if (addInquiry) {
        addInquiry({
          fullName: contactForm.name,
          email: contactForm.email,
          phone: contactForm.phone,
          department: 'general',
          message: contactForm.message,
        });
      }
      setContactSubmitting(false);
      showToast(t.messageSuccess || 'Thank you! Your message has been sent to our medical desk.', 'success');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    }, 600);
  };

  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* ========================================================= */}
      {/* B. HERO BANNER SECTION (MATCHING REFERENCE STRUCTURE)     */}
      {/* ========================================================= */}
      <section id="hero" className="hero">
        <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden="true">
          <defs>
            <filter id="hero-hd-crisp" colorInterpolationFilters="sRGB">
              <feConvolveMatrix
                order="3"
                kernelMatrix="0 -0.14 0  -0.14 1.56 -0.14  0 -0.14 0"
                divisor="1"
                preserveAlpha="true"
              />
            </filter>
          </defs>
        </svg>
        {heroData.backgroundMode === 'gradient' ? (
          <div
            className="hero__video"
            style={{
              background: 'linear-gradient(135deg, #06182E 0%, #0A2E47 50%, #0E4D45 100%)',
            }}
            aria-hidden="true"
          />
        ) : heroData.backgroundMode === 'image' ? (
          <img
            src={heroData.backgroundImageUrl || heroClinicalBg}
            alt=""
            className="hero__video"
            width={1920}
            height={1080}
            fetchPriority="high"
            aria-hidden="true"
          />
        ) : (
          <video
            ref={heroVideoRef}
            className="hero__video"
            src={heroBgVideo}
            autoPlay={!isHeroVideoPaused}
            muted
            loop
            playsInline
            preload="auto"
            width={1920}
            height={1080}
            aria-hidden="true"
          />
        )}
        <div className="hero__overlay" aria-hidden="true" />

        <div className="container hero__content">
          <div className="hero__badge">
            <span className="hero__badge-dot" aria-hidden="true" />
            <span>
              {lang !== 'en'
                ? (t.verifiedBadge || heroData.badgeText)
                : heroData.badgeText}
            </span>
          </div>

          <h1 className="hero__title">
            {lang !== 'en' && t.heroHeadingPart1 ? (
              <>
                {t.heroHeadingPart1} <em>{t.heroHeadingPart2}</em>
              </>
            ) : (
              <>
                {heroData.headline} <em>{heroData.headlineHighlight}</em>
              </>
            )}
          </h1>

          <p className="hero__subtitle">
            {lang !== 'en'
              ? (t.heroSubtext || heroData.subheadline)
              : heroData.subheadline}
          </p>

          <div className="hero__ctas">
            <button type="button" onClick={() => onOpenBooking()} className="btn btn-gold">
              <CalendarCheck size={18} aria-hidden="true" />
              <span>{lang !== 'en' ? (t.bookAppointment || heroData.primaryCtaText) : heroData.primaryCtaText}</span>
            </button>
            <a href="#contact" className="btn btn-outline-light">
              <PhoneCall size={18} aria-hidden="true" />
              <span>{lang !== 'en' ? (t.emergencyServicesBtn || heroData.secondaryCtaText) : heroData.secondaryCtaText}</span>
            </a>
            <Link to="/health-videos" className="hero__video-link">
              <PlayCircle size={20} aria-hidden="true" />
              <span>{lang !== 'en' ? (t.watchHealthSeriesBtn || heroData.videoCtaText) : heroData.videoCtaText}</span>
            </Link>
          </div>
        </div>

        <a href="#services" className="hero__scroll" aria-label="Scroll to medical services">
          <ArrowDown size={18} aria-hidden="true" />
        </a>
      </section>

      <IntroVideoDialog isOpen={isIntroOpen} onClose={handleIntroClose} />

      {/* ========================================================= */}
      {/* C. OUR SERVICES SECTION */}
      {/* ========================================================= */}
      <section
        id="services"
        style={{
          padding: '104px 0 112px 0',
          backgroundColor: '#f4fbf9',
          position: 'relative',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(0, 75, 112, 0.1)',
        }}
      >
        {/* Subtle Ambient Glows */}
        <div
          style={{
            position: 'absolute',
            top: '5%',
            left: '-8%',
            width: '550px',
            height: '550px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 137, 167, 0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
            filter: 'blur(70px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '5%',
            right: '-8%',
            width: '550px',
            height: '550px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(46, 168, 67, 0.05) 0%, transparent 70%)',
            pointerEvents: 'none',
            filter: 'blur(70px)',
          }}
        />

        <div
          style={{
            width: '100%',
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '0 clamp(16px, 4vw, 36px)',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {/* Section Header */}
          <div style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto 42px auto' }}>
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              {t.servicesBadge || 'Our Medical Services'}
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.1rem, 4vw, 3.25rem)',
                fontWeight: 600,
                color: '#002b44',
                marginBottom: '16px',
                letterSpacing: '-0.01em',
                lineHeight: 1.12,
                textWrap: 'balance',
              }}
            >
              {lang === 'en' ? (
                <>
                  Comprehensive{' '}
                  <span style={{ color: '#0089a7', fontStyle: 'italic' }}>
                    Healthcare Services
                  </span>
                </>
              ) : (
                <span style={{ color: '#002b44' }}>
                  {t.servicesTitle || 'सर्वसमावेशक आरोग्य सेवा'}
                </span>
              )}
            </h2>

            <p style={{ fontSize: '1.02rem', color: '#425a6b', lineHeight: 1.65, margin: '0 auto', maxWidth: '640px' }}>
              {t.servicesSubtitle ||
                'Inocare 360 brings together state-of-the-art clinical expertise, diagnostics, automated prescriptions, and emergency response into one seamless patient journey.'}
            </p>

            {/* Interactive Category Filter Pills */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '28px',
                padding: '6px',
                backgroundColor: '#FFFFFF',
                borderRadius: '9999px',
                border: '1px solid rgba(0, 75, 112, 0.12)',
                boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
              }}
            >
              {[
                { id: 'all', label: t.srvTabAll || 'All Services (6)' },
                { id: 'clinical', label: t.srvTabClinical || 'Consultations & Booking' },
                { id: 'diagnostic', label: t.srvTabDiagnostic || 'Diagnostics & Reports' },
                { id: 'emergency', label: t.srvTabEmergency || 'Pharmacy & Emergency' },
              ].map((tab) => {
                const isActive = servicesCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setServicesCategory(tab.id)}
                    style={{
                      padding: '9px 20px',
                      borderRadius: '9999px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: isActive ? '#FFFFFF' : '#425a6b',
                      background: isActive ? '#004b70' : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: isActive ? '0 8px 20px -4px rgba(0, 43, 68, 0.25)' : 'none',
                      transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 Services Grid */}
          <div className="grid-3" style={{ gap: '28px', alignItems: 'stretch' }}>
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onSelect={() => onOpenBooking()}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* E. INOCARE MEDICAL KNOWLEDGE & HEALTH HUB (DARK GLASS BAND) */}
      {/* ========================================================= */}
      <section
        id="health-hub-directory"
        style={{
          padding: '96px 0 104px 0',
          background: 'radial-gradient(circle at top right, #0089a7 0%, #004b70 42%, #002b44 100%)',
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
          maxWidth: '100vw',
          boxSizing: 'border-box',
        }}
      >
        {/* Subtle Ambient Dots Texture */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle, #bce8db 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            opacity: 0.06,
            pointerEvents: 'none',
          }}
        />

        <div style={{ width: '100%', boxSizing: 'border-box', position: 'relative', zIndex: 2 }}>
          {/* Header with Title (Centered in the middle) */}
          <div
            style={{
              width: '100%',
              padding: '0 clamp(20px, 4vw, 56px)',
              boxSizing: 'border-box',
              textAlign: 'center',
              marginBottom: '40px',
            }}
          >
            <div style={{ maxWidth: '780px', margin: '0 auto' }}>
              <div className="eyebrow eyebrow--light" style={{ justifyContent: 'center' }}>
                {t.hub_section_badge || 'MEDICAL KNOWLEDGE & CLINICAL HUB'}
              </div>

              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(2.1rem, 4vw, 3.25rem)',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  marginBottom: '14px',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.12,
                  textWrap: 'balance',
                }}
              >
                {lang === 'en' ? (
                  <>
                    Explore Evidence-Based{' '}
                    <span style={{ color: '#7ef0a6', fontStyle: 'italic' }}>
                      Health Resources &amp; Guides
                    </span>
                  </>
                ) : (
                  <span style={{ color: '#FFFFFF' }}>
                    {t.hub_section_title || 'प्रमाणित आरोग्य माहिती व संसाधने'}
                  </span>
                )}
              </h2>

              <p style={{ fontSize: '1.02rem', color: 'rgba(255, 255, 255, 0.78)', lineHeight: 1.65, maxWidth: '660px', margin: '0 auto' }}>
                {t.hub_section_subtitle || 'Access physician-authored guides, daily wellness advice, disease symptom directories, surgical treatment overviews, and specialist video lectures.'}
              </p>
            </div>
          </div>

          {/* Static Single-Line Row for All 5 Cards (Full Width, Dark Glass Cards) */}
          <div
            className="no-scrollbar"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(210px, 1fr))',
              gap: '18px',
              padding: '12px clamp(20px, 4vw, 56px) 24px clamp(20px, 4vw, 56px)',
              overflowX: 'auto',
            }}
          >
            {HEALTH_HUB_CARDS.map((card) => {
              const IconComp = card.icon;
              const cardTitle = t[`hub_${card.id}_title`] || card.title;
              const cardBadge = t[`hub_${card.id}_badge`] || card.badge;
              const cardTagline = t[`hub_${card.id}_tagline`] || card.tagline;
              const cardDesc = t[`hub_${card.id}_summary`] || card.description;
              const cardCta = t[`hub_${card.id}_cta`] || card.cta;

              return (
                <div
                  key={card.id}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    padding: '26px 20px',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    position: 'relative',
                    transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.09)';
                    e.currentTarget.style.borderColor = 'rgba(198, 164, 99, 0.55)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.14)';
                  }}
                >
                  {/* Watermark Step Number */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '14px',
                      right: '18px',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '42px',
                      fontWeight: 700,
                      color: '#ffa94d',
                      opacity: 0.16,
                      userSelect: 'none',
                      pointerEvents: 'none',
                      lineHeight: 1,
                    }}
                  >
                    {card.num}
                  </div>

                  <div>
                    {/* Top Icon & Category Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '18px' }}>
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '14px',
                          background: 'rgba(46, 168, 67, 0.18)',
                          border: '1px solid rgba(126, 240, 166, 0.25)',
                          color: '#7ef0a6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <IconComp size={22} strokeWidth={2.1} />
                      </div>

                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          backgroundColor: 'rgba(245, 130, 32, 0.16)',
                          border: '1px solid rgba(245, 130, 32, 0.35)',
                          color: '#ffa94d',
                          fontSize: '10px',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {cardBadge}
                      </span>
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.38rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '4px', lineHeight: 1.2 }}>
                      {cardTitle}
                    </h3>

                    <div style={{ fontSize: '12px', color: '#7ef0a6', fontWeight: 600, marginBottom: '10px' }}>
                      {cardTagline}
                    </div>

                    <p style={{ fontSize: '0.86rem', color: 'rgba(255, 255, 255, 0.76)', lineHeight: 1.55, marginBottom: '16px' }}>
                      {cardDesc}
                    </p>

                    {/* Micro Checkpoints */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '20px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      {card.checkpoints.map((pt, pIdx) => {
                        const ptText = pIdx === 0 ? (t[`hub_${card.id}_check1`] || pt) : (t[`hub_${card.id}_check2`] || pt);
                        return (
                          <div key={pIdx} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#bce8db', fontWeight: 500 }}>
                            <CheckCircle2 size={13} color="#7ef0a6" style={{ flexShrink: 0 }} />
                            <span style={{ lineHeight: 1.35 }}>{ptText}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Action Link */}
                  <Link
                    to={card.link}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      color: '#FFFFFF',
                      fontWeight: 600,
                      fontSize: '12.5px',
                      textDecoration: 'none',
                      border: '1px solid rgba(255, 255, 255, 0.22)',
                      transition: 'all 0.25s ease',
                      width: '100%',
                      boxSizing: 'border-box',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)';
                      e.currentTarget.style.borderColor = 'transparent';
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.22)';
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                  >
                    <span>{cardCta}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Bottom High-Trust Strip (Edge-To-Edge Container Alignment) */}
          <div
            style={{
              width: '100%',
              padding: '0 clamp(20px, 4vw, 56px)',
              boxSizing: 'border-box',
              marginTop: '32px',
            }}
          >
            <div
              style={{
                padding: '22px 28px',
                borderRadius: '24px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '20px',
                boxShadow: '0 16px 40px rgba(0, 15, 28, 0.22)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(46, 168, 67, 0.2)',
                    border: '1px solid rgba(126, 240, 166, 0.3)',
                    color: '#7ef0a6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF' }}>
                    {t.need_guidance || 'Looking for personalized clinical care and diagnosis?'}
                  </div>
                  <div style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.76)' }}>
                    {t.need_guidance_sub || 'Consult with over 250+ certified specialists across 30+ hospital departments.'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="btn btn-gold"
                  style={{
                    padding: '12px 24px',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                  }}
                >
                  <span>{t.bookAppointment || 'Book Doctor Appointment'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* F. WHY CHOOSE US SECTION */}
      {/* ========================================================= */}
      <section id="about" style={{ padding: '104px 0', backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
              gap: '60px',
              alignItems: 'center',
            }}
          >
            {/* Left: Benefits with Ivory Pillar Cards */}
            <div>
              <div className="eyebrow">
                {t.whyBadge || 'Why Choose Us'}
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(2.1rem, 4vw, 3.1rem)',
                  fontWeight: 600,
                  color: '#002b44',
                  marginBottom: '16px',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.12,
                  textWrap: 'balance',
                }}
              >
                {t.whyTitle || 'High Quality Care for You and Your Family'}
              </h2>
              <p style={{ fontSize: '1rem', color: '#425a6b', lineHeight: 1.65, marginBottom: '28px' }}>
                {t.whySubtitle || 'We combine clinical excellence with digital simplicity to provide complete health transparency and peace of mind.'}
              </p>

              {/* 5 Core Benefits */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {localizedWhyChooseUs.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: '16px',
                      alignItems: 'flex-start',
                      backgroundColor: '#f4fbf9',
                      border: '1px solid rgba(0, 75, 112, 0.12)',
                      borderRadius: '18px',
                      padding: '15px 18px',
                      transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#e3f7f2',
                        border: '1px solid #bce8db',
                        color: '#2ea843',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      <CheckCircle2 size={18} strokeWidth={2.5} />
                    </div>
                    <div>
                      <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 600, color: '#002b44', marginBottom: '3px', lineHeight: 1.2 }}>
                        {item.title}
                      </h4>
                      <p style={{ fontSize: '0.88rem', color: '#425a6b', lineHeight: 1.55 }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Healthcare Illustration / Visual Cards */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  borderRadius: '32px',
                  overflow: 'hidden',
                  boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.18)',
                  border: '1px solid rgba(245, 130, 32, 0.38)',
                  position: 'relative',
                }}
              >
                <img
                  src={medicalCommandCenterImg}
                  alt="Modern Hospital Diagnostics"
                  style={{ width: '100%', height: '500px', objectFit: 'cover', objectPosition: 'center center', display: 'block' }}
                />

                <div
                  style={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '20px',
                    right: '20px',
                    background: 'rgba(0, 43, 68, 0.92)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    borderRadius: '20px',
                    padding: '18px 20px',
                    boxShadow: '0 16px 36px rgba(0, 15, 28, 0.3)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF' }}>
                        {t.commandCenter || 'INOCARE Medical Command Center'}
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#7ef0a6', fontWeight: 600, marginTop: '2px' }}>
                        {t.emergencyTriageActive || '● 24/7 Live Emergency Triage Active'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenBooking()}
                      className="btn btn-gold btn-sm"
                      style={{ padding: '9px 18px', fontSize: '12.5px' }}
                    >
                      {t.bookNow || 'Book Now'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CONTACT US SECTION */}
      {/* ========================================================= */}
      <section id="contact" style={{ padding: '100px 0', backgroundColor: '#e8f5f1', borderTop: '1px solid rgba(0, 75, 112, 0.1)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
              gap: '50px',
              alignItems: 'start',
            }}
          >
            {/* Left Contact Details */}
            <div>
              <div className="eyebrow">
                {t.contactBadge || 'Get In Touch'}
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(2.1rem, 4vw, 3.1rem)',
                  fontWeight: 600,
                  color: '#002b44',
                  marginBottom: '16px',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.12,
                  textWrap: 'balance',
                }}
              >
                {t.contactTitle || 'We Are Here to Support You'}
              </h2>
              <p style={{ fontSize: '1rem', color: '#425a6b', lineHeight: 1.65, marginBottom: '28px' }}>
                {t.contactSubtitle || 'Have questions about treatments, doctor appointments, or corporate health insurance? Send us a message and our patient care team will get back to you promptly.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#FFFFFF', border: '1px solid rgba(0, 75, 112, 0.12)', borderRadius: '18px', padding: '14px 18px', boxShadow: '0 6px 20px -6px rgba(0, 43, 68, 0.06)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#e3f7f2', color: '#004b70', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#627a8a', fontWeight: 600 }}>{t.contactHelplineLabel || 'Helpline & Appointments'}</div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#002b44' }}>1800-360-CARE / (555) 234-5678</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#FFFFFF', border: '1px solid rgba(0, 75, 112, 0.12)', borderRadius: '18px', padding: '14px 18px', boxShadow: '0 6px 20px -6px rgba(0, 43, 68, 0.06)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#e3f7f2', color: '#2ea843', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#627a8a', fontWeight: 600 }}>{t.contactEmailLabel || 'Medical Support Email'}</div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#002b44' }}>care@inocare360.com</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#FFFFFF', border: '1px solid rgba(0, 75, 112, 0.12)', borderRadius: '18px', padding: '14px 18px', boxShadow: '0 6px 20px -6px rgba(0, 43, 68, 0.06)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#fff7ed', color: '#c95f08', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#627a8a', fontWeight: 600 }}>{t.contactAddressLabel || 'Hospital Campus Location'}</div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#002b44' }}>{t.contactAddressValue || '742 Healthcare Boulevard, Medical Enclave'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Contact Form Card */}
            <div
              className="card"
              style={{
                padding: '38px',
                borderRadius: '32px',
                border: '1px solid rgba(245, 130, 32, 0.35)',
                boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.16)',
              }}
            >
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 600, color: '#002b44', marginBottom: '6px' }}>
                {t.formTitle || 'Send Us a Message'}
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#425a6b', marginBottom: '24px' }}>
                {t.formSubtitle || 'Fill out the form below and our medical team will reach out.'}
              </p>

              <form onSubmit={handleContactSubmit}>
                <div className="form-group">
                  <label htmlFor="home-contact-name" className="form-label">{t.fullName || 'Full Name *'}</label>
                  <input
                    id="home-contact-name"
                    type="text"
                    className="form-input"
                    placeholder={t.fullNamePlaceholder || 'e.g. Eleanor Vance'}
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group">
                    <label htmlFor="home-contact-email" className="form-label">{t.emailAddress || 'Email Address *'}</label>
                    <input
                      id="home-contact-email"
                      type="email"
                      className="form-input"
                      placeholder="name@example.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="home-contact-phone" className="form-label">{t.phoneNumber || 'Phone Number'}</label>
                    <input
                      id="home-contact-phone"
                      type="tel"
                      className="form-input"
                      placeholder="+1 (555) 000-0000"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="home-contact-message" className="form-label">{t.messageInquiry || 'Message / Inquiry *'}</label>
                  <textarea
                    id="home-contact-message"
                    className="form-input"
                    rows={4}
                    placeholder={t.messagePlaceholder || 'Describe your inquiry or symptom...'}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    required
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-gold"
                  style={{ width: '100%', padding: '14px', gap: '8px', fontSize: '0.94rem', fontWeight: 700 }}
                  disabled={contactSubmitting}
                >
                  <Send size={16} />
                  {contactSubmitting ? (t.sendingMessage || 'Sending Message...') : (t.submitInquiry || 'Submit Inquiry')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* G. HEALTH EDUCATION & MEDICAL KNOWLEDGE HUB (CMS DYNAMIC) */}
      
    </div>
  );
}
