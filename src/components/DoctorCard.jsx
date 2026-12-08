import React from 'react';
import { Calendar, Clock, Star, CheckCircle, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function DoctorCard({ doctor, onViewProfile, onBookAppointment }) {
  const { t, lang } = useLanguage();

  const specialtyKey = `spec_${(doctor.specialty || '').replace(/\s+/g, '_')}`;
  const localizedSpecialty = t[specialtyKey] || doctor.specialty;

  // Localize experience string (e.g., "11+ Years Experience")
  const localizedExperience = React.useMemo(() => {
    if (!doctor.experience || lang === 'en') return doctor.experience;
    const match = doctor.experience.match(/^(\d+\+?)\s*Years?\s*Experience/i);
    if (match) {
      const num = match[1];
      if (lang === 'mr') return `${num} वर्षे अनुभव`;
      if (lang === 'hi') return `${num} वर्ष का अनुभव`;
    }
    return doctor.experience;
  }, [doctor.experience, lang]);

  // Localize availability days (e.g., "Tue - Sat", "Mon, Wed, Fri", "Daily")
  const localizedAvailability = React.useMemo(() => {
    if (!doctor.availability || lang === 'en') return doctor.availability;
    const dayMap = {
      mr: {
        'Mon': 'सोम', 'Tue': 'मंगळ', 'Wed': 'बुध', 'Thu': 'गुरु',
        'Fri': 'शुक्र', 'Sat': 'शनि', 'Sun': 'रवि',
        'Daily': 'दररोज', 'All Days': 'सर्व दिवस'
      },
      hi: {
        'Mon': 'सोम', 'Tue': 'मंगल', 'Wed': 'बुध', 'Thu': 'गुरु',
        'Fri': 'शुक्र', 'Sat': 'शनि', 'Sun': 'रवि',
        'Daily': 'प्रतिदिन', 'All Days': 'सभी दिन'
      }
    };
    const currentMap = dayMap[lang] || {};
    let text = doctor.availability;
    Object.entries(currentMap).forEach(([enDay, localDay]) => {
      text = text.replace(new RegExp(`\\b${enDay}\\b`, 'g'), localDay);
    });
    return text;
  }, [doctor.availability, lang]);

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '24px',
        padding: '22px',
        height: '100%',
        justifyContent: 'space-between',
        position: 'relative',
        background: '#FFFFFF',
        border: '1px solid rgba(0, 75, 112, 0.12)',
        boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
        transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div>
        {/* Doctor Header Info */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ position: 'relative' }}>
            <img
              src={doctor.image || doctor.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400'}
              alt={doctor.name}
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '16px',
                objectFit: 'cover',
                objectPosition: 'top center',
                border: '2px solid #e3f7f2',
                backgroundColor: '#e8f5f1',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                background: '#2ea843',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #FFFFFF',
              }}
              title="Verified Specialist"
            >
              <CheckCircle size={11} />
            </div>
          </div>

          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#c95f08',
                marginBottom: '3px',
              }}
            >
              {localizedSpecialty}
            </div>
            <h4
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.3rem',
                fontWeight: 600,
                color: '#002b44',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                lineHeight: 1.15,
              }}
            >
              {doctor.name}
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '5px' }}>
              <Star size={13} fill="#f58220" color="#f58220" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#0a2233' }}>{doctor.rating}</span>
              <span style={{ fontSize: '11px', color: '#627a8a' }}>({doctor.reviewsCount})</span>
            </div>
          </div>
        </div>

        {/* Experience & Fee */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f4fbf9',
            border: '1px solid rgba(0, 75, 112, 0.08)',
            padding: '9px 14px',
            borderRadius: '12px',
            marginBottom: '14px',
            fontSize: '12px',
          }}
        >
          <span style={{ color: '#425a6b', fontWeight: 600 }}>{localizedExperience}</span>
          <span style={{ color: '#2ea843', fontWeight: 800, fontSize: '13px' }}>{doctor.fee}</span>
        </div>

        {/* Availability Days and Timings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '18px', paddingTop: '10px', borderTop: '1px solid rgba(0, 75, 112, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', color: '#627a8a' }}>
            <Calendar size={14} color="#004b70" />
            <span>{t.doc_available || 'Available'}: <strong style={{ color: '#0a2233' }}>{localizedAvailability}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', color: '#627a8a' }}>
            <Clock size={14} color="#2ea843" />
            <span>{t.doc_timings || 'Timings'}: <strong style={{ color: '#0a2233' }}>{doctor.timing}</strong></span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div style={{ paddingTop: '4px' }}>
        <button
          type="button"
          className="btn btn-outline-teal btn-sm"
          onClick={() => onViewProfile(doctor)}
          style={{
            width: '100%',
            minHeight: '40px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '0.84rem',
          }}
        >
          <span>{t.doc_viewProfile || 'View Profile'}</span>
        </button>
      </div>
    </div>
  );
}
