import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Activity,
  MessageSquare,
  Building2,
  Stethoscope,
  TestTube,
  Pill,
  Calendar,
  CreditCard,
  Ambulance,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import AdminStatCard from '../components/AdminStatCard';
import StatusBadge from '../components/StatusBadge';
import '../styles/adminPanel.css';

export default function AdminDashboard() {
  const {
    adminUser,
    hasPermission,
    patients,
    doctors,
    hospitals,
    labs,
    pharmacies,
    appointments,
    payments,
    inquiries = [],
    emergencies = [],
  } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/admin') ? '/admin' : '/superadmin';
  const isSuperAdmin = adminUser?.role === 'super_admin';

  // Compute key stats
  const totalPatients = patients.length;
  const totalDoctors = doctors.length;
  const totalHospitals = hospitals.length;
  const totalLabs = labs.length;
  const totalPharmacies = pharmacies.length;
  const totalAppointments = appointments.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysAppointments = appointments.filter((a) => (a.date || a.appointmentDate) === todayStr).length;
  const totalInquiries = (inquiries || []).length;
  const newInquiriesCount = (inquiries || []).filter((i) => i.status === 'New').length;

  // Calculate gross revenue from paid transactions
  const totalRevenue = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  // Pending items requiring administrative approval
  const pendingDoctors = doctors.filter(
    (d) =>
      d.approvalStatus === 'Pending Verification' ||
      d.approvalStatus === 'Pending' ||
      d.accountStatus === 'Pending Verification'
  );
  const pendingHospitals = hospitals.filter((h) => h.status === 'Pending Verification');
  const totalPendingApprovals = pendingDoctors.length + pendingHospitals.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Welcome Banner (Blue Theme Matching Dashboard) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 45%, #BAE6FD 85%, #93C5FD 100%)',
          borderRadius: '24px',
          padding: '26px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
          border: '1.5px solid #BAE6FD',
          boxShadow: '0 8px 25px rgba(2, 132, 199, 0.08)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '145px',
        }}
      >
        {/* Subtle Blue Ribbon Waves at Bottom Right */}
        <svg
          viewBox="0 0 600 110"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: '65%',
            height: '85px',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <path d="M0,110 C180,55 360,95 600,20 L600,110 Z" fill="rgba(2, 132, 199, 0.12)" />
          <path d="M120,110 C300,45 450,88 600,42 L600,110 Z" fill="rgba(3, 105, 161, 0.16)" />
          <path d="M260,110 C410,70 500,98 600,65 L600,110 Z" fill="rgba(13, 71, 161, 0.14)" />
        </svg>

        {/* Left Column: Welcome Text */}
        <div style={{ flex: '1 1 auto', minWidth: '260px', zIndex: 2 }}>
          {/* Platform Badge Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1px solid rgba(2, 132, 199, 0.25)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              fontSize: '11.5px',
              fontWeight: 750,
              color: '#0369A1',
              marginBottom: '10px',
            }}
          >
            <Activity size={14} color="#0284C7" />
            <span>INOCARE 360° Healthcare Command Center</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(22px, 2.3vw, 27px)',
              fontWeight: 850,
              margin: '0 0 8px 0',
              letterSpacing: '-0.4px',
              color: '#0F172A',
              lineHeight: 1.25,
            }}
          >
            Welcome back, <span style={{ color: '#0284C7' }}>{adminUser?.fullName || adminUser?.name || 'Administrator'}!</span>
          </h1>

          <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>
            Active Role: <strong style={{ color: '#0369A1', fontWeight: 700 }}>{adminUser?.roleLabel || adminUser?.roleTitle || 'Super Admin'}</strong> • You have{' '}
            <strong style={{ color: '#DC2626', fontWeight: 800 }}>{totalPendingApprovals} pending approvals</strong>{' '}
            requiring verification today.
          </p>
        </div>

        {/* Right Column: Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', zIndex: 2, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/doctors`)}
            style={{
              padding: '11px 20px',
              borderRadius: '12px',
              backgroundColor: '#0284C7',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
              transition: 'all 0.15s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#0369A1')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#0284C7')}
          >
            Review Doctors
          </button>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/reports`)}
            style={{
              padding: '11px 20px',
              borderRadius: '12px',
              backgroundColor: '#FFFFFF',
              color: '#0369A1',
              fontSize: '13.5px',
              fontWeight: 700,
              border: '1.5px solid #BAE6FD',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#F0F9FF';
              e.currentTarget.style.borderColor = '#7DD3FC';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.borderColor = '#BAE6FD';
            }}
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Healthcare Platform Key Metrics (Single Unified Grid in Proper Alignment) */}
      <div>
        <h3
          style={{
            fontSize: '15px',
            fontWeight: '700',
            color: '#0F172A',
            margin: '0 0 16px 0',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          Healthcare Platform Key Metrics
        </h3>
        <style>{`
          .admin-metrics-grid-4 {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 16px;
          }
          @media (max-width: 1024px) {
            .admin-metrics-grid-4 {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }
          @media (max-width: 640px) {
            .admin-metrics-grid-4 {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
        <div className="admin-metrics-grid-4">
          <AdminStatCard
            title="Total Patients"
            value={totalPatients.toLocaleString()}
            subtitle="Registered database"
            icon={Users}
            color="#0D47A1"
            bgColor="#EFF6FF"
            onClick={() => navigate(`${basePath}/patients`)}
          />
          <AdminStatCard
            title="Total Hospitals"
            value={totalHospitals.toLocaleString()}
            subtitle="Affiliated facilities"
            icon={Building2}
            color="#4F46E5"
            bgColor="#F0F9FF"
            onClick={() => navigate(`${basePath}/hospitals`)}
          />
          <AdminStatCard
            title="Total Doctors"
            value={totalDoctors.toLocaleString()}
            subtitle="Clinical specialists"
            icon={Stethoscope}
            color="#059669"
            bgColor="#ECFDF5"
            onClick={() => navigate(`${basePath}/doctors`)}
          />
          <AdminStatCard
            title="Total Labs"
            value={totalLabs.toLocaleString()}
            subtitle="Diagnostic centers"
            icon={TestTube}
            color="#7C3AED"
            bgColor="#F5F3FF"
            onClick={() => navigate(`${basePath}/labs`)}
          />
          <AdminStatCard
            title="Total Pharmacies"
            value={totalPharmacies.toLocaleString()}
            subtitle="Licensed drugstores"
            icon={Pill}
            color="#D97706"
            bgColor="#FFFBEB"
            onClick={() => navigate(`${basePath}/pharmacies`)}
          />
          <AdminStatCard
            title="Today's Appointments"
            value={todaysAppointments.toLocaleString()}
            subtitle="Scheduled OPD visits"
            icon={Calendar}
            color="#2563EB"
            bgColor="#EFF6FF"
            onClick={() => navigate(`${basePath}/appointments`)}
          />
          <AdminStatCard
            title="Pending Approvals"
            value={totalPendingApprovals}
            subtitle="Doctors & hospital partners"
            icon={AlertTriangle}
            trend={totalPendingApprovals > 0 ? 'Requires Action' : 'All Clear'}
            trendType={totalPendingApprovals > 0 ? 'down' : 'up'}
            color={totalPendingApprovals > 0 ? '#DC2626' : '#10B981'}
            bgColor={totalPendingApprovals > 0 ? '#FEF2F2' : '#ECFDF5'}
            onClick={() => navigate(`${basePath}/doctors`)}
          />
          <AdminStatCard
            title="Patient Inquiries"
            value={totalInquiries}
            subtitle="Website contact inquiries"
            icon={MessageSquare}
            trend={newInquiriesCount > 0 ? `${newInquiriesCount} New` : 'All Reviewed'}
            trendType={newInquiriesCount > 0 ? 'down' : 'up'}
            color="#4F46E5"
            bgColor="#F0F9FF"
            onClick={() => navigate(`${basePath}/inquiries`)}
          />
        </div>
      </div>

      {/* Recent Contact Inquiries */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} color="#4F46E5" />
              <span>Recent Patient Inquiries (Contact Page)</span>
            </h2>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
              Latest incoming messages from patients requiring clinical follow-up
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/inquiries`)}
            style={{
              background: 'none',
              border: 'none',
              color: '#4F46E5',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>View all inquiries ({totalInquiries})</span>
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {inquiries.slice(0, 4).map((inq) => (
            <div
              key={inq.id}
              onClick={() => navigate(`${basePath}/inquiries`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderRadius: '12px',
                backgroundColor: inq.status === 'New' ? '#FEFCE8' : '#F8FAFC',
                border: inq.status === 'New' ? '1px solid #FEF08A' : '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.15s',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '220px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: '#E0F2FE',
                    color: '#4F46E5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '13px',
                    flexShrink: 0,
                  }}
                >
                  {inq.fullName ? inq.fullName.charAt(0) : 'P'}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>
                    {inq.fullName}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    {inq.phone} • {inq.email}
                  </div>
                </div>
              </div>

              <div style={{ flex: 1, minWidth: '220px', padding: '0 10px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#E2E8F0',
                    color: '#334155',
                    display: 'inline-block',
                    marginBottom: '4px',
                  }}
                >
                  {inq.departmentLabel}
                </span>
                <div
                  style={{
                    fontSize: '13px',
                    color: '#475569',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '400px',
                  }}
                >
                  {inq.message}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ textAlign: 'right', fontSize: '11px', color: '#64748B' }}>
                  <Clock size={11} style={{ display: 'inline', marginRight: '3px' }} />
                  {inq.submittedAt}
                </div>
                <StatusBadge
                  status={inq.status}
                  type={
                    inq.status === 'Resolved'
                      ? 'success'
                      : inq.status === 'In Progress'
                      ? 'primary'
                      : 'warning'
                  }
                />
              </div>
            </div>
          ))}

          {inquiries.length === 0 && (
            <div style={{ padding: '28px', textAlign: 'center', color: '#94A3B8', fontSize: '14px' }}>
              No incoming inquiries yet. Inquiries submitted via the Contact page will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
