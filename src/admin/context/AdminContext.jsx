import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../../firebase';
import {
  saveAdminProfileToFirestore,
  hydrateAuthenticatedFromFirestore,
  purgeAllFirestoreDashboardData,
} from '../../services/firestoreSync';
import { runDummyDataPurge } from '../../utils/cleanDummyData';
import { DOCTORS, SERVICES, INITIAL_APPOINTMENTS, INITIAL_PAYMENTS } from '../../data/mockData';
import {
  INITIAL_ADMIN_ROLES,
  INITIAL_ADMINS,
  INITIAL_HOSPITALS,
  INITIAL_ADMIN_PATIENTS,
  INITIAL_LABS,
  INITIAL_LAB_TEST_CATALOG,
  INITIAL_PHARMACIES,
  INITIAL_MEDICINES,
  INITIAL_MEDICINE_CATEGORIES,
  INITIAL_PHARMACY_ORDERS,
  INITIAL_CMS_CATEGORIES,
  INITIAL_CMS_ARTICLES,
  INITIAL_CMS_BLOGS,
  INITIAL_CMS_DISEASES,
  INITIAL_CMS_TREATMENTS,
  INITIAL_CMS_VIDEOS,
  INITIAL_CMS_MEDIA,
  INITIAL_SYSTEM_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SYSTEM_SETTINGS,
  INITIAL_INQUIRIES,
  INITIAL_HERO_CONTENT,
  INITIAL_ABOUT_CONTENT,
  INITIAL_CONTACT_CONTENT,
  INITIAL_SERVICES_CONTENT,
  INITIAL_HEALTH_HUB_CONFIG,
  INITIAL_HOSPITAL_ADMISSIONS,
  INITIAL_HOSPITAL_STAFF,
  INITIAL_TRANSACTIONS,
} from '../data/adminMockData';
import { slugify, ensureUniqueSlug } from '../../utils/cmsUtils';
import {
  mergeDoctorsLists,
  normalizeDoctorRecord,
  readStorageArray,
  removeDoctorFromStorage,
  isSameDoctor,
} from '../../utils/doctorSync';

const AdminContext = createContext(null);

const isRootSuperAdmin = (account) =>
  account?.id === 'adm-001' || account?.email?.toLowerCase() === 'admin@inocare360.com';

const normalizeAdminAccounts = (accounts) => {
  const normalized = accounts.map((account) => ({
    ...account,
    role:
      isRootSuperAdmin(account) ||
      (account.role === 'admin' &&
        [account.roleLabel, account.roleTitle].some(
          (label) => label?.trim().toLowerCase() === 'super admin'
        ))
        ? 'super_admin'
        : account.role,
  }));
  if (normalized.some(isRootSuperAdmin)) return normalized;
  return [INITIAL_ADMINS[0], ...normalized];
};

const getSavedAdminSession = () => {
  try {
    let saved = sessionStorage.getItem('inocare_admin_user');
    if (!saved) {
      const currentUser = JSON.parse(sessionStorage.getItem('inocare_user') || 'null');
      const pathname = window.location.pathname;
      const isAdminDashboard =
        pathname === '/admin' ||
        pathname.startsWith('/admin/') ||
        pathname === '/superadmin' ||
        pathname.startsWith('/superadmin/');
      const isAdminRole = ['admin', 'superadmin', 'super_admin'].includes(currentUser?.role);
      const legacyUser = localStorage.getItem('inocare_admin_user');
      if (isAdminDashboard && isAdminRole && legacyUser) {
        saved = legacyUser;
        sessionStorage.setItem('inocare_admin_user', legacyUser);
        const legacyToken = localStorage.getItem('inocare_admin_token');
        if (legacyToken) sessionStorage.setItem('inocare_admin_token', legacyToken);
      }
    }
    if (!saved) return null;

    const parsed = JSON.parse(saved);
    if (parsed?.isFirebaseAuth && parsed?.role === 'super_admin') {
      return parsed;
    }
    const storedAccounts = JSON.parse(localStorage.getItem('inocare_admin_accounts') || '[]');
    const accounts = normalizeAdminAccounts(Array.isArray(storedAccounts) ? storedAccounts : []);
    const isRegisteredAdmin = accounts.some(
      (account) => account.id === parsed?.id && account.role === parsed?.role
    );

    return isRegisteredAdmin ? parsed : null;
  } catch {
    return null;
  }
};

