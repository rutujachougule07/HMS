import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase';

const PUBLIC_APP_CONFIG_KEYS = new Set([
  'inocare_hero_content',
  'inocare_about_content',
  'inocare_contact_content',
  'inocare_services',
  'inocare_services_content',
  'inocare_health_hub_config',
]);

const STAFF_APP_CONFIG_KEYS = new Set([
  ...PUBLIC_APP_CONFIG_KEYS,
  'inocare_admin_settings',
]);

// Maps localStorage array keys to Firestore collection names defined in firestore.rules
const STORAGE_TO_COLLECTION = {
  // Public CMS
  inocare_admin_cms_articles: 'cms_articles',
  inocare_admin_cms_categories: 'cms_categories',
  inocare_admin_cms_blogs: 'cms_blogs',
  inocare_admin_cms_diseases: 'cms_diseases',
  inocare_admin_cms_treatments: 'cms_treatments',
  inocare_admin_cms_videos: 'cms_videos',
  inocare_admin_cms_media: 'cms_media',

  // Public Directory & Catalogs
  inocare_admin_doctors: 'doctors',
  inocare_admin_hospitals: 'hospitals',
  inocare_admin_labs: 'labs',
  inocare_admin_pharmacies: 'pharmacies',
  inocare_lab_tests: 'lab_tests',
  inocare_admin_lab_tests: 'admin_lab_tests',
  inocare_admin_lab_categories: 'admin_lab_categories',
  inocare_pharmacy_medicines: 'pharmacy_medicines',
  inocare_admin_medicines: 'admin_medicines',
  inocare_admin_medicine_categories: 'admin_medicine_categories',

  // Auth, Onboarding & RBAC
  inocare_registered_users: 'users',
  inocare_admin_accounts: 'admins',
  inocare_admin_roles: 'roles',

  // Public Contact Inquiries
  inocare_admin_inquiries: 'inquiries',

  // Operational & Patient Shared
  inocare_admin_patients: 'patients',
  inocare_appointments: 'appointments',
  inocare_admin_appointments: 'admin_appointments',
  inocare_op_emergencies: 'emergencies',
  inocare_op_ambulances: 'ambulances',
  inocare_admin_notifications: 'admin_notifications',
  inocare_admin_audit_logs: 'audit_logs',
  inocare_admin_payments: 'admin_payments',
  inocare_records: 'patient_records',
  inocare_prescriptions: 'patient_prescriptions',
  inocare_payments: 'patient_payments',
  inocare_notifications: 'patient_notifications',

  // Hospital Portal & Admin Hospital
  inocare_hosp_patients: 'hospital_patients',
  inocare_hosp_admissions: 'hospital_admissions',
  inocare_hospital_admissions: 'admin_hospital_admissions',
  inocare_hosp_discharges: 'hospital_discharges',
  inocare_hosp_beds: 'hospital_beds',
  inocare_hosp_doctors: 'hospital_doctors',
  inocare_hosp_staff: 'hospital_staff',
  inocare_hospital_staff: 'admin_hospital_staff',
  inocare_hosp_appointments: 'hospital_appointments',
  inocare_hosp_records: 'hospital_records',
  inocare_hosp_bills: 'hospital_bills',
  inocare_hosp_notifs: 'hospital_notifications',

  // Doctor Portal
  inocare_doctor_appointments: 'doctor_appointments',
  inocare_doctor_patients: 'doctor_patients',
  inocare_doctor_prescriptions: 'doctor_prescriptions',
  inocare_doctor_consultations: 'doctor_consultations',
  inocare_doctor_reports: 'doctor_reports',

  // Lab Portal & Admin Lab
  inocare_lab_bookings: 'lab_bookings',
  inocare_admin_lab_bookings: 'admin_lab_bookings',
  inocare_lab_samples: 'lab_samples',
  inocare_lab_processing: 'lab_processing',
  inocare_lab_reports: 'lab_reports',
  inocare_lab_payments: 'lab_payments',

  // Pharmacy Portal & Admin Pharmacy
  inocare_pharmacy_inventory: 'pharmacy_inventory',
  inocare_pharmacy_expiry: 'pharmacy_expiry',
  inocare_pharmacy_orders: 'pharmacy_orders',
  inocare_admin_pharmacy_orders: 'admin_pharmacy_orders',
  inocare_pharmacy_prescriptions: 'pharmacy_prescriptions',
  inocare_pharmacy_bills: 'pharmacy_bills',
  inocare_pharmacy_deliveries: 'pharmacy_deliveries',
};

const STORAGE_UPDATE_EVENTS = {
  inocare_hero_content: 'inocare_hero_updated',
  inocare_admin_doctors: 'inocare_doctors_updated',
  inocare_hosp_doctors: 'inocare_doctors_updated',
  inocare_admin_hospitals: 'inocare_hospitals_updated',
  inocare_admin_labs: 'inocare_labs_updated',
  inocare_admin_pharmacies: 'inocare_pharmacies_updated',
  inocare_admin_patients: 'inocare_patients_updated',
  inocare_registered_users: 'inocare_patients_updated',
  inocare_appointments: 'inocare_appointments_updated',
  inocare_admin_appointments: 'inocare_appointments_updated',
  inocare_hosp_appointments: 'inocare_appointments_updated',
  inocare_doctor_appointments: 'inocare_appointments_updated',
  inocare_lab_bookings: 'inocare_lab_bookings_updated',
  inocare_admin_lab_bookings: 'inocare_lab_bookings_updated',
  inocare_lab_reports: 'inocare_lab_reports_updated',
  inocare_prescriptions: 'inocare_prescriptions_updated',
  inocare_pharmacy_orders: 'inocare_pharmacy_orders_updated',
  inocare_admin_pharmacy_orders: 'inocare_pharmacy_orders_updated',
  inocare_pharmacy_prescriptions: 'inocare_pharmacy_prescriptions_updated',
  inocare_notifications: 'inocare_notifications_updated',
  inocare_admin_notifications: 'inocare_admin_notifications_updated',
  inocare_admin_inquiries: 'inocare_inquiry_added',
};

