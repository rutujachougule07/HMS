import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebase';
import {
  saveUserProfileToFirestore,
  savePatientNotificationToFirestore,
  savePatientPrescriptionToFirestore,
} from '../../services/firestoreSync';
import { useAuth } from '../../context/AuthContext';
import { mergeDoctorsLists, readStorageArray } from '../../utils/doctorSync';
import {
  getMergedAllAppointments,
  upsertAppointmentAcrossStores,
  patchAppointmentAcrossStores,
} from '../../utils/appointmentSync';
import {
  isDemoDoctorAccount,
  loadScopedSlice,
  matchesDoctor,
  mergeScopedSliceIntoStorage,
  readStorageArraySafe,
  sanitizeScopeKey,
  writeStorageJsonIfChanged,
} from '../../utils/accountScope';
import {
  DEFAULT_DOCTORS,
  INITIAL_DOCTOR_SCHEDULE,
  INITIAL_PATIENTS,
  INITIAL_DOCTOR_APPOINTMENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_REPORTS,
  INITIAL_CONSULTATION_RECORDS,
  resolveDoctorProfile,
} from '../data/doctorMockData';

const DoctorContext = createContext(null);

const getDoctorStamp = (docObj) => {
  if (!docObj) return {};
  return {
    doctorId: docObj.id || '',
    doctorName: docObj.name || docObj.fullName || '',
    doctorEmail: docObj.email || '',
  };
};

const loadAllDoctorSlices = (doctor, scopeKey) => {
  if (!doctor) {
    return {
      scope: scopeKey,
      patients: [],
      prescriptions: [],
      reports: [],
      consultations: [],
    };
  }
  const isDemo = isDemoDoctorAccount(doctor);
  const stamp = getDoctorStamp(doctor);

  return {
    scope: scopeKey,
    patients: loadScopedSlice({
      storageKey: 'inocare_doctor_patients',
      owner: doctor,
      matchesFn: matchesDoctor,
      isDemo,
      demoFallback: INITIAL_PATIENTS,
      stampFields: stamp,
      seedId: `doc_pat_${scopeKey}`,
    }),
    prescriptions: loadScopedSlice({
      storageKey: 'inocare_doctor_prescriptions',
      owner: doctor,
      matchesFn: matchesDoctor,
      isDemo,
      demoFallback: INITIAL_PRESCRIPTIONS,
      stampFields: stamp,
      seedId: `doc_rx_${scopeKey}`,
    }),
    reports: loadScopedSlice({
      storageKey: 'inocare_doctor_reports',
      owner: doctor,
      matchesFn: matchesDoctor,
      isDemo,
      demoFallback: INITIAL_REPORTS,
      stampFields: stamp,
      seedId: `doc_rep_${scopeKey}`,
    }),
    consultations: loadScopedSlice({
      storageKey: 'inocare_doctor_consultations',
      owner: doctor,
      matchesFn: matchesDoctor,
      isDemo,
      demoFallback: INITIAL_CONSULTATION_RECORDS,
      stampFields: stamp,
      seedId: `doc_con_${scopeKey}`,
    }),
  };
};

