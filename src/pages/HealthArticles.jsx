import React, { useState, useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  Search,
  BookOpen,
  Clock,
  User,
  ArrowRight,
  Eye,
  Calendar,
  Sparkles,
  Tag,
  Share2,
} from 'lucide-react';
import { formatCmsDate, getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function HealthArticles() {
  const { cmsArticles, cmsCategories, healthHubConfig } = useAdmin();
  const sectionCfg = healthHubConfig?.articles || {};
  const { onOpenBooking } = useOutletContext() || {};
  const { t, lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter ONLY published articles for public users and localize according to current language
  const publishedArticles = useMemo(() => {
    return (cmsArticles || [])
      .filter((art) => art.status === 'Published')
      .map((art) => getLocalizedCmsItem(art, lang));
  }, [cmsArticles, lang]);

  // Apply search and category filters
  const filteredArticles = useMemo(() => {
    return publishedArticles.filter((art) => {
      const matchCat = selectedCategory === 'All' || art.category === selectedCategory || art.category === getLocalizedCategoryName(selectedCategory, lang);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        art.title?.toLowerCase().includes(q) ||
        art.summary?.toLowerCase().includes(q) ||
        art.author?.toLowerCase().includes(q) ||
        (art.tags && art.tags.some((tItem) => tItem.toLowerCase().includes(q)));
      return matchCat && matchSearch;
    });
  }, [publishedArticles, selectedCategory, searchQuery, lang]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
  const paginatedArticles = filteredArticles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const categories = useMemo(() => {
    const list = ['All'];
    (cmsCategories || []).forEach((c) => {
      if (!list.includes(c.name)) list.push(c.name);
    });
    return list;
  }, [cmsCategories]);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '80px' }}>
      {/* Hero Header Banner */}
      <section
        style={{
          background: 'radial-gradient(circle at 80% 25%, #0089a7 0%, #004b70 42%, #002b44 100%)',
          color: '#FFFFFF',
          padding: '64px 0 54px 0',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 16px',
                borderRadius: '9999px',
                backgroundColor: 'rgba(0, 43, 68, 0.62)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(46, 168, 67, 0.65)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#7ef0a6',
                marginBottom: '16px',
                textTransform: 'uppercase',
              }}
            >
              <Sparkles size={14} /> {lang !== 'en' ? (t.articles_hero_badge || sectionCfg.heroBadge) : (sectionCfg.heroBadge || t.articles_hero_badge || 'Peer-Reviewed Medical Education')}
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.1rem, 4.5vw, 3.25rem)',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                lineHeight: 1.1,
                color: '#FFFFFF',
                marginBottom: '16px',
              }}
            >
              {lang !== 'en' ? (t.articles_hero_title || sectionCfg.heroTitle) : (sectionCfg.heroTitle || t.articles_hero_title || 'Health Articles & Clinical Guides')}
            </h1>

            <p
              style={{
                fontSize: 'clamp(14px, 2vw, 16px)',
                color: 'rgba(255, 255, 255, 0.85)',
                lineHeight: 1.65,
                marginBottom: '32px',
              }}
            >
              {lang !== 'en' ? (t.articles_hero_subtitle || sectionCfg.heroSubtitle) : (sectionCfg.heroSubtitle || t.articles_hero_subtitle || 'Evidence-based medical literature, cardiovascular health strategies, nutritional protocols, and disease prevention insights authored by INOCARE board-certified physicians.')}
            </p>

            {/* Quick Live Search Bar */}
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
              <Search size={20} color="#004b70" style={{ flexShrink: 0 }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t.articles_search_placeholder || 'Search articles by medical topic, condition, author...'}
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
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container" style={{ marginTop: '-24px', position: 'relative', zIndex: 10 }}>
        {/* Category Pills Scroller */}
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
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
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

        {/* Section Heading & Result Count */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44', margin: 0 }}>
              {selectedCategory === 'All' ? (t.articles_hero_title || 'All Published Medical Articles') : `${getLocalizedCategoryName(selectedCategory, lang)}`}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#425a6b', margin: '4px 0 0' }}>
              {t.showing_results || 'Showing clinical resources'} ({filteredArticles.length})
            </p>
          </div>
        </div>

        {/* Articles Cards Grid */}
        {filteredArticles.length === 0 ? (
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
            <BookOpen size={48} color="#004b70" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
              No Articles Found
            </h3>
            <p style={{ color: '#425a6b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px auto' }}>
              No health articles matched your current search filters. Try searching for a different health condition or clear filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="btn btn-gold"
              style={{
                padding: '9px 22px',
                fontWeight: 600,
                fontSize: '13.5px',
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))',
              gap: '24px',
              marginBottom: '40px',
            }}
          >
            {paginatedArticles.map((article) => {
              const catBadge = getCategoryBadgeStyle(article.category);
              return (
                <div
                  key={article.id}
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
                  {/* Article Thumbnail */}
                  <div style={{ position: 'relative', height: '190px', overflow: 'hidden' }}>
                    <img
                      src={article.featuredImage || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=600'}
                      alt={article.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        display: 'flex',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: catBadge.bg,
                          color: catBadge.text,
                          border: `1px solid ${catBadge.border}`,
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          backdropFilter: 'blur(4px)',
                        }}
                      >
                        {article.category}
                      </span>
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: '10px',
                        right: '12px',
                        backgroundColor: 'rgba(0, 43, 68, 0.85)',
                        color: '#ffa94d',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Clock size={11} /> {article.readTime || '5 min read'}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h4
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        color: '#002b44',
                        lineHeight: 1.3,
                        marginBottom: '8px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {article.title}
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
                      {article.summary}
                    </p>

                    {/* Author & Footer */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '14px',
                        borderTop: '1px solid rgba(0, 75, 112, 0.1)',
                        marginTop: 'auto',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {article.authorImage ? (
                          <img
                            src={article.authorImage}
                            alt={article.author}
                            style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              backgroundColor: '#e3f7f2',
                              color: '#004b70',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <User size={14} />
                          </div>
                        )}
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#0a2233' }}>{article.author}</div>
                          <div style={{ fontSize: '10.5px', color: '#627a8a' }}>{formatCmsDate(article.publishedDate)}</div>
                        </div>
                      </div>

                      <Link
                        to={`/health-articles/${article.slug}`}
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
                        {t.read_more || 'Read More'} <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                border: '1px solid rgba(0, 75, 112, 0.2)',
                backgroundColor: '#FFFFFF',
                color: currentPage === 1 ? '#627a8a' : '#004b70',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                fontSize: '13px',
              }}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setCurrentPage(idx + 1);
                  window.scrollTo({ top: 300, behavior: 'smooth' });
                }}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: currentPage === idx + 1 ? 'none' : '1px solid rgba(0, 75, 112, 0.2)',
                  backgroundColor: currentPage === idx + 1 ? '#004b70' : '#FFFFFF',
                  color: currentPage === idx + 1 ? '#FFFFFF' : '#0a2233',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {idx + 1}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                border: '1px solid rgba(0, 75, 112, 0.2)',
                backgroundColor: '#FFFFFF',
                color: currentPage === totalPages ? '#627a8a' : '#004b70',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                fontSize: '13px',
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