const URL_FIELDS = new Set([
  'image',
  'avatar',
  'thumbnail',
  'thumbnailUrl',
  'url',
  'videoUrl',
  'authorImage',
  'website',
  'logo',
  'fileUrl',
  'reportUrl',
  'doctorImage',
]);

const EMAIL_FIELDS = new Set([
  'email',
  'adminEmail',
  'doctorEmail',
  'patientEmail',
  'labEmail',
  'actorEmail',
]);

const NUMERIC_FIELDS = new Set([
  'age',
  'patientAge',
  'amount',
  'totalAmount',
  'paidAmount',
  'price',
  'finalPrice',
  'mrp',
  'discount',
  'discountPrice',
  'stock',
  'minStock',
  'purchaseQuantity',
  'quantity',
  'rating',
  'reviewsCount',
  'experienceYears',
  'feeNumeric',
  'totalBeds',
  'beds',
  'availableBeds',
  'icuBeds',
  'emergencyBeds',
  'availableTestsCount',
  'views',
  'itemCount',
  'userCount',
  'timestamp',
  '_orderIndex',
]);

const BOOLEAN_FIELDS = new Set([
  'featured',
  'isActive',
  'verified',
  'emergencyAvailable',
  'sampleCollectionHome',
  'isVerified',
  'fastingRequired',
  'prescriptionRequired',
  'homeCollection',
  'isFirebaseAuth',
  'isSystem',
  'read',
  'deletedByPatient',
  'deletedByLab',
]);

