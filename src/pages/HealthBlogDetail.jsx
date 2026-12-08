import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  ArrowLeft,
  Clock,
  User,
  Calendar,
  Share2,
  Heart,
  MessageSquare,
  ChevronRight,
  Sparkles,
  Tag,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { formatCmsDate, getCategoryBadgeStyle } from '../utils/cmsUtils';

export default function HealthBlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cmsBlogs } = useAdmin();
  const { t, lang } = useLanguage();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const rawBlog = useMemo(() => {
    return (cmsBlogs || []).find((b) => b.slug === slug || b.id === slug);
  }, [cmsBlogs, slug]);

  const blog = useMemo(() => {
    return rawBlog ? getLocalizedCmsItem(rawBlog, lang) : null;
  }, [rawBlog, lang]);

  useEffect(() => {
    if (blog) {
      document.title = `${blog.title} | INOCARE 360° Health Blogs`;
      setLikeCount(blog.likes || 12);
    } else {
      document.title = 'Blog Not Found | INOCARE 360°';
    }
    window.scrollTo(0, 0);
  }, [blog]);

  const relatedBlogs = useMemo(() => {
    if (!blog) return [];
    return (cmsBlogs || [])
      .filter((b) => b.id !== blog.id && b.status === 'Published')
      .slice(0, 3)
      .map((b) => getLocalizedCmsItem(b, lang));
  }, [cmsBlogs, blog, lang]);

  if (!blog || blog.status !== 'Published') {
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
          <AlertCircle size={48} color="#2ea843" style={{ margin: '0 auto 16px auto' }} />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '8px' }}>
            Blog Post Unavailable
          </h2>
          <p style={{ color: '#425a6b', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
            This wellness blog post is currently unpublished, saved as a draft, or not publicly accessible.
          </p>
          <Link
            to="/health-blogs"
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
            <ArrowLeft size={16} /> {t.back_to_blogs || 'Return to Blog Directory'}
          </Link>
        </div>
      </div>
    );
  }

  const catBadge = getCategoryBadgeStyle(blog.category);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '90px' }}>
      {/* Breadcrumb */}
      <div style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid rgba(0, 75, 112, 0.12)', padding: '12px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#425a6b' }}>
          <Link to="/" style={{ color: '#425a6b', textDecoration: 'none' }}>{t.home || 'Home'}</Link>
          <ChevronRight size={14} />
          <Link to="/health-blogs" style={{ color: '#004b70', textDecoration: 'none', fontWeight: 600 }}>{t.hub_blogs_title || 'Health Blogs'}</Link>
          <ChevronRight size={14} />
          <span style={{ color: '#002b44', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
            {blog.title}
          </span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '32px' }}>
        <div style={{ maxWidth: '840px', margin: '0 auto' }}>
          <Link
            to="/health-blogs"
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
            <ArrowLeft size={14} /> {t.back_to_blogs || 'Back to all blogs'}
          </Link>

          {/* Blog Header */}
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
                {blog.category}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} /> {blog.readTime || '4 min read'}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> {formatCmsDate(blog.publishedDate)}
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
              {blog.title}
            </h1>

            <p style={{ fontSize: '16px', color: '#425a6b', lineHeight: 1.6, marginBottom: '24px' }}>
              {blog.summary}
            </p>

            {/* Author Bar */}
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
                {blog.authorImage ? (
                  <img
                    src={blog.authorImage}
                    alt={blog.author}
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
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#002b44' }}>{blog.author}</div>
                  <div style={{ fontSize: '12px', color: '#425a6b' }}>
                    {blog.authorRole || 'Healthcare & Wellness Author'}
                  </div>
                </div>
              </div>

              {/* Likes & Comments pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setLiked(!liked);
                    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: '9999px',
                    border: liked ? '1px solid #FCA5A5' : '1px solid rgba(0, 75, 112, 0.16)',
                    backgroundColor: liked ? '#FEF2F2' : '#f4fbf9',
                    color: liked ? '#DC2626' : '#004b70',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600,
                  }}
                >
                  <Heart size={15} fill={liked ? '#DC2626' : 'none'} /> {likeCount}
                </button>
              </div>
            </div>
          </div>

          {/* Featured Image */}
          {blog.featuredImage && (
            <div
              style={{
                borderRadius: '24px',
                overflow: 'hidden',
                marginBottom: '32px',
                boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.12)',
              }}
            >
              <img
                src={blog.featuredImage}
                alt={blog.title}
                style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', display: 'block' }}
              />
            </div>
          )}

          {/* Blog Body Content */}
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
            {blog.content ? (
              <div
                dangerouslySetInnerHTML={{ __html: blog.content }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              />
            ) : (
              <p>{blog.summary}</p>
            )}

            {blog.tags && blog.tags.length > 0 && (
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
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#425a6b' }}>Tags:</span>
                {blog.tags.map((tag) => (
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

          {/* Related Blogs */}
          {relatedBlogs.length > 0 && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '20px' }}>
                {t.related_content || 'More Health & Wellness Reads'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                {relatedBlogs.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/health-blogs/${rel.slug}`}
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
                      src={rel.featuredImage || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400'}
                      alt={rel.title}
                      style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                    />
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#c95f08', marginBottom: '6px' }}>
                        {rel.category}
                      </span>
                      <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '17px', fontWeight: 700, color: '#002b44', lineHeight: 1.35, margin: '0 0 8px 0' }}>
                        {rel.title}
                      </h4>
                      <div style={{ marginTop: 'auto', fontSize: '12px', fontWeight: 700, color: '#004b70', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {t.read_blog || t.read_more || 'Read Post'} <ArrowRight size={12} />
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
