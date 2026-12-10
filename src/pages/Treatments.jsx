import React, { useState, useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  Search,
  Pill,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Activity,
  Calendar,
} from 'lucide-react';
import { getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function Treatments() {
  const { cmsTreatments, cmsCategories, healthHubConfig } = useAdmin();
  const sectionCfg = healthHubConfig?.treatments || {};
  const { onOpenBooking } = useOutletContext() || {};
  const { t, lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter ONLY published treatments and localize
  const publishedTreatments = useMemo(() => {
    return (cmsTreatments || [])
      .filter((tItem) => tItem.status === 'Published')
      .map((tItem) => getLocalizedCmsItem(tItem, lang));
  }, [cmsTreatments, lang]);

  // Apply search & category filter
  const filteredTreatments = useMemo(() => {
    return publishedTreatments.filter((tItem) => {
      const matchCat =
        selectedCategory === 'All' ||
        tItem.category === selectedCategory ||
        tItem.category === getLocalizedCategoryName(selectedCategory, lang);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        tItem.title?.toLowerCase().includes(q) ||
        tItem.shortDescription?.toLowerCase().includes(q) ||
        tItem.relatedDiseaseName?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [publishedTreatments, selectedCategory, searchQuery, lang]);

  const categories = useMemo(() => {
    const list = ['All'];
    (cmsCategories || []).forEach((c) => {
      if (!list.includes(c.name)) list.push(c.name);
    });
    return list;
  }, [cmsCategories]);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '90px' }}>
      {/* Hero Header */}
      <section
        style={{
          background: 'radial-gradient(circle at 80% 25%, #0089a7 0%, #004b70 42%, #002b44 100%)',
          color: '#FFFFFF',
          padding: '64px 0 54px 0',
          position: 'relative',
        }}
      >
        <div className="container" style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 16px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(0, 43, 68, 0.62)',
              border: '1px solid rgba(46, 168, 67, 0.65)',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#7ef0a6',
              marginBottom: '16px',
              textTransform: 'uppercase',
              backdropFilter: 'blur(10px)',
            }}
          >
            <ShieldCheck size={14} /> {lang !== 'en' ? (t.treatments_hero_badge || sectionCfg.heroBadge) : (sectionCfg.heroBadge || t.treatments_hero_badge || 'Certified Clinical Protocols & Therapies')}
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.1rem, 4.5vw, 3.25rem)',
              fontWeight: 600,
              lineHeight: 1.1,
              color: '#FFFFFF',
              marginBottom: '16px',
            }}
          >
            {lang !== 'en' ? (t.treatments_hero_title || sectionCfg.heroTitle) : (sectionCfg.heroTitle || t.treatments_hero_title || 'Medical Treatments & Procedures')}
          </h1>

          <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.65, marginBottom: '32px' }}>
            {lang !== 'en' ? (t.treatments_hero_subtitle || sectionCfg.heroSubtitle) : (sectionCfg.heroSubtitle || t.treatments_hero_subtitle || 'Explore physician-reviewed therapeutic protocols, minimally invasive surgeries, pharmacological interventions, and advanced rehabilitation pathways.')}
          </p>

          {/* Search Input */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '9999px',
              padding: '6px 10px 6px 20px',
              boxShadow: '0 20px 50px rgba(0, 20, 38, 0.3)',
              border: '1px solid rgba(245, 130, 32, 0.32)',
              maxWidth: '620px',
              margin: '0 auto',
            }}
          >
            <Search size={20} color="#004b70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.treatments_search_placeholder || 'Search treatments (e.g. Angioplasty, Diabetes Care, Therapy)...'}
              style={{
                border: 'none',
                outline: 'none',
                width: '100%',
                padding: '10px 14px',
                fontSize: '15px',
                color: '#0a2233',
                background: 'transparent',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  background: '#e3f7f2',
                  border: 'none',
                  borderRadius: '9999px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  color: '#004b70',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '-24px', position: 'relative', zIndex: 10 }}>
        {/* Category Filter Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            overflowX: 'auto',
            padding: '12px 16px',
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
            marginBottom: '32px',
            border: '1px solid rgba(0, 75, 112, 0.12)',
          }}
        >
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: isSelected ? 700 : 600,
                  whiteSpace: 'nowrap',
                  border: isSelected ? '1px solid #004b70' : '1px solid rgba(0, 75, 112, 0.14)',
                  backgroundColor: isSelected ? '#004b70' : '#f4fbf9',
                  color: isSelected ? '#FFFFFF' : '#0a2233',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {getLocalizedCategoryName(cat, lang)}
              </button>
            );
          })}
        </div>

        {/* Heading */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44', margin: 0 }}>
              {selectedCategory === 'All' ? (t.treatments_hero_title || 'Available Clinical Treatment Protocols') : `${getLocalizedCategoryName(selectedCategory, lang)}`}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#425a6b', margin: '4px 0 0' }}>
              {t.showing_results || 'Showing peer-reviewed clinical procedures'} ({filteredTreatments.length})
            </p>
          </div>
        </div>

        {/* Treatment Cards Grid */}
        {filteredTreatments.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              padding: '60px 24px',
              textAlign: 'center',
              border: '1px solid rgba(0, 75, 112, 0.12)',
              boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
            }}
          >
            <Pill size={48} color="#004b70" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
              {t.no_results || 'No Treatments Found'}
            </h3>
            <p style={{ color: '#425a6b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px auto' }}>
              No treatment protocols matched your search filters.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))',
              gap: '24px',
            }}
          >
            {filteredTreatments.map((treatment) => {
              const catBadge = getCategoryBadgeStyle(treatment.category);
              return (
                <div
                  key={treatment.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '24px',
                    border: '1px solid rgba(0, 75, 112, 0.12)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 24px 60px -15px rgba(0, 43, 68, 0.16)';
                    e.currentTarget.style.borderColor = 'rgba(245, 130, 32, 0.42)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 35px -10px rgba(0, 43, 68, 0.08)';
                    e.currentTarget.style.borderColor = 'rgba(0, 75, 112, 0.12)';
                  }}
                >
                  <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                    <img
                      src={treatment.image || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600'}
                      alt={treatment.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        backgroundColor: catBadge.bg,
                        color: catBadge.text,
                        border: `1px solid ${catBadge.border}`,
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 700,
                      }}
                    >
                      {treatment.category}
                    </span>

                    {treatment.isMedicalApproved && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '10px',
                          right: '12px',
                          backgroundColor: '#002b44',
                          color: '#7ef0a6',
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <CheckCircle2 size={12} /> Medical Board Verified
                      </span>
                    )}
                  </div>

                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    {treatment.relatedDiseaseName && (
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0089a7', marginBottom: '6px' }}>
                        Related: {treatment.relatedDiseaseName}
                      </div>
                    )}

                    <h4
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.3rem',
                        fontWeight: 600,
                        color: '#002b44',
                        lineHeight: 1.25,
                        marginBottom: '8px',
                      }}
                    >
                      {treatment.title}
                    </h4>

                    <p
                      style={{
                        fontSize: '13.5px',
                        color: '#425a6b',
                        lineHeight: 1.55,
                        marginBottom: '16px',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        flex: 1,
                      }}
                    >
                      {treatment.shortDescription}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '16px',
                        borderTop: '1px solid rgba(0, 75, 112, 0.1)',
                        marginTop: 'auto',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenBooking && onOpenBooking()}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#004b70',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: 0,
                        }}
                      >
                        <Stethoscope size={13} /> {t.book_specialist || t.bookAppointment || 'Book Consultation'}
                      </button>

                      <Link
                        to={`/treatments/${treatment.slug}`}
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#c95f08',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        {t.view_treatment || 'View Protocol'} <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
