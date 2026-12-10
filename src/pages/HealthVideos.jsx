import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../admin/context/AdminContext';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedCmsItem, getLocalizedCategoryName } from '../utils/cmsLocalization';
import {
  Search,
  Play,
  PlayCircle,
  Clock,
  User,
  Calendar,
  Sparkles,
  ArrowRight,
  Eye,
  Film,
} from 'lucide-react';
import { formatCmsDate, getCategoryBadgeStyle, extractYouTubeEmbedId } from '../utils/cmsUtils';

export default function HealthVideos() {
  const { cmsVideos, cmsCategories, healthHubConfig } = useAdmin();
  const sectionCfg = healthHubConfig?.videos || {};
  const { t, lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewModalVideo, setPreviewModalVideo] = useState(null);

  // Filter ONLY published videos and localize
  const publishedVideos = useMemo(() => {
    return (cmsVideos || [])
      .filter((v) => v.status === 'Published')
      .map((v) => getLocalizedCmsItem(v, lang));
  }, [cmsVideos, lang]);

  // Search & filter
  const filteredVideos = useMemo(() => {
    return publishedVideos.filter((v) => {
      const matchCat =
        selectedCategory === 'All' ||
        v.category === selectedCategory ||
        v.category === getLocalizedCategoryName(selectedCategory, lang);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        v.title?.toLowerCase().includes(q) ||
        v.description?.toLowerCase().includes(q) ||
        v.speaker?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [publishedVideos, selectedCategory, searchQuery, lang]);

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
            <PlayCircle size={14} /> {lang !== 'en' ? (t.videos_hero_badge || sectionCfg.heroBadge) : (sectionCfg.heroBadge || t.videos_hero_badge || 'Physician Video Lectures & Demonstrations')}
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
            {lang !== 'en' ? (t.videos_hero_title || sectionCfg.heroTitle) : (sectionCfg.heroTitle || t.videos_hero_title || 'Health & Medical Video Hub')}
          </h1>

          <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.65, marginBottom: '32px' }}>
            {lang !== 'en' ? (t.videos_hero_subtitle || sectionCfg.heroSubtitle) : (sectionCfg.heroSubtitle || t.videos_hero_subtitle || 'Watch hospital specialist physicians explain diagnostic tests, surgical innovations, mobility routines, and everyday wellness in crystal-clear visual formats.')}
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
              maxWidth: '620px',
              margin: '0 auto',
            }}
          >
            <Search size={20} color="#004b70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.videos_search_placeholder || 'Search medical videos by topic, procedure, speaker...'}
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

        {/* Heading */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, color: '#002b44', margin: 0 }}>
            {selectedCategory === 'All' ? (t.videos_hero_title || 'All Medical & Wellness Videos') : `${getLocalizedCategoryName(selectedCategory, lang)}`}
          </h3>
          <p style={{ fontSize: '12.5px', color: '#425a6b', margin: '4px 0 0' }}>
            {t.showing_results || 'Showing physician educational video recordings'} ({filteredVideos.length})
          </p>
        </div>

        {/* Video Cards Grid */}
        {filteredVideos.length === 0 ? (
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
            <Film size={48} color="#004b70" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 600, color: '#002b44', marginBottom: '8px' }}>
              {t.no_results || 'No Videos Found'}
            </h3>
            <p style={{ color: '#425a6b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px auto' }}>
              No videos matched your active search query or category filter.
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
            {filteredVideos.map((video) => {
              const catBadge = getCategoryBadgeStyle(video.category);
              return (
                <div
                  key={video.id}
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
                  <div
                    style={{ position: 'relative', height: '190px', cursor: 'pointer' }}
                    onClick={() => setPreviewModalVideo(video)}
                  >
                    <img
                      src={video.thumbnail || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600'}
                      alt={video.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(0, 43, 68, 0.32)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 8px 20px rgba(245, 130, 32, 0.4)',
                          paddingLeft: '3px',
                        }}
                      >
                        <Play size={20} fill="#FFFFFF" />
                      </div>
                    </div>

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
                      {video.category}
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
                      <Clock size={11} /> {video.duration}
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
                      {video.title}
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
                      {video.description}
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
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#0a2233' }}>{video.speaker}</div>
                        <div style={{ fontSize: '10.5px', color: '#627a8a' }}>{formatCmsDate(video.publishedDate)}</div>
                      </div>

                      <Link
                        to={`/health-videos/${video.slug}`}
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
                        {t.watch_video || 'Watch Video'} <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Embedded Video Player Modal */}
      {previewModalVideo && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 20, 38, 0.88)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setPreviewModalVideo(null)}
        >
          <div
            style={{
              backgroundColor: '#002b44',
              borderRadius: '24px',
              border: '1px solid rgba(245, 130, 32, 0.4)',
              overflow: 'hidden',
              maxWidth: '900px',
              width: '100%',
              boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ position: 'relative', paddingTop: '56.25%', backgroundColor: '#000000' }}>
              <iframe
                title={previewModalVideo.title}
                src={`https://www.youtube-nocookie.com/embed/${extractYouTubeEmbedId(previewModalVideo.videoUrl || previewModalVideo.embedId)}?autoplay=1`}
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
            <div style={{ padding: '24px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, margin: '0 0 6px 0', color: '#FFFFFF' }}>
                  {previewModalVideo.title}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#bce8db' }}>
                  Presented by {previewModalVideo.speaker} • {previewModalVideo.duration}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalVideo(null)}
                className="btn btn-gold"
                style={{
                  padding: '9px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                Close Player
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
