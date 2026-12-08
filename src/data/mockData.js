// INOCARE 360 – Realistic Healthcare Ecosystem Data

export const DOCTORS = [
  {
    id: 'doc-rahul',
    name: 'Dr. Rahul Patil',
    title: 'MD, DM (Consultant Senior Cardiologist)',
    specialty: 'Cardiology',
    experience: '12+ Years Experience',
    rating: 4.96,
    reviewsCount: 168,
    availability: 'Mon - Sat',
    timing: '10:00 AM - 02:00 PM',
    fee: '$100',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Rahul Patil is an acclaimed cardiologist specializing in preventive cardiology, coronary interventions, non-invasive imaging, and hypertension management.',
    education: 'MBBS, MD (Medicine), DM (Cardiology), FACC',
    hospital: 'INOCARE Cardiology & Heart Institute, Wing B',
    availableSlots: ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '01:00 PM', '01:30 PM'],
  },
  {
    id: 'doc-1',
    name: 'Dr. Sarah Jenkins',
    title: 'MD, FACC (Senior Cardiologist)',
    specialty: 'Cardiology',
    experience: '14+ Years Experience',
    rating: 4.9,
    reviewsCount: 148,
    availability: 'Mon - Fri',
    timing: '09:00 AM - 04:00 PM',
    fee: '$120',
    image: '/hero-doctor.jpg',
    bio: 'Dr. Sarah Jenkins is an internationally acclaimed board-certified Cardiologist specializing in preventive cardiology, coronary artery disease management, and advanced cardiac imaging.',
    education: 'Harvard Medical School, MD (Cardiovascular Disease)',
    hospital: 'INOCARE Central Medical Pavilion, Wing A',
    availableSlots: ['09:00 AM', '10:30 AM', '11:45 AM', '02:00 PM', '03:15 PM'],
  },
  {
    id: 'doc-2',
    name: 'Dr. Alexander Vance',
    title: 'MD, PhD (Consultant Neurologist)',
    specialty: 'Neurology',
    experience: '18+ Years Experience',
    rating: 4.95,
    reviewsCount: 184,
    availability: 'Mon, Wed, Fri',
    timing: '10:00 AM - 05:00 PM',
    fee: '$150',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Alexander Vance leads the Neuroscience Department at INOCARE, specializing in neurodegenerative therapies, headache disorders, and clinical neuromuscular diagnostics.',
    education: 'Johns Hopkins School of Medicine, MD & PhD',
    hospital: 'INOCARE Neurosciences Center of Excellence',
    availableSlots: ['10:00 AM', '11:30 AM', '02:30 PM', '04:00 PM'],
  },
  {
    id: 'doc-3',
    name: 'Dr. Emily Chen',
    title: 'MBBS, FAAP (Pediatric Care Specialist)',
    specialty: 'Pediatrics',
    experience: '11+ Years Experience',
    rating: 4.88,
    reviewsCount: 210,
    availability: 'Tue - Sat',
    timing: '08:30 AM - 03:30 PM',
    fee: '$95',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Emily Chen is dedicated to compassionate child healthcare, developmental milestones monitoring, pediatric immunization, and adolescent medicine.',
    education: 'Stanford University Medical School, Pediatrics Residency',
    hospital: 'INOCARE Women & Children Care Wing',
    availableSlots: ['08:30 AM', '10:00 AM', '11:15 AM', '01:30 PM', '02:45 PM'],
  },
  {
    id: 'doc-4',
    name: 'Dr. Marcus Rodriguez',
    title: 'MS, FRCS (Orthopedic Surgeon)',
    specialty: 'Orthopedics',
    experience: '15+ Years Experience',
    rating: 4.92,
    reviewsCount: 165,
    availability: 'Mon - Thu',
    timing: '09:30 AM - 04:30 PM',
    fee: '$140',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Marcus Rodriguez specializes in arthroscopic joint reconstruction, sports injury rehabilitation, spinal alignment, and minimally invasive knee and hip surgery.',
    education: 'Oxford Medical Fellowship, MS Orthopedics',
    hospital: 'INOCARE Orthopedics & Sports Medicine Institute',
    availableSlots: ['09:30 AM', '11:00 AM', '01:30 PM', '03:30 PM'],
  },
  {
    id: 'doc-5',
    name: 'Dr. Priya Sharma',
    title: 'MD, DVD (Clinical & Aesthetic Dermatologist)',
    specialty: 'Dermatology',
    experience: '10+ Years Experience',
    rating: 4.85,
    reviewsCount: 132,
    availability: 'Mon - Sat',
    timing: '11:00 AM - 06:00 PM',
    fee: '$85',
    image: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Priya Sharma offers comprehensive dermatology care ranging from psoriasis and eczema therapies to laser skin rejuvenation and dermatologic surgery.',
    education: 'Columbia University College of Physicians and Surgeons',
    hospital: 'INOCARE Dermatology & Aesthetics Care Unit',
    availableSlots: ['11:00 AM', '12:30 PM', '02:00 PM', '04:15 PM'],
  },
  {
    id: 'doc-6',
    name: 'Dr. David Miller',
    title: 'MD, FACP (Internal Medicine & General Physician)',
    specialty: 'General Medicine',
    experience: '12+ Years Experience',
    rating: 4.9,
    reviewsCount: 196,
    availability: 'Daily',
    timing: '08:00 AM - 08:00 PM',
    fee: '$70',
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. David Miller provides comprehensive whole-person health evaluations, diabetes and metabolic disease management, and prompt treatment for acute viral illnesses.',
    education: 'University of Chicago Pritzker School of Medicine',
    hospital: 'INOCARE Primary & Urgent Care Center',
    availableSlots: ['08:00 AM', '09:30 AM', '11:00 AM', '02:00 PM', '05:30 PM'],
  },
];