const ALLOWED_FIELDS_GROUPS = {
  cms: {
    maxKeys: 45,
    fields: [
      'id', 'slug', 'title', 'name', 'category', 'categorySlug', 'status',
      'summary', 'description', 'content', 'excerpt', 'author', 'authorRole',
      'authorImage', 'publishedDate', 'scheduledDate', 'readTime', 'featured',
      'views', 'tags', 'image', 'thumbnail', 'thumbnailUrl', 'url', 'videoUrl',
      'duration', 'color', 'icon', 'itemCount', 'symptoms', 'causes', 'riskFactors',
      'prevention', 'diagnosis', 'treatmentOptions', 'procedures', 'recoveryTime',
      'costRange', 'department', 'specialty', 'keyPoints', 'faqs', 'sections',
      'type', 'mimeType', 'fileSize', 'alt', 'uploadedBy', 'date',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'createdAt', 'updatedAt',
    ],
  },
  doctor: {
    maxKeys: 45,
    fields: [
      'id', 'name', 'title', 'specialty', 'specialization', 'qualification',
      'qualificationSubtitle', 'experience', 'experienceYears',
      'registrationNumber', 'registrationAuthority', 'badgeText',
      'email', 'phone', 'rating', 'reviewsCount', 'availability', 'timing',
      'fee', 'feeNumeric', 'hospital', 'hospitalId', 'hospitalName',
      'department', 'address', 'city', 'image', 'avatar', 'bio', 'education',
      'availableSlots', 'approvalStatus', 'accountStatus', 'status',
      'joinedDate', 'rejectionReason', 'languages', 'consultationTypes',
      'isActive', 'verified', 'featured', 'licenseNumber',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'createdAt', 'updatedAt',
    ],
  },
  facility: {
    maxKeys: 45,
    fields: [
      'id', 'name', 'code', 'type', 'hospitalType', 'city', 'state', 'pincode',
      'address', 'phone', 'contact', 'contactNumber', 'emergencyHelpline',
      'email', 'website', 'accreditation', 'registrationNumber', 'licenseNumber',
      'pharmacistRegNo', 'gstNumber', 'establishedYear', 'rating',
      'totalBeds', 'beds', 'availableBeds', 'icuBeds', 'emergencyBeds',
      'emergencyAvailable', 'approvalStatus', 'accountStatus', 'status',
      'rejectionReason', 'adminName', 'adminEmail', 'adminPhone',
      'ownerName', 'headDoctor', 'manager', 'pharmacistDetails',
      'labUserId', 'pharmacyUserId', 'availableTestsCount',
      'sampleCollectionHome', 'turnaroundTimeAvg', 'openingClosingTime',
      'deliveryAvailability', 'workingHours', 'description',
      'departments', 'facilities', 'availableServices', 'image', 'logo',
      'isVerified', 'verificationBadge',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'createdAt', 'updatedAt',
    ],
  },
  catalog: {
    maxKeys: 45,
    fields: [
      'id', 'code', 'name', 'title', 'testName', 'category', 'categoryId',
      'description', 'price', 'finalPrice', 'mrp', 'discount', 'discountPrice',
      'fee', 'sampleType', 'turnaroundTime', 'fastingRequired', 'preparation',
      'parameters', 'labId', 'labName', 'labEmail', 'pharmacyId', 'pharmacyName',
      'manufacturer', 'composition', 'dosageForm', 'strength', 'packSize',
      'stock', 'minStock', 'prescriptionRequired', 'status', 'isActive',
      'image', 'icon', 'color', 'itemCount', 'slug', 'tags', 'homeCollection',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'createdAt', 'updatedAt',
    ],
  },
  user: {
    maxKeys: 45,
    fields: [
      'id', 'uid', 'fullName', 'name', 'hospitalName', 'pharmacyName', 'labName',
      'email', 'phone', 'dob', 'gender', 'bloodGroup', 'emergencyContact',
      'role', 'title', 'patientId', 'code', 'hospitalId', 'labId', 'pharmacyId',
      'registrationNumber', 'hospitalType', 'type', 'specialty', 'hospital',
      'totalBeds', 'availableBeds', 'city', 'state', 'address', 'accreditation',
      'emergencyAvailable', 'approvalStatus', 'accountStatus', 'status',
      'registeredDate', 'createdAt', 'memberSince', 'avatar', 'isFirebaseAuth',
      'rejectionReason',
      '_docId', '_orderIndex', '_updatedAt', 'updatedAt',
    ],
  },
  admin: {
    maxKeys: 30,
    fields: [
      'id', 'uid', 'fullName', 'name', 'username', 'email', 'phone',
      'mobileNumber', 'role', 'roleLabel', 'department', 'status',
      'assignedSections', 'avatar', 'lastLogin', 'createdAt',
      'isFirebaseAuth', '_docId', '_orderIndex', '_updatedAt', 'updatedAt',
    ],
  },
  role: {
    maxKeys: 15,
    fields: [
      'id', 'name', 'code', 'description', 'userCount', 'isSystem',
      'permissions', '_docId', '_orderIndex', '_updatedAt', 'createdAt', 'updatedAt',
    ],
  },
  inquiry: {
    maxKeys: 16,
    fields: [
      'id', 'fullName', 'email', 'phone', 'department', 'departmentLabel',
      'message', 'status', 'submittedAt', 'timestamp', 'responseNote',
      'respondedBy', 'respondedAt', '_docId', '_orderIndex', '_updatedAt', 'uid',
    ],
  },
  notification: {
    maxKeys: 16,
    fields: [
      'id', 'title', 'message', 'description', 'time', 'read', 'type', 'link',
      'uid', 'patientUid', 'userId', 'hospitalId', 'targetRole',
      '_docId', '_orderIndex', '_updatedAt', 'createdAt',
    ],
  },
  audit: {
    maxKeys: 16,
    fields: [
      'id', 'action', 'details', 'actor', 'actorEmail', 'actorRole', 'module',
      'timestamp', 'time', 'date', 'ipAddress', 'severity',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'createdAt',
    ],
  },
  patient: {
    maxKeys: 40,
    fields: [
      'id', 'uid', 'patientUid', 'userId', 'patientId', 'name', 'fullName',
      'email', 'phone', 'age', 'dob', 'gender', 'bloodGroup', 'address',
      'city', 'emergencyContact', 'allergies', 'chronicConditions',
      'status', 'verificationStatus', 'registrationChannel',
      'registeredDate', 'joinedDate', 'lastLogin', 'loginDevice',
      'ipAddress', 'avatar', 'notes', 'primaryDoctor', 'hospitalId',
      '_docId', '_orderIndex', '_updatedAt', 'createdAt', 'updatedAt',
    ],
  },
  appointment: {
    maxKeys: 40,
    fields: [
      'id', 'appointmentId', 'uid', 'patientUid', 'userId',
      'doctorId', 'doctorName', 'doctorEmail', 'doctorSpecialty', 'department',
      'doctorImage', 'patientId', 'patientName', 'patientPhone', 'patientEmail',
      'hospitalId', 'hospitalName', 'date', 'appointmentDate', 'time', 'timeSlot',
      'type', 'consultationType', 'status', 'paymentStatus', 'room', 'fee',
      'symptoms', 'reason', 'notes', 'prescriptionId',
      '_docId', '_orderIndex', '_updatedAt', 'createdAt', 'updatedAt',
    ],
  },
  record: {
    maxKeys: 30,
    fields: [
      'id', 'uid', 'patientUid', 'userId', 'patientId', 'patientName',
      'title', 'doctor', 'doctorId', 'department', 'hospitalId', 'date',
      'category', 'fileSize', 'fileType', 'fileUrl', 'summary', 'notes',
      'diagnosis', 'status',
      '_docId', '_orderIndex', '_updatedAt', 'createdAt', 'updatedAt',
    ],
  },
  prescription: {
    maxKeys: 35,
    fields: [
      'id', 'prescriptionId', 'uid', 'patientUid', 'userId',
      'patientId', 'patientName', 'patientAge', 'patientGender',
      'doctorId', 'doctorName', 'hospitalId', 'hospitalName',
      'date', 'diagnosis', 'medications', 'medicines', 'instructions',
      'notes', 'followUpDate', 'status', 'verifiedBy', 'dispensedBy',
      '_docId', '_orderIndex', '_updatedAt', 'createdAt', 'updatedAt',
    ],
  },
  payment: {
    maxKeys: 30,
    fields: [
      'id', 'uid', 'patientUid', 'userId', 'patientId', 'patientName',
      'invoiceId', 'receiptId', 'transactionId', 'title', 'description',
      'category', 'type', 'amount', 'currency', 'method', 'paymentMethod',
      'status', 'date', 'paidAt', 'labId', 'pharmacyId', 'hospitalId',
      '_docId', '_orderIndex', '_updatedAt', 'createdAt', 'updatedAt',
    ],
  },
  operational: {
    maxKeys: 35,
    fields: [
      'id', 'title', 'name', 'type', 'patientId', 'patientName', 'patientPhone',
      'location', 'address', 'hospitalId', 'hospitalName', 'driverName',
      'driverPhone', 'vehicleNumber', 'severity', 'priority', 'status',
      'notes', 'date', 'time', 'eta', 'assignedTo',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'patientUid', 'userId',
      'createdAt', 'updatedAt',
    ],
  },
  hospital: {
    maxKeys: 45,
    fields: [
      'id', 'hospitalId', 'hospitalName', 'patientId', 'patientName',
      'name', 'fullName', 'email', 'phone', 'age', 'gender', 'bloodGroup',
      'ward', 'wardType', 'bedNumber', 'roomNumber', 'floor', 'department',
      'role', 'specialty', 'qualification', 'doctorId', 'doctorName',
      'admissionDate', 'dischargeDate', 'date', 'diagnosis', 'summary',
      'notes', 'status', 'type', 'amount', 'totalAmount', 'paidAmount',
      'paymentStatus', 'billDate', 'receiptNo', 'avatar', 'image', 'items',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'patientUid', 'userId',
      'createdAt', 'updatedAt',
    ],
  },
  doctorClinical: {
    maxKeys: 40,
    fields: [
      'id', 'doctorId', 'doctorName', 'patientId', 'patientName',
      'appointmentId', 'title', 'category', 'diagnosis', 'symptoms',
      'summary', 'notes', 'doctorNotes', 'instructions', 'medications',
      'medicines', 'vitals', 'status', 'date', 'followUpDate', 'fileUrl',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'patientUid', 'userId',
      'createdAt', 'updatedAt',
    ],
  },
  lab: {
    maxKeys: 48,
    fields: [
      'id', 'code', 'bookingId', 'sampleId', 'patientId', 'patientName',
      'patientAge', 'patientGender', 'contact', 'patientPhone', 'labId',
      'labName', 'laboratory', 'testId', 'testName', 'testCategory',
      'amount', 'bookingDate', 'appointmentDate', 'testDate', 'uploadDate',
      'date', 'timeSlot', 'bookingType', 'collectionType', 'collectionDate',
      'collectionStaff', 'address', 'paymentStatus', 'bookingStatus',
      'status', 'stage', 'sampleType', 'doctor', 'doctorTechnician',
      'findingsSummary', 'notes', 'parameters', 'deletedByPatient',
      'deletedByLab', 'pdfDataUrl', 'reportUrl',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'patientUid', 'userId',
      'createdAt', 'updatedAt',
    ],
  },
  pharmacy: {
    maxKeys: 45,
    fields: [
      'id', 'orderId', 'pharmacyId', 'pharmacyName', 'patientId',
      'patientName', 'patientPhone', 'contact', 'address', 'deliveryAddress',
      'deliveryPerson', 'deliveryContact', 'dispatchTime', 'estimatedTime',
      'trackingNotes', 'medicineId', 'medicineName', 'batchNumber',
      'expiryDate', 'purchaseQuantity', 'quantity', 'stock', 'amount',
      'totalAmount', 'billDate', 'receiptNo', 'date', 'paymentStatus',
      'status', 'stage', 'notes', 'items', 'medicines', 'doctorName',
      '_docId', '_orderIndex', '_updatedAt', 'uid', 'patientUid', 'userId',
      'createdAt', 'updatedAt',
    ],
  },
};

