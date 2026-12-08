import React, { useState, useEffect, useRef } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Store,
  Clock,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Edit3,
  Check,
  Award,
  Camera,
  Plus,
  X,
  Upload,
  User,
  Image as ImageIcon,
  Save,
  RotateCcw,
  Sparkles,
  Building2,
  FileText,
} from 'lucide-react';

const PRESET_PHARMACY_LOGOS = [
  {
    name: 'Modern Medical Store',
    url: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=300&auto=format&fit=crop&q=80',
  },
  {
    name: 'Pharmacy Dispensary',
    url: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300&auto=format&fit=crop&q=80',
  },
  {
    name: 'Apothecary & Medicine',
    url: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300&auto=format&fit=crop&q=80',
  },
  {
    name: 'Healthcare Clinic & Pharma',
    url: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=300&auto=format&fit=crop&q=80',
  },
];

const RECOMMENDED_SERVICES = [
  'Prescription Dispensing & E-Rx Verification',
  'Cold Chain Biological & Insulin Storage (2°C - 8°C)',
  'Generic Medicine Counter (Pradhan Mantri Jan Aushadhi)',
  'Express 30-45 Min Patient Home Delivery',
  'Chronic Disease Monthly Pill Refill Programs',
  'Surgical, Ortho Rehabilitation & Diagnostic Devices',
  'Free Blood Pressure & Blood Sugar Checkup Booth',
  'Senior Citizen Medication Blister Packaging',
  'Pediatric Drug Dose Formulation Assistance',
  'Doctor Tele-Consultation & E-Prescription Desk',
  'Vaccine & Biological Cold-Chain Storage',
  'Emergency Nebulizer & Oxygen Equipment Support',
];

const DEFAULT_SERVICES_LIST = [
  'Prescription Dispensing & E-Rx Verification',
  'Cold Chain Biological & Insulin Storage (2°C - 8°C)',
  'Generic Medicine Counter (Pradhan Mantri Jan Aushadhi)',
  'Express 30-45 Min Patient Home Delivery',
  'Chronic Disease Monthly Pill Refill Programs',
  'Surgical, Ortho Rehabilitation & Diagnostic Devices',
  'Free Blood Pressure & Blood Sugar Checkup Booth',
];