export const CLINICAL_DEPARTMENTS = [
  {
    id: 'cardio',
    name: 'Cardiovascular Sciences',
    specialty: 'Cardiology',
    doctorId: 'doc-1',
    iconName: 'HeartPulse',
    color: '#0D47A1',
    bg: '#EBF3FF',
    tagline: 'Precision Heart & Vascular Interventions',
    description: 'Comprehensive non-invasive diagnostics, advanced cardiac catheterization, coronary angioplasty, electrophysiology, and preventive cardiology programs overseen by senior fellows.',
    features: [
      '24/7 Primary Angioplasty & Emergency Cath Lab',
      '256-Slice Dual-Source Cardiac CT Angiography',
      'Transesophageal 3D Echocardiography (TEE)',
      'Heart Failure Management & Pacemaker Clinic',
    ],
    timing: '24/7 Emergency • OPD: Mon - Sat (8 AM - 6 PM)',
  },
  {
    id: 'neuro',
    name: 'Neurosciences & Spine Institute',
    specialty: 'Neurology',
    doctorId: 'doc-2',
    iconName: 'Brain',
    color: '#1565C0',
    bg: '#E3F2FD',
    tagline: 'Advanced Brain, Spine & Neuromuscular Care',
    description: 'Dedicated team of neurologists, neurosurgeons, and neuro-rehabilitation therapists diagnosing and treating complex stroke, epilepsy, movement disorders, and minimally invasive spinal decompression.',
    features: [
      'Dedicated Acute Stroke Rapid Thrombolysis Unit',
      'Intraoperative Neuro-Navigation & Brain Mapping',
      'Comprehensive Epilepsy Video-EEG Monitoring Suite',
      'Robotic Minimally Invasive Spine Surgery',
    ],
    timing: '24/7 Stroke Desk • OPD: Mon - Fri (9 AM - 5 PM)',
  },
  {
    id: 'pediatric',
    name: 'Pediatrics & Neonatal Care (NICU)',
    specialty: 'Pediatrics',
    doctorId: 'doc-3',
    iconName: 'Baby',
    color: '#43A047',
    bg: '#E8F5E9',
    tagline: 'Gentle, Compassionate Care for Newborns & Children',
    description: 'From neonatal intensive care to adolescent medicine, our pediatric team delivers developmental milestone screenings, childhood immunizations, and pediatric emergency care with warmth and empathy.',
    features: [
      'Level-III Tertiary Neonatal Intensive Care Unit (NICU)',
      'Full Childhood Immunization & Pediatric Allergy Clinic',
      'Pediatric Emergency Resuscitation Bay',
      'Pediatric Cardiology & Child Developmental Assessment',
    ],
    timing: '24/7 Pediatric Emergency • OPD: Daily (8:30 AM - 6 PM)',
  },
  {
    id: 'ortho',
    name: 'Orthopedics & Joint Reconstruction',
    specialty: 'Orthopedics',
    doctorId: 'doc-4',
    iconName: 'Bone',
    color: '#00BFA5',
    bg: '#E0F2F1',
    tagline: 'Mobility Restoration & Sports Medicine',
    description: 'Pioneering robotic joint replacement, arthroscopic ligament reconstruction, fracture trauma care, and dedicated musculoskeletal physiotherapy to restore pain-free movement.',
    features: [
      'Robotic-Arm Assisted Total Knee & Hip Replacement',
      'Sports Injury Arthroscopic ACL/Meniscus Repair',
      'Geriatric Fracture & Osteoporosis Management',
      'Advanced Hydrotherapy & Physical Rehabilitation Suite',
    ],
    timing: 'Trauma 24/7 • OPD: Mon - Sat (9 AM - 5 PM)',
  },
  {
    id: 'derma',
    name: 'Dermatology & Skin Care Clinic',
    specialty: 'Dermatology',
    doctorId: 'doc-5',
    iconName: 'Sparkles',
    color: '#E91E63',
    bg: '#FCE4EC',
    tagline: 'Advanced Clinical & Cosmetic Dermatology',
    description: 'Comprehensive dermatologic consultations, laser skincare, allergy treatments, and aesthetic therapies.',
    features: [
      'Advanced Laser Skin Resurfacing',
      'Psoriasis & Eczema Targeted Phototherapy',
      'Comprehensive Mole & Skin Cancer Screening',
      'Allergy Patch Testing & Trichology Clinic',
    ],
    timing: 'OPD: Mon - Sat (11 AM - 6 PM)',
  },
  {
    id: 'general',
    name: 'Primary Care & Internal Medicine',
    specialty: 'General Medicine',
    doctorId: 'doc-6',
    iconName: 'Stethoscope',
    color: '#475569',
    bg: '#F1F5F9',
    tagline: 'Comprehensive Preventive & Routine Adult Medicine',
    description: 'Complete family healthcare, chronic lifestyle disease monitoring, metabolic syndromes, and urgent care.',
    features: [
      'Annual Executive Health Screenings',
      'Hypertension & Type 2 Diabetes Management',
      'Infectious Disease Triage & Flu Vaccination',
      'Geriatric Whole-Person Coordinated Care',
    ],
    timing: '24/7 Urgent Care • OPD: Daily (8 AM - 8 PM)',
  },
];