export const AdminProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(getSavedAdminSession);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => !!getSavedAdminSession());

  // Dynamic Data Stores with LocalStorage synchronization
  const [roles, setRoles] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_roles');
      return saved ? JSON.parse(saved) : INITIAL_ADMIN_ROLES;
    } catch {
      return INITIAL_ADMIN_ROLES;
    }
  });

  const [admins, setAdmins] = useState(() => {
    const getDefaultSections = (role) => {
      if (role === 'super_admin') {
        return [
          'dashboard',
          'users',
          'admin-management',
          'doctors',
          'hospitals',
          'patients',
          'labs',
          'pharmacies',
          'appointments',
          'payments',
          'website-content',
          'inquiries',
        ];
      }
      if (role === 'hospital_admin') return ['dashboard', 'hospitals', 'doctors', 'patients', 'appointments'];
      if (role === 'lab_admin') return ['dashboard', 'labs', 'patients'];
      if (role === 'pharmacy_admin') return ['dashboard', 'pharmacies', 'patients', 'payments'];
      if (role === 'content_admin') return ['dashboard', 'website-content'];
      if (role === 'support_admin') return ['dashboard', 'inquiries', 'patients', 'appointments'];
      if (role === 'operations_admin') return ['dashboard', 'hospitals', 'doctors', 'appointments', 'payments'];
      return ['dashboard', 'patients'];
    };

    try {
      const saved = localStorage.getItem('inocare_admin_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return normalizeAdminAccounts(parsed).map((a) => ({
            ...a,
            username: a.username || (a.email ? a.email.split('@')[0] : `admin.${a.id}`),
            phone: a.phone || a.mobileNumber || '+1 (800) 360-0000',
            status: a.status === 'Deactivated' ? 'Inactive' : (a.status || 'Active'),
            assignedSections: Array.isArray(a.assignedSections) && a.assignedSections.length > 0
              ? a.assignedSections
              : getDefaultSections(a.role),
          }));
        }
      }
      return INITIAL_ADMINS;
    } catch {
      return INITIAL_ADMINS;
    }
  });

  const normalizeHospital = (h) => {
    const total = Number(h.totalBeds) || Number(h.beds) || 200;
    return {
      ...h,
      totalBeds: total,
      beds: total,
      availableBeds: typeof h.availableBeds === 'number' ? h.availableBeds : Math.max(10, Math.round(total * 0.18)),
      emergencyAvailable: h.emergencyAvailable !== undefined ? Boolean(h.emergencyAvailable) : true,
      type: h.type || 'Multi-Specialty Hospital',
    };
  };

  const [hospitals, setHospitals] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_hospitals');
      const list = saved ? JSON.parse(saved) : [];
      return list.map(normalizeHospital);
    } catch {
      return [];
    }
  });

  const [admissions, setAdmissions] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_hospital_admissions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [hospitalStaff, setHospitalStaff] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_hospital_staff');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const formatDatePart = (val, fallback = '2024-03-12') => {
    if (!val) return fallback;
    if (typeof val === 'string') return val.split('T')[0];
    if (typeof val?.toDate === 'function') return val.toDate().toISOString().split('T')[0];
    if (typeof val?.seconds === 'number') return new Date(val.seconds * 1000).toISOString().split('T')[0];
    if (val instanceof Date && !Number.isNaN(val.getTime())) return val.toISOString().split('T')[0];
    if (typeof val === 'number') return new Date(val).toISOString().split('T')[0];
    return fallback;
  };

  const normalizePatient = (p) => ({
    ...p,
    name: p.fullName || p.name,
    fullName: p.fullName || p.name,
    status: p.status || 'Active',
    verificationStatus: p.verificationStatus || (p.status === 'Pending Verification' ? 'Pending Verification' : 'Verified'),
    registrationChannel: p.registrationChannel || 'Web Portal Self-Registration',
    registeredDate: p.registeredDate || p.joinedDate || formatDatePart(p.createdAt, '2024-03-12'),
    lastLogin: p.lastLogin || 'Today, 09:30 AM',
    loginDevice: p.loginDevice || 'Chrome (Windows 11)',
    ipAddress: p.ipAddress || '192.168.1.102',
  });

  const [patients, setPatients] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_patients');
      const adminList = saved ? JSON.parse(saved) : [];

      // Merge registered patient accounts from public registration
      let regList = [];
      try {
        const regSaved = localStorage.getItem('inocare_registered_users');
        if (regSaved) {
          regList = JSON.parse(regSaved).filter((u) => u.role === 'patient');
        }
      } catch {}

      // Combine: admin patients + registered patients (deduplicate by id & email)
      const existingIds = new Set(adminList.map((p) => p.id));
      const existingEmails = new Set(adminList.map((p) => (p.email || '').toLowerCase()).filter(Boolean));
      const newFromReg = regList.filter(
        (u) => !existingIds.has(u.id) && !existingEmails.has((u.email || '').toLowerCase())
      );

      return [...adminList, ...newFromReg].map(normalizePatient);
    } catch {
      return [];
    }
  });

  // Sync: listen for new patient registrations via storage events & periodic check
  useEffect(() => {
    const syncRegisteredPatients = () => {
      try {
        const regSaved = localStorage.getItem('inocare_registered_users');
        if (!regSaved) return;
        const regPatients = JSON.parse(regSaved).filter((u) => u.role === 'patient');
        if (!regPatients.length) return;

        setPatients((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const existingEmails = new Set(prev.map((p) => (p.email || '').toLowerCase()).filter(Boolean));
          const newOnes = regPatients.filter(
            (u) => !existingIds.has(u.id) && !existingEmails.has((u.email || '').toLowerCase())
          );
          if (!newOnes.length) return prev;
          return [...prev, ...newOnes.map(normalizePatient)];
        });
      } catch {}
    };

    // Listen for cross-tab storage changes and same-tab patient registrations
    const handleStorage = (e) => {
      if (e.key === 'inocare_registered_users') {
        syncRegisteredPatients();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncRegisteredPatients);
    window.addEventListener('inocare_patients_updated', syncRegisteredPatients);

    // Also sync on mount (in case registration happened in same tab)
    syncRegisteredPatients();

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncRegisteredPatients);
      window.removeEventListener('inocare_patients_updated', syncRegisteredPatients);
    };
  }, []);

  // Doctor roster augmented for admin oversight (merged with hospital-added doctors)
  const [doctors, setDoctors] = useState(() => {
    try {
      const adminList = readStorageArray('inocare_admin_doctors');
      const hospList = readStorageArray('inocare_hosp_doctors');
      return mergeDoctorsLists(adminList, hospList);
    } catch {
      return [];
    }
  });

  const mapRegisteredUserToLab = (u) => ({
    id: u.labId || u.id || `lab-${Date.now().toString().slice(-5)}`,
    name: u.labName || u.hospitalName || u.fullName || 'Diagnostic Lab',
    code: u.code || u.registrationNumber || `NABL-LAB-${Math.floor(1000 + Math.random() * 9000)}`,
    ownerName: u.fullName,
    headDoctor: u.fullName,
    city: u.city || 'Metro City',
    address: u.address || '',
    phone: u.phone,
    email: u.email,
    accreditation: u.accreditation || 'NABL Accredited',
    registrationNumber: u.registrationNumber || `LAB-REG-${Math.floor(1000 + Math.random() * 9000)}`,
    availableTestsCount: 0,
    sampleCollectionHome: true,
    turnaroundTimeAvg: '6 Hours',
    approvalStatus: u.approvalStatus || 'Pending Verification',
    status: u.status || 'Pending',
    adminName: u.fullName,
    adminEmail: u.email,
    adminPhone: u.phone,
    labUserId: u.id,
    createdAt: u.createdAt || new Date().toISOString(),
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&q=80&w=600',
  });

  const [labs, setLabs] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_labs');
      const adminLabs = saved ? JSON.parse(saved) : [];

      let regList = [];
      try {
        const regSaved = localStorage.getItem('inocare_registered_users');
        if (regSaved) {
          regList = JSON.parse(regSaved).filter((u) => u.role === 'lab_admin' || u.role === 'lab');
        }
      } catch {}

      const mappedRegLabs = regList.map(mapRegisteredUserToLab);
      const existingIds = new Set(adminLabs.map((l) => l.id));
      const existingEmails = new Set(adminLabs.map((l) => (l.email || '').toLowerCase()).filter(Boolean));

      const newFromReg = mappedRegLabs.filter(
        (l) => !existingIds.has(l.id) && !existingEmails.has((l.email || '').toLowerCase())
      );

      return [...adminLabs, ...newFromReg];
    } catch {
      return [];
    }
  });

  // Sync: pick up newly registered labs from localStorage (same-tab & cross-tab)
  useEffect(() => {
    const syncLabs = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_labs');
        const adminLabs = saved ? JSON.parse(saved) : [];

        let regList = [];
        try {
          const regSaved = localStorage.getItem('inocare_registered_users');
          if (regSaved) {
            regList = JSON.parse(regSaved).filter((u) => u.role === 'lab_admin' || u.role === 'lab');
          }
        } catch {}

        const mappedRegLabs = regList.map(mapRegisteredUserToLab);

        setLabs((prev) => {
          const currentMap = new Map();
          prev.forEach((l) => currentMap.set(l.id, l));
          adminLabs.forEach((l) => currentMap.set(l.id, { ...currentMap.get(l.id), ...l }));
          mappedRegLabs.forEach((l) => {
            const existing = Array.from(currentMap.values()).find(
              (x) => x.id === l.id || (x.email && l.email && x.email.toLowerCase() === l.email.toLowerCase())
            );
            if (!existing) {
              currentMap.set(l.id, l);
            }
          });
          return Array.from(currentMap.values());
        });
      } catch {}
    };

    const handleStorage = (e) => {
      if (e.key === 'inocare_admin_labs' || e.key === 'inocare_registered_users') syncLabs();
    };
    window.addEventListener('storage', handleStorage);

    // Also listen for the custom event fired during same-tab registration
    const handleCustom = () => syncLabs();
    window.addEventListener('inocare_labs_updated', handleCustom);

    syncLabs();

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_labs_updated', handleCustom);
    };
  }, []);


  const mergeLabTestsLists = () => {
    const adminTests = readStorageArray('inocare_admin_lab_tests');
    const portalTests = readStorageArray('inocare_lab_tests');
    const map = new Map();
    adminTests.forEach((t) => {
      if (t && t.id) map.set(t.id, t);
    });
    portalTests.forEach((t) => {
      if (t && t.id) {
        map.set(t.id, { ...(map.get(t.id) || {}), ...t });
      }
    });
    return Array.from(map.values());
  };

  const [labTests, setLabTests] = useState(() => {
    try {
      return mergeLabTestsLists();
    } catch {
      return [];
    }
  });

  const mapRegisteredUserToPharmacy = (u) => ({
    id: u.pharmacyId || u.id || `pharma-${Date.now().toString().slice(-5)}`,
    name: u.pharmacyName || u.hospitalName || u.fullName || 'Retail & Clinical Pharmacy',
    licenseNumber: u.registrationNumber || u.licenseNumber || `FDA-MH-20B-${Math.floor(1000 + Math.random() * 9000)}`,
    pharmacistRegNo: u.registrationNumber || u.pharmacistRegNo || `FDA-MH-20B-${Math.floor(1000 + Math.random() * 9000)}`,
    manager: u.fullName,
    ownerName: u.fullName,
    city: u.city || 'Metro City',
    address: u.address || '',
    phone: u.phone,
    email: u.email,
    approvalStatus: u.approvalStatus || 'Pending Verification',
    status: u.status || 'Pending',
    adminName: u.fullName,
    adminEmail: u.email,
    adminPhone: u.phone,
    pharmacyUserId: u.id,
    createdAt: u.createdAt || new Date().toISOString(),
  });

  const [pharmacies, setPharmacies] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_pharmacies');
      const rawAdminPharmacies = saved ? JSON.parse(saved) : [];
      const adminPharmacies = rawAdminPharmacies.map((p, idx) => ({
        ...p,
        id: p.id || p.pharmacyUserId || p.email || `pharma-legacy-${idx}`,
      }));

      let regList = [];
      try {
        const regSaved = localStorage.getItem('inocare_registered_users');
        if (regSaved) {
          regList = JSON.parse(regSaved).filter((u) => u.role === 'pharmacy_admin' || u.role === 'pharmacy');
        }
      } catch {}

      let deletedKeys = new Set();
      try {
        const delSaved = localStorage.getItem('inocare_deleted_pharmacy_keys');
        if (delSaved) deletedKeys = new Set(JSON.parse(delSaved));
      } catch {}

      const mappedRegPharmacies = regList
        .map(mapRegisteredUserToPharmacy)
        .filter((p) => !deletedKeys.has(p.id) && !(p.email && deletedKeys.has(p.email.toLowerCase())));
      const existingIds = new Set(adminPharmacies.map((p) => p.id));
      const existingEmails = new Set(adminPharmacies.map((p) => (p.email || '').toLowerCase()).filter(Boolean));

      const newFromReg = mappedRegPharmacies.filter(
        (p) => !existingIds.has(p.id) && !existingEmails.has((p.email || '').toLowerCase())
      );

      return [...adminPharmacies, ...newFromReg];
    } catch {
      return [];
    }
  });

  // Sync: pick up newly registered pharmacies from localStorage (same-tab & cross-tab)
  useEffect(() => {
    const syncPharmacies = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_pharmacies');
        const rawAdminPharmacies = saved ? JSON.parse(saved) : [];
        const adminPharmacies = rawAdminPharmacies.map((p, idx) => ({
          ...p,
          id: p.id || p.pharmacyUserId || p.email || `pharma-legacy-${idx}`,
        }));

        let regList = [];
        try {
          const regSaved = localStorage.getItem('inocare_registered_users');
          if (regSaved) {
            regList = JSON.parse(regSaved).filter((u) => u.role === 'pharmacy_admin' || u.role === 'pharmacy');
          }
        } catch {}

        let deletedKeys = new Set();
        try {
          const delSaved = localStorage.getItem('inocare_deleted_pharmacy_keys');
          if (delSaved) deletedKeys = new Set(JSON.parse(delSaved));
        } catch {}

        const mappedRegPharmacies = regList
          .map(mapRegisteredUserToPharmacy)
          .filter((p) => !deletedKeys.has(p.id) && !(p.email && deletedKeys.has(p.email.toLowerCase())));

        setPharmacies((prev) => {
          const currentMap = new Map();
          prev.forEach((p, idx) => {
            const pid = p.id || p.pharmacyUserId || p.email || `pharma-legacy-${idx}`;
            if (!deletedKeys.has(pid) && !(p.email && deletedKeys.has(p.email.toLowerCase()))) {
              currentMap.set(pid, { ...p, id: pid });
            }
          });
          adminPharmacies.forEach((p) => {
            if (!deletedKeys.has(p.id) && !(p.email && deletedKeys.has(p.email.toLowerCase()))) {
              // Remove any earlier usr-* placeholder with matching email or pharmacyUserId
              for (const [existingKey, existingVal] of currentMap.entries()) {
                if (
                  existingKey !== p.id &&
                  ((existingVal.email && p.email && existingVal.email.toLowerCase() === p.email.toLowerCase()) ||
                    (p.pharmacyUserId && (existingVal.id === p.pharmacyUserId || existingVal.pharmacyUserId === p.pharmacyUserId)))
                ) {
                  currentMap.delete(existingKey);
                }
              }
              currentMap.set(p.id, { ...currentMap.get(p.id), ...p });
            }
          });
          mappedRegPharmacies.forEach((p) => {
            const existing = Array.from(currentMap.values()).find(
              (x) => x.id === p.id || (x.email && p.email && x.email.toLowerCase() === p.email.toLowerCase())
            );
            if (!existing) {
              currentMap.set(p.id, p);
            }
          });
          return Array.from(currentMap.values());
        });
      } catch {}
    };

    const handleStorage = (e) => {
      if (e.key === 'inocare_admin_pharmacies' || e.key === 'inocare_registered_users') syncPharmacies();
    };
    window.addEventListener('storage', handleStorage);

    const handleCustom = () => syncPharmacies();
    window.addEventListener('inocare_pharmacies_updated', handleCustom);

    syncPharmacies();

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_pharmacies_updated', handleCustom);
    };
  }, []);

  const mergeMedicinesLists = () => {
    const adminMeds = readStorageArray('inocare_admin_medicines');
    const portalMeds = readStorageArray('inocare_pharmacy_medicines');
    const map = new Map();
    adminMeds.forEach((m) => {
      if (m && m.id) map.set(m.id, m);
    });
    portalMeds.forEach((m) => {
      if (m && m.id) {
        map.set(m.id, { ...(map.get(m.id) || {}), ...m });
      }
    });
    return Array.from(map.values());
  };

  const [medicines, setMedicines] = useState(() => {
    try {
      return mergeMedicinesLists();
    } catch {
      return [];
    }
  });

  const [medicineCategories, setMedicineCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_medicine_categories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [pharmacyOrders, setPharmacyOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_pharmacy_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const normalizeAppointment = (apt) => {
    if (!apt) return null;
    return {
      ...apt,
      id: apt.id || apt.appointmentId || `apt-${Date.now()}`,
      patientName: apt.patientName || apt.patient || 'Registered Patient',
      patientPhone: apt.patientPhone || apt.phone || '+91 98220 00111',
      doctorName: apt.doctorName || apt.doctor || 'Medical Specialist',
      hospitalName: apt.hospitalName || apt.hospital || 'INOCARE Central Pavilion',
      date: apt.date || apt.appointmentDate || new Date().toISOString().split('T')[0],
      time: apt.time || apt.timeSlot || '10:00 AM',
      type: apt.type || apt.consultationType || 'In-Person Consultation',
      fee: apt.fee !== undefined ? String(apt.fee) : '500',
      paymentStatus: apt.paymentStatus || 'Paid',
      status: apt.status || 'Upcoming',
      symptoms: apt.symptoms || apt.reason || 'General clinical consultation',
    };
  };

  const mergeAllAppointments = (currentAdminList = []) => {
    try {
      const readList = (key) => {
        try {
          const raw = localStorage.getItem(key);
          const parsed = raw ? JSON.parse(raw) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      };

      const adminApts = currentAdminList.length > 0 ? currentAdminList : readList('inocare_admin_appointments');
      const doctorApts = readList('inocare_doctor_appointments');
      const hospApts = readList('inocare_hosp_appointments');
      const patientApts = readList('inocare_appointments');

      const mapById = new Map();
      const seenComposite = new Set();

      const addEntries = (list, preferExisting = true) => {
        list.forEach((raw) => {
          const norm = normalizeAppointment(raw);
          if (!norm) return;
          const compKey = `${(norm.doctorName || '').toLowerCase()}|${norm.date}|${norm.time}|${(norm.patientName || '').toLowerCase()}`;

          if (mapById.has(norm.id)) {
            if (!preferExisting) {
              mapById.set(norm.id, { ...mapById.get(norm.id), ...norm });
            }
            return;
          }
          if (seenComposite.has(compKey) && preferExisting) {
            return;
          }
          mapById.set(norm.id, norm);
          seenComposite.add(compKey);
        });
      };

      // Priority: Admin store > Doctor store > Hospital store > Patient store
      addEntries(adminApts, false);
      addEntries(doctorApts, true);
      addEntries(hospApts, true);
      addEntries(patientApts, true);

      return Array.from(mapById.values());
    } catch {
      return currentAdminList;
    }
  };

  const [appointments, setAppointments] = useState(() => mergeAllAppointments());

  // Sync: pick up newly booked/updated appointments from Patient, Doctor, Hospital, or Admin portals
  useEffect(() => {
    const syncAppointments = () => {
      setAppointments((prev) => {
        const merged = mergeAllAppointments(prev);
        if (merged.length === prev.length && JSON.stringify(merged) === JSON.stringify(prev)) {
          return prev;
        }
        return merged;
      });
    };

    const handleStorage = (e) => {
      if (
        e.key === 'inocare_admin_appointments' ||
        e.key === 'inocare_appointments' ||
        e.key === 'inocare_doctor_appointments' ||
        e.key === 'inocare_hosp_appointments'
      ) {
        syncAppointments();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('inocare_appointments_updated', syncAppointments);
    syncAppointments();

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inocare_appointments_updated', syncAppointments);
    };
  }, []);

  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_payments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [emergencies, setEmergencies] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_op_emergencies');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [ambulances, setAmbulances] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_op_ambulances');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cmsCategories, setCmsCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [cmsArticles, setCmsArticles] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_articles') || localStorage.getItem('inocare_admin_cms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [cmsBlogs, setCmsBlogs] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_blogs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [cmsDiseases, setCmsDiseases] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_diseases');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [cmsTreatments, setCmsTreatments] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_treatments');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [cmsVideos, setCmsVideos] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_videos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [cmsMedia, setCmsMedia] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_cms_media');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [systemNotifications, setSystemNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_audit_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [systemSettings, setSystemSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_settings');
      return saved ? JSON.parse(saved) : INITIAL_SYSTEM_SETTINGS;
    } catch {
      return INITIAL_SYSTEM_SETTINGS;
    }
  });

  const [inquiries, setInquiries] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_inquiries');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Website Content & Services Stores
  const [heroContent, setHeroContent] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_hero_content');
      if (!saved) return INITIAL_HERO_CONTENT;
      const parsed = JSON.parse(saved);
      // Migrate legacy placeholder hero defaults seamlessly
      if (parsed && parsed.headline === 'Your Health, Our Priority' && !parsed.headlineHighlight) {
        return INITIAL_HERO_CONTENT;
      }
      return { ...INITIAL_HERO_CONTENT, ...parsed };
    } catch {
      return INITIAL_HERO_CONTENT;
    }
  });

  const [aboutContent, setAboutContent] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_about_content');
      if (!saved) return INITIAL_ABOUT_CONTENT;
      const parsed = JSON.parse(saved);
      return { ...INITIAL_ABOUT_CONTENT, ...parsed };
    } catch {
      return INITIAL_ABOUT_CONTENT;
    }
  });

  const [contactContent, setContactContent] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_contact_content');
      return saved ? JSON.parse(saved) : INITIAL_CONTACT_CONTENT;
    } catch {
      return INITIAL_CONTACT_CONTENT;
    }
  });

  const [services, setServices] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_services');
      if (!saved) return SERVICES;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return SERVICES;
      const seen = new Set();
      return parsed.filter((s) => {
        if (!s || !s.id || seen.has(s.id)) return false;
        seen.add(s.id);
        return true;
      });
    } catch {
      return SERVICES;
    }
  });

  const [servicesContent, setServicesContent] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_services_content');
      if (!saved) return INITIAL_SERVICES_CONTENT;
      const parsed = JSON.parse(saved);
      return { ...INITIAL_SERVICES_CONTENT, ...parsed };
    } catch {
      return INITIAL_SERVICES_CONTENT;
    }
  });

  const [healthHubConfig, setHealthHubConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_health_hub_config');
      if (!saved) return INITIAL_HEALTH_HUB_CONFIG;
      const parsed = JSON.parse(saved);
      return { ...INITIAL_HEALTH_HUB_CONFIG, ...parsed };
    } catch {
      return INITIAL_HEALTH_HUB_CONFIG;
    }
  });

  // Session & Local Storage Sync Effects
  useEffect(() => {
    if (adminUser) {
      try {
        sessionStorage.setItem('inocare_admin_user', JSON.stringify(adminUser));
        sessionStorage.setItem('inocare_admin_token', 'admin_token_' + adminUser.id);
      } catch {}
    } else {
      try {
        sessionStorage.removeItem('inocare_admin_user');
        sessionStorage.removeItem('inocare_admin_token');
      } catch {}
    }
  }, [adminUser]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_roles', JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_accounts', JSON.stringify(admins));
  }, [admins]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_hospitals', JSON.stringify(hospitals));
  }, [hospitals]);

  useEffect(() => {
    localStorage.setItem('inocare_hospital_admissions', JSON.stringify(admissions));
  }, [admissions]);

  useEffect(() => {
    localStorage.setItem('inocare_hospital_staff', JSON.stringify(hospitalStaff));
  }, [hospitalStaff]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_doctors', JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_labs', JSON.stringify(labs));
  }, [labs]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_lab_tests', JSON.stringify(labTests));
  }, [labTests]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_pharmacies', JSON.stringify(pharmacies));
  }, [pharmacies]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_medicine_categories', JSON.stringify(medicineCategories));
  }, [medicineCategories]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_pharmacy_orders', JSON.stringify(pharmacyOrders));
  }, [pharmacyOrders]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('inocare_op_emergencies', JSON.stringify(emergencies));
  }, [emergencies]);

  useEffect(() => {
    localStorage.setItem('inocare_op_ambulances', JSON.stringify(ambulances));
  }, [ambulances]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms', JSON.stringify(cmsArticles));
    localStorage.setItem('inocare_admin_cms_articles', JSON.stringify(cmsArticles));
  }, [cmsArticles]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms_categories', JSON.stringify(cmsCategories));
  }, [cmsCategories]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms_blogs', JSON.stringify(cmsBlogs));
  }, [cmsBlogs]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms_diseases', JSON.stringify(cmsDiseases));
  }, [cmsDiseases]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms_treatments', JSON.stringify(cmsTreatments));
  }, [cmsTreatments]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms_videos', JSON.stringify(cmsVideos));
  }, [cmsVideos]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_cms_media', JSON.stringify(cmsMedia));
  }, [cmsMedia]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_notifications', JSON.stringify(systemNotifications));
  }, [systemNotifications]);

  // Real-time synchronization of admin notifications across tabs and portals
  useEffect(() => {
    const syncNotificationsFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_notifications');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setSystemNotifications((prev) => {
              if (JSON.stringify(prev) === JSON.stringify(parsed)) return prev;
              return parsed;
            });
          }
        }
      } catch {}
    };

    const handleStorage = (e) => {
      if (e.key === 'inocare_admin_notifications') syncNotificationsFromStorage();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncNotificationsFromStorage);
    window.addEventListener('inocare_admin_notifications_updated', syncNotificationsFromStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncNotificationsFromStorage);
      window.removeEventListener('inocare_admin_notifications_updated', syncNotificationsFromStorage);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('inocare_admin_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_settings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    localStorage.setItem('inocare_admin_inquiries', JSON.stringify(inquiries));
  }, [inquiries]);

  // Real-time synchronization of inquiries across tabs, windows, and public routes
  useEffect(() => {
    const syncInquiriesFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_inquiries');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setInquiries(parsed);
          }
        }
      } catch (err) {
        console.error('Failed to sync inquiries from storage', err);
      }
    };

    const handleStorage = (e) => {
      if (e.key === 'inocare_admin_inquiries') {
        syncInquiriesFromStorage();
      }
    };

    const handleCustomInquiry = (e) => {
      if (e.detail && e.detail.id) {
        setInquiries((prev) => {
          if (prev.some((item) => item.id === e.detail.id)) return prev;
          return [e.detail, ...prev];
        });
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncInquiriesFromStorage);
    window.addEventListener('inocare_inquiry_added', handleCustomInquiry);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncInquiriesFromStorage);
      window.removeEventListener('inocare_inquiry_added', handleCustomInquiry);
    };
  }, []);

  // Purge any legacy dummy doctors and merge hospital-added doctors on mount
  useEffect(() => {
    try {
      const adminList = readStorageArray('inocare_admin_doctors');
      const hospList = readStorageArray('inocare_hosp_doctors');
      const merged = mergeDoctorsLists(adminList, hospList);
      if (merged.length !== adminList.length || hospList.length > 0) {
        localStorage.setItem('inocare_admin_doctors', JSON.stringify(merged));
        setDoctors(merged);
      }
    } catch {}
  }, []);

  // Real-time synchronization of doctors across registrations, hospital panel, and context boundaries
  useEffect(() => {
    const syncDoctorsFromStorage = () => {
      try {
        const adminList = readStorageArray('inocare_admin_doctors');
        const hospList = readStorageArray('inocare_hosp_doctors');
        const merged = mergeDoctorsLists(adminList, hospList);
        setDoctors(merged);
      } catch (err) {
        console.error('Failed to sync doctors from storage', err);
      }
    };

    const handleDoctorStorage = (e) => {
      if (e.key === 'inocare_admin_doctors' || e.key === 'inocare_hosp_doctors') {
        syncDoctorsFromStorage();
      }
    };

    const handleDoctorRegistered = (e) => {
      if (e.detail && e.detail.id) {
        const incoming = normalizeDoctorRecord(e.detail);
        setDoctors((prev) => {
          const existingIdx = prev.findIndex((d) => isSameDoctor(d, incoming));
          if (existingIdx !== -1) {
            return prev.map((d, idx) => (idx === existingIdx ? normalizeDoctorRecord({ ...d, ...incoming }) : d));
          }
          return [incoming, ...prev];
        });
      } else {
        syncDoctorsFromStorage();
      }
    };

    const handleDoctorUpdated = () => {
      syncDoctorsFromStorage();
    };

    const syncHospitalsFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_hospitals');
        if (saved) {
          const list = JSON.parse(saved);
          setHospitals(list.map(normalizeHospital));
        }
      } catch {}
    };

    const handleHospitalStorage = (e) => {
      if (e.key === 'inocare_admin_hospitals') {
        syncHospitalsFromStorage();
      }
    };

    const handleHospitalUpdated = () => {
      syncHospitalsFromStorage();
    };

    const syncLabsFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_admin_labs');
        if (saved) {
          setLabs(JSON.parse(saved));
        }
      } catch {}
    };

    const handleLabStorage = (e) => {
      if (e.key === 'inocare_admin_labs') {
        syncLabsFromStorage();
      }
    };

    const handleLabUpdated = () => {
      syncLabsFromStorage();
    };

    const syncLabTestsFromStorage = () => {
      try {
        setLabTests(mergeLabTestsLists());
      } catch {}
    };

    const handleLabTestsStorage = (e) => {
      if (e.key === 'inocare_admin_lab_tests' || e.key === 'inocare_lab_tests') {
        syncLabTestsFromStorage();
      }
    };

    const syncMedicinesFromStorage = () => {
      try {
        setMedicines(mergeMedicinesLists());
      } catch {}
    };

    const syncPharmacyOrdersFromStorage = () => {
      try {
        const adminOrders = readStorageArray('inocare_admin_pharmacy_orders');
        const portalOrders = readStorageArray('inocare_pharmacy_orders');
        const map = new Map();
        adminOrders.forEach((o) => {
          if (o && o.id) map.set(o.id, o);
        });
        portalOrders.forEach((o) => {
          if (o && o.id) map.set(o.id, { ...(map.get(o.id) || {}), ...o });
        });
        const merged = Array.from(map.values());
        const serialized = JSON.stringify(merged);
        setPharmacyOrders((prev) => (JSON.stringify(prev) === serialized ? prev : merged));
      } catch {}
    };

    const handleMedicinesStorage = (e) => {
      if (e.key === 'inocare_admin_medicines' || e.key === 'inocare_pharmacy_medicines') {
        syncMedicinesFromStorage();
      }
      if (e.key === 'inocare_admin_pharmacy_orders' || e.key === 'inocare_pharmacy_orders') {
        syncPharmacyOrdersFromStorage();
      }
    };

    const syncServicesFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_services');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const serialized = JSON.stringify(parsed);
            setServices((prev) => (JSON.stringify(prev) === serialized ? prev : parsed));
          }
        }
        const savedContent = localStorage.getItem('inocare_services_content');
        if (savedContent) {
          const parsedContent = { ...INITIAL_SERVICES_CONTENT, ...JSON.parse(savedContent) };
          const serializedContent = JSON.stringify(parsedContent);
          setServicesContent((prev) => (JSON.stringify(prev) === serializedContent ? prev : parsedContent));
        }
      } catch {}
    };

    const handleServicesStorage = (e) => {
      if (e.key === 'inocare_services' || e.key === 'inocare_services_content') {
        syncServicesFromStorage();
      }
    };

    window.addEventListener('storage', handleDoctorStorage);
    window.addEventListener('storage', handleHospitalStorage);
    window.addEventListener('storage', handleLabStorage);
    window.addEventListener('storage', handleLabTestsStorage);
    window.addEventListener('storage', handleMedicinesStorage);
    window.addEventListener('storage', handleServicesStorage);
    window.addEventListener('focus', syncDoctorsFromStorage);
    window.addEventListener('focus', syncHospitalsFromStorage);
    window.addEventListener('focus', syncLabsFromStorage);
    window.addEventListener('focus', syncLabTestsFromStorage);
    window.addEventListener('focus', syncMedicinesFromStorage);
    window.addEventListener('focus', syncPharmacyOrdersFromStorage);
    window.addEventListener('focus', syncServicesFromStorage);
    window.addEventListener('inocare_doctor_registered', handleDoctorRegistered);
    window.addEventListener('inocare_doctors_updated', handleDoctorUpdated);
    window.addEventListener('inocare_hosp_doctors_updated', handleDoctorUpdated);
    window.addEventListener('inocare_hospitals_updated', handleHospitalUpdated);
    window.addEventListener('inocare_labs_updated', handleLabUpdated);
    window.addEventListener('inocare_lab_tests_updated', syncLabTestsFromStorage);
    window.addEventListener('inocare_medicines_updated', syncMedicinesFromStorage);
    window.addEventListener('inocare_pharmacy_orders_updated', syncPharmacyOrdersFromStorage);
    window.addEventListener('inocare_services_updated', syncServicesFromStorage);

    return () => {
      window.removeEventListener('storage', handleDoctorStorage);
      window.removeEventListener('storage', handleHospitalStorage);
      window.removeEventListener('storage', handleLabStorage);
      window.removeEventListener('storage', handleLabTestsStorage);
      window.removeEventListener('storage', handleMedicinesStorage);
      window.removeEventListener('storage', handleServicesStorage);
      window.removeEventListener('focus', syncDoctorsFromStorage);
      window.removeEventListener('focus', syncHospitalsFromStorage);
      window.removeEventListener('focus', syncLabsFromStorage);
      window.removeEventListener('focus', syncLabTestsFromStorage);
      window.removeEventListener('focus', syncMedicinesFromStorage);
      window.removeEventListener('focus', syncPharmacyOrdersFromStorage);
      window.removeEventListener('focus', syncServicesFromStorage);
      window.removeEventListener('inocare_doctor_registered', handleDoctorRegistered);
      window.removeEventListener('inocare_doctors_updated', handleDoctorUpdated);
      window.removeEventListener('inocare_hosp_doctors_updated', handleDoctorUpdated);
      window.removeEventListener('inocare_hospitals_updated', handleHospitalUpdated);
      window.removeEventListener('inocare_labs_updated', handleLabUpdated);
      window.removeEventListener('inocare_lab_tests_updated', syncLabTestsFromStorage);
      window.removeEventListener('inocare_medicines_updated', syncMedicinesFromStorage);
      window.removeEventListener('inocare_pharmacy_orders_updated', syncPharmacyOrdersFromStorage);
      window.removeEventListener('inocare_services_updated', syncServicesFromStorage);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('inocare_hero_content', JSON.stringify(heroContent));
  }, [heroContent]);

  useEffect(() => {
    localStorage.setItem('inocare_about_content', JSON.stringify(aboutContent));
  }, [aboutContent]);

  useEffect(() => {
    localStorage.setItem('inocare_contact_content', JSON.stringify(contactContent));
  }, [contactContent]);

  useEffect(() => {
    localStorage.setItem('inocare_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('inocare_services_content', JSON.stringify(servicesContent));
  }, [servicesContent]);

  useEffect(() => {
    localStorage.setItem('inocare_health_hub_config', JSON.stringify(healthHubConfig));
  }, [healthHubConfig]);

  // Activity Logger
  const addAuditLog = (action, target, status = 'Success') => {
    const newLog = {
      id: `log-${Date.now().toString().slice(-4)}`,
      adminName: adminUser ? adminUser.fullName : 'System Administrator',
      adminRole: adminUser ? adminUser.roleLabel : 'Super Admin',
      action,
      target,
      timestamp: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      ipAddress: '192.168.1.' + Math.floor(10 + Math.random() * 80),
      status,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const buildFirebaseSuperAdmin = (firebaseUser) => {
    const emailAddress = firebaseUser?.email || '';
    const derivedName =
      firebaseUser?.displayName ||
      (emailAddress ? emailAddress.split('@')[0].replace(/[._-]+/g, ' ') : 'Super Admin');

    return {
      id: `fb-${firebaseUser.uid}`,
      uid: firebaseUser.uid,
      fullName: derivedName,
      name: derivedName,
      username: emailAddress ? emailAddress.split('@')[0] : 'superadmin',
      email: emailAddress,
      role: 'super_admin',
      roleLabel: 'Super Admin',
      roleTitle: 'Super Admin',
      department: 'Executive Governance & Clinical Oversight',
      status: 'Active',
      isFirebaseAuth: true,
      assignedSections: [
        'dashboard',
        'users',
        'admin-management',
        'doctors',
        'hospitals',
        'patients',
        'labs',
        'pharmacies',
        'appointments',
        'emergency',
        'payments',
        'reports',
        'website-content',
        'cms',
        'inquiries',
        'notifications',
        'roles-permissions',
        'settings',
      ],
      avatar:
        firebaseUser?.photoURL ||
        INITIAL_ADMINS[0]?.avatar ||
        'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300',
      lastLogin: 'Just now',
      createdAt: new Date().toISOString().split('T')[0],
    };
  };

  const mapFirebaseAuthError = (err) => {
    const code = err?.code || '';
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Invalid Super Admin email or password.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid Super Admin email address.';
    }
    if (code === 'auth/user-disabled') {
      return 'This Firebase Super Admin account has been disabled.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many failed login attempts. Please wait a moment and try again.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error while verifying Firebase credentials. Please check your internet connection.';
    }
    return err?.message || 'Firebase authentication failed.';
  };

  // Admin Authentication Operations
  const adminLogin = async (email, password, roleCode = 'super_admin') => {
    if (!email || !password) {
      throw new Error('Please provide email and password');
    }

    const cleanIdentifier = email.trim();
    const identifier = cleanIdentifier.toLowerCase();
    const isSuperAdminLogin = roleCode === 'super_admin' || roleCode === 'superadmin';

    // Read latest admin list from localStorage as well so cross-tab creations/resets are always visible
    let latestAdmins = admins;
    try {
      const saved = localStorage.getItem('inocare_admin_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          latestAdmins = normalizeAdminAccounts(parsed);
        }
      }
    } catch {}

    // Match existing local admin account by email or username
    const matched = latestAdmins.find(
      (a) =>
        a.email?.toLowerCase() === identifier ||
        a.username?.toLowerCase() === identifier
    );

    let authenticatedAdmin = null;

    if (matched) {
      const isSuperAdminAccount = matched.role === 'super_admin';
      if (isSuperAdminLogin !== isSuperAdminAccount) {
        throw new Error(
          isSuperAdminLogin
            ? 'This is an Admin account. Use the Admin Portal login instead.'
            : 'This is a Super Admin account. Use the Super Admin login instead.'
        );
      }

      if (matched.status === 'Inactive' || matched.status === 'Deactivated' || matched.status === 'Suspended') {
        throw new Error('This administrative account has been deactivated. Contact Super Admin.');
      }
      if (matched.status === 'Pending') {
        throw new Error('This administrative account is pending activation. Contact Super Admin.');
      }

      const storedPassword = matched.password || matched.temporaryPassword;
      let passwordValid = false;
      if (storedPassword) {
        passwordValid = storedPassword === password;
      } else if (matched.id === 'adm-001' || matched.email?.toLowerCase() === 'admin@inocare360.com') {
        passwordValid = password === 'SuperAdmin@2026' || password === 'Admin@123';
      } else if (!isSuperAdminAccount || !matched.email?.includes('@')) {
        throw new Error('No password saved for this admin account. Please reset its password or re-create it in Admin Management.');
      }

      if (!passwordValid && isSuperAdminAccount && matched.email?.includes('@')) {
        try {
          const credential = await signInWithEmailAndPassword(auth, matched.email, password);
          authenticatedAdmin = {
            ...matched,
            uid: credential.user.uid,
            isFirebaseAuth: true,
          };
        } catch {
          throw new Error('Incorrect password for Super Admin account.');
        }
      } else if (!passwordValid) {
        throw new Error(
          isSuperAdminAccount
            ? 'Incorrect password for Super Admin account.'
            : 'Incorrect password for this administrator account.'
        );
      } else {
        authenticatedAdmin = matched;
      }

      // Establish Firebase Auth session for matched local admin so Cloud Firestore rules allow writes
      if (authenticatedAdmin?.email?.includes('@') && auth.currentUser?.email?.toLowerCase() !== authenticatedAdmin.email.toLowerCase()) {
        try {
          const credential = await signInWithEmailAndPassword(auth, authenticatedAdmin.email.trim().toLowerCase(), password);
          authenticatedAdmin = {
            ...authenticatedAdmin,
            uid: credential.user.uid,
            isFirebaseAuth: true,
          };
        } catch (fbErr) {
          if (fbErr?.code === 'auth/user-not-found' || fbErr?.code === 'auth/invalid-credential') {
            try {
              const created = await createUserWithEmailAndPassword(auth, authenticatedAdmin.email.trim().toLowerCase(), password);
              authenticatedAdmin = {
                ...authenticatedAdmin,
                uid: created.user.uid,
                isFirebaseAuth: true,
              };
            } catch {}
          }
        }
      }
    } else if (isSuperAdminLogin && cleanIdentifier.includes('@')) {
      try {
        const credential = await signInWithEmailAndPassword(auth, cleanIdentifier, password);
        authenticatedAdmin = buildFirebaseSuperAdmin(credential.user);
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    } else {
      throw new Error('No administrator account found with this Email or Username.');
    }

    const loggedAdmin = { ...authenticatedAdmin, lastLogin: 'Just now' };
    if (!loggedAdmin.isFirebaseAuth || matched) {
      setAdmins((prev) => prev.map((a) => (a.id === loggedAdmin.id ? loggedAdmin : a)));
    }
    setAdminUser(loggedAdmin);
    setIsAdminAuthenticated(true);
    try {
      sessionStorage.setItem('inocare_admin_user', JSON.stringify(loggedAdmin));
      sessionStorage.setItem('inocare_admin_token', 'admin_token_' + loggedAdmin.id);
    } catch {}
    if (auth.currentUser) {
      saveAdminProfileToFirestore(loggedAdmin, auth.currentUser.uid).catch(() => {});
      hydrateAuthenticatedFromFirestore(auth.currentUser).catch(() => {});
    }
    addAuditLog('Admin Logged In', `Session initialized for ${loggedAdmin.email}`);
    return loggedAdmin;
  };

  const adminLogout = () => {
    if (adminUser) {
      addAuditLog('Admin Logged Out', `Session ended for ${adminUser.email}`);
    }
    setAdminUser(null);
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('inocare_admin_user');
      sessionStorage.removeItem('inocare_admin_token');
    } catch {}
    signOut(auth).catch(() => {});
  };

  // RBAC & Section Access Permission Checker
  const hasPermission = (moduleName, action = 'view') => {
    if (!adminUser) return false;
    if (adminUser.role === 'super_admin') return true;
    if (moduleName === 'admin-management') return false;

    // Strict per-admin assigned sections check when configured by Super Admin
    if (adminUser.assignedSections && Array.isArray(adminUser.assignedSections)) {
      if (adminUser.assignedSections.includes('all')) return true;
      if (adminUser.assignedSections.includes(moduleName)) return true;
      if (moduleName === 'cms' && adminUser.assignedSections.includes('website-content')) return true;
      if (moduleName === 'website-content' && adminUser.assignedSections.includes('cms')) return true;
      return false;
    }

    const userRole = roles.find((r) => r.code === adminUser.role);
    if (!userRole || !userRole.permissions[moduleName]) return false;

    return !!userRole.permissions[moduleName][action];
  };

  const syncDoctorChangeToHospitalStorage = (doctorId, docEmail, fields) => {
    try {
      const hospList = readStorageArray('inocare_hosp_doctors');
      if (!hospList.length) return;
      const target = { id: doctorId, email: docEmail };
      let changed = false;
      const nextHosp = hospList.map((h) => {
        if (!isSameDoctor(h, target)) return h;
        changed = true;
        return normalizeDoctorRecord({ ...h, ...fields });
      });
      if (changed) {
        localStorage.setItem('inocare_hosp_doctors', JSON.stringify(nextHosp));
        window.dispatchEvent(new Event('inocare_hosp_doctors_updated'));
      }
    } catch {}
  };

  // CRUD for Doctors
  const approveDoctor = (doctorId) => {
    let approvedDoc = null;
    const updated = doctors.map((d) => {
      if (d.id === doctorId) {
        approvedDoc = { ...d, approvalStatus: 'Approved', accountStatus: 'Active', status: 'Active' };
        return approvedDoc;
      }
      return d;
    });

    setDoctors(updated);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(updated));
    } catch {}
    syncDoctorChangeToHospitalStorage(doctorId, approvedDoc?.email, {
      approvalStatus: 'Approved',
      accountStatus: 'Active',
      status: 'Active',
    });

    // If current saved doctor in session is this doctor, update their profile to active
    try {
      const savedDoc = localStorage.getItem('inocare_doctor_user');
      if (savedDoc) {
        const parsed = JSON.parse(savedDoc);
        if (parsed.id === doctorId) {
          localStorage.setItem('inocare_doctor_user', JSON.stringify({ ...parsed, approvalStatus: 'Approved', accountStatus: 'Active' }));
        }
      }
    } catch {}

    const docName = approvedDoc?.name || doctorId;
    addAuditLog('Approved Doctor Credentials', docName);

    // Add in-app confirmation notification for Super Admin
    setSystemNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Doctor Approved & Activated',
        message: `${docName} has been verified and approved by Super Admin. The doctor account is now fully active.`,
        time: 'Just now',
        read: false,
        type: 'verification_approved',
      },
      ...prev,
    ]);

    // Dispatch broadcast event for live cross-context sync
    window.dispatchEvent(
      new CustomEvent('inocare_doctors_updated', {
        detail: { doctorId, status: 'Approved', doctor: approvedDoc },
      })
    );
  };

  const rejectDoctor = (doctorId, reason = 'Documentation incomplete') => {
    let rejectedDoc = null;
    const updated = doctors.map((d) => {
      if (d.id === doctorId) {
        rejectedDoc = { ...d, approvalStatus: 'Rejected', accountStatus: 'Rejected', status: 'Rejected', rejectionReason: reason };
        return rejectedDoc;
      }
      return d;
    });

    setDoctors(updated);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(updated));
    } catch {}
    syncDoctorChangeToHospitalStorage(doctorId, rejectedDoc?.email, {
      approvalStatus: 'Rejected',
      accountStatus: 'Rejected',
      status: 'Rejected',
      rejectionReason: reason,
    });

    const docName = rejectedDoc?.name || doctorId;
    addAuditLog('Rejected Doctor Application', `${docName} (${reason})`);

    setSystemNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Doctor Registration Rejected',
        message: `Application for ${docName} was rejected: ${reason}`,
        time: 'Just now',
        read: false,
        type: 'verification_rejected',
      },
      ...prev,
    ]);

    window.dispatchEvent(
      new CustomEvent('inocare_doctors_updated', {
        detail: { doctorId, status: 'Rejected', reason, doctor: rejectedDoc },
      })
    );
  };

  const toggleDoctorStatus = (doctorId) => {
    const existing = doctors.find((d) => d.id === doctorId);
    const nextAccountStatus = existing?.accountStatus === 'Active' ? 'Suspended' : 'Active';
    const nextHospStatus = nextAccountStatus === 'Active' ? 'Active' : 'On Leave';
    const updated = doctors.map((d) =>
      d.id === doctorId ? { ...d, accountStatus: nextAccountStatus, status: nextHospStatus } : d
    );
    setDoctors(updated);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(updated));
    } catch {}
    syncDoctorChangeToHospitalStorage(doctorId, existing?.email, {
      accountStatus: nextAccountStatus,
      status: nextHospStatus,
    });
    window.dispatchEvent(new CustomEvent('inocare_doctors_updated', { detail: { doctorId } }));
    addAuditLog('Toggled Doctor Account Status', existing ? existing.name : doctorId);
  };

  const addDoctor = (doctorData) => {
    const newDoc = normalizeDoctorRecord({
      ...doctorData,
      id: `doc-${Date.now().toString().slice(-4)}`,
      rating: doctorData.rating || 5.0,
      reviewsCount: doctorData.reviewsCount ?? 0,
      approvalStatus: doctorData.approvalStatus || 'Approved',
      accountStatus: doctorData.accountStatus || 'Active',
      joinedDate: new Date().toISOString().split('T')[0],
      consultationsTotal: 0,
      image: doctorData.image || '/hero-doctor.jpg',
    });
    const nextDoctors = [newDoc, ...doctors];
    setDoctors(nextDoctors);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(nextDoctors));
    } catch {}
    window.dispatchEvent(new CustomEvent('inocare_doctors_updated', { detail: { doctorId: newDoc.id, doctor: newDoc } }));
    addAuditLog('Registered New Specialist Doctor', newDoc.name);
    return newDoc;
  };

  const updateDoctor = (doctorId, updatedFields) => {
    const existing = doctors.find((d) => d.id === doctorId);
    const nextDoctors = doctors.map((d) =>
      d.id === doctorId ? normalizeDoctorRecord({ ...d, ...updatedFields }) : d
    );
    setDoctors(nextDoctors);
    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(nextDoctors));
    } catch {}
    syncDoctorChangeToHospitalStorage(doctorId, existing?.email, updatedFields);
    window.dispatchEvent(new CustomEvent('inocare_doctors_updated', { detail: { doctorId } }));
    addAuditLog('Updated Doctor Information', updatedFields.name || doctorId);
  };

  const removeRegisteredUserEntries = (matcher) => {
    try {
      const users = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const filtered = users.filter((u) => !matcher(u));
      localStorage.setItem('inocare_registered_users', JSON.stringify(filtered));
    } catch {}
  };

  const deleteDoctor = (doctorId) => {
    const doc = doctors.find((d) => d.id === doctorId);
    const nextDoctors = doctors.filter((d) => d.id !== doctorId);
    setDoctors(nextDoctors);
    addAuditLog('Deleted Doctor Record', doc ? doc.name : doctorId);

    try {
      localStorage.setItem('inocare_admin_doctors', JSON.stringify(nextDoctors));
    } catch {}
    removeDoctorFromStorage('inocare_hosp_doctors', doctorId, doc?.email || '');
    window.dispatchEvent(new Event('inocare_hosp_doctors_updated'));
    window.dispatchEvent(new CustomEvent('inocare_doctors_updated', { detail: { doctorId } }));

    removeRegisteredUserEntries(
      (u) =>
        u.role === 'doctor' &&
        (u.id === doctorId ||
          u.doctorId === doctorId ||
          (u.email && doc?.email && u.email.toLowerCase() === doc.email.toLowerCase()))
    );

    try {
      const savedDoc = JSON.parse(localStorage.getItem('inocare_doctor_user') || 'null');
      if (
        savedDoc &&
        (savedDoc.id === doctorId ||
          (savedDoc.email && doc?.email && savedDoc.email.toLowerCase() === doc.email.toLowerCase()))
      ) {
        localStorage.removeItem('inocare_doctor_user');
      }
    } catch {}
  };

  // CRUD for Hospitals
  const approveHospital = (hospId) => {
    let approvedHosp = null;
    const updated = hospitals.map((h) => {
      if (h.id === hospId) {
        approvedHosp = { ...h, approvalStatus: 'Approved', status: 'Active' };
        return approvedHosp;
      }
      return h;
    });

    setHospitals(updated);
    try {
      localStorage.setItem('inocare_admin_hospitals', JSON.stringify(updated));
    } catch {}

    // Synchronize approval to registered users store
    try {
      const regUsers = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const updatedReg = regUsers.map((u) => {
        if (
          u.hospitalId === hospId ||
          (approvedHosp && (
            (u.email && u.email.toLowerCase() === approvedHosp.email?.toLowerCase()) ||
            (u.hospitalName && u.hospitalName.toLowerCase() === approvedHosp.name?.toLowerCase()) ||
            (u.patientId && u.patientId === approvedHosp.code) ||
            (u.code && u.code === approvedHosp.code)
          ))
        ) {
          return {
            ...u,
            approvalStatus: 'Approved',
            accountStatus: 'Active',
            status: 'Active',
          };
        }
        return u;
      });
      localStorage.setItem('inocare_registered_users', JSON.stringify(updatedReg));
    } catch {}

    const hosp = approvedHosp || hospitals.find((h) => h.id === hospId);
    addAuditLog('Approved Hospital Registration', hosp ? hosp.name : hospId);

    // Notify listeners (e.g. login pages, operational admin, other tabs)
    try {
      window.dispatchEvent(
        new CustomEvent('inocare_hospitals_updated', {
          detail: { hospitalId: hospId, status: 'Approved', hospital: hosp },
        })
      );
    } catch {}
  };

  const rejectHospital = (hospId, reason = 'Accreditation verification pending') => {
    let rejectedHosp = null;
    const updated = hospitals.map((h) => {
      if (h.id === hospId) {
        rejectedHosp = { ...h, approvalStatus: 'Rejected', status: 'Rejected', rejectionReason: reason };
        return rejectedHosp;
      }
      return h;
    });

    setHospitals(updated);
    try {
      localStorage.setItem('inocare_admin_hospitals', JSON.stringify(updated));
    } catch {}

    // Synchronize rejection to registered users store
    try {
      const regUsers = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const updatedReg = regUsers.map((u) => {
        if (
          u.hospitalId === hospId ||
          (rejectedHosp && (
            (u.email && u.email.toLowerCase() === rejectedHosp.email?.toLowerCase()) ||
            (u.hospitalName && u.hospitalName.toLowerCase() === rejectedHosp.name?.toLowerCase())
          ))
        ) {
          return {
            ...u,
            approvalStatus: 'Rejected',
            accountStatus: 'Rejected',
            status: 'Rejected',
            rejectionReason: reason,
          };
        }
        return u;
      });
      localStorage.setItem('inocare_registered_users', JSON.stringify(updatedReg));
    } catch {}

    const hosp = rejectedHosp || hospitals.find((h) => h.id === hospId);
    addAuditLog('Rejected Hospital Facility', `${hosp ? hosp.name : hospId} (${reason})`);

    try {
      window.dispatchEvent(
        new CustomEvent('inocare_hospitals_updated', {
          detail: { hospitalId: hospId, status: 'Rejected', reason, hospital: hosp },
        })
      );
    } catch {}
  };

  const updateHospitalStatus = (hospId, newStatus, remarks = '') => {
    if (newStatus === 'Approved' || newStatus === 'Active') {
      approveHospital(hospId);
    } else if (newStatus === 'Rejected') {
      rejectHospital(hospId, remarks || 'Rejected by administration');
    } else {
      updateHospital(hospId, {
        status: newStatus,
        approvalStatus: newStatus,
        adminRemarks: remarks,
      });
    }
  };

  const addHospital = (hospData) => {
    const total = Number(hospData.totalBeds) || Number(hospData.beds) || 200;
    const avail = hospData.availableBeds !== undefined ? Number(hospData.availableBeds) : Math.round(total * 0.18);
    const newHosp = {
      ...hospData,
      id: `hosp-${Date.now().toString().slice(-4)}`,
      code: hospData.code || `INOCARE-${Date.now().toString().slice(-3)}`,
      totalBeds: total,
      beds: total,
      availableBeds: avail,
      emergencyAvailable: hospData.emergencyAvailable !== undefined ? Boolean(hospData.emergencyAvailable) : true,
      type: hospData.type || 'Multi-Specialty Hospital',
      rating: 4.8,
      approvalStatus: 'Approved',
      status: hospData.status || 'Active',
      establishedYear: new Date().getFullYear(),
      image: hospData.image || 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=600',
    };
    setHospitals((prev) => [newHosp, ...prev]);
    addAuditLog('Added Hospital Campus', newHosp.name);
    return newHosp;
  };

  const updateHospital = (hospId, fields) => {
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id !== hospId) return h;
        const total = fields.totalBeds !== undefined ? Number(fields.totalBeds) : (fields.beds !== undefined ? Number(fields.beds) : h.totalBeds);
        const avail = fields.availableBeds !== undefined ? Number(fields.availableBeds) : h.availableBeds;
        return {
          ...h,
          ...fields,
          totalBeds: total,
          beds: total,
          availableBeds: Math.min(avail, total),
        };
      })
    );
    addAuditLog('Updated Hospital Profile', fields.name || hospId);
  };

  const deleteHospital = (hospId) => {
    const hosp = hospitals.find((h) => h.id === hospId);
    const nextHospitals = hospitals.filter((h) => h.id !== hospId);
    setHospitals(nextHospitals);
    addAuditLog('Removed Hospital Facility', hosp ? hosp.name : hospId);

    try {
      localStorage.setItem('inocare_admin_hospitals', JSON.stringify(nextHospitals));
    } catch {}

    const hospEmail = (hosp?.email || hosp?.adminEmail || '').toLowerCase();
    removeRegisteredUserEntries(
      (u) =>
        (u.role === 'hospital_admin' || u.role === 'hospital') &&
        (u.id === hospId ||
          u.hospitalId === hospId ||
          (hosp?.hospitalUserId && u.id === hosp.hospitalUserId) ||
          (u.email && hospEmail && u.email.toLowerCase() === hospEmail))
    );
  };

  // Hospital Inpatient Admissions & Discharges (IPD)
  const admitPatient = (admData) => {
    const newAdm = {
      ...admData,
      id: `adm-${Date.now().toString().slice(-4)}`,
      admissionNumber: `ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      admissionDate: admData.admissionDate || new Date().toLocaleString(),
      status: admData.status || 'Admitted',
      dischargeDate: null,
      dischargeCondition: null,
      dischargeSummary: '',
    };
    setAdmissions((prev) => [newAdm, ...prev]);

    // Decrement available beds in the hospital
    if (admData.hospitalId) {
      setHospitals((prev) =>
        prev.map((h) =>
          h.id === admData.hospitalId
            ? { ...h, availableBeds: Math.max(0, (h.availableBeds ?? 10) - 1) }
            : h
        )
      );
    }
    addAuditLog('Admitted Patient', `${newAdm.patientName} (${newAdm.wardType || 'Ward'} - ${newAdm.bedNumber || 'Bed'})`);
    return newAdm;
  };

  const dischargePatient = (admissionId, dischargeDetails = {}) => {
    const targetAdm = admissions.find((a) => a.id === admissionId);
    setAdmissions((prev) =>
      prev.map((a) =>
        a.id === admissionId
          ? {
              ...a,
              status: 'Discharged',
              dischargeDate: dischargeDetails.dischargeDate || new Date().toLocaleString(),
              dischargeCondition: dischargeDetails.dischargeCondition || 'Recovered & Stabilized',
              dischargeSummary: dischargeDetails.dischargeSummary || 'Patient discharged in stable condition with post-care guidance.',
            }
          : a
      )
    );

    // Increment available bed back to the hospital
    if (targetAdm && targetAdm.hospitalId) {
      setHospitals((prev) =>
        prev.map((h) =>
          h.id === targetAdm.hospitalId
            ? { ...h, availableBeds: Math.min(h.totalBeds ?? 100, (h.availableBeds ?? 0) + 1) }
            : h
        )
      );
    }
    addAuditLog('Discharged Patient', `${targetAdm ? targetAdm.patientName : admissionId} from Inpatient Care`);
  };

  const updateAdmission = (admissionId, fields) => {
    setAdmissions((prev) => prev.map((a) => (a.id === admissionId ? { ...a, ...fields } : a)));
    addAuditLog('Updated Admission Record', admissionId);
  };

  const deleteAdmission = (admissionId) => {
    const adm = admissions.find((a) => a.id === admissionId);
    setAdmissions((prev) => prev.filter((a) => a.id !== admissionId));
    addAuditLog('Removed Admission Record', adm ? adm.admissionNumber : admissionId);
  };

  // Hospital Doctors & Staff Directory
  const addHospitalStaff = (staffData) => {
    const newStaff = {
      ...staffData,
      id: `stf-${Date.now().toString().slice(-4)}`,
      status: staffData.status || 'Active',
    };
    setHospitalStaff((prev) => [newStaff, ...prev]);
    addAuditLog('Added Hospital Staff', `${newStaff.name} (${newStaff.role})`);
    return newStaff;
  };

  const updateHospitalStaff = (staffId, fields) => {
    setHospitalStaff((prev) => prev.map((s) => (s.id === staffId ? { ...s, ...fields } : s)));
    addAuditLog('Updated Hospital Staff', fields.name || staffId);
  };

  const deleteHospitalStaff = (staffId) => {
    const stf = hospitalStaff.find((s) => s.id === staffId);
    setHospitalStaff((prev) => prev.filter((s) => s.id !== staffId));
    addAuditLog('Removed Hospital Staff', stf ? stf.name : staffId);
  };

  // CRUD for Patients
  const addPatient = (patientData) => {
    const newPat = {
      ...patientData,
      id: `pat-${Date.now().toString().slice(-4)}`,
      patientCode: `INO-PT-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Active',
      registeredDate: new Date().toISOString().split('T')[0],
      totalVisits: 0,
      lastVisit: 'None',
    };
    setPatients((prev) => [newPat, ...prev]);
    addAuditLog('Registered New Patient Profile', newPat.fullName);
    return newPat;
  };

  const updatePatient = (patientId, fields) => {
    setPatients((prev) => prev.map((p) => (p.id === patientId ? { ...p, ...fields } : p)));
    addAuditLog('Updated Patient Medical Profile', fields.fullName || patientId);
  };

  const togglePatientStatus = (patientId) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, status: p.status === 'Active' ? 'Deactivated' : 'Active' } : p))
    );
    const pat = patients.find((p) => p.id === patientId);
    addAuditLog('Toggled Patient Account Status', pat ? pat.fullName : patientId);
  };

  const deletePatient = (patientId) => {
    const pat = patients.find((p) => p.id === patientId);
    const nextPatients = patients.filter((p) => p.id !== patientId);
    setPatients(nextPatients);
    addAuditLog('Deleted Patient Record', pat ? pat.fullName : patientId);

    try {
      localStorage.setItem('inocare_admin_patients', JSON.stringify(nextPatients));
    } catch {}

    removeRegisteredUserEntries(
      (u) =>
        u.id === patientId ||
        (u.email && pat?.email && u.email.toLowerCase() === pat.email.toLowerCase())
    );
  };

  // Universal User Management Handlers (Patient, Doctor, Admin, Staff)
  const updateUserStatus = (userId, newStatus, reason = '') => {
    setPatients((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, status: newStatus, statusReason: reason } : p))
    );
    setDoctors((prev) =>
      prev.map((d) => (d.id === userId ? { ...d, accountStatus: newStatus, status: newStatus, statusReason: reason } : d))
    );
    setAdmins((prev) =>
      prev.map((a) => (a.id === userId ? { ...a, status: newStatus, statusReason: reason } : a))
    );
    addAuditLog(`Updated User Account Status to ${newStatus}`, `User ID: ${userId} ${reason ? `(${reason})` : ''}`);
  };

  const updateUserVerification = (userId, verificationStatus) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, verificationStatus } : p))
    );
    setDoctors((prev) =>
      prev.map((d) => (d.id === userId ? { ...d, verificationStatus } : d))
    );
    setAdmins((prev) =>
      prev.map((a) => (a.id === userId ? { ...a, verificationStatus } : a))
    );
    addAuditLog(`Updated User Verification Status to ${verificationStatus}`, `User ID: ${userId}`);
  };

  const updateUserProfile = (userId, fields) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, ...fields, fullName: fields.name || fields.fullName || p.fullName } : p))
    );
    setDoctors((prev) =>
      prev.map((d) => (d.id === userId ? { ...d, ...fields } : d))
    );
    setAdmins((prev) =>
      prev.map((a) => (a.id === userId ? { ...a, ...fields, fullName: fields.name || fields.fullName || a.fullName } : a))
    );
    addAuditLog('Admin Updated User Profile', fields.name || fields.fullName || userId);
  };

  const deleteUserAccount = (userId) => {
    const targetUser =
      patients.find((p) => p.id === userId) ||
      doctors.find((d) => d.id === userId) ||
      admins.find((a) => a.id === userId);
    setPatients((prev) => prev.filter((p) => p.id !== userId));
    setDoctors((prev) => prev.filter((d) => d.id !== userId));
    setAdmins((prev) => prev.filter((a) => a.id !== userId));
    addAuditLog('Removed User Account', userId);

    removeRegisteredUserEntries(
      (u) =>
        u.id === userId ||
        (u.email && targetUser?.email && u.email.toLowerCase() === targetUser.email.toLowerCase())
    );
  };

  // CRUD for Admin & Sub-Admin Accounts
  const addAdminAccount = (data) => {
    const roleObj = roles.find((r) => r.code === data.role || r.id === data.roleId);
    const newAdmin = {
      ...data,
      id: `adm-${Date.now().toString().slice(-4)}`,
      name: data.fullName || data.name || 'Admin User',
      fullName: data.fullName || data.name || 'Admin User',
      username: data.username ? data.username.replace(/^@/, '') : (data.email ? data.email.split('@')[0] : `admin.${Date.now().toString().slice(-4)}`),
      phone: data.phone || data.mobileNumber || '+1 (800) 360-0000',
      mobileNumber: data.mobileNumber || data.phone || '+1 (800) 360-0000',
      role: data.role || roleObj?.code || 'admin',
      roleLabel: data.roleLabel || roleObj?.name || 'Admin Officer',
      department: data.department || 'Hospital Administration',
      status: data.status || 'Active',
      assignedSections: Array.isArray(data.assignedSections) && data.assignedSections.length > 0
        ? data.assignedSections
        : (data.role === 'super_admin' ? ['all'] : ['dashboard', 'hospitals', 'doctors', 'patients', 'appointments']),
      permissions: data.permissions || roleObj?.permissions || {},
      avatar: data.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
      lastLogin: 'Never',
      createdAt: new Date().toISOString().split('T')[0],
    };
    const updatedAdmins = [newAdmin, ...admins];
    setAdmins(updatedAdmins);
    try {
      localStorage.setItem('inocare_admin_accounts', JSON.stringify(updatedAdmins));
    } catch {}
    addAuditLog('Created Admin Account', `${newAdmin.fullName} (@${newAdmin.username})`);
    return newAdmin;
  };

  const updateAdminAccount = (id, fields) => {
    const updatedAdmins = admins.map((a) => {
      if (a.id === id) {
        const updated = { ...a, ...fields };
        if (fields.name && !fields.fullName) updated.fullName = fields.name;
        if (fields.fullName && !fields.name) updated.name = fields.fullName;
        return updated;
      }
      return a;
    });
    setAdmins(updatedAdmins);
    try {
      localStorage.setItem('inocare_admin_accounts', JSON.stringify(updatedAdmins));
    } catch {}
    addAuditLog('Updated Admin Credentials/Role', fields.fullName || fields.name || id);
  };

  const toggleAdminAccountStatus = (id) => {
    setAdmins((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: a.status === 'Active' ? 'Deactivated' : 'Active' } : a))
    );
    const a = admins.find((adm) => adm.id === id);
    addAuditLog('Toggled Admin Account Access', a ? a.fullName : id);
  };

  const deleteAdminAccount = (id) => {
    const target = admins.find((adm) => adm.id === id);
    const updatedAdmins = admins.filter((adm) => adm.id !== id);
    setAdmins(updatedAdmins);
    try {
      localStorage.setItem('inocare_admin_accounts', JSON.stringify(updatedAdmins));
    } catch {}
    if (target) {
      removeRegisteredUserEntries(
        (u) =>
          u.id === target.id ||
          (u.email && target.email && u.email.toLowerCase() === target.email.toLowerCase())
      );
    }
    addAuditLog('Deleted Admin Account', target ? target.fullName : id);
  };

  // CRUD for Labs & Lab Tests
  const addLab = (data) => {
    const newLab = {
      ...data,
      id: `lab-${Date.now().toString().slice(-4)}`,
      code: `NABL-LAB-00${labs.length + 1}`,
      approvalStatus: 'Approved',
      status: 'Active',
    };
    setLabs((prev) => [newLab, ...prev]);
    addAuditLog('Added Diagnostic Center', newLab.name);
    return newLab;
  };

  const updateLab = (id, fields) => {
    setLabs((prev) => prev.map((l) => (l.id === id ? { ...l, ...fields } : l)));
    addAuditLog('Updated Diagnostic Lab', fields.name || id);
  };

  const approveLab = (id) => {
    setLabs((prev) => prev.map((l) => (l.id === id ? { ...l, approvalStatus: 'Approved', status: 'Active' } : l)));
    const lab = labs.find((l) => l.id === id);
    addAuditLog('Approved NABL Diagnostic Center', lab ? lab.name : id);
    // Sync approval back to registered users so lab can log in
    try {
      const users = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const updated = users.map((u) =>
        (u.role === 'lab_admin' || u.role === 'lab') &&
        (u.email?.toLowerCase() === lab?.email?.toLowerCase() || u.labId === id || u.id === lab?.labUserId)
          ? { ...u, approvalStatus: 'Approved', accountStatus: 'Active', status: 'Active' }
          : u
      );
      localStorage.setItem('inocare_registered_users', JSON.stringify(updated));
    } catch {}

    // Update inocare_admin_labs
    try {
      const storedLabs = JSON.parse(localStorage.getItem('inocare_admin_labs') || '[]');
      const updatedLabs = storedLabs.map((l) =>
        l.id === id ? { ...l, approvalStatus: 'Approved', status: 'Active' } : l
      );
      localStorage.setItem('inocare_admin_labs', JSON.stringify(updatedLabs));
    } catch {}

    try {
      window.dispatchEvent(new Event('inocare_labs_updated'));
    } catch {}
  };

  const rejectLab = (id, reason = 'Accreditation or licensing verification criteria not met') => {
    setLabs((prev) => prev.map((l) => (l.id === id ? { ...l, approvalStatus: 'Rejected', status: 'Inactive', rejectionReason: reason } : l)));
    const lab = labs.find((l) => l.id === id);
    addAuditLog('Rejected Diagnostic Center', lab ? `${lab.name} - ${reason}` : id);
    // Sync rejection back to registered users
    try {
      const users = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const updated = users.map((u) =>
        (u.role === 'lab_admin' || u.role === 'lab') &&
        (u.email?.toLowerCase() === lab?.email?.toLowerCase() || u.labId === id || u.id === lab?.labUserId)
          ? { ...u, approvalStatus: 'Rejected', accountStatus: 'Rejected', status: 'Rejected', rejectionReason: reason }
          : u
      );
      localStorage.setItem('inocare_registered_users', JSON.stringify(updated));
    } catch {}

    // Update inocare_admin_labs
    try {
      const storedLabs = JSON.parse(localStorage.getItem('inocare_admin_labs') || '[]');
      const updatedLabs = storedLabs.map((l) =>
        l.id === id ? { ...l, approvalStatus: 'Rejected', status: 'Inactive', rejectionReason: reason } : l
      );
      localStorage.setItem('inocare_admin_labs', JSON.stringify(updatedLabs));
    } catch {}

    try {
      window.dispatchEvent(new Event('inocare_labs_updated'));
    } catch {}
  };

  const deleteLab = (id) => {
    const lab = labs.find((l) => l.id === id);
    const nextLabs = labs.filter((l) => l.id !== id);
    setLabs(nextLabs);
    addAuditLog('Deleted Diagnostic Center', lab ? lab.name : id);

    try {
      localStorage.setItem('inocare_admin_labs', JSON.stringify(nextLabs));
    } catch {}

    const labEmail = (lab?.email || lab?.adminEmail || '').toLowerCase();
    removeRegisteredUserEntries(
      (u) =>
        (u.role === 'lab_admin' || u.role === 'lab') &&
        (u.id === id ||
          u.labId === id ||
          (lab?.labUserId && u.id === lab.labUserId) ||
          (u.email && labEmail && u.email.toLowerCase() === labEmail))
    );
  };

  const addLabTest = (testData) => {
    const newTest = {
      ...testData,
      id: `test-${Date.now().toString().slice(-4)}`,
      status: 'Active',
    };
    setLabTests((prev) => [newTest, ...prev]);
    addAuditLog('Added Lab Test Catalog Entry', newTest.testName);
    return newTest;
  };

  const updateLabTest = (id, fields) => {
    setLabTests((prev) => prev.map((t) => (t.id === id ? { ...t, ...fields } : t)));
    addAuditLog('Updated Diagnostic Test Price/TAT', fields.testName || id);
  };

  const deleteLabTest = (id) => {
    const t = labTests.find((item) => item.id === id);
    setLabTests((prev) => prev.filter((item) => item.id !== id));
    addAuditLog('Removed Lab Test', t ? t.testName : id);
  };

  // CRUD for Pharmacy & Medicines
  const addPharmacy = (data) => {
    const isApproved = data.approvalStatus === 'Approved';
    const newPharma = {
      ...data,
      id: `pharma-${Date.now().toString().slice(-4)}`,
      approvalStatus: data.approvalStatus || 'Pending Verification',
      status: isApproved ? 'Active' : (data.approvalStatus === 'Rejected' ? 'Inactive' : 'Pending'),
      inventorySKUs: Number(data.inventorySKUs || 0),
      registeredDate: data.registeredDate || new Date().toISOString().split('T')[0],
      verifiedDate: isApproved ? new Date().toISOString().split('T')[0] : null,
      coldChainCertified: data.coldChainCertified ?? true,
      isHospitalAffiliated: data.isHospitalAffiliated ?? false,
      rejectionReason: data.rejectionReason || '',
    };
    setPharmacies((prev) => [newPharma, ...prev]);
    addAuditLog('Registered New Pharmacy Partner', newPharma.name);
    try {
      const delSaved = JSON.parse(localStorage.getItem('inocare_deleted_pharmacy_keys') || '[]');
      const lowerEmail = (newPharma.email || '').toLowerCase();
      const cleanedDel = delSaved.filter(
        (k) => k !== newPharma.id && (!lowerEmail || String(k).toLowerCase() !== lowerEmail)
      );
      localStorage.setItem('inocare_deleted_pharmacy_keys', JSON.stringify(cleanedDel));
    } catch {}
    return newPharma;
  };

  const updatePharmacy = (id, fields) => {
    setPharmacies((prev) => prev.map((p) => (p.id === id ? { ...p, ...fields } : p)));
    addAuditLog('Updated Pharmacy Details', fields.name || id);
  };

  const approvePharmacy = (id) => {
    const targetId = typeof id === 'object' ? id?.id : id;
    const verifiedDate = new Date().toISOString().split('T')[0];
    let matchedPharma = null;

    setPharmacies((prev) => {
      const nextPharmacies = prev.map((item) => {
        if (item.id === targetId) {
          matchedPharma = item;
          return {
            ...item,
            approvalStatus: 'Approved',
            status: 'Active',
            verifiedDate,
            rejectionReason: '',
          };
        }
        return item;
      });
      try {
        localStorage.setItem('inocare_admin_pharmacies', JSON.stringify(nextPharmacies));
      } catch {}
      return nextPharmacies;
    });

    const p = matchedPharma || pharmacies.find((item) => item.id === targetId);
    addAuditLog('Approved Retail Pharmacy License', p ? p.name : targetId);

    // Sync approval back to registered users so pharmacy can log in
    try {
      const users = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const updated = users.map((u) =>
        (u.role === 'pharmacy_admin' || u.role === 'pharmacy') &&
        ((u.email && p?.email && u.email.toLowerCase() === p.email.toLowerCase()) ||
          u.pharmacyId === targetId ||
          (p?.pharmacyUserId && u.id === p.pharmacyUserId) ||
          u.id === targetId)
          ? { ...u, approvalStatus: 'Approved', accountStatus: 'Active', status: 'Active' }
          : u
      );
      localStorage.setItem('inocare_registered_users', JSON.stringify(updated));
    } catch {}
  };

  const rejectPharmacy = (id, reason = 'Application credentials failed verification standards.') => {
    const targetId = typeof id === 'object' ? id?.id : id;
    const verifiedDate = new Date().toISOString().split('T')[0];
    let matchedPharma = null;

    setPharmacies((prev) => {
      const nextPharmacies = prev.map((item) => {
        if (item.id === targetId) {
          matchedPharma = item;
          return {
            ...item,
            approvalStatus: 'Rejected',
            status: 'Inactive',
            verifiedDate,
            rejectionReason: reason,
          };
        }
        return item;
      });
      try {
        localStorage.setItem('inocare_admin_pharmacies', JSON.stringify(nextPharmacies));
      } catch {}
      return nextPharmacies;
    });

    const p = matchedPharma || pharmacies.find((item) => item.id === targetId);
    addAuditLog('Rejected Pharmacy Application', `${p ? p.name : targetId} (Reason: ${reason})`);

    // Sync rejection back to registered users
    try {
      const users = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
      const updated = users.map((u) =>
        (u.role === 'pharmacy_admin' || u.role === 'pharmacy') &&
        ((u.email && p?.email && u.email.toLowerCase() === p.email.toLowerCase()) ||
          u.pharmacyId === targetId ||
          (p?.pharmacyUserId && u.id === p.pharmacyUserId) ||
          u.id === targetId)
          ? { ...u, approvalStatus: 'Rejected', accountStatus: 'Rejected', status: 'Rejected', rejectionReason: reason }
          : u
      );
      localStorage.setItem('inocare_registered_users', JSON.stringify(updated));
    } catch {}
  };

  const deletePharmacy = (id) => {
    const p = pharmacies.find((item) => item.id === id);
    const nextPharmacies = pharmacies.filter((item) => item.id !== id);
    setPharmacies(nextPharmacies);
    addAuditLog('Removed Pharmacy Partner', p ? p.name : id);

    try {
      const delSaved = JSON.parse(localStorage.getItem('inocare_deleted_pharmacy_keys') || '[]');
      const keysToAdd = [id, p?.pharmacyUserId, p?.email ? p.email.toLowerCase() : null].filter(Boolean);
      const mergedKeys = Array.from(new Set([...delSaved, ...keysToAdd]));
      localStorage.setItem('inocare_deleted_pharmacy_keys', JSON.stringify(mergedKeys));
    } catch {}

    try {
      localStorage.setItem('inocare_admin_pharmacies', JSON.stringify(nextPharmacies));
    } catch {}

    const pharmaEmail = (p?.email || p?.adminEmail || '').toLowerCase();
    removeRegisteredUserEntries(
      (u) =>
        (u.role === 'pharmacy_admin' || u.role === 'pharmacy') &&
        ((u.email && pharmaEmail && u.email.toLowerCase() === pharmaEmail) ||
          u.pharmacyId === id ||
          (p?.pharmacyUserId && u.id === p.pharmacyUserId) ||
          u.id === id ||
          (p?.name && u.pharmacyName === p.name && p?.phone && u.phone === p.phone))
    );
  };

  const addMedicine = (data) => {
    const stock = Number(data.stockCount ?? data.stockQuantity ?? 0);
    const reorder = Number(data.reorderLevel || 50);
    const price = Number(data.unitPrice ?? data.price ?? 0);
    const newMed = {
      ...data,
      id: `med-${Date.now().toString().slice(-4)}`,
      stockCount: stock,
      stockQuantity: stock,
      reorderLevel: reorder,
      unitPrice: price,
      price: price,
      status: stock > 0 ? (stock <= reorder ? 'Low Stock' : 'In Stock') : 'Out of Stock',
    };
    setMedicines((prev) => [newMed, ...prev]);
    addAuditLog('Added New Medicine to Formulary', newMed.name);
    return newMed;
  };

  const updateMedicine = (id, fields) => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m, ...fields };
          let stock = Number(updated.stockCount ?? updated.stockQuantity ?? 0);
          const reorder = Number(updated.reorderLevel || 50);
          const price = Number(updated.unitPrice ?? updated.price ?? 0);

          if (fields.status === 'Out of Stock' && fields.stockCount === undefined && fields.stockQuantity === undefined) {
            stock = 0;
          } else if (fields.status === 'In Stock' && stock === 0 && fields.stockCount === undefined) {
            stock = Math.max(100, reorder * 2);
          }

          updated.stockCount = stock;
          updated.stockQuantity = stock;
          updated.reorderLevel = reorder;
          updated.unitPrice = price;
          updated.price = price;
          updated.status = fields.status || (stock > 0 ? (stock <= reorder ? 'Low Stock' : 'In Stock') : 'Out of Stock');
          return updated;
        }
        return m;
      })
    );
    addAuditLog('Updated Medicine Formulary', fields.name || id);
  };

  const adjustMedicineStock = (id, quantity, type = 'add', reason = 'Routine Stock Adjustment') => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const current = Number(m.stockCount ?? m.stockQuantity ?? 0);
          const delta = Number(quantity);
          let newStock = current;
          if (type === 'add') {
            newStock = current + delta;
          } else if (type === 'subtract') {
            newStock = Math.max(0, current - delta);
          } else if (type === 'set') {
            newStock = Math.max(0, delta);
          }
          const reorder = Number(m.reorderLevel || 50);
          const status = newStock > 0 ? (newStock <= reorder ? 'Low Stock' : 'In Stock') : 'Out of Stock';
          return {
            ...m,
            stockCount: newStock,
            stockQuantity: newStock,
            status,
          };
        }
        return m;
      })
    );
    const m = medicines.find((item) => item.id === id);
    addAuditLog('Adjusted Medicine Stock', `${m ? m.name : id} (${type}: ${quantity}, reason: ${reason})`);
  };

  const deleteMedicine = (id) => {
    const m = medicines.find((item) => item.id === id);
    setMedicines((prev) => prev.filter((item) => item.id !== id));
    addAuditLog('Deleted Medicine from Inventory', m ? m.name : id);
  };

  // Medicine Category Handlers
  const addMedicineCategory = (data) => {
    const newCat = {
      ...data,
      id: `cat-med-${Date.now().toString().slice(-4)}`,
      status: data.status || 'Active',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setMedicineCategories((prev) => [newCat, ...prev]);
    addAuditLog('Created Medicine Category', newCat.name);
    return newCat;
  };

  const updateMedicineCategory = (id, fields) => {
    setMedicineCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...fields } : c))
    );
    addAuditLog('Updated Medicine Category', fields.name || id);
  };

  const deleteMedicineCategory = (id) => {
    const c = medicineCategories.find((item) => item.id === id);
    setMedicineCategories((prev) => prev.filter((item) => item.id !== id));
    addAuditLog('Deleted Medicine Category', c ? c.name : id);
  };

  // Pharmacy Orders Handlers
  const addPharmacyOrder = (data) => {
    const newOrder = {
      ...data,
      id: `rxo-${Date.now().toString().slice(-4)}`,
      orderNumber: data.orderNumber || `RX-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      orderDate: new Date().toLocaleString(),
      status: data.status || 'Processing',
      paymentStatus: data.paymentStatus || 'Pending',
    };
    setPharmacyOrders((prev) => [newOrder, ...prev]);
    addAuditLog('Placed Pharmacy Order', newOrder.orderNumber);
    return newOrder;
  };

  const updatePharmacyOrderStatus = (id, status, notes = '') => {
    setPharmacyOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status, notes: notes || o.notes } : o))
    );
    const ord = pharmacyOrders.find((o) => o.id === id);
    addAuditLog(`Updated Pharmacy Order Status to ${status}`, ord ? ord.orderNumber : id);
  };

  // Helper to propagate appointment changes to Patient/Doctor/Hospital localStorage stores
  const propagateAppointmentToPortals = (id, updater) => {
    const keys = ['inocare_appointments', 'inocare_doctor_appointments', 'inocare_hosp_appointments'];
    keys.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const list = JSON.parse(raw);
        if (!Array.isArray(list)) return;
        const updated = updater(list);
        localStorage.setItem(key, JSON.stringify(updated));
      } catch {}
    });
  };

  // Appointment Actions
  const updateAppointmentStatus = (id, status, note = '') => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status, ...(note ? { adminNote: note } : {}) } : apt))
    );
    propagateAppointmentToPortals(id, (list) =>
      list.map((apt) => (apt.id === id ? { ...apt, status } : apt))
    );
    const apt = appointments.find((a) => a.id === id);
    addAuditLog(`Updated Appointment Status to ${status}`, `${apt ? apt.doctorName : id} for ${apt ? apt.patientName : ''}`);
  };

  const addAppointment = (appointmentData) => {
    const newApt = {
      ...appointmentData,
      id: `apt-${Date.now().toString().slice(-4)}`,
      status: appointmentData.status || 'Confirmed',
      paymentStatus: appointmentData.paymentStatus || 'Paid',
      createdDate: new Date().toISOString().split('T')[0],
      hasIssue: false,
    };
    setAppointments((prev) => [newApt, ...prev]);
    addAuditLog('Scheduled New Appointment', `${newApt.id} - ${newApt.patientName} with ${newApt.doctorName}`);
    pushAdminNotification({
      title: 'New Appointment Scheduled',
      message: `${newApt.patientName || 'Patient'} booked with ${newApt.doctorName || 'Specialist'} (${newApt.date || 'Upcoming'}).`,
      type: 'appointment',
      link: '/superadmin/appointments',
    });
    return newApt;
  };

  const updateAppointment = (id, fields) => {
    setAppointments((prev) => prev.map((apt) => (apt.id === id ? { ...apt, ...fields } : apt)));
    propagateAppointmentToPortals(id, (list) =>
      list.map((apt) => (apt.id === id ? { ...apt, ...fields } : apt))
    );
    const apt = appointments.find((a) => a.id === id);
    addAuditLog('Updated Appointment Details', apt ? `${apt.id} - ${apt.patientName}` : id);
  };

  const deleteAppointment = (id) => {
    const apt = appointments.find((a) => a.id === id);
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    propagateAppointmentToPortals(id, (list) => list.filter((a) => a.id !== id));
    addAuditLog('Cancelled & Removed Appointment', apt ? apt.id : id);
  };

  // Emergency & Trauma Coordination Handlers
  const createEmergencyRequest = (emergencyData) => {
    const newEmergency = {
      id: 'EMG-' + Math.floor(1000 + Math.random() * 9000),
      patientName: emergencyData.patientName || 'Emergency Caller',
      patientPhone: emergencyData.patientPhone || '+91 98000 11222',
      contactNumber: emergencyData.patientPhone || '+91 98000 11222',
      location: emergencyData.location || 'FC Road, Pune',
      patientLocation: emergencyData.location || 'FC Road, Pune',
      emergencyType: emergencyData.emergencyType || 'Cardiac Arrest / Trauma',
      assignedHospital: emergencyData.assignedHospital || 'INOCARE Central Medical Pavilion',
      ambulanceId: emergencyData.ambulanceId || null,
      ambulanceNumber: emergencyData.ambulanceNumber || 'MH-12-EM-9921',
      driverName: emergencyData.driverName || 'Ramesh Shinde',
      requestTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Active',
      emergencyStatus: 'Active',
      createdAt: new Date().toISOString(),
    };
    setEmergencies((prev) => [newEmergency, ...prev]);
    addAuditLog('Logged Emergency SOS Request', `${newEmergency.id} - ${newEmergency.patientName}`);
    pushAdminNotification({
      title: 'New Emergency SOS Request',
      message: `${newEmergency.patientName} (${newEmergency.emergencyType}) at ${newEmergency.location}.`,
      type: 'emergency',
      link: '/superadmin/emergency',
    });
    return newEmergency;
  };

  const assignAmbulanceToEmergency = (emergencyId, ambulanceId) => {
    const amb = ambulances.find((a) => a.id === ambulanceId);
    setEmergencies((prev) =>
      prev.map((e) =>
        e.id === emergencyId
          ? {
              ...e,
              ambulanceId: ambulanceId,
              ambulanceNumber: amb?.number || e.ambulanceNumber || 'MH-12-AM-4421',
              driverName: amb?.driverName || e.driverName || 'Santosh Mane',
              status: 'Assigned',
              emergencyStatus: 'Assigned',
            }
          : e
      )
    );
    setAmbulances((prev) =>
      prev.map((a) => (a.id === ambulanceId ? { ...a, status: 'On Route' } : a))
    );
    addAuditLog('Dispatched Ambulance to Emergency', `${emergencyId} -> ${ambulanceId}`);
  };

  const updateEmergencyStatus = (emergencyId, newStatus) => {
    setEmergencies((prev) =>
      prev.map((e) =>
        e.id === emergencyId
          ? {
              ...e,
              status: newStatus,
              emergencyStatus: newStatus,
              completedAt: newStatus === 'Completed' ? new Date().toISOString() : e.completedAt,
            }
          : e
      )
    );
    addAuditLog('Updated Emergency Status', `${emergencyId} -> ${newStatus}`);
  };

  // Payment & Transaction Handlers
  const addPayment = (paymentData) => {
    const newPay = {
      ...paymentData,
      id: `pay-${Date.now().toString().slice(-4)}`,
      transactionId: paymentData.transactionId || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      invoiceNumber: paymentData.invoiceNumber || `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: paymentData.date || new Date().toISOString().split('T')[0],
      time: paymentData.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      amount: Number(paymentData.amount) || 0,
      status: paymentData.status || 'Paid',
      gateway: paymentData.gateway || 'Stripe',
      method: paymentData.method || 'Credit Card •••• 4242',
      receiptId: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
      settlementStatus: paymentData.status === 'Paid' ? 'Settled' : paymentData.status === 'Failed' ? 'Failed' : 'Processing',
      currency: 'USD',
    };
    setPayments((prev) => [newPay, ...prev]);
    addAuditLog('Created Payment Transaction', `${newPay.transactionId} ($${newPay.amount}) for ${newPay.patientName || 'Patient'}`);
    pushAdminNotification({
      title: 'New Payment Transaction',
      message: `${newPay.patientName || 'Patient'} payment ${newPay.transactionId} (${newPay.status}) - $${newPay.amount}.`,
      type: 'payment',
      link: '/superadmin/payments',
    });
    return newPay;
  };

  const updatePaymentStatus = (paymentId, newStatus, failureReason = '') => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id === paymentId) {
          const settlementStatus = newStatus === 'Paid' ? 'Settled' : newStatus === 'Failed' ? 'Failed' : 'Processing';
          return {
            ...p,
            status: newStatus,
            settlementStatus,
            failureReason: failureReason || (newStatus === 'Failed' ? 'Gateway processing timeout' : undefined),
          };
        }
        return p;
      })
    );
    const p = payments.find((item) => item.id === paymentId);
    addAuditLog(`Updated Payment Status to ${newStatus}`, p ? p.transactionId : paymentId);
  };

  const processRefund = (paymentId, refundDetails = {}) => {
    const refundAmount = Number(refundDetails.amount) || 0;
    const reason = refundDetails.reason || 'Patient cancellation';
    const method = refundDetails.method || 'Original Payment Source';
    const refundId = `RFD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const refundDate = new Date().toISOString().split('T')[0];

    setPayments((prev) =>
      prev.map((p) => {
        if (p.id === paymentId) {
          const totalAmount = Number(p.amount) || 0;
          const finalRefundAmount = refundAmount > 0 ? refundAmount : totalAmount;
          return {
            ...p,
            status: 'Refunded',
            settlementStatus: 'Reversed',
            refundId,
            refundAmount: finalRefundAmount,
            refundDate,
            refundReason: reason,
            refundMethod: method,
            refundApprovedBy: refundDetails.approvedBy || 'Super Admin',
            refundStatus: 'Completed',
            notes: refundDetails.notes || `Refund of $${finalRefundAmount.toFixed(2)} processed to ${method}.`,
          };
        }
        return p;
      })
    );
    const p = payments.find((item) => item.id === paymentId);
    addAuditLog('Processed Transaction Refund', `${p ? p.transactionId : paymentId} ($${refundAmount || (p ? p.amount : '')})`);
  };

  const refundPayment = (paymentId, reason = 'Patient cancellation') => {
    processRefund(paymentId, { reason });
  };

  // ==========================================
  // CMS Content Operations (Synchronized)
  // ==========================================

  // --- Health Articles ---
  const addCmsArticle = (article) => {
    const rawSlug = article.slug || slugify(article.title);
    const finalSlug = ensureUniqueSlug(rawSlug, cmsArticles);
    const newArt = {
      ...article,
      id: `art-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      publishedDate: article.publishedDate || new Date().toISOString().split('T')[0],
      status: article.status || 'Published',
      views: article.views || 0,
      tags: typeof article.tags === 'string' ? article.tags.split(',').map((t) => t.trim()) : article.tags || [],
    };
    setCmsArticles((prev) => [newArt, ...prev]);
    addAuditLog('Published New Healthcare Article', newArt.title);
    return newArt;
  };

  const updateCmsArticle = (id, fields) => {
    setCmsArticles((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const updated = { ...a, ...fields };
          if (fields.title && !fields.slug) {
            updated.slug = ensureUniqueSlug(slugify(fields.title), prev, id);
          }
          return updated;
        }
        return a;
      })
    );
    addAuditLog('Updated CMS Article', fields.title || id);
  };

  const toggleCmsPublish = (id) => {
    setCmsArticles((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const nextStatus = a.status === 'Published' ? 'Unpublished' : 'Published';
          return { ...a, status: nextStatus };
        }
        return a;
      })
    );
    const art = cmsArticles.find((a) => a.id === id);
    addAuditLog('Toggled Article Publication Status', art ? art.title : id);
  };

  const deleteCmsArticle = (id) => {
    const art = cmsArticles.find((a) => a.id === id);
    setCmsArticles((prev) => prev.filter((a) => a.id !== id));
    addAuditLog('Deleted CMS Article', art ? art.title : id);
  };

  // --- Health Blogs ---
  const addCmsBlog = (blog) => {
    const rawSlug = blog.slug || slugify(blog.title);
    const finalSlug = ensureUniqueSlug(rawSlug, cmsBlogs);
    const newBlog = {
      ...blog,
      id: `blog-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      publishedDate: blog.publishedDate || new Date().toISOString().split('T')[0],
      status: blog.status || 'Published',
      views: 0,
      likes: 0,
      commentsCount: 0,
      tags: typeof blog.tags === 'string' ? blog.tags.split(',').map((t) => t.trim()) : blog.tags || [],
    };
    setCmsBlogs((prev) => [newBlog, ...prev]);
    addAuditLog('Published New Health Blog', newBlog.title);
    return newBlog;
  };

  const updateCmsBlog = (id, fields) => {
    setCmsBlogs((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const updated = { ...b, ...fields };
          if (fields.title && !fields.slug) {
            updated.slug = ensureUniqueSlug(slugify(fields.title), prev, id);
          }
          return updated;
        }
        return b;
      })
    );
    addAuditLog('Updated Health Blog', fields.title || id);
  };

  const toggleBlogPublish = (id) => {
    setCmsBlogs((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const nextStatus = b.status === 'Published' ? 'Unpublished' : 'Published';
          return { ...b, status: nextStatus };
        }
        return b;
      })
    );
    const blog = cmsBlogs.find((b) => b.id === id);
    addAuditLog('Toggled Blog Publication Status', blog ? blog.title : id);
  };

  const deleteCmsBlog = (id) => {
    const blog = cmsBlogs.find((b) => b.id === id);
    setCmsBlogs((prev) => prev.filter((b) => b.id !== id));
    addAuditLog('Deleted Health Blog', blog ? blog.title : id);
  };

  // --- Disease Information ---
  const addCmsDisease = (disease) => {
    const rawSlug = disease.slug || slugify(disease.name);
    const finalSlug = ensureUniqueSlug(rawSlug, cmsDiseases);
    const newDisease = {
      ...disease,
      id: `dis-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      status: disease.status || 'Published',
      views: 0,
      symptoms: Array.isArray(disease.symptoms) ? disease.symptoms : (disease.symptoms || '').split('\n').filter(Boolean),
      causes: Array.isArray(disease.causes) ? disease.causes : (disease.causes || '').split('\n').filter(Boolean),
      riskFactors: Array.isArray(disease.riskFactors) ? disease.riskFactors : (disease.riskFactors || '').split('\n').filter(Boolean),
      prevention: Array.isArray(disease.prevention) ? disease.prevention : (disease.prevention || '').split('\n').filter(Boolean),
      relatedTreatmentIds: disease.relatedTreatmentIds || [],
      relatedArticleIds: disease.relatedArticleIds || [],
    };
    setCmsDiseases((prev) => [newDisease, ...prev]);
    addAuditLog('Added Disease Information Profile', newDisease.name);
    return newDisease;
  };

  const updateCmsDisease = (id, fields) => {
    setCmsDiseases((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const updated = { ...d, ...fields };
          if (fields.name && !fields.slug) {
            updated.slug = ensureUniqueSlug(slugify(fields.name), prev, id);
          }
          return updated;
        }
        return d;
      })
    );
    addAuditLog('Updated Disease Information', fields.name || id);
  };

  const toggleDiseasePublish = (id) => {
    setCmsDiseases((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const nextStatus = d.status === 'Published' ? 'Unpublished' : 'Published';
          return { ...d, status: nextStatus };
        }
        return d;
      })
    );
    const dis = cmsDiseases.find((d) => d.id === id);
    addAuditLog('Toggled Disease Publication Status', dis ? dis.name : id);
  };

  const deleteCmsDisease = (id) => {
    const dis = cmsDiseases.find((d) => d.id === id);
    setCmsDiseases((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('Deleted Disease Profile', dis ? dis.name : id);
  };

  // --- Treatment Information ---
  const addCmsTreatment = (treatment) => {
    const rawSlug = treatment.slug || slugify(treatment.title);
    const finalSlug = ensureUniqueSlug(rawSlug, cmsTreatments);
    const newTreat = {
      ...treatment,
      id: `treat-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      status: treatment.status || 'Published',
      views: 0,
      isMedicalApproved: treatment.isMedicalApproved || false,
      reviewedBy: treatment.reviewedBy || '',
      reviewDate: treatment.reviewDate || '',
      treatmentOptions: Array.isArray(treatment.treatmentOptions) ? treatment.treatmentOptions : (treatment.treatmentOptions || '').split('\n').filter(Boolean),
      precautions: Array.isArray(treatment.precautions) ? treatment.precautions : (treatment.precautions || '').split('\n').filter(Boolean),
      relatedArticleIds: treatment.relatedArticleIds || [],
    };
    setCmsTreatments((prev) => [newTreat, ...prev]);
    addAuditLog('Added Treatment Protocol', newTreat.title);
    return newTreat;
  };

  const updateCmsTreatment = (id, fields) => {
    setCmsTreatments((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updated = { ...t, ...fields };
          if (fields.title && !fields.slug) {
            updated.slug = ensureUniqueSlug(slugify(fields.title), prev, id);
          }
          return updated;
        }
        return t;
      })
    );
    addAuditLog('Updated Treatment Protocol', fields.title || id);
  };

  const toggleTreatmentPublish = (id) => {
    setCmsTreatments((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextStatus = t.status === 'Published' ? 'Unpublished' : 'Published';
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
    const treat = cmsTreatments.find((t) => t.id === id);
    addAuditLog('Toggled Treatment Publication Status', treat ? treat.title : id);
  };

  const approveTreatmentMedicalReview = (id, doctorName = 'Dr. Sarah Jenkins, MD') => {
    const today = new Date().toISOString().split('T')[0];
    setCmsTreatments((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              isMedicalApproved: true,
              reviewedBy: doctorName,
              reviewDate: today,
              status: 'Published',
            }
          : t
      )
    );
    addAuditLog('Approved Treatment Protocol by Medical Board', `${id} by ${doctorName}`);
  };

  const deleteCmsTreatment = (id) => {
    const treat = cmsTreatments.find((t) => t.id === id);
    setCmsTreatments((prev) => prev.filter((t) => t.id !== id));
    addAuditLog('Deleted Treatment Protocol', treat ? treat.title : id);
  };

  // --- Health Videos ---
  const addCmsVideo = (video) => {
    const rawSlug = video.slug || slugify(video.title);
    const finalSlug = ensureUniqueSlug(rawSlug, cmsVideos);
    const newVid = {
      ...video,
      id: `vid-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      publishedDate: video.publishedDate || new Date().toISOString().split('T')[0],
      status: video.status || 'Published',
      views: 0,
      tags: typeof video.tags === 'string' ? video.tags.split(',').map((t) => t.trim()) : video.tags || [],
    };
    setCmsVideos((prev) => [newVid, ...prev]);
    addAuditLog('Uploaded Health Video Lecture', newVid.title);
    return newVid;
  };

  const updateCmsVideo = (id, fields) => {
    setCmsVideos((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const updated = { ...v, ...fields };
          if (fields.title && !fields.slug) {
            updated.slug = ensureUniqueSlug(slugify(fields.title), prev, id);
          }
          return updated;
        }
        return v;
      })
    );
    addAuditLog('Updated Health Video', fields.title || id);
  };

  const toggleVideoPublish = (id) => {
    setCmsVideos((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const nextStatus = v.status === 'Published' ? 'Unpublished' : 'Published';
          return { ...v, status: nextStatus };
        }
        return v;
      })
    );
    const vid = cmsVideos.find((v) => v.id === id);
    addAuditLog('Toggled Video Publication Status', vid ? vid.title : id);
  };

  const deleteCmsVideo = (id) => {
    const vid = cmsVideos.find((v) => v.id === id);
    setCmsVideos((prev) => prev.filter((v) => v.id !== id));
    addAuditLog('Deleted Health Video', vid ? vid.title : id);
  };

  // --- Categories Management ---
  const addCmsCategory = (cat) => {
    const rawSlug = cat.slug || slugify(cat.name);
    const finalSlug = ensureUniqueSlug(rawSlug, cmsCategories);
    const newCat = {
      ...cat,
      id: `cat-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      itemCount: 0,
    };
    setCmsCategories((prev) => [...prev, newCat]);
    addAuditLog('Created CMS Category', newCat.name);
    return newCat;
  };

  const updateCmsCategory = (id, fields) => {
    setCmsCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...fields } : c)));
    addAuditLog('Updated CMS Category', fields.name || id);
  };

  const deleteCmsCategory = (id) => {
    const cat = cmsCategories.find((c) => c.id === id);
    setCmsCategories((prev) => prev.filter((c) => c.id !== id));
    addAuditLog('Deleted CMS Category', cat ? cat.name : id);
  };

  // --- Media Library ---
  const addCmsMedia = (mediaItem) => {
    const newMedia = {
      ...mediaItem,
      id: `med-${Date.now().toString().slice(-4)}`,
      uploadedAt: new Date().toISOString().split('T')[0],
      usedIn: mediaItem.usedIn || 'Media Library',
    };
    setCmsMedia((prev) => [newMedia, ...prev]);
    addAuditLog('Uploaded Media File', newMedia.name);
    return newMedia;
  };

  const deleteCmsMedia = (id) => {
    const med = cmsMedia.find((m) => m.id === id);
    setCmsMedia((prev) => prev.filter((m) => m.id !== id));
    addAuditLog('Deleted Media Asset', med ? med.name : id);
  };

  // Push & Manage Admin Notifications
  const pushAdminNotification = ({ title, message, type = 'system', link = '/superadmin/dashboard' }) => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      message,
      time: 'Just now',
      date: new Date().toLocaleString(),
      type,
      link,
      read: false,
    };
    setSystemNotifications((prev) => {
      const updated = [newNotif, ...prev];
      try {
        localStorage.setItem('inocare_admin_notifications', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    return newNotif;
  };

  const markNotificationRead = (notifId) => {
    setSystemNotifications((prev) => {
      const updated = prev.map((n) => (n.id === notifId ? { ...n, read: true } : n));
      try {
        localStorage.setItem('inocare_admin_notifications', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const markAllNotificationsRead = () => {
    setSystemNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem('inocare_admin_notifications', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Broadcast Notifications
  const sendBroadcastNotification = (notificationData) => {
    const newNotif = {
      ...notificationData,
      id: `sys-notif-${Date.now().toString().slice(-4)}`,
      sentBy: adminUser ? `${adminUser.fullName} (${adminUser.roleLabel})` : 'Super Admin',
      sentDate: new Date().toLocaleString(),
      status: 'Delivered',
    };
    setSystemNotifications((prev) => [newNotif, ...prev]);
    addAuditLog('Dispatched Broadcast Notification', newNotif.title);
    return newNotif;
  };

  // Roles & Permissions Matrix Updater
  const updateRolePermissions = (roleCode, moduleName, permissionKey, value) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.code === roleCode) {
          return {
            ...r,
            permissions: {
              ...r.permissions,
              [moduleName]: {
                ...r.permissions[moduleName],
                [permissionKey]: value,
              },
            },
          };
        }
        return r;
      })
    );
    addAuditLog('Modified RBAC Permissions Matrix', `${roleCode} -> ${moduleName}.${permissionKey} = ${value}`);
  };

  // System Settings Updater
  const updateSystemSettings = (category, updatedFields) => {
    setSystemSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        ...updatedFields,
      },
    }));
    addAuditLog('Updated System Configuration', `Category: ${category}`);
  };

  // Inquiries Actions
  const departmentMap = {
    general: 'General Healthcare Inquiry',
    appointment: 'Doctor Appointment Booking',
    diagnostic: 'Diagnostic Lab & Pathology Reports',
    insurance: 'Insurance Pre-Auth & Billing',
    feedback: 'Feedback & Patient Experience',
  };

  const addInquiry = (data) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const submittedAt = `${formattedDate} ${formattedTime}`;

    const newInquiry = {
      id: `inq-${Date.now().toString().slice(-4)}`,
      fullName: data.fullName || data.name || 'Anonymous Patient',
      email: data.email || 'patient@example.com',
      phone: data.phone || 'N/A',
      department: data.department || 'general',
      departmentLabel: departmentMap[data.department] || data.department || 'General Healthcare Inquiry',
      message: data.message || '',
      status: 'New',
      submittedAt,
      timestamp: Date.now(),
      responseNote: '',
    };

    setInquiries((prev) => {
      const updated = [newInquiry, ...prev];
      try {
        localStorage.setItem('inocare_admin_inquiries', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    try {
      window.dispatchEvent(new CustomEvent('inocare_inquiry_added', { detail: newInquiry }));
    } catch {}

    // System Notification for Admin
    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'New Patient Contact Inquiry',
      message: `${newInquiry.fullName} sent an inquiry (${newInquiry.departmentLabel}): "${newInquiry.message.slice(0, 60)}..."`,
      time: 'Just now',
      type: 'inquiry',
      read: false,
    };
    setSystemNotifications((prev) => [newNotif, ...prev]);

    addAuditLog('New Contact Inquiry Received', `${newInquiry.fullName} (${newInquiry.email})`);
    return newInquiry;
  };

  const updateInquiryStatus = (inquiryId, newStatus, responseNote = null) => {
    setInquiries((prev) =>
      prev.map((item) =>
        item.id === inquiryId
          ? {
              ...item,
              status: newStatus,
              ...(responseNote !== null ? { responseNote } : {}),
            }
          : item
      )
    );
    const inq = inquiries.find((i) => i.id === inquiryId);
    addAuditLog('Updated Inquiry Status', `${inq ? inq.fullName : inquiryId} -> ${newStatus}`);
  };

  const deleteInquiry = (inquiryId) => {
    setInquiries((prev) => prev.filter((i) => i.id !== inquiryId));
    addAuditLog('Deleted Contact Inquiry', inquiryId);
  };

  // Website Content Management Handlers
  const updateHeroContent = (newFields) => {
    setHeroContent((prev) => {
      const updated = { ...prev, ...newFields };
      try {
        localStorage.setItem('inocare_hero_content', JSON.stringify(updated));
        window.dispatchEvent(new Event('inocare_hero_updated'));
      } catch {}
      return updated;
    });
    addAuditLog('Updated Hero Section Content', 'Website Landing Page');
  };

  const updateAboutContent = (newFields) => {
    setAboutContent((prev) => ({ ...prev, ...newFields }));
    addAuditLog('Updated About Us Page Content', 'About Us Page');
  };

  const updateContactContent = (newFields) => {
    setContactContent((prev) => ({ ...prev, ...newFields }));
    addAuditLog('Updated Contact Page Content', 'Contact Us Page');
  };

  const addLeadershipMember = (member) => {
    const newMember = {
      ...member,
      id: `ldr-${Date.now().toString().slice(-4)}`,
    };
    setAboutContent((prev) => ({
      ...prev,
      leadershipTeam: [...(prev.leadershipTeam || []), newMember],
    }));
    addAuditLog('Added Leadership Member', newMember.name);
    return newMember;
  };

  const updateLeadershipMember = (memberId, fields) => {
    setAboutContent((prev) => ({
      ...prev,
      leadershipTeam: (prev.leadershipTeam || []).map((m) =>
        m.id === memberId ? { ...m, ...fields } : m
      ),
    }));
    addAuditLog('Updated Leadership Member', fields.name || memberId);
  };

  const deleteLeadershipMember = (memberId) => {
    const member = (aboutContent.leadershipTeam || []).find((m) => m.id === memberId);
    setAboutContent((prev) => ({
      ...prev,
      leadershipTeam: (prev.leadershipTeam || []).filter((m) => m.id !== memberId),
    }));
    addAuditLog('Deleted Leadership Member', member ? member.name : memberId);
  };

  const addMilestone = (milestone) => {
    const newMilestone = {
      ...milestone,
      id: `ms-${Date.now().toString().slice(-4)}`,
    };
    setAboutContent((prev) => ({
      ...prev,
      milestones: [...(prev.milestones || []), newMilestone],
    }));
    addAuditLog('Added Milestone', newMilestone.title);
    return newMilestone;
  };

  const updateMilestone = (milestoneId, fields) => {
    setAboutContent((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).map((m) =>
        m.id === milestoneId ? { ...m, ...fields } : m
      ),
    }));
    addAuditLog('Updated Milestone', fields.title || milestoneId);
  };

  const deleteMilestone = (milestoneId) => {
    const ms = (aboutContent.milestones || []).find((m) => m.id === milestoneId);
    setAboutContent((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).filter((m) => m.id !== milestoneId),
    }));
    addAuditLog('Deleted Milestone', ms ? ms.title : milestoneId);
  };

  // Services Management Handlers
  const updateServicesContent = (newFields) => {
    setServicesContent((prev) => ({ ...prev, ...newFields }));
    addAuditLog('Updated Services Page Content', 'Services Page');
  };

  const updateHealthHubConfig = (newFields) => {
    setHealthHubConfig((prev) => ({ ...prev, ...newFields }));
    addAuditLog('Updated Health Hub Sections Config', 'Health Hub Navigation');
  };

  const addService = (serviceData) => {
    const newService = {
      ...serviceData,
      id: `srv-${Date.now().toString().slice(-4)}`,
      iconName: serviceData.iconName || 'Stethoscope',
      color: serviceData.color || '#0D47A1',
      bgColor: serviceData.bgColor || '#EBF3FF',
    };
    setServices((prev) =>
      prev.some((s) => s.id === newService.id) ? prev : [newService, ...prev]
    );
    addAuditLog('Added New Medical Service', newService.name);
    return newService;
  };

  const updateService = (serviceId, fields) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...fields } : s))
    );
    addAuditLog('Updated Medical Service', fields.name || serviceId);
  };

  const deleteService = (serviceId) => {
    const srv = services.find((s) => s.id === serviceId);
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    addAuditLog('Deleted Medical Service', srv ? srv.name : serviceId);
  };

  const resetAdminStatesToEmpty = () => {
    setAdmins((prev) => {
      const rootOnly = prev.filter(isRootSuperAdmin);
      return rootOnly.length > 0 ? rootOnly : [INITIAL_ADMINS[0]];
    });
    setHospitals([]);
    setAdmissions([]);
    setHospitalStaff([]);
    setPatients([]);
    setDoctors([]);
    setLabs([]);
    setLabTests([]);
    setPharmacies([]);
    setMedicines([]);
    setMedicineCategories([]);
    setPharmacyOrders([]);
    setAppointments([]);
    setPayments([]);
    setEmergencies([]);
    setAmbulances([]);
    setCmsCategories([]);
    setCmsArticles([]);
    setCmsBlogs([]);
    setCmsDiseases([]);
    setCmsTreatments([]);
    setCmsVideos([]);
    setCmsMedia([]);
    setSystemNotifications([]);
    setAuditLogs([]);
    setInquiries([]);
  };

  useEffect(() => {
    const handlePurge = () => resetAdminStatesToEmpty();
    window.addEventListener('inocare_admin_data_purged', handlePurge);
    return () => window.removeEventListener('inocare_admin_data_purged', handlePurge);
  }, []);

  const clearAllAdminData = async () => {
    resetAdminStatesToEmpty();
    runDummyDataPurge(true);
    await purgeAllFirestoreDashboardData();
  };

  return (
    <AdminContext.Provider
      value={{
        adminUser,
        isAdminAuthenticated,
        adminLogin,
        adminLogout,
        hasPermission,
        clearAllAdminData,

        // Data Stores
        roles,
        admins,
        hospitals,
        admissions,
        hospitalStaff,
        patients,
        doctors,
        labs,
        labTests,
        pharmacies,
        medicines,
        medicineCategories,
        pharmacyOrders,
        appointments,
        emergencies,
        ambulances,
        payments,
        cmsCategories,
        cmsArticles,
        cmsBlogs,
        cmsDiseases,
        cmsTreatments,
        cmsVideos,
        cmsMedia,
        systemNotifications,
        auditLogs,
        systemSettings,
        inquiries,
        heroContent,
        aboutContent,
        contactContent,
        services,
        servicesContent,
        healthHubConfig,

        // Handlers
        updateHeroContent,
        updateAboutContent,
        updateContactContent,
        updateServicesContent,
        updateHealthHubConfig,
        addLeadershipMember,
        updateLeadershipMember,
        deleteLeadershipMember,
        addMilestone,
        updateMilestone,
        deleteMilestone,
        addService,
        updateService,
        deleteService,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        approveDoctor,
        rejectDoctor,
        toggleDoctorStatus,
        addDoctor,
        updateDoctor,
        deleteDoctor,

        approveHospital,
        rejectHospital,
        updateHospitalStatus,
        addHospital,
        updateHospital,
        deleteHospital,

        // Inpatient Admissions & Discharges
        admitPatient,
        dischargePatient,
        updateAdmission,
        deleteAdmission,

        // Hospital Doctors & Staff Directory
        addHospitalStaff,
        updateHospitalStaff,
        deleteHospitalStaff,

        addPatient,
        updatePatient,
        togglePatientStatus,
        deletePatient,

        // Universal User Management
        updateUserStatus,
        updateUserVerification,
        updateUserProfile,
        deleteUserAccount,

        addAdminAccount,
        updateAdminAccount,
        toggleAdminAccountStatus,
        deleteAdminAccount,

        addLab,
        updateLab,
        approveLab,
        rejectLab,
        deleteLab,
        addLabTest,
        updateLabTest,
        deleteLabTest,

        addPharmacy,
        updatePharmacy,
        approvePharmacy,
        rejectPharmacy,
        deletePharmacy,
        addMedicine,
        updateMedicine,
        adjustMedicineStock,
        deleteMedicine,
        addMedicineCategory,
        updateMedicineCategory,
        deleteMedicineCategory,
        addPharmacyOrder,
        updatePharmacyOrderStatus,

        addAppointment,
        updateAppointmentStatus,
        updateAppointment,
        deleteAppointment,

        createEmergencyRequest,
        assignAmbulanceToEmergency,
        updateEmergencyStatus,

        refundPayment,
        processRefund,
        addPayment,
        updatePaymentStatus,

        addCmsArticle,
        updateCmsArticle,
        toggleCmsPublish,
        deleteCmsArticle,

        addCmsBlog,
        updateCmsBlog,
        toggleBlogPublish,
        deleteCmsBlog,

        addCmsDisease,
        updateCmsDisease,
        toggleDiseasePublish,
        deleteCmsDisease,

        addCmsTreatment,
        updateCmsTreatment,
        toggleTreatmentPublish,
        approveTreatmentMedicalReview,
        deleteCmsTreatment,

        addCmsVideo,
        updateCmsVideo,
        toggleVideoPublish,
        deleteCmsVideo,

        addCmsCategory,
        updateCmsCategory,
        deleteCmsCategory,

        addCmsMedia,
        deleteCmsMedia,

        sendBroadcastNotification,
        pushAdminNotification,
        markNotificationRead,
        markAllNotificationsRead,
        updateRolePermissions,
        updateSystemSettings,
        addAuditLog,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
