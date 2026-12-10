import React, { useState } from 'react';
import { useOutletContext, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { INITIAL_HOSPITALS } from '../admin/data/adminMockData';
import {
  Calendar,
  CheckCircle,
  FileText,
  CreditCard,
  Plus,
  Video,
  Building2,
  Sparkles,
  User,
  Stethoscope,
  TestTube,
  Pill,
  Truck,
  PhoneCall,
  MapPin,
  Zap,
  Mic,
  MicOff,
  VideoOff,
  Send,
  X,
  Activity,
  ChevronRight,
  Shield,
  HeartPulse,
  Droplets,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  ShoppingBag,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const { appointments, medicalRecords, prescriptions = [], pharmacyOrders = [], payments, showToast } = useData();
  const { onOpenBooking, onViewPrescription } = useOutletContext();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Modals state
  const [videoConsultModal, setVideoConsultModal] = useState(null);
  const [ambulanceModalOpen, setAmbulanceModalOpen] = useState(false);
  const [hospitalsModalOpen, setHospitalsModalOpen] = useState(false);
  const [profileSummaryModal, setProfileSummaryModal] = useState(false);

  // Ambulance Modal State
  const [ambulanceType, setAmbulanceType] = useState('ACLS');
  const [ambulanceDispatched, setAmbulanceDispatched] = useState(false);

  // Video Call in-modal states
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoCameraOff, setVideoCameraOff] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'doctor', text: `Hello ${user?.fullName || 'Johnathan'}! How are you feeling today? Any discomfort?`, time: 'Just now' },
  ]);

  // Statistics calculation
  const upcomingCount = appointments.filter((a) => a.status === 'Upcoming').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const recordsCount = medicalRecords.length;
  const totalPaid = payments
    .filter((p) => p.status === 'Paid')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Send message in Video Call
  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = { sender: 'patient', text: chatInput, time: 'Just now' };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'doctor',
          text: 'Understood. I am reviewing your recent medical records. Continuing current prescribed regimen is recommended.',
          time: 'Just now',
        },
      ]);
    }, 1200);
  };

  // Dispatch Ambulance Simulation
  const handleDispatchAmbulance = () => {
    setAmbulanceDispatched(true);
    showToast('🚨 Emergency Ambulance Dispatched! ETA: 8-10 Minutes. Siren Unit #EMS-108', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ========================================================================= */}
      {/* 1. WELCOME MESSAGE & PATIENT PROFILE BANNER (COMPACT GLASS HERO) */}
      {/* ========================================================================= */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0A2966 0%, #0D47A1 45%, #0284C7 80%, #059669 100%)',
          borderRadius: '20px',
          padding: '18px 26px',
          color: '#FFFFFF',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 14px 32px -10px rgba(13, 71, 161, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        }}
      >
        {/* Ambient floating glow orbs */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-30px',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(5, 150, 105, 0.35) 0%, transparent 70%)',
            filter: 'blur(35px)',
            animation: 'floatOrb1 10s infinite ease-in-out',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-60px',
            left: '20%',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(14, 165, 233, 0.3) 0%, transparent 70%)',
            filter: 'blur(30px)',
            animation: 'floatOrb2 8s infinite ease-in-out reverse',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Top Pill Badges with Frosted Glass */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                padding: '4px 11px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#A7F3D0',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: '#34D399',
                  display: 'inline-block',
                  boxShadow: '0 0 10px #34D399',
                  animation: 'liveStatusDot 2s infinite ease-in-out',
                }}
              />
              <Sparkles size={12} /> Official Patient Care Portal Active
            </span>
          </div>

          {/* Main Welcome Heading & CTAs */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1
                style={{
                  fontSize: '24px',
                  fontWeight: 850,
                  color: '#FFFFFF',
                  marginBottom: '4px',
                  letterSpacing: '-0.02em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  lineHeight: 1.2,
                }}
              >
                Welcome back, {user?.fullName || user?.name || 'PAYAL'}!
                <span style={{ fontSize: '20px', display: 'inline-block', transformOrigin: '70% 70%' }}>👋</span>
              </h1>
              <p style={{ fontSize: '13px', color: '#E2E8F0', maxWidth: '620px', lineHeight: 1.45, opacity: 0.95, margin: 0 }}>
                Manage your doctor consultations, nearby hospitals, diagnostics, e-prescriptions, medicine orders, and 24/7 emergency medical care in one unified clinical dashboard.
              </p>
            </div>

            {/* Quick Action Buttons on Welcome Banner */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="btn btn-shimmer"
                style={{
                  gap: '6px',
                  backgroundColor: '#059669',
                  backgroundImage: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  boxShadow: '0 4px 14px rgba(5, 150, 105, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: '9px 16px',
                  borderRadius: '11px',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}
              >
                <Plus size={16} strokeWidth={2.6} /> Book Appointment
              </button>

            </div>
          </div>

          {/* Patient Quick Profile Summary Frosted Glass Tiles */}
          <div
            style={{
              marginTop: '14px',
              paddingTop: '12px',
              borderTop: '1px solid rgba(255, 255, 255, 0.18)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '10px',
            }}
          >
            <div className="glass-stat-chip" style={{ padding: '7px 12px', borderRadius: '11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.78)', fontWeight: 700, letterSpacing: '0.05em' }}>
                <User size={12} color="#93C5FD" /> Age & Gender
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#FFFFFF', marginTop: '2px' }}>
                {user?.age ? `${user.age} Yrs • ${user.gender || 'Not Specified'}` : (user?.gender || 'Not Specified')}
              </div>
            </div>

            <div className="glass-stat-chip" style={{ padding: '7px 12px', borderRadius: '11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.78)', fontWeight: 700, letterSpacing: '0.05em' }}>
                <Droplets size={12} color="#F87171" /> Blood Group
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#FECDD3', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ backgroundColor: 'rgba(239, 68, 68, 0.25)', padding: '1px 7px', borderRadius: '5px', border: '1px solid rgba(248, 113, 113, 0.35)' }}>
                  {user?.bloodGroup || 'O+ Positive'}
                </span>
              </div>
            </div>

            <div className="glass-stat-chip" style={{ padding: '7px 12px', borderRadius: '11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.78)', fontWeight: 700, letterSpacing: '0.05em' }}>
                <PhoneCall size={12} color="#6EE7B7" /> Emergency Contact
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#FFFFFF', marginTop: '2px' }}>
                {user?.emergencyContact || '+1 (555) 987-6543'}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setProfileSummaryModal(true)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.16)',
                  backdropFilter: 'blur(10px)',
                  border: '1.5px solid rgba(255, 255, 255, 0.35)',
                  color: '#FFFFFF',
                  padding: '9px 14px',
                  borderRadius: '11px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  transition: 'all 0.25s ease',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.28)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <User size={14} /> View Full Profile <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. CORE PATIENT SERVICES QUICK ACCESS GRID (8 ESSENTIAL INTERACTIVE TILES) */}
      {/* ========================================================================= */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 850, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  backgroundColor: '#EBF3FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0D47A1',
                }}
              >
                <Activity size={20} />
              </span>
              Patient Care & Clinical Services Hub
            </h2>
            <p style={{ fontSize: '13.5px', color: '#64748B', marginTop: '2px' }}>
              Direct access to all 7 core patient services and clinical workflows
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#059669',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                padding: '5px 12px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }} />
              7 Services Available
            </span>
            <button
              type="button"
              style={{
                padding: '7px 16px',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: 700,
                border: 'none',
                cursor: 'default',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(13, 71, 161, 0.25)',
              }}
            >
              All Services
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '18px' }}>
          {/* Tile 1: Search Doctor */}
          <div
            onClick={() => navigate('/dashboard/doctors')}
            className="service-hub-card"
            style={{
              '--card-accent': '#0D47A1',
              '--card-border-hover': 'rgba(13, 71, 161, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #EBF3FF 0%, #DCE9FE 100%)',
                color: '#0D47A1',
              }}
            >
              <Stethoscope size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Find Doctor</h3>
                <span className="badge badge-blue" style={{ fontSize: '10px', padding: '2px 6px' }}>Specialists</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Search by specialty, location & availability</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 2: Book Appointment */}
          <div
            onClick={() => onOpenBooking()}
            className="service-hub-card"
            style={{
              '--card-accent': '#059669',
              '--card-border-hover': 'rgba(5, 150, 105, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #E8F5E9 0%, #D1FAE5 100%)',
                color: '#059669',
              }}
            >
              <Calendar size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Book Appointment</h3>
                <span className="badge badge-green" style={{ fontSize: '10px', padding: '2px 6px' }}>Instant Slot</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Pick date, time slot & instant confirmation</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 3: Nearby Hospitals */}
          <div
            onClick={() => setHospitalsModalOpen(true)}
            className="service-hub-card"
            style={{
              '--card-accent': '#0284C7',
              '--card-border-hover': 'rgba(2, 132, 199, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%)',
                color: '#0284C7',
              }}
            >
              <Building2 size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Nearby Hospitals</h3>
                <span className="badge badge-cyan" style={{ fontSize: '10px', padding: '2px 6px' }}>Beds & ICU</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Find beds, trauma care & 24/7 OPD centers</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 4: Diagnostic Lab Tests */}
          <div
            onClick={() => navigate('/dashboard/lab-reports')}
            className="service-hub-card"
            style={{
              '--card-accent': '#7C3AED',
              '--card-border-hover': 'rgba(124, 58, 237, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)',
                color: '#7C3AED',
              }}
            >
              <TestTube size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Lab Tests & Reports</h3>
                <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '999px', backgroundColor: '#F3E8FF', color: '#7C3AED', fontWeight: 700 }}>Pickup</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Book home collection & download reports</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 5: Online Pharmacy & Medicine Orders */}
          <div
            onClick={() => navigate('/dashboard/prescriptions')}
            className="service-hub-card"
            style={{
              '--card-accent': '#D97706',
              '--card-border-hover': 'rgba(217, 119, 6, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
                color: '#D97706',
              }}
            >
              <Pill size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Pharmacy Orders</h3>
                <span className="badge badge-warning" style={{ fontSize: '10px', padding: '2px 6px' }}>Express</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Order medications & live courier tracking</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 6: Online Consultation (Video Call) */}
          <div
            onClick={() => setVideoConsultModal({ doctorName: 'Dr. Sarah Jenkins', specialty: 'Cardiology', room: 'Telehealth Room #V-102' })}
            className="service-hub-card"
            style={{
              '--card-accent': '#00BFA5',
              '--card-border-hover': 'rgba(0, 191, 165, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #E0F2F1 0%, #CCFBF1 100%)',
                color: '#00BFA5',
              }}
            >
              <Video size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Online Consultation</h3>
                <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '999px', backgroundColor: '#E0F2F1', color: '#00796B', fontWeight: 700 }}>HD Video</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Doctor Video Call & live digital prescription</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 7: Medical Records & History */}
          <div
            onClick={() => navigate('/dashboard/records')}
            className="service-hub-card"
            style={{
              '--card-accent': '#4F46E5',
              '--card-border-hover': 'rgba(79, 70, 229, 0.4)',
            }}
          >
            <div
              className="card-icon-box"
              style={{
                background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
                color: '#4F46E5',
              }}
            >
              <FileText size={26} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#1E293B' }}>Medical History</h3>
                <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '999px', backgroundColor: '#EEF2FF', color: '#4F46E5', fontWeight: 700 }}>256-bit AES</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.4 }}>Encrypted health records, scans & diagnoses</p>
            </div>
            <ChevronRight size={18} className="arrow-indicator" />
          </div>

          {/* Tile 8: 24/7 Emergency & Ambulance */}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. DOCTOR DIGITAL PRESCRIPTIONS RECEIVED ON PATIENT DASHBOARD             */}
      {/* ========================================================================= */}
      {prescriptions.length > 0 && (
        <div
          className="card"
          style={{
            padding: '22px 24px',
            borderRadius: '20px',
            border: '1.5px solid #CFEBEE',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: '#ECFDF5',
                  color: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Pill size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                  Doctor Prescriptions (e-Rx)
                </h2>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0 }}>
                  Digital prescriptions sent directly by your consulting doctors
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard/prescriptions', { state: { tab: 'prescriptions' } })}
              className="btn btn-outline-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
            >
              <span>View All ({prescriptions.length})</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {prescriptions.slice(0, 3).map((rx) => {
              const meds = Array.isArray(rx.medications)
                ? rx.medications
                : Array.isArray(rx.medicines)
                ? rx.medicines
                : [];
              return (
                <div
                  key={rx.id}
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#0D47A1', backgroundColor: '#DBEAFE', padding: '2px 8px', borderRadius: '6px' }}>
                        {rx.rxNumber || rx.prescriptionId || rx.id}
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748B' }}>{rx.date}</span>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                      {rx.doctorName || 'Consulting Doctor'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#059669', fontWeight: 700 }}>
                      {rx.doctorSpecialty || 'Specialist'} • {meds.length} Medicine{meds.length === 1 ? '' : 's'}
                    </div>
                    {rx.diagnosis && (
                      <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '6px', lineHeight: 1.4 }}>
                        <strong>Diagnosis:</strong> {rx.diagnosis}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => onViewPrescription && onViewPrescription(rx)}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1, fontSize: '12px', gap: '5px' }}
                    >
                      <FileText size={13} /> View Full e-Rx
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard/prescriptions', { state: { tab: 'prescriptions' } })}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#334155',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Order
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PHARMACY PRESCRIPTION ORDER UPDATES ON PATIENT DASHBOARD               */}
      {/* ========================================================================= */}
      {pharmacyOrders.length > 0 && (
        <div
          className="card"
          style={{
            padding: '22px 24px',
            borderRadius: '20px',
            border: '1.5px solid #FDE68A',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: '#FFFBEB',
                  color: '#D97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShoppingBag size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                  Pharmacy Prescription Orders
                </h2>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0 }}>
                  Live confirmation and delivery status updates from your medical store
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard/prescriptions', { state: { tab: 'orders' } })}
              className="btn btn-outline-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
            >
              <span>Track All Orders ({pharmacyOrders.length})</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
            {pharmacyOrders.slice(0, 3).map((ord) => {
              const st = ord.status || 'New Order';
              const isConfirmedLike = ['Confirmed', 'Verified', 'Processing', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(st);
              const isCancelled = st === 'Cancelled';
              const statusBg = isCancelled ? '#FEF2F2' : isConfirmedLike ? '#ECFDF5' : '#FFFBEB';
              const statusColor = isCancelled ? '#DC2626' : isConfirmedLike ? '#059669' : '#B45309';
              const meds = Array.isArray(ord.medicines) ? ord.medicines : [];

              return (
                <div
                  key={ord.id}
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    backgroundColor: '#F8FAFC',
                    border: isConfirmedLike ? '1.5px solid #A7F3D0' : '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A', fontFamily: 'monospace' }}>
                        {ord.id}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          backgroundColor: statusBg,
                          color: statusColor,
                        }}
                      >
                        {st}
                      </span>
                    </div>

                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#059669', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Building2 size={14} />
                      <span>{ord.pharmacyName || 'INOCARE Partner Pharmacy'}</span>
                    </div>

                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '6px', lineHeight: 1.45 }}>
                      {meds.slice(0, 3).map((m, idx) => (
                        <div key={idx}>
                          • {m.medicineName} (x{m.quantity})
                        </div>
                      ))}
                      {meds.length > 3 && (
                        <div style={{ color: '#64748B', fontWeight: 600 }}>+{meds.length - 3} more item(s)</div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                      {Number(ord.totalAmount) > 0 ? `₹${ord.totalAmount}` : 'Quote Pending'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard/prescriptions', { state: { tab: 'orders' } })}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '12px', gap: '5px' }}
                    >
                      View Order Details <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INTERACTIVE DOCTOR VIDEO CALL (ONLINE CONSULTATION) */}
      {/* ========================================================================= */}
      {videoConsultModal && (
        <div className="modal-overlay" onClick={() => setVideoConsultModal(null)}>
          <div
            className="modal-content"
            style={{ maxWidth: '820px', padding: 0, overflow: 'hidden', borderRadius: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }} />
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#FFFFFF' }}>
                    Live Consultation: {videoConsultModal.doctorName}
                  </h3>
                  <span style={{ fontSize: '11px', color: '#94A3B8' }}>{videoConsultModal.room} • Encrypted WebRTC Session</span>
                </div>
              </div>
              <button
                onClick={() => setVideoConsultModal(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Video & Chat Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', minHeight: '440px', backgroundColor: '#020617' }}>
              {/* Doctor Main Video Stream Simulation */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F172A' }}>
                {videoCameraOff ? (
                  <div style={{ textAlign: 'center', color: '#64748B' }}>
                    <VideoOff size={48} style={{ margin: '0 auto 10px auto' }} />
                    <p style={{ fontSize: '14px' }}>Camera Paused</p>
                  </div>
                ) : (
                  <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                    <img
                      src="/hero-doctor.jpg"
                      alt="Doctor Stream"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '16px',
                        left: '16px',
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {videoConsultModal.doctorName} (Cardiology)
                    </div>
                  </div>
                )}

                {/* Patient Picture-in-Picture Preview */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '16px',
                    right: '16px',
                    width: '120px',
                    height: '90px',
                    borderRadius: '12px',
                    border: '2px solid #0D47A1',
                    overflow: 'hidden',
                    backgroundColor: '#1E293B',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                  }}
                >
                  <img
                    src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                    alt="Self"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '4px',
                      left: '6px',
                      fontSize: '9px',
                      color: '#FFFFFF',
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      padding: '1px 4px',
                      borderRadius: '4px',
                    }}
                  >
                    You ({user?.fullName || 'Patient'})
                  </span>
                </div>
              </div>

              {/* Consultation In-Call Chat Drawer */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderLeft: '1px solid #E2E8F0',
                }}
              >
                <div style={{ padding: '12px', borderBottom: '1px solid #E2E8F0', fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                  Consultation Chat & Notes
                </div>

                <div style={{ flex: 1, padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      style={{
                        alignSelf: msg.sender === 'patient' ? 'flex-end' : 'flex-start',
                        maxWidth: '85%',
                        padding: '8px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        backgroundColor: msg.sender === 'patient' ? '#0D47A1' : '#F1F5F9',
                        color: msg.sender === 'patient' ? '#FFFFFF' : '#1E293B',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '10px', marginBottom: '2px', opacity: 0.8 }}>
                        {msg.sender === 'patient' ? 'You' : videoConsultModal.doctorName}
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChatMessage} style={{ padding: '10px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Ask doctor a question..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    style={{ flex: 1, padding: '8px 10px', fontSize: '12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                  />
                  <button
                    type="submit"
                    style={{
                      backgroundColor: '#0D47A1',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      cursor: 'pointer',
                    }}
                  >
                    <Send size={13} />
                  </button>
                </form>
              </div>
            </div>

            {/* In-Call Action Control Bar */}
            <div
              style={{
                backgroundColor: '#0F172A',
                padding: '16px 24px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <button
                type="button"
                onClick={() => setVideoMuted(!videoMuted)}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: videoMuted ? '#DC2626' : '#334155',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {videoMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>

              <button
                type="button"
                onClick={() => setVideoCameraOff(!videoCameraOff)}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: videoCameraOff ? '#DC2626' : '#334155',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {videoCameraOff ? <VideoOff size={18} /> : <Video size={18} />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setVideoConsultModal(null);
                  showToast('Online consultation ended. E-Prescription generated & archived.', 'success');
                }}
                style={{
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '10px 24px',
                  borderRadius: '999px',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                End Consultation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: 24/7 EMERGENCY AMBULANCE BOOKING SOS */}
      {/* ========================================================================= */}
      {ambulanceModalOpen && (
        <div className="modal-overlay" onClick={() => setAmbulanceModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ backgroundColor: '#FEF2F2', borderBottom: '1px solid #FEE2E2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#DC2626' }}>
                <Truck size={22} />
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#991B1B' }}>
                  24/7 Emergency Ambulance Booking
                </h3>
              </div>
              <button
                onClick={() => setAmbulanceModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#991B1B', cursor: 'pointer', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {ambulanceDispatched ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px auto',
                      animation: 'pulse 1.5s infinite',
                    }}
                  >
                    <Truck size={32} />
                  </div>
                  <h4 style={{ fontSize: '20px', fontWeight: 800, color: '#991B1B' }}>Ambulance is En Route!</h4>
                  <p style={{ fontSize: '14px', color: '#475569', marginTop: '6px' }}>
                    Unit <strong>#EMS-108 (ACLS Cardiac Mobile ICU)</strong> has been dispatched to:
                  </p>
                  <div
                    style={{
                      backgroundColor: '#F8FAFF',
                      padding: '12px',
                      borderRadius: '10px',
                      margin: '14px 0',
                      fontWeight: 700,
                      color: '#1E293B',
                      fontSize: '13px',
                    }}
                  >
                    {user?.address || '742 Evergreen Terrace, Springfield, OR 97477'}
                  </div>
                  <div style={{ fontSize: '14px', color: '#DC2626', fontWeight: 800 }}>
                    Estimated Arrival Time: <strong>8 Minutes</strong>
                  </div>
                  <p style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                    Driver Contact: <strong>+1 (800) 360-1088</strong> • Paramedic onboard: Dr. Daniel Brooks
                  </p>
                </div>
              ) : (
                <>
                  <div style={{ padding: '12px', backgroundColor: '#FEF2F2', borderRadius: '10px', border: '1px solid #FEE2E2', fontSize: '13px', color: '#991B1B' }}>
                    <strong>Immediate Dispatch Alert:</strong> The nearest GPS-tracked emergency medical response vehicle will be dispatched directly to your registered location.
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                      Select Ambulance Category:
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                      {[
                        { code: 'BLS', label: 'Basic Life Support', sub: 'Oxygen & First Aid' },
                        { code: 'ACLS', label: 'Cardiac ACLS', sub: 'Ventilator & ICU MD' },
                        { code: 'PTS', label: 'Patient Transport', sub: 'Wheelchair / Transfer' },
                      ].map((type) => (
                        <button
                          key={type.code}
                          type="button"
                          onClick={() => setAmbulanceType(type.code)}
                          style={{
                            padding: '10px 8px',
                            borderRadius: '10px',
                            border: ambulanceType === type.code ? '2px solid #DC2626' : '1px solid #CBD5E1',
                            backgroundColor: ambulanceType === type.code ? '#FEF2F2' : '#FFFFFF',
                            textAlign: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <strong style={{ fontSize: '13px', color: ambulanceType === type.code ? '#991B1B' : '#1E293B', display: 'block' }}>
                            {type.code}
                          </strong>
                          <span style={{ fontSize: '10px', color: '#64748B' }}>{type.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                      Pickup Address / GPS Coordinates:
                    </label>
                    <input
                      type="text"
                      defaultValue={user?.address || '742 Evergreen Terrace, Springfield, OR 97477'}
                      style={{ width: '100%', padding: '10px', fontSize: '13px', borderRadius: '10px', border: '1.5px solid #CBD5E1' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                      Emergency Caller Contact:
                    </label>
                    <input
                      type="text"
                      defaultValue={`${user?.phone || '+1 (555) 234-5678'} (Patient Mobile)`}
                      style={{ width: '100%', padding: '10px', fontSize: '13px', borderRadius: '10px', border: '1.5px solid #CBD5E1' }}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              {ambulanceDispatched ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setAmbulanceDispatched(false);
                    setAmbulanceModalOpen(false);
                  }}
                  style={{ width: '100%' }}
                >
                  Close & Keep GPS Tracking Active
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setAmbulanceModalOpen(false)} style={{ flex: 1 }}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDispatchAmbulance}
                    className="btn btn-primary"
                    style={{ flex: 2, backgroundColor: '#DC2626', border: 'none', gap: '6px' }}
                  >
                    <Zap size={16} /> Confirm SOS Dispatch
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: NEARBY HOSPITALS MODAL */}
      {/* ========================================================================= */}
      {hospitalsModalOpen && (
        <div className="modal-overlay" onClick={() => setHospitalsModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={20} color="#0D47A1" />
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B' }}>Nearby Hospitals</h3>
              </div>
              <button
                onClick={() => setHospitalsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {INITIAL_HOSPITALS.slice(0, 3).map((hosp, idx) => (
                <div
                  key={hosp.id}
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#F8FAFF',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#1E293B' }}>{hosp.name}</h4>
                      <span style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 600 }}>{hosp.type}</span>
                    </div>
                    <span
                      style={{
                        backgroundColor: '#ECFDF5',
                        color: '#059669',
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {idx === 0 ? '1.2 km away' : idx === 1 ? '3.5 km away' : '5.1 km away'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={13} color="#94A3B8" /> {hosp.address}
                  </div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#1E293B' }}>
                    <span>Total Beds: <strong>{hosp.totalBeds}</strong></span>
                    <span>Available: <strong style={{ color: '#059669' }}>{hosp.availableBeds}</strong></span>
                    <span>ICU Beds: <strong style={{ color: '#D97706' }}>{hosp.icuBeds}</strong></span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                    <a
                      href={`tel:${hosp.phone}`}
                      style={{
                        flex: 1,
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#DC2626',
                        fontSize: '12px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}
                    >
                      <PhoneCall size={12} /> {hosp.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setHospitalsModalOpen(false);
                        onOpenBooking();
                      }}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1, fontSize: '12px' }}
                    >
                      Book OPD Visit
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setHospitalsModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: PATIENT PROFILE & REGISTRATION DETAILS MODAL */}
      {/* ========================================================================= */}
      {profileSummaryModal && (
        <div className="modal-overlay" onClick={() => setProfileSummaryModal(false)}>
          <div className="modal-content" style={{ maxWidth: '540px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
                Patient Registration & Profile Details
              </h3>
              <button
                onClick={() => setProfileSummaryModal(false)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                  alt="Patient"
                  style={{ width: '64px', height: '64px', borderRadius: '14px', objectFit: 'cover', border: '2px solid #0D47A1' }}
                />
                <div>
                  <h4 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B' }}>{user?.fullName || 'PAYAL123'}</h4>
                  <div style={{ fontSize: '13px', color: '#0D47A1', fontWeight: 600 }}>
                    Patient MRN: {user?.patientId || 'INO-8842-US'}
                  </div>
                  <span className="badge badge-green" style={{ marginTop: '4px' }}>
                    Verified Patient (Aadhaar / ID Linked)
                  </span>
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Registered Mobile Number:</span>
                  <strong style={{ color: '#1E293B' }}>{user?.phone || '+1 (555) 234-5678'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Registered Login Email:</span>
                  <strong style={{ color: '#1E293B' }}>{user?.email || 'payal@gmail.com'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Date of Birth / Age:</span>
                  <strong style={{ color: '#1E293B' }}>14 June 1988 (38 Years)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Gender & Blood Group:</span>
                  <strong style={{ color: '#1E293B' }}>Male • O+ Positive</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Residential Address:</span>
                  <strong style={{ color: '#1E293B', textAlign: 'right', maxWidth: '240px' }}>
                    {user?.address || '742 Evergreen Terrace, Springfield, OR 97477'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Emergency Contact:</span>
                  <strong style={{ color: '#DC2626' }}>Sarah Doe (+1 555-987-6543)</strong>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setProfileSummaryModal(false)}>
                Close
              </button>
              <Link
                to="/dashboard/profile"
                className="btn btn-primary"
                onClick={() => setProfileSummaryModal(false)}
              >
                Edit Complete Profile
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
