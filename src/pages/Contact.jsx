import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { useData } from '../context/DataContext';
import { CONTACT_LOCALIZATION } from '../utils/publicPageLocalization';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Sparkles,
  Calendar,
  PhoneCall,
  ChevronRight,
} from 'lucide-react';

export default function Contact() {
  const { t, lang } = useLanguage();
  const loc = lang !== 'en' ? CONTACT_LOCALIZATION[lang] : null;
  const adminCtx = useAdmin();
  const contactContent = adminCtx?.contactContent;
  const dataCtx = useData();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: 'general',
    message: '',
  });

  const [formStatus, setFormStatus] = useState('idle'); // 'idle' | 'submitting' | 'success'

  const contactCards = [
    {
      icon: PhoneCall,
      color: '#e53935',
      bg: '#fef2f2',
      title: loc?.emergencyTitle || contactContent?.emergencyTitle || t.emergencyCardTitle || 'Emergency Trauma Helpline',
      desc: loc?.emergencyDesc || contactContent?.emergencyDesc || t.emergencyCardDesc || '24/7 dedicated trauma desk, ambulance dispatch, and ICU emergency admission.',
      detail: contactContent?.emergencyDetail || '1800-360-CARE (2273)',
    },
    {
      icon: Calendar,
      color: '#004b70',
      bg: '#e3f7f2',
      title: loc?.appointmentTitle || contactContent?.appointmentTitle || t.apptCardTitle || 'Doctor Appointments Desk',
      desc: loc?.appointmentDesc || contactContent?.appointmentDesc || t.apptCardDesc || 'Schedule, reschedule, or inquire about specialist consultation timings and slots.',
      detail: contactContent?.appointmentDetail || '+1 (800) 555-0199',
    },
    {
      icon: Mail,
      color: '#2ea843',
      bg: '#e8f5f1',
      title: loc?.recordsTitle || contactContent?.supportTitle || t.recordsCardTitle || 'Medical Support & Records',
      desc: loc?.recordsDesc || contactContent?.supportDesc || t.recordsCardDesc || 'Inquiries regarding diagnostic reports, e-prescriptions, and insurance approvals.',
      detail: contactContent?.supportDetail || 'support@inocare360.com',
    },
    {
      icon: MapPin,
      color: '#c95f08',
      bg: '#fff7ed',
      title: loc?.campusTitle || contactContent?.campusTitle || t.campusCardTitle || 'Central Hospital Campus',
      desc: loc?.campusDesc || contactContent?.campusDesc || t.campusCardDesc || 'Main multi-specialty clinical hospital pavilion and diagnostic testing center.',
      detail: contactContent?.campusDetail || '742 Healthcare Blvd, Medical Enclave',
    },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormStatus('submitting');

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department,
      message: formData.message.trim(),
    };

    // Immediately record to Admin & Data context
    if (adminCtx && adminCtx.addInquiry) {
      adminCtx.addInquiry(payload);
    } else if (dataCtx && dataCtx.addInquiry) {
      dataCtx.addInquiry(payload);
    }

    if (dataCtx && dataCtx.showToast) {
      dataCtx.showToast('Your medical inquiry has been received! Our care team will review it shortly.', 'success');
    }

    setTimeout(() => {
      setFormStatus('success');
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        department: 'general',
        message: '',
      });
      setTimeout(() => setFormStatus('idle'), 6000);
    }, 400);
  };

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
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(126, 240, 166, 0.18) 0%, transparent 70%)',
            top: '-80px',
            right: '-50px',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '800px' }}>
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
              <span style={{ color: '#FFFFFF' }}>{t.contact || 'Contact Us'}</span>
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
              <span>{loc?.heroBadge || contactContent?.heroBadge || t.contactHeroBadge || '24/7 PATIENT ADVOCACY & CLINICAL SUPPORT'}</span>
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
              {loc?.heroTitle || contactContent?.heroTitle || t.contactHeroTitle || 'Contact Our Medical Center'}
            </h1>

            <p
              style={{
                fontSize: '16px',
                color: 'rgba(255, 255, 255, 0.84)',
                lineHeight: 1.7,
                marginBottom: '26px',
              }}
            >
              {loc?.heroSubtitle || contactContent?.heroSubtitle || t.contactHeroSubtitle || 'Reach our trauma desk, book outpatient visits, inquire about lab results, or visit our central hospital campus.'}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e6fff0', fontSize: '14px', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#7ef0a6" />
                <span>{loc?.badge1 || contactContent?.badge1 || '24/7 Toll-Free Medical Support'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e6fff0', fontSize: '14px', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#7ef0a6" />
                <span>{loc?.badge2 || contactContent?.badge2 || 'Under 15-Minute Emergency Response'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quick Contact Cards */}
      <section style={{ transform: 'translateY(-28px)', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
            }}
          >
            {contactCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="card"
                  style={{
                    padding: '26px',
                    borderRadius: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                    border: '1px solid rgba(0, 75, 112, 0.12)',
                  }}
                >
                  <div>
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '14px',
                        backgroundColor: card.bg,
                        color: card.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '14px',
                      }}
                    >
                      <Icon size={22} />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', fontWeight: 600, color: '#002b44', marginBottom: '6px' }}>
                      {card.title}
                    </h3>
                    <p style={{ fontSize: '13.5px', color: '#425a6b', lineHeight: 1.55, marginBottom: '14px' }}>
                      {card.desc}
                    </p>
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: card.color,
                        padding: '10px 14px',
                        backgroundColor: card.bg,
                        borderRadius: '12px',
                        display: 'inline-block',
                        wordBreak: 'break-word',
                        letterSpacing: '0.2px',
                      }}
                    >
                      {card.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Section: Contact Form */}
      <section id="contact-form" style={{ padding: '40px 0 90px' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '32px',
                padding: '40px',
                border: '1px solid rgba(245, 130, 32, 0.35)',
                boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.16)',
              }}
            >
              <div style={{ marginBottom: '28px', textAlign: 'center' }}>
                <div className="eyebrow" style={{ justifyContent: 'center' }}>
                  {t.formBadge || 'DIRECT PATIENT INQUIRY'}
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
                  {t.formTitle || 'Send Our Medical Team a Message'}
                </h2>
                <p style={{ fontSize: '14.5px', color: '#425a6b', maxWidth: '540px', margin: '0 auto' }}>
                  {t.formSubtitle || 'Fill out the form below. Our clinical care coordinators review incoming messages within 2 hours.'}
                </p>
              </div>

              {formStatus === 'success' && (
                <div
                  style={{
                    backgroundColor: '#e3f7f2',
                    border: '1.5px solid #2ea843',
                    borderRadius: '14px',
                    padding: '16px',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                  }}
                >
                  <CheckCircle2 size={20} color="#2ea843" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#228634', fontSize: '14px' }}>
                      {t.messageSentSuccess || 'Message Sent Successfully!'}
                    </strong>
                    <div style={{ color: '#0a2233', fontSize: '13px', marginTop: '2px' }}>
                      {t.messageSentSuccessDesc || 'Thank you! Our patient desk has received your inquiry and will reach out to you shortly.'}
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a2233', marginBottom: '6px' }}>
                    {t.fullName || 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.fullNamePlaceholder || 'Enter Name'}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(0, 75, 112, 0.18)',
                      fontSize: '14px',
                      color: '#0a2233',
                      backgroundColor: '#f4fbf9',
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a2233', marginBottom: '6px' }}>
                      {t.emailAddress || 'Email Address *'}
                    </label>
                    <input
                      type="email"
                      required
                      placeholder={t.emailPlaceholder || 'Enter Email'}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid rgba(0, 75, 112, 0.18)',
                        fontSize: '14px',
                        color: '#0a2233',
                        backgroundColor: '#f4fbf9',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a2233', marginBottom: '6px' }}>
                      {t.phoneNumber || 'Phone Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder={t.phonePlaceholder || 'Enter Phone No'}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid rgba(0, 75, 112, 0.18)',
                        fontSize: '14px',
                        color: '#0a2233',
                        backgroundColor: '#f4fbf9',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a2233', marginBottom: '6px' }}>
                    {t.inquiryDepartment || 'Inquiry Department'}
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(0, 75, 112, 0.18)',
                      fontSize: '14px',
                      color: '#0a2233',
                      backgroundColor: '#f4fbf9',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="general">{t.deptGeneral || 'General Healthcare Inquiry'}</option>
                    <option value="appointment">{t.deptAppointment || 'Doctor Appointment Booking'}</option>
                    <option value="diagnostic">{t.deptDiagnostic || 'Diagnostic Lab & Pathology Reports'}</option>
                    <option value="insurance">{t.deptInsurance || 'Insurance Pre-Auth & Billing'}</option>
                    <option value="feedback">{t.deptFeedback || 'Feedback & Patient Experience'}</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a2233', marginBottom: '6px' }}>
                    {t.messageInquiry || 'Your Message / Health Inquiry *'}
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder={t.messagePlaceholder || 'Describe your inquiry, symptoms, or question...'}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(0, 75, 112, 0.18)',
                      fontSize: '14px',
                      color: '#0a2233',
                      backgroundColor: '#f4fbf9',
                      resize: 'vertical',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={formStatus === 'submitting'}
                  className="btn btn-gold"
                  style={{
                    minHeight: '48px',
                    fontSize: '15px',
                    fontWeight: 700,
                    width: '100%',
                    gap: '8px',
                  }}
                >
                  <Send size={16} />
                  <span>
                    {formStatus === 'submitting'
                      ? (t.submittingMessage || 'Submitting Message...')
                      : (t.submitMessage || 'Submit Message')}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
