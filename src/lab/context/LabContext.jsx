import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { setCachedPdfDataUrl, isPersistentPdfDataUrl } from '../../utils/labReportPdf';
import { savePatientNotificationToFirestore } from '../../services/firestoreSync';
import { useAuth } from '../../context/AuthContext';
import {
  isDemoLabAccount,
  loadScopedSlice,
  matchesLab,
  mergeScopedSliceIntoStorage,
  readStorageArraySafe,
  sanitizeScopeKey,
  writeStorageJsonIfChanged,
} from '../../utils/accountScope';
import {
  DEFAULT_LAB_PROFILE,
  INITIAL_TEST_CATALOG,
  INITIAL_BOOKINGS,
  INITIAL_SAMPLES,
  PROCESSING_STAGES,
  INITIAL_PROCESSING_TESTS,
  INITIAL_REPORTS,
  INITIAL_PAYMENTS,
} from '../data/labMockData';

const LabContext = createContext(null);

const buildLabProfileFromUser = (user) => {
  const isLabRole = user && (user.role === 'lab' || user.role === 'lab_admin');
  if (!isLabRole) return DEFAULT_LAB_PROFILE;

  let matched = null;
  try {
    const labsRaw = localStorage.getItem('inocare_admin_labs');
    if (labsRaw) {
      const labsList = JSON.parse(labsRaw);
      matched = (Array.isArray(labsList) ? labsList : []).find(
        (lab) =>
          (user.email && lab.email?.toLowerCase() === user.email.toLowerCase()) ||
          (user.labId && lab.id === user.labId) ||
          (user.id && lab.labUserId === user.id)
      );
    }
  } catch {}

  const resolvedId = matched?.id || user.labId || user.id || DEFAULT_LAB_PROFILE.id;
  const resolvedEmail = matched?.email || user.email || DEFAULT_LAB_PROFILE.email;
  const scopeKey = sanitizeScopeKey(resolvedId || resolvedEmail);

  let savedProfile = null;
  try {
    const raw = localStorage.getItem(`inocare_lab_profile_${scopeKey}`);
    if (raw) savedProfile = JSON.parse(raw);
  } catch {}

  if (savedProfile && typeof savedProfile === 'object') {
    if (savedProfile.logo && savedProfile.logo.includes('photo-1582719478250')) {
      savedProfile.logo = DEFAULT_LAB_PROFILE.logo;
    }
    return { ...DEFAULT_LAB_PROFILE, ...savedProfile };
  }

  if (isDemoLabAccount({ id: resolvedId, email: resolvedEmail })) {
    return {
      ...DEFAULT_LAB_PROFILE,
      id: matched?.id || 'lab-001',
      email: resolvedEmail,
    };
  }

  const labDisplayName =
    matched?.name || user.labName || user.hospitalName || user.fullName || 'Diagnostic Laboratory';
  return {
    ...DEFAULT_LAB_PROFILE,
    id: resolvedId,
    name: labDisplayName,
    labName: labDisplayName,
    code: matched?.code || user.code || `LAB-${String(resolvedId).slice(-4).toUpperCase()}`,
    licenseNumber: matched?.registrationNumber || user.registrationNumber || 'NABL-PENDING',
    email: resolvedEmail,
    phone: matched?.phone || user.phone || '',
    city: matched?.city || user.city || '',
    address: matched?.address || user.address || '',
    ownerName: matched?.ownerName || matched?.headDoctor || user.fullName || 'Lab Administrator',
    headDoctor: matched?.ownerName || matched?.headDoctor || user.fullName || 'Lab Administrator',
    isVerified: true,
    verificationBadge: 'Verified & Active Diagnostic Centre',
  };
};

const getLabStamp = (profile) => {
  if (!profile) return {};
  return {
    labId: profile.id || '',
    labName: profile.name || profile.labName || '',
    labEmail: profile.email || '',
  };
};

