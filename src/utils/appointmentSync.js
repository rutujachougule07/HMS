const APPOINTMENT_STORAGE_KEYS = [
  'inocare_hosp_appointments',
  'inocare_appointments',
  'inocare_admin_appointments',
  'inocare_doctor_appointments',
];

export const readStorageArray = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const normalizeDoctorName = (name = '') =>
  String(name)
    .trim()
    .toLowerCase()
    .replace(/^dr\.?\s*/i, '')
    .split(',')[0]
    .trim();

export const normalizeAppointmentRecord = (appt) => {
  if (!appt) return null;
  const dateVal = appt.appointmentDate || appt.date || '';
  const timeVal = appt.timeSlot || appt.time || '10:00 AM';
  const deptVal = appt.department || appt.doctorSpecialty || 'General Medicine';
  return {
    ...appt,
    date: dateVal,
    appointmentDate: dateVal,
    time: timeVal,
    timeSlot: timeVal,
    department: deptVal,
    doctorSpecialty: appt.doctorSpecialty || deptVal,
    type: appt.type || 'In-Person Consultation',
    fee: appt.fee ?? 500,
  };
};

export const dispatchAppointmentsUpdated = () => {
  try {
    window.dispatchEvent(new Event('inocare_appointments_updated'));
  } catch {}
};

export const upsertAppointmentAcrossStores = (appt, keys = APPOINTMENT_STORAGE_KEYS) => {
  const normalized = normalizeAppointmentRecord(appt);
  if (!normalized || !normalized.id) return normalized;

  keys.forEach((key) => {
    try {
      const list = readStorageArray(key);
      const exists = list.some((item) => item && item.id === normalized.id);
      const next = exists
        ? list.map((item) =>
            item && item.id === normalized.id ? normalizeAppointmentRecord({ ...item, ...normalized }) : item
          )
        : [normalized, ...list];
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  });

  dispatchAppointmentsUpdated();
  return normalized;
};

export const patchAppointmentAcrossStores = (id, patch, keys = APPOINTMENT_STORAGE_KEYS) => {
  if (!id) return;
  keys.forEach((key) => {
    try {
      const list = readStorageArray(key);
      const changed = list.some((item) => item && item.id === id);
      if (!changed) return;
      const next = list.map((item) => {
        if (!item || item.id !== id) return item;
        const resolvedPatch = typeof patch === 'function' ? patch(item) : patch;
        return normalizeAppointmentRecord({ ...item, ...resolvedPatch });
      });
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  });

  dispatchAppointmentsUpdated();
};

export const getMergedAllAppointments = () => {
  const map = new Map();
  // Read in reverse priority so hospital/admin/doctor statuses merge cleanly without losing records
  const sources = [
    readStorageArray('inocare_appointments'),
    readStorageArray('inocare_admin_appointments'),
    readStorageArray('inocare_doctor_appointments'),
    readStorageArray('inocare_hosp_appointments'),
  ];

  sources.forEach((list) => {
    list.forEach((raw) => {
      const norm = normalizeAppointmentRecord(raw);
      if (!norm || !norm.id) return;
      const existing = map.get(norm.id);
      map.set(norm.id, existing ? normalizeAppointmentRecord({ ...existing, ...norm }) : norm);
    });
  });

  return Array.from(map.values());
};

export const getHospitalDoctorsList = (hospitalProfile, hospDoctors = []) => {
  const hospId = (hospitalProfile?.id || '').trim().toLowerCase();
  const hospName = (hospitalProfile?.name || '').trim().toLowerCase();
  const adminDocs = readStorageArray('inocare_admin_doctors');
  const combined = [...(Array.isArray(hospDoctors) ? hospDoctors : []), ...adminDocs];

  const scopedMap = new Map();
  combined.forEach((doc) => {
    if (!doc) return;
    if (doc.approvalStatus === 'Rejected') return;
    const dHospId = (doc.hospitalId || '').trim().toLowerCase();
    const dHospName = (doc.hospitalName || doc.hospital || '').trim().toLowerCase();

    const matchesHosp =
      (hospId && dHospId && dHospId === hospId) ||
      (hospName && dHospName && dHospName === hospName) ||
      (!dHospId && !dHospName && (Array.isArray(hospDoctors) ? hospDoctors.some((hd) => hd.id === doc.id) : false));

    if (!matchesHosp) return;

    const key = doc.id || (doc.email || '').toLowerCase() || normalizeDoctorName(doc.name);
    if (!key) return;
    const existing = scopedMap.get(key);
    scopedMap.set(key, existing ? { ...existing, ...doc } : doc);
  });

  return Array.from(scopedMap.values());
};

export const doesAppointmentBelongToHospital = (appt, hospitalProfile, hospitalDoctors = []) => {
  if (!appt) return false;
  const hospId = (hospitalProfile?.id || '').trim().toLowerCase();
  const hospName = (hospitalProfile?.name || '').trim().toLowerCase();

  const apptHospId = (appt.hospitalId || '').trim().toLowerCase();
  const apptHospName = (appt.hospitalName || '').trim().toLowerCase();

  // Direct hospital match
  if (hospId && apptHospId && apptHospId === hospId) return true;
  if (hospName && apptHospName && apptHospName === hospName) return true;

  // Doctor match against this hospital's doctors
  const docIds = new Set(
    hospitalDoctors.map((d) => (d?.id || '').trim().toLowerCase()).filter(Boolean)
  );
  const docEmails = new Set(
    hospitalDoctors.map((d) => (d?.email || '').trim().toLowerCase()).filter(Boolean)
  );
  const docNames = new Set(
    hospitalDoctors.map((d) => normalizeDoctorName(d?.name)).filter(Boolean)
  );

  const apptDocId = (appt.doctorId || '').trim().toLowerCase();
  const apptDocEmail = (appt.doctorEmail || '').trim().toLowerCase();
  const apptDocName = normalizeDoctorName(appt.doctorName);

  if (apptDocId && docIds.has(apptDocId)) return true;
  if (apptDocEmail && docEmails.has(apptDocEmail)) return true;
  if (apptDocName && docNames.has(apptDocName)) return true;

  return false;
};
