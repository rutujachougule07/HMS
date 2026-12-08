import React, { useState, useMemo, useEffect } from 'react';
import {
  FlaskConical,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Tag,
  FileCheck,
  Eye,
  Edit,
  Trash2,
  Building2,
  Phone,
  Mail,
  MapPin,
  User,
  Home,
  Printer,
  Download,
  ShieldCheck,
  Check,
  X,
  AlertCircle,
  Calendar,
  Activity,
  FileText,
  Sparkles,
  RefreshCw,
  Layers,
  Microscope,
  TestTube,
  UserCheck,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import RowActionsDropdown from '../components/RowActionsDropdown';
import AccountStatusSelect from '../components/AccountStatusSelect';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  INITIAL_LAB_CATEGORIES,
  INITIAL_LAB_BOOKINGS,
} from '../data/adminMockData';

// Available Accreditations List
const ACCREDITATION_OPTIONS = [
  'NABL (ISO 15189)',
  'CAP Accredited',
  'AERB Approved',
  'ISO 9001:2015',
  'CLIA Certified',
  'NABH Quality Standard',
];

// Fallback helper to provide rich details for any lab facility
const getLabDetails = (lab) => {
  return {
    establishedYear: lab.establishedYear || 2018,
    headDoctor: lab.headDoctor || 'Dr. Samantha Wu, MD (Chief Pathologist)',
    directorLicense: lab.directorLicense || 'PATH-REG-2016-8841',
    address: lab.address || 'Hospital Pavilion, Wing C - Level 1',
    city: lab.city || 'Central City',
    phone: lab.phone || '+1 (800) 360-LABS',
    email: lab.email || 'diagnostics@inocare360.com',
    equipmentList: lab.equipmentList || [
      'Roche Cobas 8000 Modular Analyzer Series',
      'Sysmex XN-1000 Automated Hematology Analyzer',
      'Siemens Somatom 128-Slice Dual-Source CT',
      'Bio-Rad D-10 HbA1c HPLC Analyzer',
      'Abbott Architect i2000SR Immunoassay System',
    ],
    qualityAuditScore: lab.qualityAuditScore || '98.5%',
    sampleCollectionHome: lab.sampleCollectionHome !== undefined ? lab.sampleCollectionHome : true,
    turnaroundTimeAvg: lab.turnaroundTimeAvg || '6 Hours',
    certifications: [
      {
        name: 'NABL (ISO 15189:2012) Medical Laboratories',
        certNo: 'MC-2940-NABL',
        validTill: '2027-12-31',
        status: lab.approvalStatus === 'Approved' ? 'Verified' : 'Under Review',
      },
      {
        name: 'CAP (College of American Pathologists)',
        certNo: 'CAP-INTL-9042',
        validTill: '2026-10-15',
        status: lab.approvalStatus === 'Approved' ? 'Verified' : 'Under Review',
      },
      {
        name: 'State Bio-Medical Waste (BMW) Clearance',
        certNo: 'BMW-PCB-2024-88',
        validTill: '2028-04-30',
        status: 'Verified',
      },
      {
        name: 'AERB Radiation Safety Clearance',
        certNo: 'AERB-RAD-7719',
        validTill: '2027-08-20',
        status: 'Verified',
      },
    ],
  };
};

