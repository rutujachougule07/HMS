import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { useLanguage } from '../context/LanguageContext';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Heart,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleHealthHubClick = () => {
    const scrollTarget = () => {
      const el = document.getElementById('health-hub-directory');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };
    if (location.pathname === '/') {
      scrollTarget();
    } else {
      navigate('/');
      setTimeout(scrollTarget, 120);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer style={{ background: '#002b44', color: 'rgba(255, 255, 255, 0.82)', paddingTop: '40px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
      <div className="container">
        {/* Main Footer Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '32px',
            paddingBottom: '26px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Col 1: About & Logo */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Logo variant="footer" size={76} showTagline={true} />
            <p style={{ fontSize: '0.84rem', lineHeight: 1.5, color: 'rgba(255, 255, 255, 0.7)' }}>
              {t.footerDesc || 'INOCARE 360 is a next-generation integrated healthcare ecosystem bringing world-class specialist doctors, advanced diagnostics, e-prescriptions, and encrypted electronic health records directly to patients.'}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#ffa94d', border: '1px solid rgba(198, 164, 99, 0.4)', padding: '4px 10px', fontSize: '11.5px' }}>
                <ShieldCheck size={13} /> {t.hipaaCompliant || 'HIPAA Compliant'}
              </span>
              <span className="badge" style={{ background: 'rgba(46, 168, 67, 0.16)', color: '#7ef0a6', border: '1px solid rgba(126, 240, 166, 0.3)', padding: '4px 10px', fontSize: '11.5px' }}>
                <CheckCircle2 size={13} /> {t.jciAccredited || 'JCI Accredited'}
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#ffa94d', marginBottom: '12px' }}>
              {t.quickLinks || 'Quick Links'}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.86rem' }}>
              <li>
                <Link to="/" onClick={() => window.scrollTo(0, 0)} style={{ color: 'rgba(255, 255, 255, 0.75)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.75)')}>{t.home || 'Home'}</Link>
              </li>
              <li>
                <Link to="/about" onClick={() => window.scrollTo(0, 0)} style={{ color: 'rgba(255, 255, 255, 0.75)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.75)')}>{t.aboutInocare || 'About Inocare 360'}</Link>
              </li>
              <li>
                <Link to="/doctors" onClick={() => window.scrollTo(0, 0)} style={{ color: 'rgba(255, 255, 255, 0.75)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.75)')}>{t.specialistDoctors || 'Our Specialist Doctors'}</Link>
              </li>
              <li>
                <Link to="/services" onClick={() => window.scrollTo(0, 0)} style={{ color: 'rgba(255, 255, 255, 0.75)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.75)')}>{t.healthcareServices || 'Healthcare Services'}</Link>
              </li>
              <li>
                <Link to="/contact" onClick={() => window.scrollTo(0, 0)} style={{ color: 'rgba(255, 255, 255, 0.75)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.75)')}>{t.contact || 'Contact Us'}</Link>
              </li>
              <li>
                <Link
                  to="/#health-hub-directory"
                  onClick={(e) => {
                    e.preventDefault();
                    handleHealthHubClick();
                  }}
                  style={{ color: 'rgba(255, 255, 255, 0.75)', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')}
                  onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.75)')}
                >
                  {t.nav_healthHub || t.healthHub || 'Health Hub'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Healthcare Services */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#ffa94d', marginBottom: '12px' }}>
              {t.healthcareServices || 'Healthcare Services'}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.86rem' }}>
              <li><span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.serviceCardio || 'Cardiovascular & Heart Care'}</span></li>
              <li><span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.serviceNeuro || 'Neuroscience & Brain Health'}</span></li>
              <li><span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.servicePediatric || 'Pediatric & Infant Care'}</span></li>
              <li><span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.serviceOrtho || 'Orthopedic Joint & Spine Center'}</span></li>
              <li><span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.serviceDiagnostic || 'Diagnostic Pathology & Radiology'}</span></li>
              <li><span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.serviceTrauma || '24/7 Trauma Emergency Hotline'}</span></li>
            </ul>
          </div>

          {/* Col 4: Contact & Newsletter */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#ffa94d', marginBottom: '12px' }}>
              {t.contact || 'Contact Information'}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MapPin size={17} color="#7ef0a6" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>{t.contactAddressValue || '742 Healthcare Boulevard, Medical Enclave, Central City'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={17} color="#ffa94d" style={{ flexShrink: 0 }} />
                <span style={{ color: '#FFFFFF', fontWeight: 600 }}>1800-360-CARE / (555) 019-2831</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={17} color="#bce8db" style={{ flexShrink: 0 }} />
                <span style={{ color: 'rgba(255, 255, 255, 0.75)' }}>care@inocare360.com</span>
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px' }}>
                {t.contactHelplineLabel || 'Helpline & Appointments'}:
              </p>
              {subscribed ? (
                <div style={{ color: '#7ef0a6', fontSize: '0.85rem', fontWeight: 600 }}>
                  ✓ {t.messageSuccess || 'Thank you for subscribing to Inocare 360!'}
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '9999px',
                    padding: '4px 4px 4px 16px',
                  }}
                >
                  <input
                    type="email"
                    className="footer-newsletter-input"
                    aria-label={t.newsletterEmailAria || 'Email address for health journal'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.newsletterEmailPlaceholder || 'Your email address'}
                    required
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#FFFFFF',
                      padding: '8px 4px',
                      fontSize: '0.88rem',
                      flex: 1,
                      minWidth: 0,
                      outline: 'none',
                    }}
                  />
                  <button
                    type="submit"
                    aria-label={t.subscribeAria || 'Subscribe'}
                    style={{
                      background: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
                      color: '#002b44',
                      border: 'none',
                      borderRadius: '50%',
                      width: '38px',
                      height: '38px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 4px 12px rgba(245, 130, 32, 0.35)',
                      transition: 'all 0.25s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.1)')}
                    onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
                  >
                    <Send size={15} strokeWidth={2.3} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Footer Bottom / Copyright */}
        <div
          style={{
            padding: '14px 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            fontSize: '0.8rem',
            color: 'rgba(255, 255, 255, 0.56)',
          }}
        >
          <div>
            {t.allRightsReserved || `© ${new Date().getFullYear()} INOCARE 360 Hospital Management System. All rights reserved.`}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <a href="#privacy" style={{ color: 'rgba(255, 255, 255, 0.7)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.7)')}>{t.privacyPolicy || 'Privacy Policy'}</a>
            <a href="#terms" style={{ color: 'rgba(255, 255, 255, 0.7)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.7)')}>{t.termsOfService || 'Terms & Conditions'}</a>
            <a href="#hipaa" style={{ color: 'rgba(255, 255, 255, 0.7)', transition: 'color 0.2s' }} onMouseEnter={(e) => (e.target.style.color = '#7ef0a6')} onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.7)')}>{t.hipaaSecurity || 'HIPAA Security'}</a>
            <button
              type="button"
              onClick={() => {
                window.scrollTo(0, 0);
                navigate('/superadmin');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 169, 77, 0.45)',
                color: '#ffa94d',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 169, 77, 0.2)';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.color = '#ffa94d';
              }}
            >
              <ShieldCheck size={14} />
              <span>{t.superAdminBtn || 'Super Admin'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
