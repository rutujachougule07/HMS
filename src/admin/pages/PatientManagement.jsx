import React, { useState, useMemo } from 'react';
import {
  HeartPulse,
  UserPlus,
  Users,
  UserCheck,
  Calendar,
  Clock,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  ShieldCheck,
  FileText,
  Activity,
  Droplet,
  Heart,
  Sparkles,
  Search,
  Filter,
  CreditCard,
  User,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import RowActionsDropdown from '../components/RowActionsDropdown';
import AccountStatusSelect from '../components/AccountStatusSelect';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PatientManagement() {
  const {
    patients,
    appointments,
    addPatient,
    updatePatient,
    deletePatient,
  } = useAdmin();

  // Tab State: 'all' | 'active' | 'inactive'
  const [activeTab, setActiveTab] = useState('all');
  const [openPatientActionRow, setOpenPatientActionRow] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3600);
  };

  // Modal States
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewModalTab, setViewModalTab] = useState('registration'); // 'registration' | 'clinical' | 'appointments'
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, patient: null });

  // HIPAA Medical Record Privacy masking toggle
  const [revealSensitiveData, setRevealSensitiveData] = useState(false);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: 32,
    gender: 'Male',
    bloodGroup: 'O+ Positive',
    city: 'Central City',
    address: '102 Medical Way, Central City, OR',
    emergencyContact: 'Jane Doe (Spouse) - +1 (555) 987-6543',
    status: 'Active',
    allergies: ['Penicillin'],
    chronicConditions: ['None'],
    insuranceProvider: 'BlueCross Anthem Healthcare',
    policyNumber: 'BC-99214-88',
    verificationStatus: 'Verified',
    registrationChannel: 'Web Portal Self-Registration',
  });

  // -------------------------------------------------------------------------
  // KPI METRICS
  // -------------------------------------------------------------------------
  const totalPatientsCount = (patients || []).length;
  const activePatientsCount = (patients || []).filter((p) => p.status === 'Active').length;
  const inactivePatientsCount = (patients || []).filter((p) => p.status === 'Inactive' || p.status === 'Suspended' || p.status === 'Deactivated').length;
  const totalAppointmentsCount = (appointments || []).length;

  // Filtered Patients based on Tab (Aligned with Admin Panel)
  const filteredPatients = useMemo(() => {
    if (!patients) return [];
    return patients.filter((p) => {
      const status = (p.status || 'Active').toLowerCase();
      if (activeTab === 'all') return true;
      if (activeTab === 'new') return p.registeredDate?.includes('2026') || p.totalVisits === 0;
      if (activeTab === 'active') return status === 'active';
      if (activeTab === 'inactive') return status === 'inactive';
      if (activeTab === 'suspended') return status === 'suspended';
      return true;
    });
  }, [patients, activeTab]);

  // Appointments linked to the selected patient
  const patientAppointments = useMemo(() => {
    if (!selectedPatient || !appointments) return [];
    const pName = (selectedPatient.fullName || selectedPatient.name || '').toLowerCase().trim();
    const pId = selectedPatient.id;
    return appointments.filter((a) => {
      if (a.patientId && a.patientId === pId) return true;
      if (a.patientName && a.patientName.toLowerCase().trim() === pName) return true;
      return false;
    });
  }, [selectedPatient, appointments]);

  // -------------------------------------------------------------------------
  // 1. VIEW PATIENT MODAL (Registration Details & History)
  // -------------------------------------------------------------------------
  const handleView = (patient, initialTab = 'registration') => {
    setSelectedPatient(patient);
    setViewModalTab(initialTab);
    setRevealSensitiveData(false);
    setViewModalOpen(true);
  };

  // -------------------------------------------------------------------------
  // 2. EDIT PATIENT PROFILE
  // -------------------------------------------------------------------------
  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setFormData({
      name: patient.fullName || patient.name || '',
      email: patient.email || '',
      phone: patient.phone || '',
      age: patient.age || 32,
      gender: patient.gender || 'Male',
      bloodGroup: patient.bloodGroup || 'O+ Positive',
      city: patient.city || 'Central City',
      address: patient.address || '102 Medical Way, Central City, OR',
      emergencyContact: patient.emergencyContact || 'Family Member - +1 (555) 911-0000',
      status: patient.status || 'Active',
      allergies: Array.isArray(patient.allergies) ? patient.allergies : [patient.allergies || 'None Reported'],
      chronicConditions: Array.isArray(patient.chronicConditions) ? patient.chronicConditions : [patient.chronicConditions || 'None'],
      insuranceProvider: patient.insuranceProvider || 'BlueCross Anthem Healthcare',
      policyNumber: patient.policyNumber || 'BC-99214-88',
      verificationStatus: patient.verificationStatus || 'Verified',
      registrationChannel: patient.registrationChannel || 'Web Portal Self-Registration',
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!selectedPatient || !formData.name.trim()) return;

    const updatedData = {
      ...formData,
      fullName: formData.name,
      name: formData.name,
    };
    updatePatient(selectedPatient.id, updatedData);
    showToast(`Patient medical profile updated: ${formData.name}`);
    setEditModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // 3. REGISTER NEW PATIENT
  // -------------------------------------------------------------------------
  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      phone: '+1 (555) ' + Math.floor(100 + Math.random() * 900) + '-' + Math.floor(1000 + Math.random() * 9000),
      age: 30,
      gender: 'Male',
      bloodGroup: 'O+ Positive',
      city: 'Central City',
      address: '742 Healthcare Boulevard, Central City, OR',
      emergencyContact: 'Emergency Contact - +1 (555) 911-2233',
      status: 'Active',
      allergies: ['None Reported'],
      chronicConditions: ['None'],
      insuranceProvider: 'BlueCross Anthem Healthcare',
      policyNumber: 'BC-' + Math.floor(10000 + Math.random() * 90000),
      verificationStatus: 'Verified',
      registrationChannel: 'Web Portal Self-Registration',
    });
    setAddModalOpen(true);
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Please enter the patient full name.');
      return;
    }

    const newPat = {
      ...formData,
      fullName: formData.name,
      name: formData.name,
      registeredDate: new Date().toISOString().split('T')[0],
      joinedDate: new Date().toISOString().split('T')[0],
    };
    addPatient(newPat);
    showToast(`New patient profile registered: ${formData.name}`);
    setAddModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // 4. ACCOUNT STATUS DROPDOWN (Active / Inactive directly in table)
  // -------------------------------------------------------------------------
  const handleStatusChange = (patient, nextStatus) => {
    updatePatient(patient.id, { status: nextStatus });
    showToast(`Patient account status updated: ${patient.fullName || patient.name} is now ${nextStatus}.`);
  };

  // -------------------------------------------------------------------------
  // 5. CSV EXPORT (With Excel Date Fix)
  // -------------------------------------------------------------------------
  const handleExportPatientsCSV = (dataToExport) => {
    const list = dataToExport && dataToExport.length ? dataToExport : filteredPatients;
    if (!list.length) {
      showToast('No patient records to export.');
      return;
    }

    const headers = [
      'Patient ID',
      'Patient Code',
      'Full Name',
      'Age',
      'Gender',
      'Blood Group',
      'Contact Phone',
      'Email Address',
      'Emergency Contact',
      'Residential City',
      'Insurance Carrier',
      'Account Status',
      'Registration Date',
    ];

    const rows = list.map((p) => [
      `"${p.id}"`,
      `"${p.patientCode || p.id}"`,
      `"${(p.fullName || p.name || '').replace(/"/g, '""')}"`,
      `"${p.age || 32}"`,
      `"${p.gender || 'Male'}"`,
      `"${p.bloodGroup || 'O+'}"`,
      `"${(p.phone || '').replace(/"/g, '""')}"`,
      `"${(p.email || '').replace(/"/g, '""')}"`,
      `"${(p.emergencyContact || '').replace(/"/g, '""')}"`,
      `"${(p.city || 'Central City').replace(/"/g, '""')}"`,
      `"${(p.insuranceProvider || 'Private Pay').replace(/"/g, '""')}"`,
      `"${p.status || 'Active'}"`,
      // Format as Excel formula ="YYYY-MM-DD" to avoid ########
      `="` + (p.registeredDate || p.joinedDate || '2024-03-12').split('T')[0] + `"`,
    ]);

    const csvContent = '\uFEFF' + [headers.map((h) => `"${h}"`).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `patient_registry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Patient health registry exported to CSV successfully.');
  };

  // -------------------------------------------------------------------------
  // TABLE COLUMNS & ACTIONS
  // -------------------------------------------------------------------------
  const columns = [
    {
      header: 'Patient ID',
      accessor: 'patientCode',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 700, color: '#0D47A1' }}>
          {val || row.id}
        </span>
      ),
    },
    {
      header: 'Patient Name',
      accessor: 'fullName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A' }}>
            {val || row.name || 'Patient User'}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            {row.age ? `${row.age} Yrs` : ''} {row.gender ? `• ${row.gender}` : ''}
          </div>
        </div>
      ),
    },
    {
      header: 'Mobile Number',
      accessor: 'phone',
      render: (val) => val || 'N/A',
    },
    {
      header: 'Email',
      accessor: 'email',
      render: (val) => val || 'N/A',
    },
    {
      header: 'Gender',
      accessor: 'gender',
      render: (val) => val || 'Not Specified',
    },
    {
      header: 'Registration Date',
      accessor: 'registeredDate',
      sortable: true,
      render: (val, row) => val || row.createdAt || row.joinedDate || '2024-03-12',
    },
    {
      header: 'Account Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => (
        <AccountStatusSelect
          value={val || 'Active'}
          onChange={(nextStatus) => handleStatusChange(row, nextStatus)}
        />
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (_, row) => {
        const isSuspended = (row.status || '') === 'Suspended' || (row.status || '') === 'Inactive';
        return (
          <RowActionsDropdown
            rowId={row.id}
            activeMenu={openPatientActionRow}
            setActiveMenu={setOpenPatientActionRow}
            items={[
              {
                label: 'View',
                icon: Eye,
                color: '#1D4ED8',
                hoverBg: '#EFF6FF',
                onClick: () => handleView(row, 'registration'),
              },
              {
                label: 'Approve',
                icon: CheckCircle2,
                color: '#059669',
                hoverBg: '#ECFDF5',
                onClick: () => {
                  updatePatient(row.id, {
                    status: 'Active',
                    approvalStatus: 'Approved',
                    verificationStatus: 'Verified',
                  });
                  showToast(`Patient "${row.fullName || row.name}" approved and activated.`);
                },
              },
              {
                label: 'Suspend',
                icon: UserCheck,
                color: '#B45309',
                hoverBg: '#FFFBEB',
                onClick: () => handleStatusChange(row, 'Suspended'),
              },
              {
                label: 'Reject',
                icon: XCircle,
                color: '#D97706',
                hoverBg: '#FFFBEB',
                onClick: () => {
                  updatePatient(row.id, {
                    status: 'Rejected',
                    approvalStatus: 'Rejected',
                    verificationStatus: 'Rejected',
                  });
                  showToast(`Patient "${row.fullName || row.name}" marked as Rejected.`);
                },
              },
              {
                label: 'Delete',
                icon: Trash2,
                color: '#DC2626',
                hoverBg: '#FEF2F2',
                dividerBefore: true,
                onClick: () => setDeleteDialog({ open: true, patient: row }),
              },
            ]}
          />
        );
      },
    },
  ];

  // Actions Dropdown: Seen, Edit, History, Delete (Icon buttons only)
  const actions = [
    {
      label: 'Seen',
      tooltip: 'View Patient Profile & Registration Details (माहिती पाहणे)',
      type: 'view',
      icon: Eye,
      onClick: (pat) => handleView(pat, 'registration'),
    },
    {
      label: 'Edit',
      tooltip: 'Edit Patient Medical Profile (माहिती संपादित करणे)',
      type: 'edit',
      icon: Edit,
      onClick: handleEdit,
    },
    {
      label: 'History',
      tooltip: 'View Consultation & Appointment History (अपॉइंटमेंट हिस्ट्री)',
      icon: Calendar,
      color: '#2563EB',
      onClick: (pat) => handleView(pat, 'appointments'),
    },
    {
      label: 'Delete',
      tooltip: 'Delete Patient Record (खाते काढून टाकणे)',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (pat) => setDeleteDialog({ open: true, patient: pat }),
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
              <HeartPulse size={22} color="#0D47A1" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Patient Account Management
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Inspect patient medical records, track registration details, and review appointment consultation histories.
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
          <span>Register Patient</span>
        </button>
      </div>

      {/* Clean 5-Tab Bar (Aligned with Admin Panel Patient Management) */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #E2E8F0',
          overflowX: 'auto',
          paddingBottom: '2px',
        }}
      >
        {[
          { key: 'all', label: `All Patients (${totalPatientsCount})` },
          { key: 'new', label: 'New Registrations' },
          { key: 'active', label: `Active (${activePatientsCount})` },
          { key: 'inactive', label: `Inactive (${(patients || []).filter((p) => p.status === 'Inactive').length})` },
          { key: 'suspended', label: `Suspended (${(patients || []).filter((p) => p.status === 'Suspended').length})` },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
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

      {/* Main DataTable */}
      <DataTable
        columns={columns}
        data={filteredPatients}
        searchPlaceholder="Search patients by name, code, phone, or email..."
        onExport={handleExportPatientsCSV}
      />

      {/* ===================================================================== */}
      {/* 1. VIEW PATIENT MODAL (Registration Details & History)                */}
      {/* ===================================================================== */}
      {selectedPatient && (
        <AdminModal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={`Patient Record: ${selectedPatient.fullName || selectedPatient.name}`}
          subtitle={`Health ID: ${selectedPatient.patientCode || selectedPatient.id} • Registered ${selectedPatient.registeredDate || selectedPatient.joinedDate || '2024-03-12'}`}
          maxWidth="720px"
          footer={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleEdit(selectedPatient)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: '#EFF6FF',
                    color: '#1D4ED8',
                    border: '1px solid #BFDBFE',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Edit size={14} />
                  <span>Edit Profile</span>
                </button>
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
                Close Record
              </button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Header Identity Card */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '14px', borderBottom: '1px solid #F1F5F9' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#EFF6FF',
                  color: '#0D47A1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  fontWeight: 800,
                  border: '2px solid #DBEAFE',
                  flexShrink: 0,
                }}
              >
                {(selectedPatient.fullName || selectedPatient.name || 'P').charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                    {selectedPatient.fullName || selectedPatient.name}
                  </h3>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: selectedPatient.status === 'Active' ? '#ECFDF5' : '#F1F5F9',
                        color: selectedPatient.status === 'Active' ? '#059669' : '#64748B',
                      }}
                    >
                      ● {selectedPatient.status || 'Active'}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: '#EFF6FF',
                        color: '#1D4ED8',
                      }}
                    >
                      ✓ {selectedPatient.verificationStatus || 'Verified'}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>Code: <strong>{selectedPatient.patientCode || selectedPatient.id}</strong></span>
                  <span>•</span>
                  <span>{selectedPatient.age || 32} yrs</span>
                  <span>•</span>
                  <span>{selectedPatient.gender || 'Male'}</span>
                  <span>•</span>
                  <span style={{ color: '#DC2626', fontWeight: 800 }}>
                    🩸 {selectedPatient.bloodGroup || 'O+'}
                  </span>
                </div>
              </div>
            </div>

            {/* View Sub-Tabs: 1. Registration Details | 2. Clinical EHR | 3. Appointment History */}
            <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid #E2E8F0', paddingBottom: '2px' }}>
              <button
                type="button"
                onClick={() => setViewModalTab('registration')}
                style={{
                  padding: '8px 14px',
                  border: 'none',
                  background: 'none',
                  fontSize: '12px',
                  fontWeight: viewModalTab === 'registration' ? 800 : 600,
                  color: viewModalTab === 'registration' ? '#0D47A1' : '#64748B',
                  borderBottom: viewModalTab === 'registration' ? '2.5px solid #0D47A1' : '2.5px solid transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <FileText size={14} />
                <span>1. Registration Details (नोंदणी माहिती)</span>
              </button>

              <button
                type="button"
                onClick={() => setViewModalTab('clinical')}
                style={{
                  padding: '8px 14px',
                  border: 'none',
                  background: 'none',
                  fontSize: '12px',
                  fontWeight: viewModalTab === 'clinical' ? 800 : 600,
                  color: viewModalTab === 'clinical' ? '#0D47A1' : '#64748B',
                  borderBottom: viewModalTab === 'clinical' ? '2.5px solid #0D47A1' : '2.5px solid transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <HeartPulse size={14} />
                <span>2. Medical Profile (वैद्यकीय माहिती)</span>
              </button>

              <button
                type="button"
                onClick={() => setViewModalTab('appointments')}
                style={{
                  padding: '8px 14px',
                  border: 'none',
                  background: 'none',
                  fontSize: '12px',
                  fontWeight: viewModalTab === 'appointments' ? 800 : 600,
                  color: viewModalTab === 'appointments' ? '#0D47A1' : '#64748B',
                  borderBottom: viewModalTab === 'appointments' ? '2.5px solid #0D47A1' : '2.5px solid transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Calendar size={14} />
                <span>3. Appointment History ({patientAppointments.length})</span>
              </button>
            </div>

            {/* TAB 1: REGISTRATION DETAILS (Patient Registration Details पाहणे) */}
            {viewModalTab === 'registration' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Registration Date & ID</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                      {selectedPatient.registeredDate || selectedPatient.joinedDate || '2024-03-12'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                      Ref: {selectedPatient.patientCode || selectedPatient.id}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Registration Channel</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0D47A1', marginTop: '2px' }}>
                      {selectedPatient.registrationChannel || 'Web Portal Self-Registration'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#059669', marginTop: '2px', fontWeight: 600 }}>
                      ✓ KYC Identity Verified
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Phone & Email</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                      {selectedPatient.phone || '+1 (555) 234-5678'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                      {selectedPatient.email || 'patient@inocare.com'}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Emergency Contact</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                      {selectedPatient.emergencyContact || 'Spouse / Next of Kin - +1 (555) 911-0000'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#059669', marginTop: '2px' }}>
                      Primary emergency notification active
                    </div>
                  </div>
                </div>

                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Residential Address & City</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} color="#0D47A1" />
                    <span>{selectedPatient.address || '742 Evergreen Terrace, Springfield, OR'}</span>
                  </div>
                </div>

                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Health Insurance & Coverage</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CreditCard size={14} color="#059669" />
                    <span>{selectedPatient.insuranceProvider || 'BlueCross Anthem Healthcare'}</span>
                    <span style={{ color: '#64748B', fontWeight: 500 }}>
                      (Policy #{selectedPatient.policyNumber || 'BC-99214-88'})
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MEDICAL & CLINICAL SUMMARY (Patient Profiles Manage करणे) */}
            {viewModalTab === 'clinical' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Blood Group</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#DC2626', marginTop: '2px' }}>
                      {selectedPatient.bloodGroup || 'O+ Positive'}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Total Clinic Visits</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0D47A1', marginTop: '2px' }}>
                      {selectedPatient.totalVisits || patientAppointments.length || 3} Visits
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Last Clinical Visit</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>
                      {selectedPatient.lastVisit || 'Nov 18, 2026'}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: revealSensitiveData ? '#FFFBEB' : '#F1F5F9',
                    padding: '16px',
                    borderRadius: '12px',
                    border: revealSensitiveData ? '1px solid #FDE68A' : '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <HeartPulse size={16} color="#0D47A1" />
                      <span>Protected Electronic Health Summary (HIPAA Enforced)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRevealSensitiveData(!revealSensitiveData)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: revealSensitiveData ? '#DC2626' : '#1D4ED8',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: 0,
                      }}
                    >
                      {revealSensitiveData ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{revealSensitiveData ? 'Mask Data' : 'Reveal Data'}</span>
                    </button>
                  </div>

                  {revealSensitiveData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', marginTop: '8px' }}>
                      <div>
                        <strong style={{ color: '#92400E' }}>Known Allergies: </strong>
                        <span style={{ color: '#1E293B' }}>
                          {Array.isArray(selectedPatient.allergies)
                            ? selectedPatient.allergies.join(', ')
                            : selectedPatient.allergies || 'None Reported'}
                        </span>
                      </div>
                      <div>
                        <strong style={{ color: '#92400E' }}>Chronic Conditions: </strong>
                        <span style={{ color: '#1E293B' }}>
                          {Array.isArray(selectedPatient.chronicConditions)
                            ? selectedPatient.chronicConditions.join(', ')
                            : selectedPatient.chronicConditions || 'None'}
                        </span>
                      </div>
                      <div>
                        <strong style={{ color: '#92400E' }}>Attending Facility: </strong>
                        <span style={{ color: '#1E293B' }}>INOCARE Central Medical Pavilion</span>
                      </div>
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                      Clinical records are securely encrypted. Click "Reveal Data" above to unmask patient allergies and chronic medical history.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: APPOINTMENT HISTORY (Patient Appointment History पाहणे) */}
            {viewModalTab === 'appointments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    Consultation & Visit Records ({patientAppointments.length}):
                  </div>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>
                    Synchronized with Appointments Desk
                  </span>
                </div>

                {patientAppointments.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
                    {patientAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                            {apt.doctorName}
                          </div>
                          <div style={{ fontSize: '11px', color: '#0D47A1', fontWeight: 600, marginTop: '2px' }}>
                            {apt.doctorSpecialty || 'Specialist Physician'} • {apt.type || 'In-Person Consultation'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>📅 {apt.date}</span>
                            <span>•</span>
                            <span>⏰ {apt.time}</span>
                            {apt.symptoms && (
                              <>
                                <span>•</span>
                                <span style={{ color: '#475569', fontStyle: 'italic' }}>"{apt.symptoms}"</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <StatusBadge status={apt.status || 'Confirmed'} size="sm" />
                          <div style={{ fontSize: '11px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>
                            Fee: {apt.fee || '$120'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    style={{
                      padding: '24px',
                      backgroundColor: '#F8FAFC',
                      borderRadius: '10px',
                      border: '1.5px dashed #CBD5E1',
                      textAlign: 'center',
                    }}
                  >
                    <Calendar size={28} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#475569' }}>
                      No Prior Consultations On Record
                    </div>
                    <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                      This patient currently has no past appointment bookings registered in the system.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 2. EDIT PATIENT PROFILE MODAL (Patient Profiles Manage करणे)         */}
      {/* ===================================================================== */}
      {selectedPatient && (
        <AdminModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Patient Profile: ${selectedPatient.fullName || selectedPatient.name}`}
          subtitle={`Health ID: ${selectedPatient.patientCode || selectedPatient.id} • Update contact & clinical data`}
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
                  Full Name *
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
                  Contact Phone *
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Blood Group
                </label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                >
                  <option value="A+ Positive">A+ Positive</option>
                  <option value="A- Negative">A- Negative</option>
                  <option value="B+ Positive">B+ Positive</option>
                  <option value="B- Negative">B- Negative</option>
                  <option value="O+ Positive">O+ Positive</option>
                  <option value="O- Negative">O- Negative</option>
                  <option value="AB+ Positive">AB+ Positive</option>
                  <option value="AB- Negative">AB- Negative</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Age
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Account Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  City / Location
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Emergency Contact
                </label>
                <input
                  type="text"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Insurance Provider
                </label>
                <input
                  type="text"
                  value={formData.insuranceProvider}
                  onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Policy Number
                </label>
                <input
                  type="text"
                  value={formData.policyNumber}
                  onChange={(e) => setFormData({ ...formData, policyNumber: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 3. REGISTER NEW PATIENT MODAL                                        */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register New Patient (रुग्ण नोंदणी)"
        subtitle="Provision an Electronic Health Record profile and health card"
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
              Register Patient
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAdd} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Patient Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Maria Gonzalez"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Contact Phone *
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 321-7654"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="maria.g@example.com"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Blood Group
              </label>
              <select
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              >
                <option value="A+ Positive">A+ Positive</option>
                <option value="A- Negative">A- Negative</option>
                <option value="B+ Positive">B+ Positive</option>
                <option value="B- Negative">B- Negative</option>
                <option value="O+ Positive">O+ Positive</option>
                <option value="O- Negative">O- Negative</option>
                <option value="AB+ Positive">AB+ Positive</option>
                <option value="AB- Negative">AB- Negative</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Age
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                City / District
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Central City"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Emergency Contact
              </label>
              <input
                type="text"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                placeholder="Spouse / Relative - +1 (555) 911-0000"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Insurance Provider
              </label>
              <input
                type="text"
                value={formData.insuranceProvider}
                onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                placeholder="BlueCross Anthem"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>
        </form>
      </AdminModal>

      {/* ===================================================================== */}
      {/* 4. DELETE CONFIRMATION DIALOG                                         */}
      {/* ===================================================================== */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, patient: null })}
        onConfirm={() => {
          deletePatient(deleteDialog.patient.id);
          showToast(`Patient record deleted: ${deleteDialog.patient?.fullName || deleteDialog.patient?.name}`);
          setDeleteDialog({ open: false, patient: null });
        }}
        title="Delete Patient Record"
        message={`Are you sure you want to permanently delete the medical record and EHR profile for "${deleteDialog.patient?.fullName || deleteDialog.patient?.name}"? Linked consultation histories will also be archived.`}
        confirmText="Yes, Delete Record"
        type="danger"
      />
    </div>
  );
}
