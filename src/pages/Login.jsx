import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth, getRegisteredUsers } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { AUTH_LOCALIZATION } from '../utils/publicPageLocalization';
import { useAdmin } from '../admin/context/AdminContext';
import { useHospital } from '../hospital/context/HospitalContext';
import { useDoctor } from '../doctor/context/DoctorContext';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  LogIn,
  ShieldCheck,
  User,
  Stethoscope,
  Activity,
  CheckCircle2,
  Sparkles,
  Building2,
  FlaskConical,
  Pill,
  AlertCircle,
  UserPlus,
} from 'lucide-react';

const ROLES = [
  {
    id: 'patient',
    label: 'Patient',
    marathiLabel: 'रुग्ण',
    hindiLabel: 'रोगी',
    icon: User,
    color: '#0D47A1',
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    heading: 'Patient Login',
    subtitle: 'Access personal health records, visits & prescriptions',
    defaultEmail: 'johnathan.doe@inocare.com',
    defaultPass: 'Password@123',
    placeholder: 'Email Address or Patient ID',
  },
  {
    id: 'doctor',
    label: 'Doctor',
    marathiLabel: 'डॉक्टर',
    hindiLabel: 'डॉक्टर',
    icon: Stethoscope,
    color: '#059669',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    heading: 'Doctor Login',
    subtitle: 'Appointments, Patients, Medical History & Prescriptions',
    defaultEmail: 'dr.rahul@inocare.com',
    defaultPass: 'Doctor@2026',
    placeholder: 'Doctor Email (dr.rahul@inocare.com)',
  },
  {
    id: 'hospital',
    label: 'Hospital',
    marathiLabel: 'हॉस्पिटल',
    hindiLabel: 'अस्पताल',
    icon: Building2,
    color: '#0284C7',
    bgColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    heading: 'Hospital Portal Login',
    subtitle: 'Hospital facilities, inpatient admissions, beds & doctors',
    defaultEmail: 'hospital.admin@inocare360.com',
    defaultPass: 'Hospital@2026',
    placeholder: 'Hospital Admin Email or Facility ID',
  },
  {
    id: 'lab',
    label: 'Lab',
    marathiLabel: 'लॅब',
    hindiLabel: 'लैब',
    icon: FlaskConical,
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    heading: 'Diagnostic Lab Login',
    subtitle: 'NABL diagnostic tests, sample processing & reports',
    defaultEmail: 'lab.admin@inocare360.com',
    defaultPass: 'Lab@2026',
    placeholder: 'Lab Admin Email or Center License ID',
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy',
    marathiLabel: 'फार्मसी',
    hindiLabel: 'फार्मेसी',
    icon: Pill,
    color: '#D97706',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
    heading: 'Pharmacy Portal Login',
    subtitle: 'Dispensing e-prescriptions, medicine formulary & stock',
    defaultEmail: 'pharmacy.admin@inocare360.com',
    defaultPass: 'Pharma@2026',
    placeholder: 'Pharmacy Email or Drug License ID',
  },
];

const getRegistrationApprovalStatus = (email, role) => {
  const normalizedEmail = email.trim().toLowerCase();
  const roleKey =
    role === 'hospital' || role === 'hospital_admin'
      ? 'hospital'
      : role === 'lab' || role === 'lab_admin'
      ? 'lab'
      : role === 'pharmacy' || role === 'pharmacy_admin'
      ? 'pharmacy'
      : null;
  const poolKey = {
    hospital: 'inocare_admin_hospitals',
    lab: 'inocare_admin_labs',
    pharmacy: 'inocare_admin_pharmacies',
  }[roleKey];

  if (!poolKey) return 'pending';

  const registeredUser = getRegisteredUsers().find(
    (user) =>
      user.email?.toLowerCase() === normalizedEmail &&
      (user.role === roleKey || user.role === `${roleKey}_admin`)
  );
  if (!registeredUser) return 'pending';

  let poolRecord = null;
  try {
    const records = JSON.parse(localStorage.getItem(poolKey) || '[]');
    if (Array.isArray(records)) {
      poolRecord = records.find((record) => {
        if (record.email?.toLowerCase() === normalizedEmail) return true;
        if (roleKey === 'hospital') {
          return (
            record.id === registeredUser.hospitalId ||
            record.code === registeredUser.code ||
            record.code === registeredUser.patientId
          );
        }
        if (roleKey === 'lab') {
          return (
            record.id === registeredUser.labId ||
            record.labUserId === registeredUser.id ||
            record.id === registeredUser.id
          );
        }
        return (
          record.id === registeredUser.pharmacyId ||
          record.pharmacyUserId === registeredUser.id ||
          record.id === registeredUser.id
        );
      });
    }
  } catch {}

  const approvalRecord = poolRecord || registeredUser;
  const statuses = [approvalRecord].flatMap((record) =>
    [record.approvalStatus, record.accountStatus, record.status]
      .filter(Boolean)
      .map((status) => status.toLowerCase())
  );

  if (statuses.some((status) => ['rejected', 'inactive', 'suspended'].includes(status))) {
    return 'rejected';
  }
  if (statuses.some((status) => status.includes('pending'))) return 'pending';
  if (
    ['approved', 'verified'].includes(approvalRecord.approvalStatus?.toLowerCase()) &&
    !statuses.some((status) => status.includes('pending'))
  ) {
    return 'approved';
  }
  return 'pending';
};

