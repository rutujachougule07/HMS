// Clean one-time local storage utility to ensure all dashboard & Super Admin data is purged cleanly
const CLEAN_STORAGE_VERSION = 'inocare_dummy_purged_v7';

const DASHBOARD_DATA_KEYS = [
  'inocare_registered_users',
  'inocare_deleted_pharmacy_keys',
  'inocare_hosp_profile',
  'inocare_hosp_settings',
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
  'inocare_doctor_user',
  'inocare_doctor_patients',
  'inocare_doctor_appointments',
  'inocare_doctor_prescriptions',
  'inocare_doctor_reports',
  'inocare_doctor_consultations',
  'inocare_lab_profile',
  'inocare_lab_tests',
  'inocare_lab_bookings',
  'inocare_lab_samples',
  'inocare_lab_processing',
  'inocare_lab_reports',
  'inocare_lab_payments',
  'inocare_pharmacy_profile',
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
  'inocare_admin_lab_categories',
  'inocare_admin_lab_bookings',
  'inocare_admin_pharmacies',
  'inocare_admin_medicines',
  'inocare_admin_medicine_categories',
  'inocare_admin_pharmacy_orders',
  'inocare_admin_appointments',
  'inocare_admin_payments',
  'inocare_admin_inquiries',
  'inocare_admin_notifications',
  'inocare_admin_audit_logs',
  'inocare_admin_cms',
  'inocare_admin_cms_articles',
  'inocare_admin_cms_categories',
  'inocare_admin_cms_blogs',
  'inocare_admin_cms_diseases',
  'inocare_admin_cms_treatments',
  'inocare_admin_cms_videos',
  'inocare_admin_cms_media',
  'inocare_admin_accounts',
  'inocare_hospital_admissions',
  'inocare_hospital_staff',
  'inocare_op_emergencies',
  'inocare_op_ambulances',
  'inocare_appointments',
  'inocare_records',
  'inocare_prescriptions',
  'inocare_lab_reports',
  'inocare_payments',
  'inocare_notifications',
  'inocare_firestore_purged_v6',
];

const DYNAMIC_PREFIXES_TO_REMOVE = [
  'inocare_hosp_',
  'inocare_hospital_',
  'inocare_doctor_',
  'inocare_lab_',
  'inocare_pharmacy_',
  'inocare_demo_seeded_',
  'inocare_dummy_purged_',
];

export function runDummyDataPurge(force = false) {
  if (typeof window === 'undefined') return;

  try {
    if (force || !localStorage.getItem(CLEAN_STORAGE_VERSION)) {
      DASHBOARD_DATA_KEYS.forEach((k) => localStorage.removeItem(k));

      // Remove any dynamically scoped per-account keys from previous sessions
      const allKeys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) allKeys.push(key);
      }
      allKeys.forEach((key) => {
        if (
          key !== CLEAN_STORAGE_VERSION &&
          DYNAMIC_PREFIXES_TO_REMOVE.some((prefix) => key.startsWith(prefix))
        ) {
          localStorage.removeItem(key);
        }
      });

      // Clear stale portal-specific cached sessions so active tabs reset cleanly
      try {
        sessionStorage.removeItem('inocare_doctor_user');
        sessionStorage.removeItem('inocare_hospital_admin_user');
        sessionStorage.removeItem('inocare_hospital_admin_token');
      } catch {}

      localStorage.setItem(CLEAN_STORAGE_VERSION, 'true');
      try {
        window.dispatchEvent(new Event('inocare_admin_data_purged'));
      } catch {}
    }
  } catch (err) {
    console.warn('Dashboard data purge error:', err);
  }
}

// Auto-run upon import
runDummyDataPurge();