const loadAllLabData = (profile, scopeKey, isAuthenticated) => {
  if (!isAuthenticated || !profile) {
    return {
      scope: scopeKey,
      testCatalog: [],
      bookings: [],
      samples: [],
      processingTests: [],
      reports: [],
      payments: [],
    };
  }
  const isDemo = isDemoLabAccount(profile);
  const stamp = getLabStamp(profile);

  return {
    scope: scopeKey,
    testCatalog: loadScopedSlice({
      storageKey: 'inocare_lab_tests',
      owner: profile,
      matchesFn: matchesLab,
      isDemo,
      demoFallback: INITIAL_TEST_CATALOG,
      stampFields: stamp,
      seedId: `lab_tests_${scopeKey}`,
    }),
    bookings: loadScopedSlice({
      storageKey: 'inocare_lab_bookings',
      owner: profile,
      matchesFn: matchesLab,
      isDemo,
      demoFallback: INITIAL_BOOKINGS,
      stampFields: stamp,
      seedId: `lab_book_${scopeKey}`,
    }),
    samples: loadScopedSlice({
      storageKey: 'inocare_lab_samples',
      owner: profile,
      matchesFn: matchesLab,
      isDemo,
      demoFallback: INITIAL_SAMPLES,
      stampFields: stamp,
      seedId: `lab_samp_${scopeKey}`,
    }),
    processingTests: loadScopedSlice({
      storageKey: 'inocare_lab_processing',
      owner: profile,
      matchesFn: matchesLab,
      isDemo,
      demoFallback: INITIAL_PROCESSING_TESTS,
      stampFields: stamp,
      seedId: `lab_proc_${scopeKey}`,
    }),
    reports: loadScopedSlice({
      storageKey: 'inocare_lab_reports',
      owner: profile,
      matchesFn: matchesLab,
      isDemo,
      demoFallback: INITIAL_REPORTS,
      stampFields: stamp,
      seedId: `lab_rep_${scopeKey}`,
    }),
    payments: loadScopedSlice({
      storageKey: 'inocare_lab_payments',
      owner: profile,
      matchesFn: matchesLab,
      isDemo,
      demoFallback: INITIAL_PAYMENTS,
      stampFields: stamp,
      seedId: `lab_pay_${scopeKey}`,
    }),
  };
};

