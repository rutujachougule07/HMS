import React, { useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  User,
  Calendar,
  Eye,
  PlayCircle,
  Share2,
  Stethoscope,
  ArrowRight,
  AlertCircle,
  Tag,
} from 'lucide-react';
import { formatCmsDate, getCategoryBadgeStyle, extractYouTubeEmbedId } from '../utils/cmsUtils';

export default function HealthVideoDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cmsVideos, cmsArticles } = useAdmin();
  const { onOpenBooking } = useOutletContext() || {};
  const { t, lang } = useLanguage();

  const rawVideo = useMemo(() => {
    return (cmsVideos || []).find((v) => v.slug === slug || v.id === slug);
  }, [cmsVideos, slug]);

  const video = useMemo(() => {
    return rawVideo ? getLocalizedCmsItem(rawVideo, lang) : null;
  }, [rawVideo, lang]);

  useEffect(() => {
    if (video) {
      document.title = `${video.title} | INOCARE 360° Health Videos`;
    } else {
      document.title = 'Video Not Found | INOCARE 360°';
    }
    window.scrollTo(0, 0);
  }, [video]);

  const relatedVideos = useMemo(() => {
    if (!video) return [];
    return (cmsVideos || [])
      .filter((v) => v.id !== video.id && v.status === 'Published')
      .slice(0, 3)
      .map((v) => getLocalizedCmsItem(v, lang));
  }, [cmsVideos, video, lang]);

  if (!video || video.status !== 'Published') {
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
            Video Unavailable
          </h2>
          <p style={{ color: '#425a6b', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
            This educational video lecture is currently unpublished or in review.
          </p>
          <Link
            to="/health-videos"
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
            <ArrowLeft size={16} /> {t.back_to_videos || 'Return to Video Hub'}
          </Link>
        </div>
      </div>
    );
  }

  const catBadge = getCategoryBadgeStyle(video.category);
  const embedId = extractYouTubeEmbedId(video.videoUrl || video.embedId);

  return (
    <div style={{ backgroundColor: '#f4fbf9', minHeight: '85vh', paddingBottom: '90px' }}>
      {/* Breadcrumb */}
      <div style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid rgba(0, 75, 112, 0.12)', padding: '12px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#425a6b' }}>
          <Link to="/" style={{ color: '#425a6b', textDecoration: 'none' }}>{t.home || 'Home'}</Link>
          <ChevronRight size={14} />
          <Link to="/health-videos" style={{ color: '#004b70', textDecoration: 'none', fontWeight: 600 }}>{t.hub_videos_title || 'Health Videos'}</Link>
          <ChevronRight size={14} />
          <span style={{ color: '#002b44', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
            {video.title}
          </span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '32px' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <Link
            to="/health-videos"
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
            <ArrowLeft size={14} /> {t.back_to_videos || 'Back to all videos'}
          </Link>

          {/* Embedded Responsive Video Player */}
          <div
            style={{
              borderRadius: '24px',
              overflow: 'hidden',
              backgroundColor: '#002b44',
              boxShadow: '0 20px 45px rgba(0, 43, 68, 0.2)',
              marginBottom: '28px',
              position: 'relative',
              paddingTop: '56.25%',
            }}
          >
            <iframe
              title={video.title}
              src={`https://www.youtube-nocookie.com/embed/${embedId}?autoplay=0&rel=0`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                border: 'none',
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* Video Metadata Header */}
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
                {video.category}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} /> Duration: {video.duration}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> Published: {formatCmsDate(video.publishedDate)}
              </span>
              <span style={{ fontSize: '12px', color: '#627a8a' }}>•</span>
              <span style={{ fontSize: '13px', color: '#425a6b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Eye size={14} /> {Number(video.views || 0).toLocaleString()} Views
              </span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(28px, 4vw, 40px)',
                fontWeight: 700,
                color: '#002b44',
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                marginBottom: '16px',
              }}
            >
              {video.title}
            </h1>

            {/* Speaker profile bar */}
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
                <div
                  style={{
                    width: '42px',
                    height: '42px',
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
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#002b44' }}>{video.speaker}</div>
                  <div style={{ fontSize: '12px', color: '#425a6b' }}>{video.speakerRole || 'Attending Physician & Faculty Speaker'}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenBooking && onOpenBooking()}
                className="btn-gold"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 20px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Stethoscope size={14} /> Consult Speaker
              </button>
            </div>
          </div>

          {/* Description & Clinical Summary */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              padding: '32px',
              border: '1px solid rgba(0, 75, 112, 0.12)',
              boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
              marginBottom: '36px',
            }}
          >
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', fontWeight: 700, color: '#002b44', marginBottom: '14px' }}>
              Lecture Description & Key Clinical Points
            </h3>
            <p style={{ fontSize: '15px', color: '#0a2233', lineHeight: 1.8, margin: 0 }}>
              {video.description}
            </p>

            {video.tags && video.tags.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginTop: '28px',
                  paddingTop: '20px',
                  borderTop: '1px solid rgba(0, 75, 112, 0.12)',
                }}
              >
                <Tag size={15} color="#425a6b" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#425a6b' }}>Tags:</span>
                {video.tags.map((tag) => (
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
          </div>

          {/* Related Videos */}
          {relatedVideos.length > 0 && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, color: '#002b44', marginBottom: '18px' }}>
                {t.related_content || 'Related Health & Clinical Video Lectures'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                {relatedVideos.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/health-videos/${rel.slug}`}
                    style={{
                      textDecoration: 'none',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '18px',
                      border: '1px solid rgba(0, 75, 112, 0.12)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
                    }}
                  >
                    <div style={{ position: 'relative', height: '140px' }}>
                      <img
                        src={rel.thumbnail || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=400'}
                        alt={rel.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '8px',
                          right: '8px',
                          backgroundColor: 'rgba(0, 43, 68, 0.85)',
                          color: '#FFFFFF',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontSize: '10px',
                          fontWeight: 700,
                        }}
                      >
                        {rel.duration}
                      </span>
                    </div>

                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#c95f08', marginBottom: '6px' }}>
                        {rel.category}
                      </span>
                      <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '17px', fontWeight: 700, color: '#002b44', lineHeight: 1.35, margin: '0 0 8px 0' }}>
                        {rel.title}
                      </h4>
                      <div style={{ marginTop: 'auto', fontSize: '12px', fontWeight: 700, color: '#004b70', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {t.watch_video || 'Watch Video'} <ArrowRight size={12} />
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
