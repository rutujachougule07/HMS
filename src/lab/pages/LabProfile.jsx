import React, { useState, useEffect, useRef } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Award,
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Edit3,
  Camera,
  Check,
  Sparkles,
  Plus,
  X,
  Upload,
  User,
  Image as ImageIcon,
  Save,
  RotateCcw,
} from 'lucide-react';

const PRESET_LOGOS = [
  {
    name: 'Clinical Diagnostics',
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300&auto=format&fit=crop&q=80',
  },
  {
    name: 'Pathology Tubes',
    url: 'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?w=300&auto=format&fit=crop&q=80',
  },
  {
    name: 'Microscope Lab',
    url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=300&auto=format&fit=crop&q=80',
  },
  {
    name: 'Biomedical Facility',
    url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=300&auto=format&fit=crop&q=80',
  },
];

const RECOMMENDED_SERVICES = [
  'Hematology & Hemoglobin Analysis',
  'Clinical Biochemistry & Enzymes',
  'Endocrinology & Thyroid Assays',
  'Clinical Pathology & Urine Routine',
  'Microbiology & Serology',
  'Digital Radiology (High-Res X-Ray)',
  'Advanced MRI & CT Scan Diagnostic Imaging',
  'Home Sample Collection Service',
  'Molecular Biology & RT-PCR Testing',
  'Histopathology & Cytology Biopsy',
  'Immunology & Allergy Panel',
  'Lipid Profile & Cardiac Risk Markers',
  'HbA1c & Diabetic Monitoring Panel',
];