export default function PharmacyProfile() {
  const { pharmacyProfile, updatePharmacyProfile } = usePharmacy();
  const { lang } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newServiceInput, setNewServiceInput] = useState('');
  const fileInputRef = useRef(null);
  const editFormRef = useRef(null);

  const [profileData, setProfileData] = useState({
    name: pharmacyProfile?.name || 'Sanjivani 24x7 Medico & Super Speciality Pharmacy',
    ownerName: pharmacyProfile?.ownerName || 'Vinayak Shinde, B.Pharm',
    contact: pharmacyProfile?.contact || '+91 98220 98765',
    email: pharmacyProfile?.email || 'pharmacy.admin@inocare360.com',
    address: pharmacyProfile?.address || 'Shop No. 12-14, Ground Floor, Apollo Medical Complex, FC Road',
    city: pharmacyProfile?.city || 'Pune',
    state: pharmacyProfile?.state || 'Maharashtra',
    pincode: pharmacyProfile?.pincode || '411005',
    openingClosingTime: pharmacyProfile?.openingClosingTime || '24x7 Open (Round-the-clock Emergency Medical Dispensing)',
    deliveryAvailability: pharmacyProfile?.deliveryAvailability || 'Express 30-45 Minute Doorstep Home Delivery Available',
    drugLicenseNumber: pharmacyProfile?.drugLicenseNumber || 'MH-PUN-20B-349021',
    gstNumber: pharmacyProfile?.gstNumber || '27AABCS1429B1Z8',
    pharmacistDetails: pharmacyProfile?.pharmacistDetails || 'Vinayak Shinde (Registered Pharmacist & Owner)',
    description: pharmacyProfile?.description || 'Sanjivani 24x7 Medico is a certified FDA Grade-A medical establishment equipped with continuous digital cold-chain monitoring, automated barcode inventory control, and licensed clinical pharmacists ensuring safe, verified medicine dispensing.',
    logo: pharmacyProfile?.logo || PRESET_PHARMACY_LOGOS[0].url,
    availableServices: Array.isArray(pharmacyProfile?.availableServices) && pharmacyProfile.availableServices.length > 0
      ? pharmacyProfile.availableServices
      : DEFAULT_SERVICES_LIST,
  });

  // Keep state synced with pharmacyProfile from context/localStorage
  useEffect(() => {
    if (pharmacyProfile) {
      setProfileData({
        name: pharmacyProfile.name || 'Sanjivani 24x7 Medico & Super Speciality Pharmacy',
        ownerName: pharmacyProfile.ownerName || 'Vinayak Shinde, B.Pharm',
        contact: pharmacyProfile.contact || '+91 98220 98765',
        email: pharmacyProfile.email || 'pharmacy.admin@inocare360.com',
        address: pharmacyProfile.address || 'Shop No. 12-14, Ground Floor, Apollo Medical Complex, FC Road',
        city: pharmacyProfile.city || 'Pune',
        state: pharmacyProfile.state || 'Maharashtra',
        pincode: pharmacyProfile.pincode || '411005',
        openingClosingTime: pharmacyProfile.openingClosingTime || '24x7 Open (Round-the-clock Emergency Medical Dispensing)',
        deliveryAvailability: pharmacyProfile.deliveryAvailability || 'Express 30-45 Minute Doorstep Home Delivery Available',
        drugLicenseNumber: pharmacyProfile.drugLicenseNumber || 'MH-PUN-20B-349021',
        gstNumber: pharmacyProfile.gstNumber || '27AABCS1429B1Z8',
        pharmacistDetails: pharmacyProfile.pharmacistDetails || 'Vinayak Shinde (Registered Pharmacist & Owner)',
        description: pharmacyProfile.description || 'Sanjivani 24x7 Medico is a certified FDA Grade-A medical establishment equipped with continuous digital cold-chain monitoring, automated barcode inventory control, and licensed clinical pharmacists ensuring safe, verified medicine dispensing.',
        logo: pharmacyProfile.logo || PRESET_PHARMACY_LOGOS[0].url,
        availableServices: Array.isArray(pharmacyProfile.availableServices) && pharmacyProfile.availableServices.length > 0
          ? pharmacyProfile.availableServices
          : DEFAULT_SERVICES_LIST,
      });
    }
  }, [pharmacyProfile]);

  const handleStartEditing = () => {
    setIsEditing(true);
    setTimeout(() => {
      editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    updatePharmacyProfile(profileData);
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 5000);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    if (window.confirm(lang === 'mr' ? 'मूळ माहिती पुन्हा लोड करायची आहे का?' : 'Reset to currently saved profile?')) {
      if (pharmacyProfile) {
        setProfileData({
          name: pharmacyProfile.name || '',
          ownerName: pharmacyProfile.ownerName || '',
          contact: pharmacyProfile.contact || '',
          email: pharmacyProfile.email || '',
          address: pharmacyProfile.address || '',
          city: pharmacyProfile.city || 'Pune',
          state: pharmacyProfile.state || 'Maharashtra',
          pincode: pharmacyProfile.pincode || '',
          openingClosingTime: pharmacyProfile.openingClosingTime || '24x7 Open (Round-the-clock Emergency Medical Dispensing)',
          deliveryAvailability: pharmacyProfile.deliveryAvailability || 'Express 30-45 Minute Doorstep Home Delivery Available',
          drugLicenseNumber: pharmacyProfile.drugLicenseNumber || '',
          gstNumber: pharmacyProfile.gstNumber || '',
          pharmacistDetails: pharmacyProfile.pharmacistDetails || '',
          description: pharmacyProfile.description || '',
          logo: pharmacyProfile.logo || PRESET_PHARMACY_LOGOS[0].url,
          availableServices: Array.isArray(pharmacyProfile.availableServices) ? pharmacyProfile.availableServices : DEFAULT_SERVICES_LIST,
        });
      }
    }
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

  const handleResetServices = () => {
    setProfileData((prev) => ({
      ...prev,
      availableServices: [...DEFAULT_SERVICES_LIST],
    }));
  };

  // Clean license string for display
  const displayLicense = profileData.drugLicenseNumber
    ? (profileData.drugLicenseNumber.includes('&')
        ? profileData.drugLicenseNumber.split('&')[0].trim()
        : profileData.drugLicenseNumber)
    : 'MH-PUN-20B-349021';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Module Header Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '22px 24px',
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
                color: '#D97706',
                backgroundColor: '#FEF3C7',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              MODULE 3
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '३. मेडिकल स्टोअर व फार्मसी प्रोफाइल' : '3. Medical Store & Pharmacy Profile'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'नोंदणीकृत मेडिकल स्टोअरची अधिकृत माहिती, परवाना तपशील, कामाच्या वेळा व डिलिव्हरी सेवा व्यवस्थापित करा.'
              : 'Manage registered pharmacy credentials, delivery radius, pharmacist in-charge, and working hours.'}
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
            backgroundColor: isEditing ? '#F3F4F6' : '#D97706',
            color: isEditing ? '#374151' : '#FFFFFF',
            padding: '10px 20px',
            borderRadius: '10px',
            border: isEditing ? '1px solid #D1D5DB' : 'none',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: isEditing ? 'none' : '0 2px 6px rgba(217, 119, 6, 0.25)',
          }}
        >
          <Edit3 size={16} />
          <span>
            {isEditing
              ? (lang === 'mr' ? 'बदल रद्द करा (Cancel)' : 'Cancel Edit')
              : (lang === 'mr' ? 'स्टोअर प्रोफाइल बदला (Edit Store Profile)' : 'Edit Store Profile')}
          </span>
        </button>
      </div>

      {/* Save Success Alert */}
      {saveSuccess && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            borderRadius: '12px',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#065F46',
            fontSize: '14px',
            fontWeight: 600,
            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.1)',
          }}
        >
          <CheckCircle2 size={20} color="#059669" />
          <span>
            {lang === 'mr'
              ? 'फार्मसी प्रोफाइल व सर्व माहिती यशस्वीरीत्या अपडेट करण्यात आली आहे!'
              : 'Pharmacy profile and all store details successfully updated and synchronized!'}
          </span>
        </div>
      )}

      {/* Visual Live Profile Banner Card (Exactly matching the screenshot) */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
        }}
      >
        {/* Banner Top Gradient */}
        <div
          style={{
            height: '110px',
            background: 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)',
            position: 'relative',
          }}
        />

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
            {/* Logo and Store Info Header */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '18px', flexWrap: 'wrap' }}>
              <div
                style={{
                  position: 'relative',
                  width: '96px',
                  height: '96px',
                  borderRadius: '18px',
                  backgroundColor: '#FFFFFF',
                  padding: '4px',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                  flexShrink: 0,
                }}
              >
                <img
                  src={profileData.logo}
                  alt={profileData.name}
                  style={{ width: '100%', height: '100%', borderRadius: '14px', objectFit: 'cover' }}
                />
                <button
                  type="button"
                  onClick={handleStartEditing}
                  title={lang === 'mr' ? 'फोटो बदला' : 'Change Store Photo'}
                  style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    backgroundColor: '#D97706',
                    color: '#FFFFFF',
                    border: '2px solid #FFFFFF',
                    borderRadius: '50%',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  }}
                >
                  <Camera size={14} />
                </button>
              </div>

              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0, letterSpacing: '-0.2px' }}>
                  {profileData.name}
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
                    FDA License: {displayLicense}
                  </span>
                  <span style={{ fontSize: '12px', color: '#6B7280' }}>
                    {profileData.city}, {profileData.state} • GST: {profileData.gstNumber}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Capability Pill/Badge */}
            <div
              style={{
                backgroundColor: '#FFFBEB',
                border: '1px solid #FDE68A',
                borderRadius: '12px',
                padding: '8px 14px',
                textAlign: 'right',
              }}
            >
              <div style={{ fontSize: '11px', color: '#92400E', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                DELIVERY CAPABILITY
              </div>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#B45309', marginTop: '2px' }}>
                {profileData.deliveryAvailability}
              </div>
            </div>
          </div>

          {/* Quick Info Grid (4 Cards: Operating Hours, Helpline, Email, Address) */}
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
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#B45309',
                  flexShrink: 0,
                }}
              >
                <Clock size={17} />
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  OPERATING HOURS
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937' }}>
                  {profileData.openingClosingTime}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#B45309',
                  flexShrink: 0,
                }}
              >
                <Phone size={17} />
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  HELPLINE
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937' }}>
                  {profileData.contact}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#B45309',
                  flexShrink: 0,
                }}
              >
                <Mail size={17} />
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  EMAIL
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937', wordBreak: 'break-all' }}>
                  {profileData.email}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#B45309',
                  flexShrink: 0,
                }}
              >
                <MapPin size={17} />
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  ADDRESS
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937' }}>
                  {profileData.address ? `${profileData.address}, ${profileData.city}` : profileData.city}
                  {profileData.pincode ? ` - ${profileData.pincode}` : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Description & Available Services */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#374151', margin: '0 0 6px 0' }}>
                Pharmacy Overview & Facilities:
              </h4>
              <p style={{ fontSize: '12.5px', color: '#4B5563', lineHeight: 1.6, margin: 0 }}>
                {profileData.description}
              </p>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#374151', margin: 0 }}>
                  Available Clinical & Delivery Services:
                </h4>
                {isEditing && (
                  <span style={{ fontSize: '11px', color: '#B45309', fontWeight: 600 }}>
                    {lang === 'mr' ? 'सेवा काढण्यासाठी (X) वर क्लिक करा' : 'Click (X) to remove a service'}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {profileData.availableServices.map((srv, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      backgroundColor: isEditing ? '#FFFBEB' : '#F3F4F6',
                      color: isEditing ? '#92400E' : '#374151',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: isEditing ? '1px solid #FDE68A' : '1px solid #E5E7EB',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Check size={12} color="#059669" />
                    <span>{srv}</span>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveService(srv)}
                        title={lang === 'mr' ? 'काढून टाका' : 'Remove service'}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          color: '#EF4444',
                        }}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comprehensive Edit Form */}
      {isEditing && (
        <form
          ref={editFormRef}
          onSubmit={handleSave}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            border: '2px solid #FDE68A',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            boxShadow: '0 8px 24px rgba(217, 119, 6, 0.08)',
          }}
        >
          {/* Header */}
          <div
            style={{
              borderBottom: '1px solid #F3F4F6',
              paddingBottom: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Edit3 size={18} color="#D97706" />
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  {lang === 'mr' ? 'सर्व फार्मसी प्रोफाइल माहिती संपादित करा' : 'Edit All Pharmacy Profile Details'}
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: '#6B7280', margin: '3px 0 0 0' }}>
                {lang === 'mr'
                  ? 'लोगो, स्टोअरचे नाव, परवाना क्रमांक, कामाच्या वेळा, पत्ता, संपर्क आणि सेवांची संपूर्ण माहिती अपडेट करा.'
                  : 'Update store logo, name, license, operating hours, full address, contacts, overview, and services.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF',
                  color: '#4B5563',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} />
                <span>{lang === 'mr' ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* Section 1: Store Logo & Photo */}
          <div
            style={{
              backgroundColor: '#FFFBEB',
              borderRadius: '12px',
              padding: '16px 18px',
              border: '1px solid #FDE68A',
            }}
          >
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#92400E', marginBottom: '8px' }}>
              1. {lang === 'mr' ? 'फार्मसी लोगो व फोटो (Store Logo & Photo)' : 'Pharmacy Logo & Photo'}
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  border: '2px solid #F59E0B',
                  backgroundColor: '#FFFFFF',
                  flexShrink: 0,
                }}
              >
                <img
                  src={profileData.logo}
                  alt="Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '260px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    type="file"
                    ref={fileInputRef}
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
                      backgroundColor: '#D97706',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={14} />
                    <span>{lang === 'mr' ? 'डिव्हाइसमधून फोटो अपलोड करा' : 'Upload From Device'}</span>
                  </button>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600 }}>
                    {lang === 'mr' ? 'किंवा इमेज URL प्रविष्ट करा:' : 'Or enter custom image URL:'}
                  </label>
                  <input
                    type="url"
                    value={profileData.logo}
                    onChange={(e) => setProfileData({ ...profileData, logo: e.target.value })}
                    placeholder="https://..."
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      fontSize: '12px',
                      backgroundColor: '#FFFFFF',
                      marginTop: '3px',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Presets */}
            <div style={{ marginTop: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#92400E' }}>
                {lang === 'mr' ? 'किंवा तयार प्रीसेट फोटो निवडा:' : 'Or choose a preset pharmacy photo:'}
              </span>
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
                {PRESET_PHARMACY_LOGOS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setProfileData({ ...profileData, logo: p.url })}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '5px 10px',
                      borderRadius: '8px',
                      border: profileData.logo === p.url ? '2px solid #D97706' : '1px solid #E5E7EB',
                      backgroundColor: profileData.logo === p.url ? '#FEF3C7' : '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: profileData.logo === p.url ? '#B45309' : '#374151',
                    }}
                  >
                    <img
                      src={p.url}
                      alt={p.name}
                      style={{ width: '22px', height: '22px', borderRadius: '4px', objectFit: 'cover' }}
                    />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Pharmacy Store & Legal Identity */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#374151', marginBottom: '10px' }}>
              2. {lang === 'mr' ? 'स्टोअर नाव, परवाना व मालक माहिती' : 'Store Name, Legal Licensure & Pharmacist'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'फार्मसी स्टोअर नाव (Store Name)' : 'Pharmacy Store Name'} *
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'FDA औषध परवाना क्रमांक (FDA License No)' : 'FDA Drug License Number'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.drugLicenseNumber}
                  onChange={(e) => setProfileData({ ...profileData, drugLicenseNumber: e.target.value })}
                  placeholder="e.g. MH-PUN-20B-349021"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'GST क्रमांक (GST Number)' : 'GST Number'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.gstNumber}
                  onChange={(e) => setProfileData({ ...profileData, gstNumber: e.target.value })}
                  placeholder="e.g. 27AABCS1429B1Z8"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'नोंदणीकृत फार्मासिस्ट / मालकाचे नाव' : 'Registered Pharmacist / Owner Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.ownerName}
                  onChange={(e) => setProfileData({ ...profileData, ownerName: e.target.value })}
                  placeholder="e.g. Vinayak Shinde, B.Pharm"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'फार्मासिस्ट नोंदणी तपशील' : 'Pharmacist Registration / In-Charge Details'}
                </label>
                <input
                  type="text"
                  value={profileData.pharmacistDetails}
                  onChange={(e) => setProfileData({ ...profileData, pharmacistDetails: e.target.value })}
                  placeholder="e.g. Priyanka Patil (Reg. Pharmacist No. 189422)"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Operating Hours & Delivery Capability */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#374151', marginBottom: '10px' }}>
              3. {lang === 'mr' ? 'कामाच्या वेळा व डिलिव्हरी क्षमता' : 'Operating Hours & Delivery Capability'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'कामाच्या वेळा (Operating Hours)' : 'Operating Hours'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.openingClosingTime}
                  onChange={(e) => setProfileData({ ...profileData, openingClosingTime: e.target.value })}
                  placeholder="e.g. 24x7 Open (Round-the-clock Emergency Medical Dispensing)"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'डिलिव्हरी क्षमता बॅज (Delivery Capability Headline)' : 'Delivery Capability Headline'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.deliveryAvailability}
                  onChange={(e) => setProfileData({ ...profileData, deliveryAvailability: e.target.value })}
                  placeholder="e.g. Express 30-45 Minute Doorstep Home Delivery Available"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Contact Information */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#374151', marginBottom: '10px' }}>
              4. {lang === 'mr' ? 'संपर्क माहिती (Helpline & Email)' : 'Contact Channels (Helpline & Email)'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'हेल्पलाईन फोन नंबर (Helpline Number)' : 'Helpline Phone Number'} *
                </label>
                <input
                  type="tel"
                  required
                  value={profileData.contact}
                  onChange={(e) => setProfileData({ ...profileData, contact: e.target.value })}
                  placeholder="e.g. +91 98220 98765"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'अधिकृत ईमेल (Official Email)' : 'Official Email Address'} *
                </label>
                <input
                  type="email"
                  required
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  placeholder="e.g. pharmacy.admin@inocare360.com"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* Section 5: Store Location & Full Address */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#374151', marginBottom: '10px' }}>
              5. {lang === 'mr' ? 'स्टोअरचा पूर्ण पत्ता व स्थान' : 'Store Street Address & Location'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'रस्ता / दुकानाचा पत्ता (Street Address)' : 'Street Address / Shop Details'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.address}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  placeholder="e.g. Shop No. 12-14, Ground Floor, Apollo Medical Complex, FC Road"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'शहर (City)' : 'City'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.city}
                  onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                  placeholder="e.g. Pune"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'राज्य (State)' : 'State'} *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.state}
                  onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                  placeholder="e.g. Maharashtra"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  {lang === 'mr' ? 'पिनकोड (Pincode)' : 'Pincode'}
                </label>
                <input
                  type="text"
                  value={profileData.pincode}
                  onChange={(e) => setProfileData({ ...profileData, pincode: e.target.value })}
                  placeholder="e.g. 411005"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>

          {/* Section 6: Store Overview & Facilities */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#374151', marginBottom: '10px' }}>
              6. {lang === 'mr' ? 'फार्मसी माहिती व सुविधा (Overview & Facilities)' : 'Pharmacy Overview & Facilities Description'}
            </h4>
            <textarea
              rows={4}
              required
              value={profileData.description}
              onChange={(e) => setProfileData({ ...profileData, description: e.target.value })}
              placeholder="e.g. Sanjivani 24x7 Medico is a certified FDA Grade-A medical establishment equipped with continuous digital cold-chain monitoring, automated barcode inventory control, and licensed clinical pharmacists ensuring safe, verified medicine dispensing."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                fontSize: '13px',
                lineHeight: 1.5,
              }}
            />
          </div>

          {/* Section 7: Available Services Manager */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#374151', margin: 0 }}>
                7. {lang === 'mr' ? 'उपलब्ध सेवा व वैशिष्ट्ये टॅग्ज (Available Services Manager)' : 'Available Clinical & Delivery Services'}
              </h4>
              <button
                type="button"
                onClick={handleResetServices}
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#B45309',
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #FDE68A',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                {lang === 'mr' ? 'डिफॉल्ट सेवा रीस्टोअर करा' : 'Restore Default Services'}
              </button>
            </div>

            {/* Current chips */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                padding: '12px',
                backgroundColor: '#F9FAFB',
                borderRadius: '10px',
                border: '1px solid #E5E7EB',
                marginBottom: '12px',
                minHeight: '44px',
              }}
            >
              {profileData.availableServices.map((srv, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 600,
                    backgroundColor: '#FFFFFF',
                    color: '#92400E',
                    padding: '5px 10px',
                    borderRadius: '6px',
                    border: '1px solid #FDE68A',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Check size={12} color="#059669" />
                  <span>{srv}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveService(srv)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      color: '#EF4444',
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {profileData.availableServices.length === 0 && (
                <span style={{ fontSize: '12px', color: '#9CA3AF' }}>
                  {lang === 'mr' ? 'कोणतीही सेवा निवडलेली नाही. खालील यादीतून निवडा किंवा नवीन जोडा.' : 'No services added yet. Add from below.'}
                </span>
              )}
            </div>

            {/* Add new service */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input
                type="text"
                value={newServiceInput}
                onChange={(e) => setNewServiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddService();
                  }
                }}
                placeholder={lang === 'mr' ? 'नवीन सेवा टाइप करा आणि Add दाबा...' : 'Type a custom service and click Add...'}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #D1D5DB',
                  fontSize: '12.5px',
                }}
              />
              <button
                type="button"
                onClick={() => handleAddService()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#D97706',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Plus size={14} />
                <span>{lang === 'mr' ? 'जोडा' : 'Add'}</span>
              </button>
            </div>

            {/* Recommended Services Suggestions */}
            <div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280' }}>
                {lang === 'mr' ? 'शिफारस केलेल्या सेवा (एका क्लिकमध्ये जोडा):' : 'Recommended services (click to add):'}
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                {RECOMMENDED_SERVICES.map((srv, idx) => {
                  const isAdded = profileData.availableServices.includes(srv);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAddService(srv)}
                      style={{
                        fontSize: '11px',
                        padding: '4px 9px',
                        borderRadius: '6px',
                        border: isAdded ? '1px dashed #D1D5DB' : '1px solid #FDE68A',
                        backgroundColor: isAdded ? '#F3F4F6' : '#FFFBEB',
                        color: isAdded ? '#9CA3AF' : '#B45309',
                        cursor: isAdded ? 'default' : 'pointer',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {isAdded ? <Check size={11} color="#059669" /> : <Plus size={11} />}
                      <span>{srv}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Actions Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              paddingTop: '16px',
              borderTop: '1px solid #F3F4F6',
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
                color: '#374151',
                fontSize: '13px',
                fontWeight: 600,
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
                backgroundColor: '#D97706',
                color: '#FFFFFF',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(217, 119, 6, 0.3)',
              }}
            >
              <Save size={16} />
              <span>{lang === 'mr' ? 'सर्व माहिती सेव्ह करा (Save Profile)' : 'Save Updated Profile'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
