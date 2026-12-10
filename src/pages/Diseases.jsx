import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  Search,
  Activity,
  HeartPulse,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Stethoscope,
  Info,
} from 'lucide-react';
import { getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function Diseases() {
  const { cmsDiseases, cmsCategories, healthHubConfig } = useAdmin();
  const sectionCfg = healthHubConfig?.diseases || {};
  const { t, lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLetter, setSelectedLetter] = useState('All');

  // Filter ONLY published diseases and localize
  const publishedDiseases = useMemo(() => {
    return (cmsDiseases || [])
      .filter((d) => d.status === 'Published')
      .map((d) => getLocalizedCmsItem(d, lang));
  }, [cmsDiseases, lang]);

  // A-Z Alphabet array
  const alphabet = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

  // Filtering
  const filteredDiseases = useMemo(() => {
    return publishedDiseases.filter((d) => {
      const matchCat =
        selectedCategory === 'All' ||
        d.category === selectedCategory ||
        d.category === getLocalizedCategoryName(selectedCategory, lang);
      const matchLetter =
        selectedLetter === 'All' ||
        d.name?.trim().toUpperCase().startsWith(selectedLetter);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        d.name?.toLowerCase().includes(q) ||
        d.shortDescription?.toLowerCase().includes(q) ||
        (d.symptoms && d.symptoms.some((s) => s.toLowerCase().includes(q)));
      return matchCat && matchLetter && matchSearch;
    });
  }, [publishedDiseases, selectedCategory, selectedLetter, searchQuery, lang]);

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
            <HeartPulse size={14} /> {lang !== 'en' ? (t.diseases_hero_badge || sectionCfg.heroBadge) : (sectionCfg.heroBadge || t.diseases_hero_badge || 'Medical Conditions & Diagnostic Directory')}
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
            {lang !== 'en' ? (t.diseases_hero_title || sectionCfg.heroTitle) : (sectionCfg.heroTitle || t.diseases_hero_title || 'Diseases & Conditions Directory')}
          </h1>

          <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.65, marginBottom: '32px' }}>
            {lang !== 'en' ? (t.diseases_hero_subtitle || sectionCfg.heroSubtitle) : (sectionCfg.heroSubtitle || t.diseases_hero_subtitle || 'Comprehensive clinical overviews of chronic, acute, and metabolic diseases. Understand primary symptoms, risk factors, evidence-based prevention, and clinical care pathways.')}
          </p>

          {/* Search Bar */}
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
              placeholder={t.diseases_search_placeholder || 'Search diseases (e.g. Diabetes, Hypertension, Asthma)...'}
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
        {/* A-Z Alphabetical Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            flexWrap: 'wrap',
            padding: '12px',
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
            marginBottom: '18px',
            border: '1px solid rgba(0, 75, 112, 0.12)',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#425a6b', marginRight: '6px' }}>
            A-Z Index:
          </span>
          {alphabet.map((letter) => {
            const isSelected = selectedLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                style={{
                  minWidth: letter === 'All' ? '40px' : '28px',
                  height: '28px',
                  padding: letter === 'All' ? '0 8px' : '0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: isSelected ? 700 : 600,
                  border: isSelected ? '1px solid #004b70' : '1px solid transparent',
                  backgroundColor: isSelected ? '#004b70' : '#f4fbf9',
                  color: isSelected ? '#FFFFFF' : '#0a2233',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Category Pills */}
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

        {/* Heading & Count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44', margin: 0 }}>
              {selectedLetter !== 'All' ? `Diseases starting with "${selectedLetter}"` : selectedCategory !== 'All' ? `${getLocalizedCategoryName(selectedCategory, lang)}` : (t.diseases_hero_title || 'All Listed Medical Conditions')}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#425a6b', margin: '4px 0 0' }}>
              {t.showing_results || 'Showing condition guides'} ({filteredDiseases.length})
            </p>
          </div>
        </div>

        {/* Disease Directory Grid */}
        {filteredDiseases.length === 0 ? (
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
            <Activity size={48} color="#004b70" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
              {t.no_results || 'No Conditions Found'}
            </h3>
            <p style={{ color: '#425a6b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px auto' }}>
              No diseases matched your active search or alphabetical filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedLetter('All');
              }}
              className="btn btn-gold"
              style={{
                padding: '9px 22px',
                fontWeight: 600,
                fontSize: '13.5px',
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))',
              gap: '24px',
            }}
          >
            {filteredDiseases.map((disease) => {
              const catBadge = getCategoryBadgeStyle(disease.category);
              return (
                <div
                  key={disease.id}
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
                      src={disease.image || 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=600'}
                      alt={disease.name}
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
                      {disease.category}
                    </span>
                  </div>

                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h4
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.35rem',
                        fontWeight: 600,
                        color: '#002b44',
                        lineHeight: 1.25,
                        marginBottom: '8px',
                      }}
                    >
                      {disease.name}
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
                      }}
                    >
                      {disease.shortDescription}
                    </p>

                    {/* Preview of symptoms */}
                    {disease.symptoms && disease.symptoms.length > 0 && (
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#425a6b', textTransform: 'uppercase', marginBottom: '6px' }}>
                          Common Symptoms:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {disease.symptoms.slice(0, 2).map((symp, i) => (
                            <span
                              key={i}
                              style={{
                                fontSize: '11px',
                                backgroundColor: '#e3f7f2',
                                color: '#004b70',
                                padding: '3px 9px',
                                borderRadius: '9999px',
                                fontWeight: 600,
                              }}
                            >
                              • {symp.length > 35 ? `${symp.slice(0, 35)}...` : symp}
                            </span>
                          ))}
                          {disease.symptoms.length > 2 && (
                            <span style={{ fontSize: '11px', color: '#627a8a', alignSelf: 'center' }}>
                              +{disease.symptoms.length - 2} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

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
                      <span style={{ fontSize: '12px', color: '#627a8a' }}>
                        Clinical Directory Guide
                      </span>

                      <Link
                        to={`/diseases/${disease.slug}`}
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
                        {t.symptoms_and_care || 'Explore Symptoms & Care'} <ArrowRight size={13} />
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
