import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase';
import { INITIAL_USER } from '../data/mockData';
import { resolveDoctorProfile } from '../doctor/data/doctorMockData';
import {
  saveUserProfileToFirestore,
  fetchUserProfileFromFirestore,
  hydrateAuthenticatedFromFirestore,
} from '../services/firestoreSync';

const AuthContext = createContext(null);

const readAuthUserForCurrentTab = () => {
  try {
    const savedSessionUser = sessionStorage.getItem('inocare_user');
    if (savedSessionUser) return JSON.parse(savedSessionUser);

    const legacyUserValue = localStorage.getItem('inocare_user');
    const legacyToken = localStorage.getItem('inocare_token');
    if (!legacyUserValue || !legacyToken) return null;

    const legacyUser = JSON.parse(legacyUserValue);
    const pathsByRole = {
      patient: ['/dashboard'],
      doctor: ['/doctor'],
      hospital: ['/hospital'],
      hospital_admin: ['/hospital'],
      lab: ['/lab'],
      lab_admin: ['/lab'],
      pharmacy: ['/pharmacy'],
      pharmacy_admin: ['/pharmacy'],
      admin: ['/admin', '/superadmin'],
      superadmin: ['/admin', '/superadmin'],
      super_admin: ['/admin', '/superadmin'],
    };
    const pathname = window.location.pathname;
    const isMatchingDashboard = (pathsByRole[legacyUser?.role] || []).some(
      (path) => pathname === path || pathname.startsWith(`${path}/`)
    );
    if (!isMatchingDashboard) return null;

    sessionStorage.setItem('inocare_user', legacyUserValue);
    sessionStorage.setItem('inocare_token', legacyToken);
    return legacyUser;
  } catch {
    return null;
  }
};

