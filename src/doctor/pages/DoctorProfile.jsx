import React, { useState, useEffect } from 'react';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  UserCheck,
  Award,
  Stethoscope,
  Building2,
  DollarSign,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ShieldCheck,
  Edit3,
  CheckCircle2,
  X,
  Sparkles,
  Save,
  Camera,
  Clock,
  FileBadge,
} from 'lucide-react';

const PRESET_AVATARS = [
  { label: 'Dr. Rahul Patil (Current)', url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400' },
  { label: 'Senior MD (Cardiologist)', url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400' },
  { label: 'Consultant Physician', url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400' },
  { label: 'Clinical Specialist', url: 'https://images.unsplash.com/photo-1594824813576-92c48858a7e0?auto=format&fit=crop&q=80&w=400' },
  { label: 'Senior Surgeon', url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400' },
];

export default function DoctorProfile() {
  const { currentDoctor, updateDoctorProfile } = useDoctor();
  const { lang } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // 'basic' | 'bio' | 'education' | 'hospital' | 'contact'
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: currentDoctor?.name || 'Dr. Rahul Patil',
    title: currentDoctor?.title || 'MD, DM (Consultant Senior Cardiologist)',
    badgeText: currentDoctor?.badgeText || 'MMC Verified Specialist',
    specialty: currentDoctor?.specialty || 'Cardiology',
    experience: currentDoctor?.experience || '12+ Years Experience',
    fee: currentDoctor?.fee || '$100.00',
    image: currentDoctor?.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: currentDoctor?.bio || 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.',
    qualification: currentDoctor?.qualification || 'MBBS, MD (Medicine), DM (Cardiology), FACC',
    qualificationSubtitle: currentDoctor?.qualificationSubtitle || 'Fellow of the American College of Cardiology (FACC)',
    registrationNumber: currentDoctor?.registrationNumber || 'MMC-2014-98421',
    registrationAuthority: currentDoctor?.registrationAuthority || 'Active & In Good Standing (Maharashtra Medical Council / National Medical Commission)',
    hospital: currentDoctor?.hospital || 'INOCARE Cardiology & Heart Institute, Wing B',
    address: currentDoctor?.address || 'Room 302, 3rd Floor, Cardiovascular Block, INOCARE Hospital',
    availability: currentDoctor?.availability || 'Mon - Sat',
    timing: currentDoctor?.timing || '10:00 AM - 02:00 PM',
    phone: currentDoctor?.phone || '+91 98220 54321',
    email: currentDoctor?.email || 'dr.rahul@inocare.com',
  });

  // Keep form data synchronized with logged-in doctor
  useEffect(() => {
    if (currentDoctor) {
      setFormData({
        name: currentDoctor.name || '',
        title: currentDoctor.title || '',
        badgeText: currentDoctor.badgeText || '',
        specialty: currentDoctor.specialty || '',
        experience: currentDoctor.experience || '',
        fee: currentDoctor.fee || '',
        image: currentDoctor.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
        bio: currentDoctor.bio || '',
        qualification: currentDoctor.qualification || '',
        qualificationSubtitle: currentDoctor.qualificationSubtitle || '',
        registrationNumber: currentDoctor.registrationNumber || '',
        registrationAuthority: currentDoctor.registrationAuthority || '',
        hospital: currentDoctor.hospital || '',
        address: currentDoctor.address || '',
        availability: currentDoctor.availability || '',
        timing: currentDoctor.timing || '',
        phone: currentDoctor.phone || '',
        email: currentDoctor.email || '',
      });
    }
  }, [currentDoctor]);

  const openEditor = (tab = 'basic') => {
    setFormData({
      name: currentDoctor?.name || 'Dr. Rahul Patil',
      title: currentDoctor?.title || 'MD, DM (Consultant Senior Cardiologist)',
      badgeText: currentDoctor?.badgeText || 'MMC Verified Specialist',
      specialty: currentDoctor?.specialty || 'Cardiology',
      experience: currentDoctor?.experience || '12+ Years Experience',
      fee: currentDoctor?.fee || '$100.00',
      image: currentDoctor?.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      bio: currentDoctor?.bio || 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.',
      qualification: currentDoctor?.qualification || 'MBBS, MD (Medicine), DM (Cardiology), FACC',
      qualificationSubtitle: currentDoctor?.qualificationSubtitle || 'Fellow of the American College of Cardiology (FACC)',
      registrationNumber: currentDoctor?.registrationNumber || 'MMC-2014-98421',
      registrationAuthority: currentDoctor?.registrationAuthority || 'Active & In Good Standing (Maharashtra Medical Council / National Medical Commission)',
      hospital: currentDoctor?.hospital || 'INOCARE Cardiology & Heart Institute, Wing B',
      address: currentDoctor?.address || 'Room 302, 3rd Floor, Cardiovascular Block, INOCARE Hospital',
      availability: currentDoctor?.availability || 'Mon - Sat',
      timing: currentDoctor?.timing || '10:00 AM - 02:00 PM',
      phone: currentDoctor?.phone || '+91 98220 54321',
      email: currentDoctor?.email || 'dr.rahul@inocare.com',
    });
    setActiveTab(tab);
    setIsEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateDoctorProfile(formData);
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Success alert */}
      {savedSuccess && (
        <div
          style={{
            padding: '14px 20px',
            borderRadius: '14px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: 750,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.1)',
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>Doctor profile updated successfully across the portal!</span>
        </div>
      )}

      {/* 1. Header Banner Card (Matching Doctor Dashboard Hero Style) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3FBFB 0%, #E2F5F6 40%, #B5E4E7 80%, #A3DFE3 100%)',
          borderRadius: '24px',
          padding: '28px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
          border: '1.5px solid #B5E4E7',
          boxShadow: '0 8px 25px rgba(11, 100, 107, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Luminous Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '35%',
            width: '450px',
            height: '160%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.3) 0%, rgba(11, 100, 107, 0) 70%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', zIndex: 2 }}>
          <div
            style={{ position: 'relative', cursor: 'pointer' }}
            onClick={() => openEditor('basic')}
            title="Click to edit profile photo"
          >
            <img
              src={currentDoctor?.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400'}
              alt={currentDoctor?.name}
              style={{
                width: '94px',
                height: '94px',
                borderRadius: '24px',
                objectFit: 'cover',
                border: '3px solid #FFFFFF',
                boxShadow: '0 8px 24px rgba(11, 100, 107, 0.25)',
                display: 'block',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                backgroundColor: '#0B646B',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #FFFFFF',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <Camera size={14} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0F172A', margin: 0, letterSpacing: '-0.4px' }}>
                {currentDoctor?.name || 'Dr. Rahul Patil'}
              </h1>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  backgroundColor: '#FFFFFF',
                  color: '#0B646B',
                  border: '1.5px solid rgba(11, 100, 107, 0.3)',
                  fontSize: '11px',
                  fontWeight: 800,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                }}
              >
                <ShieldCheck size={13} color="#0B646B" />
                <span>{currentDoctor?.badgeText || 'MMC Verified Specialist'}</span>
              </span>
            </div>

            <div style={{ fontSize: '14.5px', fontWeight: 750, color: '#0B646B', marginBottom: '8px' }}>
              {currentDoctor?.title || 'MD, DM (Consultant Senior Cardiologist)'}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#475569' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Stethoscope size={15} color="#0B646B" />
                <strong style={{ color: '#0F172A' }}>{currentDoctor?.specialty || 'Cardiology'}</strong>
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Award size={15} color="#0B646B" />
                <span>{currentDoctor?.experience || '12+ Years Experience'}</span>
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <DollarSign size={15} color="#0B646B" />
                <span>Consultation Fee: <strong style={{ color: '#0B646B' }}>{currentDoctor?.fee || '$100.00'}</strong></span>
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openEditor('basic')}
          style={{
            padding: '11px 24px',
            borderRadius: '999px',
            backgroundColor: '#0B646B',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(11, 100, 107, 0.3)',
            transition: 'all 0.2s ease',
            zIndex: 2,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#074E54')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B646B')}
        >
          <Edit3 size={15} />
          <span>Edit Profile Information</span>
        </button>
      </div>

      {/* 2. Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
        {/* Left Column: Clinical & Academic Credentials */}
        <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Card A: About Doctor & Clinical Background */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                About Doctor &amp; Clinical Background
              </h3>
              <button
                type="button"
                onClick={() => openEditor('bio')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#0B646B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: 750,
                }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            </div>
            <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.7, margin: 0 }}>
              {currentDoctor?.bio || 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.'}
            </p>
          </div>

          {/* Card B: Education, Qualifications & Accreditations */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                Education, Qualifications &amp; Accreditations
              </h3>
              <button
                type="button"
                onClick={() => openEditor('education')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#0B646B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: 750,
                }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#F0FAFA', color: '#0B646B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Award size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                    {currentDoctor?.qualification || 'MBBS, MD (Medicine), DM (Cardiology), FACC'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    {currentDoctor?.qualificationSubtitle || 'Fellow of the American College of Cardiology (FACC)'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#F0FAFA', color: '#0B646B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                    Medical Council Registration Number: {currentDoctor?.registrationNumber || 'MMC-2014-98421'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    {currentDoctor?.registrationAuthority || 'Active & In Good Standing (Maharashtra Medical Council / National Medical Commission)'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Hospital Details & Contact */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Card C: Hospital & OPD Consulting Suite */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                Hospital &amp; OPD Consulting Suite
              </h3>
              <button
                type="button"
                onClick={() => openEditor('hospital')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#0B646B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: 750,
                }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Building2 size={18} color="#0B646B" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                    {currentDoctor?.hospital || 'INOCARE Cardiology & Heart Institute, Wing B'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    {currentDoctor?.address || 'Room 302, 3rd Floor, Cardiovascular Block, INOCARE Hospital'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <Calendar size={18} color="#075960" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                    Consulting Schedule: {currentDoctor?.availability || 'Mon – Sat'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    OPD Hours: {currentDoctor?.timing || '10:00 AM – 02:00 PM'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card D: Contact & Administrative Details */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                Contact &amp; Administrative Details
              </h3>
              <button
                type="button"
                onClick={() => openEditor('contact')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#0B646B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: 750,
                }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                <Phone size={15} color="#0B646B" />
                <span style={{ color: '#64748B' }}>Direct Contact:</span>
                <strong style={{ color: '#0F172A' }}>{currentDoctor?.phone || '+91 98220 54321'}</strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                <Mail size={15} color="#075960" />
                <span style={{ color: '#64748B' }}>Clinical Email:</span>
                <strong style={{ color: '#0F172A' }}>{currentDoctor?.email || 'dr.rahul@inocare.com'}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Comprehensive Edit Profile Modal */}
      {isEditing && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(5px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setIsEditing(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              maxWidth: '780px',
              width: '100%',
              maxHeight: '92vh',
              overflowY: 'auto',
              boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
              border: '1.5px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '20px 28px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'sticky',
                top: 0,
                backgroundColor: '#FFFFFF',
                zIndex: 10,
              }}
            >
              <div>
                <h3 style={{ fontSize: '19px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                  Edit Doctor Profile &amp; Practice Details
                </h3>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: '2px 0 0 0' }}>
                  Update your credentials, fees, OPD schedule, bio, and contact information.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px',
                  cursor: 'pointer',
                  color: '#64748B',
                  display: 'flex',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Category Tabs */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                padding: '12px 28px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #E2E8F0',
                overflowX: 'auto',
              }}
            >
              {[
                { id: 'basic', label: '1. Basic Info & Photo' },
                { id: 'bio', label: '2. Clinical Bio' },
                { id: 'education', label: '3. Qualifications & License' },
                { id: 'hospital', label: '4. Hospital & OPD Suite' },
                { id: 'contact', label: '5. Contact Details' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: activeTab === tab.id ? 800 : 600,
                    border: activeTab === tab.id ? '1.5px solid #0B646B' : '1px solid #E2E8F0',
                    backgroundColor: activeTab === tab.id ? '#F0FAFA' : '#FFFFFF',
                    color: activeTab === tab.id ? '#0B646B' : '#64748B',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* TAB 1: BASIC INFO & PHOTO */}
              {activeTab === 'basic' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Photo picker & preview */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#334155', marginBottom: '8px' }}>
                      Profile Photo (Avatar)
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                      <img
                        src={formData.image}
                        alt="Preview"
                        style={{
                          width: '64px',
                          height: '64px',
                          borderRadius: '16px',
                          objectFit: 'cover',
                          border: '2px solid #0B646B',
                          boxShadow: '0 4px 12px rgba(11, 100, 107, 0.2)',
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <input
                          type="url"
                          placeholder="Paste image URL (https://...)"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: '8px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '13px',
                            boxSizing: 'border-box',
                          }}
                        />
                        <span style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'block' }}>
                          Choose from preset photos below or paste any custom web image URL.
                        </span>
                      </div>
                    </div>

                    {/* Preset Avatars Bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>Quick Presets:</span>
                      {PRESET_AVATARS.map((av, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setFormData({ ...formData, image: av.url })}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 8px',
                            borderRadius: '8px',
                            border: formData.image === av.url ? '2px solid #0B646B' : '1px solid #E2E8F0',
                            backgroundColor: formData.image === av.url ? '#F0FAFA' : '#FFFFFF',
                            cursor: 'pointer',
                          }}
                        >
                          <img src={av.url} alt="" style={{ width: '22px', height: '22px', borderRadius: '6px', objectFit: 'cover' }} />
                          <span style={{ fontSize: '11px', fontWeight: 600, color: '#334155' }}>{av.label.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Doctor Full Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Professional Title / Subtitle *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. MD, DM (Consultant Senior Cardiologist)"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Clinical Specialty *
                      </label>
                      <input
                        type="text"
                        value={formData.specialty}
                        onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Experience *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 14+ Years Experience"
                        value={formData.experience}
                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Consultation Fee *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. $100.00 or ₹800"
                        value={formData.fee}
                        onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Verification Badge Text
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MMC Verified Specialist"
                      value={formData.badgeText}
                      onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: CLINICAL BIO */}
              {activeTab === 'bio' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                      About Doctor &amp; Clinical Background *
                    </label>
                    <textarea
                      rows={5}
                      placeholder="Write your clinical background, specializations, procedural expertise, and patient care philosophy..."
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: '1.5px solid #CBD5E1',
                        fontSize: '13.5px',
                        boxSizing: 'border-box',
                        lineHeight: 1.6,
                      }}
                    />
                    <span style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px', display: 'block' }}>
                      This information appears on your public profile and helps patients understand your medical expertise.
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 3: QUALIFICATIONS & LICENSE */}
              {activeTab === 'education' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Education &amp; Post-Graduate Degrees *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MBBS, MD (Medicine), DM (Cardiology), FACC"
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                      required
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Fellowships &amp; International Accreditations
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Fellow of the American College of Cardiology (FACC)"
                      value={formData.qualificationSubtitle}
                      onChange={(e) => setFormData({ ...formData, qualificationSubtitle: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Medical Council Registration Number *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. MMC-2014-98421"
                        value={formData.registrationNumber}
                        onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Medical Council Authority / Standing
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Active & In Good Standing (MMC / NMC)"
                        value={formData.registrationAuthority}
                        onChange={(e) => setFormData({ ...formData, registrationAuthority: e.target.value })}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: HOSPITAL & OPD SUITE */}
              {activeTab === 'hospital' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Hospital / Clinic Institute &amp; Wing *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. INOCARE Cardiology & Heart Institute, Wing B"
                      value={formData.hospital}
                      onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                      required
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Room, Floor &amp; Block Location *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Room 302, 3rd Floor, Cardiovascular Block, INOCARE Hospital"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      required
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Consulting Days Schedule *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Mon – Sat"
                        value={formData.availability}
                        onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        OPD Consulting Hours *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 10:00 AM – 02:00 PM"
                        value={formData.timing}
                        onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: CONTACT DETAILS */}
              {activeTab === 'contact' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Direct Contact Phone *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. +91 98220 54321"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                        Clinical Email Address *
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. dr.rahul@inocare.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '16px',
                  borderTop: '1px solid #E2E8F0',
                  marginTop: '10px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px' }}>
                  {activeTab !== 'basic' && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = ['basic', 'bio', 'education', 'hospital', 'contact'];
                        const idx = tabs.indexOf(activeTab);
                        if (idx > 0) setActiveTab(tabs[idx - 1]);
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      ← Previous Section
                    </button>
                  )}
                  {activeTab !== 'contact' && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = ['basic', 'bio', 'education', 'hospital', 'contact'];
                        const idx = tabs.indexOf(activeTab);
                        if (idx < tabs.length - 1) setActiveTab(tabs[idx + 1]);
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Next Section →
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      backgroundColor: '#F1F5F9',
                      border: 'none',
                      color: '#475569',
                      fontWeight: 750,
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '10px 24px',
                      borderRadius: '999px',
                      backgroundColor: '#0B646B',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(11, 100, 107, 0.25)',
                      fontSize: '13px',
                    }}
                  >
                    <Save size={16} />
                    <span>Save All Profile Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
