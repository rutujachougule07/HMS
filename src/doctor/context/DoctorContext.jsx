import React, { createContext, useContext, useState, useEffect } from 'react';
import { mergeDoctorsLists, readStorageArray } from '../../utils/doctorSync';
import {
  getMergedAllAppointments,
  upsertAppointmentAcrossStores,
  patchAppointmentAcrossStores,
} from '../../utils/appointmentSync';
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

export const DoctorProvider = ({ children }) => {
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

  // Current Logged-in Doctor (Default: Dr. Rahul Patil)
  const [currentDoctor, setCurrentDoctor] = useState(() => {
    try {
      const savedDoc = sessionStorage.getItem('inocare_doctor_user');
      if (savedDoc) {
        const parsed = JSON.parse(savedDoc);
        if (parsed && parsed.name) return parsed;
      }
      const savedUser = sessionStorage.getItem('inocare_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed?.role === 'doctor') {
          return resolveDoctorProfile(parsed.email || parsed.fullName);
        }
      }
      return DEFAULT_DOCTORS[0]; // Dr. Rahul Patil
    } catch {
      return DEFAULT_DOCTORS[0];
    }
  });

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

  // 2. Doctor Schedule
  const [schedule, setSchedule] = useState(() => {
    try {
      const key = `inocare_doctor_schedule_${currentDoctor?.id || 'doc-rahul'}`;
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : INITIAL_DOCTOR_SCHEDULE;
    } catch {
      return INITIAL_DOCTOR_SCHEDULE;
    }
  });

  // 3. Patients
  const [patients, setPatients] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_doctor_patients');
      return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
    } catch {
      return INITIAL_PATIENTS;
    }
  });

  // 4. Appointments
  const [appointments, setAppointments] = useState(() => {
    try {
      const merged = getMergedAllAppointments();
      return merged.length > 0 ? merged : INITIAL_DOCTOR_APPOINTMENTS;
    } catch {
      return INITIAL_DOCTOR_APPOINTMENTS;
    }
  });

  // 5. Prescriptions
  const [prescriptions, setPrescriptions] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_doctor_prescriptions');
      return saved ? JSON.parse(saved) : INITIAL_PRESCRIPTIONS;
    } catch {
      return INITIAL_PRESCRIPTIONS;
    }
  });

  // 6. Medical Reports
  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_doctor_reports');
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  // 7. Consultation Records
  const [consultations, setConsultations] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_doctor_consultations');
      return saved ? JSON.parse(saved) : INITIAL_CONSULTATION_RECORDS;
    } catch {
      return INITIAL_CONSULTATION_RECORDS;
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
        try { setSchedule(JSON.parse(saved)); } catch {}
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
    localStorage.setItem('inocare_doctor_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('inocare_doctor_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    const syncDocAppointments = () => {
      try {
        const merged = getMergedAllAppointments();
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
  }, []);

  useEffect(() => {
    localStorage.setItem('inocare_doctor_prescriptions', JSON.stringify(prescriptions));
  }, [prescriptions]);

  useEffect(() => {
    localStorage.setItem('inocare_doctor_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('inocare_doctor_consultations', JSON.stringify(consultations));
  }, [consultations]);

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
  // APPOINTMENT MANAGEMENT ACTIONS
  // -------------------------------------------------------------
  // Accept Pending Appointment
  const acceptAppointment = (appointmentId) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, status: 'Confirmed' } : a))
    );
    patchAppointmentAcrossStores(appointmentId, { status: 'Confirmed' });
  };

  // Reject Appointment (Frees slot immediately)
  const rejectAppointment = (appointmentId, reason = 'Doctor unavailable') => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId ? { ...a, status: 'Cancelled', cancellationReason: reason } : a
      )
    );
    patchAppointmentAcrossStores(appointmentId, { status: 'Cancelled', cancellationReason: reason });
  };

  // Reschedule Appointment
  const rescheduleAppointment = (appointmentId, newDate, newTime) => {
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
  };

  // Patient Books Appointment (Called from Patient App or modal)
  const bookPatientAppointment = (bookingData) => {
    const newApt = {
      id: bookingData.id || `apt-${Date.now().toString().slice(-4)}`,
      appointmentId: `APT-2026-${Math.floor(100 + Math.random() * 900)}`,
      doctorId: bookingData.doctorId || currentDoctor?.id || 'doc-rahul',
      doctorName: bookingData.doctorName || currentDoctor?.name || 'Dr. Rahul Patil',
      doctorSpecialty: bookingData.doctorSpecialty || currentDoctor?.specialty || 'Cardiology',
      hospitalId: bookingData.hospitalId || currentDoctor?.hospitalId || '',
      hospitalName: bookingData.hospitalName || currentDoctor?.hospitalName || 'INOCARE Central Pavilion',
      patientId: bookingData.patientId || 'INO-PAT-1082',
      patientName: bookingData.patientName || 'Priya Patil',
      patientAge: bookingData.patientAge || 34,
      patientGender: bookingData.patientGender || 'Female',
      patientPhone: bookingData.patientPhone || '+91 98220 12345',
      date: bookingData.date,
      appointmentDate: bookingData.date,
      time: bookingData.time,
      timeSlot: bookingData.timeSlot || `${bookingData.time} - Slot`,
      type: bookingData.type || 'In-Person Consultation',
      status: 'Pending', // New booking starts as Pending for doctor review
      fee: bookingData.fee || currentDoctor?.fee || '$100.00',
      room: bookingData.room || 'Cardiology OPD #302',
      reason: bookingData.reason || 'Consultation request',
      symptoms: bookingData.symptoms || '',
      bookedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setAppointments((prev) => [newApt, ...prev]);
    upsertAppointmentAcrossStores(newApt);
    return newApt;
  };

  // -------------------------------------------------------------
  // CONSULTATION & PRESCRIPTION FLOW
  // -------------------------------------------------------------
  const completeConsultation = ({
    appointmentId,
    patientId,
    patientName,
    symptoms,
    diagnosis,
    doctorNotes,
    treatmentGiven,
    followUpInstructions,
    medicines = [],
    followUpDate,
  }) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Create Prescription if medicines provided
    let newRx = null;
    if (medicines.length > 0 || diagnosis) {
      newRx = {
        id: `rx-${Date.now().toString().slice(-4)}`,
        prescriptionId: `RX-2026-${Math.floor(100 + Math.random() * 900)}`,
        patientId,
        patientName,
        doctorId: currentDoctor?.id || 'doc-rahul',
        doctorName: currentDoctor?.name || 'Dr. Rahul Patil',
        doctorSpecialty: currentDoctor?.specialty || 'Cardiology',
        date: dateStr,
        diagnosis,
        chiefComplaints: symptoms,
        medicines,
        instructions: followUpInstructions || 'Take medicines as prescribed.',
        followUpDate: followUpDate || '',
        status: 'Active',
      };
      setPrescriptions((prev) => [newRx, ...prev]);
    }

    // 2. Create Consultation Record
    const newConsultation = {
      id: `con-${Date.now().toString().slice(-4)}`,
      consultationId: `CON-2026-${Math.floor(100 + Math.random() * 900)}`,
      appointmentId,
      doctorId: currentDoctor?.id || 'doc-rahul',
      doctorName: currentDoctor?.name || 'Dr. Rahul Patil',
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
      medicalHistory: {
        conditions: parseCommaList(patientData.conditions),
        allergies: parseCommaList(patientData.allergies),
        pastTreatments: [],
        previousDiagnoses: [],
        previousPrescriptions: [],
      },
    };

    setPatients((prev) => {
      const updated = [newPatient, ...prev];
      try {
        localStorage.setItem('inocare_doctor_patients', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    return newPatient;
  };

  // Add report note
  const addReportNote = (reportId, note) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, doctorNotes: note } : r))
    );
  };

  // Compute live dashboard statistics
  const todayIso = new Date().toISOString().split('T')[0];
  const matchedAppts = appointments.filter((a) => {
    if (!currentDoctor) return true;
    return (
      a.doctorId === currentDoctor.id ||
      a.doctorName?.toLowerCase() === currentDoctor.name?.toLowerCase()
    );
  });
  const doctorAppts =
    matchedAppts.length > 0
      ? matchedAppts
      : appointments.map((a) => ({
          ...a,
          doctorId: currentDoctor?.id || a.doctorId,
          doctorName: currentDoctor?.name || a.doctorName,
          doctorSpecialty: currentDoctor?.specialty || a.doctorSpecialty,
        }));

  const todaySlotsData = generateSlots(todayIso);
  const availableSlotsCount = todaySlotsData.isWorkingDay
    ? todaySlotsData.slots.filter((s) => !s.isBooked).length
    : 0;

  const stats = {
    totalAppointments: doctorAppts.length,
    todayAppointments: doctorAppts.filter((a) => a.date === todayIso).length,
    pendingAppointments: doctorAppts.filter((a) => a.status === 'Pending').length,
    completedAppointments: doctorAppts.filter((a) => a.status === 'Completed').length,
    totalPatients: new Set(doctorAppts.map((a) => a.patientId)).size || patients.length,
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
