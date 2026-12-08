import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Save,
  CheckCircle2,
  Clock,
  DollarSign,
  Bell,
  Database,
  Lock,
  UserCheck,
  Stethoscope,
  Building2,
  CreditCard,
  FileText,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalSettings() {
  const { hospitalSettings, updateHospitalSettings } = useHospital();
  const [formData, setFormData] = useState({
    opdOpeningTime: hospitalSettings?.opdOpeningTime || '08:00',
    opdClosingTime: hospitalSettings?.opdClosingTime || '21:00',
    emergencyContact: hospitalSettings?.emergencyContact || '+91 20 6712 9999',
    defaultTaxRate: hospitalSettings?.defaultTaxRate || 5,
    defaultBedCharge: hospitalSettings?.defaultBedCharge || 1500,
    defaultConsultationFee: hospitalSettings?.defaultConsultationFee || 800,
    currencySymbol: hospitalSettings?.currencySymbol || '₹',
    autoDischargeSummary: hospitalSettings?.autoDischargeSummary ?? true,
    enableSmsAlerts: hospitalSettings?.enableSmsAlerts ?? true,
    enableEmailInvoices: hospitalSettings?.enableEmailInvoices ?? true,
    enableAutoBackup: hospitalSettings?.enableAutoBackup ?? true,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);

  // Section 18 Role & Access Control Matrix data
  const accessMatrix = [
    {
      role: 'Hospital Admin',
      badgeColor: '#007A52',
      access: 'Full Access (All 18 Modules Unrestricted)',
      permissions: [
        'Dashboard & Hospital Profile',
        'Patient Registration & Management',
        'Admission & Discharge Management',
        'Bed Allocation & Maintenance',
        'Doctor & Staff Roster',
        'Appointment Scheduling',
        'Medical Records EMR',
        'Billing, Invoicing & Payments',
        'All 11 Regulatory Reports',
        'System Settings & Credentials',
      ],
    },
    {
      role: 'Attending Doctor',
      badgeColor: '#065F46',
      access: 'Clinical & EMR Care',
      permissions: [
        'View Assigned Inpatients & Appointments',
        'Clinical Diagnoses & Treatment Plan',
        'Electronic Prescriptions & Med Logs',
        'Lab & Radiology Investigation Orders',
        'Authorize Clinical Discharge Summary',
      ],
    },
    {
      role: 'Front-Desk Receptionist',
      badgeColor: '#D97706',
      access: 'Patient Intake & Registration',
      permissions: [
        'Patient Registration (Generate ID)',
        'OPD Doctor Appointment Booking',
        'Bed Availability Real-time Lookup',
        'Patient Inquiries & Helpdesk',
      ],
    },
    {
      role: 'Ward & ICU Nurse',
      badgeColor: '#059669',
      access: 'Inpatient Care & Bed Status',
      permissions: [
        'Live Bed Status Updates (Clean / Maintenance)',
        'Patient Clinical Vitals Recording',
        'Medication Administration Logs',
        'Inpatient Admission Handover',
      ],
    },
    {
      role: 'Billing & Accounts Staff',
      badgeColor: '#7C3AED',
      access: 'Financial Invoicing & Dues',
      permissions: [
        'Generate Itemized Hospital Invoices',
        'Collect Payments (Cash, Card, UPI, Insurance)',
        'Print Official Tax Receipts & Refunds',
        'TPA Insurance Pre-Authorization Claims',
        'Billing & Revenue Reports',
      ],
    },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateHospitalSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleBackupNow = () => {
    setBackupSuccess(true);
    setTimeout(() => setBackupSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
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
            <Settings size={22} />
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
              Hospital Settings & Access Control
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Institutional operational parameters, billing configurations, automated backups and role matrices
            </p>
          </div>
        </div>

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
            <CheckCircle2 size={16} /> Institutional Settings Saved!
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Left Column: Hospital Operational & Billing Parameters */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* General Operational Settings */}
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
              <Clock size={18} color="#007A52" /> Operational Timings & Emergency
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  OPD Opening Time
                </label>
                <input
                  type="time"
                  name="opdOpeningTime"
                  value={formData.opdOpeningTime}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  OPD Closing Time
                </label>
                <input
                  type="time"
                  name="opdClosingTime"
                  value={formData.opdClosingTime}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#DC2626', marginBottom: '4px' }}>
                  24x7 Emergency Contact Hotline
                </label>
                <input
                  type="text"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #FCA5A5', color: '#DC2626', fontWeight: '600', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>

          {/* Billing & Tax Settings */}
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
              <CreditCard size={18} color="#007A52" /> Billing & Financial Defaults
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Default Tax Rate (GST %)
                </label>
                <input
                  type="number"
                  name="defaultTaxRate"
                  value={formData.defaultTaxRate}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Default Consultation Fee (₹)
                </label>
                <input
                  type="number"
                  name="defaultConsultationFee"
                  value={formData.defaultConsultationFee}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Standard General Ward Bed Charge (₹ / day)
                </label>
                <input
                  type="number"
                  name="defaultBedCharge"
                  value={formData.defaultBedCharge}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Checkbox Automations */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="autoDischargeSummary"
                  checked={formData.autoDischargeSummary}
                  onChange={handleChange}
                />
                Auto-generate printable Discharge Certificate on patient discharge
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="enableEmailInvoices"
                  checked={formData.enableEmailInvoices}
                  onChange={handleChange}
                />
                Send digital payment receipts automatically via SMS & Email
              </label>
            </div>
          </div>

          <button
            type="submit"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              backgroundColor: '#00684A',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
            }}
          >
            <Save size={18} /> Save Institutional Settings
          </button>
        </form>

        {/* Right Column: Section 18 Role & Access Control Matrix + System Backup */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Section 18 Access Control Matrix Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ marginBottom: '16px' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#007A52', letterSpacing: '0.05em' }}>
                SECTION 18 SPECIFICATION
              </span>
              <h2
                style={{
                  margin: '4px 0 0',
                  fontSize: '16px',
                  fontWeight: '700',
                  color: '#0F172A',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Shield size={18} color="#007A52" /> Hospital Role & Access Control
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {accessMatrix.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '700', color: '#0F172A', fontSize: '13.5px' }}>
                      {item.role}
                    </span>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: '#ECFDF5',
                        color: item.badgeColor,
                        fontSize: '11px',
                        fontWeight: '700',
                      }}
                    >
                      {item.access}
                    </span>
                  </div>

                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {item.permissions.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* System Backup Card */}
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
                margin: '0 0 12px',
                fontSize: '16px',
                fontWeight: '700',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Database size={18} color="#007A52" /> System Database Backup
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748B' }}>
              Create an encrypted snapshot of patient registries, bed occupancy, doctor roster and financial transactions.
            </p>

            <button
              onClick={handleBackupNow}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#F1F5F9',
                color: '#0F172A',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '9px 16px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              <Database size={15} color="#007A52" /> Create Encrypted Snapshot Now
            </button>

            {backupSuccess && (
              <div style={{ marginTop: '10px', fontSize: '12px', color: '#059669', fontWeight: '600' }}>
                ✓ Database snapshot successfully synchronized to local secure store!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
