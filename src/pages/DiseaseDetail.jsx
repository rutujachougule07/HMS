import React, { useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  ArrowLeft,
  ChevronRight,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Stethoscope,
  Activity,
  HeartPulse,
  BookOpen,
  ArrowRight,
  HelpCircle,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function DiseaseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cmsDiseases, cmsTreatments, cmsArticles } = useAdmin();
  const { onOpenBooking } = useOutletContext() || {};
  const { t, lang } = useLanguage();

  const rawDisease = useMemo(() => {
    return (cmsDiseases || []).find((d) => d.slug === slug || d.id === slug);
  }, [cmsDiseases, slug]);

  const disease = useMemo(() => {
    return rawDisease ? getLocalizedCmsItem(rawDisease, lang) : null;
  }, [rawDisease, lang]);

  useEffect(() => {
    if (disease) {
      document.title = `${disease.name} | INOCARE 360° Disease Directory`;
    } else {
      document.title = 'Disease Not Found | INOCARE 360°';
    }
    window.scrollTo(0, 0);
  }, [disease]);

  // Related treatments
  const relatedTreatments = useMemo(() => {
    if (!disease) return [];
    return (cmsTreatments || [])
      .filter(
        (t) =>
          t.status === 'Published' &&
          (t.relatedDiseaseId === disease.id ||
            (disease.relatedTreatmentIds && disease.relatedTreatmentIds.includes(t.id)))
      )
      .map((t) => getLocalizedCmsItem(t, lang));
  }, [cmsTreatments, disease, lang]);

  // Related articles
  const relatedArticles = useMemo(() => {
    if (!disease) return [];
    return (cmsArticles || [])
      .filter(
        (a) =>
          a.status === 'Published' &&
          (disease.relatedArticleIds && disease.relatedArticleIds.includes(a.id))
      )
      .map((a) => getLocalizedCmsItem(a, lang));
  }, [cmsArticles, disease, lang]);

  if (!disease || disease.status !== 'Published') {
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
          <AlertCircle size={48} color="#c95f08" style={{ margin: '0 auto 16px auto' }} />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '8px' }}>
            Disease Profile Unavailable
          </h2>
          <p style={{ color: '#425a6b', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
            The requested disease information guide is currently unpublished or in review.
          </p>
          <Link
            to="/diseases"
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
            <ArrowLeft size={16} /> {t.back_to_diseases || 'Return to Disease Directory'}
          </Link>
        </div>
      </div>
    );
  }

  const catBadge = getCategoryBadgeStyle(disease.category);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '90px' }}>
      {/* Breadcrumb */}
      <div style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid rgba(0, 75, 112, 0.12)', padding: '12px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#425a6b' }}>
          <Link to="/" style={{ color: '#425a6b', textDecoration: 'none' }}>{t.home || 'Home'}</Link>
          <ChevronRight size={14} />
          <Link to="/diseases" style={{ color: '#004b70', textDecoration: 'none', fontWeight: 600 }}>{t.hub_diseases_title || 'Diseases & Conditions'}</Link>
          <ChevronRight size={14} />
          <span style={{ color: '#002b44', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
            {disease.name}
          </span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '32px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <Link
            to="/diseases"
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
            <ArrowLeft size={14} /> {t.back_to_diseases || 'Back to Diseases Directory'}
          </Link>

          {/* Disease Header */}
          <div style={{ marginBottom: '28px' }}>
            <span
              style={{
                backgroundColor: catBadge.bg,
                color: catBadge.text,
                border: `1px solid ${catBadge.border}`,
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: 700,
                display: 'inline-block',
                marginBottom: '12px',
              }}
            >
              {disease.category}
            </span>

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
              {disease.name}
            </h1>

            <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.6, marginBottom: '24px' }}>
              {disease.shortDescription}
            </p>

            {disease.image && (
              <div
                style={{
                  borderRadius: '24px',
                  overflow: 'hidden',
                  boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.12)',
                  maxHeight: '400px',
                }}
              >
                <img
                  src={disease.image}
                  alt={disease.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}
          </div>

          {/* Structured Clinical Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', marginBottom: '40px' }}>
            {/* 1. Disease Overview */}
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
                  <Activity size={20} />
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                  Disease Overview & Pathophysiology
                </h2>
              </div>
              <p style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.8, whiteSpace: 'pre-line', margin: 0 }}>
                {disease.overview || disease.shortDescription}
              </p>
            </section>

            {/* 2. Common Symptoms */}
            {disease.symptoms && disease.symptoms.length > 0 && (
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
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#FEF2F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HeartPulse size={20} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                    Common Symptoms
                  </h2>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {disease.symptoms.map((symptom, idx) => (
                    <li key={idx} style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.6 }}>
                      {symptom}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 3. Causes & Risk Factors Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '24px' }}>
              {/* Causes */}
              {disease.causes && disease.causes.length > 0 && (
                <section
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '24px',
                    padding: '28px',
                    border: '1px solid rgba(0, 75, 112, 0.12)',
                    boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#FFF7ED', color: '#c95f08', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <HelpCircle size={18} />
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '21px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                      Possible Causes
                    </h3>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {disease.causes.map((c, i) => (
                      <li key={i} style={{ fontSize: '14px', color: '#425a6b', lineHeight: 1.6 }}>{c}</li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Risk Factors */}
              {disease.riskFactors && disease.riskFactors.length > 0 && (
                <section
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '24px',
                    padding: '28px',
                    border: '1px solid rgba(0, 75, 112, 0.12)',
                    boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <AlertTriangle size={18} />
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '21px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                      Clinical Risk Factors
                    </h3>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {disease.riskFactors.map((r, i) => (
                      <li key={i} style={{ fontSize: '14px', color: '#425a6b', lineHeight: 1.6 }}>{r}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* 4. Prevention Information */}
            {disease.prevention && disease.prevention.length > 0 && (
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
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#e3f7f2', color: '#2ea843', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={20} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#002b44', margin: 0 }}>
                    Prevention & Risk Reduction Strategies
                  </h2>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {disease.prevention.map((prev, idx) => (
                    <li key={idx} style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.6 }}>
                      {prev}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 5. When to Seek Medical Help (Critical Warning Box) */}
            {disease.whenToSeekHelp && (
              <section
                style={{
                  backgroundColor: '#FFF1F2',
                  borderRadius: '24px',
                  padding: '28px 32px',
                  border: '1px solid #FECDD3',
                  boxShadow: '0 4px 14px rgba(225, 29, 72, 0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <AlertTriangle size={22} color="#E11D48" />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '21px', fontWeight: 700, color: '#9F1239', margin: 0 }}>
                    When to Seek Immediate Medical Help
                  </h3>
                </div>
                <p style={{ margin: 0, fontSize: '15px', color: '#881337', lineHeight: 1.7 }}>
                  {disease.whenToSeekHelp}
                </p>
              </section>
            )}
          </div>

          {/* Book Consultation Banner */}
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
                Specialist Clinic
              </span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: '0 0 6px 0', color: '#FFFFFF' }}>
                {t.need_guidance || 'Suspect symptoms or need a diagnostic second opinion?'}
              </h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: 'rgba(232, 245, 241, 0.85)', maxWidth: '500px', lineHeight: 1.6 }}>
                {t.need_guidance_sub || 'Consult an INOCARE certified specialist in this clinical field today for comprehensive lab evaluations and customized treatment plans.'}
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
              <Stethoscope size={16} /> {t.book_specialist || t.bookAppointment || 'Consult Specialist'}
            </button>
          </div>

          {/* Related Treatments */}
          {relatedTreatments.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '18px' }}>
                {t.hub_treatments_title || 'Available Clinical Treatments & Procedures'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                {relatedTreatments.map((treat) => (
                  <Link
                    key={treat.id}
                    to={`/treatments/${treat.slug}`}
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
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#2ea843', marginBottom: '6px' }}>
                      {treat.category || 'Treatment Protocol'}
                    </span>
                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 700, color: '#002b44', lineHeight: 1.35, margin: '0 0 8px 0' }}>
                      {treat.title}
                    </h4>
                    <p style={{ fontSize: '13px', color: '#425a6b', lineHeight: 1.5, margin: '0 0 16px 0', flex: 1 }}>
                      {treat.shortDescription?.slice(0, 90)}...
                    </p>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#c95f08', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {t.view_treatment || 'View Treatment Plan'} <ArrowRight size={12} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related Health Articles */}
          {relatedArticles.length > 0 && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '18px' }}>
                {t.hub_articles_title || 'Related Health Articles'}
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
