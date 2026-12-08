// Mock data for INOCARE 360° Hospital Management System

export const DEFAULT_HOSPITAL_PROFILE = {
  id: 'HOSP-001',
  name: 'INOCARE Central Multi-Specialty Hospital',
  registrationNumber: 'REG-MH-2018-99412',
  hospitalType: 'Super-Specialty Tertiary Care Hospital',
  contactNumber: '+91 20 2568 9900',
  emergencyHelpline: '1800-360-CARE (2273)',
  email: 'admin@central.inocare.com',
  website: 'https://inocare360.com/central-hospital',
  address: '450 Health Pavilion Boulevard, Senapati Bapat Road, Pune, Maharashtra 411016',
  establishedYear: 2018,
  accreditation: 'NABH & NABL Accredited, JCI Gold Certified',
  totalBeds: 0,
  availableBeds: 0,
  icuBeds: 0,
  emergencyBeds: 0,
  logo: '/src/assets/logo/inocare-logo.svg',
  departments: [
    'Cardiology & Cardiac Surgery',
    'Neurology & Neurosurgery',
    'Orthopedics & Joint Replacement',
    'Pediatrics & Neonatology',
    'General Medicine',
    'General Surgery',
    'Obstetrics & Gynecology',
    'Emergency & Trauma Care',
    'Critical Care & ICU',
    'Pathology & Diagnostic Laboratory',
    'Radiology & Advanced Imaging',
    'Pharmacy & Clinical Pharmacology',
  ],
  facilities: [
    '24/7 Level-1 Emergency Trauma Center',
    'Ultra-Modern 3T MRI & 128-Slice CT Scan',
    'Modular Laminar Airflow Operation Theatres (12 OTs)',
    'Advanced Neonatal & Pediatric ICU (NICU/PICU)',
    'In-House 24/7 NABH Certified Blood Bank',
    'Robotic Joint Replacement Suite',
    'Cashless TPA & Corporate Insurance Desk',
    'Fully Automated 24/7 Outpatient & Inpatient Pharmacy',
  ],
  description:
    'INOCARE Central Multi-Specialty Hospital is a premier healthcare institution providing comprehensive tertiary and quaternary care services. Equipped with state-of-the-art medical technology, board-certified surgeons, and dedicated nursing care to ensure compassionate, evidence-based clinical treatment.',
  status: 'Active',
};

export const DEFAULT_HOSPITAL_ADMIN = {
  id: 'HOSP-ADM-01',
  hospitalId: 'HOSP-001',
  hospitalName: 'INOCARE Central Multi-Specialty Hospital',
  fullName: 'Hospital Administrator',
  email: 'hospital.admin@inocare360.com',
  mobileNumber: '+91 98220 12345',
  role: 'hospital_admin',
  roleLabel: 'Hospital Administrator',
  designation: 'Medical Director & Chief Operating Officer',
  department: 'Hospital Administration',
  status: 'Active',
  avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
  joiningDate: '2024-01-01',
};

export const INITIAL_HOSPITAL_PATIENTS = [];
export const INITIAL_HOSPITAL_BEDS = [];
export const INITIAL_HOSPITAL_ADMISSIONS = [];
export const INITIAL_HOSPITAL_DISCHARGES = [];
export const INITIAL_HOSPITAL_DOCTORS = [];
export const INITIAL_HOSPITAL_STAFF = [];
export const INITIAL_HOSPITAL_APPOINTMENTS = [];
export const INITIAL_HOSPITAL_RECORDS = [];
export const INITIAL_HOSPITAL_BILLS = [];
export const INITIAL_HOSPITAL_NOTIFICATIONS = [];