export const getDepartmentByDoctor = (doctorIdOrSpecialty) => {
  if (!doctorIdOrSpecialty) return null;
  const doc = DOCTORS.find(
    (d) => d.id === doctorIdOrSpecialty || d.specialty.toLowerCase() === doctorIdOrSpecialty.toLowerCase()
  );
  const specialty = doc ? doc.specialty : doctorIdOrSpecialty;
  return (
    CLINICAL_DEPARTMENTS.find(
      (dept) =>
        dept.specialty.toLowerCase() === specialty.toLowerCase() ||
        dept.id === doctorIdOrSpecialty ||
        dept.name.toLowerCase() === doctorIdOrSpecialty.toLowerCase()
    ) || null
  );
};

export const SERVICES = [
  {
    id: 'srv-1',
    name: 'Doctor Consultation',
    iconName: 'Stethoscope',
    description: 'Connect with certified medical specialists across 30+ clinical departments for personalized examinations and evidence-based treatment plans.',
    highlight: 'In-person & HD Video',
    color: '#0D47A1',
    bgColor: '#EBF3FF',
  },
  {
    id: 'srv-2',
    name: 'Appointment Booking',
    iconName: 'Calendar',
    description: 'Fast, hassle-free online scheduling. Choose your preferred doctor, time slot, and medical department in under 60 seconds.',
    highlight: 'Instant Digital Confirmation',
    color: '#43A047',
    bgColor: '#E8F5E9',
  },
  {
    id: 'srv-3',
    name: 'Laboratory Tests',
    iconName: 'TestTube',
    description: 'Comprehensive pathology, molecular diagnostics, biochemical profiles, and preventive wellness checkups with doorstep sample collection.',
    highlight: 'NABL Certified Labs',
    color: '#00BFA5',
    bgColor: '#E0F2F1',
  },
  {
    id: 'srv-4',
    name: 'Medical Reports',
    iconName: 'FileText',
    description: 'Instant secure cloud access to your diagnostic results, historical trends, and encrypted clinical records anytime from any device.',
    highlight: '100% Encrypted & HIPAA Compliant',
    color: '#1976D2',
    bgColor: '#E3F2FD',
  },
  {
    id: 'srv-5',
    name: 'Online Prescription',
    iconName: 'Pill',
    description: 'Verified digital e-prescriptions with structured dosage guidelines, medicine interaction alerts, and one-click pharmacy dispensing.',
    highlight: 'QR Verified Digital Rx',
    color: '#2E7D32',
    bgColor: '#E8F5E9',
  },
  {
    id: 'srv-6',
    name: 'Emergency Services',
    iconName: 'Ambulance',
    description: '24/7 dedicated rapid response ambulance hotline, trauma critical care coordination, and immediate ICU bed allocation.',
    highlight: 'Emergency Response in <15 Mins',
    color: '#C62828',
    bgColor: '#FFEBEE',
  },
];

