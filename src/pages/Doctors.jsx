import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { DOCTORS } from '../data/mockData';
import DoctorCard from '../components/DoctorCard';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { isPubliclyVisibleDoctor, normalizeDoctorRecord } from '../utils/doctorSync';
import { Search, Stethoscope } from 'lucide-react';

export default function Doctors() {
  const { onOpenBooking, onViewDoctor } = useOutletContext();
  const { t } = useLanguage();
  const adminCtx = useAdmin();
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const allDoctors = useMemo(() => {
    const source = adminCtx ? (adminCtx.doctors || []) : DOCTORS;
    return source.filter(isPubliclyVisibleDoctor).map((doc) => normalizeDoctorRecord(doc));
  }, [adminCtx]);

  const specialties = useMemo(() => {
    const base = ['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'General Medicine'];
    const extra = allDoctors
      .map((d) => d.specialty)
      .filter((s) => s && !base.some((b) => b.toLowerCase() === s.toLowerCase()));
    return [...base, ...Array.from(new Set(extra))];
  }, [allDoctors]);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return allDoctors.filter((doc) => {
      const matchesSpec =
        selectedSpecialty === 'All' || (doc.specialty || '').toLowerCase() === selectedSpecialty.toLowerCase();
      const matchesSearch =
        (doc.name || '').toLowerCase().includes(q) ||
        (doc.specialty || '').toLowerCase().includes(q) ||
        (doc.hospital && String(doc.hospital).toLowerCase().includes(q));
      return matchesSpec && matchesSearch;
    });
  }, [allDoctors, selectedSpecialty, searchTerm]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
          {t.doctorsDirectoryTitle || 'Doctor Directory'}
        </h1>
        <p style={{ fontSize: '14px', color: '#64748B' }}>
          {t.doctorsDirectorySubtitle || 'Browse our team of board-certified clinical specialists, view qualifications, and book instant visits.'}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', maxWidth: '100%' }}>
          {specialties.map((spec) => {
            const specKey = `spec_${spec.replace(/\s+/g, '_')}`;
            const label = t[specKey] || spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  backgroundColor: selectedSpecialty === spec ? '#0D47A1' : '#F1F5F9',
                  color: selectedSpecialty === spec ? '#FFFFFF' : '#475569',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '240px' }}>
          <Search size={16} color="#94A3B8" />
          <input
            type="text"
            placeholder={t.searchDoctorsPlaceholder || 'Search by doctor name or clinic...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ padding: '8px 12px', fontSize: '13px' }}
          />
        </div>
      </div>

      {/* Doctors Grid */}
      {filtered.length > 0 ? (
        <div className="grid-3">
          {filtered.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
              onViewProfile={onViewDoctor}
              onBookAppointment={(id) => onOpenBooking(id)}
            />
          ))}
        </div>
      ) : (
        <div
          className="card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#EFF6FF',
              color: '#0D47A1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Stethoscope size={28} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
            {t.noDoctorsMatching || 'No Specialists Found'}
          </h3>
          <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '420px', margin: 0 }}>
            No specialists match your current search or specialty filter.
          </p>
        </div>
      )}
    </div>
  );
}