// Floating Decorative Medical Cross SVG
const MedicalCross = ({ size = 44, color = '#BAE6FD', opacity = 0.55, style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    style={{ opacity, pointerEvents: 'none', position: 'absolute', zIndex: 1, ...style }}
  >
    <path
      d="M18 4C18 2.89543 18.8954 2 20 2H28C29.1046 2 30 2.89543 30 4V18H44C45.1046 18 46 18.8954 46 20V28C46 29.1046 45.1046 30 44 30H30V44C30 45.1046 29.1046 46 28 46H20C18.8954 46 18 45.1046 18 44V30H4C2.89543 30 2 29.1046 2 28V20C2 18.8954 2.89543 18 4 18H18V4Z"
      fill={color}
    />
  </svg>
);

export default function Login({ defaultRole }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { adminLogin } = useAdmin();
  const { hospitalLogin } = useHospital();
  const { showToast } = useData();
  const { t, lang } = useLanguage();
  const { switchLoggedInDoctor, doctors } = useDoctor();

  // Detect role from prop, URL query param, or pathname
  const queryParams = new URLSearchParams(location.search);
  const paramRole = queryParams.get('role');

  const getInitialRole = () => {
    if (defaultRole && defaultRole !== 'admin' && defaultRole !== 'superadmin') return defaultRole;
    if (paramRole === 'hospital' || paramRole === 'hospital_admin') return 'hospital';
    if (paramRole === 'doctor') return 'doctor';
    if (paramRole === 'lab' || paramRole === 'lab_admin') return 'lab';
    if (paramRole === 'pharmacy' || paramRole === 'pharmacy_admin') return 'pharmacy';
    return 'patient';
  };

  const [activeRole, setActiveRole] = useState(getInitialRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  // Pre-fill registered email and show success alert if redirected from Register page
  useEffect(() => {
    if (location.state?.registeredSuccess && location.state?.email) {
      if (location.state.pendingApproval) {
        const approvalStatus = getRegistrationApprovalStatus(
          location.state.email,
          location.state.role || queryParams.get('role')
        );
        setSuccessMessage(
          approvalStatus === 'approved'
            ? 'Your account has been approved. Please sign in.'
            : approvalStatus === 'rejected'
            ? 'Your registration was rejected. Please contact the administrator.'
            : 'Registration submitted! Your account is pending administrator approval.'
        );
      } else {
        setSuccessMessage(`Account registered for ${location.state.email}. Please sign in.`);
      }
      setIdentifier(location.state.email);
      if (location.state.role) {
        setActiveRole(location.state.role);
      }
    }
  }, [location.state, location.search]);

  // Sync state when URL parameter or location changes
  useEffect(() => {
    const roleParam = queryParams.get('role');
    if (roleParam === 'hospital' || roleParam === 'hospital_admin') {
      setActiveRole('hospital');
    } else if (roleParam === 'doctor') {
      setActiveRole('doctor');
    } else if (roleParam === 'lab' || roleParam === 'lab_admin') {
      setActiveRole('lab');
    } else if (roleParam === 'pharmacy' || roleParam === 'pharmacy_admin') {
      setActiveRole('pharmacy');
    } else if (defaultRole && defaultRole !== 'admin' && defaultRole !== 'superadmin') {
      setActiveRole(defaultRole);
    } else {
      setActiveRole('patient');
    }
  }, [location.search, location.pathname, defaultRole]);

  // When user clicks the browser Back button on /login, navigate directly to main landing page '/'
  useEffect(() => {
    const handlePopState = () => {
      navigate('/', { replace: true });
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate]);

  // 5 Public Clinical / Patient role tabs (Super Admin is dedicated to /superadmin/login)
  const publicRoles = ROLES.filter((r) => r.id !== 'admin');

  const baseRoleConfig = ROLES.find((r) => r.id === activeRole) || ROLES[0];
  const roleAuthLoc = lang !== 'en' ? AUTH_LOCALIZATION[lang]?.loginRoles?.[baseRoleConfig.id] : null;
  const currentRoleConfig = roleAuthLoc ? { ...baseRoleConfig, ...roleAuthLoc } : baseRoleConfig;

  // Sync browser document title based on active role
  useEffect(() => {
    document.title = `${currentRoleConfig.heading} | INOCARE 360`;
  }, [activeRole, currentRoleConfig]);

  const switchRole = (newRole) => {
    setActiveRole(newRole);
    setError('');
    setSuccessMessage('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const targetIdentifier = identifier.trim();
    const targetPassword = password;

    if (!targetIdentifier) {
      setError('Please enter your registered Email Address or Patient ID.');
      return;
    }

    if (!targetPassword) {
      setError('Please enter your account password.');
      return;
    }

    setLoading(true);
    try {
      if (activeRole === 'hospital' || activeRole === 'hospital_admin') {
        const loggedUser = await login(targetIdentifier, targetPassword, 'hospital_admin');
        try {
          await hospitalLogin(targetIdentifier, targetPassword);
        } catch (e) {
          console.warn('Hospital login notice:', e);
        }
        const hospName = loggedUser?.hospitalName || 'Hospital';
        showToast(`Welcome to ${hospName} Dashboard!`, 'success');
        navigate('/hospital/dashboard', { replace: true });
      } else if (activeRole === 'admin') {
        const loggedAdmin = await adminLogin(targetIdentifier, targetPassword);
        await login(
          loggedAdmin.email || targetIdentifier,
          targetPassword,
          loggedAdmin.role || 'super_admin',
          loggedAdmin
        );
        showToast(`Welcome to INOCARE 360 ${loggedAdmin.roleLabel || 'Admin'} Portal!`, 'success');
        navigate(loggedAdmin.role === 'super_admin' ? '/superadmin/dashboard' : '/admin/dashboard', { replace: true });
      } else if (activeRole === 'lab') {
        await login(targetIdentifier, targetPassword, 'lab_admin');
        showToast('Welcome to INOCARE Diagnostic Laboratory Portal!', 'success');
        navigate('/lab/dashboard', { replace: true });
      } else if (activeRole === 'pharmacy') {
        await login(targetIdentifier, targetPassword, 'pharmacy_admin');
        showToast('Welcome to INOCARE Pharmacy & Dispensing Management!', 'success');
        navigate('/pharmacy/dashboard', { replace: true });
      } else if (activeRole === 'doctor') {
        await login(targetIdentifier, targetPassword, 'doctor');
        showToast('Welcome to Doctor Dashboard!', 'success');
        navigate('/doctor/dashboard', { replace: true });
      } else {
        await login(targetIdentifier, targetPassword, 'patient');
        showToast('Welcome back to INOCARE 360 Patient Portal!', 'success');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const errMsg = err?.message || '';
      if (errMsg.includes('PENDING_APPROVAL')) {
        setError('⏳ Approval Pending: Your account is awaiting administrator approval.');
        return;
      }
      if (
        errMsg.includes('NO_ACCOUNT_FOUND') ||
        errMsg.includes('No registered account') ||
        errMsg.includes('register an account first')
      ) {
        setError('Account not found! Please register an account first.');
        return;
      }
      setError(errMsg || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setError('');
    setSuccessMessage('');
    showToast('Connecting to Google Secure Healthcare SSO...', 'info');
    setTimeout(async () => {
      const registeredList = getRegisteredUsers();
      if (!registeredList || registeredList.length === 0) {
        setError('Account not found! Please register an account first.');
        return;
      }

      const matched = registeredList.find((u) => u.role === activeRole || (!u.role && activeRole === 'patient'));
      if (!matched) {
        setError('Account not found! Please register an account first.');
        return;
      }

      try {
        await login(matched.email, matched.password || 'Password@123', activeRole);
        showToast(`Logged in successfully as ${matched.fullName || currentRoleConfig.label}!`, 'success');
        navigate(activeRole === 'doctor' ? '/doctor/dashboard' : '/dashboard', { replace: true });
      } catch (err) {
        setError(err.message || 'Google SSO sign in failed.');
      }
    }, 600);
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetSent(true);
    setTimeout(() => {
      setForgotModalOpen(false);
      setResetSent(false);
      setResetEmail('');
      showToast('Password recovery instructions sent!', 'success');
    }, 2500);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 15%, #F0F7FF 0%, #E3F2FD 50%, #D0EAFF 100%)',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Decorative Floating Medical Crosses matching screenshot */}
      <MedicalCross size={52} color="#93C5FD" opacity={0.65} style={{ top: '9%', left: '8%' }} />
      <MedicalCross size={42} color="#BAE6FD" opacity={0.6} style={{ top: '11%', right: '9%' }} />
      <MedicalCross size={48} color="#93C5FD" opacity={0.5} style={{ top: '48%', left: '6%' }} />
      <MedicalCross size={44} color="#93C5FD" opacity={0.55} style={{ top: '46%', right: '7%' }} />
      <MedicalCross size={36} color="#BAE6FD" opacity={0.45} style={{ bottom: '16%', left: '11%' }} />
      <MedicalCross size={38} color="#BAE6FD" opacity={0.5} style={{ bottom: '18%', right: '13%' }} />

      {/* Full-width Seamless Fluid Organic Waves at Bottom */}
      <svg
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '240px',
          pointerEvents: 'none',
          zIndex: 1,
        }}
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 130C160 90 320 200 480 180C640 160 800 80 960 95C1120 110 1280 60 1440 40V240H0V130Z"
          fill="url(#wave-ambient-1)"
          opacity="0.4"
        />
        <path
          d="M0 180C180 150 360 220 540 200C720 180 900 240 1080 200C1240 160 1360 190 1440 170V240H0V180Z"
          fill="url(#wave-ambient-2)"
          opacity="0.55"
        />
        <defs>
          <linearGradient id="wave-ambient-1" x1="0" y1="0" x2="1440" y2="240" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="0.5" stopColor="#0EA5E9" stopOpacity="0.3" />
            <stop offset="1" stopColor="#0284C7" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id="wave-ambient-2" x1="0" y1="0" x2="1440" y2="240" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0EA5E9" stopOpacity="0.65" />
            <stop offset="0.5" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="1" stopColor="#0369A1" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </svg>

      {/* Main Clean Centered Login Cube / Card */}
      <div
        className="public-page-transition"
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          borderRadius: '26px',
          padding: '26px 26px 24px 26px',
          boxShadow:
            '0 25px 60px -10px rgba(13, 71, 161, 0.14), 0 8px 24px -4px rgba(0, 0, 0, 0.05), 0 0 0 1.5px rgba(226, 232, 240, 0.9)',
          position: 'relative',
          zIndex: 10,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Dedicated Role Card Header */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '22px',
          }}
        >
          {/* Official INOCARE 360 Brand Link to return home */}
          <Link
            to="/"
            title="Return to INOCARE 360 Home"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              maxWidth: '350px',
              marginBottom: '16px',
            }}
          >
            <img
              src="/inocare-logo.png?v=6"
              alt="INOCARE 360 – A Complete Healthcare Ecosystem"
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: '110px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </Link>

          {/* Role Selector Tabs (Patient | Doctor | Hospital | Lab | Pharmacy | Super Admin) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${publicRoles.length}, 1fr)`,
              gap: '4px',
              backgroundColor: '#F1F5F9',
              padding: '4px',
              borderRadius: '12px',
              width: '100%',
              marginBottom: '18px',
              boxSizing: 'border-box',
            }}
          >
            {publicRoles.map((r) => {
              const Icon = r.icon;
              const isSelected = activeRole === r.id;
              const label = lang === 'mr' ? r.marathiLabel : lang === 'hi' ? r.hindiLabel : r.label;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => switchRole(r.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '7px 2px',
                    borderRadius: '9px',
                    border: isSelected ? `1.5px solid ${r.color}` : '1.5px solid transparent',
                    backgroundColor: isSelected ? '#FFFFFF' : 'transparent',
                    color: isSelected ? r.color : '#64748B',
                    cursor: 'pointer',
                    fontWeight: isSelected ? 800 : 600,
                    fontSize: '11px',
                    whiteSpace: 'nowrap',
                    boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={16} color={isSelected ? r.color : '#64748B'} />
                  <span style={{ fontSize: '11px', lineHeight: 1.2 }}>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Role Heading */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '9px',
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: currentRoleConfig.bgColor,
                color: currentRoleConfig.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1.5px solid ${currentRoleConfig.borderColor}`,
              }}
            >
              <currentRoleConfig.icon size={19} strokeWidth={2.4} />
            </div>
            <h1
              style={{
                fontSize: '23px',
                fontWeight: 900,
                color: '#0A2540',
                margin: 0,
                letterSpacing: '-0.3px',
                textAlign: 'center',
              }}
            >
              {currentRoleConfig.heading}
            </h1>
          </div>

          <p style={{ fontSize: '12px', color: '#64748B', margin: '6px 0 0 0', textAlign: 'center' }}>
            {currentRoleConfig.subtitle}
          </p>

          <div
            style={{
              width: '44px',
              height: '3px',
              backgroundColor: currentRoleConfig.color,
              borderRadius: '99px',
              marginTop: '10px',
            }}
          />
        </div>

        {/* Registration Success Alert */}
        {successMessage && (
          <div
            style={{
              padding: '12px 14px',
              backgroundColor: '#ECFDF5',
              border: '1.5px solid #A7F3D0',
              borderRadius: '12px',
              fontSize: '12.5px',
              color: '#065F46',
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 600,
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.08)',
            }}
          >
            <CheckCircle2 size={18} color="#10B981" style={{ flexShrink: 0 }} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error / Pending Alert Displayed Directly on the Open Login Screen */}
        {error && (
          <div
            style={{
              padding: '12px 14px',
              backgroundColor: error.includes('Approval Pending') || error.includes('PENDING') ? '#FFFBEB' : '#FEF2F2',
              border: `1.5px solid ${error.includes('Approval Pending') || error.includes('PENDING') ? '#FDE68A' : '#FECACA'}`,
              color: error.includes('Approval Pending') || error.includes('PENDING') ? '#92400E' : '#B91C1C',
              borderRadius: '12px',
              fontSize: '12.5px',
              fontWeight: 600,
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              boxShadow: error.includes('Approval Pending') || error.includes('PENDING')
                ? '0 2px 6px rgba(217, 119, 6, 0.08)'
                : '0 2px 6px rgba(239, 68, 68, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle
                size={18}
                color={error.includes('Approval Pending') || error.includes('PENDING') ? '#D97706' : '#DC2626'}
                style={{ flexShrink: 0 }}
              />
              <span style={{ lineHeight: 1.4 }}>{error}</span>
            </div>
            {!error.includes('Approval Pending') &&
            (error.includes('register') || error.includes('account') || error.includes('Account')) ? (
              <Link
                to={`/register?role=${activeRole}`}
                state={{ email: identifier.trim(), role: activeRole, fromLogin: true }}
                style={{
                  padding: '5px 12px',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  borderRadius: '7px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#B91C1C')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#DC2626')}
              >
                Register Now →
              </Link>
            ) : null}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Input 1: Identifier */}
          <div style={{ position: 'relative', marginBottom: '14px' }}>
            <Mail
              size={17}
              color="#64748B"
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder={currentRoleConfig.placeholder}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              style={{
                width: '100%',
                height: '46px',
                padding: '0 16px 0 44px',
                borderRadius: '12px',
                border: '1.5px solid #D5E2F0',
                fontSize: '13.5px',
                color: '#1E293B',
                backgroundColor: '#FFFFFF',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = currentRoleConfig.color;
                e.target.style.boxShadow = `0 0 0 3px ${currentRoleConfig.color}22`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#D5E2F0';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Input 2: Password */}
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <Lock
              size={17}
              color="#64748B"
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder={t.passwordInput || 'Password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                height: '46px',
                padding: '0 44px 0 44px',
                borderRadius: '12px',
                border: '1.5px solid #D5E2F0',
                fontSize: '13.5px',
                color: '#1E293B',
                backgroundColor: '#FFFFFF',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = currentRoleConfig.color;
                e.target.style.boxShadow = `0 0 0 3px ${currentRoleConfig.color}22`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#D5E2F0';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '18px',
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{
                  width: '16px',
                  height: '16px',
                  accentColor: currentRoleConfig.color,
                  cursor: 'pointer',
                  borderRadius: '4px',
                }}
              />
              <span>{t.rememberMeLabel || 'Remember me on this device'}</span>
            </label>

            <button
              type="button"
              onClick={() => setForgotModalOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                color: currentRoleConfig.color,
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => (e.target.style.textDecoration = 'underline')}
              onMouseLeave={(e) => (e.target.style.textDecoration = 'none')}
            >
              {t.forgotPasswordLabel || 'Forgot Password?'}
            </button>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              height: '46px',
              borderRadius: '999px',
              background: `linear-gradient(135deg, ${currentRoleConfig.color} 0%, #08285C 100%)`,
              color: '#FFFFFF',
              border: 'none',
              fontSize: '14.5px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: `0 6px 18px ${currentRoleConfig.color}40`,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = `0 8px 24px ${currentRoleConfig.color}60`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = `0 6px 18px ${currentRoleConfig.color}40`;
            }}
          >
            <LogIn size={17} strokeWidth={2.4} />
            <span>{loading ? (t.signingIn || 'Signing In...') : (t.signInButton || 'Sign In')}</span>
          </button>
        </form>

        {/* OR Divider */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '16px 0' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#E2E8F0' }} />
          <span
            style={{
              padding: '0 12px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#94A3B8',
              letterSpacing: '0.8px',
            }}
          >
            {t.orDivider || 'OR'}
          </span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#E2E8F0' }} />
        </div>

        {/* Continue with Google Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          style={{
            width: '100%',
            height: '44px',
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #D5E2F0',
            color: '#1E293B',
            fontSize: '13.5px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxSizing: 'border-box',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#F8FAFF';
            e.currentTarget.style.borderColor = '#CBD5E1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FFFFFF';
            e.currentTarget.style.borderColor = '#D5E2F0';
          }}
        >
          {/* Official Multi-Color Google G SVG */}
          <svg width="17" height="17" viewBox="0 0 48 48">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          <span>{t.continueWithGoogle || 'Continue with Google'}</span>
        </button>

        {/* Footer Navigation (Hide for Super Admin) */}
        {activeRole !== 'admin' && (
          <div
            style={{
              textAlign: 'center',
              marginTop: '18px',
              fontSize: '12.5px',
              color: '#64748B',
            }}
          >
            {activeRole === 'doctor' ? (
              <div>
                <span>New Doctor seeking clinical privileges? </span>
                <Link
                  to="/doctor/register"
                  style={{
                    color: '#059669',
                    fontWeight: 800,
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => (e.target.style.textDecoration = 'underline')}
                  onMouseLeave={(e) => (e.target.style.textDecoration = 'none')}
                >
                  Register Here for Verification →
                </Link>
              </div>
            ) : (
              <div>
                <span>{t.noAccountPrompt || "Don't have an account?"} </span>
                <Link
                  to={`/register?role=${activeRole}`}
                  style={{
                    color: currentRoleConfig.color || '#0066F5',
                    fontWeight: 800,
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => (e.target.style.textDecoration = 'underline')}
                  onMouseLeave={(e) => (e.target.style.textDecoration = 'none')}
                >
                  {t.registerPrompt || 'Create an Account / नवीन खाते तयार करा'}
                </Link>
              </div>
            )}
          </div>
        )}


      </div>

      {/* Forgot Password Recovery Modal */}
      {forgotModalOpen && (
        <div
          className="modal-overlay"
          onClick={() => setForgotModalOpen(false)}
          style={{ zIndex: 100 }}
        >
          <div
            className="modal-content"
            style={{ maxWidth: '440px', padding: '28px', borderRadius: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header" style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                Reset Account Password
              </h3>
              <button
                onClick={() => setForgotModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  fontSize: '18px',
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleForgotPassword}>
              <div className="modal-body">
                {resetSent ? (
                  <div style={{ textAlign: 'center', padding: '16px 0' }}>
                    <CheckCircle2 size={44} color="#43A047" style={{ margin: '0 auto 10px auto' }} />
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B' }}>
                      Recovery Instructions Dispatched
                    </h4>
                    <p style={{ fontSize: '13px', color: '#64748B', marginTop: '6px' }}>
                      We have sent a verification code to your registered email address.
                    </p>
                  </div>
                ) : (
                  <>
                    <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '16px' }}>
                      Enter your account email address or staff ID to receive a secure recovery code.
                    </p>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '13px' }}>
                        Email Address or ID
                      </label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. name@inocare360.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        required
                        style={{ height: '46px', borderRadius: '10px' }}
                      />
                    </div>
                  </>
                )}
              </div>

              {!resetSent && (
                <div
                  className="modal-footer"
                  style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setForgotModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Send Reset Link
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