const COLLECTION_TO_GROUP = {
  cms_articles: 'cms',
  cms_categories: 'cms',
  cms_blogs: 'cms',
  cms_diseases: 'cms',
  cms_treatments: 'cms',
  cms_videos: 'cms',
  cms_media: 'cms',
  doctors: 'doctor',
  hospital_doctors: 'doctor',
  hospitals: 'facility',
  labs: 'facility',
  pharmacies: 'facility',
  lab_tests: 'catalog',
  admin_lab_tests: 'catalog',
  admin_lab_categories: 'catalog',
  pharmacy_medicines: 'catalog',
  admin_medicines: 'catalog',
  admin_medicine_categories: 'catalog',
  users: 'user',
  admins: 'admin',
  roles: 'role',
  inquiries: 'inquiry',
  admin_notifications: 'notification',
  patient_notifications: 'notification',
  hospital_notifications: 'notification',
  audit_logs: 'audit',
  patients: 'patient',
  doctor_patients: 'patient',
  appointments: 'appointment',
  admin_appointments: 'appointment',
  hospital_appointments: 'appointment',
  doctor_appointments: 'appointment',
  patient_records: 'record',
  patient_prescriptions: 'prescription',
  doctor_prescriptions: 'prescription',
  admin_payments: 'payment',
  patient_payments: 'payment',
  lab_payments: 'payment',
  emergencies: 'operational',
  ambulances: 'operational',
  hospital_patients: 'hospital',
  hospital_admissions: 'hospital',
  admin_hospital_admissions: 'hospital',
  hospital_discharges: 'hospital',
  hospital_beds: 'hospital',
  hospital_staff: 'hospital',
  admin_hospital_staff: 'hospital',
  hospital_records: 'hospital',
  hospital_bills: 'hospital',
  doctor_consultations: 'doctorClinical',
  doctor_reports: 'doctorClinical',
  lab_bookings: 'lab',
  admin_lab_bookings: 'lab',
  lab_samples: 'lab',
  lab_processing: 'lab',
  lab_reports: 'lab',
  pharmacy_inventory: 'pharmacy',
  pharmacy_expiry: 'pharmacy',
  pharmacy_orders: 'pharmacy',
  admin_pharmacy_orders: 'pharmacy',
  pharmacy_prescriptions: 'pharmacy',
  pharmacy_bills: 'pharmacy',
  pharmacy_deliveries: 'pharmacy',
};

const USER_OWNED_COLLECTIONS = new Set([
  'patients',
  'appointments',
  'admin_appointments',
  'hospital_appointments',
  'doctor_appointments',
  'patient_records',
  'patient_prescriptions',
  'patient_payments',
  'patient_notifications',
  'lab_bookings',
  'admin_lab_bookings',
  'pharmacy_orders',
  'admin_pharmacy_orders',
]);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const isValidHttpUrl = (val) =>
  typeof val === 'string' &&
  val.length <= 1000 &&
  (val.startsWith('https://') || val.startsWith('http://') || val.startsWith('/'));

const sanitizeDocId = (rawId, fallbackPrefix, index) => {
  const base = String(rawId || `${fallbackPrefix}-${index}`).trim();
  const safe = base.replace(/[/#?\[\]]+/g, '_').slice(0, 120);
  return safe || `${fallbackPrefix}-${index}`;
};

const stripUndefinedDeep = (val) => {
  if (val === undefined) return undefined;
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) {
    return val.map(stripUndefinedDeep).filter((v) => v !== undefined);
  }
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (k === 'password' || k === 'confirmPassword' || k === 'temporaryPassword') continue;
    const cleaned = stripUndefinedDeep(v);
    if (cleaned !== undefined) out[k] = cleaned;
  }
  return out;
};

