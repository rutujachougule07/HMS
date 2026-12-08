import React from 'react';
import { X, Star, MapPin, Award, GraduationCap, Clock, Calendar, CheckCircle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function DoctorDetailModal({ doctor, isOpen, onClose, onBookAppointment }) {
  const { t } = useLanguage();
  if (!isOpen || !doctor) return null;

  const specialtyKey = `spec_${(doctor.specialty || '').replace(/\s+/g, '_')}`;
  const localizedSpecialty = t[specialtyKey] || doctor.specialty;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, #0D47A1 0%, #1976D2 100%)', color: '#FFFFFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={24} color="#00BFA5" />
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF' }}>
                {t.verifiedSpecialistProfile || 'Verified Specialist Profile'}
              </h3>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
                {t.boardCertifiedPractitioner || 'INOCARE Board Certified Medical Practitioner'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: '#FFFFFF',
              border: 'none',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Doctor Header Banner */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <img
              src={doctor.image}
              alt={doctor.name}
              style={{
                width: '110px',
                height: '110px',
                borderRadius: '16px',
                objectFit: 'cover',
                boxShadow: '0 8px 20px rgba(13, 71, 161, 0.15)',
                border: '3px solid #EBF3FF',
              }}
            />
            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1E293B' }}>{doctor.name}</h2>
                <span className="badge badge-green">
                  <CheckCircle size={12} /> {t.doctorVerified || 'Verified'}
                </span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#0D47A1', marginTop: '2px' }}>
                {doctor.title}
              </div>
              <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>
                {localizedSpecialty} • {doctor.experience}
              </div>

              {/* Rating and Reviews */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={16} fill="#F59E0B" color="#F59E0B" />
                  <strong style={{ fontSize: '14px', color: '#1E293B' }}>{doctor.rating}</strong>
                  <span style={{ fontSize: '13px', color: '#64748B' }}>({doctor.reviewsCount} reviews)</span>
                </div>
                <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 700 }}>
                  Fee: <span style={{ color: '#43A047' }}>{doctor.fee}</span>
                </div>
              </div>
            </div>
          </div>

          {/* About & Bio */}
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginBottom: '6px' }}>
              {t.about || 'About Doctor'}
            </h4>
            <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
              {doctor.bio}
            </p>
          </div>

          {/* Grid of Key Info */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            <div style={{ background: '#F8FAFF', padding: '12px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0D47A1', marginBottom: '4px' }}>
                <GraduationCap size={18} />
                <strong style={{ fontSize: '13px' }}>{t.education || 'Education & Fellowship'}</strong>
              </div>
              <p style={{ fontSize: '13px', color: '#334155' }}>{doctor.education}</p>
            </div>

            <div style={{ background: '#F8FAFF', padding: '12px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0D47A1', marginBottom: '4px' }}>
                <MapPin size={18} />
                <strong style={{ fontSize: '13px' }}>{t.hospitalAffiliation || 'Hospital Location'}</strong>
              </div>
              <p style={{ fontSize: '13px', color: '#334155' }}>{doctor.hospital}</p>
            </div>

            <div style={{ background: '#F8FAFF', padding: '12px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#43A047', marginBottom: '4px' }}>
                <Calendar size={18} />
                <strong style={{ fontSize: '13px' }}>{t.doc_available || 'Consultation Days'}</strong>
              </div>
              <p style={{ fontSize: '13px', color: '#334155' }}>{doctor.availability}</p>
            </div>

            <div style={{ background: '#F8FAFF', padding: '12px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#43A047', marginBottom: '4px' }}>
                <Clock size={18} />
                <strong style={{ fontSize: '13px' }}>{t.doc_timings || 'Clinic Working Hours'}</strong>
              </div>
              <p style={{ fontSize: '13px', color: '#334155' }}>{doctor.timing}</p>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t.close || 'Close'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onBookAppointment(doctor.id);
            }}
          >
            <Calendar size={16} /> {t.bookAppointment || 'Book Appointment'}
          </button>
        </div>
      </div>
    </div>
  );
}
