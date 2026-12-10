import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { AUTH_LOCALIZATION } from '../utils/publicPageLocalization';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Calendar,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Stethoscope,
  Building2,
  FlaskConical,
  Pill,
  Bed,
  MapPin,
  Clock,
  AlertCircle,
  Award,
} from 'lucide-react';

const REGISTER_ROLES = [
  {
    id: 'patient',
    label: 'Patient',
    marathiLabel: 'रुग्ण',
    icon: User,
    color: '#0D47A1',
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    title: 'Patient Account',
    desc: 'Access personal health records, visits & prescriptions',
  },
  {
    id: 'doctor',
    label: 'Doctor',
    marathiLabel: 'डॉक्टर',
    icon: Stethoscope,
    color: '#059669',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    title: 'Doctor Portal Account',
    desc: 'Appointments, Patients, Medical History & Prescriptions',
  },
  {
    id: 'hospital_admin',
    label: 'Hospital',
    marathiLabel: 'हॉस्पिटल',
    icon: Building2,
    color: '#0284C7',
    bgColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    title: 'Hospital Admin Account',
    desc: 'Hospital facilities, inpatient admissions, beds & doctors',
  },
  {
    id: 'lab_admin',
    label: 'Lab',
    marathiLabel: 'लॅब',
    icon: FlaskConical,
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    title: 'Diagnostic Lab Account',
    desc: 'NABL diagnostic tests, sample processing & reports',
  },
  {
    id: 'pharmacy_admin',
    label: 'Pharmacy',
    marathiLabel: 'फार्मसी',
    icon: Pill,
    color: '#D97706',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
    title: 'Pharmacy Admin Account',
    desc: 'Dispensing e-prescriptions, medicine formulary & stock',
  },
];

