import React, { useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  ArrowLeft,
  Clock,
  User,
  Calendar,
  Share2,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Tag,
  Stethoscope,
  ChevronRight,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { formatCmsDate, getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function HealthArticleDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cmsArticles, cmsDiseases, cmsTreatments } = useAdmin();
  const { onOpenBooking } = useOutletContext() || {};
  const { t, lang } = useLanguage();

  // Find article by slug (or fallback by id) and localize
  const rawArticle = useMemo(() => {
    return (cmsArticles || []).find((a) => a.slug === slug || a.id === slug);
  }, [cmsArticles, slug]);

  const article = useMemo(() => {
    return rawArticle ? getLocalizedCmsItem(rawArticle, lang) : null;
  }, [rawArticle, lang]);

  // Ensure document title updates for SEO
  useEffect(() => {
    if (article) {
      document.title = `${article.title} | INOCARE 360° Health Articles`;
    } else {
      document.title = 'Article Not Found | INOCARE 360°';
    }
    window.scrollTo(0, 0);
  }, [article]);

  // Related articles
  const relatedArticles = useMemo(() => {
    if (!article) return [];
    return (cmsArticles || [])
      .filter((a) => a.id !== article.id && a.status === 'Published')
      .slice(0, 3)
      .map((a) => getLocalizedCmsItem(a, lang));
  }, [cmsArticles, article, lang]);

  // If article not found or NOT published (e.g. Draft / Unpublished)
  if (!article || article.status !== 'Published') {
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
            Article Unavailable
          </h2>
          <p style={{ color: '#425a6b', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
            The requested health article is currently in draft review, unpublished, or has been relocated by the medical editorial board.
          </p>
          <Link
            to="/health-articles"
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
            <ArrowLeft size={16} /> {t.back_to_articles || 'Return to Articles Directory'}
          </Link>
        </div>
      </div>
    );
  }

  const catBadge = getCategoryBadgeStyle(article.category);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '90px' }}>
      {/* Breadcrumbs Bar */}
      <div style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid rgba(0, 75, 112, 0.12)', padding: '12px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#425a6b' }}>
          <Link to="/" style={{ color: '#425a6b', textDecoration: 'none' }}>{t.home || 'Home'}</Link>
          <ChevronRight size={14} />
          <Link to="/health-articles" style={{ color: '#004b70', textDecoration: 'none', fontWeight: 600 }}>{t.hub_articles_title || 'Health Articles'}</Link>
          <ChevronRight size={14} />
          <span style={{ color: '#002b44', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
            {article.title}
          </span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '32px' }}>
        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          {/* Back button */}
          <Link
            to="/health-articles"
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
            <ArrowLeft size={14} /> {t.back_to_articles || 'Back to all articles'}
          </Link>

          {/* Article Header */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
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
                {article.category}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} /> {article.readTime || '5 min read'}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> {formatCmsDate(article.publishedDate)}
              </span>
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
              {article.title}
            </h1>

            <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.6, marginBottom: '24px' }}>
              {article.summary}
            </p>

            {/* Author Profile Card */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                backgroundColor: '#FFFFFF',
                borderRadius: '18px',
                border: '1px solid rgba(0, 75, 112, 0.12)',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {article.authorImage ? (
                  <img
                    src={article.authorImage}
                    alt={article.author}
                    style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      backgroundColor: '#e3f7f2',
                      color: '#004b70',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <User size={20} />
                  </div>
                )}
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#002b44' }}>{article.author}</div>
                  <div style={{ fontSize: '12px', color: '#425a6b' }}>
                    {article.authorRole || 'INOCARE Clinical Advisory Board'}
                  </div>
                </div>
              </div>

              {article.reviewedBy && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#e3f7f2',
                    color: '#1b6d2a',
                    padding: '6px 12px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={14} /> Reviewed by {article.reviewedBy}
                </div>
              )}
            </div>
          </div>

          {/* Featured Image */}
          {article.featuredImage && (
            <div
              style={{
                borderRadius: '24px',
                overflow: 'hidden',
                marginBottom: '32px',
                boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.12)',
              }}
            >
              <img
                src={article.featuredImage}
                alt={article.title}
                style={{ width: '100%', maxHeight: '440px', objectFit: 'cover', display: 'block' }}
              />
            </div>
          )}

          {/* Article Main Body Content */}
          <article
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              padding: '36px',
              border: '1px solid rgba(0, 75, 112, 0.12)',
              boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
              fontSize: '16px',
              lineHeight: 1.8,
              color: '#0a2233',
              marginBottom: '32px',
            }}
          >
            {/* Render HTML content safely or plain text paragraphs */}
            {article.content ? (
              <div
                dangerouslySetInnerHTML={{ __html: article.content }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              />
            ) : (
              <p>{article.summary}</p>
            )}

            {/* Tags Cloud */}
            {article.tags && article.tags.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginTop: '36px',
                  paddingTop: '24px',
                  borderTop: '1px solid rgba(0, 75, 112, 0.12)',
                }}
              >
                <Tag size={15} color="#425a6b" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#425a6b' }}>Topic Tags:</span>
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      backgroundColor: '#e8f5f1',
                      color: '#004b70',
                      fontSize: '12px',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '9999px',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>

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
                Clinical Consultation
              </span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: '0 0 6px 0', color: '#FFFFFF' }}>
                {t.need_guidance || 'Need personalized advice regarding this condition?'}
              </h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: 'rgba(232, 245, 241, 0.85)', maxWidth: '500px', lineHeight: 1.6 }}>
                {t.need_guidance_sub || 'Speak directly with an INOCARE board-certified specialist through an in-clinic consultation or encrypted HD video teleconsultation.'}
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
                whiteSpace: 'nowrap',
              }}
            >
              <Stethoscope size={16} /> {t.book_specialist || t.bookAppointment || 'Book Consultation'}
            </button>
          </div>

          {/* Related Articles Section */}
          {relatedArticles.length > 0 && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '20px' }}>
                {t.related_content || 'Related Clinical Articles & Reading'}
              </h3>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '20px',
                }}
              >
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/health-articles/${rel.slug}`}
                    style={{
                      textDecoration: 'none',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '18px',
                      border: '1px solid rgba(0, 75, 112, 0.12)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                      transition: 'transform 0.2s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-3px)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                  >
                    <img
                      src={rel.featuredImage || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=400'}
                      alt={rel.title}
                      style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                    />
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#c95f08', marginBottom: '6px' }}>
                        {rel.category}
                      </span>
                      <h4
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '17px',
                          fontWeight: 700,
                          color: '#002b44',
                          lineHeight: 1.35,
                          margin: '0 0 8px 0',
                        }}
                      >
                        {rel.title}
                      </h4>
                      <div
                        style={{
                          marginTop: 'auto',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#004b70',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        {t.read_more || 'Read Article'} <ArrowRight size={12} />
                      </div>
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