export const WHY_CHOOSE_US = [
  {
    title: 'Experienced Doctors',
    description: 'Over 250+ top-tier board-certified specialists with international qualifications and verified clinical track records.',
  },
  {
    title: 'Easy Appointment Booking',
    description: 'Frictionless 3-step digital booking with live calendar sync, zero waiting queues, and automatic reminders.',
  },
  {
    title: 'Secure Medical Records',
    description: 'Bank-grade 256-bit AES encryption protecting your personal health records, diagnoses, and lab histories.',
  },
  {
    title: 'Online Reports',
    description: 'Real-time diagnostic report delivery directly to your smartphone with AI-assisted explanation of reference ranges.',
  },
  {
    title: '24/7 Support',
    description: 'Round-the-clock emergency desk, multi-channel triage nurse chat, and dedicated patient advocacy support.',
  },
];

export const HOW_IT_WORKS = [
  {
    step: 1,
    title: 'Register',
    description: 'Create your secure INOCARE 360 patient profile with basic health details in less than 2 minutes.',
    iconName: 'UserCheck',
  },
  {
    step: 2,
    title: 'Find Doctor',
    description: 'Filter our medical directory by specialty, experience, verified patient ratings, and hospital locations.',
    iconName: 'Search',
  },
  {
    step: 3,
    title: 'Book Appointment',
    description: 'Choose your convenient date, select an open time slot, and specify consultation preferences.',
    iconName: 'CalendarCheck',
  },
  {
    step: 4,
    title: 'Get Consultation',
    description: 'Meet your doctor in-clinic or via secure HD video call and receive your verified digital prescription.',
    iconName: 'Activity',
  },
];

export const INITIAL_USER = {
  id: 'usr-9941',
  fullName: 'Patient User',
  email: 'patient@inocare360.com',
  phone: '',
  dob: '',
  gender: '',
  bloodGroup: '',
  address: '',
  emergencyContact: '',
  allergies: '',
  chronicConditions: '',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  patientId: '',
  memberSince: '',
};

export const INITIAL_APPOINTMENTS = [];
export const INITIAL_NOTIFICATIONS = [];
export const INITIAL_MEDICAL_RECORDS = [];
export const INITIAL_PRESCRIPTIONS = [];
export const INITIAL_LAB_REPORTS = [];
export const INITIAL_PAYMENTS = [];
