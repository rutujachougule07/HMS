import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Eye,
  Edit,
  Trash2,
  Plus,
  Phone,
  Mail,
  MapPin,
  Calendar,
  HeartPulse,
  DoorOpen,
  CalendarClock,
  FileText,
  CreditCard,
  CheckCircle2,
  X,
  AlertCircle,
  Clock,
  ShieldCheck,
  Activity,
  Bed,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import DataTable from '../../admin/components/DataTable';
import AdminModal from '../../admin/components/AdminModal';
import ConfirmDialog from '../../admin/components/ConfirmDialog';

export default function PatientManagement() {
  const {
    patients,
    updatePatient,
    deletePatient,
    admissions,
    appointments,
    medicalRecords,
    bills,
  } = useHospital();

  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // State for 7-Tab Patient Details Modal (Section 5 Requirement)
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'contact' | 'medical' | 'admissions' | 'appointments' | 'records' | 'billing'

  // State for Edit Patient Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState(null);

  // State for Delete Confirm Dialog
  const [deleteDialog, setDeleteDialog] = useState({ open: false, patient: null });

  // Open Details Modal with pre-selected tab
  const handleOpenDetails = (patient, tab = 'personal') => {
    setSelectedPatient(patient);
    setActiveTab(tab);
    setViewModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (patient) => {
    setEditFormData({ ...patient });
    setEditModalOpen(true);
  };

  // Save Edit Changes
  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editFormData) return;
    updatePatient(editFormData.id, editFormData);
    showToast(`Patient records for ${editFormData.fullName} updated successfully.`);
    setEditModalOpen(false);
    if (selectedPatient && selectedPatient.id === editFormData.id) {
      setSelectedPatient(editFormData);
    }
  };

  // Confirm Delete Patient
  const handleConfirmDelete = () => {
    if (!deleteDialog.patient) return;
    deletePatient(deleteDialog.patient.id);
    showToast(`Patient record ${deleteDialog.patient.id} removed from directory.`);
    setDeleteDialog({ open: false, patient: null });
  };

  // Patient Subsets related to selected patient for the 7 Tabs
  const patientAdmissions = useMemo(() => {
    if (!selectedPatient) return [];
    return admissions.filter((a) => a.patientId === selectedPatient.id);
  }, [selectedPatient, admissions]);

  const patientAppointments = useMemo(() => {
    if (!selectedPatient) return [];
    return appointments.filter((a) => a.patientId === selectedPatient.id);
  }, [selectedPatient, appointments]);

  const patientRecords = useMemo(() => {
    if (!selectedPatient) return [];
    return medicalRecords.filter((r) => r.patientId === selectedPatient.id);
  }, [selectedPatient, medicalRecords]);

  const patientBills = useMemo(() => {
    if (!selectedPatient) return [];
    return bills.filter((b) => b.patientId === selectedPatient.id);
  }, [selectedPatient, bills]);

  // Table Columns (Section 5 Requirement)
  const columns = [
    {
      header: 'Patient ID',
      accessor: 'id',
      sortable: true,
      minWidth: '120px',
      render: (val) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 800,
            fontSize: '12px',
            backgroundColor: '#ECFDF5',
            color: '#065F46',
            border: '1px solid #A7F3D0',
            padding: '3px 8px',
            borderRadius: '6px',
            letterSpacing: '0.4px',
            whiteSpace: 'nowrap',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      header: 'Patient Name',
      accessor: 'fullName',
      sortable: true,
      minWidth: '160px',
      render: (val, row) => (
        <div>
          <div
            style={{ fontWeight: 800, color: '#007A52', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}
            onClick={() => handleOpenDetails(row, 'personal')}
            title="Click to view full patient dossier"
          >
            {val}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>
            Blood: <strong>{row.bloodGroup || 'O+'}</strong>
          </div>
        </div>
      ),
    },
    {
      header: 'Age & Gender',
      accessor: 'age',
      sortable: true,
      minWidth: '120px',
      render: (val, row) => (
        <span style={{ fontSize: '13px', color: '#334155', whiteSpace: 'nowrap' }}>
          {val}y • {row.gender}
        </span>
      ),
    },
    {
      header: 'Mobile Number',
      accessor: 'mobileNumber',
      minWidth: '140px',
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', whiteSpace: 'nowrap' }}>
          <Phone size={12} color="#007A52" /> {val}
        </div>
      ),
    },
    {
      header: 'Registration Date',
      accessor: 'registrationDate',
      sortable: true,
      minWidth: '130px',
      render: (val) => <span style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap' }}>{val}</span>,
    },
    {
      header: 'Patient Status',
      accessor: 'status',
      sortable: true,
      minWidth: '130px',
      render: (val) => {
        let bg = '#ECFDF5';
        let color = '#065F46';
        let border = '#A7F3D0';
        let dot = '#059669';
        if (val === 'Admitted') {
          bg = '#D1FAE5';
          color = '#004D34';
          border = '#6EE7B7';
          dot = '#007A52';
        } else if (val === 'Discharged') {
          bg = '#F1F5F9';
          color = '#475569';
          border = '#CBD5E1';
          dot = '#64748B';
        }
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '9999px',
              fontSize: '11.5px',
              fontWeight: 800,
              whiteSpace: 'nowrap',
              lineHeight: 1,
              backgroundColor: bg,
              color,
              border: `1px solid ${border}`,
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: dot,
                flexShrink: 0,
              }}
            />
            <span>{val || 'Active'}</span>
          </span>
        );
      },
    },
  ];

  // Actions (Section 5 Requirement)
  const actions = [
    {
      label: 'View Patient',
      tooltip: 'View 7-Tab Patient Dossier & Medical Chart',
      icon: Eye,
      type: 'view',
      onClick: (p) => handleOpenDetails(p, 'personal'),
    },
    {
      label: 'Edit Patient',
      tooltip: 'Edit Personal & Contact Details',
      icon: Edit,
      type: 'edit',
      onClick: handleOpenEdit,
    },
    {
      label: 'Admissions History',
      tooltip: 'View Inpatient Admissions',
      icon: DoorOpen,
      color: '#007A52',
      onClick: (p) => handleOpenDetails(p, 'admissions'),
    },
    {
      label: 'Delete',
      tooltip: 'Delete Patient Record',
      icon: Trash2,
      type: 'delete',
      onClick: (p) => setDeleteDialog({ open: true, patient: p }),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={16} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#0F172A', margin: 0 }}>
            4. Patient Management
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Comprehensive directory of hospital outpatients & inpatients with complete clinical histories and billing records
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/hospital/patient-registration')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '10px 18px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
            color: '#FFFFFF',
            border: 'none',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
          }}
        >
          <Plus size={16} /> Register New Patient
        </button>
      </div>

      {/* Patient List DataTable */}
      <DataTable
        title="Hospital Patient Directory"
        subtitle={`Showing ${patients.length} registered patient profiles`}
        columns={columns}
        data={patients}
        actions={actions}
        searchPlaceholder="Search by patient ID, name, mobile number, or blood group..."
        actionDropdown={true}
      />

      {/* ============================================================== */}
      {/* MODAL: 7-TAB PATIENT DETAILS DOSSIER (Section 5 Requirement)  */}
      {/* ============================================================== */}
      {selectedPatient && (
        <AdminModal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={`Patient Profile: ${selectedPatient.fullName}`}
          subtitle={`Patient ID: ${selectedPatient.id} • Registered: ${selectedPatient.registrationDate}`}
          maxWidth="780px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                Current Status: <strong>{selectedPatient.status || 'Active'}</strong>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setViewModalOpen(false);
                    handleOpenEdit(selectedPatient);
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: '#ECFDF5',
                    color: '#065F46',
                    border: '1px solid #A7F3D0',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Edit Information
                </button>
                <button
                  type="button"
                  onClick={() => setViewModalOpen(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: '#00684A',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Close Dossier
                </button>
              </div>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* 7 Tab Navigation Bar */}
            <div
              style={{
                display: 'flex',
                gap: '6px',
                borderBottom: '1px solid #E2E8F0',
                paddingBottom: '2px',
                overflowX: 'auto',
              }}
            >
              {[
                { key: 'personal', label: '1. Personal' },
                { key: 'contact', label: '2. Contact' },
                { key: 'medical', label: '3. Medical History' },
                { key: 'admissions', label: `4. Admissions (${patientAdmissions.length})` },
                { key: 'appointments', label: `5. Appointments (${patientAppointments.length})` },
                { key: 'records', label: `6. Medical Records (${patientRecords.length})` },
                { key: 'billing', label: `7. Billing (${patientBills.length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px 8px 0 0',
                    border: 'none',
                    background: activeTab === tab.key ? '#FFFFFF' : 'transparent',
                    borderBottom: activeTab === tab.key ? '2.5px solid #007A52' : 'none',
                    color: activeTab === tab.key ? '#007A52' : '#64748B',
                    fontWeight: activeTab === tab.key ? 800 : 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: Personal Information */}
            {activeTab === 'personal' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>FULL LEGAL NAME</span>
                  <strong style={{ fontSize: '14px', color: '#0F172A' }}>{selectedPatient.fullName}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PATIENT ID</span>
                  <strong style={{ fontSize: '14px', color: '#007A52' }}>{selectedPatient.id}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>GENDER & AGE</span>
                  <strong style={{ color: '#0F172A' }}>{selectedPatient.gender}, {selectedPatient.age} Years</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>DATE OF BIRTH</span>
                  <strong style={{ color: '#0F172A' }}>{selectedPatient.dob || '1990-01-01'}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>BLOOD GROUP</span>
                  <strong style={{ color: '#DC2626' }}>{selectedPatient.bloodGroup || 'O+ Positive'}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>REGISTRATION DATE</span>
                  <strong style={{ color: '#0F172A' }}>{selectedPatient.registrationDate}</strong>
                </div>
              </div>
            )}

            {/* TAB 2: Contact Information */}
            {activeTab === 'contact' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PRIMARY MOBILE NUMBER</span>
                  <strong style={{ color: '#0F172A' }}>{selectedPatient.mobileNumber}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>EMAIL ADDRESS</span>
                  <strong style={{ color: '#0F172A' }}>{selectedPatient.email || 'None on record'}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>EMERGENCY CONTACT</span>
                  <strong style={{ color: '#DC2626' }}>{selectedPatient.emergencyContact || 'None provided'}</strong>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>RESIDENTIAL ADDRESS</span>
                  <div style={{ color: '#0F172A', marginTop: '2px' }}>{selectedPatient.address}</div>
                </div>
              </div>
            )}

            {/* TAB 3: Medical History */}
            {activeTab === 'medical' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <h4 style={{ margin: '0 0 6px', fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    Documented Medical History & Allergies
                  </h4>
                  <p style={{ margin: 0, color: '#334155', lineHeight: '1.5' }}>
                    {selectedPatient.medicalHistory || 'No pre-existing clinical disorders or drug sensitivities recorded.'}
                  </p>
                </div>
                <div style={{ backgroundColor: '#ECFDF5', padding: '14px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#065F46' }}>Clinical Safety Notes</div>
                  <div style={{ fontSize: '12px', color: '#047857', marginTop: '4px' }}>
                    Blood group validated: <strong>{selectedPatient.bloodGroup}</strong>. Always cross-check penicillin or sulfa drug hypersensitivity prior to antimicrobial IV infusion.
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Previous Admissions */}
            {activeTab === 'admissions' && (
              <div>
                {patientAdmissions.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC', borderRadius: '10px' }}>
                    No inpatient admission history recorded for this patient yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {patientAdmissions.map((adm) => (
                      <div key={adm.id} style={{ backgroundColor: '#F8FAFC', borderRadius: '10px', padding: '12px 16px', border: '1px solid #E2E8F0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: '#007A52' }}>{adm.id} ({adm.admissionType})</strong>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '11px',
                              fontWeight: 800,
                              whiteSpace: 'nowrap',
                              color: adm.status === 'Admitted' ? '#059669' : '#64748B',
                              backgroundColor: adm.status === 'Admitted' ? '#ECFDF5' : '#F1F5F9',
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              border: `1px solid ${adm.status === 'Admitted' ? '#A7F3D0' : '#E2E8F0'}`,
                            }}
                          >
                            <span
                              style={{
                                width: '5px',
                                height: '5px',
                                borderRadius: '50%',
                                backgroundColor: adm.status === 'Admitted' ? '#059669' : '#64748B',
                                flexShrink: 0,
                              }}
                            />
                            <span>{adm.status}</span>
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#0F172A', marginTop: '4px' }}>
                          {adm.ward} • <strong>{adm.bedNumber}</strong> • Doctor: {adm.assignedDoctor}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          Diagnosis: {adm.initialDiagnosis}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
                          Admitted: {adm.admissionDate} {adm.dischargeDate && `• Discharged: ${adm.dischargeDate}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: Appointment History */}
            {activeTab === 'appointments' && (
              <div>
                {patientAppointments.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC', borderRadius: '10px' }}>
                    No consultation appointments found for this patient.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {patientAppointments.map((apt) => (
                      <div key={apt.id} style={{ backgroundColor: '#F8FAFC', borderRadius: '10px', padding: '12px 16px', border: '1px solid #E2E8F0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: '#007A52' }}>{apt.doctorName}</strong>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669' }}>
                            {apt.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#334155', marginTop: '2px' }}>
                          {apt.department} • {apt.appointmentDate} at {apt.appointmentTime}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          Reason: {apt.reasonForVisit}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: Medical Records */}
            {activeTab === 'records' && (
              <div>
                {patientRecords.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC', borderRadius: '10px' }}>
                    No electronic health records uploaded for this patient.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {patientRecords.map((rec) => (
                      <div key={rec.id} style={{ backgroundColor: '#F8FAFC', borderRadius: '10px', padding: '12px 16px', border: '1px solid #E2E8F0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <strong style={{ color: '#0F172A' }}>{rec.diagnosis}</strong>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>{rec.visitDate}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#007A52', marginTop: '2px' }}>
                          Physician: {rec.doctorName}
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginTop: '4px', lineHeight: '1.4' }}>
                          {rec.treatmentDetails}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 7: Billing History */}
            {activeTab === 'billing' && (
              <div>
                {patientBills.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC', borderRadius: '10px' }}>
                    No invoice transactions recorded for this patient.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {patientBills.map((b) => (
                      <div key={b.id} style={{ backgroundColor: '#F8FAFC', borderRadius: '10px', padding: '12px 16px', border: '1px solid #E2E8F0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: '#007A52' }}>{b.id}</strong>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 800,
                              color: b.paymentStatus === 'Paid' ? '#059669' : '#DC2626',
                              backgroundColor: b.paymentStatus === 'Paid' ? '#ECFDF5' : '#FEF2F2',
                              padding: '2px 8px',
                              borderRadius: '6px',
                            }}
                          >
                            {b.paymentStatus}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '12px' }}>
                          <span>Total Amount: <strong>₹{b.totalAmount}</strong></span>
                          <span>Paid: <strong style={{ color: '#059669' }}>₹{b.paidAmount}</strong></span>
                          {b.pendingAmount > 0 && <span style={{ color: '#DC2626' }}>Pending: <strong>₹{b.pendingAmount}</strong></span>}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                          Method: {b.paymentMethod} • Date: {b.billDate}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* ============================================================== */}
      {/* MODAL: EDIT PATIENT INFORMATION (Section 5 Requirement)        */}
      {/* ============================================================== */}
      {editModalOpen && editFormData && (
        <AdminModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Patient: ${editFormData.fullName}`}
          subtitle={`Patient ID: ${editFormData.id}`}
          maxWidth="640px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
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
                onClick={handleSaveEdit}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#00684A',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0, 104, 74, 0.25)',
                }}
              >
                Save Patient Updates
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.fullName}
                  onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.mobileNumber}
                  onChange={(e) => setEditFormData({ ...editFormData, mobileNumber: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Age in Years
                </label>
                <input
                  type="number"
                  value={editFormData.age}
                  onChange={(e) => setEditFormData({ ...editFormData, age: Number(e.target.value) })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Blood Group
                </label>
                <select
                  value={editFormData.bloodGroup}
                  onChange={(e) => setEditFormData({ ...editFormData, bloodGroup: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  {['O+ Positive', 'O- Negative', 'A+ Positive', 'A- Negative', 'B+ Positive', 'B- Negative', 'AB+ Positive', 'AB- Negative'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Emergency Contact
                </label>
                <input
                  type="text"
                  value={editFormData.emergencyContact}
                  onChange={(e) => setEditFormData({ ...editFormData, emergencyContact: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Residential Address
                </label>
                <textarea
                  rows={2}
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Medical History & Notes
                </label>
                <textarea
                  rows={2}
                  value={editFormData.medicalHistory}
                  onChange={(e) => setEditFormData({ ...editFormData, medicalHistory: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, patient: null })}
        onConfirm={handleConfirmDelete}
        title="Remove Patient Record"
        message={`Are you sure you want to delete patient record for ${deleteDialog.patient?.fullName} (${deleteDialog.patient?.id})? This action cannot be undone.`}
        confirmText="Delete Patient"
        confirmColor="#DC2626"
      />
    </div>
  );
}
