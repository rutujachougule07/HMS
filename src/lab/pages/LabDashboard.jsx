import React from 'react';
import { Link } from 'react-router-dom';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  FlaskConical,
  CalendarCheck,
  Clock,
  CheckCircle2,
  FileClock,
  FileCheck2,
  ArrowRight,
  TestTube,
  FileUp,
  Sparkles,
} from 'lucide-react';

export default function LabDashboard() {
  const { labProfile, stats } = useLab();
  const { lang } = useLanguage();

  // 6 Metric Cards with varied colors matching Pharmacy Dashboard style
  const metricCards = [
    {
      id: 'total-tests',
      title: lang === 'mr' ? 'एकूण उपलब्ध टेस्ट्स' : 'Total Tests Available',
      subtitle: lang === 'mr' ? 'लॅब कॅटलॉग टेस्ट्स' : 'Active lab test catalog',
      value: stats.totalTests,
      icon: FlaskConical,
      color: '#7C3AED',
      bg: '#F5F3FF',
      border: '#DDD6FE',
      link: '/lab/tests',
    },
    {
      id: 'today-bookings',
      title: lang === 'mr' ? "आजची टेस्ट बुकिंग्ज" : "Today's Bookings",
      subtitle: lang === 'mr' ? 'आजचे पेशंट स्लॉट्स' : 'Scheduled patient visits',
      value: stats.todayBookings,
      icon: CalendarCheck,
      color: '#2563EB',
      bg: '#EFF6FF',
      border: '#BFDBFE',
      link: '/lab/bookings',
    },
    {
      id: 'pending-tests',
      title: lang === 'mr' ? 'प्रलंबित टेस्ट्स' : 'Pending Tests',
      subtitle: lang === 'mr' ? 'सॅम्पल / अंडर टेस्टिंग' : 'Under testing / processing',
      value: stats.pendingTests,
      icon: Clock,
      color: '#7C3AED',
      bg: '#F5F3FF',
      border: '#DDD6FE',
      link: '/lab/processing',
    },
    {
      id: 'completed-tests',
      title: lang === 'mr' ? 'पूर्ण झालेल्या टेस्ट्स' : 'Completed Tests',
      subtitle: lang === 'mr' ? 'टेस्टिंग यशस्वीरीत्या पूर्ण' : 'Analysis finished',
      value: stats.completedTests,
      icon: CheckCircle2,
      color: '#059669',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      link: '/lab/processing',
    },
    {
      id: 'pending-reports',
      title: lang === 'mr' ? 'प्रलंबित रिपोर्ट्स' : 'Pending Reports',
      subtitle: lang === 'mr' ? 'अपलोड करणे बाकी' : 'Awaiting upload / signature',
      value: stats.pendingReports,
      icon: FileClock,
      color: '#7C3AED',
      bg: '#F5F3FF',
      border: '#DDD6FE',
      link: '/lab/report-upload',
    },
    {
      id: 'uploaded-reports',
      title: lang === 'mr' ? 'अपलोड केलेले रिपोर्ट्स' : 'Uploaded Reports',
      subtitle: lang === 'mr' ? 'ॲपमध्ये प्रसिद्ध केलेले' : 'Published to patient app',
      value: stats.uploadedReports,
      icon: FileCheck2,
      color: '#059669',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      link: '/lab/reports',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Welcome & Lab Status Hero Banner (Dark Gradient matching Pharmacy) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4C1D95 0%, #6D28D9 50%, #7C3AED 100%)',
          borderRadius: '20px',
          padding: '26px 30px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 10px 25px -5px rgba(124, 58, 237, 0.25)',
        }}
      >
        <div style={{ maxWidth: '650px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                color: '#EDE9FE',
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '11.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Sparkles size={13} color="#C4B5FD" />
              NABL & ICMR Automated LIMS Live
            </span>
            <span style={{ fontSize: '12px', color: '#C4B5FD' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <h1
            style={{
              fontSize: '24px',
              fontWeight: 800,
              margin: '0 0 8px 0',
              letterSpacing: '-0.4px',
              color: '#FFFFFF',
            }}
          >
            {lang === 'mr' ? 'स्वागत आहे, लॅब व्यवस्थापन कन्सोल!' : 'Welcome to Diagnostic Lab Operations!'}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#EDE9FE', margin: 0, lineHeight: 1.55 }}>
            {labProfile.name} • {labProfile.registrationNumber}. {lang === 'mr' ? 'सर्व टेस्ट बुकिंग, सॅम्पल बारकोडिंग, विश्लेषक प्रक्रिया आणि रिपोर्ट एकाच ठिकाणी व्यवस्थापित करा.' : 'Manage test requests, phlebotomy sample collections, analyzer testing stages, reports, and payments in real time.'}
          </p>
        </div>

        {/* Quick Launch Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link
            to="/lab/samples"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#FFFFFF',
              color: '#6D28D9',
              padding: '11px 18px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '13px',
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
          >
            <TestTube size={16} />
            <span>{lang === 'mr' ? 'सॅम्पल नोंदवा' : 'Collect Sample'}</span>
          </Link>
          <Link
            to="/lab/report-upload"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              padding: '11px 18px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '13px',
              textDecoration: 'none',
              backdropFilter: 'blur(4px)',
            }}
          >
            <FileUp size={16} />
            <span>{lang === 'mr' ? 'रिपोर्ट अपलोड' : 'Upload Report'}</span>
          </Link>
        </div>
      </div>

      {/* 2. The 6 Main Metric Cards (Clean style matching Pharmacy) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '18px',
        }}
      >
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.id}
              to={card.link}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '18px',
                padding: '22px 24px',
                border: `1.5px solid ${card.border}`,
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: card.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: card.color,
                  }}
                >
                  <Icon size={24} />
                </div>
                <ArrowRight size={18} color="#9CA3AF" />
              </div>

              <div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#1F2937', marginTop: '6px' }}>
                  {card.title}
                </div>
                <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '3px' }}>
                  {card.subtitle}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
