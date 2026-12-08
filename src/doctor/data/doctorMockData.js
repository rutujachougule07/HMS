// Mock Data for Doctor Management Portal
// Matching specifications for Dr. Rahul Patil (Cardiologist) & Patient Priya Patil workflow

export const DEFAULT_DOCTORS = [
  {
    id: 'doc-rahul',
    name: 'Dr. Rahul Patil',
    title: 'MD, DM (Consultant Senior Cardiologist)',
    specialty: 'Cardiology',
    qualification: 'MBBS, MD (Medicine), DM (Cardiology), FACC',
    qualificationSubtitle: 'Fellow of the American College of Cardiology (FACC)',
    experience: '12+ Years Experience',
    experienceYears: 12,
    registrationNumber: 'MMC-2014-98421',
    registrationAuthority: 'Active & In Good Standing (Maharashtra Medical Council / National Medical Commission)',
    badgeText: 'MMC Verified Specialist',
    email: 'dr.rahul@inocare.com',
    phone: '+91 98220 54321',
    rating: 4.96,
    reviewsCount: 168,
    availability: 'Mon - Sat',
    timing: '10:00 AM - 02:00 PM',
    fee: '$100.00',
    feeNumeric: 100,
    hospital: 'INOCARE Cardiology & Heart Institute, Wing B',
    address: 'Room 302, 3rd Floor, Cardiovascular Block, INOCARE Hospital',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.',
    approvalStatus: 'Approved',
    accountStatus: 'Active',
    joinedDate: '2024-01-15',
  },
  {
    id: 'doc-sarah',
    name: 'Dr. Sarah Jenkins',
    title: 'MD, FACC (Senior Cardiologist)',
    specialty: 'Cardiology',
    qualification: 'MD, FACC (Harvard Medical School)',
    experience: '14+ Years Experience',
    experienceYears: 14,
    registrationNumber: 'NMC-2012-77192',
    email: 'dr.sarah@inocare.com',
    phone: '+91 98221 44556',
    rating: 4.9,
    reviewsCount: 148,
    availability: 'Mon - Fri',
    timing: '09:00 AM - 04:00 PM',
    fee: '$120.00',
    feeNumeric: 120,
    hospital: 'INOCARE Central Medical Pavilion, Wing A',
    address: 'Room 401, Cardiology Pavilion',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    bio: 'Senior consultant specializing in coronary artery disease management, cardiac MRI, and preventative lipid clinics.',
    approvalStatus: 'Approved',
    accountStatus: 'Active',
    joinedDate: '2023-03-10',
  },
  {
    id: 'doc-rajesh',
    name: 'Dr. Rajesh Kulkarni',
    title: 'MD, DNB (Neurologist)',
    specialty: 'Neurology',
    qualification: 'MBBS, MD, DNB (Neurology)',
    experience: '8+ Years Experience',
    experienceYears: 8,
    registrationNumber: 'MMC-2018-44219',
    email: 'dr.rajesh@inocare.com',
    phone: '+91 97660 11223',
    rating: 4.8,
    reviewsCount: 42,
    availability: 'Mon - Fri',
    timing: '11:00 AM - 03:00 PM',
    fee: '$90.00',
    feeNumeric: 90,
    hospital: 'INOCARE Neurosciences Centre',
    address: 'Room 205, Neuro Block',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
    bio: 'Specialist in stroke recovery, migraine management, and nerve conduction studies.',
    approvalStatus: 'Pending',
    accountStatus: 'Pending Verification',
    joinedDate: '2026-11-20',
  },
];

// Helper to resolve doctor profile from email, name, or arbitrary doctor credentials
export const resolveDoctorProfile = (identifier, existingDoctors = []) => {
  const pool = Array.isArray(existingDoctors) && existingDoctors.length > 0 ? existingDoctors : DEFAULT_DOCTORS;
  if (!identifier) {
    return pool[0] || DEFAULT_DOCTORS[0];
  }

  const clean = String(identifier).trim().toLowerCase();

  // 1. Direct match on id, email, or exact name
  const exactMatch = pool.find(
    (d) =>
      d.id?.toLowerCase() === clean ||
      d.email?.toLowerCase() === clean ||
      d.name?.toLowerCase() === clean
  );
  if (exactMatch) return exactMatch;

  // 2. Partial match on name / email / ID keywords
  const partialMatch = pool.find((d) => {
    const nameLower = d.name?.toLowerCase() || '';
    const emailLower = d.email?.toLowerCase() || '';
    const idLower = d.id?.toLowerCase() || '';
    return (
      clean.includes(nameLower) ||
      nameLower.includes(clean) ||
      clean.includes(emailLower) ||
      emailLower.includes(clean) ||
      clean.includes(idLower)
    );
  });
  if (partialMatch) return partialMatch;

  // 3. Dynamic Doctor Generation from custom name / email entered in Login
  let extractedName = String(identifier).trim();
  if (extractedName.includes('@')) {
    extractedName = extractedName.split('@')[0];
  }
  extractedName = extractedName.replace(/[._\-+]+/g, ' ').trim();
  extractedName = extractedName.replace(/^dr\.?\s+/i, '').trim();
  extractedName = extractedName
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  if (!extractedName) {
    extractedName = 'Specialist Physician';
  }

  const formattedName = `Dr. ${extractedName}`;
  const slug = extractedName.toLowerCase().replace(/\s+/g, '-');
  const emailVal = identifier.includes('@') ? identifier.trim() : `${slug}@inocare.com`;

  return {
    id: `doc-${slug}`,
    name: formattedName,
    title: 'MD, DM (Consultant Senior Specialist)',
    specialty: 'Cardiology & General Medicine',
    qualification: 'MBBS, MD (Medicine), MMC Registered',
    qualificationSubtitle: 'National Medical Commission Verified Specialist',
    experience: '10+ Years Experience',
    experienceYears: 10,
    registrationNumber: `MMC-2018-842${Math.floor(10 + Math.random() * 90)}`,
    registrationAuthority: 'Active & In Good Standing (Maharashtra Medical Council / NMC)',
    badgeText: 'MMC Verified Specialist',
    email: emailVal,
    phone: '+91 98220 54321',
    rating: 4.95,
    reviewsCount: 112,
    availability: 'Mon - Sat',
    timing: '10:00 AM - 02:00 PM',
    fee: '$100.00',
    feeNumeric: 100,
    hospital: 'INOCARE Cardiology & Heart Institute, Wing B',
    address: 'Room 302, 3rd Floor, Cardiovascular Block, INOCARE Hospital',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: `${formattedName} is an acclaimed specialist providing patient-focused diagnostic care, clinical excellence, preventive treatment, and modern outpatient consultation.`,
    approvalStatus: 'Approved',
    accountStatus: 'Active',
    joinedDate: new Date().toISOString().split('T')[0],
  };
};

export const INITIAL_DOCTOR_SCHEDULE = {
  workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  startTime: '10:00',
  endTime: '14:00',
  slotDuration: 30, // in minutes
  breakStart: '12:30',
  breakEnd: '13:00',
  maxPatientsPerSlot: 1,
  leaves: [],
  holidays: [],
};

export const INITIAL_PATIENTS = [];
export const INITIAL_DOCTOR_APPOINTMENTS = [];
export const INITIAL_PRESCRIPTIONS = [];
export const INITIAL_REPORTS = [];
export const INITIAL_CONSULTATION_RECORDS = [];
