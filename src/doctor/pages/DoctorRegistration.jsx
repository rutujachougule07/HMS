import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  UserPlus,
  Stethoscope,
  ShieldCheck,
  Award,
  DollarSign,
  Phone,
  Mail,
  Building2,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function DoctorRegistration() {
  const { registerDoctor } = useDoctor();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: 'Dr. Rahul Patil',
    title: 'MD, DM (Cardiology)',
    specialty: 'Cardiology',
    qualification: 'MBBS, MD (Medicine), DM (Cardiology), FACC',
    experience: '12',
    registrationNumber: 'MMC-2014-98421',
    email: 'dr.rahul@inocare.com',
    password: 'Doctor@2026',
    phone: '+91 98220 54321',
    fee: '100',
    hospital: 'INOCARE Cardiology & Heart Institute, Wing B',
    address: 'Room 302, 3rd Floor, Cardiovascular Block',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.',
  });

  const [submittedDoctor, setSubmittedDoctor] = useState(null);
  const [liveApproved, setLiveApproved] = useState(false);

  // Poll or check if the submitted doctor gets approved by Super Admin
  useEffect(() => {
    if (!submittedDoctor) return;

    const checkApproval = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_doctors');
        if (saved) {
          const list = JSON.parse(saved);
          const found = list.find((d) => d.id === submittedDoctor.id || d.email === submittedDoctor.email);
          if (found && found.approvalStatus === 'Approved') {
            setLiveApproved(true);
          }
        }
      } catch {}
    };

    checkApproval();
    const timer = setInterval(checkApproval, 2000);
    const handleUpdate = () => checkApproval();
    window.addEventListener('inocare_doctors_updated', handleUpdate);

    return () => {
      clearInterval(timer);
      window.removeEventListener('inocare_doctors_updated', handleUpdate);
    };
  }, [submittedDoctor]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newDoc = registerDoctor(formData);
    setSubmittedDoctor(newDoc);
    setLiveApproved(false);
  };

  const handleFillDemoRahul = () => {
    setFormData({
      name: 'Dr. Rahul Patil',
      title: 'MD, DM (Cardiology)',
      specialty: 'Cardiology',
      qualification: 'MBBS, MD (Medicine), DM (Cardiology), FACC',
      experience: '12',
      registrationNumber: 'MMC-2014-98421',
      email: 'dr.rahul@inocare.com',
      password: 'Doctor@2026',
      phone: '+91 98220 54321',
      fee: '100',
      hospital: 'INOCARE Cardiology & Heart Institute, Wing B',
      address: 'Room 302, 3rd Floor, Cardiovascular Block',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      bio: 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.',
    });
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', padding: '40px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '28px',
          maxWidth: '820px',
          width: '100%',
          border: '1.5px solid #E2E8F0',
          boxShadow: '0 20px 60px rgba(15, 23, 42, 0.08)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #065F46 0%, #047857 50%, #0D47A1 100%)',
            padding: '36px 40px',
            color: '#FFFFFF',
            position: 'relative',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '999px', backgroundColor: 'rgba(255, 255, 255, 0.15)', fontSize: '11px', fontWeight: 800, marginBottom: '10px' }}>
            <ShieldCheck size={13} />
            <span>ACCREDITED MEDICAL PRACTITIONER ONBOARDING</span>
          </div>

          <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>
            Doctor Registration &amp; Credential Verification
          </h1>
          <p style={{ margin: 0, fontSize: '13.5px', opacity: 0.9, lineHeight: 1.5, maxWidth: '640px' }}>
            Step 1 of the Doctor Management Workflow: Submit your medical registration, qualifications, and consulting fees for administrative review.
          </p>
        </div>

        {/* Success / Status View */}
        {submittedDoctor ? (
          <div style={{ padding: '48px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '22px' }}>
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                backgroundColor: liveApproved ? '#ECFDF5' : '#FEF3C7',
                color: liveApproved ? '#059669' : '#D97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: liveApproved ? '3px solid #A7F3D0' : '3px solid #FDE68A',
                boxShadow: liveApproved
                  ? '0 8px 24px rgba(16, 185, 129, 0.2)'
                  : '0 8px 24px rgba(217, 119, 6, 0.2)',
                transition: 'all 0.3s ease',
              }}
            >
              {liveApproved ? <CheckCircle2 size={42} /> : <AlertCircle size={40} />}
            </div>

            <div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '4px 14px',
                  borderRadius: '999px',
                  backgroundColor: liveApproved ? '#DCFCE7' : '#FEF3C7',
                  color: liveApproved ? '#15803D' : '#92400E',
                  letterSpacing: '0.4px',
                }}
              >
                {liveApproved ? 'STATUS: APPROVED & ACTIVATED BY SUPER ADMIN' : 'STATUS: PENDING SUPER ADMIN APPROVAL'}
              </span>

              <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', margin: '14px 0 8px 0' }}>
                {liveApproved
                  ? 'Account Approved & Activated!'
                  : 'Registration Request Sent to Super Admin!'}
              </h2>

              <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
                {liveApproved ? (
                  <>
                    Congratulations <strong>{submittedDoctor.name}</strong>! Your medical registration credentials have been verified and approved by the Super Admin. Your account is now fully active.
                  </>
                ) : (
                  <>
                    Thank you, <strong>{submittedDoctor.name}</strong>. Your application with Medical Council Registration Number <strong>{submittedDoctor.registrationNumber}</strong> has been logged and sent to the <strong>Super Admin</strong> for verification. As per healthcare regulations, your account will be activated once the Super Admin reviews and approves your request.
                  </>
                )}
              </p>
            </div>

            {/* Credential Card */}
            <div
              style={{
                width: '100%',
                maxWidth: '620px',
                backgroundColor: '#F8FAFC',
                border: '1.5px solid #E2E8F0',
                borderRadius: '16px',
                padding: '16px 20px',
                textAlign: 'left',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                fontSize: '13px',
              }}
            >
              <div>
                <span style={{ color: '#64748B', fontSize: '11.5px', display: 'block', fontWeight: 600 }}>Physician Name</span>
                <strong style={{ color: '#0F172A' }}>{submittedDoctor.name}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '11.5px', display: 'block', fontWeight: 600 }}>Medical Registration No.</span>
                <strong style={{ color: '#0F172A' }}>{submittedDoctor.registrationNumber}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '11.5px', display: 'block', fontWeight: 600 }}>Medical Specialization</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>{submittedDoctor.specialty}</span>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '11.5px', display: 'block', fontWeight: 600 }}>Login Email</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>{submittedDoctor.email}</span>
              </div>
            </div>

            {/* Guidance Alert Banner */}
            {!liveApproved && (
              <div
                style={{
                  width: '100%',
                  maxWidth: '620px',
                  padding: '12px 18px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFBEB',
                  border: '1.5px solid #FCD34D',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                }}
              >
                <AlertCircle size={18} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '12.5px', color: '#92400E', lineHeight: 1.5 }}>
                  <strong>Important:</strong> You cannot log in or access the Doctor Portal until the Super Admin approves your registration. Once approved, you can log in with your email <strong>({submittedDoctor.email})</strong>.
                </div>
              </div>
            )}

            {/* Quick Workflow Boxes */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '16px',
                width: '100%',
                maxWidth: '620px',
                marginTop: '4px',
              }}
            >
              {/* Super Admin Approval Box */}
              <Link
                to="/superadmin/doctors"
                style={{
                  padding: '18px',
                  borderRadius: '16px',
                  backgroundColor: '#F0FDF4',
                  border: '1.5px solid #86EFAC',
                  textDecoration: 'none',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  transition: 'transform 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#059669', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <ShieldCheck size={14} />
                  <span>SUPER ADMIN REVIEW</span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 850, color: '#0F172A' }}>Open Super Admin Console</div>
                <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>
                  Switch to Super Admin to view this pending request and click "Approve".
                </div>
              </Link>

              {/* Login Link Box */}
              <Link
                to="/login?role=doctor"
                style={{
                  padding: '18px',
                  borderRadius: '16px',
                  backgroundColor: '#EFF6FF',
                  border: '1.5px solid #93C5FD',
                  textDecoration: 'none',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  transition: 'transform 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#2563EB', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <UserPlus size={14} />
                  <span>DOCTOR PORTAL LOGIN</span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 850, color: '#0F172A' }}>Proceed to Doctor Login</div>
                <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>
                  {liveApproved ? 'Account approved! Click to log in now.' : 'Login will unlock automatically once approved.'}
                </div>
              </Link>
            </div>

            {/* Primary Action Button */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
              {liveApproved ? (
                <button
                  type="button"
                  onClick={() => navigate('/login?role=doctor')}
                  style={{
                    padding: '12px 28px',
                    borderRadius: '12px',
                    backgroundColor: '#059669',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    boxShadow: '0 6px 18px rgba(5, 150, 105, 0.25)',
                  }}
                >
                  <span>Log In to Doctor Dashboard Now</span>
                  <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const saved = localStorage.getItem('inocare_admin_doctors');
                      if (saved) {
                        const list = JSON.parse(saved);
                        const found = list.find((d) => d.id === submittedDoctor.id || d.email === submittedDoctor.email);
                        if (found && found.approvalStatus === 'Approved') {
                          setLiveApproved(true);
                          return;
                        }
                      }
                    } catch {}
                    alert('Status: Pending Super Admin Approval.\n\nPlease open the Super Admin Console (/superadmin/doctors) to approve Dr. ' + submittedDoctor.name + '\'s registration.');
                  }}
                  style={{
                    padding: '11px 22px',
                    borderRadius: '12px',
                    backgroundColor: '#F1F5F9',
                    color: '#334155',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                  }}
                >
                  <Sparkles size={14} color="#D97706" />
                  <span>Check Approval Status (Live)</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Registration Form */
          <form onSubmit={handleSubmit} style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Quick Demo Pre-fill button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderRadius: '12px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
              <div style={{ fontSize: '13px', color: '#065F46', fontWeight: 700 }}>
                💡 Testing Workflow? Auto-fill with <strong>Dr. Rahul Patil (Cardiologist)</strong> sample profile.
              </div>
              <button
                type="button"
                onClick={handleFillDemoRahul}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Pre-Fill Demo Data
              </button>
            </div>

            {/* Row 1: Name & Specialization */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Doctor Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dr. Rahul Patil"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Medical Specialization *
                </label>
                <select
                  value={formData.specialty}
                  onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                >
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="Gynecology">Gynecology</option>
                </select>
              </div>
            </div>

            {/* Row 2: Email & Phone */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Email Address (Login ID) *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="dr.rahul@inocare.com"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Account Password *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Doctor@2026"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Row 2b: Phone */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                Mobile Number *
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98220 54321"
                required
                style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Row 3: Qualifications & Experience */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Qualifications / Degrees *
                </label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="MBBS, MD, DM, FACC"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Years of Experience *
                </label>
                <input
                  type="number"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  placeholder="12"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Row 4: Medical Registration Number & Consultation Fee */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Medical Council Registration Number *
                </label>
                <input
                  type="text"
                  value={formData.registrationNumber}
                  onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  placeholder="e.g. MMC-2014-98421"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Consultation Fee ($ or ₹) *
                </label>
                <input
                  type="number"
                  value={formData.fee}
                  onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                  placeholder="100"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Row 5: Hospital / Clinic & Profile Photo URL */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Hospital / Clinic Affiliation *
                </label>
                <input
                  type="text"
                  value={formData.hospital}
                  onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                  placeholder="INOCARE Cardiology & Heart Institute"
                  required
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Profile Photo URL
                </label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://..."
                  style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Professional Bio */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                Professional Clinical Summary
              </label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #F1F5F9' }}>
              <Link to="/login" style={{ fontSize: '13px', color: '#64748B', fontWeight: 700, textDecoration: 'none' }}>
                ← Back to Login
              </Link>

              <button
                type="submit"
                style={{
                  padding: '13px 32px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 850,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 6px 18px rgba(16, 185, 129, 0.3)',
                }}
              >
                <UserPlus size={16} />
                <span>Submit Doctor Registration</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