const sanitizeForCollection = (collectionName, item, orderIndex = 0, options = {}) => {
  if (!item || typeof item !== 'object') return null;
  const groupName = COLLECTION_TO_GROUP[collectionName];
  const group = ALLOWED_FIELDS_GROUPS[groupName];
  if (!group) return null;

  const allowedSet = new Set(group.fields);
  const cleaned = {};
  const currentUid = auth.currentUser?.uid || null;

  for (const key of Object.keys(item)) {
    if (!allowedSet.has(key)) continue;
    if (key === 'password' || key === 'confirmPassword' || key === 'temporaryPassword') continue;

    let value = item[key];
    if (value === undefined) continue;

    if (URL_FIELDS.has(key)) {
      if (value === null || value === '') continue;
      if (!isValidHttpUrl(value)) continue;
    }

    if (EMAIL_FIELDS.has(key)) {
      if (value === null || value === '') {
        if (collectionName === 'users' || collectionName === 'admins' || collectionName === 'inquiries') {
          return null;
        }
        continue;
      }
      const strEmail = String(value).trim();
      if (!EMAIL_REGEX.test(strEmail)) {
        if (collectionName === 'users' || collectionName === 'admins' || collectionName === 'inquiries') {
          return null;
        }
        continue;
      }
      value = strEmail.slice(0, 160);
    }

    if (NUMERIC_FIELDS.has(key)) {
      if (value === null || value === '') continue;
      const num = Number(value);
      if (!Number.isFinite(num)) continue;
      value = num;
    }

    if (BOOLEAN_FIELDS.has(key)) {
      if (value === null) continue;
      value = Boolean(value);
    }

    if (key === 'fee') {
      if (typeof value === 'number') {
        if (!Number.isFinite(value) || value < 0) continue;
      } else if (typeof value === 'string') {
        value = value.slice(0, 40);
      } else if (value !== null) {
        continue;
      }
    }

    if (key === 'pdfDataUrl') {
      if (typeof value !== 'string' || value.length > 200000) continue;
    }

    const sanitizedValue = stripUndefinedDeep(value);
    if (sanitizedValue === undefined) continue;

    if (typeof sanitizedValue === 'string') {
      const cap =
        key === 'content'
          ? 50000
          : key === 'description'
          ? 10000
          : key === 'summary' || key === 'notes' || key === 'doctorNotes' || key === 'findingsSummary'
          ? 5000
          : key === 'pdfDataUrl'
          ? 200000
          : 2000;
      cleaned[key] = sanitizedValue.slice(0, cap);
    } else if (Array.isArray(sanitizedValue)) {
      cleaned[key] = sanitizedValue.slice(0, 100);
    } else {
      cleaned[key] = sanitizedValue;
    }
  }

  // Enforce required fields per collection rule
  if (groupName === 'doctor' && (!cleaned.name || String(cleaned.name).trim().length < 2)) {
    cleaned.name = String(item.fullName || item.name || 'Specialist Doctor').trim().slice(0, 160);
  }
  if (groupName === 'facility' && (!cleaned.name || String(cleaned.name).trim().length < 2)) {
    cleaned.name = String(item.hospitalName || item.labName || item.pharmacyName || item.name || 'Healthcare Facility').trim().slice(0, 200);
  }
  if (groupName === 'record' && !cleaned.title) {
    cleaned.title = String(item.name || item.category || 'Medical Record').slice(0, 250);
  }
  if (groupName === 'notification' && !cleaned.title) {
    cleaned.title = String(item.message || 'Notification').slice(0, 200);
  }
  if (groupName === 'audit' && !cleaned.action) {
    cleaned.action = 'System Activity';
  }
  if (groupName === 'user') {
    if (!cleaned.email || !cleaned.role) return null;
    if (options.selfRegister && cleaned.role !== 'patient') {
      cleaned.approvalStatus = 'Pending Verification';
      cleaned.status = 'Pending';
    }
  }
  if (groupName === 'admin') {
    if (!cleaned.email || !cleaned.role || !cleaned.status) return null;
  }
  if (groupName === 'role') {
    if (!cleaned.name || !cleaned.code || !cleaned.permissions) return null;
  }
  if (groupName === 'inquiry') {
    if (!cleaned.id || !cleaned.fullName || !cleaned.email || !cleaned.message || !cleaned.status) {
      return null;
    }
    if (cleaned.status === 'New') {
      delete cleaned.respondedBy;
      delete cleaned.respondedAt;
    }
  }

  // Attach ownership uid for authenticated writes when missing
  if (currentUid && USER_OWNED_COLLECTIONS.has(collectionName)) {
    const explicitUid = cleaned.uid || cleaned.patientUid || cleaned.userId;
    if (!cleaned.uid) cleaned.uid = explicitUid || currentUid;
    if (!cleaned.patientUid && allowedSet.has('patientUid')) cleaned.patientUid = explicitUid || currentUid;
  }
  if (currentUid && (collectionName === 'users' || collectionName === 'inquiries') && !cleaned.uid && options.attachUid !== false) {
    cleaned.uid = currentUid;
  }

  const docId = sanitizeDocId(
    options.docIdOverride ||
      (collectionName === 'users' && cleaned.uid
        ? cleaned.uid
        : cleaned._docId || cleaned.id || cleaned.code || cleaned.slug),
    collectionName,
    orderIndex
  );
  if (allowedSet.has('_docId')) cleaned._docId = docId;
  if (allowedSet.has('_orderIndex')) cleaned._orderIndex = Math.max(0, Math.min(1000000, Number(orderIndex) || 0));
  if (allowedSet.has('_updatedAt')) cleaned._updatedAt = new Date().toISOString();

  // Enforce maxKeys cap in firestore.rules by keeping essential keys first
  const keys = Object.keys(cleaned);
  if (keys.length > group.maxKeys) {
    const priority = new Set([
      'id', 'uid', 'patientUid', 'userId', 'email', 'role', 'name', 'fullName',
      'title', 'description', 'message', 'type', 'link', 'time', 'read',
      'status', 'approvalStatus', 'createdAt', '_docId', '_orderIndex', '_updatedAt',
    ]);
    const trimmed = {};
    for (const k of keys) {
      if (priority.has(k)) trimmed[k] = cleaned[k];
    }
    for (const k of keys) {
      if (Object.keys(trimmed).length >= group.maxKeys) break;
      if (!(k in trimmed)) trimmed[k] = cleaned[k];
    }
    return { docId, data: trimmed };
  }

  return { docId, data: cleaned };
};

let initialized = false;
let isHydrating = false;
let nativeSetItem = null;
let nativeRemoveItem = null;
const debounceTimers = new Map();
const lastSyncedHashes = new Map(); // key -> Map<docId, jsonHash>
const lastConfigHashes = new Map(); // configKey -> jsonHash

const writeLocalSilently = (key, serialized) => {
  isHydrating = true;
  try {
    if (nativeSetItem) {
      nativeSetItem.call(localStorage, key, serialized);
    } else {
      localStorage.setItem(key, serialized);
    }
  } finally {
    isHydrating = false;
  }
};

const emitLocalUpdateEvent = (key) => {
  const evt = STORAGE_UPDATE_EVENTS[key];
  if (evt) {
    try {
      window.dispatchEvent(new Event(evt));
    } catch {}
  }
};

