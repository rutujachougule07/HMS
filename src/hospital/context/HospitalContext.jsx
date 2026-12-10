import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  isDemoHospitalAccount,
  loadScopedSlice,
  matchesHospital,
  mergeScopedSliceIntoStorage,
  sanitizeScopeKey,
  writeStorageJsonIfChanged,
} from '../../utils/accountScope';
import {
  normalizeDoctorRecord,
  upsertDoctorInStorage,
  removeDoctorFromStorage,
  readStorageArray,
} from '../../utils/doctorSync';
import {
  getMergedAllAppointments,
  getHospitalDoctorsList,
  doesAppointmentBelongToHospital,
  upsertAppointmentAcrossStores,
  patchAppointmentAcrossStores,
  normalizeAppointmentRecord,
} from '../../utils/appointmentSync';
import {
  DEFAULT_HOSPITAL_PROFILE,
  DEFAULT_HOSPITAL_ADMIN,
  INITIAL_HOSPITAL_PATIENTS,
  INITIAL_HOSPITAL_BEDS,
  INITIAL_HOSPITAL_ADMISSIONS,
  INITIAL_HOSPITAL_DISCHARGES,
  INITIAL_HOSPITAL_DOCTORS,
  INITIAL_HOSPITAL_STAFF,
  INITIAL_HOSPITAL_APPOINTMENTS,
  INITIAL_HOSPITAL_RECORDS,
  INITIAL_HOSPITAL_BILLS,
  INITIAL_HOSPITAL_NOTIFICATIONS,
} from '../data/hospitalMockData';

const HospitalContext = createContext(null);

const DEFAULT_HOSPITAL_SETTINGS = {
  language: 'English',
  autoBedReleaseOnDischarge: true,
  requireDoctorSignoffForDischarge: true,
  smsAlertsEnabled: true,
  emailAlertsEnabled: true,
  defaultCurrency: 'INR (₹)',
  autoGenerateInvoiceOnAdmission: true,
  bedAlertThreshold: 85,
};