export const getRegisteredUsers = () => {
  try {
    const saved = localStorage.getItem('inocare_registered_users');
    if (saved) return JSON.parse(saved);
  } catch {}
  return [];
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readAuthUserForCurrentTab);

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!sessionStorage.getItem('inocare_token') && !!sessionStorage.getItem('inocare_user');
  });

  const login = async (email, password, role = 'patient', verifiedAccount = null) => {
    if (!email?.trim() || !password) {
      throw new Error('Please enter both Email / Patient ID and Password.');
    }

    const cleanInput = email.trim();
    const lowerEmail = cleanInput.toLowerCase();
    const isAdmin =
      role === 'admin' ||
      role === 'superadmin' ||
      role === 'super_admin';
    const isDoctor = role === 'doctor';
    const isNurse = role === 'nurse' || lowerEmail.includes('nurse');
    const isHospital = role === 'hospital' || role === 'hospital_admin';
    const isLab = role === 'lab' || role === 'lab_admin';
    const isPharmacy = role === 'pharmacy' || role === 'pharmacy_admin';

    let currentUser;

    if (isAdmin) {
      let matchedAdmin = verifiedAccount || null;
      if (!matchedAdmin) {
        try {
          const savedAdmins = localStorage.getItem('inocare_admin_accounts');
          if (savedAdmins) {
            const parsedAdmins = JSON.parse(savedAdmins);
            if (Array.isArray(parsedAdmins)) {
              matchedAdmin = parsedAdmins.find(
                (a) =>
                  a.email?.toLowerCase() === lowerEmail ||
                  a.username?.toLowerCase() === lowerEmail
              );
            }
          }
        } catch {}
      }

      if (matchedAdmin) {
        if (!matchedAdmin.isFirebaseAuth) {
          if (matchedAdmin.status === 'Inactive' || matchedAdmin.status === 'Deactivated' || matchedAdmin.status === 'Suspended') {
            throw new Error('This administrative account has been deactivated. Contact Super Admin.');
          }
          if (matchedAdmin.status === 'Pending') {
            throw new Error('This administrative account is pending activation. Contact Super Admin.');
          }
          const storedPassword = matchedAdmin.password || matchedAdmin.temporaryPassword;
          if (storedPassword) {
            if (storedPassword !== password) {
              throw new Error('Incorrect password for this administrator account.');
            }
          } else if (matchedAdmin.id === 'adm-001' || matchedAdmin.email?.toLowerCase() === 'admin@inocare360.com') {
            if (password !== 'SuperAdmin@2026' && password !== 'Admin@123') {
              throw new Error('Incorrect password for Super Admin account.');
            }
          } else {
            throw new Error('No password saved for this admin account. Please reset its password or re-create it in Admin Management.');
          }
        }
        const resolvedAdminRole =
          matchedAdmin.role === 'super_admin' || role === 'super_admin' || role === 'superadmin'
            ? 'super_admin'
            : 'admin';
        currentUser = {
          id: matchedAdmin.id || 'adm-001',
          fullName: matchedAdmin.fullName || matchedAdmin.name || 'Administrator',
          email: matchedAdmin.email,
          role: resolvedAdminRole,
          title: matchedAdmin.roleLabel || (resolvedAdminRole === 'super_admin' ? 'Super Admin' : 'Administrator'),
          patientId: matchedAdmin.id || 'ADMIN-CORE-360',
          avatar: matchedAdmin.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
          memberSince: matchedAdmin.createdAt || 'Founding Member',
        };
      } else if ((role === 'super_admin' || role === 'superadmin') && cleanInput.includes('@')) {
        const credential = await signInWithEmailAndPassword(auth, cleanInput, password);
        const fbUser = credential.user;
        currentUser = {
          id: `fb-${fbUser.uid}`,
          fullName: fbUser.displayName || cleanInput.split('@')[0] || 'Super Admin',
          email: fbUser.email,
          role: 'super_admin',
          title: 'Super Admin',
          patientId: `fb-${fbUser.uid}`,
          avatar: fbUser.photoURL || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
          memberSince: 'Firebase Super Admin',
        };
      } else {
        throw new Error('No administrator account found with this Email or Username.');
      }
    } else if (isHospital) {
      let hospitalProfile = null;
      let hospPool = [];
      try {
        const saved = localStorage.getItem('inocare_admin_hospitals');
        if (saved) hospPool = JSON.parse(saved);
      } catch {}

      // 1. Search in inocare_admin_hospitals (Source of Truth for Admin approvals)
      hospitalProfile = hospPool.find(
        (h) =>
          h.email?.toLowerCase() === lowerEmail ||
          h.code?.toLowerCase() === lowerEmail ||
          h.id?.toLowerCase() === lowerEmail ||
          h.registrationNumber?.toLowerCase() === lowerEmail ||
          h.name?.toLowerCase() === lowerEmail
      );

      // 2. Search in registered users list
      const registeredList = getRegisteredUsers();
      const matchedHospUser = registeredList.find(
        (u) =>
          (u.email?.toLowerCase() === lowerEmail ||
            u.patientId?.toLowerCase() === lowerEmail ||
            u.code?.toLowerCase() === lowerEmail) &&
          (u.role === 'hospital_admin' || u.role === 'hospital')
      );

      if (!hospitalProfile && matchedHospUser) {
        hospitalProfile = {
          id: matchedHospUser.hospitalId || matchedHospUser.id,
          name: matchedHospUser.hospitalName || matchedHospUser.fullName,
          code: matchedHospUser.code || matchedHospUser.patientId,
          type: matchedHospUser.hospitalType || matchedHospUser.type || 'Multi-Specialty Hospital',
          city: matchedHospUser.city || 'Metro City',
          address: matchedHospUser.address || '',
          phone: matchedHospUser.phone,
          email: matchedHospUser.email,
          password: matchedHospUser.password,
          totalBeds: matchedHospUser.totalBeds || 150,
          availableBeds: matchedHospUser.availableBeds || matchedHospUser.totalBeds || 150,
          emergencyAvailable: matchedHospUser.emergencyAvailable !== false,
          registrationNumber: matchedHospUser.registrationNumber,
          approvalStatus: matchedHospUser.approvalStatus || 'Pending Verification',
          accountStatus: matchedHospUser.accountStatus || 'Pending Verification',
          status: matchedHospUser.status || 'Pending',
          adminName: matchedHospUser.fullName,
        };
      }

      // 3. Fallback for built-in demo admin
      if (!hospitalProfile && lowerEmail === 'hospital.admin@inocare360.com') {
        if (password !== 'Hospital@2026') {
          throw new Error('Incorrect password for this hospital account.');
        }
        hospitalProfile = {
          id: 'hosp-001',
          name: 'INOCARE Central Multi-Specialty Hospital',
          code: 'HOSP-ADM-002',
          type: 'Super-Specialty Tertiary Care Hospital',
          email: 'hospital.admin@inocare360.com',
          phone: '+91 20 2568 9900',
          approvalStatus: 'Approved',
          status: 'Active',
          adminName: 'Elena Rostova',
          totalBeds: 250,
          availableBeds: 45,
        };
      }

      if (!hospitalProfile) {
        throw new Error('NO_ACCOUNT_FOUND: No registered hospital account found. You must register an account first before logging in.');
      }

      // Validate password
      const accountPassword = matchedHospUser?.password || hospitalProfile.password;
      if (accountPassword && accountPassword !== password) {
        throw new Error('Incorrect password for this hospital account. Please verify your password.');
      }

      // Sync latest approval status from hospPool if present
      const poolMatch = hospPool.find(
        (h) =>
          h.id === hospitalProfile.id ||
          h.email?.toLowerCase() === hospitalProfile.email?.toLowerCase() ||
          h.name?.toLowerCase() === hospitalProfile.name?.toLowerCase()
      );
      if (poolMatch) {
        hospitalProfile = { ...hospitalProfile, ...poolMatch };
      }

      // Check verification and approval status
      const isApproved =
        (hospitalProfile.approvalStatus === 'Approved' || matchedHospUser?.approvalStatus === 'Approved') &&
        (hospitalProfile.status === 'Active' || hospitalProfile.status === 'Approved' || !hospitalProfile.status);

      if (hospitalProfile.approvalStatus === 'Rejected' || hospitalProfile.status === 'Rejected') {
        throw new Error(
          `Your hospital registration was rejected by the Super Admin.${
            hospitalProfile.rejectionReason ? ' Reason: ' + hospitalProfile.rejectionReason : ''
          }`
        );
      }

      if (!isApproved) {
        throw new Error(
          'PENDING_APPROVAL: Your hospital registration request has been submitted and is currently PENDING Super Admin approval. Once the administrator reviews your credentials and approves your request, your account will be activated and you will be able to log in to your dashboard.'
        );
      }

      currentUser = {
        ...INITIAL_USER,
        id: hospitalProfile.id || 'hosp-001',
        fullName: hospitalProfile.adminName || matchedHospUser?.fullName || hospitalProfile.name,
        hospitalName: hospitalProfile.name,
        email: hospitalProfile.email || lowerEmail,
        phone: hospitalProfile.phone || matchedHospUser?.phone,
        role: 'hospital_admin',
        title: 'Hospital Medical Administrator',
        department: 'Hospital Administration & Clinical Operations',
        patientId: hospitalProfile.code || matchedHospUser?.patientId || 'HOSP-ADM',
        avatar: hospitalProfile.image || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
        memberSince: hospitalProfile.createdAt
          ? new Date(hospitalProfile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          : 'March 2024',
      };

      // Set active hospital profile so hospital dashboard shows this hospital's data
      const activeHospProfile = {
        id: hospitalProfile.id || 'HOSP-001',
        name: hospitalProfile.name,
        registrationNumber: hospitalProfile.registrationNumber || hospitalProfile.code || 'REG-MH-2026',
        hospitalType: hospitalProfile.type || 'Super-Specialty Tertiary Care Hospital',
        contactNumber: hospitalProfile.phone || '+91 20 2568 9900',
        emergencyHelpline: hospitalProfile.phone || '1800-360-CARE (2273)',
        email: hospitalProfile.email || lowerEmail,
        website: `https://${(hospitalProfile.name || 'hospital').toLowerCase().replace(/[^a-z0-9]/g, '')}.inocare360.com`,
        address: hospitalProfile.address
          ? `${hospitalProfile.address}, ${hospitalProfile.city || ''}`
          : hospitalProfile.city || 'Healthcare Pavilion, Mumbai',
        city: hospitalProfile.city || 'Pune',
        state: hospitalProfile.state || 'Maharashtra',
        establishedYear: hospitalProfile.establishedYear || new Date().getFullYear(),
        accreditation: hospitalProfile.accreditation || 'NABH & NABL Accredited, State Health Certified',
        totalBeds: Number(hospitalProfile.totalBeds) || 150,
        availableBeds: Number(hospitalProfile.availableBeds) || Number(hospitalProfile.totalBeds) || 150,
        icuBeds: Math.round((Number(hospitalProfile.totalBeds) || 150) * 0.2),
        emergencyBeds: Math.round((Number(hospitalProfile.totalBeds) || 150) * 0.1),
        logo: '/src/assets/logo/inocare-logo.svg',
        facilities: {
          emergency24x7: hospitalProfile.emergencyAvailable !== false,
          icuFacility: true,
          ambulanceService: true,
          pharmacyOnSite: true,
          laboratoryOnSite: true,
          bloodBank: true,
          radiologyImaging: true,
          cafeteria: true,
          parkingSpace: true,
        },
      };
      try {
        localStorage.setItem('inocare_hosp_profile', JSON.stringify(activeHospProfile));
      } catch {}
    } else if (isLab) {
      const registeredList = getRegisteredUsers();
      const matchedLab = registeredList.find(
        (u) =>
          (u.email?.toLowerCase() === lowerEmail || u.patientId?.toLowerCase() === lowerEmail) &&
          (u.role === 'lab_admin' || u.role === 'lab')
      );
      if (matchedLab) {
        if (matchedLab.password && matchedLab.password !== password) {
          throw new Error('Incorrect password for this diagnostic laboratory account.');
        }

        // Check approval status from admin labs pool or registered record
        let labApproved = false;
        let approvedLabRecord = null;
        try {
          const labPool = JSON.parse(localStorage.getItem('inocare_admin_labs') || '[]');
          approvedLabRecord = labPool.find(
            (l) =>
              l.email?.toLowerCase() === lowerEmail ||
              l.labUserId === matchedLab.id ||
              l.id === matchedLab.labId ||
              l.id === matchedLab.id
          );
          if (approvedLabRecord) {
            const status = (approvedLabRecord.approvalStatus || '').toLowerCase();
            labApproved = status === 'approved' || status === 'verified';
          } else {
            const userStatus = (matchedLab.approvalStatus || '').toLowerCase();
            labApproved = userStatus === 'approved' || userStatus === 'verified';
          }
        } catch {
          const userStatus = (matchedLab.approvalStatus || '').toLowerCase();
          labApproved = userStatus === 'approved' || userStatus === 'verified';
        }

        if (!labApproved) {
          throw new Error('LAB_PENDING_APPROVAL: Your laboratory registration is pending administrator approval. Please wait for the administrator to review and approve your account before logging in.');
        }

        currentUser = {
          ...matchedLab,
          ...(approvedLabRecord
            ? {
                labId: approvedLabRecord.id || matchedLab.labId,
                labName: approvedLabRecord.name || matchedLab.labName,
                approvalStatus: 'Approved',
                accountStatus: 'Active',
                status: 'Active',
              }
            : {}),
        };
      } else if (lowerEmail === 'lab.admin@inocare360.com' && password === 'Lab@2026') {
        currentUser = {
          ...INITIAL_USER,
          id: 'lab-001',
          fullName: 'Marcus Thorne',
          email: 'lab.admin@inocare360.com',
          role: 'lab_admin',
          title: 'Diagnostic Lab Administrator',
          department: 'NABL Diagnostic & Pathology Laboratories',
          patientId: 'LAB-ADM-003',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
          memberSince: 'April 2024',
        };
      } else {
        throw new Error('NO_ACCOUNT_FOUND: No registered lab account found. You must register an account first before logging in.');
      }
    } else if (isPharmacy) {
      const registeredList = getRegisteredUsers();
      const matchedPharma = registeredList.find(
        (u) =>
          (u.email?.toLowerCase() === lowerEmail || u.patientId?.toLowerCase() === lowerEmail) &&
          (u.role === 'pharmacy_admin' || u.role === 'pharmacy')
      );
      if (matchedPharma) {
        let deletedKeys = [];
        try {
          deletedKeys = JSON.parse(localStorage.getItem('inocare_deleted_pharmacy_keys') || '[]');
        } catch {}
        const isDeletedPharma =
          deletedKeys.includes(matchedPharma.id) ||
          deletedKeys.includes(matchedPharma.pharmacyId) ||
          deletedKeys.some((k) => String(k).toLowerCase() === lowerEmail);

        if (isDeletedPharma) {
          throw new Error('NO_ACCOUNT_FOUND: No registered pharmacy account found. You must register an account first before logging in.');
        }

        if (matchedPharma.password && matchedPharma.password !== password) {
          throw new Error('Incorrect password for this pharmacy account.');
        }

        // Check approval status from admin pharmacies pool or registered record
        let pharmaApproved = false;
        try {
          const pharmaPool = JSON.parse(localStorage.getItem('inocare_admin_pharmacies') || '[]');
          const pharmaRecord = pharmaPool.find(
            (p) =>
              p.email?.toLowerCase() === lowerEmail ||
              p.pharmacyUserId === matchedPharma.id ||
              p.id === matchedPharma.pharmacyId ||
              p.id === matchedPharma.id
          );
          if (pharmaRecord) {
            const status = (pharmaRecord.approvalStatus || '').toLowerCase();
            pharmaApproved = status === 'approved' || status === 'verified';
          } else {
            const userStatus = (matchedPharma.approvalStatus || '').toLowerCase();
            pharmaApproved = userStatus === 'approved' || userStatus === 'verified';
          }
        } catch {
          const userStatus = (matchedPharma.approvalStatus || '').toLowerCase();
          pharmaApproved = userStatus === 'approved' || userStatus === 'verified';
        }

        if (!pharmaApproved) {
          throw new Error('PHARMACY_PENDING_APPROVAL: Your pharmacy registration is pending administrator approval. Please wait for the administrator to review and approve your account before logging in.');
        }

        currentUser = matchedPharma;
      } else if (lowerEmail === 'pharmacy.admin@inocare360.com' && password === 'Pharma@2026') {
        currentUser = {
          ...INITIAL_USER,
          id: 'pharma-001',
          fullName: 'Priya Narayanan',
          email: 'pharmacy.admin@inocare360.com',
          role: 'pharmacy_admin',
          title: 'Clinical Pharmacy Administrator',
          department: 'Pharmaceutical & Medication Dispensary',
          patientId: 'PHARMA-ADM-004',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
          memberSince: 'May 2024',
        };
      } else {
        throw new Error('NO_ACCOUNT_FOUND: No registered pharmacy account found. You must register an account first before logging in.');
      }
    } else if (isDoctor) {
      let doctorProfile = null;
      let isHospitalManagedDoc = false;
      let pool = [];
      let hospDocs = [];
      try {
        const saved = localStorage.getItem('inocare_admin_doctors');
        if (saved) pool = JSON.parse(saved);
      } catch {}
      try {
        const savedHosp = localStorage.getItem('inocare_hosp_doctors');
        if (savedHosp) hospDocs = JSON.parse(savedHosp);
      } catch {}

      // 0. Search in inocare_hosp_doctors (Hospital-created doctors with hospital-set Email & Password)
      const matchedHospDoc = hospDocs.find(
        (d) =>
          (d.email?.toLowerCase() === lowerEmail || d.id?.toLowerCase() === lowerEmail) &&
          Boolean(d.email || d.password)
      );
      if (matchedHospDoc) {
        isHospitalManagedDoc = true;
        doctorProfile = {
          ...matchedHospDoc,
          approvalStatus: 'Approved',
          accountStatus: 'Active',
          hospital: matchedHospDoc.hospitalName || matchedHospDoc.hospital || 'Inocare Hospital',
          title: matchedHospDoc.qualification || matchedHospDoc.title || 'Specialist Consultant',
          registrationNumber: matchedHospDoc.registrationNumber || matchedHospDoc.id,
          image: matchedHospDoc.avatar || matchedHospDoc.image,
        };
      }

      // 1. Search in inocare_admin_doctors (Source of Truth for Admin approvals)
      if (!doctorProfile) {
        doctorProfile = pool.find(
          (d) =>
            d.email?.toLowerCase() === lowerEmail ||
            d.registrationNumber?.toLowerCase() === lowerEmail ||
            d.name?.toLowerCase() === lowerEmail ||
            d.id?.toLowerCase() === lowerEmail
        );
      }

      // 2. Search in registered users list
      if (!doctorProfile) {
        const registeredList = getRegisteredUsers();
        const registeredDoc = registeredList.find(
          (u) =>
            (u.email?.toLowerCase() === lowerEmail || u.patientId?.toLowerCase() === lowerEmail) &&
            u.role === 'doctor'
        );
        if (registeredDoc) {
          doctorProfile = {
            id: registeredDoc.id,
            name: registeredDoc.fullName,
            email: registeredDoc.email,
            phone: registeredDoc.phone,
            registrationNumber: registeredDoc.patientId,
            password: registeredDoc.password,
            approvalStatus: registeredDoc.approvalStatus || 'Pending Verification',
            accountStatus: registeredDoc.accountStatus || 'Pending Verification',
            specialty: registeredDoc.specialty || 'General Medicine',
            hospital: registeredDoc.hospital || 'INOCARE Central Medical Pavilion',
            title: registeredDoc.title || 'Consultant Specialist (MD)',
          };
        }
      }

      // 3. Search in inocare_doctor_user
      if (!doctorProfile) {
        try {
          const savedDoc = localStorage.getItem('inocare_doctor_user');
          if (savedDoc) {
            const parsed = JSON.parse(savedDoc);
            if (
              parsed &&
              (parsed.email?.toLowerCase() === lowerEmail ||
                parsed.id?.toLowerCase() === lowerEmail ||
                parsed.name?.toLowerCase() === lowerEmail ||
                parsed.registrationNumber?.toLowerCase() === lowerEmail)
            ) {
              doctorProfile = parsed;
            }
          }
        } catch {}
      }

      if (!doctorProfile) {
        throw new Error('NO_ACCOUNT_FOUND: No registered doctor account found. You must register an account first before logging in.');
      }

      // Validate password strictly for hospital-managed and registered doctors
      if (isHospitalManagedDoc) {
        if (!doctorProfile.password || doctorProfile.password !== password) {
          throw new Error('Incorrect email or password. Please enter the exact Email ID and Password set by the hospital.');
        }
      } else if (doctorProfile.password && doctorProfile.password !== password) {
        throw new Error('Incorrect password. Please enter the valid password you configured during registration.');
      }

      // Sync latest approval status from admin pool only for admin-managed doctors
      if (!isHospitalManagedDoc) {
        const poolMatch = pool.find(
          (d) =>
            d.id === doctorProfile.id ||
            d.email?.toLowerCase() === doctorProfile.email?.toLowerCase()
        );
        if (poolMatch) {
          doctorProfile = { ...doctorProfile, ...poolMatch };
        }
      }

      // Check verification and approval status
      const isApproved =
        doctorProfile.approvalStatus === 'Approved' &&
        (doctorProfile.accountStatus === 'Active' || !doctorProfile.accountStatus);

      if (doctorProfile.approvalStatus === 'Rejected' || doctorProfile.accountStatus === 'Rejected') {
        throw new Error(
          `Your registration request was rejected by the administration.${
            doctorProfile.rejectionReason ? ' Reason: ' + doctorProfile.rejectionReason : ''
          }`
        );
      }

      if (!isApproved) {
        throw new Error(
          'PENDING_APPROVAL: Your doctor registration has been submitted and is currently PENDING Super Admin approval. Once the administrator reviews your credentials and approves your request, your account will be activated and you will be able to log in.'
        );
      }

      currentUser = {
        ...INITIAL_USER,
        id: doctorProfile.id || 'doc-001',
        fullName: doctorProfile.name,
        email: doctorProfile.email || lowerEmail,
        role: 'doctor',
        title: doctorProfile.title || doctorProfile.qualification || 'Senior Consulting Specialist (MD)',
        specialty: doctorProfile.specialty || 'General Medicine',
        hospitalName: doctorProfile.hospitalName || doctorProfile.hospital || 'INOCARE Central Medical Pavilion',
        hospitalId: doctorProfile.hospitalId,
        patientId: doctorProfile.registrationNumber || doctorProfile.id || 'DOC-REG-MD',
        avatar: doctorProfile.image || doctorProfile.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
        memberSince: doctorProfile.joinedDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      };
      try {
        sessionStorage.setItem('inocare_doctor_user', JSON.stringify(doctorProfile));
        localStorage.setItem('inocare_doctor_user', JSON.stringify(doctorProfile));
        window.dispatchEvent(new CustomEvent('inocare_doctor_logged_in', { detail: doctorProfile }));
      } catch {}
    } else {
      // STRICT PATIENT LOGIN: MUST BE REGISTERED!
      const registeredList = getRegisteredUsers();
      let matchedPatient = registeredList.find(
        (u) =>
          u.email?.toLowerCase() === lowerEmail ||
          u.patientId?.toLowerCase() === lowerEmail ||
          (u.phone && u.phone.trim() === cleanInput)
      );

      if (!matchedPatient && cleanInput.includes('@')) {
        // Fallback: authenticate against Firebase Auth + Firestore if local cache was cleared
        try {
          const cred = await signInWithEmailAndPassword(auth, lowerEmail, password);
          const remoteProfile = await fetchUserProfileFromFirestore(cred.user.uid);
          matchedPatient = {
            ...INITIAL_USER,
            ...(remoteProfile || {}),
            id: remoteProfile?.id || `usr-${cred.user.uid.slice(0, 6)}`,
            uid: cred.user.uid,
            fullName: remoteProfile?.fullName || cred.user.displayName || lowerEmail.split('@')[0],
            email: cred.user.email || lowerEmail,
            role: remoteProfile?.role || 'patient',
            status: remoteProfile?.status || 'Active',
            approvalStatus: remoteProfile?.approvalStatus || 'Approved',
          };
          try {
            localStorage.setItem('inocare_registered_users', JSON.stringify([matchedPatient, ...registeredList]));
          } catch {}
        } catch {
          matchedPatient = null;
        }
      }

      if (!matchedPatient) {
        throw new Error(
          'NO_ACCOUNT_FOUND: No registered account found with this Email / Patient ID. You must register an account first before logging in. Please click "Create an Account" below.'
        );
      }

      // Validate Password (if locally stored; Firebase Auth already verified otherwise)
      if (matchedPatient.password && matchedPatient.password !== password) {
        throw new Error('Incorrect password. Please enter the valid password you created during registration.');
      }

      currentUser = {
        ...INITIAL_USER,
        ...matchedPatient,
        role: 'patient',
        status: matchedPatient.status || 'Active',
        title: 'Verified Patient',
      };
    }

    // Ensure a live Firebase Auth session so Cloud Firestore reads/writes succeed
    const targetEmail = currentUser?.email?.trim().toLowerCase();
    if (targetEmail && targetEmail.includes('@')) {
      let fbUser = auth.currentUser?.email?.toLowerCase() === targetEmail ? auth.currentUser : null;
      if (!fbUser) {
        try {
          const cred = await signInWithEmailAndPassword(auth, targetEmail, password);
          fbUser = cred.user;
        } catch (authErr) {
          if (authErr?.code === 'auth/user-not-found' || authErr?.code === 'auth/invalid-credential') {
            try {
              const created = await createUserWithEmailAndPassword(auth, targetEmail, password);
              fbUser = created.user;
            } catch {
              fbUser = null;
            }
          }
        }
      }
      if (fbUser) {
        currentUser = { ...currentUser, uid: fbUser.uid };
        if (!isAdmin) {
          try {
            const existingDoc = await fetchUserProfileFromFirestore(fbUser.uid);
            if (!existingDoc) {
              await saveUserProfileToFirestore(currentUser, fbUser.uid, { selfRegister: true });
            }
          } catch {}
        }
        hydrateAuthenticatedFromFirestore(fbUser).catch(() => {});
      }
    }

    sessionStorage.setItem('inocare_token', 'inocare_session_token_' + Date.now());
    sessionStorage.setItem('inocare_user', JSON.stringify(currentUser));

    if (isHospital) {
      try {
        sessionStorage.setItem('inocare_hospital_admin_user', JSON.stringify(currentUser));
        sessionStorage.setItem('inocare_hospital_admin_token', 'hosp_tok_' + Date.now());
      } catch {}
    }

    setUser(currentUser);
    setIsAuthenticated(true);
    return currentUser;
  };

  const register = async (userData) => {
    const role = userData.role || 'patient';
    const isDoctor = role === 'doctor';
    const isHospital = role === 'hospital' || role === 'hospital_admin';
    const isLab = role === 'lab' || role === 'lab_admin';
    const isPharmacy = role === 'pharmacy' || role === 'pharmacy_admin';
    const isAdmin =
      role === 'admin' ||
      role === 'superadmin' ||
      role === 'super_admin';

    const normalizedRole = isHospital
      ? 'hospital_admin'
      : isLab
      ? 'lab_admin'
      : isPharmacy
      ? 'pharmacy_admin'
      : isDoctor
      ? 'doctor'
      : isAdmin
      ? 'admin'
      : 'patient';

    const normalizedEmail = (userData.email || '').trim().toLowerCase();

    // Check if account already exists
    const existingUsers = getRegisteredUsers();
    const alreadyRegistered = existingUsers.find(
      (u) => u.email?.toLowerCase() === normalizedEmail
    );
    if (alreadyRegistered) {
      throw new Error('An account with this email address already exists. Please login with your registered credentials.');
    }

    // Create or link Firebase Auth user so Cloud Firestore saves with authenticated uid
    let firebaseUser = null;
    if (normalizedEmail && normalizedEmail.includes('@') && userData.password) {
      try {
        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, userData.password);
        firebaseUser = credential.user;
      } catch (authErr) {
        if (authErr?.code === 'auth/email-already-in-use') {
          try {
            const signInCred = await signInWithEmailAndPassword(auth, normalizedEmail, userData.password);
            firebaseUser = signInCred.user;
          } catch {
            throw new Error('An account with this email address already exists. Please login with your registered credentials.');
          }
        } else {
          console.warn('Firebase Auth registration warning:', authErr?.code || authErr?.message);
        }
      }
    }

    const patientId = isDoctor
      ? `DOC-${Math.floor(1000 + Math.random() * 9000)}`
      : isHospital
      ? `HOSP-ADM-${Math.floor(1000 + Math.random() * 9000)}`
      : isLab
      ? `LAB-ADM-${Math.floor(1000 + Math.random() * 9000)}`
      : isPharmacy
      ? `PHARMA-ADM-${Math.floor(1000 + Math.random() * 9000)}`
      : isAdmin
      ? `ADMIN-${Math.floor(1000 + Math.random() * 9000)}`
      : `INO-${Math.floor(1000 + Math.random() * 9000)}-US`;

    const hospitalFacilityId = isHospital ? `hosp-${Date.now().toString().slice(-4)}` : undefined;
    const hospitalCode = isHospital ? `HOSP-${Math.floor(1000 + Math.random() * 9000)}` : undefined;
    const labFacilityId = isLab ? `lab-${Date.now().toString().slice(-5)}` : undefined;
    const pharmacyFacilityId = isPharmacy ? `pharma-${Date.now().toString().slice(-5)}` : undefined;

    const newUser = {
      ...INITIAL_USER,
      id: `usr-${Date.now().toString().slice(-4)}`,
      uid: firebaseUser?.uid || undefined,
      fullName: userData.fullName?.trim() || (isHospital ? 'Hospital Administrator' : 'Patient User'),
      hospitalName: userData.hospitalName?.trim() || userData.fullName?.trim() || (isHospital ? 'General Hospital' : undefined),
      labName: isLab ? (userData.labName?.trim() || userData.hospitalName?.trim() || userData.fullName?.trim()) : undefined,
      pharmacyName: isPharmacy ? (userData.pharmacyName?.trim() || userData.hospitalName?.trim() || userData.fullName?.trim()) : undefined,
      email: normalizedEmail,
      phone: userData.phone?.trim() || '',
      dob: userData.dob || '1995-01-01',
      gender: userData.gender || 'Not Specified',
      bloodGroup: userData.bloodGroup || 'O+ Positive',
      emergencyContact: userData.emergencyContact || userData.phone || '+1 (555) 987-6543',
      password: userData.password, // Saved to verify during login
      role: normalizedRole,
      title: normalizedRole === 'patient'
        ? 'Verified Patient'
        : isHospital
        ? 'Hospital Medical Administrator'
        : 'Healthcare Professional',
      patientId: isHospital ? hospitalCode : patientId,
      code: hospitalCode,
      hospitalId: hospitalFacilityId,
      labId: labFacilityId,
      pharmacyId: pharmacyFacilityId,
      registrationNumber: userData.registrationNumber || (isHospital ? `HOSP-REG-${Math.floor(1000 + Math.random() * 9000)}` : undefined),
      hospitalType: userData.hospitalType || userData.type || (isHospital ? 'Multi-Specialty Hospital' : undefined),
      totalBeds: userData.totalBeds ? Number(userData.totalBeds) : 150,
      availableBeds: userData.availableBeds ? Number(userData.availableBeds) : (userData.totalBeds ? Number(userData.totalBeds) : 150),
      city: userData.city || 'Metro City',
      address: userData.address || '',
      emergencyAvailable: userData.emergencyAvailable !== undefined ? Boolean(userData.emergencyAvailable) : true,
      approvalStatus: (isHospital || isLab || isPharmacy) ? 'Pending Verification' : 'Approved', // Hospital, Lab & Pharmacy registrations require approval!
      accountStatus: (isHospital || isLab || isPharmacy) ? 'Pending Verification' : 'Active',
      status: (isHospital || isLab || isPharmacy) ? 'Pending' : 'Active',
      registeredDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    };

    // Save to registered users list in localStorage
    const updatedUsers = [newUser, ...existingUsers];
    try {
      localStorage.setItem('inocare_registered_users', JSON.stringify(updatedUsers));
    } catch (e) {
      console.error('Error saving registered user:', e);
    }

    if (firebaseUser) {
      saveUserProfileToFirestore(newUser, firebaseUser.uid, { selfRegister: !isAdmin }).catch((err) => {
        console.warn('Could not persist user registration to Firestore:', err?.message || err);
      });
    }

    if (isDoctor) {
      const docObj = {
        id: newUser.id,
        name: newUser.fullName.startsWith('Dr.') ? newUser.fullName : `Dr. ${newUser.fullName}`,
        email: newUser.email,
        phone: newUser.phone,
        password: newUser.password,
        specialty: 'General Medicine',
        hospital: 'INOCARE Central Medical Pavilion',
        approvalStatus: 'Approved',
        rating: 5.0,
        experience: '5+ Years Experience',
      };
      localStorage.setItem('inocare_doctor_user', JSON.stringify(docObj));
    } else if (isHospital) {
      let hospPool = [];
      try {
        const saved = localStorage.getItem('inocare_admin_hospitals');
        if (saved) hospPool = JSON.parse(saved);
      } catch {}

      const newHospitalRecord = {
        id: newUser.hospitalId,
        name: newUser.hospitalName,
        code: newUser.code,
        type: newUser.hospitalType || 'Multi-Specialty Hospital',
        city: newUser.city || 'Metro City',
        state: userData.state || 'Maharashtra',
        address: newUser.address || 'Health City Boulevard',
        phone: newUser.phone,
        email: newUser.email,
        totalBeds: newUser.totalBeds,
        beds: newUser.totalBeds,
        availableBeds: newUser.availableBeds,
        emergencyAvailable: newUser.emergencyAvailable,
        accreditation: userData.accreditation || 'NABH Accredited & State Health Board Certified',
        registrationNumber: newUser.registrationNumber,
        establishedYear: new Date().getFullYear(),
        rating: 5.0,
        approvalStatus: 'Pending Verification', // Forwarded to Super Admin for verification & approval
        status: 'Pending',
        adminName: newUser.fullName,
        adminEmail: newUser.email,
        adminPhone: newUser.phone,
        createdAt: new Date().toISOString(),
        image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=600',
      };

      const updatedPool = [
        newHospitalRecord,
        ...hospPool.filter((h) => h.id !== newHospitalRecord.id && h.email !== newHospitalRecord.email),
      ];

      try {
        localStorage.setItem('inocare_admin_hospitals', JSON.stringify(updatedPool));
      } catch (e) {
        console.error('Error saving hospital to admin pool:', e);
      }

      // Send Notification to Super Admin Console
      try {
        const existingNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
        const newNotif = {
          id: `notif-hosp-${Date.now()}`,
          title: 'New Hospital Registration Request',
          message: `${newUser.hospitalName} (Admin: ${newUser.fullName}, Reg: ${newUser.registrationNumber}) has submitted credentials for Super Admin review and approval.`,
          time: 'Just now',
          read: false,
          type: 'hospital_approval',
          link: '/superadmin/hospitals',
        };
        localStorage.setItem('inocare_admin_notifications', JSON.stringify([newNotif, ...existingNotifs]));
        window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
      } catch (e) {
        console.error('Error sending admin notification:', e);
      }

      // Notify any active Super Admin tabs/listeners
      try {
        window.dispatchEvent(new CustomEvent('inocare_hospitals_updated', { detail: newHospitalRecord }));
      } catch {}
    } else if (isLab) {
      // Save lab to admin pool so admin can review & approve
      const labId = newUser.labId || `lab-${Date.now().toString().slice(-5)}`;
      const labCode = `NABL-LAB-${Math.floor(1000 + Math.random() * 9000)}`;
      let labPool = [];
      try {
        const saved = localStorage.getItem('inocare_admin_labs');
        if (saved) labPool = JSON.parse(saved);
      } catch {}

      const newLabRecord = {
        id: labId,
        name: userData.labName?.trim() || userData.hospitalName?.trim() || newUser.fullName || 'Diagnostic Lab',
        code: labCode,
        ownerName: newUser.fullName,
        city: newUser.city || 'Metro City',
        address: newUser.address || '',
        phone: newUser.phone,
        email: newUser.email,
        accreditation: userData.accreditation || 'NABL Accredited',
        registrationNumber: userData.registrationNumber || `LAB-REG-${Math.floor(1000 + Math.random() * 9000)}`,
        availableTestsCount: 0,
        sampleCollectionHome: true,
        turnaroundTimeAvg: '6 Hours',
        approvalStatus: 'Pending Verification',
        status: 'Pending',
        adminName: newUser.fullName,
        adminEmail: newUser.email,
        adminPhone: newUser.phone,
        labUserId: newUser.id,
        createdAt: new Date().toISOString(),
        image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&q=80&w=600',
      };

      const updatedLabPool = [
        newLabRecord,
        ...labPool.filter((l) => l.email !== newLabRecord.email),
      ];
      try {
        localStorage.setItem('inocare_admin_labs', JSON.stringify(updatedLabPool));
      } catch (e) {
        console.error('Error saving lab to admin pool:', e);
      }

      // Update the registered user record with labId for later login lookup
      try {
        const latestUsers = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
        const updatedWithLabId = latestUsers.map((u) =>
          u.id === newUser.id ? { ...u, labId } : u
        );
        localStorage.setItem('inocare_registered_users', JSON.stringify(updatedWithLabId));
      } catch {}

      // Send notification to admin panel
      try {
        const existingNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
        const newNotif = {
          id: `notif-lab-${Date.now()}`,
          title: 'New Lab Registration Request',
          message: `${newLabRecord.name} (Owner: ${newUser.fullName}, Reg: ${newLabRecord.registrationNumber}) has submitted credentials for administrator review and approval.`,
          time: 'Just now',
          read: false,
          type: 'lab_approval',
          link: '/superadmin/labs',
        };
        localStorage.setItem('inocare_admin_notifications', JSON.stringify([newNotif, ...existingNotifs]));
        window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
      } catch (e) {
        console.error('Error sending lab notification:', e);
      }

      // Notify any active admin tabs
      try {
        window.dispatchEvent(new CustomEvent('inocare_labs_updated', { detail: newLabRecord }));
      } catch {}
    } else if (isPharmacy) {
      // Save pharmacy to admin pool so admin can review & approve
      const pharmaId = pharmacyFacilityId || `pharma-${Date.now().toString().slice(-5)}`;
      const licenseNo = userData.registrationNumber || userData.pharmacistRegNo || `FDA-MH-20B-${Math.floor(1000 + Math.random() * 9000)}`;
      let pharmaPool = [];
      try {
        const saved = localStorage.getItem('inocare_admin_pharmacies');
        if (saved) pharmaPool = JSON.parse(saved);
      } catch {}

      const newPharmacyRecord = {
        id: pharmaId,
        name: userData.pharmacyName?.trim() || userData.hospitalName?.trim() || newUser.fullName || 'Retail & Clinical Pharmacy',
        licenseNumber: licenseNo,
        pharmacistRegNo: licenseNo,
        manager: newUser.fullName,
        ownerName: newUser.fullName,
        city: newUser.city || 'Metro City',
        address: newUser.address || '',
        phone: newUser.phone,
        email: newUser.email,
        approvalStatus: 'Pending Verification',
        status: 'Pending',
        adminName: newUser.fullName,
        adminEmail: newUser.email,
        adminPhone: newUser.phone,
        pharmacyUserId: newUser.id,
        createdAt: new Date().toISOString(),
      };

      const updatedPharmaPool = [
        newPharmacyRecord,
        ...pharmaPool.filter((p) => p.email !== newPharmacyRecord.email),
      ];
      try {
        localStorage.setItem('inocare_admin_pharmacies', JSON.stringify(updatedPharmaPool));
      } catch (e) {
        console.error('Error saving pharmacy to admin pool:', e);
      }

      // Clear any previous deletion marker for this email/id so re-registration appears for approval
      try {
        const delSaved = JSON.parse(localStorage.getItem('inocare_deleted_pharmacy_keys') || '[]');
        const lowerNewEmail = (newUser.email || '').toLowerCase();
        const cleanedDel = delSaved.filter(
          (k) => k !== pharmaId && k !== newUser.id && (!lowerNewEmail || String(k).toLowerCase() !== lowerNewEmail)
        );
        localStorage.setItem('inocare_deleted_pharmacy_keys', JSON.stringify(cleanedDel));
      } catch {}

      // Update the registered user record with pharmacyId for later login lookup
      try {
        const latestUsers = JSON.parse(localStorage.getItem('inocare_registered_users') || '[]');
        const updatedWithPharmaId = latestUsers.map((u) =>
          u.id === newUser.id ? { ...u, pharmacyId: pharmaId } : u
        );
        localStorage.setItem('inocare_registered_users', JSON.stringify(updatedWithPharmaId));
      } catch {}

      // Send notification to admin panel
      try {
        const existingNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
        const newNotif = {
          id: `notif-pharma-${Date.now()}`,
          title: 'New Pharmacy Registration Request',
          message: `${newPharmacyRecord.name} (In-Charge: ${newUser.fullName}, License: ${newPharmacyRecord.licenseNumber}) has submitted credentials for administrator review and approval.`,
          time: 'Just now',
          read: false,
          type: 'pharmacy_approval',
          link: '/superadmin/pharmacies',
        };
        localStorage.setItem('inocare_admin_notifications', JSON.stringify([newNotif, ...existingNotifs]));
        window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
      } catch (e) {
        console.error('Error sending pharmacy notification:', e);
      }

      // Notify any active admin tabs
      try {
        window.dispatchEvent(new CustomEvent('inocare_pharmacies_updated', { detail: newPharmacyRecord }));
      } catch {}
    } else if (normalizedRole === 'patient') {
      try {
        const existingNotifs = JSON.parse(localStorage.getItem('inocare_admin_notifications') || '[]');
        const newNotif = {
          id: `notif-pat-${Date.now()}`,
          title: 'New Patient Registered',
          message: `${newUser.fullName} (${newUser.email}) created a new patient account.`,
          time: 'Just now',
          read: false,
          type: 'patient',
          link: '/superadmin/patients',
        };
        localStorage.setItem('inocare_admin_notifications', JSON.stringify([newNotif, ...existingNotifs]));
        window.dispatchEvent(new Event('inocare_patients_updated'));
        window.dispatchEvent(new Event('inocare_admin_notifications_updated'));
      } catch {}
    } else if (isAdmin) {
      const adminObj = {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        password: newUser.password,
        role: 'super_admin',
        roleLabel: 'Super Admin',
        department: 'Hospital Administration',
        status: 'Active',
      };
      sessionStorage.setItem('inocare_admin_user', JSON.stringify(adminObj));
      sessionStorage.setItem('inocare_admin_token', 'inocare_tok_' + Date.now());
    }

    return newUser;
  };

  const logout = () => {
    sessionStorage.removeItem('inocare_token');
    sessionStorage.removeItem('inocare_user');
    sessionStorage.removeItem('inocare_doctor_user');
    try {
      sessionStorage.removeItem('inocare_admin_user');
      sessionStorage.removeItem('inocare_admin_token');
      sessionStorage.removeItem('inocare_hospital_admin_user');
      sessionStorage.removeItem('inocare_hospital_admin_token');
    } catch {}
    setUser(null);
    setIsAuthenticated(false);
    signOut(auth).catch(() => {});
  };

  const updateProfile = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      sessionStorage.setItem('inocare_user', JSON.stringify(updated));
      if (auth.currentUser) {
        saveUserProfileToFirestore(updated, auth.currentUser.uid, { selfRegister: false }).catch(() => {});
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
