/**
 * Account-level data isolation helpers for INOCARE 360.
 * Ensures every Patient, Doctor, Hospital, Lab, and Pharmacy account sees ONLY
 * its own data in shared localStorage / Firestore-synced stores while
 * preserving cross-portal workflows (appointments, prescriptions, lab orders, pharmacy orders).
 */

export const normalizeStr = (v) => (v == null ? '' : String(v).trim().toLowerCase());

export const sanitizeScopeKey = (raw) => {
  const clean = normalizeStr(raw).replace(/[^a-z0-9_-]/g, '_');
  return clean || 'default';
};

export const readStorageArraySafe = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const writeStorageJsonIfChanged = (key, value) => {
  try {
    const serialized = JSON.stringify(value);
    if (localStorage.getItem(key) !== serialized) {
      localStorage.setItem(key, serialized);
    }
  } catch {}
};

// ---------------------------------------------------------------------------
// Demo Account Identifiers (disabled so all dashboards start completely empty)
// ---------------------------------------------------------------------------
export const isDemoPatientAccount = () => false;

export const isDemoDoctorAccount = () => false;

export const isDemoHospitalAccount = () => false;

export const isDemoLabAccount = () => false;

export const isDemoPharmacyAccount = () => false;

// ---------------------------------------------------------------------------
// Ownership Matchers
// ---------------------------------------------------------------------------
export const matchesPatient = (record, user) => {
  if (!record || !user) return false;
  if (user.uid && (record.uid === user.uid || record.patientUid === user.uid)) return true;

  const userPatientId = normalizeStr(user.patientId);
  const userId = normalizeStr(user.id);
  const userEmail = normalizeStr(user.email);

  const recPatientId = normalizeStr(record.patientId);
  const recEmail = normalizeStr(record.patientEmail || record.email);

  if (userPatientId && recPatientId && recPatientId === userPatientId) return true;
  if (userId && recPatientId && recPatientId === userId) return true;
  if (userEmail && recEmail && recEmail === userEmail) return true;
  return false;
};

export const matchesDoctor = (record, doctor) => {
  if (!record || !doctor) return false;
  if (doctor.uid && (record.doctorUid === doctor.uid || record.uid === doctor.uid)) return true;

  const docId = normalizeStr(doctor.id);
  const docEmail = normalizeStr(doctor.email);
  const docName = normalizeStr(doctor.name || doctor.fullName);

  const recDocId = normalizeStr(record.doctorId);
  const recDocEmail = normalizeStr(record.doctorEmail);
  const recDocName = normalizeStr(record.doctorName || record.doctor);

  if (docId && recDocId && recDocId === docId) return true;
  if (docEmail && recDocEmail && recDocEmail === docEmail) return true;
  if (docName && recDocName && recDocName === docName) return true;
  return false;
};

export const matchesHospital = (record, hospital) => {
  if (!record || !hospital) return false;
  const hId = normalizeStr(hospital.id);
  const hCode = normalizeStr(hospital.code);
  const hEmail = normalizeStr(hospital.email);
  const hName = normalizeStr(hospital.name || hospital.hospitalName);

  const recId = normalizeStr(record.hospitalId);
  const recCode = normalizeStr(record.hospitalCode);
  const recEmail = normalizeStr(record.hospitalEmail);
  const recName = normalizeStr(record.hospitalName || record.hospital);

  if (hId && recId && recId === hId) return true;
  if (hCode && recCode && recCode === hCode) return true;
  if (hEmail && recEmail && recEmail === hEmail) return true;
  if (hName && recName && recName === hName) return true;
  return false;
};

export const matchesLab = (record, lab) => {
  if (!record || !lab) return false;
  const lId = normalizeStr(lab.id);
  const lEmail = normalizeStr(lab.email);
  const lName = normalizeStr(lab.name || lab.labName);

  const recId = normalizeStr(record.labId);
  const recEmail = normalizeStr(record.labEmail);
  const recName = normalizeStr(record.labName);

  if (lId && recId && recId === lId) return true;
  if (lEmail && recEmail && recEmail === lEmail) return true;
  if (lName && recName && recName === lName) return true;
  return false;
};

export const matchesPharmacy = (record, pharmacy) => {
  if (!record || !pharmacy) return false;
  const pId = normalizeStr(pharmacy.id);
  const pEmail = normalizeStr(pharmacy.email);
  const pName = normalizeStr(pharmacy.name || pharmacy.pharmacyName);

  const recId = normalizeStr(record.pharmacyId);
  const recEmail = normalizeStr(record.pharmacyEmail);
  const recName = normalizeStr(record.pharmacyName);

  if (pId && recId && recId === pId) return true;
  if (pEmail && recEmail && recEmail === pEmail) return true;
  if (pName && recName && recName === pName) return true;
  return false;
};

// ---------------------------------------------------------------------------
// Scoped Load & Merge Helpers
// ---------------------------------------------------------------------------

/**
 * Loads only items belonging to the current account from a shared localStorage key.
 * Demo accounts receive `demoFallback` once (persisted under a seed marker so deletions stay deleted).
 * Newly registered accounts NEVER receive mock seed data and start cleanly with `[]`.
 */
export const loadScopedSlice = ({
  storageKey,
  owner,
  matchesFn,
  isDemo = false,
  demoFallback = [],
  stampFields = {},
  seedId = '',
}) => {
  if (!owner) return [];
  const all = readStorageArraySafe(storageKey);
  const matched = all.filter((item) => matchesFn(item, owner));
  if (matched.length > 0) return matched;

  if (isDemo && Array.isArray(demoFallback) && demoFallback.length > 0) {
    const markerKey = `inocare_demo_seeded_${sanitizeScopeKey(seedId || storageKey)}`;
    try {
      if (!localStorage.getItem(markerKey)) {
        localStorage.setItem(markerKey, '1');
        const stamped = demoFallback.map((item) => ({ ...item, ...stampFields }));
        mergeScopedSliceIntoStorage({
          storageKey,
          ownSlice: stamped,
          owner,
          matchesFn,
          stampFields,
        });
        return stamped;
      }
    } catch {}
  }
  return [];
};

/**
 * Merges the current account's updated slice back into a shared localStorage key
 * without disturbing any other account's records.
 */
export const mergeScopedSliceIntoStorage = ({
  storageKey,
  ownSlice,
  owner,
  matchesFn,
  stampFields = {},
}) => {
  if (!owner || !Array.isArray(ownSlice)) return;
  const existing = readStorageArraySafe(storageKey);
  const others = existing.filter((item) => item && !matchesFn(item, owner));

  const seenIds = new Set();
  const stampedOwn = [];
  for (const item of ownSlice) {
    if (!item || typeof item !== 'object') continue;
    const stamped = { ...stampFields, ...item };
    if (stamped.id) {
      if (seenIds.has(stamped.id)) continue;
      seenIds.add(stamped.id);
    }
    stampedOwn.push(stamped);
  }

  const next = [...stampedOwn, ...others];
  writeStorageJsonIfChanged(storageKey, next);
};
