import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Building2,
  ShieldCheck,
  Save,
  CheckCircle2,
  Clock,
  KeyRound,
  Calendar,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalMyProfile() {
  const { hospitalAdmin, hospitalProfile } = useHospital();

  const [formData, setFormData] = useState({
    name: hospitalAdmin?.name || 'Dr. Arvind Joshi',
    email: hospitalAdmin?.email || 'hospital.admin@inocare360.com',
    phone: hospitalAdmin?.phone || '+91 98220 12345',
    role: hospitalAdmin?.role || 'Medical Superintendent / Hospital Admin',
    department: 'Hospital Administration & Clinical Affairs',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
          }}
        >
          <User size={22} />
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
            My Admin Profile
          </h1>
          <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
            Personal administrative credentials, verified officer identity and access rights
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '10px 16px',
            borderRadius: '8px',
            backgroundColor: '#ECFDF5',
            color: '#059669',
            fontSize: '13px',
            fontWeight: '600',
            border: '1px solid #A7F3D0',
          }}
        >
          <CheckCircle2 size={16} /> Admin Profile Successfully Updated!
        </div>
      )}

      {/* Main Profile Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          padding: '28px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        {/* User Identity Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: '1px solid #F1F5F9', paddingBottom: '24px', marginBottom: '24px' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              fontWeight: '800',
              boxShadow: '0 8px 16px rgba(0, 104, 74, 0.2)',
            }}
          >
            {formData.name.replace('Dr. ', '').slice(0, 2).toUpperCase()}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: '#0F172A' }}>
                {formData.name}
              </h2>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  backgroundColor: '#ECFDF5',
                  color: '#059669',
                  fontSize: '11px',
                  fontWeight: '700',
                }}
              >
                <ShieldCheck size={13} /> Active Admin
              </span>
            </div>

            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748B' }}>
              {formData.role} • <strong>{hospitalProfile.name || 'INOCARE Central'}</strong>
            </p>

            <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#94A3B8', marginTop: '6px' }}>
              <span>Admin ID: <strong>{hospitalAdmin?.id || 'HADM-001'}</strong></span>
              <span>Last Login: <strong>{hospitalAdmin?.lastLogin || 'Today, 09:30 AM'}</strong></span>
            </div>
          </div>
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Official Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Mobile Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Administrative Role
              </label>
              <input
                type="text"
                name="role"
                value={formData.role}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Assigned Hospital Entity
              </label>
              <input
                type="text"
                disabled
                value={`${hospitalProfile.name || 'INOCARE Central Hospital'} (${hospitalProfile.id || 'HOSP-001'})`}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', backgroundColor: '#F8FAFC', color: '#64748B', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button
              type="submit"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#00684A',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '11px 24px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
              }}
            >
              <Save size={16} /> Update Profile Information
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
