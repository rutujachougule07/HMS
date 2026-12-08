import React, { useState } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Mail,
  Phone,
  MapPin,
  Clock,
  UploadCloud,
  FileCheck,
} from 'lucide-react';

export default function PharmacyRegistration() {
  const { pharmacyProfile, registerNewPharmacy } = usePharmacy();
  const { lang } = useLanguage();

  const [formData, setFormData] = useState({
    name: pharmacyProfile.name || '',
    ownerName: pharmacyProfile.ownerName || '',
    contact: pharmacyProfile.contact || '',
    email: pharmacyProfile.email || '',
    address: pharmacyProfile.address || '',
    city: pharmacyProfile.city || '',
    pincode: pharmacyProfile.pincode || '',
    drugLicenseNumber: pharmacyProfile.drugLicenseNumber || '',
    gstNumber: pharmacyProfile.gstNumber || '',
    pharmacistDetails: pharmacyProfile.pharmacistDetails || '',
    openingClosingTime: pharmacyProfile.openingClosingTime || '24x7 Open',
    deliveryAvailability: pharmacyProfile.deliveryAvailability || 'Express 30-45 Minute Doorstep Home Delivery Available',
  });

  const [uploadedDoc, setUploadedDoc] = useState('Drug_License_Form20B_21B.pdf');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage('');

    setTimeout(() => {
      registerNewPharmacy(formData);
      setSubmitting(false);
      setSuccessMessage(
        lang === 'mr'
          ? 'नवीन मेडिकल स्टोअर नोंदणी यशस्वीरीत्या सेव्ह झाली असून FDA पडताळणी पूर्ण झाली आहे!'
          : 'Pharmacy & Drug License registration successfully submitted and activated!'
      );
    }, 400);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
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
              }}
            >
              MODULE 2
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '२. फार्मसी नोंदणी (Pharmacy Registration)' : '2. Medical Store & Pharmacy Registration'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'नवीन मेडिकल स्टोअरची माहिती भरा, ड्रग लायसन्स कागदपत्रे अपलोड करा आणि FDA पडताळणी पूर्ण करा.'
              : 'Register new medical store, submit drug license certifications, GST credentials, and pharmacist affiliations.'}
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
              License Status
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#047857' }}>
              {pharmacyProfile.verificationBadge}
            </div>
          </div>
        </div>
      </div>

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
          gap: '22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ borderBottom: '1px solid #F3F4F6', paddingBottom: '12px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
            {lang === 'mr' ? 'मेडिकल स्टोअर माहिती व औषध परवाना तपशील' : 'Establishment, Pharmacist & Drug License Credentials'}
          </h2>
          <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '2px 0 0 0' }}>
            All details will be validated against state FDA pharmacy regulatory standards.
          </p>
        </div>

        {/* Row 1: Pharmacy Name & Owner Name */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Pharmacy / Store Name (मेडिकल स्टोअरचे नाव) *
            </label>
            <div style={{ position: 'relative' }}>
              <Building2 size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Sanjivani 24x7 Medico & Super Speciality Pharmacy"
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
              Owner / Proprietor Name (मालकाचे नाव) *
            </label>
            <input
              type="text"
              required
              value={formData.ownerName}
              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              placeholder="e.g. Vinayak Shinde, B.Pharm"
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

        {/* Row 2: Contact & Email */}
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
                placeholder="+91 98220 98765"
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
                placeholder="pharmacy.admin@inocare360.com"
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
              Store Address (दुकान / पत्ता) *
            </label>
            <div style={{ position: 'relative' }}>
              <MapPin size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Shop No. 12-14, Ground Floor, Apollo Medical Complex, FC Road"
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
              placeholder="411005"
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

        {/* Row 4: Drug License & GST Number */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Drug License Number (औषध परवाना क्रमांक - 20B/21B) *
            </label>
            <div style={{ position: 'relative' }}>
              <FileText size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
              <input
                type="text"
                required
                value={formData.drugLicenseNumber}
                onChange={(e) => setFormData({ ...formData, drugLicenseNumber: e.target.value })}
                placeholder="MH-PUN-20B-349021 & 21B-349022"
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
              GST Identification Number (GST क्रमांक) *
            </label>
            <input
              type="text"
              required
              value={formData.gstNumber}
              onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
              placeholder="27AABCS1429B1Z8"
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

        {/* Row 5: Pharmacist Details */}
        <div>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
            Registered Pharmacist Details (अधिकृत फार्मासिस्ट नाव व नोंदणी क्रमांक) *
          </label>
          <input
            type="text"
            required
            value={formData.pharmacistDetails}
            onChange={(e) => setFormData({ ...formData, pharmacistDetails: e.target.value })}
            placeholder="e.g. Priyanka Patil (Registered Pharmacist No. 189422)"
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

        {/* Document Upload Zone */}
        <div>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
            Upload Drug License Certificate (PDF / Scanned Copy):
          </label>
          <div
            style={{
              border: '2px dashed #FDE68A',
              borderRadius: '14px',
              padding: '20px',
              textAlign: 'center',
              backgroundColor: '#FFFBEB',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <FileCheck size={28} color="#D97706" />
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#92400E' }}>
              Attached: {uploadedDoc}
            </div>
            <div style={{ fontSize: '11px', color: '#B45309' }}>
              ✓ FDA Form 20B / 21B Validated • State Pharmacy Council Certificate
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #F3F4F6', paddingTop: '16px' }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#D97706',
              color: '#FFFFFF',
              padding: '11px 24px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)',
            }}
          >
            <ShieldCheck size={18} />
            <span>
              {submitting
                ? 'Saving Registration...'
                : lang === 'mr'
                ? 'फार्मसी नोंदणी पूर्ण करा (Submit)'
                : 'Save & Activate Pharmacy Registration'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