const isAdminSessionActive = () => {
  try {
    const raw = sessionStorage.getItem('inocare_admin_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      return Boolean(parsed && (parsed.role === 'super_admin' || parsed.role === 'admin'));
    }
    const uRaw = sessionStorage.getItem('inocare_user');
    if (uRaw) {
      const parsed = JSON.parse(uRaw);
      return Boolean(parsed && (parsed.role === 'super_admin' || parsed.role === 'admin'));
    }
  } catch {}
  return false;
};

const syncAppConfigKey = async (key, rawValue) => {
  if (!auth.currentUser) return;
  try {
    const parsed = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
    const cleanedValue = stripUndefinedDeep(parsed);
    const payload = {
      key,
      value: cleanedValue ?? null,
      updatedAt: new Date().toISOString(),
    };
    const hash = JSON.stringify(cleanedValue);
    if (lastConfigHashes.get(key) === hash) return;
    await setDoc(doc(db, 'app_configs', key), payload);
    lastConfigHashes.set(key, hash);
  } catch (err) {
    if (err?.code !== 'permission-denied') {
      console.warn(`Firestore config sync skipped for ${key}:`, err?.message || err);
    }
  }
};

const syncCollectionKey = async (key, rawValue) => {
  const collectionName = STORAGE_TO_COLLECTION[key];
  if (!collectionName) return;

  let list;
  try {
    list = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
  } catch {
    return;
  }
  if (!Array.isArray(list)) return;

  // Inquiries allow public unauthenticated creation (new items only), while all other collections require auth
  const currentUser = auth.currentUser;
  if (!currentUser && collectionName !== 'inquiries') return;

  const isAdmin = isAdminSessionActive();
  const prevMap = lastSyncedHashes.get(key) || new Map();
  const nextMap = new Map();
  const writes = [];

  for (let i = 0; i < list.length; i++) {
    const rawItem = list[i];
    if (!rawItem || typeof rawItem !== 'object') continue;

    // Non-admin users should only sync their own user document in `users`
    if (collectionName === 'users' && !isAdmin) {
      const itemUid = rawItem.uid || rawItem.id;
      if (!currentUser || (itemUid !== currentUser.uid && rawItem.email?.toLowerCase() !== currentUser.email?.toLowerCase())) {
        continue;
      }
    }

    // Non-admin users should only sync their own patient notifications via collection watcher;
    // cross-patient notifications created by clinicians are pushed via savePatientNotificationToFirestore
    if (collectionName === 'patient_notifications' && !isAdmin) {
      const targetUid = rawItem.uid || rawItem.patientUid || rawItem.userId;
      if (targetUid && currentUser && targetUid !== currentUser.uid) {
        continue;
      }
    }

    const sanitized = sanitizeForCollection(collectionName, rawItem, i, {
      docIdOverride: collectionName === 'users' && !isAdmin && currentUser ? currentUser.uid : undefined,
      selfRegister: collectionName === 'users' && !isAdmin,
    });
    if (!sanitized) continue;

    const { docId, data } = sanitized;
    const compareCopy = { ...data };
    delete compareCopy._updatedAt;
    const hash = JSON.stringify(compareCopy);

    nextMap.set(docId, hash);
    if (prevMap.get(docId) === hash) continue;

    // For inquiries submitted by non-admins, only create 'New' inquiries (never overwrite existing ones)
    if (collectionName === 'inquiries' && !isAdmin && prevMap.has(docId)) continue;
    // audit_logs are create-only in firestore.rules
    if (collectionName === 'audit_logs' && prevMap.has(docId)) continue;

    writes.push(
      setDoc(doc(db, collectionName, docId), data, { merge: true }).catch((err) => {
        console.warn(`Firestore write failed (${collectionName}/${docId}):`, err?.code || err?.message || err);
      })
    );
  }

  // Handle deleted items when user has already hydrated this key
  const deletions = [];
  if (lastSyncedHashes.has(key) && collectionName !== 'audit_logs' && (isAdmin || collectionName !== 'inquiries')) {
    for (const oldDocId of prevMap.keys()) {
      if (!nextMap.has(oldDocId)) {
        deletions.push(
          deleteDoc(doc(db, collectionName, oldDocId)).catch(() => {})
        );
      }
    }
  }

  lastSyncedHashes.set(key, nextMap);
  if (writes.length > 0 || deletions.length > 0) {
    await Promise.all([...writes, ...deletions]);
  }
};

const scheduleKeySync = (key, rawValue) => {
  if (isHydrating) return;
  if (!STAFF_APP_CONFIG_KEYS.has(key) && !STORAGE_TO_COLLECTION[key]) return;

  if (debounceTimers.has(key)) {
    clearTimeout(debounceTimers.get(key));
  }

  const immediate =
    key === 'inocare_admin_inquiries' ||
    key === 'inocare_registered_users' ||
    key === 'inocare_appointments' ||
    key === 'inocare_lab_bookings';

  const timer = setTimeout(() => {
    debounceTimers.delete(key);
    if (STAFF_APP_CONFIG_KEYS.has(key)) {
      syncAppConfigKey(key, rawValue);
    } else {
      syncCollectionKey(key, rawValue);
    }
  }, immediate ? 40 : 180);

  debounceTimers.set(key, timer);
};

const mergeDocsIntoLocalKey = (key, firestoreDocs) => {
  if (!Array.isArray(firestoreDocs) || firestoreDocs.length === 0) return;

  const sorted = [...firestoreDocs].sort((a, b) => {
    const oa = typeof a._orderIndex === 'number' ? a._orderIndex : Number.MAX_SAFE_INTEGER;
    const ob = typeof b._orderIndex === 'number' ? b._orderIndex : Number.MAX_SAFE_INTEGER;
    return oa - ob;
  });

  let localList = [];
  try {
    const existingRaw = localStorage.getItem(key);
    const parsed = existingRaw ? JSON.parse(existingRaw) : [];
    if (Array.isArray(parsed)) localList = parsed;
  } catch {}

  const byId = new Map();
  localList.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const id = item._docId || item.id || item.email;
    if (id) byId.set(String(id), item);
  });

  const remoteMap = new Map();
  sorted.forEach((docData) => {
    const id = docData._docId || docData.id || docData.email;
    if (id) {
      const existing = byId.get(String(id));
      // Preserve local-only fields (like password hashes for local demo fallback or base64 previews) if present
      byId.set(String(id), existing ? { ...existing, ...docData } : docData);
      const compareCopy = { ...docData };
      delete compareCopy._updatedAt;
      remoteMap.set(String(docData._docId || docData.id), JSON.stringify(compareCopy));
    }
  });

  lastSyncedHashes.set(key, remoteMap);
  const merged = Array.from(byId.values());
  const serialized = JSON.stringify(merged);
  if (localStorage.getItem(key) !== serialized) {
    writeLocalSilently(key, serialized);
    emitLocalUpdateEvent(key);
  }
};