const getSavedHospitalAdmin = () => {
  try {
    let saved = sessionStorage.getItem('inocare_hospital_admin_user');
    if (!saved) {
      const currentUser = JSON.parse(sessionStorage.getItem('inocare_user') || 'null');
      const isHospitalRole = currentUser?.role === 'hospital' || currentUser?.role === 'hospital_admin';
      if (isHospitalRole) {
        saved = JSON.stringify(currentUser);
      } else {
        const pathname = window.location.pathname;
        const isHospitalDashboard = pathname === '/hospital' || pathname.startsWith('/hospital/');
        const legacyUser = localStorage.getItem('inocare_hospital_admin_user');
        if (isHospitalDashboard && isHospitalRole && legacyUser) {
          saved = legacyUser;
          sessionStorage.setItem('inocare_hospital_admin_user', legacyUser);
          const legacyToken = localStorage.getItem('inocare_hospital_admin_token');
          if (legacyToken) sessionStorage.setItem('inocare_hospital_admin_token', legacyToken);
        }
      }
    }
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const buildProfileFromHospitalUser = (adminOrUser) => {
  if (!adminOrUser) return DEFAULT_HOSPITAL_PROFILE;

  const cleanEmail = (adminOrUser.email || '').trim().toLowerCase();
  const hospId = adminOrUser.hospitalId || adminOrUser.id || '';
  let matchedHosp = null;
  let matchedUser = null;
  try {
    const hospPool = JSON.parse(localStorage.getItem('inocare_admin_hospitals') || '[]');
    matchedHosp = (Array.isArray(hospPool) ? hospPool : []).find(
      (h) =>
        (cleanEmail && h.email?.toLowerCase() === cleanEmail) ||
        (hospId && (h.id === hospId || h.code === adminOrUser.code))
    );
    const regUsers = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
    matchedUser = (Array.isArray(regUsers) ? regUsers : []).find(
      (u) =>
        (cleanEmail && u.email?.toLowerCase() === cleanEmail) &&
        (u.role === 'hospital_admin' || u.role === 'hospital')
    );
  } catch {}

  const resolvedId = matchedHosp?.id || matchedUser?.hospitalId || adminOrUser.hospitalId || adminOrUser.id || 'hosp-001';
  const scopeKey = sanitizeScopeKey(resolvedId || cleanEmail);

  let savedProfile = null;
  try {
    const raw = localStorage.getItem(`inocare_hosp_profile_${scopeKey}`);
    if (raw) savedProfile = JSON.parse(raw);
  } catch {}

  if (savedProfile && typeof savedProfile === 'object') {
    return {
      ...DEFAULT_HOSPITAL_PROFILE,
      ...savedProfile,
      departments:
        Array.isArray(savedProfile.departments) && savedProfile.departments.length > 0
          ? savedProfile.departments
          : DEFAULT_HOSPITAL_PROFILE.departments,
    };
  }

  if (isDemoHospitalAccount({ id: resolvedId, email: cleanEmail, code: adminOrUser.code || matchedHosp?.code })) {
    return {
      ...DEFAULT_HOSPITAL_PROFILE,
      id: matchedHosp?.id || 'hosp-001',
      email: matchedHosp?.email || cleanEmail || DEFAULT_HOSPITAL_PROFILE.email,
    };
  }

  const hospName = matchedHosp?.name || matchedUser?.hospitalName || adminOrUser.hospitalName || adminOrUser.fullName || 'Hospital Facility';
  return {
    ...DEFAULT_HOSPITAL_PROFILE,
    id: resolvedId,
    code: matchedHosp?.code || matchedUser?.code || adminOrUser.code || '',
    name: hospName,
    ownerName: matchedHosp?.ownerName || matchedHosp?.adminName || matchedUser?.fullName || adminOrUser.fullName || 'Hospital Administrator',
    adminName: matchedHosp?.adminName || matchedHosp?.ownerName || matchedUser?.fullName || adminOrUser.fullName || 'Hospital Administrator',
    registrationNumber: matchedHosp?.registrationNumber || matchedUser?.registrationNumber || adminOrUser.registrationNumber || 'REG-PENDING',
    hospitalType: matchedHosp?.type || matchedUser?.hospitalType || adminOrUser.hospitalType || 'Multi-Specialty Hospital',
    contactNumber: matchedHosp?.phone || matchedUser?.phone || adminOrUser.phone || '',
    emergencyHelpline: matchedHosp?.phone || matchedUser?.phone || adminOrUser.phone || '',
    email: matchedHosp?.email || matchedUser?.email || adminOrUser.email || '',
    website: `https://${hospName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'hospital'}.inocare360.com`,
    address: matchedHosp?.address
      ? `${matchedHosp.address}, ${matchedHosp.city || ''}`
      : matchedUser?.address || matchedHosp?.city || adminOrUser.city || '',
    city: matchedHosp?.city || matchedUser?.city || adminOrUser.city || '',
    state: matchedHosp?.state || matchedUser?.state || '',
    establishedYear: matchedHosp?.establishedYear || new Date().getFullYear(),
    accreditation: matchedHosp?.accreditation || 'NABH Accredited',
    totalBeds: Number(matchedHosp?.totalBeds) || Number(matchedUser?.totalBeds) || 150,
    availableBeds: Number(matchedHosp?.availableBeds) || Number(matchedUser?.availableBeds) || 150,
    icuBeds: Math.round((Number(matchedHosp?.totalBeds) || 150) * 0.2),
    emergencyBeds: Math.round((Number(matchedHosp?.totalBeds) || 150) * 0.1),
  };
};

const getHospitalStamp = (profile) => {
  if (!profile) return {};
  return {
    hospitalId: profile.id || '',
    hospitalCode: profile.code || '',
    hospitalName: profile.name || '',
    hospitalEmail: profile.email || '',
  };
};

const loadAllHospitalSlices = (profile, scopeKey, isAuthenticated) => {
  if (!isAuthenticated || !profile) {
    return {
      scope: scopeKey,
      patients: [],
      beds: [],
      admissions: [],
      discharges: [],
      staff: [],
      medicalRecords: [],
      bills: [],
      notifications: [],
    };
  }
  const isDemo = isDemoHospitalAccount(profile);
  const stamp = getHospitalStamp(profile);

  return {
    scope: scopeKey,
    patients: loadScopedSlice({
      storageKey: 'inocare_hosp_patients',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_PATIENTS,
      stampFields: stamp,
      seedId: `hosp_pat_${scopeKey}`,
    }),
    beds: loadScopedSlice({
      storageKey: 'inocare_hosp_beds',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_BEDS,
      stampFields: stamp,
      seedId: `hosp_bed_${scopeKey}`,
    }),
    admissions: loadScopedSlice({
      storageKey: 'inocare_hosp_admissions',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_ADMISSIONS,
      stampFields: stamp,
      seedId: `hosp_adm_${scopeKey}`,
    }),
    discharges: loadScopedSlice({
      storageKey: 'inocare_hosp_discharges',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_DISCHARGES,
      stampFields: stamp,
      seedId: `hosp_dis_${scopeKey}`,
    }),
    staff: loadScopedSlice({
      storageKey: 'inocare_hosp_staff',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_STAFF,
      stampFields: stamp,
      seedId: `hosp_stf_${scopeKey}`,
    }),
    medicalRecords: loadScopedSlice({
      storageKey: 'inocare_hosp_records',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_RECORDS,
      stampFields: stamp,
      seedId: `hosp_rec_${scopeKey}`,
    }),
    bills: loadScopedSlice({
      storageKey: 'inocare_hosp_bills',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_BILLS,
      stampFields: stamp,
      seedId: `hosp_bill_${scopeKey}`,
    }),
    notifications: loadScopedSlice({
      storageKey: 'inocare_hosp_notifs',
      owner: profile,
      matchesFn: matchesHospital,
      isDemo,
      demoFallback: INITIAL_HOSPITAL_NOTIFICATIONS,
      stampFields: stamp,
      seedId: `hosp_notif_${scopeKey}`,
    }),
  };
};

export const HospitalProvider = ({ children }) => {
  const { user } = useAuth();

  // -------------------------------------------------------------
  // 1. HOSPITAL ADMIN AUTHENTICATION
  // -------------------------------------------------------------
  const [hospitalAdmin, setHospitalAdmin] = useState(getSavedHospitalAdmin);

  const [isHospitalAuthenticated, setIsHospitalAuthenticated] = useState(() => {
    return !!getSavedHospitalAdmin();
  });

  // -------------------------------------------------------------
  // 2. HOSPITAL PROFILE (Strictly per hospital account)
  // -------------------------------------------------------------
  const [hospitalProfile, setHospitalProfile] = useState(() =>
    buildProfileFromHospitalUser(getSavedHospitalAdmin())
  );

  // Sync hospitalAdmin & hospitalProfile whenever global Auth user changes (e.g. switch hospital accounts)
  useEffect(() => {
    if (user && (user.role === 'hospital' || user.role === 'hospital_admin')) {
      setHospitalAdmin(user);
      setIsHospitalAuthenticated(true);
      setHospitalProfile(buildProfileFromHospitalUser(user));
    } else if (!user) {
      const saved = getSavedHospitalAdmin();
      if (!saved) {
        setHospitalAdmin(null);
        setIsHospitalAuthenticated(false);
      }
    }
  }, [user]);

  const hospitalScopeKey = useMemo(() => {
    if (!isHospitalAuthenticated || !hospitalProfile) return 'guest';
    return sanitizeScopeKey(
      hospitalProfile.id || hospitalProfile.email || hospitalAdmin?.email || 'default'
    );
  }, [isHospitalAuthenticated, hospitalProfile, hospitalAdmin]);

  const hospitalStamp = useMemo(() => getHospitalStamp(hospitalProfile), [hospitalProfile]);
  const isDemoHosp = useMemo(() => isDemoHospitalAccount(hospitalProfile), [hospitalProfile]);

  const [hospState, setHospState] = useState(() =>
    loadAllHospitalSlices(hospitalProfile, hospitalScopeKey, isHospitalAuthenticated)
  );

  useEffect(() => {
    setHospState(loadAllHospitalSlices(hospitalProfile, hospitalScopeKey, isHospitalAuthenticated));
  }, [hospitalProfile, hospitalScopeKey, isHospitalAuthenticated]);

  const {
    patients,
    beds,
    admissions,
    discharges,
    staff,
    medicalRecords,
    bills,
    notifications,
  } = hospState;

  const updateHospSlice = useCallback((sliceKey, updater) => {
    setHospState((prev) => {
      const curr = prev[sliceKey] || [];
      const next = typeof updater === 'function' ? updater(curr) : updater;
      return { ...prev, [sliceKey]: next };
    });
  }, []);

  const setPatients = useCallback((updater) => updateHospSlice('patients', updater), [updateHospSlice]);
  const setBeds = useCallback((updater) => updateHospSlice('beds', updater), [updateHospSlice]);
  const setAdmissions = useCallback((updater) => updateHospSlice('admissions', updater), [updateHospSlice]);
  const setDischarges = useCallback((updater) => updateHospSlice('discharges', updater), [updateHospSlice]);
  const setStaff = useCallback((updater) => updateHospSlice('staff', updater), [updateHospSlice]);
  const setMedicalRecords = useCallback((updater) => updateHospSlice('medicalRecords', updater), [updateHospSlice]);
  const setBills = useCallback((updater) => updateHospSlice('bills', updater), [updateHospSlice]);
  const setNotifications = useCallback((updater) => updateHospSlice('notifications', updater), [updateHospSlice]);

  // Keep the active hospital session scoped to this browser tab.
  useEffect(() => {
    if (hospitalAdmin) {
      try {
        const adminId = hospitalAdmin.id || 'HOSP-ADM-01';
        sessionStorage.setItem('inocare_hospital_admin_user', JSON.stringify(hospitalAdmin));
        sessionStorage.setItem('inocare_hospital_admin_token', 'hosp_tok_' + adminId);
      } catch {}
    }
  }, [hospitalAdmin]);

  // Ensure state sync on mount if storage has user
  useEffect(() => {
    if (!hospitalAdmin) {
      try {
        const saved = sessionStorage.getItem('inocare_hospital_admin_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          setHospitalAdmin(parsed);
          setIsHospitalAuthenticated(true);
          setHospitalProfile(buildProfileFromHospitalUser(parsed));
        }
      } catch {}
    }
  }, []);

  // Login handler
  const hospitalLogin = async (identifier, password) => {
    const cleanId = (identifier || '').trim().toLowerCase();

    // 1. Check registered users and admin hospital pool
    let hospPool = [];
    let regUsers = [];
    try {
      hospPool = JSON.parse(localStorage.getItem('inocare_admin_hospitals') || '[]');
      regUsers = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
    } catch {}

    const matchedHosp = hospPool.find(
      (h) =>
        h.email?.toLowerCase() === cleanId ||
        h.code?.toLowerCase() === cleanId ||
        h.id?.toLowerCase() === cleanId ||
        h.registrationNumber?.toLowerCase() === cleanId ||
        h.name?.toLowerCase() === cleanId
    );

    const matchedUser = regUsers.find(
      (u) =>
        (u.email?.toLowerCase() === cleanId ||
          u.patientId?.toLowerCase() === cleanId ||
          u.code?.toLowerCase() === cleanId) &&
        (u.role === 'hospital_admin' || u.role === 'hospital')
    );

    // If account exists, verify approval
    if (matchedHosp || matchedUser) {
      const approvalStatus = matchedHosp?.approvalStatus || matchedUser?.approvalStatus || 'Pending Verification';
      const status = matchedHosp?.status || matchedUser?.status || 'Pending';

      if (approvalStatus === 'Rejected' || status === 'Rejected') {
        const reason = matchedHosp?.rejectionReason || matchedUser?.rejectionReason || '';
        throw new Error(`Your hospital registration was rejected by the Super Admin.${reason ? ' Reason: ' + reason : ''}`);
      }

      const isApproved =
        (approvalStatus === 'Approved') &&
        (status === 'Active' || status === 'Approved' || !status);

      if (!isApproved) {
        throw new Error(
          'PENDING_APPROVAL: Your hospital registration request has been submitted and is currently PENDING Super Admin approval. Once the administrator reviews your credentials and approves your request, your account will be activated and you will be able to log in to your dashboard.'
        );
      }

      // If approved, dynamically update hospital profile to the matched hospital
      const activeHospProfile = buildProfileFromHospitalUser({
        id: matchedHosp?.id || matchedUser?.hospitalId || 'hosp-001',
        hospitalId: matchedHosp?.id || matchedUser?.hospitalId,
        email: matchedHosp?.email || matchedUser?.email || cleanId,
        code: matchedHosp?.code || matchedUser?.code,
        fullName: matchedUser?.fullName || matchedHosp?.adminName,
        hospitalName: matchedHosp?.name || matchedUser?.hospitalName,
      });

      setHospitalProfile(activeHospProfile);
      const resolvedScope = sanitizeScopeKey(activeHospProfile.id || activeHospProfile.email);
      writeStorageJsonIfChanged(`inocare_hosp_profile_${resolvedScope}`, activeHospProfile);

      const adminSession = {
        ...DEFAULT_HOSPITAL_ADMIN,
        id: matchedUser?.id || matchedHosp?.id || 'HOSP-ADM-01',
        hospitalId: activeHospProfile.id,
        email: matchedUser?.email || matchedHosp?.email || cleanId,
        fullName: matchedUser?.fullName || matchedHosp?.adminName || 'Hospital Administrator',
        hospitalName: activeHospProfile.name,
        role: 'hospital_admin',
        lastLogin: new Date().toLocaleString(),
      };

      setHospitalAdmin(adminSession);
      setIsHospitalAuthenticated(true);

      try {
        sessionStorage.setItem('inocare_hospital_admin_user', JSON.stringify(adminSession));
        sessionStorage.setItem('inocare_hospital_admin_token', 'hosp_tok_' + adminSession.id);
      } catch {}

      return adminSession;
    }

    // Fallback for default demo hospital admin
    const adminSession = {
      ...DEFAULT_HOSPITAL_ADMIN,
      hospitalId: 'hosp-001',
      email: cleanId.includes('@') ? cleanId : DEFAULT_HOSPITAL_ADMIN.email,
      fullName: cleanId.includes('@') && !cleanId.includes('hospital')
        ? cleanId.split('@')[0].replace('.', ' ').toUpperCase()
        : DEFAULT_HOSPITAL_ADMIN.fullName,
      lastLogin: new Date().toLocaleString(),
    };

    setHospitalProfile(buildProfileFromHospitalUser(adminSession));
    setHospitalAdmin(adminSession);
    setIsHospitalAuthenticated(true);

    try {
      sessionStorage.setItem('inocare_hospital_admin_user', JSON.stringify(adminSession));
      sessionStorage.setItem('inocare_hospital_admin_token', 'hosp_tok_' + adminSession.id);
    } catch {}

    return adminSession;
  };

  // Logout handler
  const hospitalLogout = () => {
    setHospitalAdmin(null);
    setIsHospitalAuthenticated(false);
    try {
      sessionStorage.removeItem('inocare_hospital_admin_user');
      sessionStorage.removeItem('inocare_hospital_admin_token');
    } catch {}
  };

  useEffect(() => {
    if (!isHospitalAuthenticated || !hospitalProfile?.id) return;
    writeStorageJsonIfChanged(`inocare_hosp_profile_${hospitalScopeKey}`, hospitalProfile);
    writeStorageJsonIfChanged('inocare_hosp_profile', hospitalProfile);
  }, [hospitalProfile, isHospitalAuthenticated, hospitalScopeKey]);

  // Persist scoped slices ONLY when state matches active hospital
  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_patients', ownSlice: patients, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [patients, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_beds', ownSlice: beds, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [beds, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_admissions', ownSlice: admissions, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [admissions, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_discharges', ownSlice: discharges, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [discharges, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_staff', ownSlice: staff, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [staff, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_records', ownSlice: medicalRecords, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [medicalRecords, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_bills', ownSlice: bills, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [bills, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  useEffect(() => {
    if (!isHospitalAuthenticated || hospState.scope !== hospitalScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_hosp_notifs', ownSlice: notifications, owner: hospitalProfile, matchesFn: matchesHospital, stampFields: hospitalStamp });
  }, [notifications, isHospitalAuthenticated, hospState.scope, hospitalScopeKey, hospitalProfile, hospitalStamp]);

  const updateHospitalProfile = (updates) => {
    const mergedProfile = { ...hospitalProfile, ...updates };
    setHospitalProfile(mergedProfile);
    try {
      const adminHospsRaw = localStorage.getItem('inocare_admin_hospitals');
      if (adminHospsRaw) {
        const list = JSON.parse(adminHospsRaw);
        if (Array.isArray(list)) {
          const updatedList = list.map((h) => {
            const matches =
              (mergedProfile.id && h.id === mergedProfile.id) ||
              (mergedProfile.email && h.email && h.email.toLowerCase() === mergedProfile.email.toLowerCase());
            if (!matches) return h;
            return {
              ...h,
              name: mergedProfile.name || h.name,
              ownerName: mergedProfile.ownerName || h.ownerName,
              adminName: mergedProfile.ownerName || mergedProfile.adminName || h.adminName,
              phone: mergedProfile.contactNumber || h.phone,
              email: mergedProfile.email || h.email,
              registrationNumber: mergedProfile.registrationNumber || h.registrationNumber,
            };
          });
          localStorage.setItem('inocare_admin_hospitals', JSON.stringify(updatedList));
          window.dispatchEvent(new Event('inocare_hospitals_updated'));
        }
      }
    } catch {}
    addNotification({
      type: 'Profile Update',
      title: 'Hospital Profile Updated',
      message: 'Hospital details, contact info, or facility records have been refreshed.',
      module: 'profile',
      severity: 'info',
    });
  };

  // -------------------------------------------------------------
  // 3. PATIENTS
  // -------------------------------------------------------------
  const registerPatient = (patientData) => {
    const newId = `INO-PT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPatient = {
      ...patientData,
      id: newId,
      hospitalId: hospitalProfile.id,
      registrationDate: patientData.registrationDate || new Date().toISOString().split('T')[0],
      status: patientData.status || 'Active',
      age: Number(patientData.age) || 30,
    };

    setPatients((prev) => [newPatient, ...prev]);

    addNotification({
      type: 'New Patient Registration',
      title: 'New Patient Registered',
      message: `${newPatient.fullName} (${newPatient.id}) registered successfully for outpatient care.`,
      module: 'patients',
      severity: 'info',
    });

    return newPatient;
  };

  const updatePatient = (id, updates) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deletePatient = (id) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  // -------------------------------------------------------------
  // 4. BEDS
  // -------------------------------------------------------------
  const addBed = (bedData) => {
    const wardSlug = (bedData.wardName || 'GEN').substring(0, 4).toUpperCase().replace(/\s/g, '');
    const newBed = {
      ...bedData,
      id: `BED-${wardSlug}-${Math.floor(10 + Math.random() * 90)}`,
      hospitalId: hospitalProfile.id,
      bedStatus: bedData.bedStatus || 'Available',
      dailyRate: Number(bedData.dailyRate) || 150.0,
    };
    setBeds((prev) => [newBed, ...prev]);
    return newBed;
  };

  const updateBed = (id, updates) => {
    setBeds((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  };

  const deleteBed = (id) => {
    const bed = beds.find((b) => b.id === id);
    if (bed && bed.bedStatus === 'Occupied') {
      throw new Error('Occupied beds cannot be deleted while assigned to an active inpatient.');
    }
    setBeds((prev) => prev.filter((b) => b.id !== id));
  };

  const updateBedStatus = (id, newStatus, reason = '') => {
    setBeds((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          return {
            ...b,
            bedStatus: newStatus,
            notes: reason || b.notes,
            ...(newStatus === 'Available' ? { assignedPatientId: null, assignedPatientName: null } : {}),
          };
        }
        return b;
      })
    );
  };

  // -------------------------------------------------------------
  // 5. ADMISSIONS (IPD)
  // -------------------------------------------------------------
  // End-to-end Admission Flow
  const admitPatient = (admData) => {
    const newAdmId = `ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newAdm = {
      ...admData,
      id: newAdmId,
      hospitalId: hospitalProfile.id,
      admissionDate: admData.admissionDate || new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      status: 'Admitted',
      dischargeDate: null,
    };

    // 1. Add Admission Record
    setAdmissions((prev) => [newAdm, ...prev]);

    // 2. Update Patient Status to 'Admitted'
    setPatients((prev) =>
      prev.map((p) =>
        p.id === admData.patientId
          ? {
              ...p,
              status: 'Admitted',
              currentAdmissionId: newAdmId,
              ward: admData.ward,
              bedNumber: admData.bedNumber,
              assignedDoctor: admData.assignedDoctor,
            }
          : p
      )
    );

    // 3. Update Bed Status to 'Occupied'
    if (admData.bedNumber) {
      setBeds((prev) =>
        prev.map((b) =>
          b.id === admData.bedNumber || b.bedNumber === admData.bedNumber
            ? {
                ...b,
                bedStatus: 'Occupied',
                assignedPatientId: admData.patientId,
                assignedPatientName: admData.patientName,
              }
            : b
        )
      );
    }

    // 4. Create an automatic initial IPD bill entry
    const initialBillId = `BILL-2026-${Math.floor(100 + Math.random() * 900)}`;
    const initialBill = {
      id: initialBillId,
      hospitalId: hospitalProfile.id,
      patientId: admData.patientId,
      patientName: admData.patientName,
      admissionId: newAdmId,
      billDate: new Date().toISOString().split('T')[0],
      consultationCharges: 100.0,
      bedCharges: 250.0,
      treatmentCharges: 150.0,
      medicineCharges: 80.0,
      labTestCharges: 120.0,
      otherCharges: 50.0,
      discount: 0.0,
      tax: 0.0,
      totalAmount: 750.0,
      paidAmount: 0.0,
      pendingAmount: 750.0,
      paymentMethod: 'Pending Counter Settlement',
      paymentStatus: 'Pending',
    };
    setBills((prev) => [initialBill, ...prev]);

    // 5. Trigger notification
    addNotification({
      type: 'New Admission',
      title: 'Patient Admitted to Ward',
      message: `${admData.patientName} (${admData.patientId}) admitted to ${admData.ward} (${admData.bedNumber}).`,
      module: 'admissions',
      severity: 'high',
    });

    return newAdm;
  };

  const updateAdmission = (id, updates) => {
    setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  // -------------------------------------------------------------
  // 6. DISCHARGES (IPD)
  // -------------------------------------------------------------
  // End-to-end Discharge Flow
  const dischargePatient = (dischargeData) => {
    const newDisId = `DIS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const dischargeTime =
      dischargeData.dischargeDate || new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });

    const newDischargeRecord = {
      ...dischargeData,
      id: newDisId,
      hospitalId: hospitalProfile.id,
      dischargeDate: dischargeTime,
      status: 'Discharged',
    };

    // 1. Add Discharge Summary Record
    setDischarges((prev) => [newDischargeRecord, ...prev]);

    // 2. Mark Admission as Discharged
    setAdmissions((prev) =>
      prev.map((a) =>
        a.id === dischargeData.admissionId || a.patientId === dischargeData.patientId
          ? {
              ...a,
              status: 'Discharged',
              dischargeDate: dischargeTime,
              dischargeId: newDisId,
            }
          : a
      )
    );

    // 3. Mark Patient Status as 'Discharged'
    setPatients((prev) =>
      prev.map((p) =>
        p.id === dischargeData.patientId
          ? {
              ...p,
              status: 'Discharged',
              currentAdmissionId: null,
            }
          : p
      )
    );

    // 4. Free Bed to 'Available'
    setBeds((prev) =>
      prev.map((b) =>
        b.assignedPatientId === dischargeData.patientId || b.id === dischargeData.bedNumber
          ? {
              ...b,
              bedStatus: 'Available',
              assignedPatientId: null,
              assignedPatientName: null,
              notes: 'Cleaned and sanitized after patient discharge',
            }
          : b
      )
    );

    // 5. Update or mark billing as verified
    setBills((prev) =>
      prev.map((b) =>
        b.patientId === dischargeData.patientId && b.paymentStatus === 'Pending'
          ? { ...b, paymentStatus: 'Paid', paidAmount: b.totalAmount, pendingAmount: 0 }
          : b
      )
    );

    // 6. Trigger notification
    addNotification({
      type: 'Discharge Updates',
      title: 'Patient Discharged Successfully',
      message: `${dischargeData.patientName} discharged from hospital. Bed ${dischargeData.bedNumber || ''} is now Available.`,
      module: 'discharges',
      severity: 'success',
    });

    return newDischargeRecord;
  };

  // -------------------------------------------------------------
  // 7. DOCTORS (Hospital Scoped + Synced to Public/Patient/SuperAdmin)
  // -------------------------------------------------------------
  const getFallbackHospital = () => ({
    id: hospitalProfile?.id || 'HOSP-001',
    name: hospitalProfile?.name || hospitalAdmin?.hospitalName || 'Inocare Hospital',
  });

  const [doctors, setDoctors] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_hosp_doctors');
      if (saved) return JSON.parse(saved);
      return isDemoHospitalAccount(buildProfileFromHospitalUser(getSavedHospitalAdmin()))
        ? INITIAL_HOSPITAL_DOCTORS
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('inocare_hosp_doctors', JSON.stringify(doctors));
  }, [doctors]);

  // Listen for updates from SuperAdmin (edits/approvals/deletions) or other tabs
  useEffect(() => {
    const syncHospitalDoctorsFromStorage = () => {
      const list = readStorageArray('inocare_hosp_doctors');
      setDoctors(list);
    };

    const handleStorage = (e) => {
      if (e.key === 'inocare_hosp_doctors') {
        syncHospitalDoctorsFromStorage();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_hosp_doctors_updated', syncHospitalDoctorsFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_hosp_doctors_updated', syncHospitalDoctorsFromStorage);
    };
  }, []);

  const broadcastAdminDoctorsUpdate = (doctorRecord = null, isNew = false) => {
    try {
      if (isNew && doctorRecord) {
        window.dispatchEvent(new CustomEvent('inocare_doctor_registered', { detail: doctorRecord }));
      }
      window.dispatchEvent(
        new CustomEvent('inocare_doctors_updated', {
          detail: doctorRecord ? { doctorId: doctorRecord.id, doctor: doctorRecord } : undefined,
        })
      );
    } catch {}
  };

  const addDoctor = (docData) => {
    const fallbackHosp = getFallbackHospital();
    const newDoc = normalizeDoctorRecord(
      {
        ...docData,
        id: `DOC-HOSP-${Math.floor(100 + Math.random() * 900)}`,
        hospitalId: fallbackHosp.id,
        hospitalName: fallbackHosp.name,
        hospital: fallbackHosp.name,
        password: docData.password || '',
        status: docData.status || 'Active',
        approvalStatus: 'Approved',
        accountStatus: (docData.status || 'Active') === 'Active' ? 'Active' : 'Inactive',
        assignedPatientsCount: 0,
        source: 'hospital',
      },
      fallbackHosp
    );
    setDoctors((prev) => {
      const updated = [newDoc, ...prev];
      try {
        localStorage.setItem('inocare_hosp_doctors', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    upsertDoctorInStorage('inocare_admin_doctors', newDoc, fallbackHosp);
    broadcastAdminDoctorsUpdate(newDoc, true);
    return newDoc;
  };

  const updateDoctor = (id, updates) => {
    const fallbackHosp = getFallbackHospital();
    const currentList = doctors.length ? doctors : readStorageArray('inocare_hosp_doctors');
    const existing = currentList.find((d) => d.id === id);
    const updatedDocRecord = existing
      ? normalizeDoctorRecord(
          {
            ...existing,
            ...updates,
            ...(updates.email !== undefined ? { email: updates.email.trim().toLowerCase() } : {}),
            ...(updates.avatar !== undefined ? { image: updates.avatar } : {}),
            ...(updates.availableDays !== undefined ? { availability: updates.availableDays, available: updates.availableDays } : {}),
            ...(updates.opdTimings !== undefined ? { timing: updates.opdTimings, timings: updates.opdTimings } : {}),
            ...(updates.qualification !== undefined ? { title: updates.qualification, education: updates.qualification } : {}),
            ...(updates.status !== undefined ? { accountStatus: updates.status === 'Active' ? 'Active' : 'Inactive' } : {}),
          },
          fallbackHosp
        )
      : null;

    setDoctors((prev) => {
      const updated = prev.map((d) => (d.id === id && updatedDocRecord ? updatedDocRecord : d));
      try {
        localStorage.setItem('inocare_hosp_doctors', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    if (updatedDocRecord) {
      upsertDoctorInStorage('inocare_admin_doctors', updatedDocRecord, fallbackHosp);
      broadcastAdminDoctorsUpdate(updatedDocRecord, false);
    }
  };

  const toggleDoctorStatus = (id) => {
    const fallbackHosp = getFallbackHospital();
    const currentList = doctors.length ? doctors : readStorageArray('inocare_hosp_doctors');
    const existing = currentList.find((d) => d.id === id);
    const nextStatus = existing?.status === 'Active' ? 'On Leave' : 'Active';
    const toggledDoc = existing
      ? normalizeDoctorRecord(
          {
            ...existing,
            status: nextStatus,
            accountStatus: nextStatus === 'Active' ? 'Active' : 'Inactive',
          },
          fallbackHosp
        )
      : null;

    setDoctors((prev) => {
      const updated = prev.map((d) => (d.id === id && toggledDoc ? toggledDoc : d));
      try {
        localStorage.setItem('inocare_hosp_doctors', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    if (toggledDoc) {
      upsertDoctorInStorage('inocare_admin_doctors', toggledDoc, fallbackHosp);
      broadcastAdminDoctorsUpdate(toggledDoc, false);
    }
  };

  const deleteDoctor = (id) => {
    const currentList = doctors.length ? doctors : readStorageArray('inocare_hosp_doctors');
    const target = currentList.find((d) => d.id === id);
    const targetEmail = target?.email || '';

    setDoctors((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      try {
        localStorage.setItem('inocare_hosp_doctors', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    removeDoctorFromStorage('inocare_admin_doctors', id, targetEmail);
    broadcastAdminDoctorsUpdate(null, false);
  };

  // -------------------------------------------------------------
  // 8. STAFF (Hospital Scoped)
  // -------------------------------------------------------------
  const addStaff = (staffData) => {
    const newStaff = {
      ...staffData,
      id: staffData.id || `STF-${Math.floor(100 + Math.random() * 900)}`,
      hospitalId: hospitalProfile.id,
      fullName: staffData.fullName || staffData.name || 'Staff Member',
      name: staffData.fullName || staffData.name || 'Staff Member',
      mobileNumber: staffData.mobileNumber || staffData.phone || '+91 98220 00000',
      phone: staffData.mobileNumber || staffData.phone || '+91 98220 00000',
      designation: staffData.designation || staffData.role || 'Staff Nurse',
      role: staffData.role || staffData.designation || 'Nurse',
      department: staffData.department || 'General Ward',
      shift: staffData.shift || 'Morning (08:00 - 16:00)',
      attendance: staffData.attendance || 'Present',
      gender: staffData.gender || 'Female',
      qualification: staffData.qualification || 'B.Sc. Nursing',
      address: staffData.address || 'Pune, Maharashtra',
      employmentStatus: staffData.employmentStatus || staffData.status || 'Active',
      status: staffData.employmentStatus || staffData.status || 'Active',
      joiningDate: staffData.joiningDate || new Date().toISOString().split('T')[0],
      avatar: staffData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    };
    setStaff((prev) => [newStaff, ...prev]);
    return newStaff;
  };

  const updateStaff = (id, updates) => {
    setStaff((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const merged = { ...s, ...updates };
        if (updates.fullName) merged.name = updates.fullName;
        if (updates.name) merged.fullName = updates.name;
        if (updates.mobileNumber) merged.phone = updates.mobileNumber;
        if (updates.phone) merged.mobileNumber = updates.phone;
        if (updates.designation) merged.role = updates.designation;
        if (updates.role) merged.designation = updates.role;
        if (updates.employmentStatus) merged.status = updates.employmentStatus;
        if (updates.status) merged.employmentStatus = updates.status;
        return merged;
      })
    );
  };

  const deleteStaff = (id) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleStaffStatus = (id) => {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, employmentStatus: s.employmentStatus === 'Active' ? 'On Leave' : 'Active' }
          : s
      )
    );
  };

  // -------------------------------------------------------------
  // 9. APPOINTMENTS (Hospital Scoped + Cross-Portal Synced)
  // -------------------------------------------------------------
  const [appointments, setAppointments] = useState(() => {
    try {
      const merged = getMergedAllAppointments();
      if (merged.length > 0) return merged;
      return isDemoHospitalAccount(buildProfileFromHospitalUser(getSavedHospitalAdmin()))
        ? INITIAL_HOSPITAL_APPOINTMENTS.map(normalizeAppointmentRecord).filter(Boolean)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('inocare_hosp_appointments', JSON.stringify(appointments));
    } catch {}
  }, [appointments]);

  useEffect(() => {
    const syncAppointmentsFromStorage = () => {
      try {
        const merged = getMergedAllAppointments();
        if (merged.length === 0) return;
        const serialized = JSON.stringify(merged);
        setAppointments((prev) => (JSON.stringify(prev) === serialized ? prev : merged));
      } catch {}
    };

    const handleStorage = (e) => {
      if (
        e.key === 'inocare_hosp_appointments' ||
        e.key === 'inocare_appointments' ||
        e.key === 'inocare_admin_appointments' ||
        e.key === 'inocare_doctor_appointments'
      ) {
        syncAppointmentsFromStorage();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncAppointmentsFromStorage);
    window.addEventListener('inocare_appointments_updated', syncAppointmentsFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncAppointmentsFromStorage);
      window.removeEventListener('inocare_appointments_updated', syncAppointmentsFromStorage);
    };
  }, []);

  const hospitalDoctors = useMemo(
    () => getHospitalDoctorsList(hospitalProfile, doctors),
    [hospitalProfile, doctors]
  );

  const hospitalScopedAppointments = useMemo(
    () =>
      appointments.filter((a) =>
        doesAppointmentBelongToHospital(a, hospitalProfile, hospitalDoctors)
      ),
    [appointments, hospitalProfile, hospitalDoctors]
  );

  const addAppointment = (aptData) => {
    const newApt = normalizeAppointmentRecord({
      ...aptData,
      id: `APT-2026-${Math.floor(500 + Math.random() * 500)}`,
      hospitalId: hospitalProfile.id,
      hospitalName: hospitalProfile.name,
      date: aptData.appointmentDate || aptData.date,
      appointmentDate: aptData.appointmentDate || aptData.date,
      time: aptData.timeSlot || aptData.time,
      timeSlot: aptData.timeSlot || aptData.time,
      status: aptData.status || 'Confirmed',
      fee: Number(aptData.fee) || 80.0,
      paymentStatus: aptData.paymentStatus || 'Pending',
    });
    setAppointments((prev) => [newApt, ...prev]);
    upsertAppointmentAcrossStores(newApt);
    addNotification({
      type: 'New Appointment',
      title: 'Appointment Scheduled',
      message: `Appointment for ${newApt.patientName} with ${newApt.doctorName} confirmed on ${newApt.appointmentDate}.`,
      module: 'appointments',
      severity: 'info',
    });
    return newApt;
  };

  const updateAppointmentStatus = (id, newStatus) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    patchAppointmentAcrossStores(id, { status: newStatus });
  };

  const rescheduleAppointment = (id, newDate, newTime) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              date: newDate,
              appointmentDate: newDate,
              time: newTime,
              timeSlot: newTime,
              appointmentTime: newTime,
              status: 'Rescheduled',
            }
          : a
      )
    );
    patchAppointmentAcrossStores(id, {
      date: newDate,
      appointmentDate: newDate,
      time: newTime,
      timeSlot: newTime,
      appointmentTime: newTime,
      status: 'Rescheduled',
    });
  };

  const cancelAppointment = (id, reason = '') => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Cancelled', cancellationReason: reason } : a))
    );
    patchAppointmentAcrossStores(id, { status: 'Cancelled', cancellationReason: reason });
  };

  // -------------------------------------------------------------
  // 10. MEDICAL RECORDS
  // -------------------------------------------------------------
  const addMedicalRecord = (recordData) => {
    const newRecord = {
      ...recordData,
      id: `REC-2026-${Math.floor(100 + Math.random() * 900)}`,
      hospitalId: hospitalProfile.id,
      visitDate: recordData.visitDate || new Date().toISOString().split('T')[0],
      medicalDocuments: recordData.medicalDocuments || ['Clinical_Report.pdf'],
    };
    setMedicalRecords((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  const updateMedicalRecord = (id, updates) => {
    setMedicalRecords((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  // -------------------------------------------------------------
  // 11. BILLING & INVOICES
  // -------------------------------------------------------------
  const createBill = (billData) => {
    const consultation = Number(billData.consultationCharges) || 0;
    const bed = Number(billData.bedCharges) || 0;
    const treatment = Number(billData.treatmentCharges) || 0;
    const medicine = Number(billData.medicineCharges) || 0;
    const lab = Number(billData.labTestCharges) || 0;
    const other = Number(billData.otherCharges) || 0;
    const discount = Number(billData.discount) || 0;
    const tax = Number(billData.tax) || 0;

    const total = Math.max(0, consultation + bed + treatment + medicine + lab + other - discount + tax);
    const paid = Number(billData.paidAmount) || 0;
    const pending = Math.max(0, total - paid);
    const paymentStatus = pending === 0 ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Pending';

    const newBill = {
      ...billData,
      id: `BILL-2026-${Math.floor(100 + Math.random() * 900)}`,
      hospitalId: hospitalProfile.id,
      billDate: billData.billDate || new Date().toISOString().split('T')[0],
      consultationCharges: consultation,
      bedCharges: bed,
      treatmentCharges: treatment,
      medicineCharges: medicine,
      labTestCharges: lab,
      otherCharges: other,
      discount,
      tax,
      totalAmount: total,
      paidAmount: paid,
      pendingAmount: pending,
      paymentStatus,
    };

    setBills((prev) => [newBill, ...prev]);
    return newBill;
  };

  const receivePayment = (billId, paymentAmount, method = 'UPI QR Payment', ref = '') => {
    setBills((prev) =>
      prev.map((b) => {
        if (b.id === billId) {
          const newPaid = Number(b.paidAmount || 0) + Number(paymentAmount);
          const newPending = Math.max(0, Number(b.totalAmount) - newPaid);
          const newStatus = newPending === 0 ? 'Paid' : 'Partially Paid';
          return {
            ...b,
            paidAmount: newPaid,
            pendingAmount: newPending,
            paymentStatus: newStatus,
            paymentMethod: method,
            transactionRef: ref || `TXN-REF-${Date.now().toString().slice(-6)}`,
          };
        }
        return b;
      })
    );

    addNotification({
      type: 'Payment Received',
      title: 'Payment Received Successfully',
      message: `Received ₹${Number(paymentAmount).toFixed(2)} via ${method} for Bill #${billId}.`,
      module: 'billing',
      severity: 'success',
    });
  };

  const updateBill = (id, updates) => {
    setBills((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  };

  // -------------------------------------------------------------
  // 12. NOTIFICATIONS
  // -------------------------------------------------------------
  const addNotification = (notif) => {
    const newNotif = {
      id: `NOTIF-${Date.now().toString().slice(-6)}`,
      hospitalId: hospitalProfile.id,
      time: 'Just now',
      read: false,
      severity: 'info',
      ...notif,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // -------------------------------------------------------------
  // 13. SETTINGS & PASSWORD (Per Hospital Account)
  // -------------------------------------------------------------
  const [hospitalSettingsState, setHospitalSettingsState] = useState(() => {
    try {
      const saved = localStorage.getItem(`inocare_hosp_settings_${hospitalScopeKey}`);
      return {
        scope: hospitalScopeKey,
        settings: saved ? { ...DEFAULT_HOSPITAL_SETTINGS, ...JSON.parse(saved) } : DEFAULT_HOSPITAL_SETTINGS,
      };
    } catch {
      return { scope: hospitalScopeKey, settings: DEFAULT_HOSPITAL_SETTINGS };
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`inocare_hosp_settings_${hospitalScopeKey}`);
      setHospitalSettingsState({
        scope: hospitalScopeKey,
        settings: saved ? { ...DEFAULT_HOSPITAL_SETTINGS, ...JSON.parse(saved) } : DEFAULT_HOSPITAL_SETTINGS,
      });
    } catch {
      setHospitalSettingsState({ scope: hospitalScopeKey, settings: DEFAULT_HOSPITAL_SETTINGS });
    }
  }, [hospitalScopeKey]);

  const hospitalSettings = hospitalSettingsState.settings;

  useEffect(() => {
    if (!isHospitalAuthenticated || hospitalSettingsState.scope !== hospitalScopeKey) return;
    writeStorageJsonIfChanged(`inocare_hosp_settings_${hospitalScopeKey}`, hospitalSettings);
  }, [hospitalSettings, hospitalSettingsState.scope, hospitalScopeKey, isHospitalAuthenticated]);

  const updateHospitalSettings = (updates) => {
    setHospitalSettingsState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
    addNotification({
      type: 'Settings Updated',
      title: 'Hospital Preferences Saved',
      message: 'System operational settings and notification preferences have been saved.',
      module: 'settings',
      severity: 'info',
    });
  };

  const changePassword = (currentPassword, newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    // Simulation
    addNotification({
      type: 'Security Alert',
      title: 'Password Changed Successfully',
      message: 'Your hospital administrative access password has been updated.',
      module: 'settings',
      severity: 'warning',
    });
    return true;
  };

  // -------------------------------------------------------------
  // 14. COMPUTED METRICS FOR DASHBOARD
  // -------------------------------------------------------------
  const todayDateStr = new Date().toISOString().split('T')[0];

  const totalPatientsCount = patients.length;

  const todayAdmissionsCount = admissions.filter((a) => {
    return a.admissionDate && a.admissionDate.includes(todayDateStr);
  }).length || admissions.filter((a) => a.status === 'Admitted').length;

  const dischargedPatientsCount = discharges.length;

  const availableBedsCount = beds.filter((b) => b.bedStatus === 'Available').length;
  const occupiedBedsCount = beds.filter((b) => b.bedStatus === 'Occupied').length;
  const maintenanceBedsCount = beds.filter((b) => b.bedStatus === 'Under Maintenance').length;

  const totalDoctorsCount = hospitalDoctors.length;
  const totalStaffCount = staff.length;

  const todayAppointmentsCount =
    hospitalScopedAppointments.filter((a) => a.appointmentDate === todayDateStr).length ||
    hospitalScopedAppointments.length;

  const totalRevenueCollected = bills.reduce((sum, b) => sum + (Number(b.paidAmount) || 0), 0);
  const pendingPaymentsAmount = bills.reduce((sum, b) => sum + (Number(b.pendingAmount) || 0), 0);
  const grossBilledAmount = bills.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

  return (
    <HospitalContext.Provider
      value={{
        // Auth
        hospitalAdmin,
        setHospitalAdmin,
        isHospitalAuthenticated,
        setIsHospitalAuthenticated,
        hospitalLogin,
        hospitalLogout,

        // Profile
        hospitalProfile,
        updateHospitalProfile,

        // Patients
        patients,
        registerPatient,
        updatePatient,
        deletePatient,

        // Beds
        beds,
        addBed,
        updateBed,
        deleteBed,
        updateBedStatus,

        // Admissions (IPD)
        admissions,
        admitPatient,
        updateAdmission,

        // Discharges
        discharges,
        dischargePatient,

        // Doctors (strictly scoped to this hospital)
        doctors: hospitalDoctors,
        allHospitalDoctors: doctors,
        hospitalDoctors,
        addDoctor,
        updateDoctor,
        deleteDoctor,
        toggleDoctorStatus,

        // Staff
        staff,
        addStaff,
        updateStaff,
        deleteStaff,
        toggleStaffStatus,

        // Appointments
        appointments: hospitalScopedAppointments,
        allAppointments: appointments,
        addAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        cancelAppointment,

        // Medical Records
        medicalRecords,
        addMedicalRecord,
        updateMedicalRecord,

        // Billing
        bills,
        createBill,
        receivePayment,
        updateBill,

        // Notifications
        notifications,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,

        // Settings & Password
        hospitalSettings,
        updateHospitalSettings,
        changePassword,

        // Computed Stats for Section 2
        totalPatientsCount,
        todayAdmissionsCount,
        dischargedPatientsCount,
        availableBedsCount,
        occupiedBedsCount,
        maintenanceBedsCount,
        totalDoctorsCount,
        totalStaffCount,
        todayAppointmentsCount,
        totalRevenueCollected,
        pendingPaymentsAmount,
        grossBilledAmount,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const context = useContext(HospitalContext);
  if (!context) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
};