export const DoctorProvider = ({ children }) => {
  const { user } = useAuth();

  // 1. Doctors List (Synced with Admin & Hospital localStorage)
  const [doctors, setDoctors] = useState(() => {
    try {
      return mergeDoctorsLists(
        readStorageArray('inocare_admin_doctors'),
        readStorageArray('inocare_hosp_doctors')
      );
    } catch {
      return [];
    }
  });

  // Current Logged-in Doctor
  const [currentDoctor, setCurrentDoctor] = useState(() => {
    try {
      const pool = mergeDoctorsLists(
        readStorageArray('inocare_admin_doctors'),
        readStorageArray('inocare_hosp_doctors')
      );
      const savedDoc = sessionStorage.getItem('inocare_doctor_user');
      if (savedDoc) {
        const parsed = JSON.parse(savedDoc);
        if (parsed && parsed.name) return parsed;
      }
      const savedUser = sessionStorage.getItem('inocare_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed?.role === 'doctor') {
          return resolveDoctorProfile(parsed.email || parsed.fullName, pool);
        }
      }
      return null;
    } catch {
      return null;
    }
  });

  // Automatically sync currentDoctor when Auth user logs in/switches accounts or logs out
  useEffect(() => {
    if (user?.role === 'doctor') {
      const pool = mergeDoctorsLists(
        readStorageArray('inocare_admin_doctors'),
        readStorageArray('inocare_hosp_doctors')
      );
      const resolved = resolveDoctorProfile(user.email || user.fullName || user.id, pool);
      const mergedDoc = {
        ...resolved,
        ...(user.uid ? { uid: user.uid } : {}),
        ...(user.email ? { email: user.email } : {}),
        ...(user.fullName && !resolved.name ? { name: user.fullName } : {}),
      };
      setCurrentDoctor((prev) =>
        prev?.id === mergedDoc.id && prev?.email?.toLowerCase() === mergedDoc.email?.toLowerCase()
          ? prev
          : mergedDoc
      );
      try {
        sessionStorage.setItem('inocare_doctor_user', JSON.stringify(mergedDoc));
      } catch {}
    } else if (!user) {
      try {
        if (!sessionStorage.getItem('inocare_doctor_user')) {
          setCurrentDoctor(null);
        }
      } catch {}
    }
  }, [user]);

  const doctorScopeKey = useMemo(() => {
    if (!currentDoctor) return 'none';
    return sanitizeScopeKey(currentDoctor.id || currentDoctor.email || currentDoctor.name);
  }, [currentDoctor]);

  const doctorStamp = useMemo(() => getDoctorStamp(currentDoctor), [currentDoctor]);
  const isDemoDoc = useMemo(() => isDemoDoctorAccount(currentDoctor), [currentDoctor]);

  // Switch or set the active logged-in doctor
  const switchLoggedInDoctor = (doctorOrIdentifier) => {
    let resolved = null;
    if (typeof doctorOrIdentifier === 'string') {
      resolved = resolveDoctorProfile(doctorOrIdentifier, doctors);
    } else if (doctorOrIdentifier && typeof doctorOrIdentifier === 'object') {
      resolved = doctorOrIdentifier;
    }
    if (resolved) {
      setCurrentDoctor(resolved);
      try {
        sessionStorage.setItem('inocare_doctor_user', JSON.stringify(resolved));
        localStorage.setItem('inocare_doctor_user', JSON.stringify(resolved));
      } catch {}
      setDoctors((prev) => {
        const exists = prev.some((d) => d.id === resolved.id || d.email === resolved.email);
        if (!exists) {
          return [resolved, ...prev];
        }
        return prev.map((d) => (d.id === resolved.id ? { ...d, ...resolved } : d));
      });
      return resolved;
    }
    return null;
  };

  // Sync when storage changes or custom doctor update events fire
  useEffect(() => {
    const syncMergedDoctors = (e) => {
      try {
        const merged = mergeDoctorsLists(
          readStorageArray('inocare_admin_doctors'),
          readStorageArray('inocare_hosp_doctors')
        );
        setDoctors(merged);
        if (e?.detail?.doctorId) {
          const matched = merged.find((d) => d.id === e.detail.doctorId);
          if (matched && currentDoctor?.id === matched.id) {
            setCurrentDoctor(matched);
          }
        }
      } catch {}
    };

    const handleStorageChange = (e) => {
      if (e.key === 'inocare_doctor_user' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.name) {
            setCurrentDoctor(parsed);
          }
        } catch {}
      }
      if (e.key === 'inocare_admin_doctors' || e.key === 'inocare_hosp_doctors') {
        syncMergedDoctors();
      }
    };

    const handleCustomDoctorUpdate = (e) => {
      syncMergedDoctors(e);
    };

    const handleDoctorLoginSync = (e) => {
      if (e.detail && e.detail.name) {
        setCurrentDoctor(e.detail);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('inocare_doctors_updated', handleCustomDoctorUpdate);
    window.addEventListener('inocare_hosp_doctors_updated', handleCustomDoctorUpdate);
    window.addEventListener('inocare_doctor_logged_in', handleDoctorLoginSync);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('inocare_doctors_updated', handleCustomDoctorUpdate);
      window.removeEventListener('inocare_hosp_doctors_updated', handleCustomDoctorUpdate);
      window.removeEventListener('inocare_doctor_logged_in', handleDoctorLoginSync);
    };
  }, [currentDoctor]);

  // 2. Doctor Schedule (already per-doctor)
  const [schedule, setSchedule] = useState(() => {
    try {
      const key = `inocare_doctor_schedule_${currentDoctor?.id || 'doc-rahul'}`;
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : INITIAL_DOCTOR_SCHEDULE;
    } catch {
      return INITIAL_DOCTOR_SCHEDULE;
    }
  });

  // 3. Per-Doctor Scoped Clinical Data (Patients, Prescriptions, Reports, Consultations)
  const [docState, setDocState] = useState(() =>
    loadAllDoctorSlices(currentDoctor, doctorScopeKey)
  );

  useEffect(() => {
    setDocState(loadAllDoctorSlices(currentDoctor, doctorScopeKey));
  }, [currentDoctor, doctorScopeKey]);

  const { patients, prescriptions, reports, consultations } = docState;

  const updateDocSlice = useCallback((sliceKey, updater) => {
    setDocState((prev) => {
      const currentList = prev[sliceKey] || [];
      const nextList = typeof updater === 'function' ? updater(currentList) : updater;
      return { ...prev, [sliceKey]: nextList };
    });
  }, []);

  const setPatients = useCallback((updater) => updateDocSlice('patients', updater), [updateDocSlice]);
  const setPrescriptions = useCallback((updater) => updateDocSlice('prescriptions', updater), [updateDocSlice]);
  const setReports = useCallback((updater) => updateDocSlice('reports', updater), [updateDocSlice]);
  const setConsultations = useCallback((updater) => updateDocSlice('consultations', updater), [updateDocSlice]);

  // 4. Appointments (shared cross-portal pool; filtered strictly to currentDoctor below)
  const [appointments, setAppointments] = useState(() => {
    try {
      const merged = getMergedAllAppointments();
      if (merged.length > 0) return merged;
      return isDemoDoctorAccount(currentDoctor) ? INITIAL_DOCTOR_APPOINTMENTS : [];
    } catch {
      return [];
    }
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('inocare_admin_doctors', JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    if (currentDoctor) {
      localStorage.setItem('inocare_doctor_user', JSON.stringify(currentDoctor));
      const key = `inocare_doctor_schedule_${currentDoctor.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          setSchedule(JSON.parse(saved));
        } catch {}
      } else {
        setSchedule(INITIAL_DOCTOR_SCHEDULE);
      }
    }
  }, [currentDoctor]);

  useEffect(() => {
    if (currentDoctor) {
      const key = `inocare_doctor_schedule_${currentDoctor.id}`;
      localStorage.setItem(key, JSON.stringify(schedule));
    }
  }, [schedule, currentDoctor]);

  useEffect(() => {
    if (!currentDoctor || docState.scope !== doctorScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_doctor_patients',
      ownSlice: patients,
      owner: currentDoctor,
      matchesFn: matchesDoctor,
      stampFields: doctorStamp,
    });
  }, [patients, currentDoctor, doctorScopeKey, docState.scope, doctorStamp]);

  useEffect(() => {
    writeStorageJsonIfChanged('inocare_doctor_appointments', appointments);
  }, [appointments]);

  useEffect(() => {
    const syncDocAppointments = () => {
      try {
        const merged = getMergedAllAppointments();
        if (merged.length === 0 && !isDemoDoc) {
          setAppointments((prev) => (prev.length === 0 ? prev : []));
          return;
        }
        const serialized = JSON.stringify(merged);
        setAppointments((prev) => (JSON.stringify(prev) === serialized ? prev : merged));
      } catch {}
    };
    const handleStorage = (e) => {
      if (
        e.key === 'inocare_doctor_appointments' ||
        e.key === 'inocare_appointments' ||
        e.key === 'inocare_hosp_appointments' ||
        e.key === 'inocare_admin_appointments'
      ) {
        syncDocAppointments();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncDocAppointments);
    window.addEventListener('inocare_appointments_updated', syncDocAppointments);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncDocAppointments);
      window.removeEventListener('inocare_appointments_updated', syncDocAppointments);
    };
  }, [isDemoDoc]);

  useEffect(() => {
    if (!currentDoctor || docState.scope !== doctorScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_doctor_prescriptions',
      ownSlice: prescriptions,
      owner: currentDoctor,
      matchesFn: matchesDoctor,
      stampFields: doctorStamp,
    });
  }, [prescriptions, currentDoctor, doctorScopeKey, docState.scope, doctorStamp]);

  useEffect(() => {
    if (!currentDoctor || docState.scope !== doctorScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_doctor_reports',
      ownSlice: reports,
      owner: currentDoctor,
      matchesFn: matchesDoctor,
      stampFields: doctorStamp,
    });
  }, [reports, currentDoctor, doctorScopeKey, docState.scope, doctorStamp]);

  useEffect(() => {
    if (!currentDoctor || docState.scope !== doctorScopeKey) return;
    mergeScopedSliceIntoStorage({
      storageKey: 'inocare_doctor_consultations',
      ownSlice: consultations,
      owner: currentDoctor,
      matchesFn: matchesDoctor,
      stampFields: doctorStamp,
    });
  }, [consultations, currentDoctor, doctorScopeKey, docState.scope, doctorStamp]);

  // -------------------------------------------------------------
  // SCHEDULE LOGIC: Live Available Time Slots Generator
  // -------------------------------------------------------------
  const generateSlots = (dateString = null, doctorId = null) => {
    const today = new Date();
    const targetDate = dateString ? new Date(dateString) : today;
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[targetDate.getDay()];
    const isoDate = targetDate.toISOString().split('T')[0];

    const targetDocId = doctorId || currentDoctor?.id;
    let targetSchedule = schedule;
    if (targetDocId && targetDocId !== currentDoctor?.id) {
      try {
        const custom = localStorage.getItem(`inocare_doctor_schedule_${targetDocId}`);
        if (custom) targetSchedule = JSON.parse(custom);
      } catch {
        targetSchedule = schedule;
      }
    }

    // Check if day is marked unavailable or is Sunday
    if (!targetSchedule.workingDays.includes(dayName)) {
      return { isWorkingDay: false, reason: `${dayName} is marked as Unavailable`, slots: [] };
    }

    // Check leaves or holidays
    if (targetSchedule.leaves && targetSchedule.leaves.includes(isoDate)) {
      return { isWorkingDay: false, reason: `Doctor is on Leave on ${isoDate}`, slots: [] };
    }
    if (targetSchedule.holidays && targetSchedule.holidays.includes(isoDate)) {
      return { isWorkingDay: false, reason: `Official Hospital Holiday (${isoDate})`, slots: [] };
    }

    // Parse start and end hours (e.g., '10:00' to '14:00')
    const [startH, startM] = (targetSchedule.startTime || '10:00').split(':').map(Number);
    const [endH, endM] = (targetSchedule.endTime || '14:00').split(':').map(Number);
    const duration = targetSchedule.slotDuration || 30; // 30 min default

    const [breakSH, breakSM] = (targetSchedule.breakStart || '12:30').split(':').map(Number);
    const [breakEH, breakEM] = (targetSchedule.breakEnd || '13:00').split(':').map(Number);

    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;
    const breakSTotal = breakSH * 60 + breakSM;
    const breakETotal = breakEH * 60 + breakEM;

    const slots = [];
    let current = startTotal;

    // Filter appointments for this doctor on this date
    const bookedApptsOnDate = appointments.filter(
      (a) =>
        a.doctorId === targetDocId &&
        a.date === isoDate &&
        a.status !== 'Cancelled' &&
        a.status !== 'Rejected'
    );

    while (current + duration <= endTotal) {
      // Check if slot falls inside lunch/break time
      const slotEnd = current + duration;
      const isBreak = !(slotEnd <= breakSTotal || current >= breakETotal);

      if (!isBreak) {
        const slotH = Math.floor(current / 60);
        const slotM = current % 60;
        const ampm = slotH >= 12 ? 'PM' : 'AM';
        const displayH = slotH % 12 === 0 ? 12 : slotH % 12;
        const displayM = slotM.toString().padStart(2, '0');
        const formattedSlot = `${displayH}:${displayM} ${ampm}`;

        // Check if already booked
        const matchedAppt = bookedApptsOnDate.find((a) => {
          const apptTime = (a.time || '').trim();
          return apptTime.startsWith(formattedSlot) || apptTime === formattedSlot;
        });

        slots.push({
          time: formattedSlot,
          isBooked: !!matchedAppt,
          bookedPatient: matchedAppt ? matchedAppt.patientName : null,
          appointmentId: matchedAppt ? matchedAppt.id : null,
          status: matchedAppt ? matchedAppt.status : 'Available',
        });
      }

      current += duration;
    }

    return {
      isWorkingDay: true,
      dayName,
      isoDate,
      slots,
    };
  };

  // -------------------------------------------------------------
  // APPOINTMENT MANAGEMENT ACTIONS & PATIENT NOTIFICATIONS
  // -------------------------------------------------------------
  const resolvePatientIdentity = useCallback(
    (apt) => {
      if (!apt) return {};
      let targetUid = apt.patientUid || apt.uid || apt.userId || '';
      let patientId = apt.patientId || '';
      let patientEmail = (apt.patientEmail || apt.email || '').trim();
      let patientName = (apt.patientName || apt.name || '').trim();

      const normEmail = patientEmail.toLowerCase();
      const normPatId = String(patientId || '').trim().toLowerCase();
      const normName = patientName.toLowerCase();

      const candidatePools = [
        ...appointments,
        ...readStorageArraySafe('inocare_appointments'),
        ...readStorageArraySafe('inocare_doctor_appointments'),
        ...readStorageArraySafe('inocare_hosp_appointments'),
        ...readStorageArraySafe('inocare_admin_appointments'),
        ...readStorageArraySafe('inocare_registered_users'),
        ...readStorageArraySafe('inocare_admin_patients'),
        ...readStorageArraySafe('inocare_hosp_patients'),
        ...readStorageArraySafe('inocare_doctor_patients'),
        ...patients,
      ];

      for (const rec of candidatePools) {
        if (!rec || typeof rec !== 'object') continue;
        const recEmail = String(rec.patientEmail || rec.email || '').trim().toLowerCase();
        const recPatId = String(rec.patientId || rec.id || '').trim().toLowerCase();
        const isMatch =
          (apt.id && rec.id === apt.id) ||
          (normPatId && recPatId && recPatId === normPatId) ||
          (normEmail && recEmail && recEmail === normEmail);
        if (!isMatch) continue;
        if (!targetUid) targetUid = rec.patientUid || rec.uid || rec.userId || '';
        if (!patientId) patientId = rec.patientId || rec.id || '';
        if (!patientEmail) patientEmail = rec.patientEmail || rec.email || '';
        if (!patientName) patientName = rec.patientName || rec.fullName || rec.name || '';
        if (targetUid && patientId && patientEmail) break;
      }

      // Fallback match by exact patient name if UID or email is still missing
      if ((!targetUid || !patientEmail) && normName) {
        for (const rec of candidatePools) {
          if (!rec || typeof rec !== 'object') continue;
          const recName = String(rec.patientName || rec.fullName || rec.name || '').trim().toLowerCase();
          if (!recName || recName !== normName) continue;
          const recPatId = String(rec.patientId || rec.id || '').trim().toLowerCase();
          if (normPatId && recPatId && recPatId !== normPatId && !rec.uid) continue;
          if (!targetUid) targetUid = rec.patientUid || rec.uid || rec.userId || '';
          if (!patientEmail) patientEmail = rec.patientEmail || rec.email || '';
          if (targetUid && patientEmail) break;
        }
      }

      return { targetUid, patientId, patientEmail, patientName };
    },
    [patients, appointments]
  );

  const sendPatientAppointmentNotification = useCallback(
    (apt, statusType = 'confirmed', extra = {}) => {
      if (!apt) return null;
      const { targetUid, patientId, patientEmail, patientName } = resolvePatientIdentity(apt);
      const docName = apt.doctorName || currentDoctor?.name || 'Your Doctor';
      const aptDate = extra.newDate || apt.appointmentDate || apt.date || '';
      const aptTime = extra.newTime || apt.timeSlot || apt.time || '';
      const hospitalName = apt.hospitalName || currentDoctor?.hospitalName || '';

      let title = 'Appointment Confirmed by Doctor';
      let description = `Your appointment with ${docName} on ${aptDate} at ${aptTime}${hospitalName ? ` (${hospitalName})` : ''} has been confirmed.`;

      if (statusType === 'rescheduled') {
        title = 'Appointment Rescheduled & Confirmed';
        description = `Your appointment with ${docName} has been rescheduled to ${aptDate} at ${aptTime} and confirmed.`;
      } else if (statusType === 'cancelled') {
        title = 'Appointment Cancelled by Doctor';
        description = `Your appointment with ${docName} on ${aptDate} at ${aptTime} was cancelled${extra.reason ? `: ${extra.reason}` : '.'}`;
      }

      const notifId =
        statusType === 'confirmed'
          ? `notif-apt-confirmed-${apt.id || Date.now()}`
          : `notif-apt-${statusType}-${apt.id || Date.now()}-${Date.now().toString().slice(-4)}`;
      const newNotif = {
        id: notifId,
        _docId: notifId,
        ...(targetUid ? { uid: targetUid, patientUid: targetUid, userId: targetUid } : {}),
        ...(patientId ? { patientId } : {}),
        ...(patientEmail ? { patientEmail } : {}),
        ...(patientName ? { patientName } : {}),
        ...(apt.hospitalId ? { hospitalId: apt.hospitalId } : {}),
        appointmentId: apt.id || '',
        doctorId: apt.doctorId || currentDoctor?.id || '',
        doctorName: docName,
        title,
        description,
        message: description,
        time: 'Just now',
        createdAt: new Date().toISOString(),
        type: 'appointment',
        link: '/dashboard/appointments',
        read: false,
      };

      try {
        const existing = readStorageArraySafe('inocare_notifications');
        const nextList = [newNotif, ...existing.filter((n) => n && n.id !== notifId)];
        localStorage.setItem('inocare_notifications', JSON.stringify(nextList));
        window.dispatchEvent(new Event('inocare_notifications_updated'));
      } catch {}

      if (targetUid) {
        savePatientNotificationToFirestore(newNotif).catch((err) => {
          console.warn('Could not write patient notification to Firestore:', err?.message || err);
        });
      }

      return newNotif;
    },
    [currentDoctor, resolvePatientIdentity]
  );

  // Accept Pending Appointment -> marks Confirmed & notifies that patient
  const acceptAppointment = (appointmentId) => {
    const targetApt =
      appointments.find((a) => a.id === appointmentId) ||
      getMergedAllAppointments().find((a) => a.id === appointmentId);

    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, status: 'Confirmed' } : a))
    );
    patchAppointmentAcrossStores(appointmentId, { status: 'Confirmed' });

    if (targetApt) {
      sendPatientAppointmentNotification({ ...targetApt, status: 'Confirmed' }, 'confirmed');
    }
  };

  // Reject Appointment (Frees slot immediately & notifies patient)
  const rejectAppointment = (appointmentId, reason = 'Doctor unavailable') => {
    const targetApt =
      appointments.find((a) => a.id === appointmentId) ||
      getMergedAllAppointments().find((a) => a.id === appointmentId);

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId ? { ...a, status: 'Cancelled', cancellationReason: reason } : a
      )
    );
    patchAppointmentAcrossStores(appointmentId, { status: 'Cancelled', cancellationReason: reason });

    if (targetApt) {
      sendPatientAppointmentNotification(targetApt, 'cancelled', { reason });
    }
  };

  // Reschedule Appointment (confirms new slot & notifies patient)
  const rescheduleAppointment = (appointmentId, newDate, newTime) => {
    const targetApt =
      appointments.find((a) => a.id === appointmentId) ||
      getMergedAllAppointments().find((a) => a.id === appointmentId);

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? {
              ...a,
              date: newDate,
              appointmentDate: newDate,
              time: newTime,
              timeSlot: `${newTime} - Rescheduled`,
              status: 'Confirmed',
            }
          : a
      )
    );
    patchAppointmentAcrossStores(appointmentId, {
      date: newDate,
      appointmentDate: newDate,
      time: newTime,
      timeSlot: `${newTime} - Rescheduled`,
      status: 'Confirmed',
    });

    if (targetApt) {
      sendPatientAppointmentNotification(targetApt, 'rescheduled', { newDate, newTime });
    }
  };

  // Patient Books Appointment (Called from Patient App or modal)
  const bookPatientAppointment = (bookingData) => {
    const targetDocId = bookingData.doctorId || currentDoctor?.id || 'doc-rahul';
    let isAutoApprove = false;
    try {
      const savedSettings = localStorage.getItem(`inocare_doctor_settings_${targetDocId}`);
      if (savedSettings) {
        isAutoApprove = Boolean(JSON.parse(savedSettings)?.autoApprove);
      }
    } catch {}

    const patUid = bookingData.patientUid || bookingData.uid || auth.currentUser?.uid || '';
    const initialStatus = isAutoApprove ? 'Confirmed' : 'Pending';

    const newApt = {
      id: bookingData.id || `apt-${Date.now().toString().slice(-4)}`,
      appointmentId: `APT-2026-${Math.floor(100 + Math.random() * 900)}`,
      ...(patUid ? { uid: patUid, patientUid: patUid, userId: patUid } : {}),
      doctorId: targetDocId,
      doctorName: bookingData.doctorName || currentDoctor?.name || 'Dr. Rahul Patil',
      doctorSpecialty: bookingData.doctorSpecialty || currentDoctor?.specialty || 'Cardiology',
      hospitalId: bookingData.hospitalId || currentDoctor?.hospitalId || '',
      hospitalName: bookingData.hospitalName || currentDoctor?.hospitalName || 'INOCARE Central Pavilion',
      patientId: bookingData.patientId || 'INO-PAT-1082',
      patientName: bookingData.patientName || 'Priya Patil',
      ...(bookingData.patientEmail ? { patientEmail: bookingData.patientEmail } : {}),
      patientAge: bookingData.patientAge || 34,
      patientGender: bookingData.patientGender || 'Female',
      patientPhone: bookingData.patientPhone || '+91 98220 12345',
      date: bookingData.date,
      appointmentDate: bookingData.date,
      time: bookingData.time,
      timeSlot: bookingData.timeSlot || `${bookingData.time} - Slot`,
      type: bookingData.type || 'In-Person Consultation',
      status: initialStatus,
      fee: bookingData.fee || currentDoctor?.fee || '$100.00',
      room: bookingData.room || 'Cardiology OPD #302',
      reason: bookingData.reason || 'Consultation request',
      symptoms: bookingData.symptoms || '',
      bookedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setAppointments((prev) => [newApt, ...prev]);
    upsertAppointmentAcrossStores(newApt);

    if (isAutoApprove) {
      sendPatientAppointmentNotification(newApt, 'confirmed');
    }

    return newApt;
  };

  // -------------------------------------------------------------
  // CONSULTATION & PRESCRIPTION FLOW
  // -------------------------------------------------------------
  const sendPatientPrescriptionNotification = useCallback(
    (rx) => {
      if (!rx) return null;
      const { targetUid, patientId, patientEmail, patientName } = resolvePatientIdentity(rx);
      const docName = rx.doctorName || currentDoctor?.name || 'Your Doctor';
      const rxCode = rx.prescriptionId || rx.rxNumber || rx.id || 'e-Rx';
      const medCount = Array.isArray(rx.medicines)
        ? rx.medicines.length
        : Array.isArray(rx.medications)
        ? rx.medications.length
        : 0;

      const title = `New Digital Prescription (${rxCode})`;
      const description = `${docName} sent a digital prescription${rx.diagnosis ? ` for ${rx.diagnosis}` : ''}${medCount ? ` (${medCount} medicine${medCount > 1 ? 's' : ''})` : ''} to your dashboard.`;
      const notifId = `notif-rx-${rx.id || rxCode}`;

      const newNotif = {
        id: notifId,
        _docId: notifId,
        ...(targetUid ? { uid: targetUid, patientUid: targetUid, userId: targetUid } : {}),
        ...(patientId ? { patientId } : {}),
        ...(patientEmail ? { patientEmail } : {}),
        ...(patientName ? { patientName } : {}),
        doctorId: rx.doctorId || currentDoctor?.id || '',
        doctorName: docName,
        prescriptionId: rxCode,
        title,
        description,
        message: description,
        time: 'Just now',
        createdAt: new Date().toISOString(),
        type: 'prescription',
        link: '/dashboard/prescriptions',
        read: false,
      };

      try {
        const existing = readStorageArraySafe('inocare_notifications');
        const nextList = [newNotif, ...existing.filter((n) => n && n.id !== notifId)];
        localStorage.setItem('inocare_notifications', JSON.stringify(nextList));
        window.dispatchEvent(new Event('inocare_notifications_updated'));
      } catch {}

      if (targetUid) {
        savePatientNotificationToFirestore(newNotif).catch((err) => {
          console.warn('Could not write patient prescription notification to Firestore:', err?.message || err);
        });
      }

      return newNotif;
    },
    [currentDoctor, resolvePatientIdentity]
  );

  const sendPrescriptionToPatient = useCallback(
    (rxOrId) => {
      const targetRx =
        typeof rxOrId === 'string'
          ? prescriptions.find((r) => r.id === rxOrId || r.prescriptionId === rxOrId)
          : rxOrId;
      if (!targetRx) return null;

      const resolved = resolvePatientIdentity(targetRx);
      const sentAt = new Date().toISOString();
      const meds = Array.isArray(targetRx.medicines)
        ? targetRx.medicines
        : Array.isArray(targetRx.medications)
        ? targetRx.medications
        : [];
      const rxCode = targetRx.prescriptionId || targetRx.rxNumber || targetRx.id;

      const enrichedRx = {
        ...targetRx,
        prescriptionId: rxCode,
        rxNumber: targetRx.rxNumber || rxCode,
        ...(resolved.targetUid
          ? { uid: resolved.targetUid, patientUid: resolved.targetUid, userId: resolved.targetUid }
          : {}),
        patientId: targetRx.patientId || resolved.patientId || '',
        patientName: targetRx.patientName || resolved.patientName || 'Patient',
        ...(resolved.patientEmail ? { patientEmail: resolved.patientEmail } : {}),
        doctorId: targetRx.doctorId || currentDoctor?.id || 'doc-rahul',
        doctorName: targetRx.doctorName || currentDoctor?.name || 'Dr. Rahul Patil',
        doctorEmail: targetRx.doctorEmail || currentDoctor?.email || '',
        doctorSpecialty: targetRx.doctorSpecialty || currentDoctor?.specialty || 'Cardiology',
        medicines: meds,
        medications: meds,
        status: targetRx.status || 'Active',
        sentToPatient: true,
        sentToPatientAt: sentAt,
      };

      setPrescriptions((prev) => {
        const exists = prev.some((r) => r && r.id === enrichedRx.id);
        if (!exists) return [enrichedRx, ...prev];
        return prev.map((r) => (r && r.id === enrichedRx.id ? enrichedRx : r));
      });

      try {
        const existingPatRx = readStorageArraySafe('inocare_prescriptions');
        const nextPatRx = [
          enrichedRx,
          ...existingPatRx.filter((r) => r && r.id !== enrichedRx.id),
        ];
        writeStorageJsonIfChanged('inocare_prescriptions', nextPatRx);
        window.dispatchEvent(new Event('inocare_prescriptions_updated'));
      } catch {}

      if (resolved.targetUid) {
        savePatientPrescriptionToFirestore(enrichedRx).catch((err) => {
          console.warn('Could not write patient prescription to Firestore:', err?.message || err);
        });
      }

      sendPatientPrescriptionNotification(enrichedRx);
      return enrichedRx;
    },
    [prescriptions, currentDoctor, resolvePatientIdentity, setPrescriptions, sendPatientPrescriptionNotification]
  );

  const completeConsultation = ({
    appointmentId,
    patientId,
    patientName,
    patientEmail,
    patientUid,
    symptoms,
    diagnosis,
    doctorNotes,
    treatmentGiven,
    followUpInstructions,
    medicines = [],
    followUpDate,
    sendToPatient = true,
  }) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Create Prescription if medicines provided
    let newRx = null;
    if (medicines.length > 0 || diagnosis) {
      const rxCode = `RX-2026-${Math.floor(100 + Math.random() * 900)}`;
      const resolved = resolvePatientIdentity({ patientId, patientName, patientEmail, patientUid });
      newRx = {
        id: `rx-${Date.now().toString().slice(-4)}`,
        prescriptionId: rxCode,
        rxNumber: rxCode,
        ...(resolved.targetUid
          ? { uid: resolved.targetUid, patientUid: resolved.targetUid, userId: resolved.targetUid }
          : {}),
        patientId: patientId || resolved.patientId || '',
        patientName: patientName || resolved.patientName || 'Patient',
        ...(resolved.patientEmail ? { patientEmail: resolved.patientEmail } : {}),
        doctorId: currentDoctor?.id || 'doc-rahul',
        doctorName: currentDoctor?.name || 'Dr. Rahul Patil',
        doctorEmail: currentDoctor?.email || '',
        doctorSpecialty: currentDoctor?.specialty || 'Cardiology',
        date: dateStr,
        diagnosis,
        chiefComplaints: symptoms,
        medicines,
        medications: medicines,
        instructions: followUpInstructions || 'Take medicines as prescribed.',
        followUpDate: followUpDate || '',
        status: 'Active',
        sentToPatient: Boolean(sendToPatient),
        ...(sendToPatient ? { sentToPatientAt: now.toISOString() } : {}),
      };
      setPrescriptions((prev) => [newRx, ...prev]);
      if (sendToPatient) {
        sendPrescriptionToPatient(newRx);
      }
    }

    // 2. Create Consultation Record
    const newConsultation = {
      id: `con-${Date.now().toString().slice(-4)}`,
      consultationId: `CON-2026-${Math.floor(100 + Math.random() * 900)}`,
      appointmentId,
      doctorId: currentDoctor?.id || 'doc-rahul',
      doctorName: currentDoctor?.name || 'Dr. Rahul Patil',
      doctorEmail: currentDoctor?.email || '',
      patientId,
      patientName,
      date: dateStr,
      time: timeStr,
      symptoms,
      diagnosis,
      doctorNotes,
      treatmentGiven,
      prescriptionId: newRx ? newRx.prescriptionId : null,
      followUpInstructions,
      status: 'Completed',
    };
    setConsultations((prev) => [newConsultation, ...prev]);

    // 3. Update Appointment Status to 'Completed'
    if (appointmentId) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? { ...a, status: 'Completed' } : a))
      );
      patchAppointmentAcrossStores(appointmentId, { status: 'Completed' });
    }

    // 4. Update Patient's Medical History & Visits Count
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId || p.patientId === patientId) {
          const currentHist = p.medicalHistory || {
            conditions: [],
            allergies: [],
            pastTreatments: [],
            previousDiagnoses: [],
            previousPrescriptions: [],
          };
          return {
            ...p,
            lastVisit: dateStr,
            totalVisits: (p.totalVisits || 0) + 1,
            medicalHistory: {
              ...currentHist,
              previousDiagnoses: [
                { date: dateStr, condition: diagnosis, doctor: currentDoctor?.name || 'Dr. Rahul Patil' },
                ...(currentHist.previousDiagnoses || []),
              ],
              previousPrescriptions: [
                ...medicines.map((m) => ({
                  name: m.name,
                  dosage: m.dosage,
                  frequency: m.frequency,
                  duration: m.duration,
                })),
                ...(currentHist.previousPrescriptions || []),
              ],
            },
          };
        }
        return p;
      })
    );

    return { consultation: newConsultation, prescription: newRx };
  };

  // -------------------------------------------------------------
  // DOCTOR REGISTRATION & ADMIN APPROVAL FLOW
  // -------------------------------------------------------------
  const registerDoctor = (doctorData) => {
    const newId = `doc-${Date.now().toString().slice(-4)}`;
    const newDoc = {
      id: newId,
      name: doctorData.name,
      title: doctorData.title || `MD (${doctorData.specialty})`,
      specialty: doctorData.specialty,
      qualification: doctorData.qualification,
      experience: `${doctorData.experience} Years Experience`,
      experienceYears: Number(doctorData.experience) || 5,
      registrationNumber: doctorData.registrationNumber || `MMC-REG-${Date.now().toString().slice(-5)}`,
      email: doctorData.email,
      phone: doctorData.phone,
      password: doctorData.password || 'Doctor@2026',
      rating: 5.0,
      reviewsCount: 0,
      availability: 'Mon - Sat',
      timing: '10:00 AM - 02:00 PM',
      fee: doctorData.fee ? `$${doctorData.fee}.00` : '$100.00',
      feeNumeric: Number(doctorData.fee) || 100,
      hospital: doctorData.hospital || 'INOCARE Central Medical Pavilion',
      address: doctorData.address || 'OPD Consulting Suite',
      image:
        doctorData.image ||
        'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      bio: doctorData.bio || 'Experienced medical practitioner providing high quality clinical patient care.',
      approvalStatus: 'Pending Verification', // Forwarded to Super Admin for verification & approval
      accountStatus: 'Pending Verification',
      joinedDate: new Date().toISOString().split('T')[0],
      documents: [
        {
          id: 'doc-lic',
          title: 'State Medical Council License',
          type: 'Medical License',
          number: doctorData.registrationNumber || 'MMC-REG-8821',
          status: 'Under Review',
        },
        {
          id: 'doc-deg',
          title: 'Medical Degree & Post-Graduation Certificate',
          type: 'Degree Certificate',
          number: doctorData.qualification || 'MBBS, MD',
          status: 'Under Review',
        },
        {
          id: 'doc-hosp',
          title: 'Hospital Clinical Privileges & Affiliation Letter',
          type: 'Hospital Privilege',
          number: doctorData.hospital || 'INOCARE Central Pavilion',
          status: 'Under Review',
        },
      ],
    };

    const updatedDoctors = [newDoc, ...doctors.filter((d) => d.id !== newDoc.id && d.email !== newDoc.email)];
    setDoctors(updatedDoctors);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(updatedDoctors));
    } catch {}

    // Send Notification to Super Admin Console
    try {
      const existingNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
      const newNotif = {
        id: `notif-doc-${Date.now()}`,
        title: 'New Doctor Registration Request',
        message: `${newDoc.name} (${newDoc.specialty}, Reg: ${newDoc.registrationNumber}) submitted registration credentials for Super Admin review and approval.`,
        time: 'Just now',
        read: false,
        type: 'doctor_approval',
        link: '/superadmin/doctors',
      };
      localStorage.setItem('inocare_admin_notifications', JSON.stringify([newNotif, ...existingNotifs]));
      window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
    } catch {}

    // Add Audit Log Entry
    try {
      const existingLogs = JSON.parse(localStorage.getItem('inocare_admin_audit_logs') || '[]');
      const newLog = {
        id: `log-${Date.now().toString().slice(-4)}`,
        adminName: 'Registration Gateway',
        adminRole: 'Doctor Onboarding',
        action: 'Doctor Registration Request Received',
        target: `${newDoc.name} (${newDoc.specialty})`,
        timestamp: new Date().toLocaleString(),
        status: 'Pending Verification',
      };
      localStorage.setItem('inocare_admin_audit_logs', JSON.stringify([newLog, ...existingLogs]));
    } catch {}

    // Broadcast across windows and contexts
    window.dispatchEvent(new CustomEvent('inocare_doctor_registered', { detail: newDoc }));
    window.dispatchEvent(new CustomEvent('inocare_doctors_updated', { detail: { doctorId: newDoc.id, doctor: newDoc } }));

    // Provision Firebase Auth session & persist doctor profile in Firestore users/{uid}
    const cleanEmail = (newDoc.email || '').trim().toLowerCase();
    const docPass = newDoc.password;
    if (cleanEmail.includes('@') && docPass) {
      (async () => {
        try {
          let fbUser = null;
          try {
            const cred = await createUserWithEmailAndPassword(auth, cleanEmail, docPass);
            fbUser = cred.user;
          } catch (err) {
            if (err?.code === 'auth/email-already-in-use') {
              const signCred = await signInWithEmailAndPassword(auth, cleanEmail, docPass);
              fbUser = signCred.user;
            }
          }
          if (fbUser) {
            await saveUserProfileToFirestore(
              {
                id: newDoc.id,
                uid: fbUser.uid,
                fullName: newDoc.name,
                email: cleanEmail,
                phone: newDoc.phone || '',
                role: 'doctor',
                title: newDoc.title,
                specialty: newDoc.specialty,
                hospital: newDoc.hospital,
                registrationNumber: newDoc.registrationNumber,
                approvalStatus: 'Pending Verification',
                status: 'Pending',
              },
              fbUser.uid,
              { selfRegister: true }
            );
          }
        } catch (err) {
          console.warn('Could not register doctor in Firestore:', err?.message || err);
        }
      })();
    }

    return newDoc;
  };

  const approveDoctorRegistration = (doctorId) => {
    let approvedDoc = null;
    const updated = doctors.map((d) => {
      if (d.id === doctorId) {
        approvedDoc = { ...d, approvalStatus: 'Approved', accountStatus: 'Active' };
        return approvedDoc;
      }
      return d;
    });

    setDoctors(updated);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(updated));
    } catch {}

    if (currentDoctor?.id === doctorId && approvedDoc) {
      setCurrentDoctor(approvedDoc);
      try {
        localStorage.setItem('inocare_doctor_user', JSON.stringify(approvedDoc));
      } catch {}
    }

    // Broadcast event
    window.dispatchEvent(
      new CustomEvent('inocare_doctors_updated', {
        detail: { doctorId, status: 'Approved', doctor: approvedDoc },
      })
    );
  };

  const rejectDoctorRegistration = (doctorId, reason = 'Documentation incomplete') => {
    const updated = doctors.map((d) =>
      d.id === doctorId
        ? { ...d, approvalStatus: 'Rejected', accountStatus: 'Rejected', rejectionReason: reason }
        : d
    );
    setDoctors(updated);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(updated));
    } catch {}

    window.dispatchEvent(
      new CustomEvent('inocare_doctors_updated', {
        detail: { doctorId, status: 'Rejected', reason },
      })
    );
  };

  // Update profile
  const updateDoctorProfile = (updatedFields) => {
    setCurrentDoctor((prev) => {
      const updated = { ...prev, ...updatedFields };
      setDoctors((all) => all.map((d) => (d.id === updated.id ? updated : d)));
      return updated;
    });
  };

  // Add Patient (Doctor Panel)
  const addPatient = (patientData) => {
    const todayIsoStr = new Date().toISOString().split('T')[0];
    const parseCommaList = (val) =>
      Array.isArray(val)
        ? val.filter(Boolean)
        : String(val || '')
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);

    const generatedId = `INO-PAT-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanName = (patientData.name || '').trim();
    const newPatient = {
      id: `pat-${Date.now().toString().slice(-5)}`,
      patientId: patientData.patientId || generatedId,
      name: cleanName,
      fullName: cleanName,
      age: Number(patientData.age) || 30,
      gender: patientData.gender || 'Male',
      bloodGroup: patientData.bloodGroup || 'O+',
      mobile: (patientData.mobile || '').trim(),
      phone: (patientData.mobile || '').trim(),
      email: (patientData.email || '').trim().toLowerCase(),
      emergencyContact: (patientData.emergencyContact || '').trim(),
      lastVisit: patientData.lastVisit || todayIsoStr,
      totalVisits: Number(patientData.totalVisits) || 1,
      doctorId: currentDoctor?.id || '',
      doctorName: currentDoctor?.name || '',
      doctorEmail: currentDoctor?.email || '',
      medicalHistory: {
        conditions: parseCommaList(patientData.conditions),
        allergies: parseCommaList(patientData.allergies),
        pastTreatments: [],
        previousDiagnoses: [],
        previousPrescriptions: [],
      },
    };

    setPatients((prev) => [newPatient, ...prev]);

    return newPatient;
  };

  // Add report note
  const addReportNote = (reportId, note) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, doctorNotes: note } : r))
    );
  };

  // Compute live dashboard statistics strictly for the currently logged-in doctor
  const todayIso = new Date().toISOString().split('T')[0];
  const doctorAppts = currentDoctor
    ? appointments.filter((a) => matchesDoctor(a, currentDoctor))
    : [];

  const todaySlotsData = generateSlots(todayIso);
  const availableSlotsCount = todaySlotsData.isWorkingDay
    ? todaySlotsData.slots.filter((s) => !s.isBooked).length
    : 0;

  const uniquePatientsFromAppts = new Set(doctorAppts.map((a) => a.patientId).filter(Boolean)).size;
  const stats = {
    totalAppointments: doctorAppts.length,
    todayAppointments: doctorAppts.filter((a) => a.date === todayIso).length,
    pendingAppointments: doctorAppts.filter((a) => a.status === 'Pending' || a.status === 'Upcoming').length,
    completedAppointments: doctorAppts.filter((a) => a.status === 'Completed').length,
    totalPatients: Math.max(uniquePatientsFromAppts, patients.length),
    availableTimeSlots: availableSlotsCount,
  };

  return (
    <DoctorContext.Provider
      value={{
        currentDoctor,
        setCurrentDoctor,
        switchLoggedInDoctor,
        resolveDoctorProfile,
        doctors,
        schedule,
        setSchedule,
        patients,
        appointments: doctorAppts,
        allAppointments: appointments,
        prescriptions,
        reports,
        consultations,
        stats,
        generateSlots,
        acceptAppointment,
        rejectAppointment,
        rescheduleAppointment,
        bookPatientAppointment,
        completeConsultation,
        sendPrescriptionToPatient,
        registerDoctor,
        approveDoctorRegistration,
        rejectDoctorRegistration,
        updateDoctorProfile,
        addPatient,
        addReportNote,
      }}
    >
      {children}
    </DoctorContext.Provider>
  );
};

export const useDoctor = () => {
  const context = useContext(DoctorContext);
  if (!context) {
    throw new Error('useDoctor must be used within a DoctorProvider');
  }
  return context;
};
