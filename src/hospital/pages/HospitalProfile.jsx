import React, { useState } from 'react';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  Bed,
  Activity,
  HeartPulse,
  Save,
  CheckCircle2,
  Edit3,
  Stethoscope,
  Ambulance,
  FlaskConical,
  Pill,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalProfile() {
  const { hospitalProfile, hospitalAdmin, updateHospitalProfile } = useHospital();
  const [formData, setFormData] = useState({
    ...hospitalProfile,
    ownerName:
      hospitalProfile?.ownerName ||
      hospitalProfile?.adminName ||
      hospitalAdmin?.fullName ||
      '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFacilityToggle = (facilityKey) => {
    if (!isEditing) return;
    setFormData((prev) => ({
      ...prev,
      facilities: {
        ...prev.facilities,
        [facilityKey]: !prev.facilities?.[facilityKey],
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateHospitalProfile(formData);
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <Building2 size={22} />
            </div>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: '24px',
                  fontWeight: '700',
                  color: '#0F172A',
                  letterSpacing: '-0.02em',
                }}
              >
                Hospital Profile
              </h1>
              <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
                Manage institutional credentials, accreditation, clinical facilities and emergency contacts
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {savedSuccess && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                backgroundColor: '#ECFDF5',
                color: '#059669',
                fontSize: '13px',
                fontWeight: '600',
                border: '1px solid #A7F3D0',
              }}
            >
              <CheckCircle2 size={16} /> Profile Updated Successfully!
            </div>
          )}

          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#00684A',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0, 104, 74, 0.25)',
              }}
            >
              <Edit3 size={16} /> Edit Profile
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setFormData({ ...hospitalProfile });
                  setIsEditing(false);
                }}
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#F1F5F9',
                  color: '#475569',
                  border: '1px solid #CBD5E1',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                }}
              >
                <Save size={16} /> Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Profile Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
        {/* Left Column: Form Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* General Information Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <h2
              style={{
                margin: '0 0 16px',
                fontSize: '16px',
                fontWeight: '700',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Building2 size={18} color="#007A52" /> Basic Institutional Information
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Hospital Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Hospital Registration No / License *
                </label>
                <input
                  type="text"
                  name="registrationNumber"
                  value={formData.registrationNumber || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Hospital Owner / Director Name
                </label>
                <input
                  type="text"
                  name="ownerName"
                  value={formData.ownerName || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="e.g. Dr. Rajesh Deshmukh"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Accreditation & Quality Standards
                </label>
                <input
                  type="text"
                  name="accreditation"
                  value={formData.accreditation || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="e.g. NABH Certified, JCI International, NABL"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Hospital Type / Category
                </label>
                <select
                  name="category"
                  value={formData.category || 'Super-Specialty Tertiary Care'}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="Super-Specialty Tertiary Care">Super-Specialty Tertiary Care</option>
                  <option value="Multi-Specialty Hospital">Multi-Specialty Hospital</option>
                  <option value="General Hospital">General Hospital</option>
                  <option value="Trauma & Emergency Care Center">Trauma & Emergency Care Center</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Institutional Mission & Description
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description || ''}
                onChange={handleChange}
                disabled={!isEditing}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '14px',
                  color: '#0F172A',
                  backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                  outline: 'none',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Contact & Location Details */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <h2
              style={{
                margin: '0 0 16px',
                fontSize: '16px',
                fontWeight: '700',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <MapPin size={18} color="#007A52" /> Contact Information & Location
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Official Contact Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Phone / Reception Desk *
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#DC2626', marginBottom: '6px' }}>
                  Emergency Helpline (24x7) *
                </label>
                <input
                  type="text"
                  name="emergencyHotline"
                  value={formData.emergencyHotline || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #FCA5A5',
                    fontSize: '14px',
                    color: '#DC2626',
                    fontWeight: '600',
                    backgroundColor: isEditing ? '#FEF2F2' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Hospital Website
                </label>
                <input
                  type="text"
                  name="website"
                  value={formData.website || 'https://central.inocare360.com'}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Street Address & Campus Area
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  City / District
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  State & Pincode
                </label>
                <input
                  type="text"
                  name="state"
                  value={`${formData.state || ''} - ${formData.pincode || ''}`}
                  onChange={(e) => {
                    const [st, pin] = e.target.value.split('-');
                    setFormData((p) => ({ ...p, state: st?.trim() || '', pincode: pin?.trim() || '' }));
                  }}
                  disabled={!isEditing}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: isEditing ? '#FFFFFF' : '#F8FAFC',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Clinical Facilities Checkbox Matrix */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <h2
              style={{
                margin: '0 0 16px',
                fontSize: '16px',
                fontWeight: '700',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <HeartPulse size={18} color="#007A52" /> 24x7 Clinical Facilities & Services
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '12px',
              }}
            >
              {[
                { key: 'emergency24x7', label: '24x7 Emergency Trauma Unit', icon: Ambulance },
                { key: 'icuFacility', label: 'Advanced Multi-Bed ICU / NICU', icon: Activity },
                { key: 'bloodBank', label: 'Approved Blood Bank & Plasma Unit', icon: HeartPulse },
                { key: 'pharmacy24x7', label: '24x7 In-Hospital Pharmacy', icon: Pill },
                { key: 'radiologyImaging', label: 'MRI / CT Scan / Cath Lab', icon: FlaskConical },
                { key: 'ambulanceService', label: 'GPS Advanced Cardiac Ambulances', icon: Ambulance },
                { key: 'pathologyLab', label: 'Automated Pathology Laboratory', icon: FlaskConical },
                { key: 'telemedicine', label: 'Telemedicine & Virtual OPD', icon: Stethoscope },
              ].map(({ key, label, icon: Icon }) => {
                const isChecked = !!formData.facilities?.[key];
                return (
                  <div
                    key={key}
                    onClick={() => handleFacilityToggle(key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: `1.5px solid ${isChecked ? '#007A52' : '#E2E8F0'}`,
                      backgroundColor: isChecked ? '#ECFDF5' : '#F8FAFC',
                      cursor: isEditing ? 'pointer' : 'default',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Icon size={18} color={isChecked ? '#007A52' : '#94A3B8'} />
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: isChecked ? '#004D34' : '#64748B',
                      }}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Stats & Institutional Credentials Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Institutional Badge Card */}
          <div
            style={{
              backgroundColor: '#00684A',
              color: '#FFFFFF',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 10px 25px -5px rgba(0, 104, 74, 0.3)',
              backgroundImage: 'radial-gradient(circle at 100% 0%, #007A52 0%, #004D34 70%)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Award size={26} color="#FDE047" />
              </div>
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    fontSize: '11px',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                  }}
                >
                  VERIFIED HOSPITAL
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: '700' }}>
                  {formData.name || 'INOCARE Central'}
                </h3>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '8px' }}>
                <span style={{ color: '#A7F3D0' }}>Hospital ID</span>
                <span style={{ fontWeight: '600' }}>{formData.id || 'HOSP-001'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '8px' }}>
                <span style={{ color: '#A7F3D0' }}>Status</span>
                <span style={{ fontWeight: '700', color: '#86EFAC' }}>● Active & Certified</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '8px' }}>
                <span style={{ color: '#A7F3D0' }}>Total Bed Capacity</span>
                <span style={{ fontWeight: '700' }}>{formData.totalBeds || 120} Beds</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A7F3D0' }}>OPD Timings</span>
                <span style={{ fontWeight: '600' }}>{formData.opdTimings || '8:00 AM - 9:00 PM'}</span>
              </div>
            </div>
          </div>

          {/* Department Coverage List */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: '700', color: '#0F172A' }}>
              Clinical Departments
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(
                formData.departments || [
                  'Cardiology',
                  'Neurology',
                  'Orthopedics',
                  'Pediatrics',
                  'Oncology',
                  'General Surgery',
                  'Emergency Trauma',
                  'Obstetrics & Gynecology',
                ]
              ).map((dept) => (
                <span
                  key={dept}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    backgroundColor: '#F1F5F9',
                    color: '#334155',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  {dept}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
