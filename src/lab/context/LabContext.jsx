import React, { createContext, useContext, useState, useEffect } from 'react';
import { setCachedPdfDataUrl, isPersistentPdfDataUrl } from '../../utils/labReportPdf';
import { useAuth } from '../../context/AuthContext';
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

export const LabProvider = ({ children }) => {
  const { user } = useAuth();

  // 1. Lab Profile & Registration State
  const [labProfile, setLabProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.logo && parsed.logo.includes('photo-1582719478250')) {
          parsed.logo = DEFAULT_LAB_PROFILE.logo;
        }
        return { ...DEFAULT_LAB_PROFILE, ...parsed };
      }
      return DEFAULT_LAB_PROFILE;
    } catch {
      return DEFAULT_LAB_PROFILE;
    }
  });

  // Sync profile from currently authenticated lab user
  useEffect(() => {
    try {
      if (user?.role === 'lab' || user?.role === 'lab_admin') {
        let matched = null;
        try {
          const labsRaw = localStorage.getItem('inocare_admin_labs');
          if (labsRaw) {
            const labsList = JSON.parse(labsRaw);
            matched = labsList.find(
              (lab) =>
                lab.email?.toLowerCase() === user.email?.toLowerCase() ||
                lab.id === user.labId ||
                lab.labUserId === user.id
            );
          }
        } catch {}

        setLabProfile((prev) => ({
          ...prev,
          id: matched?.id || user.labId || DEFAULT_LAB_PROFILE.id,
          name: matched?.name || user.labName || user.hospitalName || user.fullName || DEFAULT_LAB_PROFILE.name,
          labName: matched?.name || user.labName || user.hospitalName || user.fullName || DEFAULT_LAB_PROFILE.labName,
          code: matched?.code || user.code || DEFAULT_LAB_PROFILE.code,
          licenseNumber: matched?.registrationNumber || user.registrationNumber || DEFAULT_LAB_PROFILE.licenseNumber,
          email: matched?.email || user.email || DEFAULT_LAB_PROFILE.email,
          phone: matched?.phone || user.phone || DEFAULT_LAB_PROFILE.phone,
          city: matched?.city || user.city || DEFAULT_LAB_PROFILE.city,
          address: matched?.address || user.address || DEFAULT_LAB_PROFILE.address,
          headDoctor: matched?.ownerName || matched?.headDoctor || user.fullName || DEFAULT_LAB_PROFILE.headDoctor,
          isVerified: true,
          verificationBadge: 'Verified & Active Diagnostic Centre',
        }));
      }
    } catch {}
  }, [user]);

  // 2. Test Catalog
  const [testCatalog, setTestCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_tests');
      return saved ? JSON.parse(saved) : INITIAL_TEST_CATALOG;
    } catch {
      return INITIAL_TEST_CATALOG;
    }
  });

  // 3. Test Bookings
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_bookings');
      return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  });

  // 4. Sample Collections
  const [samples, setSamples] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_samples');
      return saved ? JSON.parse(saved) : INITIAL_SAMPLES;
    } catch {
      return INITIAL_SAMPLES;
    }
  });

  // 5. Test Processing Pipeline (6 Stages)
  const [processingTests, setProcessingTests] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_processing');
      return saved ? JSON.parse(saved) : INITIAL_PROCESSING_TESTS;
    } catch {
      return INITIAL_PROCESSING_TESTS;
    }
  });

  // 6. Reports Archive
  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_reports');
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  // 7. Payments & Billing
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_lab_payments');
      return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
    } catch {
      return INITIAL_PAYMENTS;
    }
  });

  // Persist states to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_profile', JSON.stringify(labProfile));
    } catch (e) {}
  }, [labProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_tests', JSON.stringify(testCatalog));
    } catch (e) {}
  }, [testCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_bookings', JSON.stringify(bookings));
    } catch (e) {}
  }, [bookings]);

  useEffect(() => {
    const syncBookingsFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_lab_bookings');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setBookings((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch {}
    };
    const handleStorage = (e) => {
      if (e.key === 'inocare_lab_bookings') syncBookingsFromStorage();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_lab_bookings_updated', syncBookingsFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_lab_bookings_updated', syncBookingsFromStorage);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_samples', JSON.stringify(samples));
    } catch (e) {}
  }, [samples]);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_processing', JSON.stringify(processingTests));
    } catch (e) {}
  }, [processingTests]);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_reports', JSON.stringify(reports));
    } catch (e) {}
  }, [reports]);

  useEffect(() => {
    const syncReportsFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_lab_reports');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setReports((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch {}
    };
    const handleStorage = (e) => {
      if (e.key === 'inocare_lab_reports') syncReportsFromStorage();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_lab_reports_updated', syncReportsFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_lab_reports_updated', syncReportsFromStorage);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_lab_payments', JSON.stringify(payments));
    } catch (e) {}
  }, [payments]);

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
    try {
      localStorage.setItem('inocare_lab_tests', JSON.stringify(nextCatalog));
    } catch {}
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
    try {
      localStorage.setItem('inocare_lab_tests', JSON.stringify(nextCatalog));
    } catch {}
    syncTestsToAdminStorage(nextCatalog);
  };

  const deleteTest = (id) => {
    const nextCatalog = testCatalog.filter((t) => t.id !== id);
    setTestCatalog(nextCatalog);
    try {
      localStorage.setItem('inocare_lab_tests', JSON.stringify(nextCatalog));
    } catch {}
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
    try {
      localStorage.setItem('inocare_lab_tests', JSON.stringify(nextCatalog));
    } catch {}
    syncTestsToAdminStorage(nextCatalog);
  };

  const persistAndBroadcastBookings = (nextBookings) => {
    try {
      localStorage.setItem('inocare_lab_bookings', JSON.stringify(nextBookings));
      window.dispatchEvent(new Event('inocare_lab_bookings_updated'));
    } catch {}
  };

  // Actions for Test Bookings
  const confirmBooking = (id) => {
    const nextBookings = bookings.map((b) => (b.id === id ? { ...b, bookingStatus: 'Confirmed' } : b));
    setBookings(nextBookings);
    persistAndBroadcastBookings(nextBookings);
  };

  const rejectBooking = (id, reason = 'Slots unavailable at specified time') => {
    const nextBookings = bookings.map((b) =>
      b.id === id ? { ...b, bookingStatus: 'Rejected', rejectionReason: reason } : b
    );
    setBookings(nextBookings);
    persistAndBroadcastBookings(nextBookings);
  };

  const addBooking = (newBookingData) => {
    const newBooking = {
      ...newBookingData,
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

    // Update booking with sampleId
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, sampleId: newSampleId } : b))
    );

    // Initialize processing test at stage 1: "Sample Collected"
    const newProc = {
      id: `PROC-${Math.floor(100 + Math.random() * 900)}`,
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

    // If transitioned to "Report Uploaded", ensure or suggest a published report
    if (nextStage === 'Report Uploaded') {
      const proc = processingTests.find((p) => p.id === procId);
      if (proc) {
        // Auto-create or verify in reports archive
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
      patientName: (reportData.patientName || '').trim(),
      patientId: (reportData.patientId || 'INO-PT-1001').trim(),
      gender: reportData.gender || 'Not specified',
      age: reportData.age || '40 yrs',
      labId: reportData.labId || labProfile.id,
      labName: labDisplayName,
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

    // If an auto-generated placeholder report (without an uploaded PDF) already exists for this booking/sample,
    // upgrade it in-place with the uploaded file instead of leaving a duplicate empty report.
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
      localStorage.setItem('inocare_lab_reports', JSON.stringify(nextReports));
    } catch {
      // If localStorage hits quota due to older large PDFs, keep the newly published file and trim older base64 payloads
      try {
        const trimmed = nextReports.map((r, idx) =>
          idx === 0 || r.id === savedReport.id ? r : { ...r, pdfDataUrl: null }
        );
        localStorage.setItem('inocare_lab_reports', JSON.stringify(trimmed));
      } catch {}
    }
    try {
      window.dispatchEvent(new Event('inocare_lab_reports_updated'));
    } catch {}

    // Notify Patient Portal of published diagnostic report
    try {
      const patNotifs = JSON.parse(localStorage.getItem('inocare_notifications') || '[]');
      patNotifs.unshift({
        id: `notif-rep-${Date.now()}`,
        title: 'Diagnostic Lab Report Published',
        description: `Your ${newReport.testName} report from ${labDisplayName} is ready to view & download.`,
        time: 'Just now',
        type: 'lab',
        read: false,
      });
      localStorage.setItem('inocare_notifications', JSON.stringify(patNotifs));
      window.dispatchEvent(new Event('inocare_notifications_updated'));
    } catch {}

    // Also update any matching processing stage to "Report Uploaded"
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
      localStorage.setItem('inocare_lab_reports', JSON.stringify(nextReports));
      window.dispatchEvent(new Event('inocare_lab_reports_updated'));
    } catch {}
  };

  const deleteReport = (id) => {
    // Only remove from the Lab's own dashboard; keep it for the patient if they haven't deleted it
    const nextReports = reports
      .map((r) => (r.id === id ? { ...r, deletedByLab: true } : r))
      .filter((r) => !(r.deletedByPatient && r.deletedByLab));
    setReports(nextReports);
    try {
      localStorage.setItem('inocare_lab_reports', JSON.stringify(nextReports));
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

    // Also update matching booking payment status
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
  const stats = {
    totalTests: testCatalog.length,
    todayBookings: bookings.filter((b) => b.bookingDate === '2026-11-25').length,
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
