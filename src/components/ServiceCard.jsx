import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES } from '../data/mockData';
import {
  Stethoscope,
  Calendar,
  TestTube,
  FileText,
  Pill,
  Ambulance,
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Eye,
  Smile,
  Activity,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

const iconMap = {
  Stethoscope,
  Calendar,
  TestTube,
  FileText,
  Pill,
  Ambulance,
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Eye,
  Smile,
  Activity,
};

// Reference Luxury Medical Palette (Teal, Mint, Gold/Orange) for each service
const serviceGradients = {
  'srv-1': {
    start: '#004b70',
    end: '#0089a7',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #f4fbf9 65%, #e3f7f2 100%)',
    iconGrad: 'linear-gradient(135deg, #002b44 0%, #004b70 100%)',
    shadow: 'rgba(0, 43, 68, 0.18)',
  },
  'srv-2': {
    start: '#2ea843',
    end: '#0089a7',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #f4fbf9 65%, #e3f7f2 100%)',
    iconGrad: 'linear-gradient(135deg, #2ea843 0%, #0089a7 100%)',
    shadow: 'rgba(46, 168, 67, 0.22)',
  },
  'srv-3': {
    start: '#0089a7',
    end: '#00a8c6',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #f4fbf9 65%, #e3f7f2 100%)',
    iconGrad: 'linear-gradient(135deg, #004b70 0%, #0089a7 100%)',
    shadow: 'rgba(0, 137, 167, 0.22)',
  },
  'srv-4': {
    start: '#002b44',
    end: '#004b70',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #f4fbf9 65%, #e8f5f1 100%)',
    iconGrad: 'linear-gradient(135deg, #002b44 0%, #004b70 100%)',
    shadow: 'rgba(0, 43, 68, 0.2)',
  },
  'srv-5': {
    start: '#c95f08',
    end: '#f58220',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #f4fbf9 65%, #fff7ed 100%)',
    iconGrad: 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)',
    shadow: 'rgba(245, 130, 32, 0.25)',
  },
  'srv-6': {
    start: '#e53935',
    end: '#f58220',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #fef2f2 65%, #fff7ed 100%)',
    iconGrad: 'linear-gradient(135deg, #e53935 0%, #f58220 100%)',
    shadow: 'rgba(229, 57, 53, 0.24)',
  },
};

// High-value clinical highlights displayed on each service card
const defaultServiceFeatures = {
  'srv-1': [
    '30+ Clinical Medical Specialties',
    'Board-Certified Physicians (MD)',
    'In-Clinic & 4K Teleconsultation',
  ],
  'srv-2': [
    'Fast 60-Second Online Booking',
    'WhatsApp & SMS Instant Slot Alerts',
    'Free Rescheduling Anytime',
  ],
  'srv-3': [
    'Convenient Home Sample Collection',
    '100% NABL & CAP Accredited Pathology',
    'Same-Day Cloud Diagnostic Reports',
  ],
  'srv-4': [
    '256-Bit Encrypted Patient Cloud',
    '100% HIPAA & GDPR Compliant',
    'Instant Digital Download & Sharing',
  ],
  'srv-5': [
    'QR-Verified Digitally Signed Rx',
    'Doorstep Pharmacy Dispensing Sync',
    'Automated Drug Interaction Checks',
  ],
  'srv-6': [
    '<15 Min Rapid Ambulance Dispatch',
    'Advanced Life Support (ALS) Unit',
    '24/7 Dedicated Trauma Coordination',
  ],
};

const SERVICE_TITLE_MAP = {
  'srv-1': { mr: 'डॉक्टर सल्लामसलत', hi: 'डॉक्टर परामर्श', en: 'Doctor Consultation' },
  'srv-2': { mr: 'अपॉइंटमेंट बुकिंग', hi: 'अपॉइंटमेंट बुकिंग', en: 'Appointment Booking' },
  'srv-3': { mr: 'प्रयोगशाळा चाचण्या', hi: 'प्रयोगशाला परीक्षण', en: 'Laboratory Tests' },
  'srv-4': { mr: 'वैद्यकीय अहवाल', hi: 'चिकित्सा रिपोर्ट', en: 'Medical Reports' },
  'srv-5': { mr: 'ऑनलाइन प्रिस्क्रिप्शन', hi: 'ऑनलाइन पर्चा (प्रिस्क्रिप्शन)', en: 'Online Prescription' },
  'srv-6': { mr: 'आपत्कालीन सेवा', hi: 'आपातकालीन सेवाएं', en: 'Emergency Services' },
};