export default function Register() {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useData();

  // Detect role from navigation state or URL query param (?role=doctor, etc.)
  const queryParams = new URLSearchParams(location.search);
  const paramRole = queryParams.get('role');

  const getInitialRole = () => {
    const rawRole = location.state?.role || paramRole;
    if (rawRole === 'doctor') return 'doctor';
    if (rawRole === 'hospital' || rawRole === 'hospital_admin') return 'hospital_admin';
    if (rawRole === 'lab' || rawRole === 'lab_admin') return 'lab_admin';
    if (rawRole === 'pharmacy' || rawRole === 'pharmacy_admin') return 'pharmacy_admin';
    return 'patient';
  };

  const [formData, setFormData] = useState({
    fullName: '',
    hospitalName: '',
    labName: '',
    registrationNumber: '',
    hospitalType: 'Multi-Specialty Hospital',
    totalBeds: '150',
    city: 'Pune',
    address: '',
    emergencyAvailable: true,
    email: location.state?.email || '',
    phone: '',
    dob: '',
    gender: 'Male',
    bloodGroup: 'O+',
    role: getInitialRole(),
    password: '',
    confirmPassword: '',
    agreeTerms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFillDemoHospital = () => {
    setFormData((prev) => ({
      ...prev,
      role: 'hospital_admin',
      hospitalName: 'Apex LifeCare Multi-Specialty Hospital',
      fullName: 'Dr. Vikram Malhotra',
      email: 'admin@apexlifecare.com',
      phone: '+91 20 8899 4411',
      registrationNumber: 'HOSP-MH-2026-8812',
      hospitalType: 'Super-Specialty Tertiary Care Hospital',
      totalBeds: '220',
      city: 'Pune',
      address: '42, Health City Avenue, Senapati Bapat Road',
      emergencyAvailable: true,
      password: 'Hospital@2026',
      confirmPassword: 'Hospital@2026',
      agreeTerms: true,
    }));
    setError('');
  };

  // Sync role and pre-filled email from login or URL
  useEffect(() => {
    const rawRole = location.state?.role || paramRole;
    if (rawRole) {
      const normalizedRole =
        rawRole === 'doctor'
          ? 'doctor'
          : rawRole === 'hospital' || rawRole === 'hospital_admin'
          ? 'hospital_admin'
          : rawRole === 'lab' || rawRole === 'lab_admin'
          ? 'lab_admin'
          : rawRole === 'pharmacy' || rawRole === 'pharmacy_admin'
          ? 'pharmacy_admin'
          : 'patient';
      setFormData((prev) => ({
        ...prev,
        role: normalizedRole,
        ...(location.state?.email ? { email: location.state.email } : {}),
      }));
    } else if (location.state?.email) {
      setFormData((prev) => ({ ...prev, email: location.state.email }));
    }
  }, [paramRole, location.state]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRoleSelect = (roleId) => {
    setFormData((prev) => ({ ...prev, role: roleId }));
    setError('');
  };

  const rawRoleObj = REGISTER_ROLES.find((r) => r.id === formData.role) || REGISTER_ROLES[0];
  const regAuthLoc = lang !== 'en' ? AUTH_LOCALIZATION[lang] : null;
  const currentRoleObj = regAuthLoc?.registerRoles?.[rawRoleObj.id]
    ? { ...rawRoleObj, ...regAuthLoc.registerRoles[rawRoleObj.id] }
    : rawRoleObj;
  const isHospitalRole = formData.role === 'hospital_admin';
  const isLabRole = formData.role === 'lab_admin';
  const isPharmacyRole = formData.role === 'pharmacy_admin';

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Form validations
    if (isHospitalRole) {
      if (!formData.hospitalName?.trim()) {
        setError('Please provide the official Hospital Facility Name.');
        return;
      }
      if (!formData.fullName.trim()) {
        setError('Please provide the Authorized Hospital Administrator or Medical Director name.');
        return;
      }
    } else if (isLabRole) {
      if (!formData.labName?.trim()) {
        setError('Please provide the official Diagnostic Lab / Centre name.');
        return;
      }
      if (!formData.fullName.trim()) {
        setError('Please provide the Lab Owner / Administrator name.');
        return;
      }
    } else if (isPharmacyRole) {
      if (!formData.pharmacyName?.trim() && !formData.hospitalName?.trim() && !formData.fullName?.trim()) {
        setError('Please provide the official Pharmacy / Medical Store name.');
        return;
      }
      if (!formData.fullName.trim()) {
        setError('Please provide the Registered Pharmacist / In-Charge name.');
        return;
      }
    } else {
      if (!formData.fullName.trim()) {
        setError('Please provide your full legal name.');
        return;
      }
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!formData.phone.trim()) {
      setError('Please enter a valid mobile / contact helpline number.');
      return;
    }
    if (!isHospitalRole && !isLabRole && !isPharmacyRole && !formData.dob) {
      setError('Please select your Date of Birth.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please verify your passwords.');
      return;
    }
    if (!formData.agreeTerms) {
      setError('Please agree to the INOCARE 360 Terms & Conditions and Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      const chosenRole = formData.role;
      if (chosenRole === 'hospital_admin') {
        showToast('Hospital registration submitted! Awaiting Super Admin review & approval.', 'success');
        navigate('/login?role=hospital', {
          replace: true,
          state: {
            email: formData.email,
            registeredSuccess: true,
            pendingApproval: true,
            hospitalName: formData.hospitalName,
            role: 'hospital',
          },
        });
      } else if (chosenRole === 'lab_admin') {
        showToast('Lab registration submitted! Awaiting administrator review & approval.', 'success');
        navigate('/login?role=lab', {
          replace: true,
          state: {
            email: formData.email,
            registeredSuccess: true,
            pendingApproval: true,
            labName: formData.labName || formData.fullName,
            role: 'lab',
          },
        });
      } else if (chosenRole === 'pharmacy_admin') {
        showToast('Pharmacy registration submitted! Awaiting administrator review & approval.', 'success');
        navigate('/login?role=pharmacy', {
          replace: true,
          state: {
            email: formData.email,
            registeredSuccess: true,
            pendingApproval: true,
            pharmacyName: formData.pharmacyName || formData.fullName,
            role: 'pharmacy',
          },
        });
      } else {
        showToast(`Account registered successfully as ${currentRoleObj.label}! Please sign in.`, 'success');
        navigate('/login', {
          replace: true,
          state: {
            email: formData.email,
            registeredSuccess: true,
            role: chosenRole === 'lab_admin' ? 'lab' : chosenRole === 'pharmacy_admin' ? 'pharmacy' : chosenRole,
          },
        });
      }
    } catch (err) {
      setError(err?.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F8FAFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: '720px', width: '100%', margin: '0 auto' }}>
        {/* Registration Card */}
        <div className="card" style={{ padding: '36px 40px', borderRadius: '24px' }}>
          {/* Brand Logo Inside the Card */}
          <div style={{ textAlign: 'center', marginBottom: '18px' }}>
            <Link
              to="/"
              title="Return to INOCARE 360 Home"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Logo size={65} />
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1E293B', marginBottom: '6px' }}>
              {lang !== 'en' ? currentRoleObj.title : `Create Your ${currentRoleObj.label} Account`}
            </h1>
            <p style={{ fontSize: '14px', color: '#64748B' }}>
              {currentRoleObj.desc}
            </p>
          </div>

          {error && (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: '#FEE2E2',
                color: '#B91C1C',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 500,
                marginBottom: '20px',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleRegister}>
            {isHospitalRole && (
              <div
                style={{
                  backgroundColor: '#F0F9FF',
                  border: '1.5px solid #BAE6FD',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <ShieldCheck size={24} color="#0284C7" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ flex: 1, fontSize: '13px', color: '#0369A1', lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 800, fontSize: '14px', marginBottom: '4px', color: '#0C4A6E' }}>
                    {regAuthLoc?.registerUi?.approvalRequired || 'Super Admin Approval Required'}
                  </div>
                  {regAuthLoc?.registerUi?.approvalDesc || (
                    <>
                      When your hospital registers, the request is sent directly to the <strong>Super Admin Panel</strong> for approval. Once approved by the Super Admin, your account will be activated and you can log in to open your hospital dashboard.
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleFillDemoHospital}
                  style={{
                    backgroundColor: '#0284C7',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                  title="Auto-fill sample hospital data for testing"
                >
                  <Sparkles size={14} /> {regAuthLoc?.registerUi?.fillDemo || 'Fill Demo Hospital'}
                </button>
              </div>
            )}

            {isHospitalRole ? (
              <>
                {/* Hospital Facility Name & Administrator Full Name */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Hospital Facility Name *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="hospitalName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Apollo LifeCare Multi-Specialty Hospital"
                        value={formData.hospitalName}
                        onChange={handleChange}
                        required
                      />
                      <Building2 size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Administrator / Medical Director Name *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="fullName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Dr. Vikram Malhotra"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                      <User size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>

                {/* Email Address & Phone Number */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Official Hospital Email *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="email"
                        name="email"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="admin@hospital.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <Mail size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Helpline / Contact Phone *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="tel"
                        name="phone"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="+91 20 6799 4400"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                      <Phone size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>

                {/* License Number & Hospital Type */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Registration / License Number</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="registrationNumber"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. HOSP-MH-2026-9041"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                      />
                      <ShieldCheck size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Hospital Classification / Type</label>
                    <select
                      name="hospitalType"
                      className="form-input"
                      value={formData.hospitalType}
                      onChange={handleChange}
                    >
                      <option value="Multi-Specialty Hospital">Multi-Specialty Hospital</option>
                      <option value="Super-Specialty Tertiary Care Hospital">Super-Specialty Tertiary Care Hospital</option>
                      <option value="General Hospital">General Hospital</option>
                      <option value="Children & Maternity Hospital">Children & Maternity Hospital</option>
                      <option value="Trauma & Emergency Care Center">Trauma & Emergency Care Center</option>
                      <option value="Cardiac & Vascular Institute">Cardiac & Vascular Institute</option>
                      <option value="Cancer Care & Oncology Pavilion">Cancer Care & Oncology Pavilion</option>
                    </select>
                  </div>
                </div>

                {/* Bed Capacity & City */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Total Bed Capacity *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="number"
                        name="totalBeds"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. 150"
                        value={formData.totalBeds}
                        onChange={handleChange}
                        min="10"
                        max="2000"
                        required
                      />
                      <Bed size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">City / Location *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="city"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Pune, Mumbai, Delhi"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                      <MapPin size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>

                {/* Facility Address */}
                <div className="form-group">
                  <label className="form-label">Hospital Campus Address</label>
                  <input
                    type="text"
                    name="address"
                    className="form-input"
                    placeholder="e.g. 450 Health Pavilion Boulevard, Senapati Bapat Road"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                {/* Emergency 24/7 Option */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '16px',
                    padding: '10px 14px',
                    backgroundColor: '#F8FAFC',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <input
                    type="checkbox"
                    id="emergencyAvailable"
                    name="emergencyAvailable"
                    checked={formData.emergencyAvailable}
                    onChange={handleChange}
                    style={{ accentColor: '#0284C7', cursor: 'pointer' }}
                  />
                  <label htmlFor="emergencyAvailable" style={{ fontSize: '13px', color: '#1E293B', fontWeight: 600, cursor: 'pointer' }}>
                    24/7 Emergency & Critical Trauma Center Available on Campus
                  </label>
                </div>
              </>
            ) : isLabRole ? (
              <>
                {/* Lab Name & Owner Name */}
                <div style={{ marginBottom: '12px', padding: '12px 16px', backgroundColor: '#F5F3FF', border: '1.5px solid #DDD6FE', borderRadius: '12px', fontSize: '13px', color: '#6D28D9', fontWeight: 500 }}>
                  <FlaskConical size={15} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Your lab registration will be sent to the administrator for review. You can log in once your account is approved.
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Diagnostic Lab / Centre Name *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="labName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. LifeCare Diagnostic & Pathology Centre"
                        value={formData.labName}
                        onChange={handleChange}
                        required
                      />
                      <FlaskConical size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Owner / Administrator Name *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="fullName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Dr. Anjali Mehta"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                      <User size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Official Lab Email *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="email"
                        name="email"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="lab@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <Mail size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact / Helpline Number *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="tel"
                        name="phone"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                      <Phone size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Registration / License Number</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="registrationNumber"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. NABL-REG-2024-1234"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                      />
                      <Award size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">City / Location *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="city"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Mumbai"
                        value={formData.city}
                        onChange={handleChange}
                      />
                      <MapPin size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>
              </>
            ) : isPharmacyRole ? (
              <>
                {/* Pharmacy Name & Pharmacist In-Charge Name */}
                <div style={{ marginBottom: '12px', padding: '12px 16px', backgroundColor: '#FFFBEB', border: '1.5px solid #FDE68A', borderRadius: '12px', fontSize: '13px', color: '#B45309', fontWeight: 500 }}>
                  <Pill size={15} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Your pharmacy registration will be sent to the administrator for review. You can log in once your account is approved.
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Pharmacy / Medical Store Name *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="pharmacyName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Apollo Care Medical & Dispensary"
                        value={formData.pharmacyName || ''}
                        onChange={handleChange}
                        required
                      />
                      <Pill size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pharmacist In-Charge / Owner Name *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="fullName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Priya Narayanan, PharmD"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                      <User size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Official Pharmacy Email *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="email"
                        name="email"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="pharmacy@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <Mail size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact / Helpline Number *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="tel"
                        name="phone"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                      <Phone size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">FDA Drug License / Reg Number</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="registrationNumber"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. FDA-MH-20B-9912"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                      />
                      <Award size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">City / Location *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="city"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="e.g. Pune"
                        value={formData.city}
                        onChange={handleChange}
                      />
                      <MapPin size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Full Name & Email */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">{t.fullNameInput || 'Full Name'} *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="fullName"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder={formData.role === 'doctor' ? 'e.g. Dr. Sarah Jenkins' : 'e.g. Johnathan Doe'}
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                      <User size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.emailAddress || 'Email Address'} *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="email"
                        name="email"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="user@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <Mail size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>

                {/* Mobile Number & Date of Birth */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">{t.phoneNumber || 'Mobile Number'} *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="tel"
                        name="phone"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        placeholder="+1 (555) 234-5678"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                      <Phone size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.dobInput || 'Date of Birth'} *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="date"
                        name="dob"
                        className="form-input"
                        style={{ paddingLeft: '40px' }}
                        value={formData.dob}
                        onChange={handleChange}
                        required
                      />
                      <Calendar size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                    </div>
                  </div>
                </div>

                {/* Gender and Blood Group */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">{t.genderSelect || 'Gender'}</label>
                    <select
                      name="gender"
                      className="form-input"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <option value="Male">{t.genderMale || 'Male'}</option>
                      <option value="Female">{t.genderFemale || 'Female'}</option>
                      <option value="Other">{t.genderOther || 'Other'}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Blood Group / रक्तगट</label>
                    <select
                      name="bloodGroup"
                      className="form-input"
                      value={formData.bloodGroup || 'O+'}
                      onChange={handleChange}
                    >
                      <option value="A+">A+ Positive</option>
                      <option value="A-">A- Negative</option>
                      <option value="B+">B+ Positive</option>
                      <option value="B-">B- Negative</option>
                      <option value="O+">O+ Positive</option>
                      <option value="O-">O- Negative</option>
                      <option value="AB+">AB+ Positive</option>
                      <option value="AB-">AB- Negative</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Password & Confirm Password */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">{t.passwordInput || 'Password'} *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="form-input"
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <Lock size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '12px',
                      background: 'none',
                      border: 'none',
                      color: '#94A3B8',
                      cursor: 'pointer',
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t.confirmPasswordInput || 'Confirm Password'} *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    className="form-input"
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  <Lock size={18} color="#94A3B8" style={{ position: 'absolute', left: '13px', top: '13px' }} />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '12px',
                      background: 'none',
                      border: 'none',
                      color: '#94A3B8',
                      cursor: 'pointer',
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                marginBottom: '24px',
                fontSize: '13px',
                color: '#475569',
              }}
            >
              <input
                type="checkbox"
                id="agreeTerms"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                style={{ accentColor: '#43A047', marginTop: '3px', cursor: 'pointer' }}
              />
              <label htmlFor="agreeTerms" style={{ cursor: 'pointer', lineHeight: 1.5 }}>
                {t.agreeTermsCondition || 'I agree to the INOCARE 360 Terms of Service, Privacy Policy, and medical confidentiality guidelines.'}
              </label>
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              className="btn btn-secondary"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '16px',
                fontWeight: 700,
                backgroundColor: currentRoleObj.color,
                color: '#FFFFFF',
                boxShadow: `0 8px 20px ${currentRoleObj.color}33`,
                border: 'none',
                borderRadius: '12px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
              disabled={loading}
            >
              {loading ? (
                'Creating Account...'
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {lang !== 'en' ? `${currentRoleObj.label} — ${t.signUp || 'नोंदणी करा'}` : `Register as ${currentRoleObj.label}`} <ArrowRight size={18} />
                </span>
              )}
            </button>
          </form>

          {/* Already have an account */}
          <div
            style={{
              textAlign: 'center',
              marginTop: '24px',
              paddingTop: '20px',
              borderTop: '1px solid #E2E8F0',
              fontSize: '14px',
              color: '#64748B',
            }}
          >
            {t.alreadyHaveAccount || regAuthLoc?.registerUi?.alreadyHaveAccount || 'Already have an account?'}
            <Link
              to={`/login?role=${formData.role === 'hospital_admin' ? 'hospital' : formData.role === 'lab_admin' ? 'lab' : formData.role === 'pharmacy_admin' ? 'pharmacy' : formData.role}`}
              style={{
                color: currentRoleObj.color,
                fontWeight: 700,
                textDecoration: 'none',
                marginLeft: '6px',
              }}
            >
              {t.signInHere || regAuthLoc?.registerUi?.signInHere || 'Sign In Here'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
