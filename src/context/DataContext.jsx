import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { auth } from '../firebase';
import {
  saveInquiryToFirestore,
  hydrateAuthenticatedFromFirestore,
} from '../services/firestoreSync';
import { useAuth } from './AuthContext';
import {
  isDemoPatientAccount,
  loadScopedSlice,
  matchesPatient,
  mergeScopedSliceIntoStorage,
  readStorageArraySafe,
  sanitizeScopeKey,
} from '../utils/accountScope';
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
  getMergedAllAppointments,
  upsertAppointmentAcrossStores,
  patchAppointmentAcrossStores,
} from '../utils/appointmentSync';

const DataContext = createContext(null);

const getPatientStamp = (patientOwner) => {
  if (!patientOwner) return {};
  const ownerUid = patientOwner.uid || auth.currentUser?.uid;
  return {
    ...(ownerUid ? { uid: ownerUid, patientUid: ownerUid } : {}),
    patientId: patientOwner.patientId || patientOwner.id || '',
    patientName: patientOwner.fullName || patientOwner.name || '',
    patientEmail: patientOwner.email || '',
  };
};

const matchesPatientOrder = (ord, patientOwner) => {
  if (!ord || !patientOwner) return false;
  if (matchesPatient(ord, patientOwner)) return true;
  const ordPatId = String(ord.patientId || '').trim().toUpperCase();
  const ownerName = String(patientOwner.fullName || patientOwner.name || '').trim().toLowerCase();
  const ordName = String(ord.patientName || '').trim().toLowerCase();
  return ordPatId === 'INO-PATIENT' && Boolean(ownerName) && ordName === ownerName;
};