const SERVICE_NAME_LOOKUP = {
  'doctor consultation': { mr: 'डॉक्टर सल्लामसलत', hi: 'डॉक्टर परामर्श', en: 'Doctor Consultation' },
  'appointment booking': { mr: 'अपॉइंटमेंट बुकिंग', hi: 'अपॉइंटमेंट बुकिंग', en: 'Appointment Booking' },
  'laboratory tests': { mr: 'प्रयोगशाळा चाचण्या', hi: 'प्रयोगशाला परीक्षण', en: 'Laboratory Tests' },
  'medical reports': { mr: 'वैद्यकीय अहवाल', hi: 'चिकित्सा रिपोर्ट', en: 'Medical Reports' },
  'online prescription': { mr: 'ऑनलाइन प्रिस्क्रिप्शन', hi: 'ऑनलाइन पर्चा (प्रिस्क्रिप्शन)', en: 'Online Prescription' },
  'emergency services': { mr: 'आपत्कालीन सेवा', hi: 'आपातकालीन सेवाएं', en: 'Emergency Services' },
};

const SERVICE_HIGHLIGHT_MAP = {
  'srv-1': { mr: 'क्लिनिक व HD व्हिडिओ कॉल', hi: 'क्लिनिक व एचडी वीडियो कॉल' },
  'srv-2': { mr: 'तातडीने डिजिटल कन्फर्मेशन', hi: 'त्वरित डिजिटल पुष्टि' },
  'srv-3': { mr: 'NABL प्रमाणित लॅब्स', hi: 'NABL प्रमाणित लैब' },
  'srv-4': { mr: '१००% एन्क्रिप्टेड व HIPAA सुरक्षित', hi: '१००% एन्क्रिप्टेड व HIPAA सुरक्षित' },
  'srv-5': { mr: 'QR कोड प्रमाणित डिजिटल Rx', hi: 'क्यूआर कोड प्रमाणित डिजिटल पर्चा' },
  'srv-6': { mr: '< १५ मिनिटांत आपत्कालीन प्रतिसाद', hi: '< १५ मिनट में आपातकालीन प्रतिक्रिया' },
};

