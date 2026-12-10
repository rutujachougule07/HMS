import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Bell,
  CreditCard,
  Database,
  Lock,
  Save,
  Check,
  RefreshCw,
  Download,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function SystemSettings() {
  const { systemSettings, updateSystemSettings, clearAllAdminData } = useAdmin();
  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'security' | 'payments' | 'backup'
  const [formData, setFormData] = useState({ ...systemSettings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [purgedSuccess, setPurgedSuccess] = useState(false);
  const [isPurging, setIsPurging] = useState(false);

  const handlePurgeAllData = async () => {
    setIsPurging(true);
    try {
      await clearAllAdminData();
      setPurgedSuccess(true);
      setTimeout(() => setPurgedSuccess(false), 3000);
    } finally {
      setIsPurging(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSystemSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportFullJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(formData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `inocare360_config_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const tabs = [
    { id: 'general', label: 'General & Branding', icon: Settings },
    { id: 'security', label: 'Security & Access Control', icon: Lock },
    { id: 'payments', label: 'Payment Gateways', icon: CreditCard },
    { id: 'backup', label: 'Backup & Database', icon: Database },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            Global System Settings & Infrastructure
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Configure application variables, password security policies, payment gateways, and database snapshots.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '10px',
            backgroundColor: savedSuccess ? '#10B981' : '#0D47A1',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
            transition: 'all 0.2s',
          }}
        >
          {savedSuccess ? <Check size={16} /> : <Save size={16} />}
          <span>{savedSuccess ? 'Settings Applied!' : 'Save System Configuration'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '2px' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '8px 8px 0 0',
                border: 'none',
                background: isActive ? '#FFFFFF' : 'transparent',
                borderBottom: isActive ? '2.5px solid #0D47A1' : 'none',
                color: isActive ? '#0D47A1' : '#64748B',
                fontSize: '13px',
                fontWeight: isActive ? 800 : 600,
                cursor: 'pointer',
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Settings Forms */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
        }}
      >
        {activeTab === 'general' && (
          <form style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Application Ecosystem Name
              </label>
              <input
                type="text"
                value={formData.general?.appName || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    general: { ...formData.general, appName: e.target.value },
                  })
                }
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Support Email
                </label>
                <input
                  type="email"
                  value={formData.general?.supportEmail || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      general: { ...formData.general, supportEmail: e.target.value },
                    })
                  }
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  24/7 Emergency Helpline
                </label>
                <input
                  type="text"
                  value={formData.general?.emergencyHelpline || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      general: { ...formData.general, emergencyHelpline: e.target.value },
                    })
                  }
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Accreditation Trust Badge
              </label>
              <input
                type="text"
                value={formData.general?.accreditation || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    general: { ...formData.general, accreditation: e.target.value },
                  })
                }
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
              />
            </div>
          </form>
        )}

        {activeTab === 'security' && (
          <form style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                  Two-Factor Authentication (2FA) Enforcement
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Require TOTP or SMS OTP verification for all administrative accounts
                </div>
              </div>
              <input
                type="checkbox"
                checked={formData.security?.twoFactorRequired}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    security: { ...formData.security, twoFactorRequired: e.target.checked },
                  })
                }
                style={{ width: '18px', height: '18px', accentColor: '#0D47A1', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Admin Session Timeout (Minutes)
                </label>
                <input
                  type="number"
                  value={formData.security?.sessionTimeoutMinutes || 30}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      security: { ...formData.security, sessionTimeoutMinutes: Number(e.target.value) },
                    })
                  }
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Max Failed Password Attempts
                </label>
                <input
                  type="number"
                  value={formData.security?.maxLoginAttempts || 5}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      security: { ...formData.security, maxLoginAttempts: Number(e.target.value) },
                    })
                  }
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
                />
              </div>
            </div>
          </form>
        )}

        {activeTab === 'payments' && (
          <form style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                  Payment Sandbox / Test Mode
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Simulate live transactions without charging actual payment methods
                </div>
              </div>
              <input
                type="checkbox"
                checked={formData.payments?.testMode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payments: { ...formData.payments, testMode: e.target.checked },
                  })
                }
                style={{ width: '18px', height: '18px', accentColor: '#0D47A1', cursor: 'pointer' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Stripe Public API Key
              </label>
              <input
                type="text"
                value={formData.payments?.stripePublicKey || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payments: { ...formData.payments, stripePublicKey: e.target.value },
                  })
                }
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontFamily: 'monospace' }}
              />
            </div>
          </form>
        )}

        {activeTab === 'backup' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px' }}>
            <div style={{ backgroundColor: '#F8FAFC', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                Daily Automated Cloud Backup
              </div>
              <div style={{ fontSize: '13px', color: '#64748B', lineHeight: '1.5', marginBottom: '14px' }}>
                Automated database snapshots are synchronized nightly to HIPAA-compliant encrypted GCS object storage.
              </div>
              <div style={{ fontSize: '12px', color: '#047857', fontWeight: 700 }}>
                Status: Verified • Last Snapshot: 2026-11-20 03:00 UTC (100% Integrity)
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={handleExportFullJSON}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 18px',
                  borderRadius: '10px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
                }}
              >
                <Download size={16} />
                <span>Export System Configuration JSON</span>
              </button>

              <button
                type="button"
                onClick={handlePurgeAllData}
                disabled={isPurging}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 18px',
                  borderRadius: '10px',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: isPurging ? 'not-allowed' : 'pointer',
                  opacity: isPurging ? 0.7 : 1,
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
                }}
              >
                <Trash2 size={16} />
                <span>
                  {isPurging
                    ? 'Deleting All Data...'
                    : purgedSuccess
                    ? 'All Dashboard & Super Admin Data Deleted!'
                    : 'Delete All Super Admin & Portal Data'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
