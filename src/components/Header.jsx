import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { INITIAL_HEALTH_HUB_CONFIG } from '../admin/data/adminMockData';
import {
  Menu,
  X,
  User,
  ShieldCheck,
  Globe,
  ChevronDown,
  LayoutDashboard,
  Check,
  LogIn,
  BookOpen,
  HeartPulse,
  Pill,
  PlayCircle,
  FileText,
} from 'lucide-react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [healthHubOpen, setHealthHubOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { lang, changeLanguage, t, availableLanguages } = useLanguage();
  const adminCtx = useAdmin();
  const hubConfig = {
    ...INITIAL_HEALTH_HUB_CONFIG,
    ...(adminCtx?.healthHubConfig || {}),
  };

  const healthHubItems = [
    {
      key: 'articles',
      to: '/health-articles',
      icon: BookOpen,
      bg: '#EFF6FF',
      color: '#1D4ED8',
      ...(hubConfig.articles || {}),
    },
    {
      key: 'blogs',
      to: '/health-blogs',
      icon: FileText,
      bg: '#ECFDF5',
      color: '#047857',
      ...(hubConfig.blogs || {}),
    },
    {
      key: 'diseases',
      to: '/diseases',
      icon: HeartPulse,
      bg: '#EEF2FF',
      color: '#4338CA',
      ...(hubConfig.diseases || {}),
    },
    {
      key: 'treatments',
      to: '/treatments',
      icon: Pill,
      bg: '#CCFBF1',
      color: '#0F766E',
      ...(hubConfig.treatments || {}),
    },
    {
      key: 'videos',
      to: '/health-videos',
      icon: PlayCircle,
      bg: '#FEE2E2',
      color: '#B91C1C',
      ...(hubConfig.videos || {}),
    },
  ]
    .filter((item) => item.enabled !== false)
    .map((item) => ({
      ...item,
      title: lang !== 'en' ? (t[`hub_${item.key}_title`] || item.title) : item.title,
      description: lang !== 'en' ? (t[`hub_${item.key}_desc`] || item.description) : item.description,
    }));
  const navigate = useNavigate();
  const location = useLocation();
  const langRef = useRef(null);
  const healthHubRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
      if (healthHubRef.current && !healthHubRef.current.contains(e.target)) {
        setHealthHubOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/#' + id);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentLangObj = availableLanguages.find((l) => l.code === lang) || availableLanguages[0];

  const navLinks = [
    { key: 'home', label: t.home, to: '/' },
    { key: 'about', label: t.about, to: '/about' },
    { key: 'doctors', label: t.doctors, to: '/doctors' },
    { key: 'services', label: t.services, to: '/services' },
    { key: 'contact', label: t.contact, to: '/contact' },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(0, 75, 112, 0.12)',
        transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        boxShadow: scrolled ? '0 10px 35px -10px rgba(0, 43, 68, 0.10)' : '0 1px 4px rgba(0, 43, 68, 0.04)',
      }}
    >
      {/* Top emergency quick bar - aligned with main header */}
      <div
        style={{
          background: 'linear-gradient(90deg, #002b44 0%, #004b70 55%, #0089a7 100%)',
          color: '#FFFFFF',
          fontSize: '12px',
          fontWeight: 600,
          padding: '4px 0',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '0 36px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
          className="header-inner-container"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                background: '#2ea843',
                borderRadius: '9999px',
                padding: '2px 10px',
                fontSize: '10px',
                fontWeight: 800,
                letterSpacing: '0.6px',
              }}
            >
              {t.helplineText}
            </span>
            <span>
              {t.emergencyText} <strong style={{ color: '#ffa94d' }}>1800-360-CARE (2273)</strong>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'rgba(255,255,255,0.88)' }} className="hide-on-mobile">
            <span>{t.certifiedEcosystem || 'Certified JCI & NABL Medical Ecosystem'}</span>
            <span style={{ opacity: 0.45 }}>|</span>
            <span>{t.multiSpecialty || '24/7 Multi-Specialty Hospital'}</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div
        style={{
          width: '100%',
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px',
          gap: '20px',
        }}
        className="header-inner-container"
      >
        {/* Brand Logo - cleanly anchored on the left */}
        <Link
          id="site-navbar-logo"
          to="/"
          onClick={(e) => {
            e.preventDefault();
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              navigate('/');
              window.scrollTo(0, 0);
            }
          }}
          style={{
            textDecoration: 'none',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Logo variant="navbar" size={56} />
        </Link>

        {/* Center Desktop Navigation Links */}
        <nav
          aria-label="Primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '32px',
          }}
          className="desktop-nav"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.to === '/'}
              className="nav-link-luxury"
              onClick={(e) => {
                e.preventDefault();
                if (location.pathname === item.to) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  navigate(item.to);
                  window.scrollTo(0, 0);
                }
              }}
              style={({ isActive }) => ({
                fontSize: '14.5px',
                fontWeight: isActive ? 700 : 600,
                color: isActive ? '#004b70' : '#0a2233',
              })}
            >
              {() => item.label}
            </NavLink>
          ))}

          {/* Health Knowledge Hub Dropdown */}
          <div ref={healthHubRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="nav-link-luxury"
              aria-expanded={healthHubOpen}
              aria-controls="health-hub-menu"
              onClick={() => setHealthHubOpen(!healthHubOpen)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '14.5px',
                fontWeight: 600,
                color:
                  location.pathname.startsWith('/health-') ||
                  location.pathname.startsWith('/diseases') ||
                  location.pathname.startsWith('/treatments')
                    ? '#004b70'
                    : '#0a2233',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              <span>{lang !== 'en' ? (t.nav_healthHub || 'Health Hub') : (hubConfig.menuLabel || t.nav_healthHub || 'Health Hub')}</span>
              <ChevronDown
                size={14}
                style={{
                  transform: healthHubOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>

            {healthHubOpen && (
              <div
                id="health-hub-menu"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '300px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.18)',
                  border: '1px solid rgba(0, 75, 112, 0.12)',
                  padding: '8px',
                  zIndex: 1000,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                {healthHubItems.map((item) => {
                  const IconComp = item.icon;
                  return (
                    <Link
                      key={item.key}
                      to={item.to}
                      onClick={() => setHealthHubOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        color: '#1E293B',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: item.bg, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconComp size={16} />
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{item.title}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{item.description}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Right Desktop Action Section: [Unified Login Button & Roles Dropdown] [Language Dropdown] */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexShrink: 0,
          }}
          className="desktop-actions"
        >
          {/* Language Option Dropdown (Pale Mint Pill) */}
          <div style={{ position: 'relative' }} ref={langRef}>
            <button
              type="button"
              aria-expanded={langDropdownOpen}
              aria-controls="lang-dropdown-menu"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                minHeight: '38px',
                padding: '0 14px',
                borderRadius: '9999px',
                backgroundColor: '#e3f7f2',
                border: '1px solid #bce8db',
                color: '#004b70',
                fontSize: '13.5px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#bce8db';
                e.currentTarget.style.borderColor = '#0089a7';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#e3f7f2';
                e.currentTarget.style.borderColor = '#bce8db';
              }}
              title={t.selectLanguage || "Select Language"}
            >
              <Globe size={15} color="#004b70" />
              <span>{currentLangObj.label}</span>
              <ChevronDown size={13} color="#004b70" />
            </button>

            {langDropdownOpen && (
              <div
                id="lang-dropdown-menu"
                style={{
                  position: 'absolute',
                  top: '44px',
                  right: 0,
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.18)',
                  border: '1px solid rgba(0, 75, 112, 0.12)',
                  width: '170px',
                  padding: '6px',
                  zIndex: 1000,
                  animation: 'fadeIn 0.15s ease-out',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    color: '#627a8a',
                    fontWeight: 800,
                    padding: '6px 10px 4px 10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {t.selectLanguage || 'Select Language'}
                </div>
                {availableLanguages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      changeLanguage(l.code);
                      setLangDropdownOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: lang === l.code ? '#e3f7f2' : 'transparent',
                      color: lang === l.code ? '#004b70' : '#0a2233',
                      fontSize: '13px',
                      fontWeight: lang === l.code ? 700 : 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s',
                    }}
                    onMouseOver={(e) => {
                      if (lang !== l.code) e.currentTarget.style.backgroundColor = '#f4fbf9';
                    }}
                    onMouseOut={(e) => {
                      if (lang !== l.code) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span>{l.label}</span>
                    {lang === l.code && <Check size={14} color="#2ea843" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Merged Single Direct Login Button (Gold-Orange Pill) */}
          <Link
            to="/login"
            className="btn-gold"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              minHeight: '38px',
              padding: '0 20px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 6px 18px -4px rgba(245, 130, 32, 0.36)',
              whiteSpace: 'nowrap',
              transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <LogIn size={15} />
            <span>{t.login || 'Login'}</span>
          </Link>
        </div>

        {/* Mobile Menu Hamburger Toggle */}
        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            padding: '8px',
            color: '#002b44',
            cursor: 'pointer',
            display: 'none',
          }}
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer / Slide Down */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          }}
        >
          {/* Mobile Language Selector */}
          <div style={{ paddingBottom: '12px', borderBottom: '1px solid #E2E8F0' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '8px' }}>
              {t.selectLanguage || 'Select Language'}:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {availableLanguages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => changeLanguage(l.code)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '9999px',
                    border: lang === l.code ? '1.5px solid #004b70' : '1px solid rgba(0, 75, 112, 0.14)',
                    background: lang === l.code ? '#e3f7f2' : '#FFFFFF',
                    color: lang === l.code ? '#004b70' : '#0a2233',
                    fontSize: '13px',
                    fontWeight: lang === l.code ? 700 : 500,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {navLinks.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.to === '/'}
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (location.pathname === item.to) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  navigate(item.to);
                  window.scrollTo(0, 0);
                }
              }}
              style={({ isActive }) => ({
                fontSize: '15px',
                fontWeight: isActive ? 700 : 600,
                color: isActive ? '#004b70' : '#0a2233',
                padding: '6px 0',
                textDecoration: 'none',
              })}
            >
              {item.label}
            </NavLink>
          ))}

          {/* Mobile CMS Health Hub Links */}
          <div style={{ paddingTop: '10px', borderTop: '1px solid rgba(0, 75, 112, 0.12)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#c95f08', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              {lang !== 'en' ? (t.nav_healthHub || 'Health Knowledge Hub') : (hubConfig.menuLabel || t.nav_healthHub || 'Health Knowledge Hub')}:
            </div>
            {healthHubItems.map((item) => {
              const IconComp = item.icon;
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ fontSize: '14px', color: '#334155', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <IconComp size={15} color={item.color} /> {item.title}
                </Link>
              );
            })}
          </div>

          {/* Mobile Login Button */}
          <div
            style={{
              paddingTop: '12px',
              borderTop: '1px solid rgba(0, 75, 112, 0.12)',
            }}
          >
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="btn btn-gold"
              style={{
                width: '100%',
                gap: '8px',
                minHeight: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
              }}
            >
              <LogIn size={16} />
              <span>{t.login || 'Login'}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Responsive Header CSS */}
      <style>{`
        @media (max-width: 1040px) {
          .desktop-nav, .desktop-actions {
            display: none !important;
          }
          .mobile-toggle {
            display: block !important;
          }
        }
        @media (max-width: 640px) {
          .header-inner-container {
            padding: 0 16px !important;
          }
        }
      `}</style>
    </header>
  );
}