const FEATURE_TRANSLATIONS = {
  // srv-1
  '30+ Clinical Medical Specialties': {
    mr: '३०+ क्लिनिकल वैद्यकीय वैशिष्ट्ये',
    hi: '३०+ क्लिनिकल मेडिकल स्पेशलिटीज',
  },
  'Board-Certified Physicians (MD)': {
    mr: 'बोर्ड-प्रमाणित तज्ज्ञ डॉक्टर (MD)',
    hi: 'बोर्ड-प्रमाणित विशेषज्ञ डॉक्टर (MD)',
  },
  'In-Clinic & 4K Teleconsultation': {
    mr: 'क्लिनिक व ४K टेलिकन्सल्टेशन',
    hi: 'क्लिनिक व ४K टेलीकंसल्टेशन',
  },
  '24/7 Verified Emergency Call Dispatch': {
    mr: '२४/७ सत्यापित आपत्कालीन कॉल डिस्पॅच',
    hi: '२४/७ सत्यापित आपातकालीन कॉल प्रेषण',
  },
  'Real-time GPS Ambulance Fleet Tracking': {
    mr: 'रिअल-टाइम जीपीएस रुग्णवाहिका ट्रॅकिंग',
    hi: 'वास्तविक समय जीपीएस एम्बुलेंस ट्रैकिंग',
  },
  'Advanced Life Support (ALS) Unit': {
    mr: 'प्रगत जीवन रक्षक (ALS) युनिट',
    hi: 'उन्नत जीवन रक्षक (ALS) इकाई',
  },
  '24/7 Dedicated Trauma Coordination': {
    mr: '२४/७ समर्पित ट्रॉमा समन्वय',
    hi: '२४/७ समर्पित आघात समन्वय',
  },
  '<15 Min Rapid Ambulance Dispatch': {
    mr: '< १५ मिनिटांत तात्काळ रुग्णवाहिका',
    hi: '< १५ मिनट में त्वरित एम्बुलेंस प्रेषण',
  },

  // srv-2
  'Fast 60-Second Online Booking': {
    mr: '६० सेकंदांत जलद ऑनलाइन बुकिंग',
    hi: '६० सेकंड में त्वरित ऑनलाइन बुकिंग',
  },
  'WhatsApp & SMS Instant Slot Alerts': {
    mr: 'व्हॉट्सॲप व एसएमएस द्वारे तात्काळ स्लॉट अलर्ट',
    hi: 'व्हाट्सएप एवं एसएमएस त्वरित स्लॉट अलर्ट',
  },
  'Free Rescheduling Anytime': {
    mr: 'कधीही मोफत पुनर्नियोजन (Reschedule)',
    hi: 'कभी भी निःशुल्क पुनर्निर्धारण (Reschedule)',
  },
  'Specialized Healthcare Services': {
    mr: 'विशेषज्ञ आरोग्य सेवा',
    hi: 'विशेषज्ञ स्वास्थ्य सेवाएं',
  },
  'Verified Medical Practitioners': {
    mr: 'प्रमाणित वैद्यकीय तज्ज्ञ',
    hi: 'सत्यापित चिकित्सा विशेषज्ञ',
  },
  'Instant Digital Token & Slot Confirmation': {
    mr: 'झटपट डिजिटल टोकन व वेळ पुष्टीकरण',
    hi: 'त्वरित डिजिटल टोकन एवं स्लॉट पुष्टि',
  },
  'Automated SMS & WhatsApp Reminders': {
    mr: 'स्वयंचलित एसएमएस व व्हॉट्सॲप स्मरणपत्रे',
    hi: 'स्वचालित एसएमएस एवं व्हाट्सएप रिमाइंडर',
  },

  // srv-3
  'Convenient Home Sample Collection': {
    mr: 'घरबसल्या सोयीस्कर नमुना संकलन',
    hi: 'घर पर सुविधाजनक सैंपल कलेक्शन',
  },
  '100% NABL & CAP Accredited Pathology': {
    mr: '१००% NABL व CAP मान्यताप्राप्त पॅथॉलॉजी',
    hi: '१००% NABL एवं CAP मान्यता प्राप्त पैथोलॉजी',
  },
  'Same-Day Cloud Diagnostic Reports': {
    mr: 'त्याच दिवशी डिजिटल क्लाउड रिपोर्ट्स',
    hi: 'उसी दिन डिजिटल क्लाउड रिपोर्ट',
  },
  'Live HD Video & Audio Clinical Rooms': {
    mr: 'लाइव्ह एचडी व्हिडिओ व ऑडिओ सल्लामसलत',
    hi: 'लाइव एचडी वीडियो एवं ऑडियो परामर्श',
  },
  'Encrypted E-Prescriptions with QR Sync': {
    mr: 'क्युआर सिंकसह एन्क्रिप्टेड ई-प्रिस्क्रिप्शन',
    hi: 'क्यूआर सिंक के साथ एन्क्रिप्टेड ई-प्रिस्क्रिप्शन',
  },

  // srv-4
  '256-Bit Encrypted Patient Cloud': {
    mr: '२५६-बिट एन्क्रिप्टेड पेशंट क्लाउड',
    hi: '२५६-बिट एन्क्रिप्टेड पेशेंट क्लाउड',
  },
  '100% HIPAA & GDPR Compliant': {
    mr: '१००% HIPAA व GDPR सुरक्षित',
    hi: '१००% HIPAA एवं GDPR सुरक्षित',
  },
  'Instant Digital Download & Sharing': {
    mr: 'झटपट डिजिटल डाउनलोड आणि शेअरिंग',
    hi: 'त्वरित डिजिटल डाउनलोड और साझाकरण',
  },
  'NABL & CAP Accredited Laboratory Partners': {
    mr: 'NABL आणि CAP मान्यताप्राप्त प्रयोगशाळा भागीदार',
    hi: 'NABL और CAP मान्यता प्राप्त प्रयोगशाला भागीदार',
  },
  'Automated AI-assisted Pathology Reports': {
    mr: 'स्वयंचलित एआय-सहाय्यित पॅथॉलॉजी अहवाल',
    hi: 'स्वचालित एआई-सहायता प्राप्त पैथोलॉजी रिपोर्ट',
  },

  // srv-5
  'QR-Verified Digitally Signed Rx': {
    mr: 'क्यूआर कोड प्रमाणित डिजिटल स्वाक्षरी प्रिस्क्रिप्शन',
    hi: 'क्यूआर कोड प्रमाणित डिजिटल हस्ताक्षरित पर्चा',
  },
  '100% Genuine Certified Medications': {
    mr: '१००% अस्सल प्रमाणित औषधे',
    hi: '१००% वास्तविक प्रमाणित दवाएं',
  },
  'Express 60-Minute Doorstep Delivery': {
    mr: 'जलद ६०-मिनिटांत घरपोच डिलिव्हरी',
    hi: 'त्वरित ६० मिनट में घर पर डिलीवरी',
  },
  'Doorstep Pharmacy Dispensing Sync': {
    mr: 'घरपोच औषध वितरण समन्वय',
    hi: 'घर तक दवा वितरण समन्वय',
  },
  'Automated Drug Interaction Checks': {
    mr: 'स्वयंचलित औषध परस्पर संवाद तपासणी',
    hi: 'स्वचालित दवा परस्पर क्रिया जांच',
  },
};

