import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Mail,
  Phone,
  MapPin,
  Award,
  AlertCircle,
  PlusCircle,
  Clock,
} from 'lucide-react';

export default function LabRegistration() {
  const { labProfile, registerNewLab } = useLab();
  const { lang } = useLanguage();

  const [formData, setFormData] = useState({
    name: labProfile.name || '',
    ownerName: labProfile.ownerName || '',
    contact: labProfile.contact || '',
    email: labProfile.email || '',
    address: labProfile.address || '',
    city: labProfile.city || '',
    pincode: labProfile.pincode || '',
    registrationNumber: labProfile.registrationNumber || '',
    accreditation: labProfile.accreditation || 'NABL Accredited & ICMR Approved ISO 15189:2022',
    workingHours: labProfile.workingHours || 'Monday - Sunday: 07:00 AM - 09:30 PM',
    availableServices: labProfile.availableServices || [
      'Hematology & Hemoglobin Analysis',
      'Clinical Biochemistry & Enzymes',
      'Endocrinology & Thyroid Assays',
      'Clinical Pathology & Urine Routine',
      'Digital Radiology (High-Res X-Ray)',
      'Home Sample Collection Service',
    ],
    description: labProfile.description || '',
  });

  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ALL_POSSIBLE_SERVICES = [
    'Hematology & Hemoglobin Analysis',
    'Clinical Biochemistry & Enzymes',
    'Endocrinology & Thyroid Assays',
    'Clinical Pathology & Urine Routine',
    'Microbiology & Serology',
    'Digital Radiology (High-Res X-Ray)',
    'Advanced MRI & CT Scan Diagnostic Imaging',
    'Molecular Diagnostics & RT-PCR',
    'Cardiac Biomarker & Troponin-I Panel',
    'Home Sample Collection Service',
    'Express 2-Hour Critical Reports',
  ];

  const handleServiceToggle = (service) => {
    setFormData((prev) => {
      const exists = prev.availableServices.includes(service);
      return {
        ...prev,
        availableServices: exists
          ? prev.availableServices.filter((s) => s !== service)
          : [...prev.availableServices, service],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage('');

    setTimeout(() => {
      registerNewLab(formData);
      setSubmitting(false);
      setSuccessMessage(
        lang === 'mr'
          ? 'नवीन लॅब नोंदणी यशस्वीरीत्या सेव्ह झाली असून प्रशासकीय पडताळणी पूर्ण झाली आहे!'
          : 'Diagnostic Lab Registration successfully saved and verified under INOCARE NABL Standards!'
      );
    }, 400);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header section */}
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
              {lang === 'mr' ? '२. नवीन लॅब नोंदणी (Lab Registration)' : '2. Diagnostic Lab Registration'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'नवीन डायग्नोस्टिक सेंटर / पॅथॉलॉजी लॅबची अधिकृत माहिती नोंदवा आणि NABL लायसन्स पडताळणी पूर्ण करा.'
              : 'Register new clinical diagnostic centre or pathology lab with NABL license verification.'}
          </p>
        </div>

        {/* Verification Status Pill */}
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            borderRadius: '12px',
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <ShieldCheck size={20} color="#059669" />
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#065F46', textTransform: 'uppercase' }}>
              Registration Status
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#047857' }}>
              {labProfile.verificationBadge || 'Verified & Active Diagnostic Centre'}
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMessage && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #6EE7B7',
            borderRadius: '12px',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={20} color="#059669" style={{ flexShrink: 0 }} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Registration Form Card */}
      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '26px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ borderBottom: '1px solid #F3F4F6', paddingBottom: '12px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
            {lang === 'mr' ? 'लॅब माहिती व कायदेशीर तपशील' : 'Establishment & Official License Details'}
          </h2>
          <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '2px 0 0 0' }}>
            Fill in the diagnostic center profile, authorized owner, and contact coordinates.
          </p>
        </div>

        {/* Row 1: Lab Name & Owner Name */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Lab Name (लॅबचे नाव) *
            </label>
            <div style={{ position: 'relative' }}>
              <Building2 size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Apex NABL Diagnostic & Pathology Laboratories"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Owner / Pathologist Name (मालक / मुख्य पॅथॉलॉजिस्ट) *
            </label>
            <input
              type="text"
              required
              value={formData.ownerName}
              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              placeholder="e.g. Dr. Arvind Deshmukh, MD Pathologist"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1.5px solid #D1D5DB',
                fontSize: '13px',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Row 2: Contact Number & Email Address */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Contact Number (संपर्क क्रमांक) *
            </label>
            <div style={{ position: 'relative' }}>
              <Phone size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="tel"
                required
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                placeholder="+91 98220 54321"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Email Address (ईमेल पत्ता) *
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="lab.admin@inocare360.com"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>
        </div>

        {/* Row 3: Address, City, Pincode */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '18px' }}>
          <div style={{ gridColumn: 'span 12' }} className="md:!col-span-6">
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Lab Address (लॅबचा संपूर्ण पत्ता) *
            </label>
            <div style={{ position: 'relative' }}>
              <MapPin size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Plot No. 45, Medical Enclave, Karve Road"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div style={{ gridColumn: 'span 12' }} className="md:!col-span-3">
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              City (शहर) *
            </label>
            <input
              type="text"
              required
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="Pune"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1.5px solid #D1D5DB',
                fontSize: '13px',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ gridColumn: 'span 12' }} className="md:!col-span-3">
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Pincode (पिनकोड) *
            </label>
            <input
              type="text"
              required
              value={formData.pincode}
              onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              placeholder="411004"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1.5px solid #D1D5DB',
                fontSize: '13px',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Row 4: Registration Number & Working Hours */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Registration Number (नोंदणी / NABL क्रमांक) *
            </label>
            <div style={{ position: 'relative' }}>
              <FileText size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                placeholder="e.g. NABL-MC-3490-MH"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Working Hours (कामाच्या वेळा) *
            </label>
            <div style={{ position: 'relative' }}>
              <Clock size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.workingHours}
                onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                placeholder="Monday - Sunday: 07:00 AM - 09:30 PM"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>
        </div>

        {/* Row 5: Available Services (उपलब्ध सेवा) */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '8px' }}>
            Available Diagnostic Services (लॅबमध्ये उपलब्ध असलेल्या सेवा निवडा):
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '10px',
              backgroundColor: '#F9FAFB',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #E5E7EB',
            }}
          >
            {ALL_POSSIBLE_SERVICES.map((srv) => {
              const isChecked = formData.availableServices.includes(srv);
              return (
                <label
                  key={srv}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '12.5px',
                    color: isChecked ? '#1F2937' : '#4B5563',
                    fontWeight: isChecked ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleServiceToggle(srv)}
                    style={{ width: '16px', height: '16px', accentColor: '#7C3AED', cursor: 'pointer' }}
                  />
                  <span>{srv}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Row 6: Description */}
        <div>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
            Lab Description & Clinical Accreditation (वर्णन व मानके)
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe testing instruments, quality controls, doctor affiliations..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1.5px solid #D1D5DB',
              fontSize: '13px',
              boxSizing: 'border-box',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Submit Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #F3F4F6', paddingTop: '16px' }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
              color: '#FFFFFF',
              padding: '11px 24px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
            }}
          >
            <ShieldCheck size={18} />
            <span>
              {submitting
                ? 'Saving Registration...'
                : lang === 'mr'
                ? 'नोंदणी सेव्ह करा (Submit Registration)'
                : 'Save & Verify Lab Registration'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
