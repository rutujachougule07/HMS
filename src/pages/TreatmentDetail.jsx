import React, { useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  Pill,
  Clock,
  User,
  Calendar,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { getCategoryBadgeStyle, formatCmsDate } from '../utils/cmsUtils';

export default function TreatmentDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cmsTreatments, cmsDiseases, cmsArticles } = useAdmin();
  const { onOpenBooking } = useOutletContext() || {};
  const { t, lang } = useLanguage();

  const rawTreatment = useMemo(() => {
    return (cmsTreatments || []).find((t) => t.slug === slug || t.id === slug);
  }, [cmsTreatments, slug]);

  const treatment = useMemo(() => {
    return rawTreatment ? getLocalizedCmsItem(rawTreatment, lang) : null;
  }, [rawTreatment, lang]);

  useEffect(() => {
    if (treatment) {
      document.title = `${treatment.title} | INOCARE 360° Treatments`;
    } else {
      document.title = 'Treatment Not Found | INOCARE 360°';
    }
    window.scrollTo(0, 0);
  }, [treatment]);

  // Related disease
  const relatedDisease = useMemo(() => {
    if (!treatment || !treatment.relatedDiseaseId) return null;
    const d = (cmsDiseases || []).find((dis) => dis.id === treatment.relatedDiseaseId);
    return d ? getLocalizedCmsItem(d, lang) : null;
  }, [cmsDiseases, treatment, lang]);

  // Related articles
  const relatedArticles = useMemo(() => {
    if (!treatment) return [];
    return (cmsArticles || [])
      .filter(
        (a) =>
          a.status === 'Published' &&
          (treatment.relatedArticleIds && treatment.relatedArticleIds.includes(a.id))
      )
      .map((a) => getLocalizedCmsItem(a, lang));
  }, [cmsArticles, treatment, lang]);

  if (!treatment || treatment.status !== 'Published') {
    return (
      <div style={{ backgroundColor: '#f4fbf9', minHeight: '80vh', padding: '80px 20px', textAlign: 'center' }}>
        <div
          style={{
            maxWidth: '540px',
            margin: '0 auto',
            backgroundColor: '#FFFFFF',
            borderRadius: '24px',
            padding: '48px 32px',
            border: '1px solid rgba(0, 75, 112, 0.12)',
            boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
          }}
        >
          <AlertCircle size={48} color="#004b70" style={{ margin: '0 auto 16px auto' }} />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '8px' }}>
            Treatment Protocol Unavailable
          </h2>
          <p style={{ color: '#425a6b', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
            This clinical treatment protocol is currently under medical board review or unpublished.
          </p>
          <Link
            to="/treatments"
            className="btn-gold"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
              color: '#FFFFFF',
              borderRadius: '9999px',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={16} /> {t.back_to_treatments || 'Return to Treatments Directory'}
          </Link>
        </div>
      </div>
    );
  }

  const catBadge = getCategoryBadgeStyle(treatment.category);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '90px' }}>
      {/* Breadcrumb */}
      <div style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid rgba(0, 75, 112, 0.12)', padding: '12px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#425a6b' }}>
          <Link to="/" style={{ color: '#425a6b', textDecoration: 'none' }}>{t.home || 'Home'}</Link>
          <ChevronRight size={14} />
          <Link to="/treatments" style={{ color: '#004b70', textDecoration: 'none', fontWeight: 600 }}>{t.hub_treatments_title || 'Treatments'}</Link>
          <ChevronRight size={14} />
          <span style={{ color: '#002b44', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
            {treatment.title}
          </span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '32px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <Link
            to="/treatments"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#004b70',
              textDecoration: 'none',
              marginBottom: '20px',
            }}
          >
            <ArrowLeft size={14} /> {t.back_to_treatments || 'Back to all treatments'}
          </Link>

          {/* Treatment Header */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <span
                style={{
                  backgroundColor: catBadge.bg,
                  color: catBadge.text,
                  border: `1px solid ${catBadge.border}`,
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {treatment.category}
              </span>

              {treatment.isMedicalApproved && (
                <span
                  style={{
                    backgroundColor: '#e3f7f2',
                    color: '#1b6d2a',
                    border: '1px solid #bce8db',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <CheckCircle2 size={13} /> Medical Board Verified
                </span>
              )}
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(30px, 4vw, 44px)',
                fontWeight: 700,
                color: '#002b44',
                lineHeight: 1.18,
                letterSpacing: '-0.02em',
                marginBottom: '16px',
              }}
            >
              {treatment.title}
            </h1>

            <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.6, marginBottom: '24px' }}>
              {treatment.shortDescription}
            </p>

            {/* Related Disease Link Banner */}
            {relatedDisease && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 20px',
                  backgroundColor: '#e8f5f1',
                  borderRadius: '18px',
                  border: '1px solid #bce8db',
                  marginBottom: '24px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Pill size={18} color="#004b70" />
                  <span style={{ fontSize: '14px', color: '#002b44' }}>
                    Indicated for condition: <strong>{relatedDisease.name}</strong>
                  </span>
                </div>
                <Link
                  to={`/diseases/${relatedDisease.slug}`}
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#c95f08',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  View Disease Overview <ArrowRight size={13} />
                </Link>
              </div>
            )}

            {treatment.image && (
              <div
                style={{
                  borderRadius: '24px',
                  overflow: 'hidden',
                  boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.12)',
                  maxHeight: '400px',
                }}
              >
                <img
                  src={treatment.image}
                  alt={treatment.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}
          </div>

          {/* Structured Clinical Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', marginBottom: '40px' }}>
            {/* Detailed Description */}
            <section
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '24px',
                padding: '32px',
                border: '1px solid rgba(0, 75, 112, 0.12)',
                boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
              }}
            >
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#002b44', marginBottom: '14px' }}>
                Clinical Protocol & Procedure Overview
              </h2>
              <p style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.8, whiteSpace: 'pre-line', margin: 0 }}>
                {treatment.detailedDescription || treatment.shortDescription}
              </p>
            </section>

            {/* Treatment Options & Modalities */}
            {treatment.treatmentOptions && treatment.treatmentOptions.length > 0 && (
              <section
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '24px',
                  padding: '32px',
                  border: '1px solid rgba(0, 75, 112, 0.12)',
                  boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#e3f7f2', color: '#004b70', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={20} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                    Available Treatment Options & Modalities
                  </h2>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {treatment.treatmentOptions.map((opt, i) => (
                    <li key={i} style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.6 }}>
                      {opt}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Precautions & Safety */}
            {treatment.precautions && treatment.precautions.length > 0 && (
              <section
                style={{
                  backgroundColor: '#FFFBEB',
                  borderRadius: '24px',
                  padding: '32px',
                  border: '1px solid #FDE68A',
                  boxShadow: '0 4px 14px rgba(217, 119, 6, 0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <AlertTriangle size={22} color="#D97706" />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '21px', fontWeight: 700, color: '#92400E', margin: 0 }}>
                    Precautions & Post-Treatment Considerations
                  </h3>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {treatment.precautions.map((prec, i) => (
                    <li key={i} style={{ fontSize: '14px', color: '#78350F', lineHeight: 1.6 }}>
                      {prec}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Doctor Consultation Info */}
            {treatment.doctorConsultationInfo && (
              <section
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '24px',
                  padding: '32px',
                  border: '1px solid rgba(0, 75, 112, 0.12)',
                  boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#e3f7f2', color: '#004b70', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Stethoscope size={20} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                    Doctor Consultation & Appointment Preparation
                  </h2>
                </div>
                <p style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.7, margin: 0 }}>
                  {treatment.doctorConsultationInfo}
                </p>
                {treatment.reviewedBy && (
                  <div style={{ marginTop: '16px', fontSize: '12px', color: '#425a6b' }}>
                    Clinical Review: <strong>{treatment.reviewedBy}</strong> ({formatCmsDate(treatment.reviewDate)})
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Book Appointment CTA Box */}
          <div
            style={{
              background: 'radial-gradient(circle at 80% 25%, #0089a7 0%, #004b70 42%, #002b44 100%)',
              borderRadius: '24px',
              padding: '32px',
              color: '#FFFFFF',
              marginBottom: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px',
              boxShadow: '0 20px 45px rgba(0, 43, 68, 0.2)',
            }}
          >
            <div>
              <span
                style={{
                  backgroundColor: 'rgba(126, 240, 166, 0.14)',
                  border: '1px solid rgba(126, 240, 166, 0.35)',
                  color: '#7ef0a6',
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  display: 'inline-block',
                  marginBottom: '10px',
                }}
              >
                Clinical Pathway
              </span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: '0 0 6px 0', color: '#FFFFFF' }}>
                {t.need_guidance || 'Ready to begin this treatment plan?'}
              </h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: 'rgba(232, 245, 241, 0.85)', maxWidth: '500px', lineHeight: 1.6 }}>
                {t.need_guidance_sub || 'Schedule an in-person or video consultation with our specialized multidisciplinary clinical team.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenBooking && onOpenBooking()}
              className="btn-gold"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '13px 26px',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 10px 25px rgba(245, 130, 32, 0.35)',
              }}
            >
              <Stethoscope size={16} /> {t.book_specialist || t.bookAppointment || 'Book Treatment Consultation'}
            </button>
          </div>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '18px' }}>
                {t.hub_articles_title || 'Related Clinical Articles'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                {relatedArticles.map((art) => (
                  <Link
                    key={art.id}
                    to={`/health-articles/${art.slug}`}
                    style={{
                      textDecoration: 'none',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '18px',
                      border: '1px solid rgba(0, 75, 112, 0.12)',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                    }}
                  >
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#c95f08', marginBottom: '6px' }}>
                      {art.category}
                    </span>
                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 700, color: '#002b44', lineHeight: 1.35, margin: '0 0 8px 0' }}>
                      {art.title}
                    </h4>
                    <div style={{ marginTop: 'auto', fontSize: '12px', fontWeight: 700, color: '#004b70', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {t.read_more || 'Read Article'} <ArrowRight size={12} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
