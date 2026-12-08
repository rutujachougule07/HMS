import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Stethoscope,
  UserCheck,
  UserPlus,
  CheckCircle2,
  XCircle,
  FileText,
  DollarSign,
  Award,
  Clock,
  Star,
  Eye,
  Edit,
  Trash2,
  ShieldCheck,
  Check,
  Building2,
  Calendar,
  Phone,
  Mail,
  AlertCircle,
  Sparkles,
  Search,
  Filter,
  FileCheck,
  ChevronDown,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import RowActionsDropdown from '../components/RowActionsDropdown';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';

// Medical Specialties list
export const MEDICAL_SPECIALTIES = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'General Medicine',
  'Oncology',
  'Gynecology',
  'Gastroenterology',
  'Psychiatry',
];

// Helper to construct structured verification documents for any doctor
const getDoctorDocuments = (doc) => {
  if (doc.documents && Array.isArray(doc.documents)) return doc.documents;
  const isApproved = doc.approvalStatus === 'Approved';
  return [
    {
      id: 'doc-lic',
      title: 'State Medical Council License Certificate',
      type: 'Medical License',
      number: doc.licenseNumber || 'MED-LIC-2024-8899',
      status: isApproved ? 'Verified' : 'Under Review',
      date: doc.joinedDate || '2024-03-15',
    },
    {
      id: 'doc-degree',
      title: 'Post-Graduate Medical Degree & Board Certification',
      type: 'Degree / Fellowship',
      number: doc.title || 'MD / MBBS / MS Certification',
      status: 'Verified',
      date: '2021-06-20',
    },
    {
      id: 'doc-hospital',
      title: 'Hospital Clinical Privileges & Department Affiliation Letter',
      type: 'Hospital Privilege',
      number: doc.hospital || 'INOCARE Central Medical Pavilion',
      status: isApproved ? 'Verified' : 'Under Review',
      date: doc.joinedDate || '2024-03-15',
    },
    {
      id: 'doc-npi',
      title: 'Government National Provider Identifier (NPI / NMC Registration)',
      type: 'Identity Verification',
      number: 'NPI-REG-' + (doc.id ? doc.id.replace('doc-', '10992') : '109925'),
      status: 'Verified',
      date: '2023-01-10',
    },
  ];
};