const fetchCollectionSafe = async (collectionName, constraints = []) => {
  try {
    const colRef = collection(db, collectionName);
    const q = constraints.length > 0 ? query(colRef, ...constraints) : colRef;
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return { ...data, id: data.id || d.id, _docId: d.id };
    });
  } catch {
    return [];
  }
};

export const hydratePublicFromFirestore = async () => {
  const configTasks = Array.from(PUBLIC_APP_CONFIG_KEYS).map(async (key) => {
    try {
      const snap = await getDoc(doc(db, 'app_configs', key));
      if (snap.exists()) {
        const data = snap.data();
        if (data && 'value' in data) {
          const serialized = JSON.stringify(data.value);
          lastConfigHashes.set(key, serialized);
          if (localStorage.getItem(key) !== serialized) {
            writeLocalSilently(key, serialized);
            emitLocalUpdateEvent(key);
          }
        }
      }
    } catch {}
  });

  const publicCollections = [
    'inocare_admin_cms_articles',
    'inocare_admin_cms_categories',
    'inocare_admin_cms_blogs',
    'inocare_admin_cms_diseases',
    'inocare_admin_cms_treatments',
    'inocare_admin_cms_videos',
    'inocare_admin_cms_media',
    'inocare_admin_doctors',
    'inocare_admin_hospitals',
    'inocare_admin_labs',
    'inocare_admin_pharmacies',
    'inocare_lab_tests',
    'inocare_admin_lab_tests',
    'inocare_admin_lab_categories',
    'inocare_pharmacy_medicines',
    'inocare_admin_medicines',
    'inocare_admin_medicine_categories',
  ];

  const colTasks = publicCollections.map(async (key) => {
    const docs = await fetchCollectionSafe(STORAGE_TO_COLLECTION[key]);
    if (docs.length > 0) mergeDocsIntoLocalKey(key, docs);
  });

  await Promise.all([...configTasks, ...colTasks]);
};

export const hydrateAuthenticatedFromFirestore = async (firebaseUser) => {
  if (!firebaseUser) return;
  const uid = firebaseUser.uid;

  // Always hydrate own user document
  let currentUserRole = '';
  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists()) {
      const userData = userSnap.data();
      currentUserRole = String(userData?.role || '').toLowerCase();
      mergeDocsIntoLocalKey('inocare_registered_users', [{ ...userData, _docId: userSnap.id }]);
    }
  } catch {}
  if (!currentUserRole) {
    try {
      const sessionUser = JSON.parse(sessionStorage.getItem('inocare_user') || 'null');
      currentUserRole = String(sessionUser?.role || '').toLowerCase();
    } catch {}
  }

  const isAdmin = isAdminSessionActive() || firebaseUser.email?.toLowerCase() === 'admin@inocare360.com';

  if (isAdmin) {
    // One-time Firestore dashboard purge if v7 marker is not yet recorded in Firestore
    try {
      if (!localStorage.getItem('inocare_firestore_purged_v7')) {
        const purgeMarkerRef = doc(db, 'app_configs', 'inocare_dashboard_purge_v7');
        const purgeSnap = await getDoc(purgeMarkerRef);
        if (!purgeSnap.exists()) {
          await purgeAllFirestoreDashboardData();
          await setDoc(purgeMarkerRef, {
            key: 'inocare_dashboard_purge_v7',
            value: true,
            updatedAt: new Date().toISOString(),
          });
          localStorage.setItem('inocare_firestore_purged_v7', 'true');
          return;
        }
        localStorage.setItem('inocare_firestore_purged_v7', 'true');
      }
    } catch {
      // Do not re-hydrate old Firestore docs if admin permission/purge check failed
      return;
    }

    // Hydrate admin settings config
    try {
      const snap = await getDoc(doc(db, 'app_configs', 'inocare_admin_settings'));
      if (snap.exists() && 'value' in snap.data()) {
        const serialized = JSON.stringify(snap.data().value);
        lastConfigHashes.set('inocare_admin_settings', serialized);
        writeLocalSilently('inocare_admin_settings', serialized);
      }
    } catch {}

    const allAdminKeys = Object.keys(STORAGE_TO_COLLECTION);
    await Promise.all(
      allAdminKeys.map(async (key) => {
        const docs = await fetchCollectionSafe(STORAGE_TO_COLLECTION[key]);
        if (docs.length > 0) mergeDocsIntoLocalKey(key, docs);
      })
    );
    return;
  }

  // Non-admin authenticated user: query user-owned documents and permitted portal collections
  const uidScopedKeys = [
    'inocare_admin_patients',
    'inocare_appointments',
    'inocare_admin_appointments',
    'inocare_hosp_appointments',
    'inocare_doctor_appointments',
    'inocare_records',
    'inocare_prescriptions',
    'inocare_payments',
    'inocare_notifications',
    'inocare_lab_bookings',
    'inocare_admin_lab_bookings',
    'inocare_lab_reports',
    'inocare_pharmacy_orders',
    'inocare_admin_pharmacy_orders',
  ];

  await Promise.all(
    uidScopedKeys.map(async (key) => {
      const colName = STORAGE_TO_COLLECTION[key];
      const byUid = await fetchCollectionSafe(colName, [where('uid', '==', uid)]);
      const byPatientUid = await fetchCollectionSafe(colName, [where('patientUid', '==', uid)]);
      const combined = [...byUid, ...byPatientUid];
      if (combined.length > 0) {
        mergeDocsIntoLocalKey(key, combined);
      }
    })
  );

  // Doctors and Labs need to see patient bookings assigned to them across sessions
  if (currentUserRole === 'doctor') {
    const docApptKeys = ['inocare_appointments', 'inocare_admin_appointments', 'inocare_doctor_appointments'];
    await Promise.all(
      docApptKeys.map(async (key) => {
        const docs = await fetchCollectionSafe(STORAGE_TO_COLLECTION[key]);
        if (docs.length > 0) mergeDocsIntoLocalKey(key, docs);
      })
    );
  } else if (currentUserRole === 'lab' || currentUserRole === 'lab_admin') {
    const labKeys = ['inocare_lab_bookings', 'inocare_admin_lab_bookings'];
    await Promise.all(
      labKeys.map(async (key) => {
        const docs = await fetchCollectionSafe(STORAGE_TO_COLLECTION[key]);
        if (docs.length > 0) mergeDocsIntoLocalKey(key, docs);
      })
    );
  }
};

