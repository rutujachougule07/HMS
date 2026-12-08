// Clean one-time local storage utility to ensure previous dummy mock data is purged
const CLEAN_STORAGE_VERSION = 'inocare_dummy_purged_v5';

export function runDummyDataPurge() {
  if (typeof window === 'undefined') return;

  try {
    // 1. Always purge mock doctors from inocare_admin_doctors if present
    const savedDocs = localStorage.getItem('inocare_admin_doctors');
    if (savedDocs) {
      try {
        const parsed = JSON.parse(savedDocs);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(
            (d) =>
              d &&
              d.id !== 'doc-rahul' &&
              d.id !== 'doc-sarah' &&
              d.id !== 'doc-rajesh' &&
              !d.id?.startsWith('doc-mock-')
          );
          if (filtered.length !== parsed.length) {
            localStorage.setItem('inocare_admin_doctors', JSON.stringify(filtered));
          }
        }
      } catch {}
    }

    if (!localStorage.getItem(CLEAN_STORAGE_VERSION)) {
      const keysToRemove = [
        'inocare_hosp_patients',
        'inocare_hosp_beds',
        'inocare_hosp_admissions',
        'inocare_hosp_discharges',
        'inocare_hosp_doctors',
        'inocare_hosp_staff',
        'inocare_hosp_appointments',
        'inocare_hosp_records',
        'inocare_hosp_bills',
        'inocare_hosp_notifs',
        'inocare_doctor_patients',
        'inocare_doctor_appointments',
        'inocare_doctor_prescriptions',
        'inocare_doctor_reports',
        'inocare_doctor_consultations',
        'inocare_lab_tests',
        'inocare_lab_bookings',
        'inocare_lab_samples',
        'inocare_lab_processing',
        'inocare_lab_reports',
        'inocare_lab_payments',
        'inocare_pharmacy_medicines',
        'inocare_pharmacy_inventory',
        'inocare_pharmacy_expiry',
        'inocare_pharmacy_orders',
        'inocare_pharmacy_prescriptions',
        'inocare_pharmacy_bills',
        'inocare_pharmacy_deliveries',
        'inocare_admin_hospitals',
        'inocare_admin_patients',
        'inocare_admin_doctors',
        'inocare_admin_labs',
        'inocare_admin_lab_tests',
        'inocare_admin_pharmacies',
        'inocare_admin_medicines',
        'inocare_admin_pharmacy_orders',
        'inocare_admin_appointments',
        'inocare_admin_payments',
        'inocare_admin_inquiries',
        'inocare_admin_notifications',
        'inocare_admin_audit_logs',
        'inocare_hospital_admissions',
        'inocare_hospital_staff',
        'inocare_appointments',
        'inocare_records',
        'inocare_prescriptions',
        'inocare_lab_reports',
        'inocare_payments',
        'inocare_notifications',
      ];

      keysToRemove.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(CLEAN_STORAGE_VERSION, 'true');
    }
  } catch (err) {
    console.warn('Dummy data purge error:', err);
  }
}

// Auto-run upon import
runDummyDataPurge();