export default function DoctorManagement() {
  const {
    doctors,
    hospitals = [],
    approveDoctor,
    rejectDoctor,
    toggleDoctorStatus,
    addDoctor,
    updateDoctor,
    deleteDoctor,
  } = useAdmin();

  // Tab & Hospital Filter State
  const [activeTab, setActiveTab] = useState('all');
  const [selectedHospitalId, setSelectedHospitalId] = useState('all');
  const [hospitalSearchQuery, setHospitalSearchQuery] = useState('');
  const [hospitalDropdownOpen, setHospitalDropdownOpen] = useState(false);
  const [openActionRow, setOpenActionRow] = useState(null); // { id, style }
  const hospitalDropdownRef = useRef(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (hospitalDropdownRef.current && !hospitalDropdownRef.current.contains(e.target)) {
        setHospitalDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3600);
  };

  // Modal States
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, doctor: null });
  const [rejectDialog, setRejectDialog] = useState({ open: false, doctor: null, reason: 'License documentation incomplete' });

  // Doctor Form State (for Add & Edit)
  const [formData, setFormData] = useState({
    name: '',
    title: 'MD, FACC (Specialist)',
    specialty: 'Cardiology',
    education: 'State Medical University, MD',
    hospital: 'INOCARE Central Medical Pavilion, Wing A',
    experience: '10+ Years Experience',
    fee: '$120',
    available: 'Mon - Fri',
    timings: '09:00 AM - 04:00 PM',
    rating: 4.9,
    licenseNumber: 'MED-LIC-2026-9900',
    approvalStatus: 'Approved',
    accountStatus: 'Active',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    bio: '',
  });

  // Helper to test if a doctor has pending verification
  const isPendingDoctor = (doc) =>
    doc &&
    (doc.approvalStatus === 'Pending Verification' ||
      doc.approvalStatus === 'Pending' ||
      doc.accountStatus === 'Pending Verification');

  // -------------------------------------------------------------------------
  // KPI METRICS
  // -------------------------------------------------------------------------
  const totalDoctorsCount = (doctors || []).length;
  const pendingDoctorsCount = (doctors || []).filter(isPendingDoctor).length;
  const approvedDoctorsCount = (doctors || []).filter((d) => d.approvalStatus === 'Approved').length;
  const rejectedDoctorsCount = (doctors || []).filter((d) => d.approvalStatus === 'Rejected').length;
  const activeDoctorsCount = (doctors || []).filter((d) => d.accountStatus === 'Active').length;

  // Helper: check if a doctor belongs to a hospital
  const isDoctorInHospital = (doc, targetHospId) => {
    if (targetHospId === 'all') return true;
    if (!doc) return false;
    const hosp = (hospitals || []).find((h) => h.id === targetHospId || h.code === targetHospId);
    if (!hosp) return false;

    if (doc.hospitalId && (doc.hospitalId === hosp.id || doc.hospitalId === hosp.code)) return true;
    if (doc.hospitalCode && (doc.hospitalCode === hosp.code || doc.hospitalCode === hosp.id)) return true;
    if (doc.hospital && typeof doc.hospital === 'object' && (doc.hospital.id === hosp.id || doc.hospital.code === hosp.code)) return true;
    if (doc.hospitalName && hosp.name && doc.hospitalName.trim().toLowerCase() === hosp.name.trim().toLowerCase()) return true;
    if (typeof doc.hospital === 'string' && hosp.name && doc.hospital.trim().toLowerCase() === hosp.name.trim().toLowerCase()) return true;
    if (Array.isArray(hosp.doctors) && hosp.doctors.some((d) => (d.id || d) === doc.id)) return true;

    return false;
  };

  const currentSelectedHospital = useMemo(() => {
    if (selectedHospitalId === 'all') return null;
    return (hospitals || []).find((h) => h.id === selectedHospitalId || h.code === selectedHospitalId) || null;
  }, [hospitals, selectedHospitalId]);

  const filteredHospitalOptions = useMemo(() => {
    if (!hospitalSearchQuery.trim()) return hospitals || [];
    const q = hospitalSearchQuery.toLowerCase();
    return (hospitals || []).filter(
      (h) =>
        (h.name && h.name.toLowerCase().includes(q)) ||
        (h.code && h.code.toLowerCase().includes(q)) ||
        (h.id && h.id.toLowerCase().includes(q)) ||
        (h.city && h.city.toLowerCase().includes(q))
    );
  }, [hospitals, hospitalSearchQuery]);

  const getDoctorHospitalDisplay = (row) => {
    if (row.hospitalName && row.hospitalName !== 'Independent') return row.hospitalName;
    if (row.hospital && typeof row.hospital === 'string') return row.hospital;
    if (row.hospital && typeof row.hospital === 'object' && row.hospital.name) return row.hospital.name;
    if (row.hospitalId) {
      const match = (hospitals || []).find((h) => h.id === row.hospitalId || h.code === row.hospitalId);
      if (match) return match.name;
    }
    return 'Independent Physician';
  };

  // Filtered Doctors based on Tab & Hospital
  const filteredDoctors = useMemo(() => {
    if (!doctors) return [];
    return doctors.filter((doc) => {
      if (selectedHospitalId !== 'all' && !isDoctorInHospital(doc, selectedHospitalId)) return false;
      if (activeTab === 'pending') return isPendingDoctor(doc);
      if (activeTab === 'approved') return doc.approvalStatus === 'Approved';
      if (activeTab === 'rejected') return doc.approvalStatus === 'Rejected';
      if (activeTab === 'inactive') return doc.accountStatus === 'Inactive' || doc.accountStatus === 'Suspended';
      return true;
    });
  }, [doctors, activeTab, selectedHospitalId, hospitals]);

  // -------------------------------------------------------------------------
  // 1. VIEW / INSPECT DOCTOR (Seen & Document Verification)
  // -------------------------------------------------------------------------
  const handleView = (doc) => {
    setSelectedDoctor(doc);
    setViewModalOpen(true);
  };

  // -------------------------------------------------------------------------
  // 2. EDIT DOCTOR PROFILE
  // -------------------------------------------------------------------------
  const handleEdit = (doc) => {
    setSelectedDoctor(doc);
    setFormData({
      name: doc.name || '',
      title: doc.title || 'MD, Consultant Specialist',
      specialty: doc.specialty || 'Cardiology',
      education: doc.education || 'State Medical University, MD',
      hospital: doc.hospital || 'INOCARE Central Medical Pavilion',
      experience: doc.experience || '10+ Years Experience',
      fee: doc.fee || '$120',
      available: doc.available || doc.availability || 'Mon - Fri',
      timings: doc.timings || doc.timing || '09:00 AM - 04:00 PM',
      rating: doc.rating || 4.9,
      licenseNumber: doc.licenseNumber || 'MED-LIC-2024-8899',
      approvalStatus: doc.approvalStatus || 'Approved',
      accountStatus: doc.accountStatus || 'Active',
      image: doc.image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
      bio: doc.bio || '',
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!selectedDoctor || !formData.name.trim()) return;

    updateDoctor(selectedDoctor.id, formData);
    showToast(`Doctor profile updated: ${formData.name}`);
    setEditModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // 3. REGISTER NEW DOCTOR
  // -------------------------------------------------------------------------
  const handleOpenAdd = () => {
    const licId = `MED-LIC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormData({
      name: 'Dr. ',
      title: 'MD, Specialist Physician',
      specialty: 'Cardiology',
      education: 'Harvard Medical School, MD',
      hospital: 'INOCARE Central Medical Pavilion, Wing A',
      experience: '8+ Years Experience',
      fee: '$130',
      available: 'Mon - Fri',
      timings: '09:00 AM - 04:00 PM',
      rating: 5.0,
      licenseNumber: licId,
      approvalStatus: 'Approved',
      accountStatus: 'Active',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      bio: 'Board-certified medical practitioner committed to clinical excellence and compassionate patient-centered care.',
    });
    setAddModalOpen(true);
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.name.trim() === 'Dr.') {
      showToast('Please enter the physician full name.');
      return;
    }

    addDoctor(formData);
    showToast(`New specialist registered: ${formData.name}`);
    setAddModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // 4. APPROVE & REJECT DOCTOR REGISTRATION
  // -------------------------------------------------------------------------
  const handleApprove = (doc) => {
    approveDoctor(doc.id);
    showToast(`Doctor registration approved: ${doc.name}. Account is now Active.`);
    if (selectedDoctor && selectedDoctor.id === doc.id) {
      setSelectedDoctor((prev) => ({ ...prev, approvalStatus: 'Approved', accountStatus: 'Active' }));
    }
  };

  const handleOpenReject = (doc) => {
    setRejectDialog({
      open: true,
      doctor: doc,
      reason: 'Medical council license verification incomplete or pending physical document validation.',
    });
  };

  const handleConfirmReject = () => {
    if (!rejectDialog.doctor) return;
    rejectDoctor(rejectDialog.doctor.id, rejectDialog.reason);
    showToast(`Doctor registration rejected: ${rejectDialog.doctor.name}`);
    if (selectedDoctor && selectedDoctor.id === rejectDialog.doctor.id) {
      setSelectedDoctor((prev) => ({ ...prev, approvalStatus: 'Rejected' }));
    }
    setRejectDialog({ open: false, doctor: null, reason: '' });
  };

  // -------------------------------------------------------------------------
  // 5. VERIFY DOCTOR DOCUMENTS
  // -------------------------------------------------------------------------
  const handleVerifyAllDocuments = (doc) => {
    const verifiedDocs = getDoctorDocuments(doc).map((d) => ({ ...d, status: 'Verified' }));
    updateDoctor(doc.id, {
      documents: verifiedDocs,
      documentsVerified: true,
      approvalStatus: 'Approved',
      accountStatus: 'Active',
    });
    showToast(`All credentials & medical licenses verified for ${doc.name}`);
    if (selectedDoctor && selectedDoctor.id === doc.id) {
      setSelectedDoctor((prev) => ({
        ...prev,
        documents: verifiedDocs,
        documentsVerified: true,
        approvalStatus: 'Approved',
        accountStatus: 'Active',
      }));
    }
  };

  // -------------------------------------------------------------------------
  // 6. VERIFICATION STATUS DROPDOWN (Approved / Pending / Rejected)
  // -------------------------------------------------------------------------
  const handleVerificationStatusChange = (doc, nextStatus) => {
    if (nextStatus === 'Approved') {
      approveDoctor(doc.id);
      showToast(`Doctor verification status updated to Approved: ${doc.name}.`);
    } else if (nextStatus === 'Rejected') {
      rejectDoctor(doc.id, 'Credentials rejected by administrator');
      showToast(`Doctor verification status updated to Rejected: ${doc.name}.`);
    } else {
      updateDoctor(doc.id, { approvalStatus: 'Pending Verification' });
      showToast(`Doctor verification status updated to Pending Verification: ${doc.name}.`);
    }
    if (selectedDoctor && selectedDoctor.id === doc.id) {
      setSelectedDoctor((prev) => ({ ...prev, approvalStatus: nextStatus }));
    }
  };

  // -------------------------------------------------------------------------
  // 7. ACCOUNT STATUS DROPDOWN (Active / Inactive)
  // -------------------------------------------------------------------------
  const handleAccountStatusChange = (doc, nextStatus) => {
    updateDoctor(doc.id, { accountStatus: nextStatus });
    showToast(`Doctor account status changed: ${doc.name} is now ${nextStatus}.`);
  };

  // -------------------------------------------------------------------------
  // 8. CSV EXPORT (With Excel Date Fix)
  // -------------------------------------------------------------------------
  const handleExportDoctorsCSV = (dataToExport) => {
    const list = dataToExport && dataToExport.length ? dataToExport : filteredDoctors;
    if (!list.length) {
      showToast('No doctor records to export.');
      return;
    }

    const headers = [
      'Doctor ID',
      'Doctor Name',
      'Qualifications',
      'Medical Specialty',
      'License Number',
      'Affiliated Hospital',
      'Experience',
      'Consultation Fee',
      'Approval Status',
      'Account Status',
      'Rating',
      'Registration Date',
    ];

    const rows = list.map((d) => [
      `"${d.id}"`,
      `"${(d.name || '').replace(/"/g, '""')}"`,
      `"${(d.title || d.education || '').replace(/"/g, '""')}"`,
      `"${(d.specialty || '').replace(/"/g, '""')}"`,
      `"${(d.licenseNumber || '').replace(/"/g, '""')}"`,
      `"${(d.hospital || 'INOCARE Pavilion').replace(/"/g, '""')}"`,
      `"${(d.experience || '').replace(/"/g, '""')}"`,
      `"${d.fee || '$120'}"`,
      `"${d.approvalStatus || 'Approved'}"`,
      `"${d.accountStatus || 'Active'}"`,
      `"${d.rating || '4.9'}"`,
      // Format as Excel formula ="YYYY-MM-DD" to avoid ########
      `="` + (d.joinedDate || '2024-03-15').split('T')[0] + `"`,
    ]);

    const csvContent = '\uFEFF' + [headers.map((h) => `"${h}"`).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `doctor_directory_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Doctor directory exported to CSV successfully.');
  };

  // -------------------------------------------------------------------------
  // TABLE COLUMNS & ACTIONS
  // -------------------------------------------------------------------------
  const columns = [
    {
      header: 'Doctor ID',
      accessor: 'id',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 700, color: '#0D47A1' }}>
          {val || row.doctorId}
        </span>
      ),
    },
    {
      header: 'Doctor Name',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img
            src={row.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'}
            alt=""
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1.5px solid #E2E8F0',
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>
              {val || row.fullName}
            </div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>
              {row.email || 'doctor@inocare360.com'}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Specialization',
      accessor: 'specialty',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 600, color: '#0284C7' }}>
          {val || row.specialization || 'General Medicine'}
        </span>
      ),
    },
    {
      header: 'Hospital Name',
      accessor: 'hospitalName',
      sortable: true,
      render: (_, row) => {
        const hospName = getDoctorHospitalDisplay(row);
        const isInd = hospName.toLowerCase().includes('independent');
        return (
          <span style={{ fontWeight: isInd ? 500 : 600, color: isInd ? '#64748B' : '#0F172A' }}>
            {hospName}
          </span>
        );
      },
    },
    {
      header: 'Consultation Fees',
      accessor: 'fee',
      sortable: true,
      render: (val, row) => {
        const rawFee = val || row.consultationFee || 500;
        const cleanFee = String(rawFee).replace('$', '').replace('₹', '');
        return (
          <span style={{ fontWeight: 700, color: '#16A34A' }}>
            ₹{cleanFee}
          </span>
        );
      },
    },
    {
      header: 'Availability',
      accessor: 'availability',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontSize: '11.5px', color: '#059669', fontWeight: 600, backgroundColor: '#ECFDF5', padding: '3px 8px', borderRadius: '6px' }}>
          {val || row.available || 'Mon - Sat'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (_, row) => {
        const isInactive = (row.accountStatus || 'Active') === 'Inactive';
        return (
          <RowActionsDropdown
            rowId={row.id}
            activeMenu={openActionRow}
            setActiveMenu={setOpenActionRow}
            items={[
              {
                label: 'View',
                icon: Eye,
                color: '#1D4ED8',
                hoverBg: '#EFF6FF',
                onClick: () => handleView(row),
              },
              {
                label: 'Approve',
                icon: CheckCircle2,
                color: '#059669',
                hoverBg: '#ECFDF5',
                onClick: () => handleApprove(row),
              },
              {
                label: 'Suspend',
                icon: UserCheck,
                color: '#B45309',
                hoverBg: '#FFFBEB',
                onClick: () => handleAccountStatusChange(row, 'Inactive'),
              },
              {
                label: 'Reject',
                icon: XCircle,
                color: '#D97706',
                hoverBg: '#FFFBEB',
                onClick: () => handleOpenReject(row),
              },
              {
                label: 'Delete',
                icon: Trash2,
                color: '#DC2626',
                hoverBg: '#FEF2F2',
                dividerBefore: true,
                onClick: () => setDeleteDialog({ open: true, doctor: row }),
              },
            ]}
          />
        );
      },
    },
  ];

  // Searchable Hospital Filter Dropdown (Same as Operational Admin)
  const renderHospitalDropdown = () => {
    return (
      <div ref={hospitalDropdownRef} style={{ position: 'relative', minWidth: '240px', maxWidth: '300px', zIndex: 1100 }}>
        <button
          type="button"
          onClick={() => setHospitalDropdownOpen((prev) => !prev)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            width: '100%',
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            border: '1.5px solid #CBD5E1',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
            <Building2 size={16} color="#0D47A1" style={{ flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentSelectedHospital
                ? currentSelectedHospital.name
                : `All Hospitals (${(hospitals || []).length})`}
            </span>
          </div>
          <ChevronDown
            size={15}
            color="#64748B"
            style={{
              transform: hospitalDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
              flexShrink: 0,
            }}
          />
        </button>

        {hospitalDropdownOpen && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 4px)',
              right: 0,
              width: '100%',
              minWidth: '300px',
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.12), 0 4px 10px rgba(0, 0, 0, 0.05)',
              border: '1px solid #CBD5E1',
              zIndex: 1000,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ padding: '8px 10px', borderBottom: '1px solid #F1F5F9', backgroundColor: '#F8FAFC' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={14}
                  color="#94A3B8"
                  style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  placeholder="Search hospital by name, code..."
                  value={hospitalSearchQuery}
                  onChange={(e) => setHospitalSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: '100%',
                    padding: '6px 10px 6px 30px',
                    fontSize: '12px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  autoFocus
                />
              </div>
            </div>

            <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '4px' }}>
              <button
                type="button"
                onClick={() => {
                  setSelectedHospitalId('all');
                  setHospitalDropdownOpen(false);
                  setHospitalSearchQuery('');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '8px 12px',
                  backgroundColor: selectedHospitalId === 'all' ? '#EFF6FF' : 'transparent',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '12.5px',
                  fontWeight: selectedHospitalId === 'all' ? 700 : 500,
                  color: selectedHospitalId === 'all' ? '#0D47A1' : '#1E293B',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building2 size={15} color="#0D47A1" />
                  <span>All Hospitals</span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', backgroundColor: '#F1F5F9', padding: '2px 8px', borderRadius: '10px' }}>
                  {(doctors || []).length} doctors
                </span>
              </button>

              {filteredHospitalOptions.length === 0 ? (
                <div style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>
                  No hospitals match "{hospitalSearchQuery}"
                </div>
              ) : (
                filteredHospitalOptions.map((hosp) => {
                  const isSelected = selectedHospitalId === hosp.id || selectedHospitalId === hosp.code;
                  const docCount = (doctors || []).filter((d) => isDoctorInHospital(d, hosp.id)).length;
                  return (
                    <button
                      key={hosp.id}
                      type="button"
                      onClick={() => {
                        setSelectedHospitalId(hosp.id);
                        setHospitalDropdownOpen(false);
                        setHospitalSearchQuery('');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '8px 12px',
                        backgroundColor: isSelected ? '#EFF6FF' : 'transparent',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12.5px',
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? '#0D47A1' : '#1E293B',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>{hosp.name}</span>
                          {isSelected && <Check size={14} color="#0D47A1" />}
                        </div>
                        <span style={{ fontSize: '11px', color: '#64748B' }}>
                          ID: {hosp.code || hosp.id} • {hosp.city || 'Metro City'}
                        </span>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: docCount > 0 ? '#0D47A1' : '#94A3B8', backgroundColor: docCount > 0 ? '#E0E7FF' : '#F1F5F9', padding: '2px 8px', borderRadius: '10px' }}>
                        {docCount} doctors
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Actions Dropdown: Seen, Edit, Approve, Reject, Delete (Icon buttons only)
  const actions = [
    {
      label: 'Seen',
      tooltip: 'View Doctor Profile & Verify Documents (माहिती पाहणे)',
      type: 'view',
      icon: Eye,
      onClick: handleView,
    },
    {
      label: 'Edit',
      tooltip: 'Edit Doctor Information & Fee (माहिती संपादित करणे)',
      type: 'edit',
      icon: Edit,
      onClick: handleEdit,
    },
    {
      label: 'Approve',
      tooltip: 'Approve Doctor Registration (नोंदणी मंजूर करणे)',
      icon: CheckCircle2,
      color: '#059669',
      show: (doc) => isPendingDoctor(doc),
      onClick: handleApprove,
    },
    {
      label: 'Reject',
      tooltip: 'Reject Doctor Registration (नोंदणी नाकारणे)',
      icon: XCircle,
      color: '#DC2626',
      show: (doc) => isPendingDoctor(doc),
      onClick: handleOpenReject,
    },
    {
      label: 'Delete',
      tooltip: 'Remove Doctor Record (खाते काढून टाकणे)',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (doc) => setDeleteDialog({ open: true, doctor: doc }),
    },
  ];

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
            borderRadius: '12px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '14px',
            fontWeight: 700,
            borderLeft: '5px solid #00BFA5',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <CheckCircle2 size={18} color="#00BFA5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Stethoscope size={22} color="#0D47A1" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Doctor & Specialist Management
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Verify medical licenses, approve practice registrations, and manage specialist clinical profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            backgroundColor: '#0D47A1',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
          }}
        >
          <UserPlus size={16} />
          <span>Register Doctor</span>
        </button>
      </div>

      {/* Main DataTable (Aligned with Operational Admin Doctor Management) */}
      <DataTable
        columns={columns}
        data={filteredDoctors}
        headerActions={renderHospitalDropdown()}
        searchPlaceholder="Search doctors by name, specialty, license number..."
        emptyMessage="No physician records match the selected credential filter."
        onExport={handleExportDoctorsCSV}
      />

      {/* ===================================================================== */}
      {/* 1. VIEW DOCTOR DETAILS & VERIFY DOCUMENTS MODAL                      */}
      {/* ===================================================================== */}
      {selectedDoctor && (
        <AdminModal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={`Doctor Profile: ${selectedDoctor.name}`}
          subtitle={`License ID: ${selectedDoctor.licenseNumber || 'MED-LIC-2024-9900'} • ${selectedDoctor.specialty}`}
          maxWidth="680px"
          footer={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '10px' }}>
              <div>
                {isPendingDoctor(selectedDoctor) && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleApprove(selectedDoctor)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: '#059669',
                        color: '#FFFFFF',
                        border: 'none',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <CheckCircle2 size={15} />
                      <span>Approve Registration</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenReject(selectedDoctor)}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#FEE2E2',
                        color: '#DC2626',
                        border: '1px solid #FECACA',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <XCircle size={15} />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                style={{
                  padding: '8px 20px',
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
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Header info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
              <img
                src={selectedDoctor.image || '/hero-doctor.jpg'}
                alt={selectedDoctor.name}
                style={{ width: '74px', height: '74px', borderRadius: '16px', objectFit: 'cover', border: '2px solid #E2E8F0' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                    {selectedDoctor.name}
                  </h3>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <StatusBadge status={selectedDoctor.approvalStatus} size="sm" />
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: selectedDoctor.accountStatus === 'Active' ? '#ECFDF5' : '#F1F5F9',
                        color: selectedDoctor.accountStatus === 'Active' ? '#059669' : '#64748B',
                      }}
                    >
                      ● {selectedDoctor.accountStatus || 'Active'}
                    </span>
                  </div>
                </div>
                <div style={{ color: '#0D47A1', fontWeight: 700, fontSize: '13px', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Stethoscope size={14} />
                  <span>{selectedDoctor.specialty} Specialist</span>
                  <span style={{ color: '#94A3B8' }}>•</span>
                  <span style={{ color: '#475569', fontWeight: 600 }}>{selectedDoctor.title || 'MD, Consultant'}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Building2 size={13} />
                  <span>{selectedDoctor.hospital || 'INOCARE Central Medical Pavilion'}</span>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Experience</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{selectedDoctor.experience || '10+ Yrs'}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Consultation Fee</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>{selectedDoctor.fee || '$120'}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Rating</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#F59E0B', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Star size={12} fill="#F59E0B" color="#F59E0B" />
                  <span>{selectedDoctor.rating || 4.9}</span>
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Availability</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedDoctor.available || 'Mon - Fri'}</div>
              </div>
            </div>

            {/* Doctor Bio & Clinical Focus */}
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '4px' }}>
                Clinical Background & Education
              </div>
              <div style={{ fontSize: '13px', color: '#1E293B', lineHeight: '1.4' }}>
                {selectedDoctor.bio || `${selectedDoctor.name} is an experienced ${selectedDoctor.specialty} specialist practicing at ${selectedDoctor.hospital || 'INOCARE Pavilion'}.`}
              </div>
              <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 600, marginTop: '6px' }}>
                🎓 Education & Residency: {selectedDoctor.education || 'State Medical University, Board Certified MD'}
              </div>
            </div>

            {/* Document Verification Section (Doctor Documents Verify करणे) */}
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '14px', backgroundColor: '#FFFFFF' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={16} color="#0D47A1" />
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    Submitted Medical Documents & Licenses
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleVerifyAllDocuments(selectedDoctor)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 12px',
                    borderRadius: '6px',
                    backgroundColor: '#EFF6FF',
                    color: '#1D4ED8',
                    border: '1px solid #BFDBFE',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Check size={12} strokeWidth={3} />
                  <span>Verify All Documents</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {getDoctorDocuments(selectedDoctor).map((docItem) => (
                  <div
                    key={docItem.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      backgroundColor: '#F8FAFC',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          backgroundColor: '#EFF6FF',
                          color: '#0D47A1',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <FileText size={15} />
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                          {docItem.title}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          ID / Ref: <strong style={{ color: '#334155' }}>{docItem.number}</strong> • Issued: {docItem.date}
                        </div>
                      </div>
                    </div>
                    <div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: docItem.status === 'Verified' ? '#ECFDF5' : '#FEF3C7',
                          color: docItem.status === 'Verified' ? '#059669' : '#B45309',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        {docItem.status === 'Verified' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {docItem.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 2. EDIT DOCTOR PROFILE MODAL (Doctor Profile Manage करणे)             */}
      {/* ===================================================================== */}
      {selectedDoctor && (
        <AdminModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Doctor Profile: ${selectedDoctor.name}`}
          subtitle={`License ID: ${selectedDoctor.licenseNumber || 'MED-LIC-2024'} • Update qualifications & fees`}
          maxWidth="640px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                style={{
                  padding: '9px 22px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(13, 71, 161, 0.25)',
                }}
              >
                Save Changes
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Physician Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Medical Specialty *
                </label>
                <select
                  value={formData.specialty}
                  onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                >
                  {MEDICAL_SPECIALTIES.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Qualifications & Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. MD, FACC (Senior Cardiologist)"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Medical Education / Alma Mater
                </label>
                <input
                  type="text"
                  value={formData.education}
                  onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                  placeholder="e.g. Harvard Medical School, MD"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Consultation Fee *
                </label>
                <input
                  type="text"
                  value={formData.fee}
                  onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                  placeholder="$120"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Clinical Experience
                </label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  placeholder="10+ Years Experience"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  State Medical License Number
                </label>
                <input
                  type="text"
                  value={formData.licenseNumber}
                  onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Affiliated Hospital Pavilion
                </label>
                <input
                  type="text"
                  value={formData.hospital}
                  onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Available Consultation Days
                </label>
                <input
                  type="text"
                  value={formData.available}
                  onChange={(e) => setFormData({ ...formData, available: e.target.value })}
                  placeholder="Mon - Fri"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Daily Consultation Timings
                </label>
                <input
                  type="text"
                  value={formData.timings}
                  onChange={(e) => setFormData({ ...formData, timings: e.target.value })}
                  placeholder="09:00 AM - 04:00 PM"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Verification Status
                </label>
                <select
                  value={formData.approvalStatus}
                  onChange={(e) => setFormData({ ...formData, approvalStatus: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Approved">● Approved</option>
                  <option value="Pending Verification">⏳ Pending Verification</option>
                  <option value="Rejected">✕ Rejected</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Account Status
                </label>
                <select
                  value={formData.accountStatus}
                  onChange={(e) => setFormData({ ...formData, accountStatus: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Active">● Active</option>
                  <option value="Inactive">○ Inactive</option>
                </select>
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 3. REGISTER NEW DOCTOR MODAL                                         */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register New Medical Specialist"
        subtitle="Add a licensed doctor into the clinical network directory"
        maxWidth="640px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAdd}
              style={{
                padding: '9px 22px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(13, 71, 161, 0.25)',
              }}
            >
              Register Doctor
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAdd} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Physician Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Dr. Firstname Lastname"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Medical Specialty *
              </label>
              <select
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              >
                {MEDICAL_SPECIALTIES.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Qualifications & Degree *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. MBBS, MD, FACC"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Medical Alma Mater / Education
              </label>
              <input
                type="text"
                value={formData.education}
                onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                placeholder="e.g. Stanford University Medical School"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Consultation Fee *
              </label>
              <input
                type="text"
                value={formData.fee}
                onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                placeholder="$120"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Clinical Experience
              </label>
              <input
                type="text"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                placeholder="10+ Years Experience"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Medical License Number
              </label>
              <input
                type="text"
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Affiliated Hospital Pavilion
              </label>
              <input
                type="text"
                value={formData.hospital}
                onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>
        </form>
      </AdminModal>

      {/* ===================================================================== */}
      {/* 4. REJECT REGISTRATION DIALOG                                         */}
      {/* ===================================================================== */}
      {rejectDialog.open && (
        <AdminModal
          isOpen={rejectDialog.open}
          onClose={() => setRejectDialog({ open: false, doctor: null, reason: '' })}
          title={`Reject Registration: ${rejectDialog.doctor?.name}`}
          subtitle="Specify reason for credential rejection"
          maxWidth="480px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setRejectDialog({ open: false, doctor: null, reason: '' })}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Confirm Rejection
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#DC2626', backgroundColor: '#FEF2F2', padding: '12px', borderRadius: '8px' }}>
              <AlertCircle size={20} />
              <div style={{ fontSize: '13px', fontWeight: 600 }}>
                This will mark the doctor registration as Rejected and withhold clinical scheduling rights.
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                Reason for Rejection *
              </label>
              <textarea
                rows={3}
                value={rejectDialog.reason}
                onChange={(e) => setRejectDialog({ ...rejectDialog, reason: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 5. DELETE CONFIRMATION DIALOG                                         */}
      {/* ===================================================================== */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, doctor: null })}
        onConfirm={() => {
          deleteDoctor(deleteDialog.doctor.id);
          showToast(`Doctor record deleted: ${deleteDialog.doctor.name}`);
          setDeleteDialog({ open: false, doctor: null });
        }}
        title="Remove Doctor Account"
        message={`Are you sure you want to permanently delete "${deleteDialog.doctor?.name}"? Future appointments and duty rosters for this specialist will be removed.`}
        confirmText="Yes, Remove Doctor"
        type="danger"
      />
    </div>
  );
}