export default function LabManagement() {
  const {
    labs,
    labTests,
    addLab,
    updateLab,
    approveLab,
    rejectLab,
    deleteLab,
    addLabTest,
    updateLabTest,
    deleteLabTest,
  } = useAdmin();

  // -------------------------------------------------------------------------
  // ACTIVE NAVIGATION TAB: 'labs' | 'tests' | 'categories' | 'bookings'
  // -------------------------------------------------------------------------
  const [activeTab, setActiveTab] = useState('labs');
  const [openLabActionRow, setOpenLabActionRow] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // -------------------------------------------------------------------------
  // LOCAL STORAGE STATE FOR CATEGORIES & BOOKINGS
  // -------------------------------------------------------------------------
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_lab_categories');
      return saved ? JSON.parse(saved) : INITIAL_LAB_CATEGORIES;
    } catch {
      return INITIAL_LAB_CATEGORIES;
    }
  });

  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_admin_lab_bookings');
      return saved ? JSON.parse(saved) : INITIAL_LAB_BOOKINGS;
    } catch {
      return INITIAL_LAB_BOOKINGS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('inocare_admin_lab_categories', JSON.stringify(categories));
    } catch (e) {
      console.error(e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('inocare_admin_lab_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error(e);
    }
  }, [bookings]);

  // Sub-filter tabs inside Diagnostic Centres ('all' | 'pending' | 'approved' | 'rejected' | 'inactive')
  const [labFilterTab, setLabFilterTab] = useState('all');

  // Sub-filter for Tests (Category Pill)
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [selectedLabFilter, setSelectedLabFilter] = useState('All');

  // Sub-filter for Bookings
  const [bookingFilterTab, setBookingFilterTab] = useState('all');

  // -------------------------------------------------------------------------
  // MODAL STATES
  // -------------------------------------------------------------------------
  // 1. Lab Modals
  const [selectedLab, setSelectedLab] = useState(null);
  const [addLabModalOpen, setAddLabModalOpen] = useState(false);
  const [verifyLabModalOpen, setVerifyLabModalOpen] = useState(false);
  const [editLabModalOpen, setEditLabModalOpen] = useState(false);
  const [rejectDialog, setRejectDialog] = useState({ open: false, lab: null, reason: 'Calibration audit or certification documentation incomplete' });

  // 2. Test Modals
  const [selectedTest, setSelectedTest] = useState(null);
  const [addTestModalOpen, setAddTestModalOpen] = useState(false);
  const [editTestModalOpen, setEditTestModalOpen] = useState(false);
  const [viewTestModalOpen, setViewTestModalOpen] = useState(false);

  // 3. Category Modals
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);

  // 4. Booking Modals
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [viewBookingModalOpen, setViewBookingModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  // 5. Delete Dialog
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, type: 'lab' }); // 'lab' | 'test' | 'category' | 'booking'

  // -------------------------------------------------------------------------
  // FORM STATES
  // -------------------------------------------------------------------------
  // Lab Form Data
  const [labFormData, setLabFormData] = useState({
    name: '',
    city: 'Central City',
    address: '',
    headDoctor: 'Dr. Samantha Wu, MD',
    phone: '+1 (800) 360-LABS',
    email: '',
    accreditation: 'NABL (ISO 15189) & CAP Accredited',
    availableTestsCount: 120,
    sampleCollectionHome: true,
    turnaroundTimeAvg: '6 Hours',
    approvalStatus: 'Approved',
    status: 'Active',
  });

  // Test Form Data
  const [testFormData, setTestFormData] = useState({
    testName: '',
    category: 'Biochemistry',
    labId: 'lab-01',
    price: 45.0,
    tat: '6 Hours',
    sampleType: 'Blood (Serum)',
    fastingRequired: true,
    status: 'Active',
    instructions: '12-hour overnight fasting required. Water is permitted.',
  });

  // Category Form Data
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    code: '',
    description: '',
    standardTat: '4 - 6 Hours',
    sampleType: 'Blood (Serum / Plasma)',
    fastingCommon: true,
    status: 'Active',
  });

  // -------------------------------------------------------------------------
  // KPI METRICS
  // -------------------------------------------------------------------------
  const totalLabsCount = (labs || []).length;
  const activeLabsCount = (labs || []).filter((l) => l.status === 'Active').length;
  const pendingLabsCount = (labs || []).filter((l) => l.approvalStatus === 'Pending Verification' || l.approvalStatus === 'Pending').length;
  const rejectedLabsCount = (labs || []).filter((l) => l.approvalStatus === 'Rejected').length;
  const totalTestsCount = (labTests || []).length;
  const totalBookingsCount = (bookings || []).length;
  const pendingBookingsCount = (bookings || []).filter((b) => b.status === 'Scheduled' || b.status === 'Sample Collected').length;

  // -------------------------------------------------------------------------
  // FILTERED LABS
  // -------------------------------------------------------------------------
  const filteredLabs = useMemo(() => {
    let result = labs || [];
    if (labFilterTab === 'pending') {
      result = result.filter((l) => l.approvalStatus === 'Pending Verification' || l.approvalStatus === 'Pending');
    } else if (labFilterTab === 'approved') {
      result = result.filter((l) => l.approvalStatus === 'Approved');
    } else if (labFilterTab === 'rejected') {
      result = result.filter((l) => l.approvalStatus === 'Rejected');
    } else if (labFilterTab === 'inactive') {
      result = result.filter((l) => l.status === 'Inactive');
    }
    return result;
  }, [labs, labFilterTab]);

  // -------------------------------------------------------------------------
  // FILTERED TESTS
  // -------------------------------------------------------------------------
  const filteredTests = useMemo(() => {
    let result = labTests || [];
    if (selectedCategoryFilter !== 'All') {
      result = result.filter((t) => t.category === selectedCategoryFilter || (t.category && t.category.includes(selectedCategoryFilter)));
    }
    if (selectedLabFilter !== 'All') {
      result = result.filter((t) => t.labId === selectedLabFilter);
    }
    return result;
  }, [labTests, selectedCategoryFilter, selectedLabFilter]);

  // -------------------------------------------------------------------------
  // FILTERED BOOKINGS
  // -------------------------------------------------------------------------
  const filteredBookings = useMemo(() => {
    let result = bookings || [];
    if (bookingFilterTab === 'scheduled') {
      result = result.filter((b) => b.status === 'Scheduled');
    } else if (bookingFilterTab === 'collected') {
      result = result.filter((b) => b.status === 'Sample Collected');
    } else if (bookingFilterTab === 'processing') {
      result = result.filter((b) => b.status === 'Processing in Analyzer');
    } else if (bookingFilterTab === 'completed') {
      result = result.filter((b) => b.status === 'Report Generated');
    }
    return result;
  }, [bookings, bookingFilterTab]);

  // -------------------------------------------------------------------------
  // LAB HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddLab = () => {
    setLabFormData({
      name: '',
      city: 'Central City',
      address: '',
      headDoctor: 'Dr. Samantha Wu, MD',
      phone: '+1 (800) 360-LABS',
      email: '',
      accreditation: 'NABL (ISO 15189) & CAP Accredited',
      availableTestsCount: 95,
      sampleCollectionHome: true,
      turnaroundTimeAvg: '6 Hours',
      approvalStatus: 'Approved',
      status: 'Active',
    });
    setAddLabModalOpen(true);
  };

  const handleSaveAddLab = (e) => {
    e.preventDefault();
    if (!labFormData.name.trim()) return;

    addLab({
      ...labFormData,
      name: labFormData.name.trim(),
      email: labFormData.email.trim() || `lab.${Date.now().toString().slice(-4)}@inocare360.com`,
    });
    setAddLabModalOpen(false);
    showToast(`✓ Diagnostic Centre "${labFormData.name}" successfully registered!`);
  };

  const handleOpenEditLab = (lab) => {
    setSelectedLab(lab);
    setLabFormData({
      name: lab.name || '',
      city: lab.city || 'Central City',
      address: lab.address || '',
      headDoctor: lab.headDoctor || 'Dr. Samantha Wu, MD',
      phone: lab.phone || '',
      email: lab.email || '',
      accreditation: lab.accreditation || 'NABL & CAP Certified',
      availableTestsCount: lab.availableTestsCount || lab.testsOfferedCount || 100,
      sampleCollectionHome: lab.sampleCollectionHome !== undefined ? lab.sampleCollectionHome : true,
      turnaroundTimeAvg: lab.turnaroundTimeAvg || '6 Hours',
      approvalStatus: lab.approvalStatus || 'Approved',
      status: lab.status || 'Active',
    });
    setEditLabModalOpen(true);
  };

  const handleSaveEditLab = (e) => {
    e.preventDefault();
    if (!selectedLab) return;

    updateLab(selectedLab.id, labFormData);
    setEditLabModalOpen(false);
    showToast(`✓ Diagnostic Centre "${labFormData.name}" profile updated.`);
  };

  const handleViewVerifyLab = (lab) => {
    setSelectedLab(lab);
    setVerifyLabModalOpen(true);
  };

  const handleApproveLabDirect = (lab) => {
    approveLab(lab.id);
    showToast(`✓ Diagnostic Centre "${lab.name}" is now Approved & Certified.`);
    if (verifyLabModalOpen && selectedLab?.id === lab.id) {
      setSelectedLab({ ...selectedLab, approvalStatus: 'Approved', status: 'Active' });
    }
  };

  const handleOpenRejectDialog = (lab) => {
    setRejectDialog({
      open: true,
      lab,
      reason: 'NABL calibration audit missing or bio-waste certification expired.',
    });
  };

  const handleConfirmRejectLab = () => {
    if (!rejectDialog.lab) return;
    if (rejectLab) {
      rejectLab(rejectDialog.lab.id, rejectDialog.reason);
    } else {
      updateLab(rejectDialog.lab.id, {
        approvalStatus: 'Rejected',
        status: 'Inactive',
        rejectionReason: rejectDialog.reason,
      });
    }
    showToast(`✕ Registration for "${rejectDialog.lab.name}" has been Rejected.`);
    setRejectDialog({ open: false, lab: null, reason: '' });
    if (verifyLabModalOpen && selectedLab?.id === rejectDialog.lab.id) {
      setSelectedLab({ ...selectedLab, approvalStatus: 'Rejected', status: 'Inactive' });
    }
  };

  // Status Toggle for Diagnostic Centre (Active / Inactive)
  const handleToggleLabStatus = (lab, newStatus) => {
    updateLab(lab.id, { status: newStatus });
    showToast(`Diagnostic facility status set to ${newStatus}.`);
  };

  // Approval Status change via dropdown
  const handleApprovalChange = (lab, newApproval) => {
    if (newApproval === 'Approved') {
      approveLab(lab.id);
      showToast(`✓ Lab "${lab.name}" Approved.`);
    } else if (newApproval === 'Rejected') {
      handleOpenRejectDialog(lab);
    } else {
      updateLab(lab.id, { approvalStatus: 'Pending Verification', status: 'Pending' });
      showToast(`Lab "${lab.name}" set to Pending Verification.`);
    }
  };

  // -------------------------------------------------------------------------
  // TEST HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddTest = () => {
    setTestFormData({
      testName: '',
      category: 'Biochemistry',
      labId: labs[0]?.id || 'lab-01',
      price: 45.0,
      tat: '6 Hours',
      sampleType: 'Blood (Serum)',
      fastingRequired: true,
      status: 'Active',
      instructions: '12-hour overnight fasting required. Water is permitted.',
    });
    setAddTestModalOpen(true);
  };

  const handleSaveAddTest = (e) => {
    e.preventDefault();
    if (!testFormData.testName.trim()) return;

    addLabTest({
      ...testFormData,
      testName: testFormData.testName.trim(),
      name: testFormData.testName.trim(),
      price: Number(testFormData.price),
    });
    setAddTestModalOpen(false);
    showToast(`✓ Diagnostic Test "${testFormData.testName}" added to catalog.`);
  };

  const handleOpenEditTest = (test) => {
    setSelectedTest(test);
    setTestFormData({
      testName: test.testName || test.name || '',
      category: test.category || 'Biochemistry',
      labId: test.labId || labs[0]?.id || 'lab-01',
      price: test.price || 50.0,
      tat: test.tat || test.turnaroundTime || '6 Hours',
      sampleType: test.sampleType || 'Blood (Serum)',
      fastingRequired: !!test.fastingRequired,
      status: test.status || 'Active',
      instructions: test.instructions || 'Standard sample collection protocol.',
    });
    setEditTestModalOpen(true);
  };

  const handleSaveEditTest = (e) => {
    e.preventDefault();
    if (!selectedTest) return;

    updateLabTest(selectedTest.id, {
      ...testFormData,
      name: testFormData.testName,
      price: Number(testFormData.price),
    });
    setEditTestModalOpen(false);
    showToast(`✓ Diagnostic test "${testFormData.testName}" price and specifications updated.`);
  };

  const handleToggleTestStatus = (test, newStatus) => {
    updateLabTest(test.id, { status: newStatus });
    showToast(`Test availability status set to ${newStatus}.`);
  };

  // -------------------------------------------------------------------------
  // CATEGORY HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddCategory = () => {
    setIsEditingCategory(false);
    setCategoryFormData({
      name: '',
      code: '',
      description: '',
      standardTat: '4 - 6 Hours',
      sampleType: 'Blood (Serum / Plasma)',
      fastingCommon: false,
      status: 'Active',
    });
    setCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat) => {
    setSelectedCategory(cat);
    setIsEditingCategory(true);
    setCategoryFormData({
      name: cat.name || '',
      code: cat.code || '',
      description: cat.description || '',
      standardTat: cat.standardTat || '4 - 6 Hours',
      sampleType: cat.sampleType || 'Blood',
      fastingCommon: !!cat.fastingCommon,
      status: cat.status || 'Active',
    });
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!categoryFormData.name.trim()) return;

    if (isEditingCategory && selectedCategory) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === selectedCategory.id
            ? { ...c, ...categoryFormData, name: categoryFormData.name.trim() }
            : c
        )
      );
      showToast(`✓ Category "${categoryFormData.name}" updated.`);
    } else {
      const newCat = {
        ...categoryFormData,
        id: `cat-${Date.now().toString().slice(-4)}`,
        name: categoryFormData.name.trim(),
        code: categoryFormData.code.trim().toUpperCase() || 'CAT-GEN',
        testsCount: 0,
      };
      setCategories((prev) => [newCat, ...prev]);
      showToast(`✓ New Test Category "${categoryFormData.name}" created.`);
    }
    setCategoryModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // BOOKINGS HANDLERS
  // -------------------------------------------------------------------------
  const handleUpdateBookingStatus = (bookingId, newStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );
    showToast(`Booking ${bookingId} status updated to "${newStatus}".`);
  };

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setViewBookingModalOpen(true);
  };

  const handleOpenReport = (booking) => {
    setSelectedBooking(booking);
    setReportModalOpen(true);
  };

  // -------------------------------------------------------------------------
  // CSV EXPORT HANDLERS (Excel Date Fix: ="YYYY-MM-DD" & UTF-8 BOM)
  // -------------------------------------------------------------------------
  const exportLabsCSV = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const headers = [
      'Lab ID',
      'Diagnostic Centre Name',
      'Code',
      'City',
      'Physical Address',
      'Chief Pathologist / Director',
      'Contact Phone',
      'Email Address',
      'Accreditations',
      'Available Tests Count',
      'Home Sample Collection',
      'Average TAT',
      'Approval Status',
      'Operational Status',
      'Exported Date',
    ];

    const rows = filteredLabs.map((l) => [
      l.id,
      `"${(l.name || '').replace(/"/g, '""')}"`,
      l.code || 'NABL-LAB',
      `"${l.city || ''}"`,
      `"${(l.address || '').replace(/"/g, '""')}"`,
      `"${(l.headDoctor || '').replace(/"/g, '""')}"`,
      l.phone || '',
      l.email || '',
      `"${(l.accreditation || '').replace(/"/g, '""')}"`,
      l.availableTestsCount || l.testsOfferedCount || 100,
      l.sampleCollectionHome ? 'Yes' : 'No',
      l.turnaroundTimeAvg || '6 Hours',
      l.approvalStatus || 'Approved',
      l.status || 'Active',
      `="` + todayStr + `"`,
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Diagnostic_Centres_Report_${todayStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('✓ Diagnostic Centres CSV exported successfully.');
  };

  const exportTestsCSV = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const headers = [
      'Test ID',
      'Diagnostic Test Name',
      'Category / Discipline',
      'Assigned Lab ID',
      'Sample Type',
      'Fasting Required',
      'Turnaround Time (TAT)',
      'Standard Price ($)',
      'Availability Status',
      'Exported Date',
    ];

    const rows = filteredTests.map((t) => [
      t.id,
      `"${(t.testName || t.name || '').replace(/"/g, '""')}"`,
      `"${t.category || ''}"`,
      t.labId || 'lab-01',
      `"${t.sampleType || 'Blood'}"`,
      t.fastingRequired ? 'Yes' : 'No',
      `"${t.tat || t.turnaroundTime || '6 Hours'}"`,
      Number(t.price || 0).toFixed(2),
      t.status || 'Active',
      `="` + todayStr + `"`,
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Diagnostic_Tests_Catalog_${todayStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('✓ Test Catalog CSV exported successfully.');
  };

  const exportBookingsCSV = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const headers = [
      'Booking ID',
      'Patient Name',
      'Age/Gender',
      'Contact Phone',
      'Test Name',
      'Category',
      'Assigned Lab',
      'Collection Type',
      'Scheduled Date',
      'Time Slot',
      'Tariff Amount ($)',
      'Payment Status',
      'Sample Status',
      'Barcode',
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      `"${(b.patientName || '').replace(/"/g, '""')}"`,
      `"${b.patientAge || ''}/${b.patientGender || ''}"`,
      b.patientPhone || '',
      `"${(b.testName || '').replace(/"/g, '""')}"`,
      `"${b.testCategory || ''}"`,
      `"${(b.labName || '').replace(/"/g, '""')}"`,
      `"${b.collectionType || 'Walk-in'}"`,
      `="` + (b.bookingDate || todayStr) + `"`,
      `"${b.timeSlot || ''}"`,
      Number(b.amount || 0).toFixed(2),
      `"${b.paymentStatus || 'Paid'}"`,
      b.status || 'Scheduled',
      b.barcode || '',
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Lab_Bookings_Report_${todayStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('✓ Lab Bookings CSV exported successfully.');
  };

  // -------------------------------------------------------------------------
  // TABLE COLUMNS CONFIGURATION
  // -------------------------------------------------------------------------
  // 1. Diagnostic Centres Table Columns (Aligned with Operational Admin flow)
  const labColumns = [
    {
      header: 'Lab ID',
      accessor: 'code',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 700, color: '#0D47A1' }}>
          {val || row.id}
        </span>
      ),
    },
    {
      header: 'Lab Name',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13.5px' }}>{val}</div>
          {row.email && (
            <div style={{ fontSize: '11px', color: '#64748B' }}>{row.email}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Lab Owner Name',
      accessor: 'ownerName',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>
          {val || row.headDoctor || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Location',
      accessor: 'city',
      sortable: true,
      render: (val, row) => `${val || 'Central City'}${row.address ? ` • ${row.address}` : ''}`,
    },
    {
      header: 'Contact No',
      accessor: 'phone',
      render: (val) => val || 'N/A',
    },
    {
      header: 'Account Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const isApproved = (row.approvalStatus || '').toLowerCase() === 'approved';
        const isRejected = (row.approvalStatus || '').toLowerCase() === 'rejected';
        const displayStatus = isApproved ? (val || 'Active') : isRejected ? 'Rejected' : 'Pending Verification';
        return (
          <AccountStatusSelect
            value={displayStatus}
            onChange={(nextStatus) => {
              if (!isApproved && nextStatus === 'Active') {
                approveLab(row.id);
              }
              handleToggleLabStatus(row, nextStatus);
            }}
          />
        );
      },
    },
    {
      header: 'Action',
      accessor: 'id',
      render: (_, row) => {
        const isSuspended = (row.status || '').toLowerCase() === 'inactive' || (row.status || '').toLowerCase() === 'suspended';
        return (
          <RowActionsDropdown
            rowId={row.id}
            activeMenu={openLabActionRow}
            setActiveMenu={setOpenLabActionRow}
            items={[
              {
                label: 'View',
                icon: Eye,
                color: '#1D4ED8',
                hoverBg: '#EFF6FF',
                onClick: () => handleViewVerifyLab(row),
              },
              {
                label: 'Approve',
                icon: CheckCircle2,
                color: '#059669',
                hoverBg: '#ECFDF5',
                onClick: () => handleApproveLabDirect(row),
              },
              {
                label: 'Suspend',
                icon: UserCheck,
                color: '#B45309',
                hoverBg: '#FFFBEB',
                onClick: () => handleToggleLabStatus(row, 'Inactive'),
              },
              {
                label: 'Reject',
                icon: XCircle,
                color: '#D97706',
                hoverBg: '#FFFBEB',
                onClick: () => handleOpenRejectDialog(row),
              },
              {
                label: 'Delete',
                icon: Trash2,
                color: '#DC2626',
                hoverBg: '#FEF2F2',
                dividerBefore: true,
                onClick: () => setDeleteDialog({ open: true, item: row, type: 'lab' }),
              },
            ]}
          />
        );
      },
    },
  ];

  // Actions Dropdown on Diagnostic Centres Table (Icon-only buttons with tooltips)
  const labActions = [
    {
      label: 'Seen',
      tooltip: 'Verify Lab Accreditations & Facilities (तपासणी करणे)',
      type: 'view',
      icon: Eye,
      onClick: (l) => handleViewVerifyLab(l),
    },
    {
      label: 'Edit',
      tooltip: 'Edit Diagnostic Centre Details (माहिती संपादित करणे)',
      type: 'edit',
      icon: Edit,
      onClick: (l) => handleOpenEditLab(l),
    },
    {
      label: 'Tests',
      tooltip: 'View Diagnostic Tests for this Centre (उपलब्ध टेस्ट्स)',
      icon: Microscope,
      color: '#0284C7',
      onClick: (l) => {
        setSelectedLabFilter(l.id);
        setActiveTab('tests');
        showToast(`Showing tests catalog associated with "${l.name}".`);
      },
    },
    {
      label: 'Approve',
      tooltip: 'Approve Centre Registration (मंजूर करा)',
      icon: Check,
      color: '#059669',
      show: (l) => l.approvalStatus === 'Pending Verification' || l.approvalStatus === 'Pending',
      onClick: (l) => handleApproveLabDirect(l),
    },
    {
      label: 'Reject',
      tooltip: 'Reject Centre Registration (नाकारा)',
      icon: XCircle,
      color: '#DC2626',
      show: (l) => l.approvalStatus === 'Pending Verification' || l.approvalStatus === 'Pending',
      onClick: (l) => handleOpenRejectDialog(l),
    },
    {
      label: 'Delete',
      tooltip: 'Remove Diagnostic Centre (काढून टाका)',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (l) => setDeleteDialog({ open: true, item: l, type: 'lab' }),
    },
  ];

  // 2. Diagnostic Tests Table Columns
  const testColumns = [
    {
      header: 'Diagnostic Test Name',
      accessor: 'testName',
      sortable: true,
      render: (val, row) => {
        const title = val || row.name || 'Diagnostic Investigation';
        return (
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{title}</div>
            <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span>Sample: <strong>{row.sampleType || 'Blood'}</strong></span>
              <span>•</span>
              <span style={{ color: row.fastingRequired ? '#D97706' : '#059669', fontWeight: 600 }}>
                {row.fastingRequired ? '⚠️ Fasting Required' : '✓ No Fasting Needed'}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Discipline / Category',
      accessor: 'category',
      sortable: true,
      render: (val) => (
        <span
          style={{
            padding: '3px 8px',
            borderRadius: '6px',
            backgroundColor: '#F1F5F9',
            color: '#334155',
            fontSize: '11px',
            fontWeight: 700,
          }}
        >
          {val || 'General Pathology'}
        </span>
      ),
    },
    {
      header: 'Assigned Lab',
      accessor: 'labId',
      render: (val) => {
        const matchedLab = labs.find((l) => l.id === val);
        return (
          <span style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>
            {matchedLab ? matchedLab.name.split(' ')[0] + ' ' + (matchedLab.name.split(' ')[1] || '') : 'Network Labs'}
          </span>
        );
      },
    },
    {
      header: 'Turnaround Time',
      accessor: 'tat',
      render: (val, row) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
          <Clock size={13} color="#0D47A1" />
          {val || row.turnaroundTime || '6 Hours'}
        </span>
      ),
    },
    {
      header: 'Standard Price',
      accessor: 'price',
      sortable: true,
      render: (val) => (
        <strong style={{ color: '#059669', fontSize: '14px', fontWeight: 800 }}>
          ${Number(val || 0).toFixed(2)}
        </strong>
      ),
    },
    {
      header: 'Availability',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const isAvail = val === 'Active' || val === 'Available';
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={isAvail ? 'Active' : 'Inactive'}
              onChange={(e) => handleToggleTestStatus(row, e.target.value)}
              style={{
                width: '115px',
                height: '28px',
                padding: '2px 8px 2px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                border: isAvail ? '1.5px solid #A7F3D0' : '1.5px solid #E2E8F0',
                backgroundColor: isAvail ? '#ECFDF5' : '#F1F5F9',
                color: isAvail ? '#059669' : '#64748B',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <option value="Active">● Available</option>
              <option value="Inactive">○ Suspended</option>
            </select>
          </div>
        );
      },
    },
  ];

  const testActions = [
    {
      label: 'Seen',
      tooltip: 'View Clinical Specifications & Normal Values',
      type: 'view',
      icon: Eye,
      onClick: (t) => {
        setSelectedTest(t);
        setViewTestModalOpen(true);
      },
    },
    {
      label: 'Edit',
      tooltip: 'Edit Test Price & Turnaround Time (किंमत बदला)',
      type: 'edit',
      icon: Edit,
      onClick: (t) => handleOpenEditTest(t),
    },
    {
      label: 'Delete',
      tooltip: 'Remove Test from Standard Catalog',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (t) => setDeleteDialog({ open: true, item: t, type: 'test' }),
    },
  ];

  // 3. Lab Bookings Table Columns
  const bookingColumns = [
    {
      header: 'Booking ID & Slot',
      accessor: 'id',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#0D47A1', fontSize: '13px' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
            📅 {row.bookingDate} • {row.timeSlot}
          </div>
        </div>
      ),
    },
    {
      header: 'Patient Details',
      accessor: 'patientName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
            {row.patientAge} Yrs / {row.patientGender} • {row.patientPhone}
          </div>
        </div>
      ),
    },
    {
      header: 'Test & Discipline',
      accessor: 'testName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1E293B', fontSize: '13px' }}>{val}</div>
          <span style={{ fontSize: '10px', fontWeight: 700, backgroundColor: '#F1F5F9', color: '#475569', padding: '2px 6px', borderRadius: '4px', marginTop: '3px', display: 'inline-block' }}>
            {row.testCategory}
          </span>
        </div>
      ),
    },
    {
      header: 'Collection Mode',
      accessor: 'collectionType',
      render: (val, row) => {
        const isHome = val && val.includes('Home');
        return (
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: isHome ? '#EFF6FF' : '#F8FAFC',
                color: isHome ? '#1D4ED8' : '#475569',
                border: isHome ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
              }}
            >
              {isHome ? <Home size={12} /> : <Building2 size={12} />}
              {val}
            </span>
            {isHome && row.address && (
              <div style={{ fontSize: '10px', color: '#64748B', marginTop: '2px', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                📍 {row.address}
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: 'Tariff & Payment',
      accessor: 'amount',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#047857', fontSize: '13px' }}>
            ${Number(val || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '10px', color: '#64748B' }}>{row.paymentStatus}</div>
        </div>
      ),
    },
    {
      header: 'Sample Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        let bg = '#EFF6FF';
        let color = '#1D4ED8';
        let border = '#BFDBFE';
        let selectWidth = '130px';

        if (val === 'Sample Collected') {
          bg = '#FAF5FF';
          color = '#7E22CE';
          border = '#E9D5FF';
          selectWidth = '155px';
        } else if (val === 'Processing in Analyzer') {
          bg = '#FFFBEB';
          color = '#B45309';
          border = '#FDE68A';
          selectWidth = '175px';
        } else if (val === 'Report Generated') {
          bg = '#ECFDF5';
          color = '#047857';
          border = '#A7F3D0';
          selectWidth = '155px';
        } else if (val === 'Cancelled') {
          bg = '#FEF2F2';
          color = '#B91C1C';
          border = '#FECACA';
          selectWidth = '120px';
        }

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={val || 'Scheduled'}
              onChange={(e) => handleUpdateBookingStatus(row.id, e.target.value)}
              style={{
                width: selectWidth,
                height: '28px',
                padding: '2px 8px 2px 10px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                backgroundColor: bg,
                color: color,
                border: `1.5px solid ${border}`,
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <option value="Scheduled">● Scheduled</option>
              <option value="Sample Collected">● Sample Collected</option>
              <option value="Processing in Analyzer">● Processing</option>
              <option value="Report Generated">● Report Generated</option>
              <option value="Cancelled">✕ Cancelled</option>
            </select>
          </div>
        );
      },
    },
  ];

  const bookingActions = [
    {
      label: 'Seen',
      tooltip: 'View Booking & Sample Chain-of-Custody (तपशील पहा)',
      type: 'view',
      icon: Eye,
      onClick: (b) => handleViewBooking(b),
    },
    {
      label: 'Report',
      tooltip: 'View & Print Digital Diagnostic Lab Report (रिपोर्ट पहा)',
      icon: FileText,
      color: '#059669',
      onClick: (b) => handleOpenReport(b),
    },
    {
      label: 'Delete',
      tooltip: 'Remove Booking Record',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (b) => setDeleteDialog({ open: true, item: b, type: 'booking' }),
    },
  ];

  // -------------------------------------------------------------------------
  // RENDER MAIN COMPONENT
  // -------------------------------------------------------------------------
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '60px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            backgroundColor: '#071838',
            color: '#FFFFFF',
            padding: '14px 22px',
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <Sparkles size={16} color="#00BFA5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header with Title and Primary Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '-0.02em' }}>
            <TestTube size={24} color="#0D47A1" />
            <span>Diagnostic Laboratory Management</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Monitor pathology diagnostic centers, review pending registrations, test catalogs, and report completion status.
          </p>
        </div>
      </div>

      {/* Clean 4-Tab Bar (Aligned with Admin Panel Lab Management) */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #E2E8F0', overflowX: 'auto', paddingBottom: '2px' }}>
        {[
          { key: 'all', label: `All Labs (${(labs || []).length})` },
          { key: 'approved', label: `Approved Labs (${(labs || []).filter((l) => l.approvalStatus === 'Approved').length})` },
          { key: 'pending', label: `Pending Approvals (${pendingLabsCount})` },
          { key: 'rejected', label: `Rejected Labs (${rejectedLabsCount})` },
        ].map((tab) => {
          const isActive = labFilterTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab('labs');
                setLabFilterTab(tab.key);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                border: 'none',
                background: 'transparent',
                borderBottom: isActive ? '2.5px solid #0D47A1' : '2.5px solid transparent',
                marginBottom: '-2px',
                color: isActive ? '#0D47A1' : '#64748B',
                fontWeight: isActive ? 700 : 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: DIAGNOSTIC CENTRES (लॅब सेंटर्स) */}
      {/* ================================================================= */}
      {activeTab === 'labs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DataTable
            columns={labColumns}
            data={filteredLabs}
            searchPlaceholder="Search laboratories by name, code, pathologist, or city..."
            onExport={exportLabsCSV}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: DIAGNOSTIC TEST CATALOG & PRICES (उपलब्ध टेस्ट्स व किमती) */}
      {/* ================================================================= */}
      {activeTab === 'tests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Category Filter Pills & Lab Filter */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569', marginRight: '4px' }}>Discipline:</span>
              {['All', 'Biochemistry', 'Hematology', 'Molecular Diagnostics', 'Radiology', 'Endocrinology'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '16px',
                    border: 'none',
                    backgroundColor: selectedCategoryFilter === cat ? '#0D47A1' : '#F1F5F9',
                    color: selectedCategoryFilter === cat ? '#FFFFFF' : '#475569',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>Filter by Lab:</label>
              <select
                value={selectedLabFilter}
                onChange={(e) => setSelectedLabFilter(e.target.value)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px',
                  fontWeight: 600,
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                }}
              >
                <option value="All">All Diagnostic Facilities</option>
                {labs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DataTable
            title="Unified Diagnostic Test Catalog & Tariff"
            subtitle={`Managing ${filteredTests.length} diagnostic procedures with turnaround deadlines and pricing controls`}
            columns={testColumns}
            data={filteredTests}
            actions={testActions}
            searchPlaceholder="Search test by name, sample type, or category..."
            onExport={exportTestsCSV}
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: LAB TEST CATEGORIES (लॅब टेस्ट कॅटेगरीज) */}
      {/* ================================================================= */}
      {activeTab === 'categories' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '16px 20px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Diagnostic Disciplines & Test Categories ({categories.length})
              </h2>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0' }}>
                Organize tests into medical specialties with default sample collection instructions and turnaround SLAs.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAddCategory}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Plus size={15} />
              <span>Add Discipline Category</span>
            </button>
          </div>

          {/* Categories Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
            }}
          >
            {categories.map((cat) => (
              <div
                key={cat.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  transition: 'transform 0.15s ease',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        backgroundColor: '#EFF6FF',
                        color: '#0D47A1',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {cat.code || 'CAT-CODE'}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: cat.status === 'Active' ? '#059669' : '#64748B',
                        backgroundColor: cat.status === 'Active' ? '#ECFDF5' : '#F1F5F9',
                        padding: '2px 8px',
                        borderRadius: '12px',
                      }}
                    >
                      ● {cat.status || 'Active'}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px' }}>
                    {cat.name}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748B', lineHeight: '1.5', margin: '0 0 14px', minHeight: '36px' }}>
                    {cat.description}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Active Catalog Tests:</span>
                      <strong>{cat.testsCount || 20} Tests</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Turnaround SLA:</span>
                      <span>{cat.standardTat || '4-6 Hours'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Primary Sample:</span>
                      <span>{cat.sampleType || 'Blood'}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '16px', borderTop: '1px solid #F1F5F9', paddingTop: '14px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryFilter(cat.name.split(' ')[0]);
                      setActiveTab('tests');
                    }}
                    style={{
                      flex: 1,
                      padding: '7px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      backgroundColor: '#FFFFFF',
                      color: '#0D47A1',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    View Tests
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEditCategory(cat)}
                    style={{
                      padding: '7px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteDialog({ open: true, item: cat, type: 'category' })}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: '1px solid #FECACA',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: LAB BOOKINGS & TEST ORDERS (लॅब बुकिंग्ज व सॅम्पल्स) */}
      {/* ================================================================= */}
      {activeTab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Sub-Filter Pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setBookingFilterTab('all')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: bookingFilterTab === 'all' ? '#0D47A1' : '#F1F5F9',
                color: bookingFilterTab === 'all' ? '#FFFFFF' : '#475569',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              All Orders ({bookings.length})
            </button>

            <button
              type="button"
              onClick={() => setBookingFilterTab('scheduled')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: bookingFilterTab === 'scheduled' ? '#1D4ED8' : '#EFF6FF',
                color: bookingFilterTab === 'scheduled' ? '#FFFFFF' : '#1D4ED8',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Scheduled ({(bookings || []).filter((b) => b.status === 'Scheduled').length})
            </button>

            <button
              type="button"
              onClick={() => setBookingFilterTab('collected')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: bookingFilterTab === 'collected' ? '#7E22CE' : '#FAF5FF',
                color: bookingFilterTab === 'collected' ? '#FFFFFF' : '#7E22CE',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Sample Collected ({(bookings || []).filter((b) => b.status === 'Sample Collected').length})
            </button>

            <button
              type="button"
              onClick={() => setBookingFilterTab('processing')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: bookingFilterTab === 'processing' ? '#B45309' : '#FFFBEB',
                color: bookingFilterTab === 'processing' ? '#FFFFFF' : '#B45309',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Processing in Analyzer ({(bookings || []).filter((b) => b.status === 'Processing in Analyzer').length})
            </button>

            <button
              type="button"
              onClick={() => setBookingFilterTab('completed')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: bookingFilterTab === 'completed' ? '#047857' : '#ECFDF5',
                color: bookingFilterTab === 'completed' ? '#FFFFFF' : '#047857',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Reports Generated ({(bookings || []).filter((b) => b.status === 'Report Generated').length})
            </button>
          </div>

          <DataTable
            title="Patient Diagnostic Test Bookings & Sample Chain"
            subtitle={`Managing ${filteredBookings.length} diagnostic test appointments, phlebotomy dispatches, and reports`}
            columns={bookingColumns}
            data={filteredBookings}
            actions={bookingActions}
            searchPlaceholder="Search booking by ID, patient name, test, phone, or barcode..."
            onExport={exportBookingsCSV}
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 1: REGISTER NEW DIAGNOSTIC CENTRE */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={addLabModalOpen}
        onClose={() => setAddLabModalOpen(false)}
        title="Register Diagnostic Centre (नवीन लॅब नोंदणी)"
        subtitle="Accredit a specialized pathology laboratory into the healthcare network"
        maxWidth="680px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddLabModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAddLab}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Register Diagnostic Centre
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddLab} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Diagnostic Centre Name *
            </label>
            <input
              type="text"
              required
              value={labFormData.name}
              onChange={(e) => setLabFormData({ ...labFormData, name: e.target.value })}
              placeholder="e.g. Apex Metropolis Advanced Pathology & Imaging"
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                City / Region *
              </label>
              <input
                type="text"
                required
                value={labFormData.city}
                onChange={(e) => setLabFormData({ ...labFormData, city: e.target.value })}
                placeholder="e.g. San Francisco / Seattle"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Physical Address *
              </label>
              <input
                type="text"
                required
                value={labFormData.address}
                onChange={(e) => setLabFormData({ ...labFormData, address: e.target.value })}
                placeholder="e.g. Wing C, Floor 1, Medical Pavilion"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Chief Pathologist / Medical Director *
              </label>
              <input
                type="text"
                required
                value={labFormData.headDoctor}
                onChange={(e) => setLabFormData({ ...labFormData, headDoctor: e.target.value })}
                placeholder="e.g. Dr. Samantha Wu, MD"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Accreditation Standards *
              </label>
              <select
                value={labFormData.accreditation}
                onChange={(e) => setLabFormData({ ...labFormData, accreditation: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              >
                <option value="NABL (ISO 15189) & CAP Accredited">NABL (ISO 15189) & CAP Accredited</option>
                <option value="NABL Certified Only">NABL Certified Only</option>
                <option value="AERB & ISO 9001 Certified">AERB & ISO 9001 Certified (Radiology)</option>
                <option value="CLIA & CAP Certified">CLIA & CAP Certified</option>
                <option value="State License Pending">State License Pending</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Contact Phone Number *
              </label>
              <input
                type="text"
                required
                value={labFormData.phone}
                onChange={(e) => setLabFormData({ ...labFormData, phone: e.target.value })}
                placeholder="+1 (800) 360-LABS"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Official Laboratory Email
              </label>
              <input
                type="email"
                value={labFormData.email}
                onChange={(e) => setLabFormData({ ...labFormData, email: e.target.value })}
                placeholder="lab.central@inocare360.com"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Average Turnaround Time (TAT)
              </label>
              <input
                type="text"
                value={labFormData.turnaroundTimeAvg}
                onChange={(e) => setLabFormData({ ...labFormData, turnaroundTimeAvg: e.target.value })}
                placeholder="e.g. 6 Hours"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Initial Tests Offered
              </label>
              <input
                type="number"
                value={labFormData.availableTestsCount}
                onChange={(e) => setLabFormData({ ...labFormData, availableTestsCount: Number(e.target.value) })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <input
              type="checkbox"
              id="homeCollectionToggle"
              checked={labFormData.sampleCollectionHome}
              onChange={(e) => setLabFormData({ ...labFormData, sampleCollectionHome: e.target.checked })}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <label htmlFor="homeCollectionToggle" style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', cursor: 'pointer' }}>
              Support Doorstep Home Sample Phlebotomy & Courier Logistics (घरी सॅम्पल कलेक्शन सुविधा)
            </label>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 2: VERIFY LAB DETAILS & ACCREDITATION (Lab Details Verify करणे) */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={verifyLabModalOpen}
        onClose={() => setVerifyLabModalOpen(false)}
        title="Diagnostic Centre Verification & Quality Audit (तपासणी व पडताळणी)"
        subtitle="Review accreditation certificates, diagnostic machinery, and clinical directorship"
        maxWidth="750px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <div>
              {selectedLab && (selectedLab.approvalStatus === 'Pending Verification' || selectedLab.approvalStatus === 'Pending') ? (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handleApproveLabDirect(selectedLab)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      backgroundColor: '#059669',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Check size={14} />
                    <span>Approve & Certify Centre</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVerifyLabModalOpen(false);
                      handleOpenRejectDialog(selectedLab);
                    }}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <XCircle size={14} />
                    <span>Reject Application</span>
                  </button>
                </div>
              ) : (
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Current Status: <strong>{selectedLab?.approvalStatus || 'Approved'}</strong>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setVerifyLabModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Close Verification
            </button>
          </div>
        }
      >
        {selectedLab && (() => {
          const details = getLabDetails(selectedLab);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Header card */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '16px',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '12px',
                    backgroundColor: '#EFF6FF',
                    color: '#0D47A1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FlaskConical size={26} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      {selectedLab.name}
                    </h2>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: '#E0F2FE',
                        color: '#0369A1',
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      {selectedLab.code || selectedLab.id}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                    📍 {details.address}, {details.city} • 📞 {details.phone} • ✉️ {details.email}
                  </div>
                </div>
              </div>

              {/* Accreditations & Licenses Checklist */}
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Statutory Accreditation & Quality Audit (प्रमाणपत्रे व परवाने)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {details.certifications.map((c, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ShieldCheck size={18} color={c.status === 'Verified' ? '#059669' : '#D97706'} />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>{c.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            Cert ID: <strong>{c.certNo}</strong> • Valid Through: {c.validTill}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: c.status === 'Verified' ? '#ECFDF5' : '#FFFBEB',
                          color: c.status === 'Verified' ? '#065F46' : '#92400E',
                        }}
                      >
                        {c.status === 'Verified' ? '✓ Verified Valid' : '⏳ Under Audit'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Machinery & Quality Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <h5 style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
                    Automated Diagnostic Analyzers & Equipment
                  </h5>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#475569', lineHeight: '1.6' }}>
                    {details.equipmentList.map((eq, i) => (
                      <li key={i}>{eq}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <h5 style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
                    Clinical Governance & Phlebotomy
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155' }}>
                    <div>Chief Pathologist: <strong>{details.headDoctor}</strong></div>
                    <div>Council License: <strong>{details.directorLicense}</strong></div>
                    <div>Quality Audit Score: <strong style={{ color: '#059669' }}>{details.qualityAuditScore}</strong></div>
                    <div>Avg Turnaround Time: <strong>{details.turnaroundTimeAvg}</strong></div>
                    <div>Home Phlebotomy: <strong>{details.sampleCollectionHome ? 'Active (Cold-chain courier)' : 'Not enabled'}</strong></div>
                  </div>
                </div>
              </div>

              {/* Rejection Note if rejected */}
              {selectedLab.approvalStatus === 'Rejected' && selectedLab.rejectionReason && (
                <div style={{ padding: '12px 16px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px' }}>
                  <strong style={{ color: '#991B1B', fontSize: '13px' }}>Rejection Rationale:</strong>
                  <p style={{ color: '#7F1D1D', fontSize: '12px', margin: '4px 0 0' }}>{selectedLab.rejectionReason}</p>
                </div>
              )}
            </div>
          );
        })()}
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 3: EDIT DIAGNOSTIC CENTRE */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={editLabModalOpen}
        onClose={() => setEditLabModalOpen(false)}
        title="Edit Diagnostic Centre (माहिती संपादित करणे)"
        subtitle="Update operating credentials, accreditations, and contact profiles"
        maxWidth="680px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditLabModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEditLab}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Save Changes
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEditLab} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Centre Name *
            </label>
            <input
              type="text"
              required
              value={labFormData.name}
              onChange={(e) => setLabFormData({ ...labFormData, name: e.target.value })}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                City *
              </label>
              <input
                type="text"
                required
                value={labFormData.city}
                onChange={(e) => setLabFormData({ ...labFormData, city: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Physical Address
              </label>
              <input
                type="text"
                value={labFormData.address}
                onChange={(e) => setLabFormData({ ...labFormData, address: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Chief Pathologist
              </label>
              <input
                type="text"
                value={labFormData.headDoctor}
                onChange={(e) => setLabFormData({ ...labFormData, headDoctor: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Accreditation
              </label>
              <input
                type="text"
                value={labFormData.accreditation}
                onChange={(e) => setLabFormData({ ...labFormData, accreditation: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Contact Phone
              </label>
              <input
                type="text"
                value={labFormData.phone}
                onChange={(e) => setLabFormData({ ...labFormData, phone: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Official Email
              </label>
              <input
                type="email"
                value={labFormData.email}
                onChange={(e) => setLabFormData({ ...labFormData, email: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 4: ADD & EDIT DIAGNOSTIC TEST (Available Tests आणि Prices) */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={addTestModalOpen || editTestModalOpen}
        onClose={() => {
          setAddTestModalOpen(false);
          setEditTestModalOpen(false);
        }}
        title={editTestModalOpen ? 'Edit Diagnostic Test & Tariff (टेस्ट व किंमत बदला)' : 'Add Diagnostic Test to Catalog (नवीन टेस्ट जोडा)'}
        subtitle="Manage clinical test parameters, turnaround times, and patient fees"
        maxWidth="640px"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setAddTestModalOpen(false);
                setEditTestModalOpen(false);
              }}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={editTestModalOpen ? handleSaveEditTest : handleSaveAddTest}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#00BFA5',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {editTestModalOpen ? 'Save Test Changes' : 'Add Test to Catalog'}
            </button>
          </>
        }
      >
        <form onSubmit={editTestModalOpen ? handleSaveEditTest : handleSaveAddTest} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Diagnostic Test Name *
            </label>
            <input
              type="text"
              required
              value={testFormData.testName}
              onChange={(e) => setTestFormData({ ...testFormData, testName: e.target.value })}
              placeholder="e.g. Complete Blood Count (CBC) with ESR"
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Discipline / Category *
              </label>
              <select
                value={testFormData.category}
                onChange={(e) => setTestFormData({ ...testFormData, category: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Assigned Laboratory Facility *
              </label>
              <select
                value={testFormData.labId}
                onChange={(e) => setTestFormData({ ...testFormData, labId: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              >
                {labs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Standard Patient Price ($ Tariff) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={testFormData.price}
                onChange={(e) => setTestFormData({ ...testFormData, price: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Turnaround Time (TAT) *
              </label>
              <input
                type="text"
                required
                value={testFormData.tat}
                onChange={(e) => setTestFormData({ ...testFormData, tat: e.target.value })}
                placeholder="e.g. 4 Hours / Same Day / 24 Hours"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Sample Type / Specimen Required *
              </label>
              <input
                type="text"
                required
                value={testFormData.sampleType}
                onChange={(e) => setTestFormData({ ...testFormData, sampleType: e.target.value })}
                placeholder="e.g. Blood (EDTA) / Serum / Urine"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '22px' }}>
              <input
                type="checkbox"
                id="testFasting"
                checked={testFormData.fastingRequired}
                onChange={(e) => setTestFormData({ ...testFormData, fastingRequired: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <label htmlFor="testFasting" style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', cursor: 'pointer' }}>
                Overnight Fasting Required (10-12 hrs)
              </label>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Patient Preparation Instructions
            </label>
            <textarea
              rows={2}
              value={testFormData.instructions}
              onChange={(e) => setTestFormData({ ...testFormData, instructions: e.target.value })}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 5: TEST SPECIFICATIONS VIEW MODAL */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={viewTestModalOpen}
        onClose={() => setViewTestModalOpen(false)}
        title="Clinical Diagnostic Test Specifications"
        subtitle="Specimen requirements, analytical methodologies, and tariff schedule"
        maxWidth="600px"
        footer={
          <button
            type="button"
            onClick={() => setViewTestModalOpen(false)}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              backgroundColor: '#0D47A1',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        }
      >
        {selectedTest && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                {selectedTest.testName || selectedTest.name}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '4px' }}>
                  {selectedTest.category}
                </span>
                <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: '#ECFDF5', color: '#065F46', padding: '2px 8px', borderRadius: '4px' }}>
                  Price: ${Number(selectedTest.price || 0).toFixed(2)}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px' }}>
              <div><strong>Specimen:</strong> {selectedTest.sampleType || 'Blood'}</div>
              <div><strong>Turnaround Time:</strong> {selectedTest.tat || selectedTest.turnaroundTime || '6 Hours'}</div>
              <div><strong>Fasting Protocol:</strong> {selectedTest.fastingRequired ? '12 Hours Overnight' : 'None Required'}</div>
              <div><strong>Status:</strong> {selectedTest.status || 'Active'}</div>
            </div>

            <div style={{ padding: '12px 14px', backgroundColor: '#FFFBEB', borderRadius: '8px', border: '1px solid #FDE68A', fontSize: '12px', color: '#92400E' }}>
              <strong>Preparation Instructions:</strong> {selectedTest.instructions || 'Standard venipuncture in vacutainer with barcode labeling.'}
            </div>
          </div>
        )}
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 6: ADD & EDIT CATEGORY (Lab Test Categories Manage करणे) */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title={isEditingCategory ? 'Edit Test Category (कॅटेगरी बदला)' : 'Add Test Category (नवीन टेस्ट कॅटेगरी)'}
        subtitle="Classify diagnostic investigations into clinical disciplines"
        maxWidth="580px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCategoryModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCategory}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {isEditingCategory ? 'Save Changes' : 'Create Category'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveCategory} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Category / Discipline Name *
            </label>
            <input
              type="text"
              required
              value={categoryFormData.name}
              onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
              placeholder="e.g. Molecular Diagnostics & Genomics"
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Discipline Code *
              </label>
              <input
                type="text"
                required
                value={categoryFormData.code}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, code: e.target.value })}
                placeholder="e.g. MOL-GEN"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                Standard TAT SLA
              </label>
              <input
                type="text"
                value={categoryFormData.standardTat}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, standardTat: e.target.value })}
                placeholder="e.g. 4 - 6 Hours"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Category Description & Clinical Scope
            </label>
            <textarea
              rows={2}
              value={categoryFormData.description}
              onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
              placeholder="Brief description of investigations included in this discipline..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 7: VIEW BOOKING & SAMPLE CHAIN OF CUSTODY (Lab Bookings पाहणे) */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={viewBookingModalOpen}
        onClose={() => setViewBookingModalOpen(false)}
        title={`Lab Test Booking #${selectedBooking?.id || ''}`}
        subtitle="Patient booking itinerary, specimen accessioning, and cold chain logistics"
        maxWidth="680px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <button
              type="button"
              onClick={() => {
                setViewBookingModalOpen(false);
                handleOpenReport(selectedBooking);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 18px',
                borderRadius: '8px',
                backgroundColor: '#059669',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <FileText size={15} />
              <span>View Diagnostic Report</span>
            </button>

            <button
              type="button"
              onClick={() => setViewBookingModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedBooking && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#0D47A1', letterSpacing: '0.5px' }}>BOOKING ID</span>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>{selectedBooking.id}</div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Scheduled Date: <strong>{selectedBooking.bookingDate}</strong> • Slot: <strong>{selectedBooking.timeSlot}</strong>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Specimen Barcode</span>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', backgroundColor: '#E2E8F0', padding: '3px 8px', borderRadius: '4px', letterSpacing: '1px' }}>
                  {selectedBooking.barcode || 'BC-9021-LAB'}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <h5 style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', margin: '0 0 6px', textTransform: 'uppercase' }}>
                  Patient Demographics
                </h5>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{selectedBooking.patientName}</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                  {selectedBooking.patientAge} Years / {selectedBooking.patientGender}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  📞 {selectedBooking.patientPhone}
                </div>
              </div>

              <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <h5 style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', margin: '0 0 6px', textTransform: 'uppercase' }}>
                  Sample Collection Protocol
                </h5>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{selectedBooking.collectionType}</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                  {selectedBooking.collectionType.includes('Home') ? selectedBooking.address : selectedBooking.labName}
                </div>
                <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 600, marginTop: '2px' }}>
                  Phlebotomist: {selectedBooking.phlebotomistName}
                </div>
              </div>
            </div>

            <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <h5 style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', margin: '0 0 6px', textTransform: 'uppercase' }}>
                Test & Tariff Summary
              </h5>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{selectedBooking.testName}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{selectedBooking.labName}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#047857' }}>
                    ${Number(selectedBooking.amount).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#059669', fontWeight: 600 }}>{selectedBooking.paymentStatus}</div>
                </div>
              </div>
            </div>

            {/* Specimen Tracking Pipeline */}
            <div>
              <h5 style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', margin: '0 0 8px', textTransform: 'uppercase' }}>
                Phlebotomy & Chain-of-Custody Timeline
              </h5>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#059669', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px', fontSize: '12px', fontWeight: 700 }}>
                    ✓
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>Booked</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: selectedBooking.status !== 'Scheduled' ? '#059669' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px', fontSize: '12px', fontWeight: 700 }}>
                    {selectedBooking.status !== 'Scheduled' ? '✓' : '2'}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>Sample Collected</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: selectedBooking.status === 'Processing in Analyzer' || selectedBooking.status === 'Report Generated' ? '#059669' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px', fontSize: '12px', fontWeight: 700 }}>
                    {selectedBooking.status === 'Report Generated' ? '✓' : '3'}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>Analyzer Testing</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: selectedBooking.status === 'Report Generated' ? '#059669' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px', fontSize: '12px', fontWeight: 700 }}>
                    {selectedBooking.status === 'Report Generated' ? '✓' : '4'}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>Report Signed</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 8: DIGITAL DIAGNOSTIC REPORT MODAL */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Electronic Diagnostic Laboratory Report"
        subtitle="NABL-accredited diagnostic analysis signed by chief pathologist"
        maxWidth="760px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <button
              type="button"
              onClick={() => {
                window.print();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 18px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <Printer size={15} />
              <span>Print / Download PDF Report</span>
            </button>

            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedBooking && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid #E2E8F0', padding: '20px', borderRadius: '12px', backgroundColor: '#FFFFFF' }}>
            {/* Header Lab Brand */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0D47A1', paddingBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 900, color: '#0D47A1', letterSpacing: '0.5px' }}>
                  INOCARE HEALTH HEALTHCARE NETWORK
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                  {selectedBooking.labName}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  NABL (ISO 15189:2012) Certified Laboratory • Reg: NABL-LAB-9902
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '11px', color: '#64748B' }}>REPORT ID</span>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>REP-{selectedBooking.id}</div>
                <div style={{ fontSize: '11px', color: '#059669', fontWeight: 700 }}>✓ Verified Digital Signature</div>
              </div>
            </div>

            {/* Demographics Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', fontSize: '12px' }}>
              <div><span style={{ color: '#64748B' }}>Patient Name:</span> <br /><strong>{selectedBooking.patientName}</strong></div>
              <div><span style={{ color: '#64748B' }}>Age / Sex:</span> <br /><strong>{selectedBooking.patientAge} Y / {selectedBooking.patientGender}</strong></div>
              <div><span style={{ color: '#64748B' }}>Collection Date:</span> <br /><strong>{selectedBooking.bookingDate}</strong></div>
              <div><span style={{ color: '#64748B' }}>Reporting Time:</span> <br /><strong>{selectedBooking.reportDate || 'Today, 11:45 AM'}</strong></div>
            </div>

            {/* Test Investigation Results Table */}
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
                Test Investigation: {selectedBooking.testName}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1', textAlign: 'left' }}>
                    <th style={{ padding: '8px 10px', color: '#475569' }}>Investigation Parameter</th>
                    <th style={{ padding: '8px 10px', color: '#475569' }}>Observed Result</th>
                    <th style={{ padding: '8px 10px', color: '#475569' }}>Biological Reference Interval</th>
                    <th style={{ padding: '8px 10px', color: '#475569' }}>Unit</th>
                    <th style={{ padding: '8px 10px', color: '#475569' }}>Method</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '8px 10px', fontWeight: 600 }}>Primary Index Result</td>
                    <td style={{ padding: '8px 10px', fontWeight: 800, color: '#0D47A1' }}>Normal / Conforming</td>
                    <td style={{ padding: '8px 10px' }}>Standard Reference Baseline</td>
                    <td style={{ padding: '8px 10px' }}>Standard</td>
                    <td style={{ padding: '8px 10px', color: '#64748B' }}>Automated Analyzer</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '8px 10px', fontWeight: 600 }}>Secondary Clinical Biomarker</td>
                    <td style={{ padding: '8px 10px', fontWeight: 800, color: '#059669' }}>Within Optimal Range</td>
                    <td style={{ padding: '8px 10px' }}>Range Established via NABL Protocol</td>
                    <td style={{ padding: '8px 10px' }}>mg/dL / pg/mL</td>
                    <td style={{ padding: '8px 10px', color: '#64748B' }}>Spectrophotometry / HPLC</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Pathologist Clinical Impression */}
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}>
              <strong style={{ color: '#0F172A' }}>Clinical Impression & Observations:</strong>
              <p style={{ margin: '4px 0 0', color: '#334155', lineHeight: '1.5' }}>
                {selectedBooking.resultsSummary || 'Investigation results show physiological parameters within expected clinical limits. No immediate critical pathological flags detected. Correlate clinically.'}
              </p>
            </div>

            {/* Signature Block */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginTop: '10px' }}>
              <div style={{ fontSize: '11px', color: '#64748B' }}>
                Note: Diagnostic findings should be correlated with medical history and clinical symptoms by treating physician.
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0D47A1' }}>
                  {selectedBooking.approvedBy || 'Dr. Samantha Wu, MD'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  Chief Pathologist & Head of Clinical Diagnostics
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 9: REJECT LAB REGISTRATION DIALOG */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={rejectDialog.open}
        onClose={() => setRejectDialog({ open: false, lab: null, reason: '' })}
        title="Reject Diagnostic Centre Application (नोंदणी नाकारा)"
        subtitle="Please specify the reason for registration denial"
        maxWidth="500px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectDialog({ open: false, lab: null, reason: '' })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmRejectLab}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#DC2626',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Confirm Rejection
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#DC2626' }}>
            <AlertCircle size={22} />
            <span style={{ fontSize: '14px', fontWeight: 700 }}>
              Reject registration for: {rejectDialog.lab?.name}
            </span>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
              Rejection Reason & Missing Compliance Points:
            </label>
            <textarea
              rows={3}
              required
              value={rejectDialog.reason}
              onChange={(e) => setRejectDialog({ ...rejectDialog, reason: e.target.value })}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
            />
          </div>
        </div>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 10: DELETE CONFIRMATION DIALOG */}
      {/* ================================================================= */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, type: 'lab' })}
        onConfirm={() => {
          if (deleteDialog.type === 'lab') {
            deleteLab(deleteDialog.item.id);
            showToast(`Diagnostic centre "${deleteDialog.item?.name}" removed.`);
          } else if (deleteDialog.type === 'test') {
            deleteLabTest(deleteDialog.item.id);
            showToast(`Diagnostic test removed.`);
          } else if (deleteDialog.type === 'category') {
            setCategories((prev) => prev.filter((c) => c.id !== deleteDialog.item.id));
            showToast(`Category removed.`);
          } else if (deleteDialog.type === 'booking') {
            setBookings((prev) => prev.filter((b) => b.id !== deleteDialog.item.id));
            showToast(`Booking record removed.`);
          }
          setDeleteDialog({ open: false, item: null, type: 'lab' });
        }}
        title={`Remove ${
          deleteDialog.type === 'lab'
            ? 'Diagnostic Centre'
            : deleteDialog.type === 'test'
            ? 'Diagnostic Test'
            : deleteDialog.type === 'category'
            ? 'Test Category'
            : 'Booking Record'
        }`}
        message={`Are you sure you want to permanently remove "${
          deleteDialog.item?.name ||
          deleteDialog.item?.testName ||
          deleteDialog.item?.id ||
          'this item'
        }"? This action cannot be undone.`}
        confirmText="Yes, Remove"
        type="danger"
      />
    </div>
  );
}