export const LabProvider = ({ children }) => {
  const { user } = useAuth();
  const isLabAuthenticated = Boolean(user && (user.role === 'lab' || user.role === 'lab_admin'));

  // 1. Lab Profile & Registration State (strictly derived from active lab user)
  const [labProfile, setLabProfile] = useState(() => buildLabProfileFromUser(user));

  useEffect(() => {
    setLabProfile(buildLabProfileFromUser(user));
  }, [user]);

  const labScopeKey = useMemo(() => {
    if (!isLabAuthenticated || !labProfile) return 'guest';
    return sanitizeScopeKey(labProfile.id || labProfile.email || 'default');
  }, [isLabAuthenticated, labProfile]);

  const labStamp = useMemo(() => getLabStamp(labProfile), [labProfile]);

  const [labState, setLabState] = useState(() =>
    loadAllLabData(labProfile, labScopeKey, isLabAuthenticated)
  );

  useEffect(() => {
    setLabState(loadAllLabData(labProfile, labScopeKey, isLabAuthenticated));
  }, [labProfile, labScopeKey, isLabAuthenticated]);

  const {
    testCatalog,
    bookings,
    samples,
    processingTests,
    reports,
    payments,
  } = labState;

  const updateLabSlice = useCallback((sliceKey, updater) => {
    setLabState((prev) => {
      const curr = prev[sliceKey] || [];
      const next = typeof updater === 'function' ? updater(curr) : updater;
      return { ...prev, [sliceKey]: next };
    });
  }, []);

  const setTestCatalog = useCallback((updater) => updateLabSlice('testCatalog', updater), [updateLabSlice]);
  const setBookings = useCallback((updater) => updateLabSlice('bookings', updater), [updateLabSlice]);
  const setSamples = useCallback((updater) => updateLabSlice('samples', updater), [updateLabSlice]);
  const setProcessingTests = useCallback((updater) => updateLabSlice('processingTests', updater), [updateLabSlice]);
  const setReports = useCallback((updater) => updateLabSlice('reports', updater), [updateLabSlice]);
  const setPayments = useCallback((updater) => updateLabSlice('payments', updater), [updateLabSlice]);

  // Persist labProfile per-lab
  useEffect(() => {
    if (!isLabAuthenticated || !labProfile?.id) return;
    writeStorageJsonIfChanged(`inocare_lab_profile_${labScopeKey}`, labProfile);
    writeStorageJsonIfChanged('inocare_lab_profile', labProfile);
  }, [labProfile, isLabAuthenticated, labScopeKey]);

  // Persist ONLY this lab's slices when scope matches
  useEffect(() => {
    if (!isLabAuthenticated || labState.scope !== labScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_tests', ownSlice: testCatalog, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
  }, [testCatalog, isLabAuthenticated, labState.scope, labScopeKey, labProfile, labStamp]);

  useEffect(() => {
    if (!isLabAuthenticated || labState.scope !== labScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_bookings', ownSlice: bookings, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
  }, [bookings, isLabAuthenticated, labState.scope, labScopeKey, labProfile, labStamp]);

  useEffect(() => {
    if (!isLabAuthenticated || labState.scope !== labScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_samples', ownSlice: samples, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
  }, [samples, isLabAuthenticated, labState.scope, labScopeKey, labProfile, labStamp]);

  useEffect(() => {
    if (!isLabAuthenticated || labState.scope !== labScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_processing', ownSlice: processingTests, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
  }, [processingTests, isLabAuthenticated, labState.scope, labScopeKey, labProfile, labStamp]);

  useEffect(() => {
    if (!isLabAuthenticated || labState.scope !== labScopeKey) return;
    try {
      mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_reports', ownSlice: reports, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
    } catch {}
  }, [reports, isLabAuthenticated, labState.scope, labScopeKey, labProfile, labStamp]);

  useEffect(() => {
    if (!isLabAuthenticated || labState.scope !== labScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_payments', ownSlice: payments, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
  }, [payments, isLabAuthenticated, labState.scope, labScopeKey, labProfile, labStamp]);

  // Cross-portal sync listeners (scoped strictly to current lab)
  useEffect(() => {
    if (!isLabAuthenticated || !labProfile) return;

    const syncBookingsFromStorage = () => {
      try {
        const fresh = loadScopedSlice({
          storageKey: 'inocare_lab_bookings',
          owner: labProfile,
          matchesFn: matchesLab,
          isDemo: false,
          stampFields: labStamp,
        });
        setBookings((prev) => (JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh));
      } catch {}
    };
    const syncReportsFromStorage = () => {
      try {
        const fresh = loadScopedSlice({
          storageKey: 'inocare_lab_reports',
          owner: labProfile,
          matchesFn: matchesLab,
          isDemo: false,
          stampFields: labStamp,
        });
        setReports((prev) => (JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh));
      } catch {}
    };
    const handleStorage = (e) => {
      if (e.key === 'inocare_lab_bookings') syncBookingsFromStorage();
      if (e.key === 'inocare_lab_reports') syncReportsFromStorage();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_lab_bookings_updated', syncBookingsFromStorage);
    window.addEventListener('inocare_lab_reports_updated', syncReportsFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_lab_bookings_updated', syncBookingsFromStorage);
      window.removeEventListener('inocare_lab_reports_updated', syncReportsFromStorage);
    };
  }, [isLabAuthenticated, labProfile, labStamp, setBookings, setReports]);

  // Actions for Lab Registration & Profile
  const updateLabProfile = (updatedFields) => {
    setLabProfile((prev) => ({
      ...prev,
      ...updatedFields,
    }));
  };

  const registerNewLab = (newLab) => {
    const registered = {
      ...DEFAULT_LAB_PROFILE,
      ...newLab,
      id: `lab-${Date.now()}`,
      isVerified: true,
      verificationBadge: 'Verified & Active Diagnostic Centre',
    };
    setLabProfile(registered);
    return registered;
  };

  const syncTestsToAdminStorage = (nextCatalog) => {
    try {
      const saved = localStorage.getItem('inocare_admin_lab_tests');
      const existingAdmin = saved ? JSON.parse(saved) : [];
      const labIds = new Set(nextCatalog.map((t) => t.id));
      const otherLabTests = (Array.isArray(existingAdmin) ? existingAdmin : []).filter(
        (t) =>
          !labIds.has(t.id) &&
          t.labId !== labProfile.id &&
          !(t.labEmail && labProfile.email && t.labEmail.toLowerCase() === labProfile.email.toLowerCase())
      );
      localStorage.setItem('inocare_admin_lab_tests', JSON.stringify([...nextCatalog, ...otherLabTests]));
      window.dispatchEvent(new Event('inocare_lab_tests_updated'));
    } catch {}
  };

  // Actions for Test Management
  const addTest = (testData) => {
    const finalPrice = Math.round(
      Number(testData.originalPrice) - (Number(testData.originalPrice) * Number(testData.discount || 0)) / 100
    );
    const newTest = {
      ...testData,
      id: `test-${Date.now()}`,
      testName: testData.name || testData.testName,
      price: finalPrice,
      finalPrice,
      labId: labProfile.id,
      labName: labProfile.name,
      labEmail: labProfile.email,
      status: testData.status || 'Active',
      parameters: testData.parameters || [],
    };
    const nextCatalog = [newTest, ...testCatalog];
    setTestCatalog(nextCatalog);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_tests', ownSlice: nextCatalog, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
    syncTestsToAdminStorage(nextCatalog);
    return newTest;
  };

  const updateTest = (id, testData) => {
    const finalPrice = Math.round(
      Number(testData.originalPrice) - (Number(testData.originalPrice) * Number(testData.discount || 0)) / 100
    );
    const nextCatalog = testCatalog.map((t) =>
      t.id === id
        ? {
            ...t,
            ...testData,
            testName: testData.name || testData.testName || t.testName || t.name,
            price: finalPrice,
            finalPrice,
            labId: t.labId || labProfile.id,
            labName: t.labName || labProfile.name,
            labEmail: t.labEmail || labProfile.email,
          }
        : t
    );
    setTestCatalog(nextCatalog);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_tests', ownSlice: nextCatalog, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
    syncTestsToAdminStorage(nextCatalog);
  };

  const deleteTest = (id) => {
    const nextCatalog = testCatalog.filter((t) => t.id !== id);
    setTestCatalog(nextCatalog);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_tests', ownSlice: nextCatalog, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
    syncTestsToAdminStorage(nextCatalog);
  };

  // Actions for Test Pricing
  const updateTestPricing = (id, originalPrice, discount) => {
    const orig = Number(originalPrice);
    const disc = Number(discount);
    const final = Math.round(orig - (orig * disc) / 100);
    const nextCatalog = testCatalog.map((t) =>
      t.id === id
        ? {
            ...t,
            originalPrice: orig,
            discount: disc,
            finalPrice: final,
            price: final,
            updatedDate: new Date().toISOString().split('T')[0],
          }
        : t
    );
    setTestCatalog(nextCatalog);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_tests', ownSlice: nextCatalog, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
    syncTestsToAdminStorage(nextCatalog);
  };

  const persistAndBroadcastBookings = (nextBookings) => {
    try {
      mergeScopedSliceIntoStorage({
        storageKey: 'inocare_lab_bookings',
        ownSlice: nextBookings,
        owner: labProfile,
        matchesFn: matchesLab,
        stampFields: labStamp,
      });
      window.dispatchEvent(new Event('inocare_lab_bookings_updated'));
    } catch {}
  };

  const resolveLabPatientIdentity = useCallback((record) => {
    if (!record) return {};
    let targetUid = record.patientUid || record.uid || record.userId || '';
    let patientId = record.patientId || '';
    let patientEmail = (record.patientEmail || record.email || '').trim();
    let patientName = (record.patientName || '').trim();

    const normEmail = patientEmail.toLowerCase();
    const normPatId = String(patientId || '').trim().toLowerCase();

    const pools = [
      ...readStorageArraySafe('inocare_lab_bookings'),
      ...readStorageArraySafe('inocare_registered_users'),
      ...readStorageArraySafe('inocare_admin_patients'),
    ];
    for (const rec of pools) {
      if (!rec || typeof rec !== 'object') continue;
      const recEmail = String(rec.patientEmail || rec.email || '').trim().toLowerCase();
      const recPatId = String(rec.patientId || rec.id || '').trim().toLowerCase();
      const isMatch =
        (record.id && rec.id === record.id) ||
        (normPatId && recPatId && recPatId === normPatId) ||
        (normEmail && recEmail && recEmail === normEmail);
      if (!isMatch) continue;
      if (!targetUid) targetUid = rec.patientUid || rec.uid || rec.userId || '';
      if (!patientId) patientId = rec.patientId || rec.id || '';
      if (!patientEmail) patientEmail = rec.patientEmail || rec.email || '';
      if (!patientName) patientName = rec.patientName || rec.fullName || rec.name || '';
      if (targetUid && patientId && patientEmail) break;
    }

    return { targetUid, patientId, patientEmail, patientName };
  }, []);

  const sendPatientLabNotification = useCallback(
    (record, eventType = 'confirmed', extra = {}) => {
      if (!record) return null;
      const { targetUid, patientId, patientEmail, patientName } = resolveLabPatientIdentity(record);
      const labDisplayName = record.labName || labProfile?.name || 'Diagnostic Laboratory';
      const testName = record.testName || 'Diagnostic Test';
      const dateStr = record.appointmentDate || record.bookingDate || '';
      const timeSlot = record.timeSlot || '';

      let notifId = `notif-lab-${eventType}-${record.id || Date.now()}`;
      let title = 'Lab Test Booking Confirmed';
      let description = `Your ${testName} booking at ${labDisplayName}${dateStr ? ` on ${dateStr}` : ''}${timeSlot ? ` (${timeSlot})` : ''} has been confirmed.`;

      if (eventType === 'rejected') {
        title = 'Lab Test Booking Cancelled';
        description = `Your ${testName} booking at ${labDisplayName} was cancelled${extra.reason ? `: ${extra.reason}` : '.'}`;
      } else if (eventType === 'report_published') {
        notifId = `notif-lab-report-${record.id || Date.now()}`;
        title = 'Diagnostic Lab Report Published';
        description = `Your ${testName} report from ${labDisplayName} is ready to view & download.`;
      }

      const newNotif = {
        id: notifId,
        _docId: notifId,
        ...(targetUid ? { uid: targetUid, patientUid: targetUid, userId: targetUid } : {}),
        ...(patientId ? { patientId } : {}),
        ...(patientEmail ? { patientEmail } : {}),
        ...(patientName ? { patientName } : {}),
        ...(record.id ? { bookingId: record.id } : {}),
        labId: record.labId || labProfile?.id || '',
        labName: labDisplayName,
        title,
        description,
        message: description,
        time: 'Just now',
        createdAt: new Date().toISOString(),
        type: 'lab',
        link: '/dashboard/lab-reports',
        read: false,
      };

      try {
        const patNotifs = readStorageArraySafe('inocare_notifications');
        const deduped = patNotifs.filter((n) => n && n.id !== notifId);
        localStorage.setItem('inocare_notifications', JSON.stringify([newNotif, ...deduped]));
        window.dispatchEvent(new Event('inocare_notifications_updated'));
      } catch {}

      if (targetUid) {
        savePatientNotificationToFirestore(newNotif).catch((err) => {
          console.warn('Could not write lab notification to Firestore:', err?.message || err);
        });
      }

      return newNotif;
    },
    [labProfile, resolveLabPatientIdentity]
  );

  // Actions for Test Bookings
  const confirmBooking = (id) => {
    const targetBooking = bookings.find((b) => b.id === id);
    const nextBookings = bookings.map((b) => (b.id === id ? { ...b, bookingStatus: 'Confirmed' } : b));
    setBookings(nextBookings);
    persistAndBroadcastBookings(nextBookings);
    if (targetBooking) {
      sendPatientLabNotification({ ...targetBooking, bookingStatus: 'Confirmed' }, 'confirmed');
    }
  };

  const rejectBooking = (id, reason = 'Slots unavailable at specified time') => {
    const targetBooking = bookings.find((b) => b.id === id);
    const nextBookings = bookings.map((b) =>
      b.id === id ? { ...b, bookingStatus: 'Rejected', rejectionReason: reason } : b
    );
    setBookings(nextBookings);
    persistAndBroadcastBookings(nextBookings);
    if (targetBooking) {
      sendPatientLabNotification(targetBooking, 'rejected', { reason });
    }
  };

  const addBooking = (newBookingData) => {
    const newBooking = {
      ...newBookingData,
      ...labStamp,
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingDate: new Date().toISOString().split('T')[0],
      bookingStatus: 'Confirmed',
    };
    const nextBookings = [newBooking, ...bookings];
    setBookings(nextBookings);
    persistAndBroadcastBookings(nextBookings);
    return newBooking;
  };

  // Actions for Sample Collection
  const collectSample = ({ bookingId, patientName, patientId, testName, sampleType, collectionStaff, notes }) => {
    const newSampleId = `SMP-2026-${Math.floor(100 + Math.random() * 900)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newSample = {
      id: newSampleId,
      ...labStamp,
      bookingId,
      patientName,
      patientId,
      testName,
      sampleType: sampleType || 'Venous Blood (3 ml)',
      collectionDate: formattedDate,
      collectionStaff: collectionStaff || 'Ramesh Kadam (Senior Phlebotomist)',
      status: 'Sample Collected',
      notes: notes || 'Sample collected in accordance with NABL standard phlebotomy protocols.',
    };

    setSamples((prev) => [newSample, ...prev]);

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, sampleId: newSampleId } : b))
    );

    const newProc = {
      id: `PROC-${Math.floor(100 + Math.random() * 900)}`,
      ...labStamp,
      sampleId: newSampleId,
      bookingId,
      patientName,
      patientId,
      testName,
      currentStage: 'Sample Collected',
      startedAt: formattedDate,
      analyzer: 'Beckman Coulter DxH / Roche Cobas',
      technicianName: collectionStaff || 'Pooja Shinde, DMLT',
      doctorInCharge: labProfile.ownerName,
      observations: 'Specimen received in good condition. Accessioning completed.',
      estimatedReady: 'Within 3 Hours',
      resultsDraft: {},
    };

    setProcessingTests((prev) => [newProc, ...prev]);
    return newSample;
  };

  // Actions for Test Processing Pipeline (6 stages)
  const updateProcessingStage = (procId, nextStage, updatedObservations, resultsDraft) => {
    setProcessingTests((prev) =>
      prev.map((p) => {
        if (p.id === procId) {
          return {
            ...p,
            currentStage: nextStage,
            observations: updatedObservations || p.observations,
            resultsDraft: resultsDraft || p.resultsDraft,
          };
        }
        return p;
      })
    );

    if (nextStage === 'Report Uploaded') {
      const proc = processingTests.find((p) => p.id === procId);
      if (proc) {
        const existingRep = reports.find((r) => r.bookingId === proc.bookingId);
        if (!existingRep) {
          uploadReport({
            bookingId: proc.bookingId,
            sampleId: proc.sampleId,
            patientName: proc.patientName,
            patientId: proc.patientId,
            testName: proc.testName,
            testDate: new Date().toISOString().split('T')[0],
            doctorTechnician: proc.doctorInCharge || labProfile.ownerName,
            findingsSummary: updatedObservations || 'Diagnostic parameters evaluated and digitally validated.',
            status: 'Uploaded',
          });
        } else {
          setReports((prev) =>
            prev.map((r) => (r.bookingId === proc.bookingId ? { ...r, status: 'Uploaded' } : r))
          );
        }
      }
    }
  };

  // Actions for Report Upload
  const uploadReport = (reportData) => {
    const newReportId = `REP-2026-${Math.floor(100 + Math.random() * 900)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const testDateStr = reportData.testDate || now.toISOString().split('T')[0];
    const labDisplayName = reportData.laboratory || reportData.labName || labProfile.name;
    const doctorDisplayName = reportData.doctor || reportData.doctorTechnician || labProfile.ownerName;

    // Look up matching booking so report & patient notification get exact patient uid/email
    const matchingBooking = bookings.find(
      (b) => (reportData.bookingId && b.id === reportData.bookingId) || (reportData.patientId && b.patientId === reportData.patientId)
    );

    const rawParams = Array.isArray(reportData.parameters) && reportData.parameters.length > 0
      ? reportData.parameters
      : [{ name: 'Primary Clinical Value', value: 'Normal', unit: 'Index', normal: 'Normal / Biological Range', status: 'Normal' }];

    const normalizedParams = rawParams.map((p) => ({
      ...p,
      name: p.name || p.parameter || 'Clinical Parameter',
      parameter: p.parameter || p.name || 'Clinical Parameter',
      value: p.value ?? 'Normal',
      unit: p.unit || 'Index',
      normal: p.normal || p.normalRange || 'Normal Biological Range',
      normalRange: p.normalRange || p.normal || 'Normal Biological Range',
      status: p.status || 'Normal',
    }));

    const newReport = {
      id: newReportId,
      code: reportData.code || newReportId,
      bookingId: reportData.bookingId,
      sampleId: reportData.sampleId || `SMP-${Date.now()}`,
      ...(matchingBooking?.uid ? { uid: matchingBooking.uid, patientUid: matchingBooking.uid } : {}),
      patientName: (reportData.patientName || matchingBooking?.patientName || '').trim(),
      patientId: (reportData.patientId || matchingBooking?.patientId || 'INO-PT-1001').trim(),
      patientEmail: reportData.patientEmail || matchingBooking?.patientEmail || '',
      gender: reportData.gender || 'Not specified',
      age: reportData.age || '40 yrs',
      labId: reportData.labId || labProfile.id,
      labName: labDisplayName,
      labEmail: labProfile.email || '',
      laboratory: labDisplayName,
      testName: reportData.testName,
      testCategory: reportData.testCategory || 'General Pathology',
      date: testDateStr,
      testDate: testDateStr,
      uploadDate: formattedDate,
      doctor: doctorDisplayName,
      doctorTechnician: doctorDisplayName,
      status: reportData.status || 'Published',
      reportFile: reportData.reportFile || `${(reportData.testName || 'Diagnostic').replace(/[^a-zA-Z0-9]/g, '-')}-Report-${newReportId}.pdf`,
      fileSize: reportData.fileSize || '640 KB',
      pdfDataUrl: reportData.pdfDataUrl || null,
      findingsSummary: reportData.findingsSummary || 'All parameters evaluated in accordance with NABL clinical guidelines.',
      parameters: normalizedParams,
    };

    const existingPlaceholderIdx = reportData.pdfDataUrl
      ? reports.findIndex(
          (r) =>
            !isPersistentPdfDataUrl(r.pdfDataUrl) &&
            ((reportData.bookingId && r.bookingId === reportData.bookingId) ||
              (reportData.sampleId && r.sampleId === reportData.sampleId))
        )
      : -1;

    const savedReport =
      existingPlaceholderIdx !== -1
        ? {
            ...reports[existingPlaceholderIdx],
            ...newReport,
            id: reports[existingPlaceholderIdx].id,
            code: reports[existingPlaceholderIdx].code || reports[existingPlaceholderIdx].id,
          }
        : newReport;

    const nextReports =
      existingPlaceholderIdx !== -1
        ? reports.map((r, idx) => (idx === existingPlaceholderIdx ? savedReport : r))
        : [savedReport, ...reports];

    setCachedPdfDataUrl(savedReport.id, savedReport.pdfDataUrl);
    setReports(nextReports);
    try {
      mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_reports', ownSlice: nextReports, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
    } catch {
      try {
        const trimmed = nextReports.map((r, idx) =>
          idx === 0 || r.id === savedReport.id ? r : { ...r, pdfDataUrl: null }
        );
        mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_reports', ownSlice: trimmed, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
      } catch {}
    }
    try {
      window.dispatchEvent(new Event('inocare_lab_reports_updated'));
    } catch {}

    // Notify ONLY the target Patient of published diagnostic report (local + Firestore)
    sendPatientLabNotification(savedReport, 'report_published');

    if (reportData.bookingId) {
      setProcessingTests((prev) =>
        prev.map((p) =>
          p.bookingId === reportData.bookingId ? { ...p, currentStage: 'Report Uploaded' } : p
        )
      );
    }

    return newReport;
  };

  const updateReport = (id, updates) => {
    const nextReports = reports.map((r) => (r.id === id ? { ...r, ...updates } : r));
    setReports(nextReports);
    try {
      mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_reports', ownSlice: nextReports, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
      window.dispatchEvent(new Event('inocare_lab_reports_updated'));
    } catch {}
  };

  const deleteReport = (id) => {
    const nextReports = reports
      .map((r) => (r.id === id ? { ...r, deletedByLab: true } : r))
      .filter((r) => !(r.deletedByPatient && r.deletedByLab));
    setReports(nextReports);
    try {
      mergeScopedSliceIntoStorage({ storageKey: 'inocare_lab_reports', ownSlice: nextReports, owner: labProfile, matchesFn: matchesLab, stampFields: labStamp });
      window.dispatchEvent(new Event('inocare_lab_reports_updated'));
    } catch {}
  };

  // Actions for Payment Management
  const recordPayment = (paymentData) => {
    const newTxnId = `TXN-LAB-${Math.floor(500 + Math.random() * 500)}`;
    const newReceiptNo = `REC-2026-${Math.floor(7000 + Math.random() * 2000)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const total = Number(paymentData.totalAmount || 0);
    const paid = Number(paymentData.paidAmount || 0);
    const disc = Number(paymentData.discount || 0);
    const pending = Math.max(0, total - disc - paid);

    const newPayment = {
      id: newTxnId,
      ...labStamp,
      bookingId: paymentData.bookingId,
      patientName: paymentData.patientName,
      patientId: paymentData.patientId || 'INO-PT-1001',
      testName: paymentData.testName,
      totalAmount: total,
      discount: disc,
      paidAmount: paid,
      pendingAmount: pending,
      paymentMethod: paymentData.paymentMethod || 'UPI (Google Pay)',
      paymentStatus: pending === 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Pending',
      date: formattedDate,
      receiptNo: newReceiptNo,
    };

    setPayments((prev) => [newPayment, ...prev]);

    if (paymentData.bookingId) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === paymentData.bookingId
            ? { ...b, paymentStatus: pending === 0 ? 'Paid' : 'Pending' }
            : b
        )
      );
    }

    return newPayment;
  };

  const visibleLabReports = reports.filter((r) => r && !r.deletedByLab);

  // Dashboard Aggregated Metrics (Module 1 KPIs)
  const todayStr = new Date().toISOString().split('T')[0];
  const stats = {
    totalTests: testCatalog.length,
    todayBookings: bookings.filter((b) => b.bookingDate === todayStr || b.bookingDate === '2026-11-25').length,
    pendingTests: processingTests.filter(
      (p) => p.currentStage === 'Sample Collected' || p.currentStage === 'Processing Started' || p.currentStage === 'Under Testing'
    ).length,
    completedTests: processingTests.filter(
      (p) => p.currentStage === 'Testing Completed' || p.currentStage === 'Report Pending' || p.currentStage === 'Report Uploaded'
    ).length,
    pendingReports: processingTests.filter((p) => p.currentStage === 'Report Pending').length +
      visibleLabReports.filter((r) => r.status === 'Pending').length,
    uploadedReports: visibleLabReports.filter((r) => r.status === 'Uploaded' || r.status === 'Published').length,
    totalRevenue: payments.reduce((acc, curr) => acc + (Number(curr.paidAmount) || 0), 0),
    pendingPaymentsAmount: payments.reduce((acc, curr) => acc + (Number(curr.pendingAmount) || 0), 0),
  };

  return (
    <LabContext.Provider
      value={{
        labProfile,
        updateLabProfile,
        registerNewLab,
        testCatalog,
        addTest,
        updateTest,
        deleteTest,
        updateTestPricing,
        bookings,
        confirmBooking,
        rejectBooking,
        addBooking,
        samples,
        collectSample,
        processingTests,
        updateProcessingStage,
        PROCESSING_STAGES,
        reports: visibleLabReports,
        uploadReport,
        updateReport,
        deleteReport,
        payments,
        recordPayment,
        stats,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export const useLab = () => {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
};