export default function LabProfile() {
  const { labProfile, updateLabProfile } = useLab();
  const { lang } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newServiceInput, setNewServiceInput] = useState('');
  const fileInputRef = useRef(null);
  const editFormRef = useRef(null);

  const [profileData, setProfileData] = useState({
    name: labProfile.name || '',
    ownerName: labProfile.ownerName || '',
    contact: labProfile.contact || '',
    email: labProfile.email || '',
    address: labProfile.address || '',
    city: labProfile.city || '',
    state: labProfile.state || 'Maharashtra',
    pincode: labProfile.pincode || '',
    workingHours: labProfile.workingHours || 'Monday - Sunday: 07:00 AM - 09:30 PM (24/7 Emergency Sampling)',
    registrationNumber: labProfile.registrationNumber || '',
    accreditation: labProfile.accreditation || 'NABL Accredited & ICMR Approved ISO 15189:2022',
    description: labProfile.description || '',
    logo: labProfile.logo || PRESET_LOGOS[0].url,
    availableServices: Array.isArray(labProfile.availableServices) ? labProfile.availableServices : [],
  });

  // Keep state synced with labProfile
  useEffect(() => {
    setProfileData({
      name: labProfile.name || '',
      ownerName: labProfile.ownerName || '',
      contact: labProfile.contact || '',
      email: labProfile.email || '',
      address: labProfile.address || '',
      city: labProfile.city || '',
      state: labProfile.state || 'Maharashtra',
      pincode: labProfile.pincode || '',
      workingHours: labProfile.workingHours || 'Monday - Sunday: 07:00 AM - 09:30 PM (24/7 Emergency Sampling)',
      registrationNumber: labProfile.registrationNumber || '',
      accreditation: labProfile.accreditation || 'NABL Accredited & ICMR Approved ISO 15189:2022',
      description: labProfile.description || '',
      logo: labProfile.logo || PRESET_LOGOS[0].url,
      availableServices: Array.isArray(labProfile.availableServices) ? labProfile.availableServices : [],
    });
  }, [labProfile]);

  const handleStartEditing = () => {
    setIsEditing(true);
    setTimeout(() => {
      editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    updateLabProfile(profileData);
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 5000);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        alert(lang === 'mr' ? 'फोटो साईज ४ MB पेक्षा कमी असावी.' : 'Image size must be less than 4 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfileData((prev) => ({
          ...prev,
          logo: event.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddService = (serviceToAdd) => {
    const srv = (serviceToAdd || newServiceInput).trim();
    if (srv && !profileData.availableServices.includes(srv)) {
      setProfileData((prev) => ({
        ...prev,
        availableServices: [...prev.availableServices, srv],
      }));
      setNewServiceInput('');
    }
  };

  const handleRemoveService = (serviceToRemove) => {
    setProfileData((prev) => ({
      ...prev,
      availableServices: prev.availableServices.filter((s) => s !== serviceToRemove),
    }));
  };

  const handleResetToDefault = () => {
    if (window.confirm(lang === 'mr' ? 'मूळ डीफॉल्ट माहिती परत आणायची आहे का?' : 'Reset profile data to original system defaults?')) {
      const defaultState = {
        name: 'Apex NABL Diagnostic & Pathology Laboratories',
        ownerName: 'Dr. Arvind Deshmukh, MD Pathologist',
        contact: '+91 98220 54321',
        email: 'lab.admin@inocare360.com',
        address: 'Plot No. 45, Medical Enclave, Karve Road',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411004',
        registrationNumber: 'NABL-MC-3490-MH',
        accreditation: 'NABL Accredited & ICMR Approved ISO 15189:2022',
        workingHours: 'Monday - Sunday: 07:00 AM - 09:30 PM (24/7 Emergency Sampling)',
        logo: PRESET_LOGOS[0].url,
        availableServices: [
          'Hematology & Hemoglobin Analysis',
          'Clinical Biochemistry & Enzymes',
          'Endocrinology & Thyroid Assays',
          'Clinical Pathology & Urine Routine',
          'Microbiology & Serology',
          'Digital Radiology (High-Res X-Ray)',
          'Advanced MRI & CT Scan Diagnostic Imaging',
          'Home Sample Collection Service',
        ],
        description:
          'Apex NABL Diagnostic Centre is an ISO 15189:2022 accredited diagnostic facility equipped with state-of-the-art Beckman Coulter, Roche Cobas and Siemens automated analyzers, ensuring precision clinical lab testing with rapid same-day report publishing.',
      };
      setProfileData(defaultState);
      updateLabProfile(defaultState);
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '20px 24px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#C2410C',
                backgroundColor: '#EDE9FE',
                border: '1px solid #DDD6FE',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 2
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '२. लॅब प्रोफाइल (Lab Profile)' : '2. Diagnostic Lab Profile'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'नोंदणीकृत लॅबची अधिकृत माहिती, कामाचे तास आणि वैद्यकीय सेवा व्यवस्थापित करा.'
              : 'Manage registered diagnostic lab branding, contact details, working hours, and certified clinical services.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isEditing) {
              setIsEditing(false);
            } else {
              handleStartEditing();
            }
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: isEditing ? '#F3F4F6' : '#7C3AED',
            color: isEditing ? '#374151' : '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '10px',
            border: isEditing ? '1px solid #D1D5DB' : 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: isEditing ? 'none' : '0 2px 8px rgba(124, 58, 237, 0.25)',
            transition: 'all 0.2s ease',
          }}
        >
          <Edit3 size={16} />
          <span>{isEditing ? (lang === 'mr' ? 'रद्द करा (Cancel Edit)' : 'Cancel Edit') : (lang === 'mr' ? 'माहिती बदला (Edit Lab Profile)' : 'Edit Lab Profile')}</span>
        </button>
      </div>

      {saveSuccess && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            borderRadius: '12px',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: 600,
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>
            {lang === 'mr'
              ? 'लॅब प्रोफाइल माहिती यशस्वीरीत्या अपडेट करण्यात आली आहे!'
              : 'Diagnostic Lab profile successfully updated and live across INOCARE portal!'}
          </span>
        </div>
      )}

      {/* Visual Live Profile Banner Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        }}
      >
        {/* Banner Top Gradient */}
        <div
          style={{
            height: '110px',
            background: 'linear-gradient(135deg, #2E1065 0%, #6D28D9 50%, #7C3AED 100%)',
            position: 'relative',
          }}
        >
          <button
            type="button"
            onClick={handleStartEditing}
            style={{
              position: 'absolute',
              top: '12px',
              right: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              color: '#FFFFFF',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Edit3 size={13} />
            <span>{lang === 'mr' ? 'एडिट करा' : 'Edit Profile'}</span>
          </button>
        </div>

        {/* Content with overlapping avatar */}
        <div style={{ padding: '0 28px 26px 28px', position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '-50px',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '18px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '96px',
                  height: '96px',
                  borderRadius: '18px',
                  backgroundColor: '#FFFFFF',
                  padding: '4px',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                  position: 'relative',
                }}
              >
                <img
                  src={profileData.logo}
                  alt={profileData.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '14px',
                    objectFit: 'cover',
                  }}
                  onError={(e) => {
                    e.target.src = PRESET_LOGOS[0].url;
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    handleStartEditing();
                    setTimeout(() => {
                      fileInputRef.current?.click();
                    }, 200);
                  }}
                  title={lang === 'mr' ? 'फोटो बदला' : 'Change Logo'}
                  style={{
                    position: 'absolute',
                    bottom: '-4px',
                    right: '-4px',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#7C3AED',
                    border: '2px solid #FFFFFF',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  }}
                >
                  <Camera size={13} />
                </button>
              </div>

              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  {profileData.name || 'Clinical Diagnostic Laboratory'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#059669',
                      backgroundColor: '#ECFDF5',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      border: '1px solid #A7F3D0',
                    }}
                  >
                    <ShieldCheck size={13} />
                    {profileData.registrationNumber || 'NABL Registered'}
                  </span>
                  <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500 }}>
                    {profileData.city || 'Pune'}{profileData.state ? `, ${profileData.state}` : ', Maharashtra'}
                  </span>
                  {profileData.ownerName && (
                    <span style={{ fontSize: '12px', color: '#7C3AED', fontWeight: 600 }}>
                      • {profileData.ownerName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#F5F3FF',
                border: '1.5px solid #DDD6FE',
                borderRadius: '12px',
                padding: '8px 16px',
                textAlign: 'right',
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#C2410C', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Accreditation
              </div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#3B0764' }}>
                {profileData.accreditation || 'NABL Accredited & ICMR Approved ISO 15189:2022'}
              </div>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '14px',
              padding: '16px',
              backgroundColor: '#F9FAFB',
              borderRadius: '14px',
              border: '1px solid #F3F4F6',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED', flexShrink: 0 }}>
                <Clock size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  Working Hours
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                  {profileData.workingHours}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED', flexShrink: 0 }}>
                <Phone size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  Contact Helpline
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937' }}>
                  {profileData.contact}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED', flexShrink: 0 }}>
                <Mail size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  Email Address
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {profileData.email}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED', flexShrink: 0 }}>
                <MapPin size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  Lab Address
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                  {profileData.address}{profileData.city ? `, ${profileData.city}` : ''}{profileData.pincode ? ` - ${profileData.pincode}` : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Description & Available Services Pills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#374151', margin: 0 }}>
                  Clinical Facility Overview:
                </h4>
              </div>
              <p style={{ fontSize: '12.5px', color: '#4B5563', lineHeight: 1.6, margin: 0, backgroundColor: '#FAFAFA', padding: '12px 14px', borderRadius: '10px', border: '1px solid #F3F4F6' }}>
                {profileData.description}
              </p>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#374151', margin: 0 }}>
                  Available Clinical & Diagnostic Services:
                </h4>
                <span style={{ fontSize: '11px', color: '#6B7280' }}>
                  {profileData.availableServices.length} {lang === 'mr' ? 'सेवा समाविष्ट' : 'services configured'}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {profileData.availableServices.map((srv, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      backgroundColor: '#F3F4F6',
                      color: '#374151',
                      padding: '5px 11px',
                      borderRadius: '8px',
                      border: '1px solid #E5E7EB',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Check size={12} color="#059669" />
                    {srv}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comprehensive Edit Form Section */}
      {isEditing && (
        <form
          ref={editFormRef}
          onSubmit={handleSave}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            border: '2px solid #C4B5FD',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '26px',
            boxShadow: '0 8px 24px rgba(124, 58, 237, 0.1)',
            animation: 'fadeIn 0.25s ease',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #F3F4F6', paddingBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#C2410C', backgroundColor: '#EDE9FE', padding: '3px 8px', borderRadius: '6px' }}>
                  EDIT MODE
                </span>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  {lang === 'mr' ? 'लॅब माहिती संपूर्ण संपादन (Edit All Lab Profile Details)' : 'Edit All Lab Profile Details & Configuration'}
                </h3>
              </div>
              <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '4px 0 0 0' }}>
                {lang === 'mr'
                  ? 'येथे बदल केलेली माहिती तात्काळ लॅब हेडर, रिपोर्ट प्रिंटिंग आणि सर्व पोर्टलवर लागू होईल.'
                  : 'All changes made here are instantly synced to header branding, test receipts, and reports.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handleResetToDefault}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#F9FAFB',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: '#6B7280',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} />
                <span>{lang === 'mr' ? 'डिफॉल्ट रिसेट' : 'Reset Defaults'}</span>
              </button>
            </div>
          </div>

          {/* SECTION 1: Lab Logo & Photos */}
          <div style={{ backgroundColor: '#F8FAFC', padding: '18px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#1E293B', marginBottom: '8px' }}>
              1. {lang === 'mr' ? 'लॅब लोगो / फोटो (Lab Logo & Photo)' : 'Lab Logo & Branding Photo'}
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '16px',
                  border: '2px solid #7C3AED',
                  overflow: 'hidden',
                  backgroundColor: '#FFFFFF',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                }}
              >
                <img src={profileData.logo} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>

              <div style={{ flex: 1, minWidth: '240px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      backgroundColor: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#334155',
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={14} color="#7C3AED" />
                    <span>{lang === 'mr' ? 'डिव्हाइसमधून नवीन फोटो निवडा' : 'Upload Image from Device'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>OR Image URL:</span>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={profileData.logo}
                    onChange={(e) => setProfileData({ ...profileData, logo: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12px',
                      backgroundColor: '#FFFFFF',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Quick Presets:</span>
                  {PRESET_LOGOS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setProfileData({ ...profileData, logo: preset.url })}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: profileData.logo === preset.url ? '1.5px solid #7C3AED' : '1px solid #E2E8F0',
                        backgroundColor: profileData.logo === preset.url ? '#EDE9FE' : '#FFFFFF',
                        fontSize: '11px',
                        color: profileData.logo === preset.url ? '#C2410C' : '#475569',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Identity & Official Accreditation */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#1E293B', margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              2. {lang === 'mr' ? 'लॅब अधिकृत नाव व मान्यता (Identity & Accreditation)' : 'Official Identity & Accreditation'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Lab Name (लॅबचे पूर्ण नाव) *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Registration / NABL License No. (नोंदणी / NABL क्रमांक) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NABL-MC-3490-MH"
                  value={profileData.registrationNumber}
                  onChange={(e) => setProfileData({ ...profileData, registrationNumber: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Accreditation Badge (प्रमाणपत्र / अ‍ॅक्रेडिटेशन माहिती) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NABL Accredited & ICMR Approved ISO 15189:2022"
                  value={profileData.accreditation}
                  onChange={(e) => setProfileData({ ...profileData, accreditation: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Director / Chief Pathologist Name (मालक / मुख्य पॅथॉलॉजिस्ट) *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.ownerName}
                  onChange={(e) => setProfileData({ ...profileData, ownerName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: Operating Hours & Contact Credentials */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#1E293B', margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              3. {lang === 'mr' ? 'कामाचे तास व संपर्क माहिती (Working Hours & Contact)' : 'Working Hours & Contact Credentials'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              <div style={{ gridColumn: 'span 1' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Working Hours (लॅबचे कामकाजाचे तास) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Monday - Sunday: 07:00 AM - 09:30 PM (24/7 Emergency Sampling)"
                  value={profileData.workingHours}
                  onChange={(e) => setProfileData({ ...profileData, workingHours: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Contact Helpline Phone (संपर्क फोन क्रमांक) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98220 54321"
                  value={profileData.contact}
                  onChange={(e) => setProfileData({ ...profileData, contact: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Official Email Address (अधिकृत ईमेल पत्ता) *
                </label>
                <input
                  type="email"
                  required
                  placeholder="lab.admin@inocare360.com"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: Location & Address */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#1E293B', margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              4. {lang === 'mr' ? 'पत्ता व ठिकाण तपशील (Location & Street Address)' : 'Location & Street Address'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Full Street Address (लॅबचा संपूर्ण पत्ता) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plot No. 45, Medical Enclave, Karve Road"
                  value={profileData.address}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  City (शहर) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Pune"
                  value={profileData.city}
                  onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  State (राज्य) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Maharashtra"
                  value={profileData.state}
                  onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                  Pincode (पिनकोड) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="411004"
                  value={profileData.pincode}
                  onChange={(e) => setProfileData({ ...profileData, pincode: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: Overview Description */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#1E293B', margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              5. {lang === 'mr' ? 'क्लिनिकल फॅसिलिटी माहिती (Clinical Facility Overview)' : 'Clinical Facility Overview & Equipment'}
            </h4>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Lab Description / Overview (लॅबविषयी सविस्तर माहिती) *
            </label>
            <textarea
              rows={3}
              required
              value={profileData.description}
              onChange={(e) => setProfileData({ ...profileData, description: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                fontSize: '13px',
                fontFamily: 'inherit',
                lineHeight: 1.5,
              }}
            />
          </div>

          {/* SECTION 6: Available Clinical & Diagnostic Services */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#1E293B', margin: 0, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                6. {lang === 'mr' ? 'उपलब्ध डायग्नोस्टिक सेवा (Available Clinical Services)' : 'Available Clinical & Diagnostic Services'}
              </h4>
              <span style={{ fontSize: '11px', color: '#6B7280' }}>
                Click [✕] to remove, or use input below to add
              </span>
            </div>

            {/* Current Active Services Tags with Remove Button */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                padding: '14px',
                backgroundColor: '#F8FAFC',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                minHeight: '60px',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              {profileData.availableServices.length === 0 ? (
                <span style={{ fontSize: '12px', color: '#94A3B8', fontStyle: 'italic' }}>
                  No services configured yet. Add services below.
                </span>
              ) : (
                profileData.availableServices.map((srv, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      backgroundColor: '#EDE9FE',
                      color: '#C2410C',
                      padding: '5px 10px',
                      borderRadius: '8px',
                      border: '1px solid #DDD6FE',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>{srv}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(srv)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#7C3AED',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      title="Remove"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Input to Add Custom Service */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <input
                type="text"
                placeholder={lang === 'mr' ? 'नवीन सेवेचे नाव टाइप करा...' : 'Type new service name (e.g. Molecular RT-PCR, 2D Echo)...'}
                value={newServiceInput}
                onChange={(e) => setNewServiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddService();
                  }
                }}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #D1D5DB',
                  fontSize: '13px',
                }}
              />
              <button
                type="button"
                onClick={() => handleAddService()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#7C3AED',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Plus size={16} />
                <span>{lang === 'mr' ? 'सेवा जोडा' : 'Add Service'}</span>
              </button>
            </div>

            {/* Quick Add Suggestions */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '6px', textTransform: 'uppercase' }}>
                Quick Add Recommended Diagnostic Tests & Panels:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {RECOMMENDED_SERVICES.filter((s) => !profileData.availableServices.includes(s)).map((rec, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAddService(rec)}
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      backgroundColor: '#FFFFFF',
                      color: '#475569',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px dashed #CBD5E1',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={11} color="#7C3AED" />
                    <span>{rec}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              borderTop: '1px solid #F1F5F9',
              paddingTop: '16px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                backgroundColor: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              {lang === 'mr' ? 'रद्द करा (Cancel)' : 'Cancel'}
            </button>
            <button
              type="submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 24px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
              }}
            >
              <Save size={16} />
              <span>{lang === 'mr' ? 'बदल सेव्ह करा (Save All Changes)' : 'Save All Changes'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
