import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  DoorOpen,
  Plus,
  Search,
  Eye,
  Edit,
  HeartPulse,
  Bed,
  Stethoscope,
  Calendar,
  Clock,
  User,
  Building2,
  CheckCircle2,
  AlertCircle,
  FileText,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { DEFAULT_HOSPITAL_PROFILE } from '../data/hospitalMockData';
import DataTable from '../../admin/components/DataTable';
import AdminModal from '../../admin/components/AdminModal';

export default function AdmissionManagement() {
  const {
    admissions = [],
    admitPatient,
    updateAdmission,
    patients = [],
    beds = [],
    doctors = [],
    hospitalProfile,
  } = useHospital();

  const departmentList =
    Array.isArray(hospitalProfile?.departments) && hospitalProfile.departments.length > 0
      ? hospitalProfile.departments
      : DEFAULT_HOSPITAL_PROFILE.departments;

  const location = useLocation();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Pre-select patient ID if passed from Patient Registration
  const preSelectId = location.state?.preSelectPatientId || '';

  // New Admission Modal State
  const [newAdmissionModalOpen, setNewAdmissionModalOpen] = useState(Boolean(preSelectId));
  const [admForm, setAdmForm] = useState({
    patientId: preSelectId || (patients[0]?.id || ''),
    patientName: patients.find((p) => p.id === preSelectId)?.fullName || patients[0]?.fullName || '',
    admissionDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
    admissionType: 'Regular',
    department: 'Cardiology & Cardiac Surgery',
    assignedDoctor: 'Dr. Sarah Jenkins, MD',
    ward: 'Cardiology Ward (Wing A)',
    roomNumber: 'Room 201',
    bedNumber: 'BED-CARD-03',
    reasonForAdmission: '',
    initialDiagnosis: '',
    admissionNotes: 'Routine IPD admission after pre-assessment.',
  });

  // View Admission Modal State
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Available Beds only for assigning (Section 6 Requirement)
  const availableBeds = useMemo(() => {
    return beds.filter((b) => b.bedStatus === 'Available');
  }, [beds]);

  // Patients available for admission (those not currently admitted)
  const nonAdmittedPatients = useMemo(() => {
    return patients.filter((p) => p.status !== 'Admitted');
  }, [patients]);

  // Handle patient dropdown change
  const handlePatientSelectChange = (patId) => {
    const matched = patients.find((p) => p.id === patId);
    setAdmForm((prev) => ({
      ...prev,
      patientId: patId,
      patientName: matched?.fullName || '',
    }));
  };

  // Handle bed selection change
  const handleBedSelectChange = (bedId) => {
    const matchedBed = beds.find((b) => b.id === bedId);
    if (matchedBed) {
      setAdmForm((prev) => ({
        ...prev,
        bedNumber: matchedBed.id,
        ward: matchedBed.wardName,
        roomNumber: matchedBed.roomNumber,
      }));
    }
  };

  // Submit Admission
  const handleConfirmAdmission = (e) => {
    e.preventDefault();
    if (!admForm.patientId) {
      showToast('Please select a valid registered patient.');
      return;
    }
    if (!admForm.bedNumber) {
      showToast('Please select an available hospital bed.');
      return;
    }

    const matchedPat = patients.find((p) => p.id === admForm.patientId);

    const created = admitPatient({
      ...admForm,
      patientName: matchedPat?.fullName || admForm.patientName,
      patientAge: matchedPat?.age || 38,
      patientGender: matchedPat?.gender || 'Male',
      patientPhone: matchedPat?.mobileNumber || '+91 98000 00000',
    });

    showToast(`Admission confirmed! ID: ${created.id}. Patient ${created.patientName} assigned to ${created.bedNumber}.`);
    setNewAdmissionModalOpen(false);
  };

  // Columns for DataTable
  const columns = [
    {
      header: 'Admission ID',
      accessor: 'id',
      sortable: true,
      minWidth: '130px',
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
            whiteSpace: 'nowrap',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      header: 'Patient Profile',
      accessor: 'patientName',
      sortable: true,
      minWidth: '170px',
      render: (val, row) => (
        <div>
          <strong style={{ color: '#0F172A', fontSize: '13px' }}>{val}</strong>
          <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>
            ID: <span style={{ fontFamily: 'monospace' }}>{row.patientId}</span> • {row.patientGender}, {row.patientAge}y
          </div>
        </div>
      ),
    },
    {
      header: 'Type & Department',
      accessor: 'department',
      sortable: true,
      minWidth: '150px',
      render: (val, row) => (
        <div>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: row.admissionType === 'Emergency' ? '#FEE2E2' : '#F1F5F9',
              color: row.admissionType === 'Emergency' ? '#DC2626' : '#475569',
              whiteSpace: 'nowrap',
            }}
          >
            {row.admissionType}
          </span>
          <div style={{ fontSize: '12px', color: '#1E293B', fontWeight: 600, marginTop: '2px', whiteSpace: 'nowrap' }}>
            {val}
          </div>
        </div>
      ),
    },
    {
      header: 'Assigned Doctor',
      accessor: 'assignedDoctor',
      sortable: true,
      minWidth: '160px',
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#007A52', fontWeight: 700, whiteSpace: 'nowrap' }}>
          <Stethoscope size={13} /> {val}
        </div>
      ),
    },
    {
      header: 'Ward & Bed Number',
      accessor: 'bedNumber',
      sortable: true,
      minWidth: '150px',
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#059669', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
            <Bed size={13} /> {val}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>
            {row.ward} ({row.roomNumber})
          </div>
        </div>
      ),
    },
    {
      header: 'Admission Date',
      accessor: 'admissionDate',
      sortable: true,
      minWidth: '130px',
      render: (val) => (
        <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>
          <Calendar size={11} style={{ display: 'inline', marginRight: '4px' }} />
          {val}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      minWidth: '130px',
      render: (val) => (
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
            backgroundColor: val === 'Admitted' ? '#ECFDF5' : '#F1F5F9',
            color: val === 'Admitted' ? '#065F46' : '#64748B',
            border: `1px solid ${val === 'Admitted' ? '#A7F3D0' : '#E2E8F0'}`,
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: val === 'Admitted' ? '#059669' : '#64748B',
              flexShrink: 0,
            }}
          />
          <span>{val}</span>
        </span>
      ),
    },
  ];

  // Actions
  const actions = [
    {
      label: 'View Dossier',
      tooltip: 'View Full Inpatient Admission Chart',
      icon: Eye,
      type: 'view',
      onClick: (adm) => {
        setSelectedAdmission(adm);
        setViewModalOpen(true);
      },
    },
    {
      label: 'Discharge',
      tooltip: 'Proceed to Discharge Management & Final Summary',
      icon: HeartPulse,
      color: '#007A52',
      show: (adm) => adm.status === 'Admitted',
      onClick: (adm) => {
        navigate('/hospital/discharges', { state: { preSelectAdmission: adm } });
      },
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
            Admission Management (IPD)
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Complete inpatient admission workflow: patient selection, ward bed allocation, doctor assignment, and clinical chart tracking
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewAdmissionModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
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
          <Plus size={16} /> New Admission
        </button>
      </div>

      {/* Admissions DataTable */}
      <DataTable
        title="Inpatient Admissions Ledger (IPD Master Registry)"
        subtitle={`Tracking ${admissions.length} hospital admissions across wards`}
        columns={columns}
        data={admissions}
        actions={actions}
        searchPlaceholder="Search by admission ID, patient name, doctor, ward, or bed..."
        actionDropdown={true}
      />

      {/* ============================================================== */}
      {/* MODAL: NEW ADMISSION WORKFLOW (Section 6 Requirement)         */}
      {/* ============================================================== */}
      {newAdmissionModalOpen && (
        <AdminModal
          isOpen={newAdmissionModalOpen}
          onClose={() => setNewAdmissionModalOpen(false)}
          title="Hospital Inpatient Admission Form"
          subtitle="Assign patient to ward, room, and available bed with attending physician"
          maxWidth="700px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setNewAdmissionModalOpen(false)}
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
                onClick={handleConfirmAdmission}
                style={{
                  padding: '10px 22px',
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
                Confirm Admission & Assign Bed
              </button>
            </>
          }
        >
          <form onSubmit={handleConfirmAdmission} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Step 1: Select Patient */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
                Select Registered Patient *
              </label>
              <select
                value={admForm.patientId}
                onChange={(e) => handlePatientSelectChange(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #007A52', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#ECFDF5', fontWeight: 700 }}
              >
                <option value="">-- Choose Registered Patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) — {p.gender}, {p.age}y — Status: {p.status || 'Active'}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Admission Type, Department & Doctor */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Admission Type *
                </label>
                <select
                  value={admForm.admissionType}
                  onChange={(e) => setAdmForm({ ...admForm, admissionType: e.target.value })}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="Regular">Regular / Planned</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Day Care">Day Care Surgery</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Department *
                </label>
                <select
                  value={admForm.department}
                  onChange={(e) => setAdmForm({ ...admForm, department: e.target.value })}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  {departmentList.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Assigned Doctor *
                </label>
                <select
                  value={admForm.assignedDoctor}
                  onChange={(e) => setAdmForm({ ...admForm, assignedDoctor: e.target.value })}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  {(doctors || []).map((doc) => {
                    const spec = doc.specialization || doc.specialty || 'General';
                    return (
                      <option key={doc.id} value={doc.name}>
                        {doc.name} ({spec.split(' ')[0]})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Step 3: Ward & Available Bed Allocation */}
            <div style={{ backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '16px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <label style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                  Assign Hospital Bed *
                </label>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669' }}>
                  {availableBeds.length} Vacant Beds Ready for Allocation
                </span>
              </div>

              <div>
                <select
                  value={admForm.bedNumber}
                  onChange={(e) => handleBedSelectChange(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #059669', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#FFFFFF', fontWeight: 700 }}
                >
                  <option value="">-- Choose Available Bed --</option>
                  {availableBeds.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} — {b.wardName} ({b.roomNumber}, {b.bedNumber}) — Type: {b.bedType} — ₹{b.dailyRate}/day
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '10px', fontSize: '12px', color: '#64748B' }}>
                <span>Selected Ward: <strong style={{ color: '#0F172A' }}>{admForm.ward}</strong></span>
                <span>Room: <strong style={{ color: '#0F172A' }}>{admForm.roomNumber}</strong></span>
                <span>Bed ID: <strong style={{ color: '#059669' }}>{admForm.bedNumber}</strong></span>
              </div>
            </div>

            {/* Step 4: Clinical Diagnosis & Reason */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Reason for Admission *
                </label>
                <textarea
                  rows={2}
                  required
                  value={admForm.reasonForAdmission}
                  onChange={(e) => setAdmForm({ ...admForm, reasonForAdmission: e.target.value })}
                  placeholder="e.g. Acute breathlessness, chest discomfort on exertion"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Initial Clinical Diagnosis *
                </label>
                <textarea
                  rows={2}
                  required
                  value={admForm.initialDiagnosis}
                  onChange={(e) => setAdmForm({ ...admForm, initialDiagnosis: e.target.value })}
                  placeholder="e.g. Acute Coronary Syndrome, Decompensated Cardiac Failure"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Admission Clinical Notes
              </label>
              <input
                type="text"
                value={admForm.admissionNotes}
                onChange={(e) => setAdmForm({ ...admForm, admissionNotes: e.target.value })}
                placeholder="Nursing instructions, vitals monitoring frequency, diet..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </form>
        </AdminModal>
      )}

      {/* ============================================================== */}
      {/* MODAL: VIEW ADMISSION DOSSIER                                  */}
      {/* ============================================================== */}
      {selectedAdmission && (
        <AdminModal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={`Inpatient Chart: ${selectedAdmission.patientName}`}
          subtitle={`Admission ID: ${selectedAdmission.id} • ${selectedAdmission.ward}`}
          maxWidth="640px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <button
                type="button"
                onClick={() => {
                  setViewModalOpen(false);
                  navigate('/hospital/discharges', { state: { preSelectAdmission: selectedAdmission } });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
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
                <HeartPulse size={14} /> Discharge This Patient →
              </button>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#007A52',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>ADMISSION ID</span>
                <strong style={{ color: '#007A52' }}>{selectedAdmission.id}</strong>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PATIENT ID & NAME</span>
                <strong style={{ color: '#0F172A' }}>{selectedAdmission.patientName} ({selectedAdmission.patientId})</strong>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>WARD & BED</span>
                <strong style={{ color: '#059669' }}>{selectedAdmission.bedNumber} ({selectedAdmission.ward})</strong>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>ATTENDING DOCTOR</span>
                <strong style={{ color: '#007A52' }}>{selectedAdmission.assignedDoctor}</strong>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>INITIAL DIAGNOSIS</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700, color: '#0F172A' }}>{selectedAdmission.initialDiagnosis}</p>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>REASON FOR ADMISSION</span>
              <p style={{ margin: '4px 0 0', color: '#334155' }}>{selectedAdmission.reasonForAdmission}</p>
            </div>

            <div style={{ backgroundColor: '#ECFDF5', padding: '12px', borderRadius: '8px', border: '1px solid #A7F3D0', fontSize: '12px' }}>
              <span style={{ fontWeight: 800, color: '#065F46' }}>Clinical Notes:</span>
              <p style={{ margin: '2px 0 0', color: '#047857' }}>{selectedAdmission.admissionNotes}</p>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