// Explicit Direct Firestore Helpers for critical flows
export const savePatientNotificationToFirestore = async (notif) => {
  if (!notif || typeof notif !== 'object' || !auth.currentUser) return null;
  const targetUid = notif.patientUid || notif.uid || notif.userId;
  if (!targetUid) return null;
  const payload = {
    ...notif,
    uid: targetUid,
    patientUid: targetUid,
    userId: targetUid,
  };
  const sanitized = sanitizeForCollection('patient_notifications', payload, 0);
  if (!sanitized) return null;
  // Keep <= 16 keys for firestore.rules isValidNotification
  delete sanitized.data._orderIndex;
  delete sanitized.data.targetRole;
  if (!sanitized.data.hospitalId) delete sanitized.data.hospitalId;
  await setDoc(doc(db, 'patient_notifications', sanitized.docId), sanitized.data);
  return sanitized.data;
};
export const savePatientPrescriptionToFirestore = async (rx) => {
  if (!rx || typeof rx !== 'object' || !auth.currentUser) return null;
  const targetUid = rx.patientUid || rx.uid || rx.userId;
  if (!targetUid) return null;
  const payload = {
    ...rx,
    uid: targetUid,
    patientUid: targetUid,
    userId: targetUid,
  };
  const sanitized = sanitizeForCollection('patient_prescriptions', payload, 0);
  if (!sanitized) return null;
  await setDoc(doc(db, 'patient_prescriptions', sanitized.docId), sanitized.data, { merge: true });
  return sanitized.data;
};
export const saveInquiryToFirestore = async (inquiry) => {
  const sanitized = sanitizeForCollection('inquiries', inquiry, 0);
  if (!sanitized) return null;
  await setDoc(doc(db, 'inquiries', sanitized.docId), sanitized.data);
  return sanitized.data;
};

export const saveUserProfileToFirestore = async (userRecord, uid, options = {}) => {
  if (!uid) return null;
  const sanitized = sanitizeForCollection('users', { ...userRecord, uid }, 0, {
    docIdOverride: uid,
    selfRegister: options.selfRegister ?? true,
  });
  if (!sanitized) return null;
  await setDoc(doc(db, 'users', uid), sanitized.data, { merge: true });
  return sanitized.data;
};

export const saveAdminProfileToFirestore = async (adminRecord, uid) => {
  if (!uid) return null;
  const sanitized = sanitizeForCollection('admins', { ...adminRecord, uid }, 0, {
    docIdOverride: uid,
  });
  if (!sanitized) return null;
  await setDoc(doc(db, 'admins', uid), sanitized.data, { merge: true });
  return sanitized.data;
};

export const fetchUserProfileFromFirestore = async (uid) => {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { ...snap.data(), _docId: snap.id } : null;
  } catch {
    return null;
  }
};

export const purgeAllFirestoreDashboardData = async () => {
  const preserve = new Set([
    'inocare_admin_accounts',
    'inocare_admin_roles',
  ]);
  const targetCollections = Array.from(
    new Set(
      Object.entries(STORAGE_TO_COLLECTION)
        .filter(([k]) => !preserve.has(k))
        .map(([, col]) => col)
    )
  );
  await Promise.all(
    targetCollections.map(async (colName) => {
      try {
        const snap = await getDocs(collection(db, colName));
        await Promise.all(
          snap.docs.map((d) => deleteDoc(doc(db, colName, d.id)).catch(() => {}))
        );
      } catch {}
    })
  );
  Object.keys(STORAGE_TO_COLLECTION).forEach((k) => {
    if (!preserve.has(k)) {
      lastSyncedHashes.delete(k);
      try {
        localStorage.removeItem(k);
      } catch {}
    }
  });
  try {
    window.dispatchEvent(new Event('inocare_admin_data_purged'));
  } catch {}
};

export const flushKeyToFirestoreNow = async (key) => {
  if (typeof window === 'undefined') return;
  const raw = localStorage.getItem(key);
  if (raw == null) return;
  if (STAFF_APP_CONFIG_KEYS.has(key)) {
    await syncAppConfigKey(key, raw);
  } else if (STORAGE_TO_COLLECTION[key]) {
    await syncCollectionKey(key, raw);
  }
};

export function initFirestoreSync() {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  nativeSetItem = Storage.prototype.setItem;
  nativeRemoveItem = Storage.prototype.removeItem;

  Storage.prototype.setItem = function patchedSetItem(key, value) {
    nativeSetItem.call(this, key, value);
    if (this === window.localStorage && !isHydrating) {
      scheduleKeySync(key, String(value));
    }
  };

  Storage.prototype.removeItem = function patchedRemoveItem(key) {
    nativeRemoveItem.call(this, key);
    if (this === window.localStorage && !isHydrating && STORAGE_TO_COLLECTION[key]) {
      lastSyncedHashes.delete(key);
    }
  };

  // Hydrate public CMS/configs/directories immediately
  hydratePublicFromFirestore().catch(() => {});

  // Hydrate authenticated user data whenever Firebase Auth state changes
  onAuthStateChanged(auth, (firebaseUser) => {
    if (firebaseUser) {
      hydrateAuthenticatedFromFirestore(firebaseUser).catch(() => {});
    }
  });
}
