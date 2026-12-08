// Mock Data for INOCARE 360 Diagnostic Laboratory Portal
// Covers all 10 core modules: Dashboard, Profile, Tests, Pricing,
// Bookings, Sample Collection, Processing Stages, Report Upload, Reports Archive, Payments

export const DEFAULT_LAB_PROFILE = {
  id: 'lab-apex-01',
  name: 'Apex NABL Diagnostic & Pathology Laboratories',
  ownerName: 'Dr. Arvind Deshmukh, MD Pathologist',
  contact: '+91 98220 54321',
  email: 'lab.admin@inocare360.com',
  address: 'Plot No. 45, Medical Enclave, Karve Road',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411004',
  registrationNumber: 'NABL-MC-3490-MH',
  accreditation: 'NABL Accredited & ICMR Approved ISO 15189:2022',
  workingHours: 'Monday - Sunday: 07:00 AM - 09:30 PM (24/7 Emergency Sampling)',
  logo: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300&auto=format&fit=crop&q=80',
  availableServices: [
    'Hematology & Hemoglobin Analysis',
    'Clinical Biochemistry & Enzymes',
    'Endocrinology & Thyroid Assays',
    'Clinical Pathology & Urine Routine',
    'Microbiology & Serology',
    'Digital Radiology (High-Res X-Ray)',
    'Advanced MRI & CT Scan Diagnostic Imaging',
    'Home Sample Collection Service',
  ],
  description:
    'Apex NABL Diagnostic Centre is an ISO 15189:2022 accredited diagnostic facility equipped with state-of-the-art Beckman Coulter, Roche Cobas and Siemens automated analyzers, ensuring precision clinical lab testing with rapid same-day report publishing.',
  isVerified: true,
  verificationBadge: 'Verified & Active Diagnostic Centre',
  establishedYear: '2015',
};

export const INITIAL_TEST_CATALOG = [];
export const INITIAL_BOOKINGS = [];
export const INITIAL_SAMPLES = [];

export const PROCESSING_STAGES = [
  'Sample Collected',
  'Processing Started',
  'Under Testing',
  'Testing Completed',
  'Report Pending',
  'Report Uploaded',
];

export const INITIAL_PROCESSING_TESTS = [];
export const INITIAL_REPORTS = [];
export const INITIAL_PAYMENTS = [];
