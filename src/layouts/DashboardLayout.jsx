import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import AppointmentModal from '../components/AppointmentModal';
import DoctorDetailModal from '../components/DoctorDetailModal';
import PrescriptionModal from '../components/PrescriptionModal';
import LabReportModal from '../components/LabReportModal';
import UploadRecordModal from '../components/UploadRecordModal';
import PaymentModal from '../components/PaymentModal';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const { isAuthenticated, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Modal states for rich dashboard interactivity
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedDoctorId, setPreselectedDoctorId] = useState(null);
  const [preselectedDepartment, setPreselectedDepartment] = useState(null);
  const [doctorModalData, setDoctorModalData] = useState(null);
  const [prescriptionModalData, setPrescriptionModalData] = useState(null);
  const [labReportModalData, setLabReportModalData] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [paymentModalData, setPaymentModalData] = useState(null);

  // If not logged in, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Automatic Role-Specific Dashboard Guard
  if (user?.role === 'doctor') {
    return <Navigate to="/doctor/dashboard" replace />;
  }
  if (user?.role === 'hospital_admin' || user?.role === 'hospital') {
    return <Navigate to="/hospital/dashboard" replace />;
  }
  if (user?.role === 'lab_admin' || user?.role === 'lab') {
    return <Navigate to="/lab/dashboard" replace />;
  }
  if (user?.role === 'pharmacy_admin' || user?.role === 'pharmacy') {
    return <Navigate to="/pharmacy/dashboard" replace />;
  }
  if (user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'super_admin') {
    return <Navigate to="/superadmin/dashboard" replace />;
  }

  const handleOpenBooking = (doctorOrId = null, department = null) => {
    let docId = null;
    let dept = department || null;

    if (typeof doctorOrId === 'string') {
      docId = doctorOrId;
    } else if (doctorOrId && typeof doctorOrId === 'object') {
      if (doctorOrId.department || doctorOrId.dept) {
        dept = doctorOrId.department || doctorOrId.dept;
        docId = doctorOrId.doctorId || doctorOrId.id || null;
      } else if (doctorOrId.features || doctorOrId.tagline) {
        dept = doctorOrId;
        docId = doctorOrId.doctorId || null;
      } else if (doctorOrId.id) {
        docId = doctorOrId.id;
      }
    }

    setPreselectedDoctorId(docId);
    setPreselectedDepartment(dept);
    setBookingModalOpen(true);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFF', display: 'flex' }}>
      {/* Dark Blue Sidebar Navigation */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      {/* Main Content Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          marginLeft: isCollapsed ? '78px' : '260px',
          transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="dashboard-main-area"
      >
        <DashboardHeader
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onOpenBookingModal={() => handleOpenBooking()}
        />

        <main style={{ flex: 1, padding: '28px', maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
          <Outlet
            context={{
              onOpenBooking: handleOpenBooking,
              onViewDoctor: (doc) => setDoctorModalData(doc),
              onViewPrescription: (rx) => setPrescriptionModalData(rx),
              onViewLabReport: (report) => setLabReportModalData(report),
              onOpenUpload: () => setUploadModalOpen(true),
              onOpenPayment: (inv) => setPaymentModalData(inv),
            }}
          />
        </main>
      </div>

      {/* Interactivity Modals */}
      <AppointmentModal
        isOpen={bookingModalOpen}
        onClose={() => {
          setBookingModalOpen(false);
          setPreselectedDoctorId(null);
          setPreselectedDepartment(null);
        }}
        preselectedDoctorId={preselectedDoctorId}
        preselectedDepartment={preselectedDepartment}
      />

      <DoctorDetailModal
        doctor={doctorModalData}
        isOpen={!!doctorModalData}
        onClose={() => setDoctorModalData(null)}
        onBookAppointment={(docId) => handleOpenBooking(docId)}
      />

      <PrescriptionModal
        prescription={prescriptionModalData}
        isOpen={!!prescriptionModalData}
        onClose={() => setPrescriptionModalData(null)}
      />

      <LabReportModal
        report={labReportModalData}
        isOpen={!!labReportModalData}
        onClose={() => setLabReportModalData(null)}
      />

      <UploadRecordModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
      />

      <PaymentModal
        invoice={paymentModalData}
        isOpen={!!paymentModalData}
        onClose={() => setPaymentModalData(null)}
      />

      <Toast />

      <style>{`
        @media (max-width: 1024px) {
          .dashboard-main-area {
            margin-left: 0 !important;
          }
        }
        @media (max-width: 640px) {
          .dashboard-main-area main {
            padding: 16px !important;
          }
        }
      `}</style>
    </div>
  );
}