const loadAllPatientData = (patientOwner, scopeKey) => {
  if (!patientOwner) {
    return {
      scope: scopeKey,
      appointments: [],
      medicalRecords: [],
      prescriptions: [],
      pharmacyOrders: [],
      labReports: [],
      labBookings: [],
      payments: [],
      notifications: [],
    };
  }
  const stamp = getPatientStamp(patientOwner);
  const isDemo = isDemoPatientAccount(patientOwner);

  const directAppointments = loadScopedSlice({
    storageKey: 'inocare_appointments',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo,
    demoFallback: INITIAL_APPOINTMENTS,
    stampFields: stamp,
    seedId: `pat_apt_${scopeKey}`,
  });

  // Merge latest statuses from cross-portal appointment stores (doctor / hospital / admin)
  const mergedCrossPortal = getMergedAllAppointments().filter((a) => matchesPatient(a, patientOwner));
  const mergedAptMap = new Map();
  directAppointments.forEach((a) => {
    if (a && a.id) mergedAptMap.set(a.id, a);
  });
  mergedCrossPortal.forEach((a) => {
    if (!a || !a.id) return;
    const prev = mergedAptMap.get(a.id);
    mergedAptMap.set(a.id, prev ? { ...prev, ...a } : a);
  });
  const appointments = Array.from(mergedAptMap.values());

  const medicalRecords = loadScopedSlice({
    storageKey: 'inocare_records',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo,
    demoFallback: INITIAL_MEDICAL_RECORDS,
    stampFields: stamp,
    seedId: `pat_rec_${scopeKey}`,
  });

  const rawPrescriptions = loadScopedSlice({
    storageKey: 'inocare_prescriptions',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo,
    demoFallback: INITIAL_PRESCRIPTIONS,
    stampFields: stamp,
    seedId: `pat_rx_${scopeKey}`,
  });
  const prescriptions = rawPrescriptions.filter((rx) => rx && rx.sentToPatient !== false);

  const rawReports = loadScopedSlice({
    storageKey: 'inocare_lab_reports',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo,
    demoFallback: INITIAL_LAB_REPORTS,
    stampFields: stamp,
    seedId: `pat_labrep_${scopeKey}`,
  });
  const labReports = rawReports.filter((r) => r && !r.deletedByPatient);

  const labBookings = loadScopedSlice({
    storageKey: 'inocare_lab_bookings',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo: false,
    demoFallback: [],
    stampFields: stamp,
  });

  // Merge pharmacy orders across portal & admin stores for this patient
  const orderMap = new Map();
  readStorageArraySafe('inocare_admin_pharmacy_orders').forEach((o) => {
    if (o && o.id) orderMap.set(o.id, o);
  });
  readStorageArraySafe('inocare_pharmacy_orders').forEach((o) => {
    if (o && o.id) orderMap.set(o.id, { ...(orderMap.get(o.id) || {}), ...o });
  });
  const pharmacyOrders = Array.from(orderMap.values()).filter((o) =>
    matchesPatientOrder(o, patientOwner)
  );

  const payments = loadScopedSlice({
    storageKey: 'inocare_payments',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo,
    demoFallback: INITIAL_PAYMENTS,
    stampFields: stamp,
    seedId: `pat_pay_${scopeKey}`,
  });

  const rawNotifications = loadScopedSlice({
    storageKey: 'inocare_notifications',
    owner: patientOwner,
    matchesFn: matchesPatient,
    isDemo,
    demoFallback: INITIAL_NOTIFICATIONS,
    stampFields: stamp,
    seedId: `pat_notif_${scopeKey}`,
  });

  // Backfill confirmation/report notifications for already-confirmed appointments or lab tests
  const existingNotifs = [...rawNotifications];
  const synthesized = [];

  for (const apt of appointments) {
    if (!apt || !apt.id) continue;
    const statusLower = String(apt.status || '').toLowerCase();
    if (statusLower !== 'confirmed' && statusLower !== 'rescheduled') continue;
    const deterministicId = `notif-apt-confirmed-${apt.id}`;
    const alreadyExists = existingNotifs.some(
      (n) =>
        n &&
        (n.id === deterministicId ||
          n.appointmentId === apt.id ||
          (n.type === 'appointment' && String(n.title || '').toLowerCase().includes('confirmed') && apt.doctorName && String(n.description || '').includes(apt.doctorName)))
    );
    if (!alreadyExists) {
      const docName = apt.doctorName || 'Your Doctor';
      const aptDate = apt.appointmentDate || apt.date || '';
      const aptTime = apt.timeSlot || apt.time || '';
      const desc = `Your appointment with ${docName}${aptDate ? ` on ${aptDate}` : ''}${aptTime ? ` at ${aptTime}` : ''} has been confirmed.`;
      synthesized.push({
        id: deterministicId,
        ...stamp,
        appointmentId: apt.id,
        title: 'Appointment Confirmed by Doctor',
        description: desc,
        message: desc,
        time: 'Confirmed',
        type: 'appointment',
        link: '/dashboard/appointments',
        read: false,
      });
    }
  }

  for (const bk of labBookings) {
    if (!bk || !bk.id) continue;
    const bkStatus = String(bk.bookingStatus || bk.status || '').toLowerCase();
    if (bkStatus !== 'confirmed') continue;
    const deterministicId = `notif-lab-confirmed-${bk.id}`;
    const alreadyExists = existingNotifs.some(
      (n) =>
        n &&
        (n.id === deterministicId ||
          n.bookingId === bk.id ||
          (n.type === 'lab' && String(n.title || '').toLowerCase().includes('confirmed') && bk.testName && String(n.description || '').includes(bk.testName)))
    );
    if (!alreadyExists) {
      const labName = bk.labName || 'Diagnostic Laboratory';
      const testName = bk.testName || 'Lab Test';
      const dateStr = bk.appointmentDate || bk.bookingDate || '';
      const timeSlot = bk.timeSlot || '';
      const desc = `Your ${testName} booking at ${labName}${dateStr ? ` on ${dateStr}` : ''}${timeSlot ? ` (${timeSlot})` : ''} has been confirmed.`;
      synthesized.push({
        id: deterministicId,
        ...stamp,
        bookingId: bk.id,
        title: 'Lab Test Booking Confirmed',
        description: desc,
        message: desc,
        time: 'Confirmed',
        type: 'lab',
        link: '/dashboard/lab-reports',
        read: false,
      });
    }
  }

  for (const rep of labReports) {
    if (!rep || !rep.id) continue;
    const repStatus = String(rep.status || '').toLowerCase();
    if (!['published', 'completed', 'uploaded'].includes(repStatus)) continue;
    const deterministicId = `notif-lab-report-${rep.id}`;
    const alreadyExists = existingNotifs.some(
      (n) =>
        n &&
        (n.id === deterministicId ||
          (n.type === 'lab' && String(n.title || '').toLowerCase().includes('report') && rep.testName && String(n.description || '').includes(rep.testName)))
    );
    if (!alreadyExists) {
      const labName = rep.labName || rep.laboratory || 'Diagnostic Laboratory';
      const desc = `Your ${rep.testName || 'diagnostic'} report from ${labName} is ready to view & download.`;
      synthesized.push({
        id: deterministicId,
        ...stamp,
        title: 'Diagnostic Lab Report Published',
        description: desc,
        message: desc,
        time: rep.uploadDate || 'Ready',
        type: 'lab',
        link: '/dashboard/lab-reports',
        read: false,
      });
    }
  }

  for (const rx of prescriptions) {
    if (!rx || !rx.id) continue;
    const rxCode = rx.prescriptionId || rx.rxNumber || rx.id;
    const deterministicId = `notif-rx-${rx.id}`;
    const alreadyExists = existingNotifs.some(
      (n) =>
        n &&
        (n.id === deterministicId ||
          n.prescriptionId === rxCode ||
          (n.type === 'prescription' && rxCode && String(n.title || '').includes(rxCode)))
    );
    if (!alreadyExists) {
      const docName = rx.doctorName || 'Your Doctor';
      const medList = Array.isArray(rx.medications)
        ? rx.medications
        : Array.isArray(rx.medicines)
        ? rx.medicines
        : [];
      const desc = `${docName} sent a digital prescription${rx.diagnosis ? ` for ${rx.diagnosis}` : ''}${medList.length ? ` (${medList.length} medicine${medList.length > 1 ? 's' : ''})` : ''} to your dashboard.`;
      synthesized.push({
        id: deterministicId,
        ...stamp,
        prescriptionId: rxCode,
        title: `New Digital Prescription (${rxCode})`,
        description: desc,
        message: desc,
        time: rx.date || 'New',
        type: 'prescription',
        link: '/dashboard/prescriptions',
        read: false,
      });
    }
  }

  for (const ord of pharmacyOrders) {
    if (!ord || !ord.id) continue;
    const st = String(ord.status || '');
    const stLower = st.toLowerCase();
    if (!['confirmed', 'verified', 'processing', 'ready for delivery', 'out for delivery', 'delivered'].includes(stLower)) {
      continue;
    }
    const statusSlug = stLower.replace(/[^a-z0-9]+/g, '-');
    const deterministicId = `notif-pharma-${statusSlug}-${ord.id}`;
    const alreadyExists = existingNotifs.some(
      (n) =>
        n &&
        (n.id === deterministicId ||
          (n.type === 'pharmacy' && n.orderId === ord.id && String(n.title || '').toLowerCase().includes(stLower)))
    );
    if (!alreadyExists) {
      const pharmaName = ord.pharmacyName || 'INOCARE Pharmacy';
      const medCount = Array.isArray(ord.medicines) ? ord.medicines.length : 0;
      const title =
        stLower === 'confirmed'
          ? `Prescription Order Confirmed (${ord.id})`
          : stLower === 'verified'
          ? `Prescription Verified (${ord.id})`
          : `Pharmacy Order ${st} (${ord.id})`;
      const desc = `${pharmaName} marked your prescription order (${medCount} item${medCount === 1 ? '' : 's'}) as ${st}.`;
      synthesized.push({
        id: deterministicId,
        ...stamp,
        orderId: ord.id,
        pharmacyName: pharmaName,
        title,
        description: desc,
        message: desc,
        time: ord.orderDate || st,
        type: 'pharmacy',
        link: '/dashboard/prescriptions',
        tab: 'orders',
        read: false,
      });
    }
  }

  const notifications = [...synthesized, ...existingNotifs];

  return {
    scope: scopeKey,
    appointments,
    medicalRecords,
    prescriptions,
    pharmacyOrders,
    labReports,
    labBookings,
    payments,
    notifications,
  };
};

