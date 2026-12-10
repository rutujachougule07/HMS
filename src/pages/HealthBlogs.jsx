import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  Search,
  Clock,
  User,
  ArrowRight,
  Heart,
  MessageSquare,
  Sparkles,
  Calendar,
  PenTool,
} from 'lucide-react';
import { formatCmsDate, getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function HealthBlogs() {
  const { cmsBlogs, cmsCategories, healthHubConfig } = useAdmin();
  const sectionCfg = healthHubConfig?.blogs || {};
  const { t, lang } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Only published blogs localized
  const publishedBlogs = useMemo(() => {
    return (cmsBlogs || [])
      .filter((b) => b.status === 'Published')
      .map((b) => getLocalizedCmsItem(b, lang));
  }, [cmsBlogs, lang]);

  // Search & filter
  const filteredBlogs = useMemo(() => {
    return publishedBlogs.filter((b) => {
      const matchCat =
        selectedCategory === 'All' ||
        b.category === selectedCategory ||
        b.category === getLocalizedCategoryName(selectedCategory, lang);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        b.title?.toLowerCase().includes(q) ||
        b.summary?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [publishedBlogs, selectedCategory, searchQuery, lang]);

  const totalPages = Math.ceil(filteredBlogs.length / itemsPerPage) || 1;
  const paginatedBlogs = filteredBlogs.slice(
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
      {/* Hero Header */}
      <section
        style={{
          background: 'radial-gradient(circle at 80% 25%, #0089a7 0%, #004b70 42%, #002b44 100%)',
          color: '#FFFFFF',
          padding: '64px 0 54px 0',
          position: 'relative',
        }}
      >
        <div className="container" style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto' }}>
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
            <Sparkles size={14} /> {lang !== 'en' ? (t.blogs_hero_badge || sectionCfg.heroBadge) : (sectionCfg.heroBadge || t.blogs_hero_badge || 'Wellness & Daily Lifestyle Editorial')}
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
            {lang !== 'en' ? (t.blogs_hero_title || sectionCfg.heroTitle) : (sectionCfg.heroTitle || t.blogs_hero_title || 'Health & Wellness Blogs')}
          </h1>

          <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.65, marginBottom: '32px' }}>
            {lang !== 'en' ? (t.blogs_hero_subtitle || sectionCfg.heroSubtitle) : (sectionCfg.heroSubtitle || t.blogs_hero_subtitle || 'Practical healthy habits, nutrition advice, mental wellness, and preventative care written by compassionate healthcare clinicians.')}
          </p>

          {/* Search bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '9999px',
              padding: '6px 10px 6px 20px',
              boxShadow: '0 20px 50px rgba(0, 20, 38, 0.3)',
              border: '1px solid rgba(245, 130, 32, 0.32)',
              maxWidth: '600px',
              margin: '0 auto',
            }}
          >
            <Search size={20} color="#004b70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t.blogs_search_placeholder || 'Search lifestyle blogs by keyword, nutrition, wellness...'}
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

      {/* Main Container */}
      <div className="container" style={{ marginTop: '-24px', position: 'relative', zIndex: 10 }}>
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

        {/* Blog Cards Grid */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44', margin: 0 }}>
            {selectedCategory === 'All' ? (t.blogs_hero_title || 'Latest Health & Wellness Posts') : `${getLocalizedCategoryName(selectedCategory, lang)}`}
          </h3>
          <p style={{ fontSize: '12.5px', color: '#425a6b', margin: '4px 0 0' }}>
            {t.showing_results || 'Showing published blog posts'} ({filteredBlogs.length})
          </p>
        </div>

        {filteredBlogs.length === 0 ? (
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
            <PenTool size={48} color="#004b70" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
              {t.no_results || 'No Blog Posts Found'}
            </h3>
            <p style={{ color: '#425a6b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px auto' }}>
              No wellness blog posts matched your query. Try clearing the search or category filter.
            </p>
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
            {paginatedBlogs.map((blog) => {
              const catBadge = getCategoryBadgeStyle(blog.category);
              return (
                <div
                  key={blog.id}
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
                  <div style={{ position: 'relative', height: '190px', overflow: 'hidden' }}>
                    <img
                      src={blog.featuredImage || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=600'}
                      alt={blog.title}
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
                      {blog.category}
                    </span>
                    <span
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
                      <Clock size={11} /> {blog.readTime || '4 min read'}
                    </span>
                  </div>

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
                      {blog.title}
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
                      {blog.summary}
                    </p>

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
                        {blog.authorImage ? (
                          <img
                            src={blog.authorImage}
                            alt={blog.author}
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
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#0a2233' }}>{blog.author}</div>
                          <div style={{ fontSize: '10.5px', color: '#627a8a' }}>{formatCmsDate(blog.publishedDate)}</div>
                        </div>
                      </div>

                      <Link
                        to={`/health-blogs/${blog.slug}`}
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
                        {t.read_blog || t.read_more || 'Read Post'} <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                onClick={() => setCurrentPage(idx + 1)}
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
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
