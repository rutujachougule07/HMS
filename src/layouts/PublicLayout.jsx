import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import AppointmentModal from '../components/AppointmentModal';
import DoctorDetailModal from '../components/DoctorDetailModal';
import Toast from '../components/Toast';

export default function PublicLayout() {
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [detailDoctor, setDetailDoctor] = useState(null);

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
        // Department object passed directly
        dept = doctorOrId;
        docId = doctorOrId.doctorId || null;
      } else if (doctorOrId.id) {
        docId = doctorOrId.id;
      }
    }

    setSelectedDoctorId(docId);
    setSelectedDepartment(dept);
    setBookingModalOpen(true);
  };

  const handleOpenDoctorDetail = (doctor) => {
    setDetailDoctor(doctor);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header onOpenBooking={() => handleOpenBooking()} />
      <main style={{ flex: 1, minHeight: '60vh' }}>
        <Outlet
          context={{
            onOpenBooking: handleOpenBooking,
            onViewDoctor: handleOpenDoctorDetail,
          }}
        />
      </main>
      <Footer />

      <AppointmentModal
        isOpen={bookingModalOpen}
        onClose={() => {
          setBookingModalOpen(false);
          setSelectedDoctorId(null);
          setSelectedDepartment(null);
        }}
        preselectedDoctorId={selectedDoctorId}
        preselectedDepartment={selectedDepartment}
      />

      <DoctorDetailModal
        doctor={detailDoctor}
        isOpen={!!detailDoctor}
        onClose={() => setDetailDoctor(null)}
        onBookAppointment={(docId) => handleOpenBooking(docId)}
      />

      <Toast />
    </div>
  );
}