export const DataProvider = ({ children }) => {
  const { user } = useAuth();

  const patientOwner = useMemo(() => {
    if (!user) return null;
    if (!user.role || user.role === 'patient') return user;
    return null;
  }, [user]);

  const patientScopeKey = useMemo(() => {
    if (!patientOwner) return 'guest';
    return sanitizeScopeKey(
      patientOwner.uid || patientOwner.id || patientOwner.patientId || patientOwner.email
    );
  }, [patientOwner]);

  const patientStamp = useMemo(() => getPatientStamp(patientOwner), [patientOwner]);

  const [patientState, setPatientState] = useState(() =>
    loadAllPatientData(patientOwner, patientScopeKey)
  );

  // Reload isolated data whenever the logged-in patient changes
  useEffect(() => {
    setPatientState(loadAllPatientData(patientOwner, patientScopeKey));
  }, [patientOwner, patientScopeKey]);

  const {
    appointments,
    medicalRecords,
    prescriptions,
    pharmacyOrders = [],
    labReports,
    labBookings,
    payments,
    notifications,
  } = patientState;

  const updateSlice = useCallback((key, updater) => {
    setPatientState((prev) => {
      const currentSlice = prev[key] || [];
      const nextSlice = typeof updater === 'function' ? updater(currentSlice) : updater;
      return { ...prev, [key]: nextSlice };
    });
  }, []);

  // Sync cross-portal updates (appointments, lab bookings, lab reports, notifications, prescriptions)
  useEffect(() => {
    if (!patientOwner) return;

    const refreshAll = () => {
      setPatientState((prev) => {
        const fresh = loadAllPatientData(patientOwner, patientScopeKey);
        return JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh;
      });
    };

    const handleStorage = (e) => {
      if (
        e.key === 'inocare_lab_bookings' ||
        e.key === 'inocare_lab_reports' ||
        e.key === 'inocare_notifications' ||
        e.key === 'inocare_appointments' ||
        e.key === 'inocare_prescriptions' ||
        e.key === 'inocare_pharmacy_orders' ||
        e.key === 'inocare_admin_pharmacy_orders' ||
        e.key === 'inocare_records' ||
        e.key === 'inocare_payments'
      ) {
        refreshAll();
      }
    };
    const handleFocusRefresh = () => {
      if (auth.currentUser) {
        hydrateAuthenticatedFromFirestore(auth.currentUser)
          .then(refreshAll)
          .catch(() => refreshAll());
      } else {
        refreshAll();
      }
    };
    if (auth.currentUser) {
      hydrateAuthenticatedFromFirestore(auth.currentUser)
        .then(refreshAll)
        .catch(() => {});
    }

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocusRefresh);
    window.addEventListener('inocare_lab_bookings_updated', refreshAll);
    window.addEventListener('inocare_lab_reports_updated', refreshAll);
    window.addEventListener('inocare_notifications_updated', refreshAll);
    window.addEventListener('inocare_appointments_updated', refreshAll);
    window.addEventListener('inocare_prescriptions_updated', refreshAll);
    window.addEventListener('inocare_pharmacy_orders_updated', refreshAll);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocusRefresh);
      window.removeEventListener('inocare_lab_bookings_updated', refreshAll);
      window.removeEventListener('inocare_lab_reports_updated', refreshAll);
      window.removeEventListener('inocare_notifications_updated', refreshAll);
      window.removeEventListener('inocare_appointments_updated', refreshAll);
      window.removeEventListener('inocare_prescriptions_updated', refreshAll);
      window.removeEventListener('inocare_pharmacy_orders_updated', refreshAll);
    };
  }, [patientOwner, patientScopeKey]);

  // Toast Notification state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => {
      setToast({ visible: false, message, type: 'success' });
    }, 4000);
  };

  // Persist ONLY this patient's slice into shared stores when state matches active scope
  useEffect(() => {
    if (!patientOwner || patientState.scope !== patientScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_appointments',
      ownSlice: appointments,
      owner: patientOwner,
      matchesFn: matchesPatient,
      stampFields: patientStamp,
    });
  }, [appointments, patientOwner, patientScopeKey, patientState.scope, patientStamp]);

  useEffect(() => {
    if (!patientOwner || patientState.scope !== patientScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_records',
      ownSlice: medicalRecords,
      owner: patientOwner,
      matchesFn: matchesPatient,
      stampFields: patientStamp,
    });
  }, [medicalRecords, patientOwner, patientScopeKey, patientState.scope, patientStamp]);

  useEffect(() => {
    if (!patientOwner || patientState.scope !== patientScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_payments',
      ownSlice: payments,
      owner: patientOwner,
      matchesFn: matchesPatient,
      stampFields: patientStamp,
    });
  }, [payments, patientOwner, patientScopeKey, patientState.scope, patientStamp]);

  useEffect(() => {
    if (!patientOwner || patientState.scope !== patientScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_notifications',
      ownSlice: notifications,
      owner: patientOwner,
      matchesFn: matchesPatient,
      stampFields: patientStamp,
    });
  }, [notifications, patientOwner, patientScopeKey, patientState.scope, patientStamp]);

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

    let currentUser = patientOwner;
    if (!currentUser) {
      try {
        const savedUser = sessionStorage.getItem('inocare_user');
        if (savedUser) currentUser = JSON.parse(savedUser);
      } catch {}
    }

    const ownerUid = auth.currentUser?.uid || currentUser?.uid;
    const newAppointment = {
      id: data.id || `apt-${Date.now().toString().slice(-4)}`,
      ...(ownerUid ? { uid: ownerUid, patientUid: ownerUid } : {}),
      doctorId: data.doctorId || doctor.id,
      doctorName: doctor.name,
      doctorEmail: doctor.email || '',
      doctorSpecialty: doctor.specialty || doctor.specialization || 'General Medicine',
      department: data.department || doctor.specialty || doctor.specialization || 'General Medicine',
      doctorImage: doctor.image,
      patientId: data.patientId || currentUser?.patientId || currentUser?.id || 'INO-PAT-1082',
      patientName: data.patientName || currentUser?.fullName || currentUser?.name || 'Registered Patient',
      patientEmail: data.patientEmail || currentUser?.email || '',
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

    updateSlice('appointments', (prev) => [newAppointment, ...prev]);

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

    // Also trigger notification for this patient
    const isPendingApproval = String(newAppointment.status || '').toLowerCase() === 'pending';
    const newNotif = {
      id: `notif-${Date.now()}`,
      ...patientStamp,
      title: isPendingApproval ? 'Appointment Request Submitted' : 'Appointment Booked Successfully',
      description: isPendingApproval
        ? `Request sent to ${doctor.name} for ${data.date} at ${data.timeSlot || '10:00 AM'}. Awaiting doctor confirmation.`
        : `Confirmed with ${doctor.name} on ${data.date} at ${data.timeSlot || '10:00 AM'}.`,
      time: 'Just now',
      type: 'appointment',
      link: '/dashboard/appointments',
      read: false,
    };
    updateSlice('notifications', (prev) => [newNotif, ...prev]);

    showToast(`Appointment booked successfully with ${doctor.name}!`, 'success');
    return newAppointment;
  };

  const cancelAppointment = (appointmentId) => {
    updateSlice('appointments', (prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: 'Cancelled' } : apt
      )
    );
    patchAppointmentAcrossStores(appointmentId, { status: 'Cancelled' });
    showToast('Appointment has been cancelled.', 'info');
  };

  const rescheduleAppointment = (appointmentId, newDate, newTime) => {
    updateSlice('appointments', (prev) =>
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
    const ownerUid = auth.currentUser?.uid || patientOwner?.uid;
    const newRecord = {
      id: `rec-${Date.now().toString().slice(-4)}`,
      ...patientStamp,
      ...(ownerUid ? { uid: ownerUid, patientUid: ownerUid } : {}),
      title: recordData.title,
      doctor: recordData.doctor || 'Dr. Self / External Lab',
      department: recordData.department || 'Diagnostics',
      date: recordData.date || new Date().toISOString().split('T')[0],
      category: recordData.category || 'General',
      fileSize: recordData.fileSize || '1.2 MB',
      fileType: 'PDF Document',
      summary: recordData.summary || 'Patient uploaded medical record document.',
    };

    updateSlice('medicalRecords', (prev) => [newRecord, ...prev]);
    showToast('Medical record uploaded and encrypted securely.', 'success');
  };

  const deleteMedicalRecord = (recordId) => {
    updateSlice('medicalRecords', (prev) => prev.filter((r) => r.id !== recordId));
    showToast('Medical record deleted.', 'info');
  };

  // Book Laboratory Test (Syncs to Lab Portal & Super Admin)
  const bookLabTest = (bookingData) => {
    let currentUser = patientOwner;
    if (!currentUser) {
      try {
        const savedUser = sessionStorage.getItem('inocare_user');
        if (savedUser) currentUser = JSON.parse(savedUser);
      } catch {}
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const patientName = bookingData.patientName || currentUser?.fullName || currentUser?.name || 'Registered Patient';
    const patientId = bookingData.patientId || currentUser?.patientId || currentUser?.id || 'INO-PAT-1082';
    const patientEmail = bookingData.patientEmail || currentUser?.email || '';
    const contact = bookingData.contact || currentUser?.phone || '+91 98220 00111';
    const amount = Number(bookingData.amount) || 500;
    const collectionType = bookingData.bookingType || 'Walk-in Lab Visit';

    const ownerUid = auth.currentUser?.uid || currentUser?.uid;
    const newBooking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      ...(ownerUid ? { uid: ownerUid, patientUid: ownerUid } : {}),
      patientId,
      patientName,
      patientEmail,
      patientAge: currentUser?.age || 32,
      patientGender: currentUser?.gender || 'Not specified',
      contact,
      patientPhone: contact,
      labId: bookingData.labId || '',
      labName: bookingData.labName || 'Diagnostic Laboratory',
      labEmail: bookingData.labEmail || '',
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

    updateSlice('labBookings', (prev) => {
      const next = [newBooking, ...prev];
      if (patientOwner) {
        mergeScopedSliceIntoStorage({
          storageKey: 'inocare_lab_bookings',
          ownSlice: next,
          owner: patientOwner,
          matchesFn: matchesPatient,
          stampFields: patientStamp,
        });
      }
      return next;
    });

    try {
      const adminSaved = localStorage.getItem('inocare_admin_lab_bookings');
      const adminList = adminSaved ? JSON.parse(adminSaved) : [];
      localStorage.setItem(
        'inocare_admin_lab_bookings',
        JSON.stringify([newBooking, ...(Array.isArray(adminList) ? adminList : [])])
      );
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
      ...patientStamp,
      title: 'Lab Test Booking Submitted',
      description: `${newBooking.testName} at ${newBooking.labName} scheduled for ${newBooking.appointmentDate} (${newBooking.timeSlot}).`,
      time: 'Just now',
      type: 'lab',
      read: false,
    };
    updateSlice('notifications', (prev) => [newNotif, ...prev]);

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
    updateSlice('labReports', (prev) => prev.filter((r) => r.id !== reportId));
    showToast('Diagnostic report removed from your records.', 'info');
  };

  // Pay Invoice
  const payInvoice = (invoiceId) => {
    const ownerUid = auth.currentUser?.uid || patientOwner?.uid;
    updateSlice('payments', (prev) =>
      prev.map((pay) =>
        pay.id === invoiceId
          ? {
              ...pay,
              ...patientStamp,
              ...(ownerUid && !pay.uid ? { uid: ownerUid, patientUid: ownerUid } : {}),
              status: 'Paid',
              receiptId: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
            }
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
    updateSlice('notifications', (prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    updateSlice('notifications', (prev) => prev.map((n) => ({ ...n, read: true })));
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

      const ownerUid = auth.currentUser?.uid;
      const newInquiry = {
        id: `inq-${Date.now().toString().slice(-4)}`,
        ...(ownerUid ? { uid: ownerUid } : {}),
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
      saveInquiryToFirestore(newInquiry).catch((err) => {
        console.warn('Could not save inquiry directly to Firestore:', err?.message || err);
      });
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
        pharmacyOrders,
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
