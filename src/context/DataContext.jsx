import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_MEDICAL_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_LAB_REPORTS,
  INITIAL_PAYMENTS,
  DOCTORS,
} from '../data/mockData';
import {
  upsertAppointmentAcrossStores,
  patchAppointmentAcrossStores,
} from '../utils/appointmentSync';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  // Appointments state with local persistence
  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_appointments');
      return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    } catch {
      return INITIAL_APPOINTMENTS;
    }
  });

  // Medical records
  const [medicalRecords, setMedicalRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_records');
      return saved ? JSON.parse(saved) : INITIAL_MEDICAL_RECORDS;
    } catch {
      return INITIAL_MEDICAL_RECORDS;
    }
  });

  // Prescriptions
  const [prescriptions, setPrescriptions] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_prescriptions');
      return saved ? JSON.parse(saved) : INITIAL_PRESCRIPTIONS;
    } catch {
      return INITIAL_PRESCRIPTIONS;
    }
  });

  // Lab reports (exclude reports deleted by patient)
  const [labReports, setLabReports] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_reports');
      const list = saved ? JSON.parse(saved) : INITIAL_LAB_REPORTS;
      return Array.isArray(list) ? list.filter((r) => r && !r.deletedByPatient) : INITIAL_LAB_REPORTS;
    } catch {
      return INITIAL_LAB_REPORTS;
    }
  });

  // Lab test bookings (synced with Lab Portal & Super Admin)
  const [labBookings, setLabBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const syncBookings = () => {
      try {
        const saved = localStorage.getItem('inocare_lab_bookings');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setLabBookings((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch {}
    };
    const syncReports = () => {
      try {
        const saved = localStorage.getItem('inocare_lab_reports');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const visibleForPatient = parsed.filter((r) => r && !r.deletedByPatient);
            const serialized = JSON.stringify(visibleForPatient);
            setLabReports((prev) => (JSON.stringify(prev) === serialized ? prev : visibleForPatient));
          }
        }
      } catch {}
    };
    const syncNotifications = () => {
      try {
        const saved = localStorage.getItem('inocare_notifications');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setNotifications((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch {}
    };
    const syncAppointments = () => {
      try {
        const saved = localStorage.getItem('inocare_appointments');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setAppointments((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch {}
    };
    const handleStorage = (e) => {
      if (e.key === 'inocare_lab_bookings') syncBookings();
      if (e.key === 'inocare_lab_reports') syncReports();
      if (e.key === 'inocare_notifications') syncNotifications();
      if (e.key === 'inocare_appointments') syncAppointments();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_lab_bookings_updated', syncBookings);
    window.addEventListener('inocare_lab_reports_updated', syncReports);
    window.addEventListener('inocare_notifications_updated', syncNotifications);
    window.addEventListener('inocare_appointments_updated', syncAppointments);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_lab_bookings_updated', syncBookings);
      window.removeEventListener('inocare_lab_reports_updated', syncReports);
      window.removeEventListener('inocare_notifications_updated', syncNotifications);
      window.removeEventListener('inocare_appointments_updated', syncAppointments);
    };
  }, []);

  // Payments & Invoices
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_payments');
      return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
    } catch {
      return INITIAL_PAYMENTS;
    }
  });

  // Notifications
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_notifications');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  // Toast Notification state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => {
      setToast({ visible: false, message: '', type: 'success' });
    }, 4000);
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('inocare_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('inocare_records', JSON.stringify(medicalRecords));
  }, [medicalRecords]);

  useEffect(() => {
    localStorage.setItem('inocare_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('inocare_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Appointment actions
  const bookAppointment = (data) => {
    let dynamicDoctors = [];
    try {
      const adminSaved = JSON.parse(localStorage.getItem('inocare_admin_doctors') || '[]');
      const hospSaved = JSON.parse(localStorage.getItem('inocare_hosp_doctors') || '[]');
      dynamicDoctors = [...(Array.isArray(adminSaved) ? adminSaved : []), ...(Array.isArray(hospSaved) ? hospSaved : [])];
    } catch {}
    const doctor =
      dynamicDoctors.find((d) => d.id === data.doctorId) ||
      DOCTORS.find((d) => d.id === data.doctorId) || {
        name: data.doctorName || 'Dr. Medical Specialist',
        specialty: data.specialty || 'General Medicine',
        image: data.doctorImage || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
      };

    let currentUser = null;
    try {
      const savedUser = sessionStorage.getItem('inocare_user');
      if (savedUser) currentUser = JSON.parse(savedUser);
    } catch {}

    const newAppointment = {
      id: data.id || `apt-${Date.now().toString().slice(-4)}`,
      doctorId: data.doctorId || doctor.id,
      doctorName: doctor.name,
      doctorEmail: doctor.email || '',
      doctorSpecialty: doctor.specialty || doctor.specialization || 'General Medicine',
      department: data.department || doctor.specialty || doctor.specialization || 'General Medicine',
      doctorImage: doctor.image,
      patientId: data.patientId || currentUser?.patientId || currentUser?.id || 'INO-PAT-1082',
      patientName: data.patientName || currentUser?.fullName || currentUser?.name || 'Registered Patient',
      patientPhone: data.patientPhone || currentUser?.phone || '+91 98220 00111',
      hospitalId: data.hospitalId || doctor.hospitalId || '',
      hospitalName: data.hospitalName || doctor.hospitalName || doctor.hospital || 'INOCARE Central Pavilion',
      date: data.date,
      appointmentDate: data.date,
      time: data.timeSlot || '10:00 AM - 10:30 AM',
      timeSlot: data.timeSlot || '10:00 AM - 10:30 AM',
      type: data.type || 'In-Person Consultation',
      status: data.status || 'Upcoming',
      paymentStatus: data.paymentStatus || 'Paid',
      room: data.type === 'Video Teleconsultation' ? 'Secure Telehealth Portal' : 'Hospital OPD Room #204',
      fee: data.fee || doctor.fee || '500',
      symptoms: data.symptoms || 'General clinical consultation',
    };

    setAppointments((prev) => [newAppointment, ...prev]);

    upsertAppointmentAcrossStores(newAppointment);

    // Notify Super Admin Panel
    try {
      const adminNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
      adminNotifs.unshift({
        id: `notif-apt-${Date.now()}`,
        title: 'New Appointment Booked',
        message: `${newAppointment.patientName} booked with ${doctor.name} on ${data.date || 'Upcoming'}.`,
        time: 'Just now',
        type: 'appointment',
        link: '/superadmin/appointments',
        read: false,
      });
      localStorage.setItem('inocare_admin_notifications', JSON.stringify(adminNotifs));
      window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
    } catch {}

    // Also trigger notification
    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Appointment Booked Successfully',
      description: `Confirmed with ${doctor.name} on ${data.date} at ${data.timeSlot || '10:00 AM'}.`,
      time: 'Just now',
      type: 'appointment',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(`Appointment booked successfully with ${doctor.name}!`, 'success');
    return newAppointment;
  };

  const cancelAppointment = (appointmentId) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: 'Cancelled' } : apt
      )
    );
    patchAppointmentAcrossStores(appointmentId, { status: 'Cancelled' });
    showToast('Appointment has been cancelled.', 'info');
  };

  const rescheduleAppointment = (appointmentId, newDate, newTime) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId
          ? { ...apt, date: newDate, appointmentDate: newDate, time: newTime, timeSlot: newTime, status: 'Upcoming' }
          : apt
      )
    );
    patchAppointmentAcrossStores(appointmentId, {
      date: newDate,
      appointmentDate: newDate,
      time: newTime,
      timeSlot: newTime,
      status: 'Rescheduled',
    });
    showToast('Appointment rescheduled successfully.', 'success');
  };

  // Add Medical Record
  const addMedicalRecord = (recordData) => {
    const newRecord = {
      id: `rec-${Date.now().toString().slice(-4)}`,
      title: recordData.title,
      doctor: recordData.doctor || 'Dr. Self / External Lab',
      department: recordData.department || 'Diagnostics',
      date: recordData.date || new Date().toISOString().split('T')[0],
      category: recordData.category || 'General',
      fileSize: recordData.fileSize || '1.2 MB',
      fileType: 'PDF Document',
      summary: recordData.summary || 'Patient uploaded medical record document.',
    };

    setMedicalRecords((prev) => [newRecord, ...prev]);
    showToast('Medical record uploaded and encrypted securely.', 'success');
  };

  const deleteMedicalRecord = (recordId) => {
    setMedicalRecords((prev) => {
      const next = prev.filter((r) => r.id !== recordId);
      try {
        localStorage.setItem('inocare_records', JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast('Medical record deleted.', 'info');
  };

  // Book Laboratory Test (Syncs to Lab Portal & Super Admin)
  const bookLabTest = (bookingData) => {
    let currentUser = null;
    try {
      const savedUser = sessionStorage.getItem('inocare_user');
      if (savedUser) currentUser = JSON.parse(savedUser);
    } catch {}

    const todayStr = new Date().toISOString().split('T')[0];
    const patientName = bookingData.patientName || currentUser?.fullName || currentUser?.name || 'Registered Patient';
    const patientId = bookingData.patientId || currentUser?.patientId || currentUser?.id || 'INO-PAT-1082';
    const contact = bookingData.contact || currentUser?.phone || '+91 98220 00111';
    const amount = Number(bookingData.amount) || 500;
    const collectionType = bookingData.bookingType || 'Walk-in Lab Visit';

    const newBooking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId,
      patientName,
      patientAge: currentUser?.age || 32,
      patientGender: currentUser?.gender || 'Not specified',
      contact,
      patientPhone: contact,
      labId: bookingData.labId || '',
      labName: bookingData.labName || 'Diagnostic Laboratory',
      testId: bookingData.testId || '',
      testName: bookingData.testName,
      testCategory: bookingData.testCategory || 'Pathology',
      amount,
      bookingDate: todayStr,
      appointmentDate: bookingData.appointmentDate || todayStr,
      timeSlot: bookingData.timeSlot || '09:00 AM - 10:00 AM',
      bookingType: collectionType,
      collectionType,
      address: bookingData.address || '',
      paymentStatus: 'Pending',
      bookingStatus: 'Pending',
      status: 'Scheduled',
      notes: bookingData.notes || '',
    };

    setLabBookings((prev) => {
      const next = [newBooking, ...prev];
      try {
        localStorage.setItem('inocare_lab_bookings', JSON.stringify(next));
      } catch {}
      return next;
    });

    try {
      const adminSaved = localStorage.getItem('inocare_admin_lab_bookings');
      const adminList = adminSaved ? JSON.parse(adminSaved) : [];
      localStorage.setItem('inocare_admin_lab_bookings', JSON.stringify([newBooking, ...(Array.isArray(adminList) ? adminList : [])]));
    } catch {}

    try {
      window.dispatchEvent(new Event('inocare_lab_bookings_updated'));
    } catch {}

    try {
      const adminNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
      adminNotifs.unshift({
        id: `notif-lab-${Date.now()}`,
        title: 'New Lab Test Booked',
        message: `${patientName} booked ${newBooking.testName} at ${newBooking.labName} for ${newBooking.appointmentDate}.`,
        time: 'Just now',
        type: 'lab',
        link: '/superadmin/labs',
        read: false,
      });
      localStorage.setItem('inocare_admin_notifications', JSON.stringify(adminNotifs));
      window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
    } catch {}

    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Lab Test Booking Submitted',
      description: `${newBooking.testName} at ${newBooking.labName} scheduled for ${newBooking.appointmentDate} (${newBooking.timeSlot}).`,
      time: 'Just now',
      type: 'lab',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(`Lab test "${newBooking.testName}" booked at ${newBooking.labName}!`, 'success');
    return newBooking;
  };

  const deleteLabReport = (reportId) => {
    // Only hide/remove from the Patient's own view; keep it intact for the Lab Dashboard
    try {
      const saved = localStorage.getItem('inocare_lab_reports');
      const rawList = saved ? JSON.parse(saved) : [];
      if (Array.isArray(rawList)) {
        const nextRaw = rawList
          .map((r) => (r.id === reportId ? { ...r, deletedByPatient: true } : r))
          .filter((r) => !(r.deletedByPatient && r.deletedByLab));
        localStorage.setItem('inocare_lab_reports', JSON.stringify(nextRaw));
        window.dispatchEvent(new Event('inocare_lab_reports_updated'));
      }
    } catch {}
    setLabReports((prev) => prev.filter((r) => r.id !== reportId));
    showToast('Diagnostic report removed from your records.', 'info');
  };

  // Pay Invoice
  const payInvoice = (invoiceId) => {
    setPayments((prev) =>
      prev.map((pay) =>
        pay.id === invoiceId
          ? { ...pay, status: 'Paid', receiptId: `REC-${Math.floor(100000 + Math.random() * 900000)}` }
          : pay
      )
    );
    try {
      const adminNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
      adminNotifs.unshift({
        id: `notif-pay-${Date.now()}`,
        title: 'Patient Payment Completed',
        message: `Invoice ${invoiceId} was paid successfully.`,
        time: 'Just now',
        type: 'payment',
        link: '/superadmin/payments',
        read: false,
      });
      localStorage.setItem('inocare_admin_notifications', JSON.stringify(adminNotifs));
      window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
    } catch {}
    showToast('Payment completed successfully! Receipt generated.', 'success');
  };

  // Notification actions
  const markNotificationAsRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  };

  // Add Contact Inquiry (Syncs to Admin Panel)
  const addInquiry = (inquiryData) => {
    try {
      const saved = localStorage.getItem('inocare_admin_inquiries');
      const list = saved ? JSON.parse(saved) : [];
      const departmentLabels = {
        general: 'General Healthcare Inquiry',
        appointment: 'Doctor Appointment Booking',
        diagnostic: 'Diagnostic Lab & Pathology Reports',
        insurance: 'Insurance Pre-Auth & Billing',
        feedback: 'Feedback & Patient Experience',
      };
      const now = new Date();
      const submittedAt =
        now.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

      const newInquiry = {
        id: `inq-${Date.now().toString().slice(-4)}`,
        fullName: inquiryData.fullName || inquiryData.name || 'Anonymous Patient',
        email: inquiryData.email || 'patient@example.com',
        phone: inquiryData.phone || 'N/A',
        department: inquiryData.department || 'general',
        departmentLabel:
          departmentLabels[inquiryData.department] || inquiryData.department || 'General Healthcare Inquiry',
        message: inquiryData.message || '',
        status: 'New',
        submittedAt,
        timestamp: Date.now(),
        responseNote: '',
      };

      const updated = [newInquiry, ...list];
      localStorage.setItem('inocare_admin_inquiries', JSON.stringify(updated));
      try {
        window.dispatchEvent(new CustomEvent('inocare_inquiry_added', { detail: newInquiry }));
      } catch {}

      // Also create admin notification in localStorage
      const notifsSaved = localStorage.getItem('inocare_admin_notifications');
      const notifs = notifsSaved ? JSON.parse(notifsSaved) : [];
      notifs.unshift({
        id: `notif-${Date.now()}`,
        title: 'New Patient Contact Inquiry',
        message: `${newInquiry.fullName} sent an inquiry (${newInquiry.departmentLabel}): "${newInquiry.message.slice(0, 60)}..."`,
        time: 'Just now',
        type: 'inquiry',
        link: '/superadmin/inquiries',
        read: false,
      });
      localStorage.setItem('inocare_admin_notifications', JSON.stringify(notifs));
      try {
        window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
      } catch {}

      showToast('Your message has been sent to the hospital care team!', 'success');
      return newInquiry;
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <DataContext.Provider
      value={{
        appointments,
        medicalRecords,
        prescriptions,
        labReports,
        labBookings,
        payments,
        notifications,
        unreadCount,
        toast,
        showToast,
        bookAppointment,
        bookLabTest,
        deleteLabReport,
        cancelAppointment,
        rescheduleAppointment,
        addMedicalRecord,
        deleteMedicalRecord,
        payInvoice,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addInquiry,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
