import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Tag,
  Clock,
  BookOpen,
  HeartPulse,
  Pill,
  PlayCircle,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Search,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Play,
  Copy,
  Check,
  Sparkles,
  BarChart3,
  Calendar,
  User,
  ShieldCheck,
  Stethoscope,
  Filter,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { INITIAL_HEALTH_HUB_CONFIG } from '../data/adminMockData';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';
import ImageUploadField from '../components/ImageUploadField';
import {
  slugify,
  formatCmsDate,
  getCategoryBadgeStyle,
  extractYouTubeEmbedId,
  validateMediaUpload,
} from '../../utils/cmsUtils';

export default function CmsManagement() {
  const {
    cmsCategories,
    cmsArticles,
    cmsBlogs,
    cmsDiseases,
    cmsTreatments,
    cmsVideos,
    cmsMedia,
    healthHubConfig,
    updateHealthHubConfig,

    addCmsArticle,
    updateCmsArticle,
    toggleCmsPublish,
    deleteCmsArticle,

    addCmsBlog,
    updateCmsBlog,
    toggleBlogPublish,
    deleteCmsBlog,

    addCmsDisease,
    updateCmsDisease,
    toggleDiseasePublish,
    deleteCmsDisease,

    addCmsTreatment,
    updateCmsTreatment,
    toggleTreatmentPublish,
    approveTreatmentMedicalReview,
    deleteCmsTreatment,

    addCmsVideo,
    updateCmsVideo,
    toggleVideoPublish,
    deleteCmsVideo,

    addCmsCategory,
    updateCmsCategory,
    deleteCmsCategory,

    addCmsMedia,
    deleteCmsMedia,
  } = useAdmin();

  // Active Subsection Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Health Hub Menu & Sections Config State
  const [hubForm, setHubForm] = useState(() => ({
    ...INITIAL_HEALTH_HUB_CONFIG,
    ...(healthHubConfig || {}),
  }));
  const [hubSavedMsg, setHubSavedMsg] = useState('');

  const handleSaveHubConfig = (e) => {
    e?.preventDefault();
    updateHealthHubConfig(hubForm);
    setHubSavedMsg('Health Hub sections updated! Changes are live in the navbar & public pages.');
    setTimeout(() => setHubSavedMsg(''), 3500);
  };

  const handleResetHubConfig = () => {
    setHubForm(INITIAL_HEALTH_HUB_CONFIG);
    updateHealthHubConfig(INITIAL_HEALTH_HUB_CONFIG);
    setHubSavedMsg('Health Hub sections reset to default values.');
    setTimeout(() => setHubSavedMsg(''), 3500);
  };

  // Confirmation dialogs
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Modals state
  const [modalState, setModalState] = useState({
    type: null, // 'add-article' | 'edit-article' | 'add-blog' | 'edit-blog' | 'add-disease' | 'edit-disease' | 'add-treatment' | 'edit-treatment' | 'add-video' | 'edit-video' | 'add-category' | 'edit-category' | 'upload-media' | 'preview-media' | 'play-video'
    data: null,
  });

  const [copiedUrl, setCopiedUrl] = useState(false);

  // ----------------------------------------------------
  // Dynamic Calculation of Statistics for Dashboard Tab
  // ----------------------------------------------------
  const stats = useMemo(() => {
    const allItems = [
      ...(cmsArticles || []).map((a) => ({ ...a, contentType: 'Article' })),
      ...(cmsBlogs || []).map((b) => ({ ...b, contentType: 'Blog' })),
      ...(cmsDiseases || []).map((d) => ({ ...d, contentType: 'Disease' })),
      ...(cmsTreatments || []).map((t) => ({ ...t, contentType: 'Treatment' })),
      ...(cmsVideos || []).map((v) => ({ ...v, contentType: 'Video' })),
    ];

    const publishedCount = allItems.filter((i) => i.status === 'Published').length;
    const draftCount = allItems.filter((i) => i.status === 'Draft' || i.status === 'Unpublished').length;
    const pendingReviewCount = allItems.filter((i) => i.status === 'Pending Review' || (i.contentType === 'Treatment' && !i.isMedicalApproved)).length;

    const totalViews = allItems.reduce((acc, curr) => acc + (Number(curr.views) || 0), 0);

    return {
      totalArticles: (cmsArticles || []).length,
      totalBlogs: (cmsBlogs || []).length,
      totalDiseases: (cmsDiseases || []).length,
      totalTreatments: (cmsTreatments || []).length,
      totalVideos: (cmsVideos || []).length,
      publishedCount,
      draftCount,
      pendingReviewCount,
      totalViews,
      allItems,
    };
  }, [cmsArticles, cmsBlogs, cmsDiseases, cmsTreatments, cmsVideos]);

  // Form State
  const [articleForm, setArticleForm] = useState({
    title: '',
    slug: '',
    category: 'Nutrition & Diet',
    author: 'Dr. Sarah Jenkins, MD',
    authorRole: 'Head of Preventive Cardiology',
    authorImage: '',
    featuredImage: '',
    summary: '',
    content: '',
    readTime: '5 min read',
    status: 'Published',
    featured: false,
    tags: '',
  });

  const [blogForm, setBlogForm] = useState({
    title: '',
    slug: '',
    category: 'General Health',
    author: 'Dr. Emily Chen, MBBS',
    authorRole: 'Family Health Consultant',
    authorImage: '',
    featuredImage: '',
    summary: '',
    content: '',
    readTime: '5 min read',
    status: 'Published',
    featured: false,
    tags: '',
  });

  const [diseaseForm, setDiseaseForm] = useState({
    name: '',
    slug: '',
    category: 'General Health',
    image: '',
    shortDescription: '',
    overview: '',
    symptoms: '',
    causes: '',
    riskFactors: '',
    prevention: '',
    whenToSeekHelp: '',
    status: 'Published',
  });

  const [treatmentForm, setTreatmentForm] = useState({
    title: '',
    slug: '',
    relatedDiseaseId: '',
    relatedDiseaseName: '',
    category: 'General Health',
    image: '',
    shortDescription: '',
    detailedDescription: '',
    treatmentOptions: '',
    precautions: '',
    doctorConsultationInfo: '',
    reviewedBy: 'Dr. Sarah Jenkins, MD',
    isMedicalApproved: true,
    status: 'Published',
  });

  const [videoForm, setVideoForm] = useState({
    title: '',
    slug: '',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: '',
    category: 'Heart Health',
    duration: '10:00',
    speaker: 'Dr. Sarah Jenkins, MD',
    speakerRole: 'Head of Preventive Cardiology',
    description: '',
    status: 'Published',
    featured: false,
    tags: '',
  });

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    color: '#0D47A1',
    icon: 'Activity',
  });

  const [mediaForm, setMediaForm] = useState({
    name: '',
    url: '',
    category: 'Articles',
    size: '1.5 MB',
    dimensions: '1920 x 1080',
    type: 'image/jpeg',
  });

  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaTypeFilter, setMediaTypeFilter] = useState('All');

  // Helper to open edit modals
  const handleEditArticle = (art) => {
    setArticleForm({
      title: art.title || '',
      slug: art.slug || '',
      category: art.category || 'General Health',
      author: art.author || '',
      authorRole: art.authorRole || '',
      authorImage: art.authorImage || '',
      featuredImage: art.featuredImage || '',
      summary: art.summary || '',
      content: art.content || '',
      readTime: art.readTime || '5 min read',
      status: art.status || 'Published',
      featured: !!art.featured,
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : art.tags || '',
    });
    setModalState({ type: 'edit-article', data: art });
  };

  const handleEditBlog = (b) => {
    setBlogForm({
      title: b.title || '',
      slug: b.slug || '',
      category: b.category || 'General Health',
      author: b.author || '',
      authorRole: b.authorRole || '',
      authorImage: b.authorImage || '',
      featuredImage: b.featuredImage || '',
      summary: b.summary || '',
      content: b.content || '',
      readTime: b.readTime || '5 min read',
      status: b.status || 'Published',
      featured: !!b.featured,
      tags: Array.isArray(b.tags) ? b.tags.join(', ') : b.tags || '',
    });
    setModalState({ type: 'edit-blog', data: b });
  };

  const handleEditDisease = (d) => {
    setDiseaseForm({
      name: d.name || '',
      slug: d.slug || '',
      category: d.category || 'General Health',
      image: d.image || '',
      shortDescription: d.shortDescription || '',
      overview: d.overview || '',
      symptoms: Array.isArray(d.symptoms) ? d.symptoms.join('\n') : d.symptoms || '',
      causes: Array.isArray(d.causes) ? d.causes.join('\n') : d.causes || '',
      riskFactors: Array.isArray(d.riskFactors) ? d.riskFactors.join('\n') : d.riskFactors || '',
      prevention: Array.isArray(d.prevention) ? d.prevention.join('\n') : d.prevention || '',
      whenToSeekHelp: d.whenToSeekHelp || '',
      status: d.status || 'Published',
    });
    setModalState({ type: 'edit-disease', data: d });
  };

  const handleEditTreatment = (t) => {
    setTreatmentForm({
      title: t.title || '',
      slug: t.slug || '',
      relatedDiseaseId: t.relatedDiseaseId || '',
      relatedDiseaseName: t.relatedDiseaseName || '',
      category: t.category || 'General Health',
      image: t.image || '',
      shortDescription: t.shortDescription || '',
      detailedDescription: t.detailedDescription || '',
      treatmentOptions: Array.isArray(t.treatmentOptions) ? t.treatmentOptions.join('\n') : t.treatmentOptions || '',
      precautions: Array.isArray(t.precautions) ? t.precautions.join('\n') : t.precautions || '',
      doctorConsultationInfo: t.doctorConsultationInfo || '',
      reviewedBy: t.reviewedBy || 'Dr. Sarah Jenkins, MD',
      isMedicalApproved: !!t.isMedicalApproved,
      status: t.status || 'Published',
    });
    setModalState({ type: 'edit-treatment', data: t });
  };

  const handleEditVideo = (v) => {
    setVideoForm({
      title: v.title || '',
      slug: v.slug || '',
      videoUrl: v.videoUrl || '',
      thumbnail: v.thumbnail || '',
      category: v.category || 'Heart Health',
      duration: v.duration || '10:00',
      speaker: v.speaker || '',
      speakerRole: v.speakerRole || '',
      description: v.description || '',
      status: v.status || 'Published',
      featured: !!v.featured,
      tags: Array.isArray(v.tags) ? v.tags.join(', ') : v.tags || '',
    });
    setModalState({ type: 'edit-video', data: v });
  };

  const handleEditCategory = (c) => {
    setCategoryForm({
      name: c.name || '',
      slug: c.slug || '',
      description: c.description || '',
      color: c.color || '#0D47A1',
      icon: c.icon || 'Activity',
    });
    setModalState({ type: 'edit-category', data: c });
  };

  // Subsections Navigation Tabs Array
  const navTabs = [
    { id: 'dashboard', label: 'CMS Dashboard', icon: LayoutDashboard },
    { id: 'articles', label: 'Health Articles', icon: BookOpen, count: (cmsArticles || []).length },
    { id: 'blogs', label: 'Health Blogs', icon: FileText, count: (cmsBlogs || []).length },
    { id: 'diseases', label: 'Disease Information', icon: HeartPulse, count: (cmsDiseases || []).length },
    { id: 'treatments', label: 'Treatments', icon: Pill, count: (cmsTreatments || []).length },
    { id: 'videos', label: 'Health Videos', icon: PlayCircle, count: (cmsVideos || []).length },
    { id: 'categories', label: 'Categories Management', icon: Tag, count: (cmsCategories || []).length },
    { id: 'media', label: 'Media Library', icon: ImageIcon, count: (cmsMedia || []).length },
    { id: 'hub-settings', label: 'Health Hub Menu', icon: Sparkles, count: 5 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                backgroundColor: '#EFF6FF',
                color: '#0D47A1',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 800,
                textTransform: 'uppercase',
              }}
            >
              Real-Time Dynamic Publishing
            </span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: '6px 0 0' }}>
            Healthcare Content Management System (CMS)
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Author, review, approve, and manage peer-reviewed clinical articles, disease profiles, treatment pathways, and video lectures synced directly with User Landing Pages.
          </p>
        </div>

        {/* Quick Live Preview Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link
            to="/health-articles"
            target="_blank"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
              color: '#0D47A1',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            }}
          >
            <span>Live Patient Portal</span>
            <ExternalLink size={14} />
          </Link>
        </div>
      </div>

      {/* Modern Tabs Navigation Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          padding: '6px',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
        }}
      >
        {navTabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 600,
                border: 'none',
                backgroundColor: isActive ? '#0D47A1' : 'transparent',
                color: isActive ? '#FFFFFF' : '#475569',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
              }}
            >
              <TabIcon size={16} />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  style={{
                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : '#475569',
                    borderRadius: '999px',
                    padding: '2px 7px',
                    fontSize: '11px',
                    fontWeight: 800,
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* 1. CMS DASHBOARD SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Top 8 Statistics Metric Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Total Articles</span>
                <BookOpen size={16} color="#0D47A1" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '8px' }}>
                {stats.totalArticles}
              </div>
              <div style={{ fontSize: '11px', color: '#16A34A', marginTop: '4px', fontWeight: 600 }}>
                • Peer-reviewed medical guides
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Total Blogs</span>
                <FileText size={16} color="#047857" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '8px' }}>
                {stats.totalBlogs}
              </div>
              <div style={{ fontSize: '11px', color: '#047857', marginTop: '4px', fontWeight: 600 }}>
                • Lifestyle & daily wellness
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Total Diseases</span>
                <HeartPulse size={16} color="#0369A1" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '8px' }}>
                {stats.totalDiseases}
              </div>
              <div style={{ fontSize: '11px', color: '#0369A1', marginTop: '4px', fontWeight: 600 }}>
                • Diagnostic directories
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Total Treatments</span>
                <Pill size={16} color="#0F766E" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '8px' }}>
                {stats.totalTreatments}
              </div>
              <div style={{ fontSize: '11px', color: '#0F766E', marginTop: '4px', fontWeight: 600 }}>
                • Verified protocols & therapies
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Total Videos</span>
                <PlayCircle size={16} color="#B91C1C" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '8px' }}>
                {stats.totalVideos}
              </div>
              <div style={{ fontSize: '11px', color: '#B91C1C', marginTop: '4px', fontWeight: 600 }}>
                • Recorded doctor lectures
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Published Content</span>
                <CheckCircle2 size={16} color="#16A34A" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#16A34A', marginTop: '8px' }}>
                {stats.publishedCount}
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                Live across user portal
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Draft Content</span>
                <Clock size={16} color="#64748B" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#64748B', marginTop: '8px' }}>
                {stats.draftCount}
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                Hidden from public users
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '18px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '12px', fontWeight: 600 }}>
                <span>Pending Review</span>
                <AlertTriangle size={16} color="#D97706" />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706', marginTop: '8px' }}>
                {stats.pendingReviewCount}
              </div>
              <div style={{ fontSize: '11px', color: '#D97706', marginTop: '4px' }}>
                Awaiting medical board sign-off
              </div>
            </div>
          </div>

          {/* Quick Create Action Toolbar */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Quick Content Creation & Publishing Actions
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0' }}>
                Choose the type of healthcare content you want to author or upload:
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  setArticleForm({
                    title: '',
                    slug: '',
                    category: 'Nutrition & Diet',
                    author: 'Dr. Sarah Jenkins, MD',
                    authorRole: 'Head of Preventive Cardiology',
                    authorImage: '',
                    featuredImage: '',
                    summary: '',
                    content: '',
                    readTime: '5 min read',
                    status: 'Published',
                    featured: false,
                    tags: '',
                  });
                  setModalState({ type: 'add-article' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} /> New Article
              </button>

              <button
                type="button"
                onClick={() => {
                  setBlogForm({
                    title: '',
                    slug: '',
                    category: 'General Health',
                    author: 'Dr. Emily Chen, MBBS',
                    authorRole: 'Family Health Consultant',
                    authorImage: '',
                    featuredImage: '',
                    summary: '',
                    content: '',
                    readTime: '5 min read',
                    status: 'Published',
                    featured: false,
                    tags: '',
                  });
                  setModalState({ type: 'add-blog' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#047857',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} /> New Blog
              </button>

              <button
                type="button"
                onClick={() => {
                  setDiseaseForm({
                    name: '',
                    slug: '',
                    category: 'General Health',
                    image: '',
                    shortDescription: '',
                    overview: '',
                    symptoms: '',
                    causes: '',
                    riskFactors: '',
                    prevention: '',
                    whenToSeekHelp: '',
                    status: 'Published',
                  });
                  setModalState({ type: 'add-disease' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#0369A1',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} /> Add Disease
              </button>

              <button
                type="button"
                onClick={() => {
                  setTreatmentForm({
                    title: '',
                    slug: '',
                    relatedDiseaseId: (cmsDiseases[0]?.id) || '',
                    relatedDiseaseName: (cmsDiseases[0]?.name) || '',
                    category: 'General Health',
                    image: '',
                    shortDescription: '',
                    detailedDescription: '',
                    treatmentOptions: '',
                    precautions: '',
                    doctorConsultationInfo: '',
                    reviewedBy: 'Dr. Sarah Jenkins, MD',
                    isMedicalApproved: true,
                    status: 'Published',
                  });
                  setModalState({ type: 'add-treatment' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#0F766E',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} /> Add Treatment
              </button>

              <button
                type="button"
                onClick={() => {
                  setVideoForm({
                    title: '',
                    slug: '',
                    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                    thumbnail: '',
                    category: 'Heart Health',
                    duration: '10:00',
                    speaker: 'Dr. Sarah Jenkins, MD',
                    speakerRole: 'Head of Preventive Cardiology',
                    description: '',
                    status: 'Published',
                    featured: false,
                    tags: '',
                  });
                  setModalState({ type: 'add-video' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#B91C1C',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} /> Upload Video
              </button>
            </div>
          </div>

          {/* Recently Published Content Feed */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Recently Published Healthcare Content
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0' }}>
                  Latest articles, blogs, diseases, and videos accessible live to public users
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.allItems
                .filter((item) => item.status === 'Published')
                .slice(0, 6)
                .map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      backgroundColor: '#F8FAFC',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          backgroundColor:
                            item.contentType === 'Article' ? '#EFF6FF' :
                            item.contentType === 'Blog' ? '#ECFDF5' :
                            item.contentType === 'Disease' ? '#E0F2FE' :
                            item.contentType === 'Treatment' ? '#CCFBF1' : '#FEE2E2',
                          color:
                            item.contentType === 'Article' ? '#1D4ED8' :
                            item.contentType === 'Blog' ? '#047857' :
                            item.contentType === 'Disease' ? '#0369A1' :
                            item.contentType === 'Treatment' ? '#0F766E' : '#B91C1C',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 800,
                        }}
                      >
                        {item.contentType}
                      </span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                          {item.title || item.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          Category: {item.category} • Slug: /{item.slug}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <StatusBadge status="Published" size="sm" />
                      <Link
                        to={
                          item.contentType === 'Article' ? `/health-articles/${item.slug}` :
                          item.contentType === 'Blog' ? `/health-blogs/${item.slug}` :
                          item.contentType === 'Disease' ? `/diseases/${item.slug}` :
                          item.contentType === 'Treatment' ? `/treatments/${item.slug}` :
                          `/health-videos/${item.slug}`
                        }
                        target="_blank"
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#0D47A1',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        Live View <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. HEALTH ARTICLES MANAGEMENT SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'articles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setArticleForm({
                  title: '',
                  slug: '',
                  category: 'Nutrition & Diet',
                  author: 'Dr. Sarah Jenkins, MD',
                  authorRole: 'Head of Preventive Cardiology',
                  authorImage: '',
                  featuredImage: '',
                  summary: '',
                  content: '',
                  readTime: '5 min read',
                  status: 'Published',
                  featured: false,
                  tags: '',
                });
                setModalState({ type: 'add-article' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
              }}
            >
              <Plus size={16} /> New Health Article
            </button>
          </div>

          <DataTable
            title="Peer-Reviewed Health Articles"
            subtitle="Clinical guides published for patients with SEO-friendly slugs and medical verification"
            actionDropdown={true}
            columns={[
              {
                header: 'Article Headline & Topic',
                accessor: 'title',
                sortable: true,
                render: (val, row) => (
                  <div style={{ maxWidth: '320px' }}>
                    <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{val}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                      <span style={{ color: '#0D47A1', fontWeight: 600 }}>{row.category}</span>
                      <span>•</span>
                      <span>Slug: /{row.slug}</span>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Author / Board',
                accessor: 'author',
                sortable: true,
                render: (val, row) => (
                  <div>
                    <div style={{ fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>{val}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.authorRole}</div>
                  </div>
                ),
              },
              {
                header: 'Readership',
                accessor: 'views',
                sortable: true,
                render: (val) => (
                  <span style={{ fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Eye size={13} color="#94A3B8" /> {Number(val || 0).toLocaleString()}
                  </span>
                ),
              },
              {
                header: 'Status',
                accessor: 'status',
                sortable: true,
                render: (val) => <StatusBadge status={val} size="sm" />,
              },
              {
                header: 'Published Date',
                accessor: 'publishedDate',
                sortable: true,
                render: (val) => <span style={{ color: '#64748B', fontSize: '12px' }}>{formatCmsDate(val)}</span>,
              },
            ]}
            data={cmsArticles}
            actions={[
              {
                label: 'Seen',
                tooltip: 'View Published Article (माहिती पाहणे)',
                type: 'view',
                icon: Eye,
                onClick: (row) => window.open(`/health-articles/${row.slug}`, '_blank'),
              },
              {
                label: 'Update',
                tooltip: 'Edit Article Details (माहिती संपादित करणे)',
                type: 'edit',
                icon: Edit,
                onClick: handleEditArticle,
              },
              {
                label: 'Delete',
                tooltip: 'Delete Article Record (लेख कायमचा काढून टाकणे)',
                type: 'delete',
                icon: Trash2,
                color: '#DC2626',
                onClick: (row) =>
                  setConfirmDialog({
                    open: true,
                    title: 'Delete Article',
                    message: `Are you sure you want to delete "${row.title}"? This cannot be undone.`,
                    onConfirm: () => deleteCmsArticle(row.id),
                  }),
              },
            ]}
            filters={[
              {
                key: 'category',
                label: 'Category',
                options: (cmsCategories || []).map((c) => ({ label: c.name, value: c.name })),
              },
              {
                key: 'status',
                label: 'Status',
                options: [
                  { label: 'Published', value: 'Published' },
                  { label: 'Draft', value: 'Draft' },
                  { label: 'Unpublished', value: 'Unpublished' },
                ],
              },
            ]}
            searchPlaceholder="Search articles by title, discipline, or author..."
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. HEALTH BLOGS MANAGEMENT SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'blogs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setBlogForm({
                  title: '',
                  slug: '',
                  category: 'General Health',
                  author: 'Dr. Emily Chen, MBBS',
                  authorRole: 'Family Health Consultant',
                  authorImage: '',
                  featuredImage: '',
                  summary: '',
                  content: '',
                  readTime: '5 min read',
                  status: 'Published',
                  featured: false,
                  tags: '',
                });
                setModalState({ type: 'add-blog' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                backgroundColor: '#047857',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(4, 120, 87, 0.25)',
              }}
            >
              <Plus size={16} /> New Health Blog
            </button>
          </div>

          <DataTable
            title="Wellness & Lifestyle Blogs"
            subtitle="Author and schedule engaging patient wellness articles, diet hacks, and healthy habits"
            actionDropdown={true}
            columns={[
              {
                header: 'Blog Post Title & Category',
                accessor: 'title',
                sortable: true,
                render: (val, row) => (
                  <div style={{ maxWidth: '320px' }}>
                    <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{val}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                      <span style={{ color: '#047857', fontWeight: 600 }}>{row.category}</span>
                      <span>•</span>
                      <span>Slug: /{row.slug}</span>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Author',
                accessor: 'author',
                sortable: true,
                render: (val) => <span style={{ fontWeight: 600, color: '#1E293B' }}>{val}</span>,
              },
              {
                header: 'Read Time',
                accessor: 'readTime',
                sortable: true,
                render: (val) => <span style={{ color: '#64748B', fontSize: '12px' }}>{val}</span>,
              },
              {
                header: 'Status',
                accessor: 'status',
                sortable: true,
                render: (val) => <StatusBadge status={val} size="sm" />,
              },
              {
                header: 'Publish Date',
                accessor: 'publishedDate',
                sortable: true,
                render: (val) => <span style={{ color: '#64748B', fontSize: '12px' }}>{formatCmsDate(val)}</span>,
              },
            ]}
            data={cmsBlogs}
            actions={[
              {
                label: 'Seen',
                tooltip: 'View Published Blog (ब्लॉग पाहणे)',
                type: 'view',
                icon: Eye,
                onClick: (row) => window.open(`/health-blogs/${row.slug}`, '_blank'),
              },
              {
                label: 'Update',
                tooltip: 'Edit Blog Content (ब्लॉग संपादित करणे)',
                type: 'edit',
                icon: Edit,
                onClick: handleEditBlog,
              },
              {
                label: 'Delete',
                tooltip: 'Delete Health Blog (ब्लॉग काढून टाकणे)',
                type: 'delete',
                icon: Trash2,
                color: '#DC2626',
                onClick: (row) =>
                  setConfirmDialog({
                    open: true,
                    title: 'Delete Health Blog',
                    message: `Are you sure you want to delete "${row.title}"?`,
                    onConfirm: () => deleteCmsBlog(row.id),
                  }),
              },
            ]}
            filters={[
              {
                key: 'category',
                label: 'Category',
                options: (cmsCategories || []).map((c) => ({ label: c.name, value: c.name })),
              },
            ]}
            searchPlaceholder="Search blogs by title or author..."
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. DISEASE INFORMATION MANAGEMENT SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'diseases' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setDiseaseForm({
                  name: '',
                  slug: '',
                  category: 'General Health',
                  image: '',
                  shortDescription: '',
                  overview: '',
                  symptoms: '',
                  causes: '',
                  riskFactors: '',
                  prevention: '',
                  whenToSeekHelp: '',
                  status: 'Published',
                });
                setModalState({ type: 'add-disease' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                backgroundColor: '#0369A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(67, 56, 202, 0.25)',
              }}
            >
              <Plus size={16} /> Add Disease Information
            </button>
          </div>

          <DataTable
            title="Disease & Medical Conditions Directory"
            subtitle="Clinical profiles detailing symptoms, risk factors, prevention, and emergency consultation guidance"
            actionDropdown={true}
            columns={[
              {
                header: 'Disease Name & Category',
                accessor: 'name',
                sortable: true,
                render: (val, row) => (
                  <div style={{ maxWidth: '320px' }}>
                    <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '14px' }}>{val}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                      <span style={{ color: '#0369A1', fontWeight: 600 }}>{row.category}</span>
                      <span>•</span>
                      <span>Slug: /{row.slug}</span>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Symptoms Listed',
                accessor: 'symptoms',
                render: (val) => (
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                    {Array.isArray(val) ? `${val.length} Clinical Symptoms` : '0 listed'}
                  </span>
                ),
              },
              {
                header: 'Risk Factors',
                accessor: 'riskFactors',
                render: (val) => (
                  <span style={{ fontSize: '12px', color: '#64748B' }}>
                    {Array.isArray(val) ? `${val.length} Factors` : '0 listed'}
                  </span>
                ),
              },
              {
                header: 'Status',
                accessor: 'status',
                sortable: true,
                render: (val) => <StatusBadge status={val} size="sm" />,
              },
            ]}
            data={cmsDiseases}
            actions={[
              {
                label: 'Seen',
                tooltip: 'View Published Disease Profile (माहिती पाहणे)',
                type: 'view',
                icon: Eye,
                onClick: (row) => window.open(`/diseases/${row.slug}`, '_blank'),
              },
              {
                label: 'Update',
                tooltip: 'Edit Disease Profile (माहिती संपादित करणे)',
                type: 'edit',
                icon: Edit,
                onClick: handleEditDisease,
              },
              {
                label: 'Delete',
                tooltip: 'Delete Disease Information (माहिती काढून टाकणे)',
                type: 'delete',
                icon: Trash2,
                color: '#DC2626',
                onClick: (row) =>
                  setConfirmDialog({
                    open: true,
                    title: 'Delete Disease Information',
                    message: `Are you sure you want to delete "${row.name}"?`,
                    onConfirm: () => deleteCmsDisease(row.id),
                  }),
              },
            ]}
            filters={[
              {
                key: 'category',
                label: 'Category',
                options: (cmsCategories || []).map((c) => ({ label: c.name, value: c.name })),
              },
            ]}
            searchPlaceholder="Search diseases by name, category, or symptom..."
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. TREATMENT INFORMATION MANAGEMENT SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'treatments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setTreatmentForm({
                  title: '',
                  slug: '',
                  relatedDiseaseId: (cmsDiseases[0]?.id) || '',
                  relatedDiseaseName: (cmsDiseases[0]?.name) || '',
                  category: 'General Health',
                  image: '',
                  shortDescription: '',
                  detailedDescription: '',
                  treatmentOptions: '',
                  precautions: '',
                  doctorConsultationInfo: '',
                  reviewedBy: 'Dr. Sarah Jenkins, MD',
                  isMedicalApproved: true,
                  status: 'Published',
                });
                setModalState({ type: 'add-treatment' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                backgroundColor: '#0F766E',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(15, 118, 110, 0.25)',
              }}
            >
              <Plus size={16} /> Add Treatment Information
            </button>
          </div>

          <DataTable
            title="Clinical Treatment Protocols & Therapies"
            subtitle="Peer-reviewed procedures requiring authorized medical professional verification before public availability"
            actionDropdown={true}
            columns={[
              {
                header: 'Treatment Protocol Title',
                accessor: 'title',
                sortable: true,
                render: (val, row) => (
                  <div style={{ maxWidth: '340px' }}>
                    <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{val}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                      <span style={{ color: '#0F766E', fontWeight: 600 }}>{row.category}</span>
                      <span>•</span>
                      <span>Slug: /{row.slug}</span>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Related Disease Indication',
                accessor: 'relatedDiseaseName',
                render: (val) => (
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B' }}>
                    {val || 'General Protocol'}
                  </span>
                ),
              },
              {
                header: 'Medical Review Verification',
                accessor: 'isMedicalApproved',
                sortable: true,
                render: (val, row) =>
                  val ? (
                    <span style={{ color: '#065F46', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={13} /> Verified by {row.reviewedBy ? row.reviewedBy.split(',')[0] : 'Board'}
                    </span>
                  ) : (
                    <span style={{ color: '#D97706', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertTriangle size={13} /> Pending Physician Review
                    </span>
                  ),
              },
              {
                header: 'Status',
                accessor: 'status',
                sortable: true,
                render: (val) => <StatusBadge status={val} size="sm" />,
              },
            ]}
            data={cmsTreatments}
            actions={[
              {
                label: 'Seen',
                tooltip: 'View Published Treatment (माहिती पाहणे)',
                type: 'view',
                icon: Eye,
                onClick: (row) => window.open(`/treatments/${row.slug}`, '_blank'),
              },
              {
                label: 'Update',
                tooltip: 'Edit Treatment Protocol (माहिती संपादित करणे)',
                type: 'edit',
                icon: Edit,
                onClick: handleEditTreatment,
              },
              {
                label: 'Delete',
                tooltip: 'Delete Treatment Protocol (माहिती काढून टाकणे)',
                type: 'delete',
                icon: Trash2,
                color: '#DC2626',
                onClick: (row) =>
                  setConfirmDialog({
                    open: true,
                    title: 'Delete Treatment Protocol',
                    message: `Are you sure you want to delete "${row.title}"?`,
                    onConfirm: () => deleteCmsTreatment(row.id),
                  }),
              },
            ]}
            filters={[
              {
                key: 'category',
                label: 'Category',
                options: (cmsCategories || []).map((c) => ({ label: c.name, value: c.name })),
              },
            ]}
            searchPlaceholder="Search treatments by procedure title or disease..."
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* 6. HEALTH VIDEOS MANAGEMENT SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'videos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setVideoForm({
                  title: '',
                  slug: '',
                  videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                  thumbnail: '',
                  category: 'Heart Health',
                  duration: '10:00',
                  speaker: 'Dr. Sarah Jenkins, MD',
                  speakerRole: 'Head of Preventive Cardiology',
                  description: '',
                  status: 'Published',
                  featured: false,
                  tags: '',
                });
                setModalState({ type: 'add-video' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                backgroundColor: '#B91C1C',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(185, 28, 28, 0.25)',
              }}
            >
              <Plus size={16} /> Upload Video Lecture
            </button>
          </div>

          <DataTable
            title="Physician Video Lectures & Tutorials"
            subtitle="Manage medical video media, YouTube embeds, and physician video presentations"
            actionDropdown={true}
            columns={[
              {
                header: 'Video Lecture Title',
                accessor: 'title',
                sortable: true,
                render: (val, row) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        position: 'relative',
                        width: '64px',
                        height: '40px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        backgroundColor: '#000000',
                        flexShrink: 0,
                        cursor: 'pointer',
                      }}
                      onClick={() => setModalState({ type: 'play-video', data: row })}
                    >
                      <img src={row.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.3)' }}>
                        <Play size={14} fill="#FFFFFF" color="#FFFFFF" />
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{val}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>
                        Duration: {row.duration} • Category: {row.category}
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Speaker / Clinician',
                accessor: 'speaker',
                sortable: true,
                render: (val) => <span style={{ fontWeight: 600, color: '#1E293B' }}>{val}</span>,
              },
              {
                header: 'Views',
                accessor: 'views',
                sortable: true,
                render: (val) => (
                  <span style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Eye size={13} /> {Number(val || 0).toLocaleString()}
                  </span>
                ),
              },
              {
                header: 'Status',
                accessor: 'status',
                sortable: true,
                render: (val) => <StatusBadge status={val} size="sm" />,
              },
            ]}
            data={cmsVideos}
            actions={[
              {
                label: 'Seen',
                tooltip: 'Preview Video & Details (व्हिडिओ पाहणे)',
                type: 'view',
                icon: Eye,
                onClick: (row) => setModalState({ type: 'play-video', data: row }),
              },
              {
                label: 'Update',
                tooltip: 'Edit Video Details (माहिती संपादित करणे)',
                type: 'edit',
                icon: Edit,
                onClick: handleEditVideo,
              },
              {
                label: 'Delete',
                tooltip: 'Delete Video Lecture (व्हिडिओ काढून टाकणे)',
                type: 'delete',
                icon: Trash2,
                color: '#DC2626',
                onClick: (row) =>
                  setConfirmDialog({
                    open: true,
                    title: 'Delete Video Lecture',
                    message: `Are you sure you want to delete "${row.title}"?`,
                    onConfirm: () => deleteCmsVideo(row.id),
                  }),
              },
            ]}
            filters={[
              {
                key: 'category',
                label: 'Category',
                options: (cmsCategories || []).map((c) => ({ label: c.name, value: c.name })),
              },
            ]}
            searchPlaceholder="Search videos by title or speaker..."
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* 7. CATEGORIES MANAGEMENT SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'categories' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Healthcare Disciplines & Categories
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0' }}>
                Used across articles, blogs, disease directories, treatments, and media library
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCategoryForm({
                  name: '',
                  slug: '',
                  description: '',
                  color: '#0D47A1',
                  icon: 'Activity',
                });
                setModalState({ type: 'add-category' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Plus size={15} /> Add Category
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
            }}
          >
            {(cmsCategories || []).map((cat) => (
              <div
                key={cat.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '4px',
                        backgroundColor: cat.color || '#0D47A1',
                      }}
                    />
                    <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      {cat.name}
                    </h4>
                  </div>
                  <span
                    style={{
                      backgroundColor: '#F1F5F9',
                      color: '#475569',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '999px',
                    }}
                  >
                    Slug: /{cat.slug}
                  </span>
                </div>

                <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5, margin: '0 0 16px 0', flex: 1 }}>
                  {cat.description || 'General healthcare and preventative clinical category.'}
                </p>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '12px',
                    borderTop: '1px solid #F1F5F9',
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#0D47A1' }}>
                    {cat.itemCount || 0} Listed Items
                  </span>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleEditCategory(cat)}
                      style={{
                        background: '#F1F5F9',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px',
                        color: '#475569',
                        cursor: 'pointer',
                      }}
                      title="Edit Category"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDialog({
                          open: true,
                          title: 'Delete Category',
                          message: `Are you sure you want to delete category "${cat.name}"?`,
                          onConfirm: () => deleteCmsCategory(cat.id),
                        })
                      }
                      style={{
                        background: '#FEF2F2',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px',
                        color: '#DC2626',
                        cursor: 'pointer',
                      }}
                      title="Delete Category"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 8. MEDIA LIBRARY SUBSECTION */}
      {/* ======================================================== */}
      {activeTab === 'media' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Central Healthcare Media Library
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0' }}>
                Storage repository for article thumbnails, disease diagrams, treatment pictures, and video covers
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setMediaForm({
                  name: '',
                  url: '',
                  category: 'Articles',
                  size: '1.2 MB',
                  dimensions: '1920 x 1080',
                  type: 'image/jpeg',
                });
                setModalState({ type: 'upload-media' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Upload size={15} /> Upload Media File
            </button>
          </div>

          {/* Media Filter & Search Bar */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '12px 16px',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', maxWidth: '380px', width: '100%' }}>
              <Search size={16} color="#64748B" />
              <input
                type="text"
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
                placeholder="Search media files by name..."
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Filter:</span>
              {['All', 'Articles', 'Blogs', 'Diseases', 'Treatments', 'Videos'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMediaTypeFilter(cat)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: mediaTypeFilter === cat ? 700 : 500,
                    border: 'none',
                    backgroundColor: mediaTypeFilter === cat ? '#0D47A1' : '#F1F5F9',
                    color: mediaTypeFilter === cat ? '#FFFFFF' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Media Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '16px',
            }}
          >
            {(cmsMedia || [])
              .filter((m) => {
                const matchCat = mediaTypeFilter === 'All' || m.category === mediaTypeFilter;
                const matchSearch = !mediaSearch || m.name?.toLowerCase().includes(mediaSearch.toLowerCase());
                return matchCat && matchSearch;
              })
              .map((media) => (
                <div
                  key={media.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                  }}
                >
                  <div
                    style={{ position: 'relative', height: '140px', cursor: 'pointer', backgroundColor: '#F8FAFC' }}
                    onClick={() => setModalState({ type: 'preview-media', data: media })}
                  >
                    <img src={media.url} alt={media.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span
                      style={{
                        position: 'absolute',
                        top: '8px',
                        left: '8px',
                        backgroundColor: 'rgba(15, 23, 42, 0.75)',
                        color: '#FFFFFF',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 700,
                      }}
                    >
                      {media.category}
                    </span>
                  </div>

                  <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={media.name}
                    >
                      {media.name}
                    </div>

                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                      {media.size} • {media.dimensions}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '10px',
                        borderTop: '1px solid #F1F5F9',
                        marginTop: 'auto',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(media.url);
                          setCopiedUrl(media.id);
                          setTimeout(() => setCopiedUrl(false), 2000);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: copiedUrl === media.id ? '#16A34A' : '#0D47A1',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: 0,
                        }}
                      >
                        {copiedUrl === media.id ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedUrl === media.id ? 'Copied URL!' : 'Copy URL'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDialog({
                            open: true,
                            title: 'Delete Media Asset',
                            message: `Are you sure you want to delete "${media.name}"?`,
                            onConfirm: () => deleteCmsMedia(media.id),
                          })
                        }
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#DC2626',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                        title="Delete Media"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 9. HEALTH HUB MENU & SECTIONS SETTINGS */}
      {/* ======================================================== */}
      {activeTab === 'hub-settings' && (
        <form
          onSubmit={handleSaveHubConfig}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Health Hub Dropdown &amp; Page Sections
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                Control the 5 Health Hub sections shown in the public Navbar dropdown and their page headers.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleResetHubConfig}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '9px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} />
                <span>Reset Defaults</span>
              </button>
              <button
                type="submit"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '9px',
                  border: 'none',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Save size={14} />
                <span>Save Health Hub Settings</span>
              </button>
            </div>
          </div>

          {hubSavedMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#065F46',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              {hubSavedMsg}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Navbar Menu Label
            </label>
            <input
              type="text"
              value={hubForm.menuLabel || 'Health Hub'}
              onChange={(e) => setHubForm({ ...hubForm, menuLabel: e.target.value })}
              style={{ maxWidth: '320px', width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
            {[
              { key: 'articles', label: '1. Health Articles', color: '#1D4ED8', bg: '#EFF6FF' },
              { key: 'blogs', label: '2. Health Blogs', color: '#047857', bg: '#ECFDF5' },
              { key: 'diseases', label: '3. Diseases Information', color: '#4338CA', bg: '#EEF2FF' },
              { key: 'treatments', label: '4. Treatments', color: '#0F766E', bg: '#CCFBF1' },
              { key: 'videos', label: '5. Health Videos', color: '#B91C1C', bg: '#FEE2E2' },
            ].map((sec) => {
              const secData = hubForm[sec.key] || INITIAL_HEALTH_HUB_CONFIG[sec.key];
              const updateSec = (fields) =>
                setHubForm((prev) => ({
                  ...prev,
                  [sec.key]: { ...(prev[sec.key] || INITIAL_HEALTH_HUB_CONFIG[sec.key]), ...fields },
                }));
              return (
                <div
                  key={sec.key}
                  style={{
                    borderRadius: '14px',
                    border: '1.5px solid #E2E8F0',
                    padding: '18px',
                    backgroundColor: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 800,
                        color: sec.color,
                        backgroundColor: sec.bg,
                        padding: '4px 10px',
                        borderRadius: '8px',
                      }}
                    >
                      {sec.label}
                    </span>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={secData.enabled !== false}
                        onChange={(e) => updateSec({ enabled: e.target.checked })}
                      />
                      <span>Show in Navbar</span>
                    </label>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Dropdown Title
                      </label>
                      <input
                        type="text"
                        value={secData.title || ''}
                        onChange={(e) => updateSec({ title: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', backgroundColor: '#FFFFFF' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Dropdown Subtitle
                      </label>
                      <input
                        type="text"
                        value={secData.description || ''}
                        onChange={(e) => updateSec({ description: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', backgroundColor: '#FFFFFF' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Page Hero Badge
                      </label>
                      <input
                        type="text"
                        value={secData.heroBadge || ''}
                        onChange={(e) => updateSec({ heroBadge: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', backgroundColor: '#FFFFFF' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Page Hero Title
                      </label>
                      <input
                        type="text"
                        value={secData.heroTitle || ''}
                        onChange={(e) => updateSec({ heroTitle: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', backgroundColor: '#FFFFFF' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Page Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={secData.heroSubtitle || ''}
                      onChange={(e) => updateSec({ heroSubtitle: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px', backgroundColor: '#FFFFFF' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </form>
      )}

      {/* ======================================================== */}
      {/* MODALS: ADD / EDIT FOR ALL SUBSECTIONS */}
      {/* ======================================================== */}

      {/* 1. Article Modal */}
      {(modalState.type === 'add-article' || modalState.type === 'edit-article') && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={modalState.type === 'edit-article' ? `Edit Article: ${modalState.data?.title}` : 'Publish New Healthcare Article'}
          subtitle="Author peer-reviewed medical content with automatic synchronization to the user portal"
          maxWidth="720px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalState.type === 'edit-article') {
                    updateCmsArticle(modalState.data.id, articleForm);
                  } else {
                    addCmsArticle(articleForm);
                  }
                  setModalState({ type: null, data: null });
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {modalState.type === 'edit-article' ? 'Save Changes' : 'Publish Article'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Article Title *
              </label>
              <input
                type="text"
                value={articleForm.title}
                onChange={(e) => {
                  const t = e.target.value;
                  setArticleForm({
                    ...articleForm,
                    title: t,
                    slug: articleForm.slug || slugify(t),
                  });
                }}
                placeholder="e.g. The Importance of Healthy Food & Balanced Micronutrient Nutrition"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  SEO Slug (URL Path)
                </label>
                <input
                  type="text"
                  value={articleForm.slug}
                  onChange={(e) => setArticleForm({ ...articleForm, slug: slugify(e.target.value) })}
                  placeholder="e.g. importance-of-healthy-food"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Category
                </label>
                <select
                  value={articleForm.category}
                  onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  {(cmsCategories || []).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Author Name & Credentials
                </label>
                <input
                  type="text"
                  value={articleForm.author}
                  onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })}
                  placeholder="e.g. Dr. Sarah Jenkins, MD"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Publishing Status
                </label>
                <select
                  value={articleForm.status}
                  onChange={(e) => setArticleForm({ ...articleForm, status: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  <option value="Published">Published (Publicly Visible)</option>
                  <option value="Draft">Draft (Admin Only)</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Unpublished">Unpublished (Hidden)</option>
                </select>
              </div>
            </div>

            <ImageUploadField
              label="Featured Image"
              value={articleForm.featuredImage}
              onChange={(val) => setArticleForm({ ...articleForm, featuredImage: val })}
              helperText="Upload article banner or featured image (PNG, JPG, WEBP)"
            />

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Short Description / Abstract
              </label>
              <textarea
                rows="2"
                value={articleForm.summary}
                onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
                placeholder="Brief excerpt shown on article cards and search snippets..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px', resize: 'vertical' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Full Article Content (Rich HTML / Markdown)
              </label>
              <textarea
                rows="6"
                value={articleForm.content}
                onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                placeholder="Enter formatted content with <h3>, <p>, <ul>, <li> tags or clinical guidance..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px', resize: 'vertical', fontFamily: 'monospace' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={articleForm.tags}
                onChange={(e) => setArticleForm({ ...articleForm, tags: e.target.value })}
                placeholder="Nutrition, Heart Health, Longevity"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>
        </AdminModal>
      )}

      {/* 2. Blog Modal */}
      {(modalState.type === 'add-blog' || modalState.type === 'edit-blog') && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={modalState.type === 'edit-blog' ? `Edit Blog: ${modalState.data?.title}` : 'Publish New Wellness Blog'}
          subtitle="Author daily health habits, lifestyle tips, and preventative advice"
          maxWidth="700px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalState.type === 'edit-blog') {
                    updateCmsBlog(modalState.data.id, blogForm);
                  } else {
                    addCmsBlog(blogForm);
                  }
                  setModalState({ type: null, data: null });
                }}
                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#047857', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                {modalState.type === 'edit-blog' ? 'Save Changes' : 'Publish Blog'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Blog Title *
              </label>
              <input
                type="text"
                value={blogForm.title}
                onChange={(e) => {
                  const t = e.target.value;
                  setBlogForm({ ...blogForm, title: t, slug: blogForm.slug || slugify(t) });
                }}
                placeholder="e.g. 10 Science-Backed Daily Healthy Lifestyle Tips"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  SEO Slug
                </label>
                <input
                  type="text"
                  value={blogForm.slug}
                  onChange={(e) => setBlogForm({ ...blogForm, slug: slugify(e.target.value) })}
                  placeholder="healthy-lifestyle-tips"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Category
                </label>
                <select
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  {(cmsCategories || []).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Author
                </label>
                <input
                  type="text"
                  value={blogForm.author}
                  onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Status
                </label>
                <select
                  value={blogForm.status}
                  onChange={(e) => setBlogForm({ ...blogForm, status: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Unpublished">Unpublished</option>
                </select>
              </div>
            </div>

            <ImageUploadField
              label="Featured Image"
              value={blogForm.featuredImage}
              onChange={(val) => setBlogForm({ ...blogForm, featuredImage: val })}
              helperText="Upload blog header cover image (PNG, JPG, WEBP)"
            />

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Short Summary
              </label>
              <textarea
                rows="2"
                value={blogForm.summary}
                onChange={(e) => setBlogForm({ ...blogForm, summary: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Blog Content (HTML / Markdown)
              </label>
              <textarea
                rows="6"
                value={blogForm.content}
                onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px', fontFamily: 'monospace' }}
              />
            </div>
          </div>
        </AdminModal>
      )}

      {/* 3. Disease Modal */}
      {(modalState.type === 'add-disease' || modalState.type === 'edit-disease') && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={modalState.type === 'edit-disease' ? `Edit Disease: ${modalState.data?.name}` : 'Add Disease Information Guide'}
          subtitle="Define clinical etiology, symptoms, causes, risk factors, and emergency care guidance"
          maxWidth="750px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalState.type === 'edit-disease') {
                    updateCmsDisease(modalState.data.id, diseaseForm);
                  } else {
                    addCmsDisease(diseaseForm);
                  }
                  setModalState({ type: null, data: null });
                }}
                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#0369A1', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                {modalState.type === 'edit-disease' ? 'Save Changes' : 'Publish Disease Profile'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Disease Name *
                </label>
                <input
                  type="text"
                  value={diseaseForm.name}
                  onChange={(e) => {
                    const n = e.target.value;
                    setDiseaseForm({ ...diseaseForm, name: n, slug: diseaseForm.slug || slugify(n) });
                  }}
                  placeholder="e.g. Type 2 Diabetes Mellitus"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  SEO Slug
                </label>
                <input
                  type="text"
                  value={diseaseForm.slug}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, slug: slugify(e.target.value) })}
                  placeholder="diabetes"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Category
                </label>
                <select
                  value={diseaseForm.category}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  {(cmsCategories || []).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Status
                </label>
                <select
                  value={diseaseForm.status}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, status: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Unpublished">Unpublished</option>
                </select>
              </div>
            </div>

            <ImageUploadField
              label="Disease Diagram / Clinical Image"
              value={diseaseForm.image}
              onChange={(val) => setDiseaseForm({ ...diseaseForm, image: val })}
              helperText="Upload medical anatomical diagram or clinical photo"
            />

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Short Description / Abstract
              </label>
              <textarea
                rows="2"
                value={diseaseForm.shortDescription}
                onChange={(e) => setDiseaseForm({ ...diseaseForm, shortDescription: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Detailed Description & Pathophysiology
              </label>
              <textarea
                rows="4"
                value={diseaseForm.overview}
                onChange={(e) => setDiseaseForm({ ...diseaseForm, overview: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Common Symptoms (one per line)
                </label>
                <textarea
                  rows="3"
                  value={diseaseForm.symptoms}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, symptoms: e.target.value })}
                  placeholder="Frequent urination&#10;Unexplained fatigue&#10;Blurry vision"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Possible Causes (one per line)
                </label>
                <textarea
                  rows="3"
                  value={diseaseForm.causes}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, causes: e.target.value })}
                  placeholder="Peripheral insulin resistance&#10;Genetic predisposition"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Risk Factors (one per line)
                </label>
                <textarea
                  rows="3"
                  value={diseaseForm.riskFactors}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, riskFactors: e.target.value })}
                  placeholder="BMI greater than 25&#10;Sedentary lifestyle"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Prevention Information (one per line)
                </label>
                <textarea
                  rows="3"
                  value={diseaseForm.prevention}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, prevention: e.target.value })}
                  placeholder="150 mins aerobic exercise&#10;Mediterranean diet"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#DC2626', marginBottom: '4px' }}>
                When to Seek Emergency Medical Help
              </label>
              <textarea
                rows="2"
                value={diseaseForm.whenToSeekHelp}
                onChange={(e) => setDiseaseForm({ ...diseaseForm, whenToSeekHelp: e.target.value })}
                placeholder="Immediate emergency signs requiring 911 / emergency triage..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #FCA5A5', outline: 'none', fontSize: '13px', backgroundColor: '#FEF2F2' }}
              />
            </div>
          </div>
        </AdminModal>
      )}

      {/* 4. Treatment Modal */}
      {(modalState.type === 'add-treatment' || modalState.type === 'edit-treatment') && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={modalState.type === 'edit-treatment' ? `Edit Treatment: ${modalState.data?.title}` : 'Publish Clinical Treatment Protocol'}
          subtitle="Document treatment procedures, precautions, and medical board sign-offs"
          maxWidth="750px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalState.type === 'edit-treatment') {
                    updateCmsTreatment(modalState.data.id, treatmentForm);
                  } else {
                    addCmsTreatment(treatmentForm);
                  }
                  setModalState({ type: null, data: null });
                }}
                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#0F766E', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                {modalState.type === 'edit-treatment' ? 'Save Changes' : 'Publish Treatment'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Treatment Protocol Title *
                </label>
                <input
                  type="text"
                  value={treatmentForm.title}
                  onChange={(e) => {
                    const t = e.target.value;
                    setTreatmentForm({ ...treatmentForm, title: t, slug: treatmentForm.slug || slugify(t) });
                  }}
                  placeholder="e.g. Comprehensive Type 2 Diabetes Management & Insulin Therapy"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  SEO Slug
                </label>
                <input
                  type="text"
                  value={treatmentForm.slug}
                  onChange={(e) => setTreatmentForm({ ...treatmentForm, slug: slugify(e.target.value) })}
                  placeholder="diabetes-management"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Related Disease
                </label>
                <select
                  value={treatmentForm.relatedDiseaseId}
                  onChange={(e) => {
                    const found = (cmsDiseases || []).find((d) => d.id === e.target.value);
                    setTreatmentForm({
                      ...treatmentForm,
                      relatedDiseaseId: e.target.value,
                      relatedDiseaseName: found ? found.name : '',
                    });
                  }}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  <option value="">-- Select Indicated Condition --</option>
                  {(cmsDiseases || []).map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Category
                </label>
                <select
                  value={treatmentForm.category}
                  onChange={(e) => setTreatmentForm({ ...treatmentForm, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  {(cmsCategories || []).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <ImageUploadField
              label="Treatment Image"
              value={treatmentForm.image}
              onChange={(val) => setTreatmentForm({ ...treatmentForm, image: val })}
              helperText="Upload procedure illustration or therapeutic device photo"
            />

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Short Description
              </label>
              <textarea
                rows="2"
                value={treatmentForm.shortDescription}
                onChange={(e) => setTreatmentForm({ ...treatmentForm, shortDescription: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Detailed Description & Procedure Steps
              </label>
              <textarea
                rows="3"
                value={treatmentForm.detailedDescription}
                onChange={(e) => setTreatmentForm({ ...treatmentForm, detailedDescription: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Available Treatment Options / Modalities (one per line)
              </label>
              <textarea
                rows="3"
                value={treatmentForm.treatmentOptions}
                onChange={(e) => setTreatmentForm({ ...treatmentForm, treatmentOptions: e.target.value })}
                placeholder="First-Line Metformin Therapy&#10;GLP-1 Receptor Agonists&#10;Continuous Glucose Monitoring"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Precautions & Contraindications (one per line)
              </label>
              <textarea
                rows="2"
                value={treatmentForm.precautions}
                onChange={(e) => setTreatmentForm({ ...treatmentForm, precautions: e.target.value })}
                placeholder="Self-monitoring to avoid hypoglycemia&#10;Annual retinal exam"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Doctor Consultation & Preparation Info
              </label>
              <input
                type="text"
                value={treatmentForm.doctorConsultationInfo}
                onChange={(e) => setTreatmentForm({ ...treatmentForm, doctorConsultationInfo: e.target.value })}
                placeholder="Consult an Endocrinologist. Bring 3-month HbA1c and lipid profile."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            {/* Medical Review Stamp Box */}
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: '#F0FDFA',
                borderRadius: '8px',
                border: '1px solid #CCFBF1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F766E' }}>Medical Board Verification</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  Reviewed by: <strong>{treatmentForm.reviewedBy}</strong>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600, color: '#0F766E', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={treatmentForm.isMedicalApproved}
                  onChange={(e) => setTreatmentForm({ ...treatmentForm, isMedicalApproved: e.target.checked })}
                />
                Authorized Medical Review Sign-off
              </label>
            </div>
          </div>
        </AdminModal>
      )}

      {/* 5. Video Modal */}
      {(modalState.type === 'add-video' || modalState.type === 'edit-video') && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={modalState.type === 'edit-video' ? `Edit Video: ${modalState.data?.title}` : 'Upload Health Video Lecture'}
          subtitle="Configure video streaming link, thumbnail, duration, and doctor speaker"
          maxWidth="680px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalState.type === 'edit-video') {
                    updateCmsVideo(modalState.data.id, videoForm);
                  } else {
                    addCmsVideo(videoForm);
                  }
                  setModalState({ type: null, data: null });
                }}
                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#B91C1C', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                {modalState.type === 'edit-video' ? 'Save Changes' : 'Publish Video'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Video Lecture Title *
              </label>
              <input
                type="text"
                value={videoForm.title}
                onChange={(e) => {
                  const t = e.target.value;
                  setVideoForm({ ...videoForm, title: t, slug: videoForm.slug || slugify(t) });
                }}
                placeholder="e.g. Understanding Your ECG Report & What Doctors Look For"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Video URL / YouTube Link
                </label>
                <input
                  type="text"
                  value={videoForm.videoUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Video Duration (e.g. 12:45)
                </label>
                <input
                  type="text"
                  value={videoForm.duration}
                  onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                  placeholder="12:45"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>

            <ImageUploadField
              label="Video Thumbnail Image"
              value={videoForm.thumbnail}
              onChange={(val) => setVideoForm({ ...videoForm, thumbnail: val })}
              helperText="Upload video cover thumbnail card image"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Speaker / Physician Name
                </label>
                <input
                  type="text"
                  value={videoForm.speaker}
                  onChange={(e) => setVideoForm({ ...videoForm, speaker: e.target.value })}
                  placeholder="Dr. Sarah Jenkins, MD"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Category
                </label>
                <select
                  value={videoForm.category}
                  onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  {(cmsCategories || []).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Description
              </label>
              <textarea
                rows="3"
                value={videoForm.description}
                onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                placeholder="Explanation of key clinical takeaways discussed in the lecture..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>
        </AdminModal>
      )}

      {/* 6. Category Modal */}
      {(modalState.type === 'add-category' || modalState.type === 'edit-category') && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={modalState.type === 'edit-category' ? `Edit Category: ${modalState.data?.name}` : 'Add Healthcare Category'}
          subtitle="Manage discipline tags and badge styling"
          maxWidth="500px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalState.type === 'edit-category') {
                    updateCmsCategory(modalState.data.id, categoryForm);
                  } else {
                    addCmsCategory(categoryForm);
                  }
                  setModalState({ type: null, data: null });
                }}
                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#0D47A1', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Save Category
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Category Name *
              </label>
              <input
                type="text"
                value={categoryForm.name}
                onChange={(e) => {
                  const n = e.target.value;
                  setCategoryForm({ ...categoryForm, name: n, slug: categoryForm.slug || slugify(n) });
                }}
                placeholder="e.g. Heart Health"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Category Slug
              </label>
              <input
                type="text"
                value={categoryForm.slug}
                onChange={(e) => setCategoryForm({ ...categoryForm, slug: slugify(e.target.value) })}
                placeholder="heart-health"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Description
              </label>
              <textarea
                rows="2"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                placeholder="Scope and clinical topics covered under this discipline..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Badge Color Hex
              </label>
              <input
                type="text"
                value={categoryForm.color}
                onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                placeholder="#0D47A1"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>
        </AdminModal>
      )}

      {/* 7. Upload Media Modal */}
      {modalState.type === 'upload-media' && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title="Upload Healthcare Media File"
          subtitle="Add image or video assets with file validation and automatic storage indexing"
          maxWidth="540px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!mediaForm.name || !mediaForm.url) return;
                  addCmsMedia(mediaForm);
                  setModalState({ type: null, data: null });
                }}
                style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#0D47A1', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Add to Media Library
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <ImageUploadField
              label="Select / Drop Media File"
              value={mediaForm.url}
              onChange={(val) => setMediaForm({ ...mediaForm, url: val })}
              onFileSelect={(file, dataUrl, details) => {
                setMediaForm((prev) => ({
                  ...prev,
                  url: dataUrl,
                  name: prev.name || details.name,
                  dimensions: details.dimensions,
                  size: details.size,
                  format: details.type.replace('image/', '').toUpperCase(),
                }));
              }}
              required={true}
              helperText="Upload any clinical graphic, article cover, photo, or thumbnail (Max 10MB)"
            />

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Asset File Name *
              </label>
              <input
                type="text"
                value={mediaForm.name}
                onChange={(e) => setMediaForm({ ...mediaForm, name: e.target.value })}
                placeholder="e.g. cardiology-ecg-scan.jpg"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Target Usage
                </label>
                <select
                  value={mediaForm.category}
                  onChange={(e) => setMediaForm({ ...mediaForm, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                >
                  <option value="Articles">Articles</option>
                  <option value="Blogs">Blogs</option>
                  <option value="Diseases">Diseases</option>
                  <option value="Treatments">Treatments</option>
                  <option value="Videos">Videos</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Dimensions
                </label>
                <input
                  type="text"
                  value={mediaForm.dimensions}
                  onChange={(e) => setMediaForm({ ...mediaForm, dimensions: e.target.value })}
                  placeholder="1920 x 1080"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* 8. Media Preview Modal */}
      {modalState.type === 'preview-media' && (
        <AdminModal
          isOpen={true}
          onClose={() => setModalState({ type: null, data: null })}
          title={`Media Asset: ${modalState.data?.name}`}
          subtitle={`${modalState.data?.category} • ${modalState.data?.dimensions} • ${modalState.data?.size}`}
          maxWidth="700px"
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(modalState.data?.url);
                  setCopiedUrl(true);
                  setTimeout(() => setCopiedUrl(false), 2000);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedUrl ? 'URL Copied to Clipboard!' : 'Copy Asset URL'}</span>
              </button>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Close Preview
              </button>
            </>
          }
        >
          <div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0F172A', textAlign: 'center', marginBottom: '16px' }}>
              <img src={modalState.data?.url} alt="" style={{ maxWidth: '100%', maxHeight: '420px', objectFit: 'contain' }} />
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', wordBreak: 'break-all' }}>
              <strong>Public URL:</strong> {modalState.data?.url}
            </div>
          </div>
        </AdminModal>
      )}

      {/* 9. Video Player Modal */}
      {modalState.type === 'play-video' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setModalState({ type: null, data: null })}
        >
          <div
            style={{
              backgroundColor: '#0F172A',
              borderRadius: '16px',
              overflow: 'hidden',
              maxWidth: '900px',
              width: '100%',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ position: 'relative', paddingTop: '56.25%', backgroundColor: '#000000' }}>
              <iframe
                title={modalState.data?.title}
                src={`https://www.youtube-nocookie.com/embed/${extractYouTubeEmbedId(modalState.data?.videoUrl || modalState.data?.embedId)}?autoplay=1`}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div style={{ padding: '20px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, margin: '0 0 4px 0', color: '#FFFFFF' }}>
                  {modalState.data?.title}
                </h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8' }}>
                  Speaker: {modalState.data?.speaker} • {modalState.data?.duration}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalState({ type: null, data: null })}
                style={{ padding: '8px 16px', borderRadius: '8px', backgroundColor: '#334155', color: '#FFFFFF', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                Close Player
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.open}
        onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
        onConfirm={() => {
          confirmDialog.onConfirm();
          setConfirmDialog({ ...confirmDialog, open: false });
        }}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText="Yes, Delete"
        type="danger"
      />
    </div>
  );
}
