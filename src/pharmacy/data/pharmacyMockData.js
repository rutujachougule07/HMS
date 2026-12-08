// Mock Data for INOCARE 360 Pharmacy Management System
// Covers all 11 core modules: Dashboard, Registration, Profile, Medicines,
// Inventory, Expiry Tracking, Order Processing, Prescription Verification,
// Billing & Invoicing, Delivery Dispatch, and Sales Analytics.

export const DEFAULT_PHARMACY_PROFILE = {
  id: 'pharma-apex-01',
  name: 'Sanjivani 24x7 Medico & Super Speciality Pharmacy',
  ownerName: 'Vinayak Shinde, B.Pharm',
  contact: '+91 98220 98765',
  email: 'pharmacy.admin@inocare360.com',
  address: 'Shop No. 12-14, Ground Floor, Apollo Medical Complex, FC Road',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411005',
  drugLicenseNumber: 'MH-PUN-20B-349021 & 21B-349022',
  gstNumber: '27AABCS1429B1Z8',
  pharmacistDetails: 'Priyanka Patil (Registered Pharmacist No. 189422)',
  openingClosingTime: '24x7 Open (Round-the-clock Emergency Medical Dispensing)',
  deliveryAvailability: 'Express 30-45 Minute Doorstep Home Delivery Available',
  logo: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=200&auto=format&fit=crop&q=80',
  availableServices: [
    'Prescription Dispensing & E-Rx Verification',
    'Cold Chain Biological & Insulin Storage (2°C - 8°C)',
    'Generic Medicine Counter (Pradhan Mantri Jan Aushadhi)',
    'Express 30-45 Min Patient Home Delivery',
    'Chronic Disease Monthly Pill Refill Programs',
    'Surgical, Ortho Rehabilitation & Diagnostic Devices',
    'Free Blood Pressure & Blood Sugar Checkup Booth',
  ],
  description:
    'Sanjivani 24x7 Medico is a certified FDA Grade-A medical establishment equipped with continuous digital cold-chain monitoring, automated barcode inventory control, and licensed clinical pharmacists ensuring safe, verified medicine dispensing.',
  isVerified: true,
  verificationBadge: 'FDA Licensed & Verified Retail Pharmacy',
  establishedYear: '2016',
};

export const INITIAL_MEDICINES = [];
export const INITIAL_INVENTORY = [];
export const INITIAL_EXPIRY_RECORDS = [];

export const ORDER_STAGES = [
  'New Order',
  'Prescription Verified',
  'Packed & Invoiced',
  'Out for Delivery',
  'Delivered',
];

export const INITIAL_ORDERS = [];
export const INITIAL_PRESCRIPTIONS = [];
export const INITIAL_BILLS = [];
export const INITIAL_DELIVERIES = [];
