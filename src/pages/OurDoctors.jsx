import React, { useState, useMemo, useEffect } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { DOCTORS } from '../data/mockData';
import DoctorCard from '../components/DoctorCard';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { isPubliclyVisibleDoctor, normalizeDoctorRecord } from '../utils/doctorSync';
import { DOCTORS_LOCALIZATION } from '../utils/publicPageLocalization';
import {
  Search,
  Filter,
  Sparkles,
  Stethoscope,
  Star,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  ArrowUpDown,
  Clock,
  RotateCcw,
} from 'lucide-react';

export default function OurDoctors() {
  const { t, lang } = useLanguage();
  const loc = lang !== 'en' ? DOCTORS_LOCALIZATION[lang] : null;
  const adminCtx = useAdmin();
  const allDoctors = useMemo(() => {
    const source = adminCtx ? (adminCtx.doctors || []) : DOCTORS;
    return source.filter(isPubliclyVisibleDoctor).map((doc) => normalizeDoctorRecord(doc));
  }, [adminCtx]);
  const outletContext = useOutletContext() || {};
  const onOpenBooking = outletContext.onOpenBooking || (() => {});
  const onViewDoctor = outletContext.onViewDoctor || (() => {});

  const [searchParams] = useSearchParams();
  const urlSpecialty = searchParams.get('specialty');
  const [selectedSpecialty, setSelectedSpecialty] = useState(urlSpecialty || 'All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating'); // 'rating' | 'experience' | 'fee-asc' | 'fee-desc'

  useEffect(() => {
    const spec = searchParams.get('specialty');
    if (spec) {
      setSelectedSpecialty(spec);
    }
  }, [searchParams]);

  const specialties = useMemo(() => {
    const base = [
      'All',
      'Cardiology',
      'Neurology',
      'Pediatrics',
      'Orthopedics',
      'Dermatology',
      'General Medicine',
    ];
    const extra = allDoctors
      .map((d) => d.specialty)
      .filter((s) => s && !base.some((b) => b.toLowerCase() === s.toLowerCase()));
    return [...base, ...Array.from(new Set(extra))];
  }, [allDoctors]);

  // Filter & sort logic
  const filteredAndSortedDoctors = useMemo(() => {
    const q = searchTerm.toLowerCase();
    let result = allDoctors.filter((doc) => {
      const matchesSpec =
        selectedSpecialty === 'All' ||
        (doc.specialty || '').toLowerCase() === selectedSpecialty.toLowerCase();
      const matchesSearch =
        (doc.name || '').toLowerCase().includes(q) ||
        (doc.specialty || '').toLowerCase().includes(q) ||
        (doc.hospital && String(doc.hospital).toLowerCase().includes(q)) ||
        (doc.education && doc.education.toLowerCase().includes(q));
      return matchesSpec && matchesSearch;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'rating') {
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      }
      if (sortBy === 'experience') {
        const expA = parseInt(a.experience, 10) || 0;
        const expB = parseInt(b.experience, 10) || 0;
        return expB - expA;
      }
      if (sortBy === 'fee-asc') {
        const feeA = parseInt(String(a.fee ?? a.consultationFee ?? '').replace(/\D/g, ''), 10) || 0;
        const feeB = parseInt(String(b.fee ?? b.consultationFee ?? '').replace(/\D/g, ''), 10) || 0;
        return feeA - feeB;
      }
      if (sortBy === 'fee-desc') {
        const feeA = parseInt(String(a.fee ?? a.consultationFee ?? '').replace(/\D/g, ''), 10) || 0;
        const feeB = parseInt(String(b.fee ?? b.consultationFee ?? '').replace(/\D/g, ''), 10) || 0;
        return feeB - feeA;
      }
      return 0;
    });

    return result;
  }, [allDoctors, selectedSpecialty, searchTerm, sortBy]);

  const handleClearFilters = () => {
    setSelectedSpecialty('All');
    setSearchTerm('');
    setSortBy('rating');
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
            right: '-60px',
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
              <span style={{ color: '#FFFFFF' }}>{t.doctors || 'Our Doctors'}</span>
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
              <ShieldCheck size={14} />
              <span>{loc?.heroBadge || t.doctorsBadgeTop || 'TOP 1% BOARD-CERTIFIED SPECIALISTS'}</span>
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
              {loc?.heroTitle || t.doctorsDirectoryTitle || 'Consult with Verified Medical Experts'}
            </h1>

            <p
              style={{
                fontSize: '16px',
                color: 'rgba(255, 255, 255, 0.84)',
                lineHeight: 1.7,
                marginBottom: '26px',
              }}
            >
              {loc?.heroSubtitle || t.doctorsDirectorySubtitle || 'Browse our team of top consultants across 30+ medical specialties. View verified credentials, clinical experience, available hospital timings, and book in-person or telehealth consultations instantly.'}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e6fff0', fontSize: '14px', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#7ef0a6" />
                <span>{t.accreditedMD || '100% Accredited MD Specialists'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e6fff0', fontSize: '14px', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#7ef0a6" />
                <span>{t.zeroHiddenFees || 'Zero Hidden Fees'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e6fff0', fontSize: '14px', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#7ef0a6" />
                <span>{t.instantCalendarConfirm || 'Instant Calendar Confirmation'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter, Search & Sort Control Panel */}
      <section style={{ transform: 'translateY(-28px)', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              padding: '24px 28px',
              boxShadow: '0 24px 60px -15px rgba(0, 43, 68, 0.14)',
              border: '1px solid rgba(0, 75, 112, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* Top row: Search input + Sort dropdown */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              {/* Search box */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: '#f4fbf9',
                  border: '1.5px solid rgba(0, 75, 112, 0.18)',
                  borderRadius: '14px',
                  padding: '10px 16px',
                  flex: '1 1 320px',
                  transition: 'all 0.2s ease',
                }}
              >
                <Search size={18} color="#004b70" />
                <input
                  type="text"
                  placeholder={t.searchDoctorsPlaceholder || "Search doctor by name, specialty, or clinic..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    fontSize: '14px',
                    color: '#0a2233',
                    width: '100%',
                    fontWeight: 500,
                  }}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#627a8a',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {loc?.clearText || 'Clear'}
                  </button>
                )}
              </div>

              {/* Sort selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#425a6b', whiteSpace: 'nowrap' }}>
                  <ArrowUpDown size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-2px' }} />
                  {t.sortByLabel || 'Sort By:'}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid rgba(0, 75, 112, 0.18)',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#0a2233',
                    cursor: 'pointer',
                  }}
                >
                  <option value="rating">{t.sortHighestRated || 'Highest Rated (★ 5.0)'}</option>
                  <option value="experience">{t.sortExperience || 'Most Experienced'}</option>
                  <option value="fee-asc">{t.sortFeeAsc || 'Consultation Fee: Low to High'}</option>
                  <option value="fee-desc">{t.sortFeeDesc || 'Consultation Fee: High to Low'}</option>
                </select>
              </div>
            </div>

            {/* Bottom row: Specialty filter pills */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '4px',
              }}
              className="no-scrollbar"
            >
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#425a6b', whiteSpace: 'nowrap', marginRight: '6px' }}>
                <Filter size={13} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-2px' }} />
                {loc?.specialtyLabel || 'Specialty:'}
              </span>
              {specialties.map((spec) => {
                const isSelected = selectedSpecialty === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => setSelectedSpecialty(spec)}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '9999px',
                      fontSize: '13px',
                      fontWeight: 600,
                      border: isSelected ? '1px solid #004b70' : '1px solid rgba(0, 75, 112, 0.14)',
                      backgroundColor: isSelected ? '#004b70' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : '#0a2233',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.25s ease',
                      boxShadow: isSelected ? '0 8px 20px -4px rgba(0, 43, 68, 0.25)' : 'none',
                    }}
                  >
                    {spec === 'All' ? (t.spec_All || 'All') : (t['spec_' + spec.replace(/\s+/g, '_')] || spec)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Doctors Section */}
      <section style={{ padding: '20px 0 80px' }}>
        <div className="container">
          {/* Status Counter */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px',
            }}
          >
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#0a2233' }}>
              {loc?.showingPrefix || 'Showing'}{' '}
              <span style={{ color: '#004b70', fontWeight: 800 }}>
                {filteredAndSortedDoctors.length}
              </span>{' '}
              {loc?.availableSpecialists || 'available specialists'}
              {selectedSpecialty !== 'All' &&
                ` ${loc?.inDepartment || 'in'} ${t['spec_' + selectedSpecialty.replace(/\s+/g, '_')] || selectedSpecialty}`}
              {searchTerm && ` ${loc?.matchingQuery || 'matching'} "${searchTerm}"`}
            </div>

            {(selectedSpecialty !== 'All' || searchTerm || sortBy !== 'rating') && (
              <button
                type="button"
                onClick={handleClearFilters}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'none',
                  border: 'none',
                  color: '#c95f08',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} />
                <span>{loc?.resetFilters || 'Reset Filters'}</span>
              </button>
            )}
          </div>

          {/* Doctors Grid */}
          {filteredAndSortedDoctors.length > 0 ? (
            <div className="grid-3" style={{ gap: '24px' }}>
              {filteredAndSortedDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onViewProfile={() => onViewDoctor(doctor)}
                  onBookAppointment={() => onOpenBooking(doctor.id)}
                />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '24px',
                padding: '60px 24px',
                textAlign: 'center',
                border: '1px solid rgba(0, 75, 112, 0.12)',
                boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                maxWidth: '520px',
                margin: '40px auto',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: '#e3f7f2',
                  color: '#004b70',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <Stethoscope size={32} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
                {t.noDoctorsMatching || 'No Specialists Found'}
              </h3>
              <p style={{ fontSize: '14px', color: '#425a6b', lineHeight: 1.6, marginBottom: '20px' }}>
                {t.noDoctorsMatching || "We couldn't find any doctors matching your current search or specialty filter. Try clearing filters to view all specialists."}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn btn-gold"
                style={{ minHeight: '42px', padding: '0 22px', fontSize: '13.5px' }}
              >
                {t.clearAllFilters || 'View All Doctors'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
