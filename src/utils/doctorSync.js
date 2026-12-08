// Shared doctor normalization and cross-context synchronization helpers

const DEFAULT_DOCTOR_PHOTO =
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400';

const LEGACY_MOCK_DOCTOR_IDS = new Set(['doc-rahul', 'doc-sarah', 'doc-rajesh']);

export function isLegacyMockDoctor(doc) {
  if (!doc) return true;
  if (LEGACY_MOCK_DOCTOR_IDS.has(doc.id)) return true;
  if (typeof doc.id === 'string' && doc.id.startsWith('doc-mock-')) return true;
  return false;
}

export function isPubliclyVisibleDoctor(doc) {
  if (!doc || isLegacyMockDoctor(doc)) return false;
  if (doc.approvalStatus === 'Rejected') return false;
  if (doc.approvalStatus === 'Pending Verification' || doc.approvalStatus === 'Pending') return false;
  if (doc.accountStatus === 'Suspended' || doc.accountStatus === 'Inactive' || doc.accountStatus === 'Rejected') return false;
  if (doc.status === 'Rejected' || doc.status === 'Suspended') return false;
  return true;
}

export function normalizeDoctorRecord(doc, fallbackHospital = {}) {
  if (!doc) return doc;

  const photo = doc.image || doc.avatar || DEFAULT_DOCTOR_PHOTO;
  const rawFee = doc.consultationFee ?? doc.consultationFees ?? doc.fee ?? 800;
  const numericFee = Number(String(rawFee).replace(/[^0-9.]/g, '')) || 800;
  const feeDisplay =
    doc.fee && /[₹$]/.test(String(doc.fee)) ? String(doc.fee) : `₹${numericFee}`;

  const availability =
    doc.availability || doc.available || doc.availableDays || 'Mon - Sat';
  const timing =
    doc.timing || doc.timings || doc.opdTimings || '09:00 AM - 02:00 PM';

  const hospitalNameFromDoc =
    doc.hospitalName && doc.hospitalName !== 'Independent'
      ? doc.hospitalName
      : typeof doc.hospital === 'string' && doc.hospital
        ? doc.hospital
        : doc.hospital?.name;

  const hospitalName =
    hospitalNameFromDoc || fallbackHospital.name || 'Inocare Hospital';
  const hospitalId = doc.hospitalId || fallbackHospital.id || 'HOSP-001';
  const qualification = doc.qualification || doc.title || doc.education || 'MBBS, MD';

  const status =
    doc.status ||
    (doc.accountStatus === 'Suspended' || doc.accountStatus === 'Inactive'
      ? 'On Leave'
      : 'Active');
  const accountStatus =
    doc.accountStatus || (status === 'Active' ? 'Active' : 'Inactive');
  const approvalStatus = doc.approvalStatus || 'Approved';
  const email = doc.email ? doc.email.trim().toLowerCase() : '';

  return {
    ...doc,
    email,
    hospitalId,
    hospitalName,
    hospital: hospitalName,
    qualification,
    title: doc.title || qualification,
    education: doc.education || qualification,
    availability,
    available: doc.available || availability,
    availableDays: doc.availableDays || availability,
    timing,
    timings: doc.timings || timing,
    opdTimings: doc.opdTimings || timing,
    consultationFee: numericFee,
    consultationFees: numericFee,
    fee: feeDisplay,
    image: photo,
    avatar: photo,
    experience: doc.experience || '8 Years',
    rating: Number(doc.rating) || 4.9,
    reviewsCount: Number(doc.reviewsCount ?? 0),
    bio:
      doc.bio ||
      `${doc.name || 'Doctor'} is a verified ${doc.specialty || 'Medical'} specialist at ${hospitalName}.`,
    status,
    accountStatus,
    approvalStatus,
    joinedDate: doc.joinedDate || new Date().toISOString().split('T')[0],
  };
}

export function isSameDoctor(a, b) {
  if (!a || !b) return false;
  if (a.id && b.id && a.id === b.id) return true;
  if (a.email && b.email && a.email.trim().toLowerCase() === b.email.trim().toLowerCase()) {
    return true;
  }
  return false;
}

export function mergeDoctorsLists(adminList = [], hospList = [], fallbackHospital = {}) {
  const cleanAdmin = (Array.isArray(adminList) ? adminList : [])
    .filter((d) => !isLegacyMockDoctor(d))
    .map((d) => normalizeDoctorRecord(d, fallbackHospital));

  const cleanHosp = (Array.isArray(hospList) ? hospList : [])
    .filter((d) => !isLegacyMockDoctor(d))
    .map((d) => normalizeDoctorRecord(d, fallbackHospital));

  const merged = [...cleanAdmin];

  cleanHosp.forEach((hDoc) => {
    const existingIdx = merged.findIndex((aDoc) => isSameDoctor(aDoc, hDoc));
    if (existingIdx === -1) {
      merged.unshift(hDoc);
    } else {
      const existing = merged[existingIdx];
      merged[existingIdx] = normalizeDoctorRecord(
        {
          ...hDoc,
          ...existing,
          hospitalId: existing.hospitalId || hDoc.hospitalId,
          hospitalName:
            existing.hospitalName && existing.hospitalName !== 'Inocare Hospital'
              ? existing.hospitalName
              : hDoc.hospitalName,
          hospital:
            existing.hospital && existing.hospital !== 'Inocare Hospital'
              ? existing.hospital
              : hDoc.hospital,
          image: existing.image || hDoc.image,
          avatar: existing.avatar || hDoc.avatar,
        },
        fallbackHospital
      );
    }
  });

  return merged;
}

export function readStorageArray(key) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function upsertDoctorInStorage(key, doctorRecord, fallbackHospital = {}) {
  try {
    const list = readStorageArray(key).filter((d) => !isLegacyMockDoctor(d));
    const normalized = normalizeDoctorRecord(doctorRecord, fallbackHospital);
    const idx = list.findIndex((d) => isSameDoctor(d, normalized));
    const next =
      idx === -1
        ? [normalized, ...list]
        : list.map((d, i) => (i === idx ? normalizeDoctorRecord({ ...d, ...normalized }, fallbackHospital) : d));
    localStorage.setItem(key, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function removeDoctorFromStorage(key, doctorId, doctorEmail = '') {
  try {
    const list = readStorageArray(key);
    const target = { id: doctorId, email: doctorEmail };
    const next = list.filter((d) => !isSameDoctor(d, target));
    if (next.length !== list.length) {
      localStorage.setItem(key, JSON.stringify(next));
    }
    return next;
  } catch {
    return null;
  }
}
