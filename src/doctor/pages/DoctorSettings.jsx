import React, { useState, useEffect } from 'react';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Settings,
  Bell,
  Lock,
  Clock,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Save,
} from 'lucide-react';

export default function DoctorSettings() {
  const { currentDoctor, updateDoctorProfile } = useDoctor();
  const { lang } = useLanguage();

  const settingsKey = `inocare_doctor_settings_${currentDoctor?.id || 'default'}`;

  const [fee, setFee] = useState(currentDoctor?.fee || '$100.00');
  const [autoApprove, setAutoApprove] = useState(false);
  const [bufferTime, setBufferTime] = useState('5');
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (currentDoctor?.fee) setFee(currentDoctor.fee);
    try {
      const saved = localStorage.getItem(settingsKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.autoApprove !== undefined) setAutoApprove(Boolean(parsed.autoApprove));
        if (parsed.bufferTime !== undefined) setBufferTime(String(parsed.bufferTime));
        if (parsed.smsAlerts !== undefined) setSmsAlerts(Boolean(parsed.smsAlerts));
        if (parsed.whatsappAlerts !== undefined) setWhatsappAlerts(Boolean(parsed.whatsappAlerts));
        if (parsed.emailDigest !== undefined) setEmailDigest(Boolean(parsed.emailDigest));
      }
    } catch {}
  }, [currentDoctor?.id, currentDoctor?.fee, settingsKey]);

  const handleSave = (e) => {
    e.preventDefault();
    const prefs = {
      fee,
      autoApprove,
      bufferTime,
      smsAlerts,
      whatsappAlerts,
      emailDigest,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(settingsKey, JSON.stringify(prefs));
    } catch {}
    updateDoctorProfile({ fee, settings: prefs });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner (Matching Doctor Dashboard Hero Style) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3FBFB 0%, #E2F5F6 40%, #B5E4E7 80%, #A3DFE3 100%)',
          borderRadius: '24px',
          padding: '24px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
          border: '1.5px solid #B5E4E7',
          boxShadow: '0 8px 25px rgba(11, 100, 107, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Luminous Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '35%',
            width: '450px',
            height: '160%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.3) 0%, rgba(11, 100, 107, 0) 70%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <div style={{ zIndex: 2, maxWidth: '680px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(11, 100, 107, 0.25)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              fontSize: '11px',
              fontWeight: 750,
              color: '#0B646B',
              marginBottom: '10px',
            }}
          >
            <Settings size={13} color="#0B646B" />
            <span>CLINICAL PREFERENCES &amp; SETTINGS</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Doctor Settings &amp; Clinical Configuration
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            Customize your clinical consultation rules, automated appointment acceptance, notifications, and fees.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          style={{
            padding: '11px 24px',
            borderRadius: '999px',
            backgroundColor: '#0B646B',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(11, 100, 107, 0.3)',
            transition: 'all 0.15s ease',
            zIndex: 2,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#074E54')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B646B')}
        >
          <Save size={16} />
          <span>Save Preferences</span>
        </button>
      </div>

      {savedSuccess && (
        <div style={{ padding: '14px 20px', borderRadius: '14px', backgroundColor: '#F0FAFA', border: '1.5px solid #B5E4E7', color: '#0B646B', fontSize: '13.5px', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <CheckCircle2 size={18} color="#0B646B" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
        {/* Clinical Fees & Appointments */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
            Consultation Preferences
          </h3>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
              Standard Consultation Fee
            </label>
            <input
              type="text"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
              Buffer Time Between Slots
            </label>
            <select
              value={bufferTime}
              onChange={(e) => setBufferTime(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
            >
              <option value="0">0 Minutes (Back to Back)</option>
              <option value="5">5 Minutes Buffer</option>
              <option value="10">10 Minutes Buffer</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #CFEBEE' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 750, color: '#0F172A' }}>Auto-Approve Appointment Requests</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Automatically confirm requests if slot is available</div>
            </div>
            <input
              type="checkbox"
              checked={autoApprove}
              onChange={(e) => setAutoApprove(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#0B646B' }}
            />
          </div>
        </div>

        {/* Notifications & Alerts */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
            Notifications &amp; Patient Alerts
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #CFEBEE' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 750, color: '#0F172A' }}>Instant SMS Notifications</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Receive SMS when a new appointment request is submitted</div>
            </div>
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={(e) => setSmsAlerts(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#0B646B' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #CFEBEE' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 750, color: '#0F172A' }}>WhatsApp Appointment Reminders</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Send automated WhatsApp reminders to confirmed patients</div>
            </div>
            <input
              type="checkbox"
              checked={whatsappAlerts}
              onChange={(e) => setWhatsappAlerts(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#0B646B' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #CFEBEE' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 750, color: '#0F172A' }}>Daily Morning Schedule Digest</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Email daily patient list at 08:00 AM</div>
            </div>
            <input
              type="checkbox"
              checked={emailDigest}
              onChange={(e) => setEmailDigest(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#0B646B' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
