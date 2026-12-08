import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  CheckCircle,
  XCircle,
  Bed,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  Users,
  UserPlus,
  FileText,
  HeartPulse,
  Activity,
  Calendar,
  Clock,
  Search,
  Edit,
  Trash2,
  Eye,
  LogOut,
  AlertCircle,
  ArrowRight,
  Filter,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  Award,
  RotateCcw,
  UserCheck,
  Ambulance,
  Mail,
  DoorOpen,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import RowActionsDropdown from '../components/RowActionsDropdown';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function HospitalManagement() {
  const {
    hospitals,
    approveHospital,
    rejectHospital,
    addHospital,
    updateHospital,
    deleteHospital,
    admissions,
    admitPatient,
    dischargePatient,
    updateAdmission,
    deleteAdmission,
    hospitalStaff,
    addHospitalStaff,
    updateHospitalStaff,
    deleteHospitalStaff,
    patients,
    addPatient,
    updatePatient,
    doctors,
  } = useAdmin();

  const isPendingHospital = (h) =>
    h &&
    (h.approvalStatus === 'Pending Verification' ||
      h.approvalStatus === 'Pending' ||
      h.status === 'Pending' ||
      h.status === 'Pending Verification' ||
      h.accountStatus === 'Pending Verification');

  // Active Main Tab:
  // 'facilities' = Hospital Facilities & Directory
  // 'admissions' = Inpatient Admissions & IPD
  // 'patients'   = Patient Directory
  // 'staff'      = Doctors & Hospital Staff
  // 'records'    = Infrastructure & Bed Stats
  const [activeTab, setActiveTab] = useState('facilities');
  const [facilityFilter, setFacilityFilter] = useState('All'); // 'All' | 'Pending' | 'Active'
  const [openHospitalActionRow, setOpenHospitalActionRow] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // -------------------------------------------------------------------------
  // SUMMARY KPI CALCULATIONS
  // -------------------------------------------------------------------------
  const totalHospitals = hospitals?.length || 0;
  const activeHospitals = hospitals?.filter((h) => h.status === 'Active' || h.approvalStatus === 'Approved')?.length || 0;
  const pendingHospitalsCount = (hospitals || []).filter(isPendingHospital).length;
  const totalBedsAcrossNetwork = hospitals?.reduce((acc, h) => acc + (Number(h.totalBeds) || 0), 0) || 0;
  const totalAvailableBeds = hospitals?.reduce((acc, h) => acc + (Number(h.availableBeds) || 0), 0) || 0;
  const totalOccupiedBeds = Math.max(0, totalBedsAcrossNetwork - totalAvailableBeds);
  const overallOccupancyRate = totalBedsAcrossNetwork > 0 ? Math.round((totalOccupiedBeds / totalBedsAcrossNetwork) * 100) : 0;
  const activeInpatientsCount = admissions?.filter((a) => a.status === 'Admitted' || a.status === 'In ICU' || a.status === 'Observation')?.length || 0;
  const icuAdmissionsCount = admissions?.filter((a) => a.status === 'In ICU' || a.wardType?.includes('ICU'))?.length || 0;
  const totalStaffCount = hospitalStaff?.length || 0;

  // Filtered hospitals based on tab (Aligned with Admin Panel)
  const displayedHospitals = useMemo(() => {
    if (!hospitals) return [];
    return hospitals.filter((h) => {
      const vStatus = (h.approvalStatus || h.status || '').toLowerCase();
      if (facilityFilter === 'All') return true;
      if (facilityFilter === 'New') return h.establishedYear === 2024 || h.createdAt?.includes('2026') || vStatus.includes('pending');
      if (facilityFilter === 'Pending') return vStatus.includes('pending');
      if (facilityFilter === 'Approved') return vStatus === 'approved' || vStatus === 'active';
      if (facilityFilter === 'Rejected') return vStatus === 'rejected';
      return true;
    });
  }, [hospitals, facilityFilter]);

  // -------------------------------------------------------------------------
  // 1. TAB: HOSPITAL FACILITIES & REGISTRATION
  // -------------------------------------------------------------------------
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteHospitalDialog, setDeleteHospitalDialog] = useState({ open: false, hospital: null });

  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    code: '',
    type: 'Multi-Specialty Hospital',
    address: '',
    city: 'Central City',
    state: 'Oregon',
    phone: '+1 (800) 360-CARE',
    email: 'contact@hospital.org',
    contactPerson: 'Dr. Arthur Pendelton',
    totalBeds: 250,
    availableBeds: 45,
    icuBeds: 40,
    operationTheaters: 6,
    accreditation: 'JCI & NABH Certified',
    emergencyAvailable: true,
    status: 'Active',
    departments: ['Cardiology', 'Emergency Care', 'Neurology', 'Orthopedics', 'Pediatrics'],
  });

  const handleOpenAddHospital = () => {
    setHospitalForm({
      name: '',
      code: `INOCARE-${Math.floor(100 + Math.random() * 900)}`,
      type: 'Multi-Specialty Hospital',
      address: '',
      city: 'Central City',
      state: 'Oregon',
      phone: '+1 (800) 360-CARE',
      email: 'facility@inocare360.com',
      contactPerson: '',
      totalBeds: 200,
      availableBeds: 40,
      icuBeds: 30,
      operationTheaters: 4,
      accreditation: 'JCI & NABL Accredited',
      emergencyAvailable: true,
      status: 'Active',
      departments: ['Cardiology', 'Emergency Care', 'General Medicine', 'Neurology'],
    });
    setAddModalOpen(true);
  };

  const handleOpenEditHospital = (hosp) => {
    setSelectedHospital(hosp);
    setHospitalForm({
      name: hosp.name || '',
      code: hosp.code || '',
      type: hosp.type || 'Multi-Specialty Hospital',
      address: hosp.address || '',
      city: hosp.city || '',
      state: hosp.state || '',
      phone: hosp.phone || '',
      email: hosp.email || '',
      contactPerson: hosp.contactPerson || '',
      totalBeds: hosp.totalBeds ?? hosp.beds ?? 200,
      availableBeds: hosp.availableBeds ?? 40,
      icuBeds: hosp.icuBeds ?? 30,
      operationTheaters: hosp.operationTheaters ?? 4,
      accreditation: hosp.accreditation || 'JCI & NABH Certified',
      emergencyAvailable: hosp.emergencyAvailable !== false,
      status: hosp.status || 'Active',
      departments: hosp.departments || ['Cardiology', 'Emergency Care'],
    });
    setEditModalOpen(true);
  };

  const handleSaveAddHospital = (e) => {
    e.preventDefault();
    if (!hospitalForm.name.trim()) return;
    addHospital(hospitalForm);
    showToast(`Hospital facility registered successfully: ${hospitalForm.name}`);
    setAddModalOpen(false);
  };

  const handleSaveEditHospital = (e) => {
    e.preventDefault();
    if (!hospitalForm.name.trim() || !selectedHospital) return;
    updateHospital(selectedHospital.id, hospitalForm);
    showToast(`Hospital details updated: ${hospitalForm.name}`);
    setEditModalOpen(false);
  };

  const handleConfirmDeleteHospital = () => {
    if (deleteHospitalDialog.hospital) {
      deleteHospital(deleteHospitalDialog.hospital.id);
      showToast(`Hospital removed: ${deleteHospitalDialog.hospital.name}`);
      setDeleteHospitalDialog({ open: false, hospital: null });
    }
  };

  const hospitalColumns = [
    {
      header: 'Hospital ID',
      accessor: 'code',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 700, color: '#0D47A1' }}>
          {val || row.id}
        </span>
      ),
    },
    {
      header: 'Hospital Name',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.type || 'Multi-Specialty Hospital'}</div>
        </div>
      ),
    },
    {
      header: 'Owner Name',
      accessor: 'ownerName',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>
          {val || row.adminName || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Hospital Type',
      accessor: 'type',
      sortable: true,
      render: (val) => (
        <span style={{ fontWeight: 500, color: '#334155' }}>
          {val || 'General Hospital'}
        </span>
      ),
    },
    {
      header: 'Location',
      accessor: 'city',
      sortable: true,
      render: (val, row) => (
        <span style={{ color: '#475569' }}>
          {val || 'Pune'}{row.state ? `, ${row.state}` : ''}
        </span>
      ),
    },
    {
      header: 'Contact No',
      accessor: 'phone',
      render: (val) => (
        <span style={{ fontWeight: 600, color: '#0F172A' }}>
          {val || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Action',
      accessor: 'id',
      render: (_, row) => {
        const isSuspended =
          (row.status || '').toLowerCase() === 'suspended' ||
          (row.status || '').toLowerCase() === 'inactive';
        return (
          <RowActionsDropdown
            rowId={row.id}
            activeMenu={openHospitalActionRow}
            setActiveMenu={setOpenHospitalActionRow}
            items={[
              {
                label: 'View',
                icon: Eye,
                color: '#1D4ED8',
                hoverBg: '#EFF6FF',
                onClick: () => {
                  setSelectedHospital(row);
                  setViewModalOpen(true);
                },
              },
              {
                label: 'Approve',
                icon: CheckCircle,
                color: '#059669',
                hoverBg: '#ECFDF5',
                onClick: () => {
                  approveHospital(row.id);
                  showToast(`Hospital "${row.name}" approved successfully!`);
                },
              },
              {
                label: 'Suspend',
                icon: UserCheck,
                color: '#B45309',
                hoverBg: '#FFFBEB',
                onClick: () => {
                  updateHospital(row.id, { status: 'Suspended' });
                  showToast(`Hospital "${row.name}" marked as Suspended.`);
                },
              },
              {
                label: 'Reject',
                icon: XCircle,
                color: '#D97706',
                hoverBg: '#FFFBEB',
                onClick: () => {
                  rejectHospital(row.id, 'Inspection documentation incomplete');
                  showToast(`Hospital registration rejected: ${row.name}`);
                },
              },
              {
                label: 'Delete',
                icon: Trash2,
                color: '#DC2626',
                hoverBg: '#FEF2F2',
                dividerBefore: true,
                onClick: () => setDeleteHospitalDialog({ open: true, hospital: row }),
              },
            ]}
          />
        );
      },
    },
  ];

  const hospitalActions = [
    {
      label: 'View',
      type: 'view',
      tooltip: 'View Facility Profile',
      icon: Eye,
      onClick: (hosp) => {
        setSelectedHospital(hosp);
        setViewModalOpen(true);
      },
    },
    {
      label: 'Edit',
      type: 'edit',
      tooltip: 'Edit Hospital Details',
      icon: Edit,
      onClick: handleOpenEditHospital,
    },
    {
      label: 'Approve',
      type: 'approve',
      tooltip: 'Approve Registration',
      onClick: (hosp) => {
        approveHospital(hosp.id);
        showToast(`Hospital approved: ${hosp.name}. Portal account is now active.`);
      },
      show: (hosp) => isPendingHospital(hosp),
    },
    {
      label: 'Reject',
      type: 'reject',
      tooltip: 'Reject Registration',
      onClick: (hosp) => {
        rejectHospital(hosp.id, 'Inspection documentation incomplete');
        showToast(`Hospital registration rejected: ${hosp.name}`);
      },
      show: (hosp) => isPendingHospital(hosp),
    },
    {
      label: 'Delete',
      type: 'delete',
      tooltip: 'Remove Hospital',
      icon: Trash2,
      onClick: (hosp) => setDeleteHospitalDialog({ open: true, hospital: hosp }),
    },
  ];

  // -------------------------------------------------------------------------
  // 2. TAB: INPATIENT ADMISSIONS & DISCHARGES (IPD)
  // -------------------------------------------------------------------------
  const [admitModalOpen, setAdmitModalOpen] = useState(false);
  const [dischargeModalOpen, setDischargeModalOpen] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [viewAdmissionModalOpen, setViewAdmissionModalOpen] = useState(false);
  const [deleteAdmissionDialog, setDeleteAdmissionDialog] = useState({ open: false, admission: null });
  const [admissionFilter, setAdmissionFilter] = useState('All'); // 'All' | 'Active Inpatients' | 'In ICU' | 'Discharged'

  const [admitForm, setAdmitForm] = useState({
    patientName: '',
    patientAge: 35,
    patientGender: 'Male',
    hospitalId: hospitals?.[0]?.id || 'hosp-01',
    department: 'General Medicine',
    doctorName: doctors?.[0]?.name || 'Dr. Arthur Pendelton',
    wardType: 'General Ward',
    bedNumber: 'GEN-101',
    admissionDate: new Date().toISOString().slice(0, 16).replace('T', ' '),
    diagnosis: '',
    insuranceProvider: 'BlueCross Anthem Healthcare',
    emergencyContact: '',
    status: 'Admitted',
  });

  const [dischargeForm, setDischargeForm] = useState({
    dischargeDate: new Date().toISOString().slice(0, 16).replace('T', ' '),
    dischargeCondition: 'Recovered & Stabilized',
    dischargeSummary: 'Vitals stable. Medication regimen explained to patient. Advised follow-up in 10 days.',
    billCleared: true,
  });

  const handleOpenAdmitModal = (prefillPatient = null) => {
    setAdmitForm({
      patientName: prefillPatient?.fullName || prefillPatient?.name || '',
      patientAge: prefillPatient?.age || 35,
      patientGender: prefillPatient?.gender || 'Male',
      hospitalId: prefillPatient?.hospitalId || hospitals?.[0]?.id || 'hosp-01',
      department: 'Cardiology',
      doctorName: doctors?.[0]?.name || 'Dr. Sarah Jenkins',
      wardType: 'General Ward',
      bedNumber: `BED-${Math.floor(100 + Math.random() * 900)}`,
      admissionDate: new Date().toLocaleString(),
      diagnosis: prefillPatient?.chronicConditions?.[0] || 'Clinical Observation & Treatment',
      insuranceProvider: prefillPatient?.insuranceProvider || 'Cashless Healthcare Network',
      emergencyContact: prefillPatient?.emergencyContact || '+1 (555) 000-0000',
      status: 'Admitted',
    });
    setAdmitModalOpen(true);
  };

  const handleSaveAdmit = (e) => {
    e.preventDefault();
    if (!admitForm.patientName.trim()) return;
    const targetHosp = hospitals.find((h) => h.id === admitForm.hospitalId);
    admitPatient({
      ...admitForm,
      hospitalName: targetHosp ? targetHosp.name : 'Central Pavilion',
    });
    showToast(`Patient admitted successfully: ${admitForm.patientName} -> Bed ${admitForm.bedNumber}`);
    setAdmitModalOpen(false);
  };

  const handleOpenDischargeModal = (adm) => {
    setSelectedAdmission(adm);
    setDischargeForm({
      dischargeDate: new Date().toLocaleString(),
      dischargeCondition: 'Recovered & Stabilized',
      dischargeSummary: 'Patient treatment completed. Post-care guidance and discharge medications provided.',
      billCleared: true,
    });
    setDischargeModalOpen(true);
  };

  const handleSaveDischarge = (e) => {
    e.preventDefault();
    if (!selectedAdmission) return;
    dischargePatient(selectedAdmission.id, dischargeForm);
    showToast(`Patient discharged successfully: ${selectedAdmission.patientName}`);
    setDischargeModalOpen(false);
  };

  const handleConfirmDeleteAdmission = () => {
    if (deleteAdmissionDialog.admission) {
      deleteAdmission(deleteAdmissionDialog.admission.id);
      showToast('Admission record deleted.');
      setDeleteAdmissionDialog({ open: false, admission: null });
    }
  };

  const filteredAdmissions = useMemo(() => {
    if (!admissions) return [];
    if (admissionFilter === 'All') return admissions;
    if (admissionFilter === 'Active Inpatients') {
      return admissions.filter((a) => a.status === 'Admitted' || a.status === 'In ICU' || a.status === 'Observation');
    }
    return admissions.filter((a) => a.status === admissionFilter);
  }, [admissions, admissionFilter]);

  const admissionColumns = [
    {
      header: 'Admission / Case ID',
      accessor: 'admissionNumber',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#0D47A1', fontSize: '13px' }}>{val || row.id}</div>
          <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
            <Clock size={12} /> {row.admissionDate}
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
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>{val}</div>
          <div style={{ fontSize: '12px', color: '#64748B' }}>
            {row.patientAge} Yrs • {row.patientGender}
          </div>
        </div>
      ),
    },
    {
      header: 'Hospital & Ward Bed',
      accessor: 'hospitalName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>{val}</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '3px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: row.status === 'In ICU' ? '#B91C1C' : '#1D4ED8',
                backgroundColor: row.status === 'In ICU' ? '#FEE2E2' : '#EFF6FF',
                padding: '2px 8px',
                borderRadius: '6px',
              }}
            >
              <Bed size={12} style={{ display: 'inline', marginRight: '4px' }} />
              {row.wardType} • {row.bedNumber}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Doctor & Department',
      accessor: 'doctorName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>{val}</div>
          <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 600 }}>{row.department}</div>
        </div>
      ),
    },
    {
      header: 'Diagnosis / Condition',
      accessor: 'diagnosis',
      render: (val) => (
        <span style={{ fontSize: '12px', color: '#475569', fontWeight: 500, maxWidth: '200px', display: 'inline-block' }}>
          {val || 'Under Care'}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val) => {
        let bg = '#EFF6FF';
        let color = '#1D4ED8';
        if (val === 'In ICU') {
          bg = '#FEF2F2';
          color = '#DC2626';
        } else if (val === 'Discharged') {
          bg = '#ECFDF5';
          color = '#059669';
        } else if (val === 'Observation') {
          bg = '#FFFBEB';
          color = '#D97706';
        }
        return (
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: bg,
              color: color,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {val === 'In ICU' && <Activity size={12} />}
            {val === 'Discharged' && <CheckCircle size={12} />}
            {val}
          </span>
        );
      },
    },
  ];

  const admissionActions = [
    {
      type: 'view',
      tooltip: 'View Inpatient Case Sheet',
      onClick: (adm) => {
        setSelectedAdmission(adm);
        setViewAdmissionModalOpen(true);
      },
    },
    {
      type: 'approve',
      tooltip: 'Discharge Patient',
      icon: LogOut,
      onClick: handleOpenDischargeModal,
      show: (adm) => adm.status !== 'Discharged',
    },
    {
      type: 'delete',
      tooltip: 'Delete Record',
      onClick: (adm) => setDeleteAdmissionDialog({ open: true, admission: adm }),
    },
  ];

  // -------------------------------------------------------------------------
  // 3. TAB: PATIENT INFORMATION MANAGEMENT
  // -------------------------------------------------------------------------
  const [addPatientModalOpen, setAddPatientModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewPatientModalOpen, setViewPatientModalOpen] = useState(false);
  const [editPatientModalOpen, setEditPatientModalOpen] = useState(false);

  const [patientForm, setPatientForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: 30,
    gender: 'Male',
    bloodGroup: 'O+ Positive',
    city: 'Central City',
    address: '',
    emergencyContact: '',
    hospitalId: hospitals?.[0]?.id || 'hosp-01',
    allergies: 'None Reported',
    chronicConditions: 'None',
    status: 'Active',
  });

  const handleOpenAddPatient = () => {
    setPatientForm({
      fullName: '',
      email: '',
      phone: '+1 (555) ',
      age: 32,
      gender: 'Male',
      bloodGroup: 'O+ Positive',
      city: 'Central City',
      address: '',
      emergencyContact: '',
      hospitalId: hospitals?.[0]?.id || 'hosp-01',
      allergies: 'None Reported',
      chronicConditions: 'None',
      status: 'Active',
    });
    setAddPatientModalOpen(true);
  };

  const handleOpenEditPatient = (pat) => {
    setSelectedPatient(pat);
    setPatientForm({
      fullName: pat.fullName || pat.name || '',
      email: pat.email || '',
      phone: pat.phone || '',
      age: pat.age || 30,
      gender: pat.gender || 'Male',
      bloodGroup: pat.bloodGroup || 'O+ Positive',
      city: pat.city || 'Central City',
      address: pat.address || '',
      emergencyContact: pat.emergencyContact || '',
      hospitalId: pat.hospitalId || hospitals?.[0]?.id || 'hosp-01',
      allergies: Array.isArray(pat.allergies) ? pat.allergies.join(', ') : pat.allergies || 'None',
      chronicConditions: Array.isArray(pat.chronicConditions) ? pat.chronicConditions.join(', ') : pat.chronicConditions || 'None',
      status: pat.status || 'Active',
    });
    setEditPatientModalOpen(true);
  };

  const handleSaveAddPatient = (e) => {
    e.preventDefault();
    if (!patientForm.fullName.trim()) return;
    addPatient({
      ...patientForm,
      allergies: patientForm.allergies.split(',').map((s) => s.trim()),
      chronicConditions: patientForm.chronicConditions.split(',').map((s) => s.trim()),
    });
    showToast(`New patient registered successfully: ${patientForm.fullName}`);
    setAddPatientModalOpen(false);
  };

  const handleSaveEditPatient = (e) => {
    e.preventDefault();
    if (!patientForm.fullName.trim() || !selectedPatient) return;
    updatePatient(selectedPatient.id, {
      ...patientForm,
      allergies: typeof patientForm.allergies === 'string' ? patientForm.allergies.split(',').map((s) => s.trim()) : patientForm.allergies,
      chronicConditions: typeof patientForm.chronicConditions === 'string' ? patientForm.chronicConditions.split(',').map((s) => s.trim()) : patientForm.chronicConditions,
    });
    showToast(`Patient details updated: ${patientForm.fullName}`);
    setEditPatientModalOpen(false);
  };

  const patientColumns = [
    {
      header: 'Patient Code & Name',
      accessor: 'fullName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '14px' }}>{val || row.name}</div>
          <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
            <span style={{ backgroundColor: '#F1F5F9', padding: '1px 6px', borderRadius: '4px', fontWeight: 700, color: '#0D47A1' }}>
              {row.patientCode || row.id}
            </span>
            <span>• {row.gender}, {row.age} yrs</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Blood Group',
      accessor: 'bloodGroup',
      sortable: true,
      render: (val) => (
        <span
          style={{
            fontSize: '12px',
            fontWeight: 800,
            color: '#B91C1C',
            backgroundColor: '#FEE2E2',
            padding: '3px 8px',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <HeartPulse size={13} color="#DC2626" /> {val || 'O+ Positive'}
        </span>
      ),
    },
    {
      header: 'Contact Info',
      accessor: 'phone',
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Phone size={12} color="#0D47A1" /> {val}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.email}</div>
        </div>
      ),
    },
    {
      header: 'Registered Hospital',
      accessor: 'hospitalId',
      render: (val, row) => {
        const hosp = hospitals?.find((h) => h.id === val);
        return (
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
            {hosp ? hosp.name : hospitals?.[0]?.name || 'Central Pavilion'}
          </span>
        );
      },
    },
    {
      header: 'Emergency Contact',
      accessor: 'emergencyContact',
      render: (val) => (
        <span style={{ fontSize: '12px', color: '#64748B' }}>{val || 'Not Provided'}</span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const isInactive = val === 'Inactive';
        const isLeave = val === 'On Leave';
        const currentVal = isInactive ? 'Inactive' : isLeave ? 'On Leave' : 'Active';

        return (
          <div style={{ display: 'flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={currentVal}
              onChange={(e) => {
                const nextStatus = e.target.value;
                updateHospitalStaff(row.id, { status: nextStatus });
                showToast(`Staff status updated: ${row.name} is now ${nextStatus}.`);
              }}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                border: isInactive
                  ? '1.5px solid #CBD5E1'
                  : isLeave
                  ? '1.5px solid #FDE68A'
                  : '1.5px solid #A7F3D0',
                backgroundColor: isInactive
                  ? '#F8FAFC'
                  : isLeave
                  ? '#FFFBEB'
                  : '#ECFDF5',
                color: isInactive
                  ? '#475569'
                  : isLeave
                  ? '#D97706'
                  : '#059669',
                outline: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                width: '110px',
              }}
            >
              <option value="Active" style={{ color: '#059669', fontWeight: 700 }}>● Active</option>
              <option value="Inactive" style={{ color: '#64748B', fontWeight: 700 }}>○ Inactive</option>
              <option value="On Leave" style={{ color: '#D97706', fontWeight: 700 }}>○ On Leave</option>
            </select>
          </div>
        );
      },
    },
  ];

  const patientActions = [
    {
      type: 'view',
      tooltip: 'View Patient Medical Profile',
      onClick: (pat) => {
        setSelectedPatient(pat);
        setViewPatientModalOpen(true);
      },
    },
    {
      type: 'edit',
      tooltip: 'Edit Patient Details',
      onClick: handleOpenEditPatient,
    },
    {
      type: 'approve',
      tooltip: 'Admit to Hospital (IPD)',
      icon: Bed,
      onClick: (pat) => handleOpenAdmitModal(pat),
    },
  ];

  // -------------------------------------------------------------------------
  // 4. TAB: DOCTOR & HOSPITAL STAFF MANAGEMENT
  // -------------------------------------------------------------------------
  const [addStaffModalOpen, setAddStaffModalOpen] = useState(false);
  const [editStaffModalOpen, setEditStaffModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [deleteStaffDialog, setDeleteStaffDialog] = useState({ open: false, staff: null });
  const [staffCategoryFilter, setStaffCategoryFilter] = useState('All');

  const [staffForm, setStaffForm] = useState({
    name: '',
    role: '',
    category: 'Nursing Staff',
    hospitalId: hospitals?.[0]?.id || 'hosp-01',
    department: 'ICU & Critical Care',
    shift: 'Morning (07:00 AM - 03:00 PM)',
    phone: '+1 (555) 000-0000',
    email: '',
    qualification: 'BSN, Certified',
    experience: '5 Years',
    status: 'Active',
  });

  const handleOpenAddStaff = () => {
    setStaffForm({
      name: '',
      role: 'Staff Nurse',
      category: 'Nursing Staff',
      hospitalId: hospitals?.[0]?.id || 'hosp-01',
      department: 'Emergency Care',
      shift: 'Morning (07:00 AM - 03:00 PM)',
      phone: '+1 (555) ',
      email: '',
      qualification: 'Registered Nurse (RN)',
      experience: '4 Years',
      status: 'Active',
    });
    setAddStaffModalOpen(true);
  };

  const handleOpenEditStaff = (staff) => {
    setSelectedStaff(staff);
    setStaffForm({
      name: staff.name || '',
      role: staff.role || '',
      category: staff.category || 'Nursing Staff',
      hospitalId: staff.hospitalId || hospitals?.[0]?.id || 'hosp-01',
      department: staff.department || 'Emergency Care',
      shift: staff.shift || 'Morning (07:00 AM - 03:00 PM)',
      phone: staff.phone || '',
      email: staff.email || '',
      qualification: staff.qualification || '',
      experience: staff.experience || '5 Years',
      status: staff.status || 'Active',
    });
    setEditStaffModalOpen(true);
  };

  const handleSaveAddStaff = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim()) return;
    const hosp = hospitals.find((h) => h.id === staffForm.hospitalId);
    addHospitalStaff({
      ...staffForm,
      hospitalName: hosp ? hosp.name : 'Central Pavilion',
    });
    showToast(`Staff member registered successfully: ${staffForm.name} (${staffForm.role})`);
    setAddStaffModalOpen(false);
  };

  const handleSaveEditStaff = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !selectedStaff) return;
    const hosp = hospitals.find((h) => h.id === staffForm.hospitalId);
    updateHospitalStaff(selectedStaff.id, {
      ...staffForm,
      hospitalName: hosp ? hosp.name : selectedStaff.hospitalName,
    });
    showToast(`Staff details updated: ${staffForm.name}`);
    setEditStaffModalOpen(false);
  };

  const handleConfirmDeleteStaff = () => {
    if (deleteStaffDialog.staff) {
      deleteHospitalStaff(deleteStaffDialog.staff.id);
      showToast(`Staff member removed: ${deleteStaffDialog.staff.name}`);
      setDeleteStaffDialog({ open: false, staff: null });
    }
  };

  const filteredStaff = useMemo(() => {
    if (!hospitalStaff) return [];
    if (staffCategoryFilter === 'All') return hospitalStaff;
    return hospitalStaff.filter((s) => s.category === staffCategoryFilter);
  }, [hospitalStaff, staffCategoryFilter]);

  const staffColumns = [
    {
      header: 'Staff / Specialist Name',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: row.category?.includes('Doctor') ? '#EFF6FF' : '#F0FDF4',
              color: row.category?.includes('Doctor') ? '#1D4ED8' : '#15803D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '14px',
              flexShrink: 0,
            }}
          >
            {row.category?.includes('Doctor') ? <Stethoscope size={18} /> : <Users size={18} />}
          </div>
          <div>
            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '14px' }}>{val}</div>
            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.qualification}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Designation & Category',
      accessor: 'role',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1E293B', fontSize: '13px' }}>{val}</div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: '#F1F5F9',
              color: '#475569',
              padding: '2px 8px',
              borderRadius: '6px',
              display: 'inline-block',
              marginTop: '3px',
            }}
          >
            {row.category}
          </span>
        </div>
      ),
    },
    {
      header: 'Hospital & Department',
      accessor: 'hospitalName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '13px' }}>{val}</div>
          <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 600, marginTop: '2px' }}>{row.department}</div>
        </div>
      ),
    },
    {
      header: 'Shift Timings',
      accessor: 'shift',
      render: (val) => (
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#334155',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <Clock size={13} color="#64748B" /> {val}
        </span>
      ),
    },
    {
      header: 'Contact',
      accessor: 'phone',
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.email}</div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const isInactive = val === 'Inactive';
        const isLeave = val === 'On Leave';
        const currentVal = isInactive ? 'Inactive' : isLeave ? 'On Leave' : 'Active';

        return (
          <div style={{ display: 'flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={currentVal}
              onChange={(e) => {
                const nextStatus = e.target.value;
                updateHospitalStaff(row.id, { status: nextStatus });
                showToast(`Staff status updated: ${row.name} is now ${nextStatus}.`);
              }}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                border: isInactive
                  ? '1.5px solid #CBD5E1'
                  : isLeave
                  ? '1.5px solid #FDE68A'
                  : '1.5px solid #A7F3D0',
                backgroundColor: isInactive
                  ? '#F8FAFC'
                  : isLeave
                  ? '#FFFBEB'
                  : '#ECFDF5',
                color: isInactive
                  ? '#475569'
                  : isLeave
                  ? '#D97706'
                  : '#059669',
                outline: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                width: '110px',
              }}
            >
              <option value="Active" style={{ color: '#059669', fontWeight: 700 }}>● Active</option>
              <option value="Inactive" style={{ color: '#64748B', fontWeight: 700 }}>○ Inactive</option>
              <option value="On Leave" style={{ color: '#D97706', fontWeight: 700 }}>○ On Leave</option>
            </select>
          </div>
        );
      },
    },
  ];

  const staffActions = [
    {
      type: 'edit',
      tooltip: 'Edit Staff Details',
      onClick: handleOpenEditStaff,
    },
    {
      type: 'delete',
      tooltip: 'Remove Staff Member',
      onClick: (staff) => setDeleteStaffDialog({ open: true, staff }),
    },
  ];

  // -------------------------------------------------------------------------
  // 5. TAB: HOSPITAL INFRASTRUCTURE & RECORDS
  // -------------------------------------------------------------------------
  const [quickBedModalOpen, setQuickBedModalOpen] = useState(false);
  const [adjustingHospital, setAdjustingHospital] = useState(null);
  const [newAvailableBeds, setNewAvailableBeds] = useState(0);

  const handleOpenAdjustBeds = (hosp) => {
    setAdjustingHospital(hosp);
    setNewAvailableBeds(hosp.availableBeds ?? 40);
    setQuickBedModalOpen(true);
  };

  const handleSaveAdjustBeds = (e) => {
    e.preventDefault();
    if (!adjustingHospital) return;
    updateHospital(adjustingHospital.id, {
      availableBeds: Number(newAvailableBeds),
    });
    showToast(`Bed capacity updated for ${adjustingHospital.name}: ${newAvailableBeds} beds available.`);
    setQuickBedModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '60px' }}>
      {/* Toast Notification */}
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

      {/* Page Header */}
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
              <Building2 size={22} color="#0D47A1" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Hospital Facility Management
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage registered hospitals, inpatient admissions & discharges, patient records, clinical staff, and bed capacity.
          </p>
        </div>

        {/* Primary Action Button based on active tab */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {activeTab === 'facilities' && (
            <button
              type="button"
              onClick={handleOpenAddHospital}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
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
              <Plus size={16} />
              <span>Add Hospital</span>
            </button>
          )}

          {activeTab === 'admissions' && (
            <button
              type="button"
              onClick={() => handleOpenAdmitModal()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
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
              <Bed size={16} />
              <span>Admit Patient</span>
            </button>
          )}

          {activeTab === 'patients' && (
            <button
              type="button"
              onClick={handleOpenAddPatient}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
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
          )}

          {activeTab === 'staff' && (
            <button
              type="button"
              onClick={handleOpenAddStaff}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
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
              <Plus size={16} />
              <span>Add Staff</span>
            </button>
          )}
        </div>
      </div>

      {/* Clean 5-Tab Bar (Aligned with Admin Panel Hospital Management) */}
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
          { key: 'All', label: `All Hospitals (${totalHospitals})` },
          { key: 'New', label: 'New Registrations' },
          { key: 'Pending', label: 'Pending Approvals' },
          { key: 'Approved', label: 'Approved Hospitals' },
          { key: 'Rejected', label: 'Rejected Hospitals' },
        ].map((tab) => {
          const isActive = facilityFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab('facilities');
                setFacilityFilter(tab.key);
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

      {/* ===================================================================== */}
      {/* TAB 1: HOSPITAL FACILITIES & REGISTRATION                              */}
      {/* ===================================================================== */}
      {activeTab === 'facilities' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DataTable
            columns={hospitalColumns}
            data={displayedHospitals}
            searchPlaceholder="Search hospitals by name, code, city, or phone..."
            emptyMessage="No hospital facilities match the selected filter."
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: INPATIENT ADMISSION & DISCHARGE (IPD)                           */}
      {/* ===================================================================== */}
      {activeTab === 'admissions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Sub-Filters */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              backgroundColor: '#FFFFFF',
              padding: '12px 18px',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#475569', marginRight: '6px' }}>Filter Status:</span>
              {['All', 'Active Inpatients', 'In ICU', 'Discharged'].map((flt) => (
                <button
                  key={flt}
                  type="button"
                  onClick={() => setAdmissionFilter(flt)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: admissionFilter === flt ? '#0D47A1' : '#CBD5E1',
                    backgroundColor: admissionFilter === flt ? '#0D47A1' : '#FFFFFF',
                    color: admissionFilter === flt ? '#FFFFFF' : '#334155',
                    fontSize: '12px',
                    fontWeight: admissionFilter === flt ? 700 : 600,
                    cursor: 'pointer',
                  }}
                >
                  {flt}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
              Showing {filteredAdmissions.length} of {admissions?.length || 0} Inpatient Records
            </div>
          </div>

          <DataTable
            title="Inpatient Admissions & Discharge Roster"
            subtitle="Live tracking of admitted patients, assigned wards/beds, primary diagnosis, and discharge summaries"
            columns={admissionColumns}
            data={filteredAdmissions}
            actions={admissionActions}
            searchPlaceholder="Search by patient name, case ID, ward, or attending doctor..."
            actionDropdown={false}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: PATIENT INFORMATION MANAGEMENT                                 */}
      {/* ===================================================================== */}
      {activeTab === 'patients' && (
        <DataTable
          title="Hospital Patient Directory"
          subtitle="Electronic patient registry, medical history, blood groups, and direct hospital admission desk"
          columns={patientColumns}
          data={patients}
          actions={patientActions}
          searchPlaceholder="Search patients by name, code, phone, or blood group..."
          actionDropdown={false}
        />
      )}

      {/* ===================================================================== */}
      {/* TAB 4: DOCTOR & STAFF MANAGEMENT                                      */}
      {/* ===================================================================== */}
      {activeTab === 'staff' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Category Filter */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              backgroundColor: '#FFFFFF',
              padding: '12px 18px',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#475569', marginRight: '6px' }}>Category:</span>
              {['All', 'Doctors & Clinical Staff', 'Nursing Staff', 'Paramedical & Technical Staff', 'Administrative Staff'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStaffCategoryFilter(cat)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: staffCategoryFilter === cat ? '#0D47A1' : '#CBD5E1',
                    backgroundColor: staffCategoryFilter === cat ? '#0D47A1' : '#FFFFFF',
                    color: staffCategoryFilter === cat ? '#FFFFFF' : '#334155',
                    fontSize: '12px',
                    fontWeight: staffCategoryFilter === cat ? 700 : 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
              Showing {filteredStaff.length} Hospital Staff Members
            </div>
          </div>

          <DataTable
            title="Hospital Doctors & Healthcare Staff Directory"
            subtitle="Manage medical specialists, ward in-charges, triage nurses, technicians, and duty rosters"
            columns={staffColumns}
            data={filteredStaff}
            actions={staffActions}
            searchPlaceholder="Search staff by name, role, department, or shift..."
            actionDropdown={false}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: HOSPITAL RECORDS & INFRASTRUCTURE STATS                        */}
      {/* ===================================================================== */}
      {activeTab === 'records' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ backgroundColor: '#FFFFFF', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
              Hospital Infrastructure & Bed Quotas Overview
            </h2>
            <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
              Comprehensive facility records, live bed occupancy meters, ICU units, and clinical department breakdowns across all medical centers.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              {hospitals.map((hosp) => {
                const total = Number(hosp.totalBeds) || Number(hosp.beds) || 200;
                const avail = Number(hosp.availableBeds) || 0;
                const occupied = Math.max(0, total - avail);
                const percent = total > 0 ? Math.round((occupied / total) * 100) : 0;

                return (
                  <div
                    key={hosp.id}
                    style={{
                      border: '1.5px solid #E2E8F0',
                      borderRadius: '14px',
                      padding: '20px',
                      backgroundColor: '#FAFCFF',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>{hosp.name}</div>
                          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                            {hosp.code} • {hosp.city}, {hosp.state}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: hosp.status === 'Active' ? '#ECFDF5' : '#FFFBEB',
                            color: hosp.status === 'Active' ? '#059669' : '#D97706',
                          }}
                        >
                          {hosp.status}
                        </span>
                      </div>

                      {/* Bed Progress Bar */}
                      <div style={{ marginTop: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                          <span style={{ color: '#475569' }}>Inpatient Bed Occupancy:</span>
                          <span style={{ color: percent > 85 ? '#DC2626' : '#0D47A1' }}>
                            {percent}% ({occupied} / {total} Beds)
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${percent}%`,
                              height: '100%',
                              backgroundColor: percent > 85 ? '#DC2626' : percent > 60 ? '#0D47A1' : '#059669',
                              borderRadius: '999px',
                              transition: 'width 0.4s ease',
                            }}
                          />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                          <span>{avail} Available Free</span>
                          <span>{occupied} Admitted</span>
                        </div>
                      </div>

                      {/* Grid of Key Infrastructure Stats */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '16px' }}>
                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>ICU & Critical Care</div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#B91C1C', marginTop: '2px' }}>
                            {hosp.icuBeds || 30} Beds
                          </div>
                        </div>

                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Operation Theaters (OT)</div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#0D47A1', marginTop: '2px' }}>
                            {hosp.operationTheaters || 4} Suites
                          </div>
                        </div>

                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Emergency Status</div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: hosp.emergencyAvailable ? '#059669' : '#DC2626', marginTop: '2px' }}>
                            {hosp.emergencyAvailable ? '24/7 Trauma Active' : 'Scheduled Only'}
                          </div>
                        </div>

                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Accreditation</div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>
                            {hosp.accreditation || 'Certified'}
                          </div>
                        </div>
                      </div>

                      {/* Department Tags */}
                      <div style={{ marginTop: '14px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '6px' }}>Departments:</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {(hosp.departments || []).map((dep, idx) => (
                            <span
                              key={idx}
                              style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                padding: '2px 8px',
                                borderRadius: '6px',
                                backgroundColor: '#EFF6FF',
                                color: '#1D4ED8',
                              }}
                            >
                              {dep}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
                      <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                        Director: {hosp.contactPerson || 'Senior Administrator'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenAdjustBeds(hosp)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          color: '#0D47A1',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Adjust Live Beds
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODALS: HOSPITAL FACILITY ADD / EDIT / VIEW                           */}
      {/* ===================================================================== */}
      {/* 1. Add Hospital Modal */}
      <AdminModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register New Hospital Facility"
        subtitle="Add a new certified medical pavilion or healthcare facility to the Inocare network"
        maxWidth="680px"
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
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAddHospital}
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
              Register Hospital
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddHospital} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Hospital Name *
              </label>
              <input
                type="text"
                required
                value={hospitalForm.name}
                onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                placeholder="e.g. Inocare Multispecialty Hospital"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Facility Code
              </label>
              <input
                type="text"
                value={hospitalForm.code}
                onChange={(e) => setHospitalForm({ ...hospitalForm, code: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Facility Type / Category
              </label>
              <select
                value={hospitalForm.type}
                onChange={(e) => setHospitalForm({ ...hospitalForm, type: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Flagship Multi-Specialty Hospital">Flagship Multi-Specialty Hospital</option>
                <option value="Super-Specialty Cardiac & Neuro Institute">Super-Specialty Cardiac & Neuro Institute</option>
                <option value="Maternity, Pediatrics & Neonatology Pavilion">Maternity, Pediatrics & Neonatology Pavilion</option>
                <option value="Community Hospital & 24/7 Trauma Unit">Community Hospital & 24/7 Trauma Unit</option>
                <option value="Diagnostic & Surgical Daycare Center">Diagnostic & Surgical Daycare Center</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Accreditation
              </label>
              <input
                type="text"
                value={hospitalForm.accreditation}
                onChange={(e) => setHospitalForm({ ...hospitalForm, accreditation: e.target.value })}
                placeholder="e.g. JCI & NABH Certified"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Contact Person / Medical Director
              </label>
              <input
                type="text"
                value={hospitalForm.contactPerson}
                onChange={(e) => setHospitalForm({ ...hospitalForm, contactPerson: e.target.value })}
                placeholder="e.g. Dr. Arthur Pendelton"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Helpline Phone Number *
              </label>
              <input
                type="text"
                required
                value={hospitalForm.phone}
                onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Full Street Address *
            </label>
            <input
              type="text"
              required
              value={hospitalForm.address}
              onChange={(e) => setHospitalForm({ ...hospitalForm, address: e.target.value })}
              placeholder="e.g. 742 Healthcare Boulevard, Medical Enclave"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                City
              </label>
              <input
                type="text"
                value={hospitalForm.city}
                onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                State
              </label>
              <input
                type="text"
                value={hospitalForm.state}
                onChange={(e) => setHospitalForm({ ...hospitalForm, state: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Bed & Infrastructure Capacities */}
          <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
              Bed & Surgical Theater Capacities
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                  Total Inpatient Beds
                </label>
                <input
                  type="number"
                  min="1"
                  value={hospitalForm.totalBeds}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, totalBeds: Number(e.target.value) })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                  Available Free Beds
                </label>
                <input
                  type="number"
                  min="0"
                  value={hospitalForm.availableBeds}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, availableBeds: Number(e.target.value) })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                  ICU Beds
                </label>
                <input
                  type="number"
                  min="0"
                  value={hospitalForm.icuBeds}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, icuBeds: Number(e.target.value) })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                  OT Suites
                </label>
                <input
                  type="number"
                  min="0"
                  value={hospitalForm.operationTheaters}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, operationTheaters: Number(e.target.value) })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="emergencyToggle"
              checked={hospitalForm.emergencyAvailable}
              onChange={(e) => setHospitalForm({ ...hospitalForm, emergencyAvailable: e.target.checked })}
              style={{ width: '16px', height: '16px', accentColor: '#0D47A1' }}
            />
            <label htmlFor="emergencyToggle" style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', cursor: 'pointer' }}>
              24/7 Emergency & Trauma Unit Active
            </label>
          </div>
        </form>
      </AdminModal>

      {/* 2. Edit Hospital Modal */}
      {selectedHospital && (
        <AdminModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Hospital: ${selectedHospital.name}`}
          subtitle="Update bed capacities, accreditations, and contact director details"
          maxWidth="680px"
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
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditHospital}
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
          <form onSubmit={handleSaveEditHospital} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Hospital Name
                </label>
                <input
                  type="text"
                  required
                  value={hospitalForm.name}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Facility Code
                </label>
                <input
                  type="text"
                  value={hospitalForm.code}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, code: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Medical Director / Contact Person
                </label>
                <input
                  type="text"
                  value={hospitalForm.contactPerson}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, contactPerson: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <input
                  type="text"
                  value={hospitalForm.phone}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
                Bed Capacities
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                    Total Beds
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={hospitalForm.totalBeds}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, totalBeds: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                    Available Beds
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hospitalForm.availableBeds}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, availableBeds: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                    ICU Beds
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hospitalForm.icuBeds}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, icuBeds: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                    OT Suites
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hospitalForm.operationTheaters}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, operationTheaters: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="editEmergencyToggle"
                checked={hospitalForm.emergencyAvailable}
                onChange={(e) => setHospitalForm({ ...hospitalForm, emergencyAvailable: e.target.checked })}
                style={{ width: '16px', height: '16px', accentColor: '#0D47A1' }}
              />
              <label htmlFor="editEmergencyToggle" style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', cursor: 'pointer' }}>
                Keep 24/7 Emergency & Trauma Unit Active
              </label>
            </div>
          </form>
        </AdminModal>
      )}

      {/* 3. View Hospital Modal */}
      {selectedHospital && (
        <AdminModal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={selectedHospital.name}
          subtitle={`Facility ID: ${selectedHospital.code || selectedHospital.id} • ${selectedHospital.city}, ${selectedHospital.state}`}
          maxWidth="620px"
          footer={
            <button
              type="button"
              onClick={() => setViewModalOpen(false)}
              style={{
                padding: '9px 20px',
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Address</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedHospital.address}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Phone</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedHospital.phone}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Bed Capacity</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#0D47A1', marginTop: '2px' }}>
                  {selectedHospital.availableBeds} / {selectedHospital.totalBeds || selectedHospital.beds} Free
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Accreditation</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>{selectedHospital.accreditation}</div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                Clinical Departments:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(selectedHospital.departments || []).map((dep, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Delete Hospital Dialog */}
      <ConfirmDialog
        isOpen={deleteHospitalDialog.open}
        onClose={() => setDeleteHospitalDialog({ open: false, hospital: null })}
        onConfirm={handleConfirmDeleteHospital}
        title="Remove Hospital Facility?"
        message={`Are you sure you want to remove ${deleteHospitalDialog.hospital?.name} from the network? This operation cannot be undone.`}
        confirmText="Yes, Remove"
        type="danger"
      />

      {/* ===================================================================== */}
      {/* MODALS: INPATIENT ADMISSIONS & DISCHARGE                              */}
      {/* ===================================================================== */}
      {/* 1. Admit Patient Modal */}
      <AdminModal
        isOpen={admitModalOpen}
        onClose={() => setAdmitModalOpen(false)}
        title="Admit Patient to Hospital (IPD)"
        subtitle="Allocate inpatient ward, bed number, attending specialist, and admission diagnosis"
        maxWidth="680px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdmitModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAdmit}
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
              Confirm Admission
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAdmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Patient Full Name *
              </label>
              <input
                type="text"
                required
                value={admitForm.patientName}
                onChange={(e) => setAdmitForm({ ...admitForm, patientName: e.target.value })}
                placeholder="e.g. Johnathan Doe"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Age / Gender
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="number"
                  value={admitForm.patientAge}
                  onChange={(e) => setAdmitForm({ ...admitForm, patientAge: Number(e.target.value) })}
                  style={{ width: '60px', padding: '10px 8px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px' }}
                />
                <select
                  value={admitForm.patientGender}
                  onChange={(e) => setAdmitForm({ ...admitForm, patientGender: e.target.value })}
                  style={{ flex: 1, padding: '10px 8px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Select Target Hospital *
              </label>
              <select
                value={admitForm.hospitalId}
                onChange={(e) => setAdmitForm({ ...admitForm, hospitalId: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.availableBeds} beds free)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Department *
              </label>
              <select
                value={admitForm.department}
                onChange={(e) => setAdmitForm({ ...admitForm, department: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Emergency Care">Emergency Care</option>
                <option value="Pediatrics">Pediatrics</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Ward / Room Type *
              </label>
              <select
                value={admitForm.wardType}
                onChange={(e) => setAdmitForm({ ...admitForm, wardType: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="General Ward">General Ward</option>
                <option value="Semi-Private Ward">Semi-Private Ward</option>
                <option value="Deluxe Private Room">Deluxe Private Room</option>
                <option value="ICU (Intensive Care Unit)">ICU (Intensive Care Unit)</option>
                <option value="CCU (Cardiac Care Unit)">CCU (Cardiac Care Unit)</option>
                <option value="Emergency Trauma Bed">Emergency Trauma Bed</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Allocated Bed Number *
              </label>
              <input
                type="text"
                required
                value={admitForm.bedNumber}
                onChange={(e) => setAdmitForm({ ...admitForm, bedNumber: e.target.value })}
                placeholder="e.g. ICU-B05 or GEN-114"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Attending Specialist / Doctor
              </label>
              <select
                value={admitForm.doctorName}
                onChange={(e) => setAdmitForm({ ...admitForm, doctorName: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                {(doctors || []).map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Admission Time & Date
              </label>
              <input
                type="text"
                value={admitForm.admissionDate}
                onChange={(e) => setAdmitForm({ ...admitForm, admissionDate: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Primary Diagnosis / Reason for Admission *
            </label>
            <textarea
              required
              rows={2}
              value={admitForm.diagnosis}
              onChange={(e) => setAdmitForm({ ...admitForm, diagnosis: e.target.value })}
              placeholder="e.g. Acute chest pain, requires continuous cardiac telemetry and troponin monitoring."
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box', resize: 'vertical' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* 2. Discharge Patient Modal */}
      {selectedAdmission && (
        <AdminModal
          isOpen={dischargeModalOpen}
          onClose={() => setDischargeModalOpen(false)}
          title={`Inpatient Discharge: ${selectedAdmission.patientName}`}
          subtitle={`Case ID: ${selectedAdmission.admissionNumber || selectedAdmission.id} • ${selectedAdmission.wardType} (${selectedAdmission.bedNumber})`}
          maxWidth="560px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setDischargeModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDischarge}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Confirm Discharge
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveDischarge} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ backgroundColor: '#ECFDF5', padding: '12px 16px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
              <div style={{ fontSize: '12px', color: '#047857', fontWeight: 700 }}>
                💡 Upon confirming discharge, Bed ({selectedAdmission.bedNumber}) will immediately become available in the hospital facility.
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Discharge Date & Time
              </label>
              <input
                type="text"
                value={dischargeForm.dischargeDate}
                onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeDate: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Condition on Discharge
              </label>
              <select
                value={dischargeForm.dischargeCondition}
                onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeCondition: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Recovered & Stabilized">Recovered & Stabilized</option>
                <option value="Improved / Ambulatory">Improved / Ambulatory</option>
                <option value="Transferred to Specialty Center">Transferred to Specialty Center</option>
                <option value="Discharged on Request (DOR)">Discharged on Request (DOR)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Discharge Clinical Summary & Advice
              </label>
              <textarea
                rows={3}
                value={dischargeForm.dischargeSummary}
                onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeSummary: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
              <input
                type="checkbox"
                id="billClearToggle"
                checked={dischargeForm.billCleared}
                onChange={(e) => setDischargeForm({ ...dischargeForm, billCleared: e.target.checked })}
                style={{ width: '16px', height: '16px', accentColor: '#059669' }}
              />
              <label htmlFor="billClearToggle" style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', cursor: 'pointer' }}>
                Hospital bill clearance completed
              </label>
            </div>
          </form>
        </AdminModal>
      )}

      {/* 3. View Admission Case Sheet Modal */}
      {selectedAdmission && (
        <AdminModal
          isOpen={viewAdmissionModalOpen}
          onClose={() => setViewAdmissionModalOpen(false)}
          title={`Inpatient Case Record: ${selectedAdmission.patientName}`}
          subtitle={`Case No: ${selectedAdmission.admissionNumber || selectedAdmission.id}`}
          maxWidth="580px"
          footer={
            <button
              type="button"
              onClick={() => setViewAdmissionModalOpen(false)}
              style={{
                padding: '9px 20px',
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Hospital</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{selectedAdmission.hospitalName}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Ward / Bed</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0D47A1', marginTop: '2px' }}>
                  {selectedAdmission.wardType} • {selectedAdmission.bedNumber}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Attending Doctor</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {selectedAdmission.doctorName} ({selectedAdmission.department})
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Status</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: selectedAdmission.status === 'Discharged' ? '#059669' : '#DC2626', marginTop: '2px' }}>
                  {selectedAdmission.status}
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Admission Diagnosis</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', marginTop: '4px' }}>
                {selectedAdmission.diagnosis}
              </div>
            </div>

            {selectedAdmission.dischargeSummary && (
              <div style={{ backgroundColor: '#ECFDF5', padding: '14px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
                <div style={{ fontSize: '11px', color: '#047857', fontWeight: 700, textTransform: 'uppercase' }}>
                  Discharge Clinical Summary
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#065F46', marginTop: '4px' }}>
                  {selectedAdmission.dischargeSummary}
                </div>
                <div style={{ fontSize: '11px', color: '#047857', marginTop: '4px' }}>
                  Discharged on: {selectedAdmission.dischargeDate} • Condition: {selectedAdmission.dischargeCondition}
                </div>
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* Delete Admission Dialog */}
      <ConfirmDialog
        isOpen={deleteAdmissionDialog.open}
        onClose={() => setDeleteAdmissionDialog({ open: false, admission: null })}
        onConfirm={handleConfirmDeleteAdmission}
        title="Delete Inpatient Record?"
        message="Are you sure you want to remove this inpatient admission record? This action cannot be undone."
        confirmText="Yes, Delete"
        type="danger"
      />

      {/* ===================================================================== */}
      {/* MODALS: PATIENTS REGISTER / EDIT / VIEW                               */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={addPatientModalOpen}
        onClose={() => setAddPatientModalOpen(false)}
        title="Register New Patient"
        subtitle="Create an electronic patient record linked to the healthcare ecosystem"
        maxWidth="640px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddPatientModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAddPatient}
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
              Save Patient Record
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddPatient} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Full Name *
            </label>
            <input
              type="text"
              required
              value={patientForm.fullName}
              onChange={(e) => setPatientForm({ ...patientForm, fullName: e.target.value })}
              placeholder="e.g. Eleanor Vance"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Age
              </label>
              <input
                type="number"
                value={patientForm.age}
                onChange={(e) => setPatientForm({ ...patientForm, age: Number(e.target.value) })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Gender
              </label>
              <select
                value={patientForm.gender}
                onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Blood Group
              </label>
              <select
                value={patientForm.bloodGroup}
                onChange={(e) => setPatientForm({ ...patientForm, bloodGroup: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="O+ Positive">O+ Positive</option>
                <option value="A+ Positive">A+ Positive</option>
                <option value="B+ Positive">B+ Positive</option>
                <option value="AB+ Positive">AB+ Positive</option>
                <option value="O- Negative">O- Negative</option>
                <option value="A- Negative">A- Negative</option>
                <option value="B- Negative">B- Negative</option>
                <option value="AB- Negative">AB- Negative</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={patientForm.phone}
                onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={patientForm.email}
                onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Emergency Contact Person & Phone
            </label>
            <input
              type="text"
              value={patientForm.emergencyContact}
              onChange={(e) => setPatientForm({ ...patientForm, emergencyContact: e.target.value })}
              placeholder="e.g. Sarah Doe (Spouse) - +1 (555) 987-6543"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Known Allergies
              </label>
              <input
                type="text"
                value={patientForm.allergies}
                onChange={(e) => setPatientForm({ ...patientForm, allergies: e.target.value })}
                placeholder="e.g. Penicillin, Peanuts"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Chronic Conditions
              </label>
              <input
                type="text"
                value={patientForm.chronicConditions}
                onChange={(e) => setPatientForm({ ...patientForm, chronicConditions: e.target.value })}
                placeholder="e.g. Hypertension, Diabetes"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Edit Patient Modal */}
      {selectedPatient && (
        <AdminModal
          isOpen={editPatientModalOpen}
          onClose={() => setEditPatientModalOpen(false)}
          title={`Edit Patient: ${selectedPatient.fullName || selectedPatient.name}`}
          subtitle="Update personal info, contacts, and chronic health conditions"
          maxWidth="640px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditPatientModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditPatient}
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
          <form onSubmit={handleSaveEditPatient} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Full Name
              </label>
              <input
                type="text"
                required
                value={patientForm.fullName}
                onChange={(e) => setPatientForm({ ...patientForm, fullName: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <input
                  type="text"
                  value={patientForm.phone}
                  onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Blood Group
                </label>
                <input
                  type="text"
                  value={patientForm.bloodGroup}
                  onChange={(e) => setPatientForm({ ...patientForm, bloodGroup: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Emergency Contact
              </label>
              <input
                type="text"
                value={patientForm.emergencyContact}
                onChange={(e) => setPatientForm({ ...patientForm, emergencyContact: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </form>
        </AdminModal>
      )}

      {/* View Patient Details Modal */}
      {selectedPatient && (
        <AdminModal
          isOpen={viewPatientModalOpen}
          onClose={() => setViewPatientModalOpen(false)}
          title={selectedPatient.fullName || selectedPatient.name}
          subtitle={`Patient Code: ${selectedPatient.patientCode || selectedPatient.id}`}
          maxWidth="560px"
          footer={
            <button
              type="button"
              onClick={() => setViewPatientModalOpen(false)}
              style={{
                padding: '9px 20px',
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Age / Gender</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {selectedPatient.age} Yrs • {selectedPatient.gender}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Blood Group</div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#B91C1C', marginTop: '2px' }}>
                  {selectedPatient.bloodGroup || 'O+'}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Phone</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  {selectedPatient.phone}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>City</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  {selectedPatient.city || 'Central City'}
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Emergency Contact</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                {selectedPatient.emergencyContact || 'None reported'}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* MODALS: DOCTOR & HOSPITAL STAFF ADD / EDIT                            */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={addStaffModalOpen}
        onClose={() => setAddStaffModalOpen(false)}
        title="Add Doctor or Healthcare Staff"
        subtitle="Assign medical specialists, nurses, technicians, and duty rosters to hospital departments"
        maxWidth="640px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddStaffModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAddStaff}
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
              Save Staff Member
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddStaff} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Staff / Doctor Name *
            </label>
            <input
              type="text"
              required
              value={staffForm.name}
              onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
              placeholder="e.g. Sister Rachel Adams, RN or Dr. Vikram Rao"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Staff Category
              </label>
              <select
                value={staffForm.category}
                onChange={(e) => setStaffForm({ ...staffForm, category: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Doctors & Clinical Staff">Doctors & Clinical Staff</option>
                <option value="Nursing Staff">Nursing Staff</option>
                <option value="Paramedical & Technical Staff">Paramedical & Technical Staff</option>
                <option value="Administrative Staff">Administrative Staff</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Designation / Role *
              </label>
              <input
                type="text"
                required
                value={staffForm.role}
                onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                placeholder="e.g. Head Nurse, ICU In-charge"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Assigned Hospital
              </label>
              <select
                value={staffForm.hospitalId}
                onChange={(e) => setStaffForm({ ...staffForm, hospitalId: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Department
              </label>
              <input
                type="text"
                value={staffForm.department}
                onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                placeholder="e.g. ICU, Emergency, Cardiology"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Duty Shift Timings
              </label>
              <select
                value={staffForm.shift}
                onChange={(e) => setStaffForm({ ...staffForm, shift: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Morning (07:00 AM - 03:00 PM)">Morning (07:00 AM - 03:00 PM)</option>
                <option value="Evening (03:00 PM - 11:00 PM)">Evening (03:00 PM - 11:00 PM)</option>
                <option value="Night (11:00 PM - 07:00 AM)">Night (11:00 PM - 07:00 AM)</option>
                <option value="General (09:00 AM - 05:00 PM)">General (09:00 AM - 05:00 PM)</option>
                <option value="Rotational">Rotational</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Phone Number
              </label>
              <input
                type="text"
                value={staffForm.phone}
                onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Edit Staff Modal */}
      {selectedStaff && (
        <AdminModal
          isOpen={editStaffModalOpen}
          onClose={() => setEditStaffModalOpen(false)}
          title={`Edit Staff: ${selectedStaff.name}`}
          subtitle="Update shift timings, role, and hospital assignments"
          maxWidth="640px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditStaffModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditStaff}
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
          <form onSubmit={handleSaveEditStaff} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Staff Name
              </label>
              <input
                type="text"
                required
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Role / Designation
                </label>
                <input
                  type="text"
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Duty Shift
                </label>
                <input
                  type="text"
                  value={staffForm.shift}
                  onChange={(e) => setStaffForm({ ...staffForm, shift: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {/* Delete Staff Dialog */}
      <ConfirmDialog
        isOpen={deleteStaffDialog.open}
        onClose={() => setDeleteStaffDialog({ open: false, staff: null })}
        onConfirm={handleConfirmDeleteStaff}
        title="Remove Staff Member?"
        message={`Are you sure you want to remove ${deleteStaffDialog.staff?.name} from records?`}
        confirmText="Yes, Remove"
        type="danger"
      />

      {/* ===================================================================== */}
      {/* MODAL: QUICK ADJUST BEDS (TAB 5)                                      */}
      {/* ===================================================================== */}
      {adjustingHospital && (
        <AdminModal
          isOpen={quickBedModalOpen}
          onClose={() => setQuickBedModalOpen(false)}
          title={`Adjust Bed Capacity: ${adjustingHospital.name}`}
          subtitle={`Total Licensed Beds: ${adjustingHospital.totalBeds || adjustingHospital.beds}`}
          maxWidth="460px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setQuickBedModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAdjustBeds}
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
                Save Bed Capacity
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveAdjustBeds} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                Live Available Free Beds
              </label>
              <input
                type="number"
                min="0"
                max={adjustingHospital.totalBeds || adjustingHospital.beds}
                value={newAvailableBeds}
                onChange={(e) => setNewAvailableBeds(e.target.value)}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1.5px solid #0D47A1', fontSize: '16px', fontWeight: 700, boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: '12px', color: '#64748B', display: 'block', marginTop: '6px' }}>
                Max capacity: {adjustingHospital.totalBeds || adjustingHospital.beds} beds. Currently occupied:{' '}
                {Math.max(0, (adjustingHospital.totalBeds || adjustingHospital.beds) - Number(newAvailableBeds))} beds.
              </span>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