function getLocalizedFeature(feat, lang) {
  if (lang === 'en' || !feat) return feat;
  const match = FEATURE_TRANSLATIONS[feat.trim()];
  if (match && match[lang]) return match[lang];
  return feat;
}

export default function ServiceCard({ service, onSelect }) {
  const [isHovered, setIsHovered] = useState(false);
  const { t, lang } = useLanguage();
  const IconComponent = iconMap[service.iconName] || Stethoscope;

  const keyPrefix = (service.id || '').replace('-', '');
  const defaultService = SERVICES.find((s) => s.id === service.id);

  // When a non-English language is selected, prefer the localized translation from t or explicit dictionary
  const rawName = (service.name || defaultService?.name || '').trim();
  const title = lang !== 'en'
    ? (t[`${keyPrefix}_name`] ||
       SERVICE_TITLE_MAP[service.id]?.[lang] ||
       SERVICE_NAME_LOOKUP[rawName.toLowerCase()]?.[lang] ||
       rawName)
    : rawName;

  const description = lang !== 'en' && t[`${keyPrefix}_desc`]
    ? t[`${keyPrefix}_desc`]
    : (service.description || defaultService?.description);

  const highlight = lang !== 'en'
    ? (t[`${keyPrefix}_highlight`] ||
       SERVICE_HIGHLIGHT_MAP[service.id]?.[lang] ||
       service.highlight ||
       service.badge ||
       defaultService?.highlight)
    : (service.highlight || service.badge || defaultService?.highlight);

  const exploreLabel = t.exploreService || 'Explore Service';

  const grad = serviceGradients[service.id] || {
    start: service.color || '#0D47A1',
    end: '#00BFA5',
    hoverBg: 'linear-gradient(165deg, #FFFFFF 0%, #F8FAFF 100%)',
    iconGrad: `linear-gradient(135deg, ${service.color || '#0D47A1'} 0%, #00BFA5 100%)`,
    shadow: `${service.color || '#0D47A1'}40`,
  };

  const serviceNumber = (service.id || '').replace('srv-', '').padStart(2, '0') || '01';
  const features = service.features && service.features.length > 0 ? service.features : (defaultServiceFeatures[service.id] || []);

  return (
    <div
      onClick={() => onSelect && onSelect(service)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        padding: '32px 28px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: 'pointer',
        position: 'relative',
        borderRadius: '24px',
        border: isHovered ? '1px solid rgba(245, 130, 32, 0.45)' : '1px solid rgba(0, 75, 112, 0.12)',
        background: isHovered ? grad.hoverBg : '#FFFFFF',
        boxShadow: isHovered
          ? '0 24px 60px -15px rgba(0, 43, 68, 0.16)'
          : '0 10px 35px -10px rgba(0, 43, 68, 0.08)',
        transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
        transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        overflow: 'hidden',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. Animated Top Gradient Accent Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: isHovered ? '5px' : '3px',
          background: `linear-gradient(90deg, ${grad.start} 0%, ${grad.end} 100%)`,
          transition: 'all 0.3s ease',
        }}
      />

      {/* 2. Watermark Number in Top Corner */}
      <div
        style={{
          position: 'absolute',
          top: '18px',
          right: '24px',
          fontSize: '42px',
          fontWeight: 700,
          fontFamily: 'var(--font-serif)',
          color: '#c95f08',
          opacity: isHovered ? 0.24 : 0.12,
          transform: isHovered ? 'scale(1.06) translateY(-2px)' : 'scale(1) translateY(0)',
          transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: 'none',
          userSelect: 'none',
          lineHeight: 1,
        }}
      >
        {serviceNumber}
      </div>

      {/* 3. Soft Ambient Radial Glow Orb */}
      <div
        style={{
          position: 'absolute',
          bottom: '-30px',
          right: '-30px',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${grad.start}18 0%, transparent 70%)`,
          opacity: isHovered ? 1 : 0,
          transform: isHovered ? 'scale(1.2)' : 'scale(0.8)',
          transition: 'all 0.4s ease',
          pointerEvents: 'none',
        }}
      />

      <div>
        {/* 4. Modern Neo-Glass Icon Container */}
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '18px',
            background: isHovered
              ? grad.iconGrad
              : '#e3f7f2',
            color: isHovered ? '#FFFFFF' : grad.start,
            border: isHovered
              ? '1.5px solid rgba(255, 255, 255, 0.85)'
              : '1px solid #bce8db',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
            transform: isHovered
              ? 'translateY(-3px) scale(1.05)'
              : 'translateY(0) scale(1)',
            boxShadow: isHovered
              ? `0 12px 24px ${grad.shadow}`
              : 'none',
            transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <IconComponent size={28} strokeWidth={2.2} />
        </div>

        {/* 5. Highlight Pill Tag with Status Dot */}
        <div style={{ marginBottom: '12px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '9999px',
              background: isHovered ? '#e3f7f2' : '#f4fbf9',
              border: `1px solid ${isHovered ? 'rgba(245, 130, 32, 0.35)' : 'rgba(0, 75, 112, 0.12)'}`,
              transition: 'all 0.3s ease',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: grad.start,
                transition: 'all 0.3s ease',
              }}
            />
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#004b70',
              }}
            >
              {highlight}
            </span>
          </div>
        </div>

        {/* 6. Service Title */}
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.5rem',
            fontWeight: 600,
            color: isHovered ? '#004b70' : '#002b44',
            marginBottom: '10px',
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            transition: 'color 0.25s ease',
          }}
        >
          {title}
        </h3>

        {/* 7. Description */}
        <p
          style={{
            fontSize: '0.92rem',
            color: '#425a6b',
            lineHeight: 1.65,
            marginBottom: '18px',
          }}
        >
          {description}
        </p>

        {/* 8. Clinical Features Stack (High-Value Checkpoints) */}
        {features.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              margin: '16px 0 24px 0',
              padding: '14px 16px',
              borderRadius: '16px',
              backgroundColor: '#f4fbf9',
              border: '1px solid rgba(0, 75, 112, 0.1)',
              transition: 'all 0.3s ease',
            }}
          >
            {features.map((feat, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#0a2233',
                }}
              >
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: isHovered ? '#2ea843' : '#e3f7f2',
                    color: isHovered ? '#FFFFFF' : '#2ea843',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10.5px',
                    fontWeight: 800,
                    flexShrink: 0,
                    transition: 'all 0.3s ease',
                  }}
                >
                  ✓
                </div>
                <span>{getLocalizedFeature(feat, lang)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 9. Interactive Action Footer with Dual Visual Cues */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '16px',
          borderTop: '1px solid rgba(0, 75, 112, 0.1)',
          marginTop: 'auto',
        }}
      >
        <span
          style={{
            fontSize: '13.5px',
            fontWeight: 700,
            color: isHovered ? '#c95f08' : '#004b70',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'color 0.25s ease',
          }}
        >
          <span>{exploreLabel}</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              transform: isHovered ? 'translateX(5px)' : 'translateX(0)',
              transition: 'transform 0.25s ease',
            }}
          >
            <ArrowRight size={16} strokeWidth={2.4} />
          </span>
        </span>

        {/* Action Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onSelect) onSelect(service);
          }}
          style={{
            padding: '8px 16px',
            borderRadius: '9999px',
            border: isHovered ? '1px solid transparent' : '1px solid #bce8db',
            background: isHovered ? 'linear-gradient(135deg, #f58220 0%, #e06d10 100%)' : '#e3f7f2',
            color: isHovered ? '#FFFFFF' : '#004b70',
            fontSize: '12px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer',
            boxShadow: isHovered ? '0 8px 20px -4px rgba(245, 130, 32, 0.35)' : 'none',
            transform: isHovered ? 'scale(1.03)' : 'scale(1)',
            transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <span>{t.bookNow || 'Book Now'}</span>
          <span style={{ fontSize: '13px' }}>→</span>
        </button>
      </div>
    </div>
  );
}
