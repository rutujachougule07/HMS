import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, LogIn, AlertCircle } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export default function AdminPortalLogin({ roleCode = 'admin', redirectTo = '/admin/dashboard' }) {
  const { adminLogin, adminUser, isAdminAuthenticated } = useAdmin();
  const { login } = useAuth();
  const { showToast } = useData();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const portalName = roleCode === 'super_admin' || roleCode === 'superadmin' ? 'Super Admin' : 'Admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const targetIdentifier = identifier.trim();
    if (!targetIdentifier) {
      setError('Please enter your Administrator Email or Username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const loggedAdmin = await adminLogin(targetIdentifier, password, roleCode);
      await login(loggedAdmin.email || targetIdentifier, password, roleCode, loggedAdmin);
      showToast(`Welcome, ${loggedAdmin.fullName || loggedAdmin.name || 'Administrator'}!`, 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid administrator credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isAdminAuthenticated && adminUser) {
    const home = adminUser.role === 'super_admin' ? '/superadmin/dashboard' : '/admin/dashboard';
    return <Navigate to={home} replace />;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 45%, #E0F2FE 100%)',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: '#FFFFFF',
          borderRadius: '22px',
          padding: '36px 32px',
          boxShadow: '0 20px 50px rgba(2, 42, 93, 0.12)',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <img
            src="/inocare-logo-new.png"
            alt="INOCARE 360"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            style={{
              height: '58px',
              width: 'auto',
              objectFit: 'contain',
              margin: '0 auto 14px auto',
              display: 'block',
            }}
          />

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              backgroundColor: '#EFF6FF',
              color: '#0D47A1',
              fontSize: '11.5px',
              fontWeight: 700,
              marginBottom: '10px',
              border: '1px solid #BFDBFE',
            }}
          >
            <ShieldCheck size={14} />
            <span>INOCARE 360° {portalName} Access</span>
          </div>

          <h1
            style={{
              fontSize: '22px',
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 6px 0',
            }}
          >
            {portalName} Portal Login
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Sign in with your assigned {portalName.toLowerCase()} credentials to access your dashboard.
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: '12px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '13px',
              fontWeight: 500,
              marginBottom: '18px',
            }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Email / Username */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#334155',
                marginBottom: '6px',
              }}
            >
              Email Address or Username
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={17}
                color="#94A3B8"
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@inocare360.com or username"
                autoComplete="username"
                style={{
                  width: '100%',
                  padding: '11px 14px 11px 42px',
                  borderRadius: '11px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '14px',
                  color: '#0F172A',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#334155',
                marginBottom: '6px',
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={17}
                color="#94A3B8"
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                style={{
                  width: '100%',
                  padding: '11px 42px 11px 42px',
                  borderRadius: '11px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '14px',
                  color: '#0F172A',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px',
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '6px',
              width: '100%',
              padding: '12px 18px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #0D47A1 0%, #0284C7 100%)',
              color: '#FFFFFF',
              fontSize: '14.5px',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.75 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 6px 18px rgba(13, 71, 161, 0.25)',
            }}
          >
            <LogIn size={17} />
            <span>{loading ? 'Signing In...' : `Sign In to ${portalName} Panel`}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
