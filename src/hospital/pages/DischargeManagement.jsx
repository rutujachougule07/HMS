import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  HeartPulse,
  DoorOpen,
  CheckCircle2,
  Printer,
  Eye,
  FileText,
  Bed,
  Calendar,
  Clock,
  User,
  Stethoscope,
  Building2,
  DollarSign,
  AlertCircle,
  Pill,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import DataTable from '../../admin/components/DataTable';
import AdminModal from '../../admin/components/AdminModal';

export default function DischargeManagement() {
  const {
    discharges,
    dischargePatient,
    admissions,
    hospitalProfile,
    doctors,
  } = useHospital();

  const location = useLocation();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Pre-selected admission from Admissions page
  const preSelectAdm = location.state?.preSelectAdmission || null;

  // Active Tab: 'discharged' (Historical) vs 'admitted' (Inpatients Ready for Discharge)
  const [activeTab, setActiveTab] = useState(preSelectAdm ? 'admitted' : 'discharged');

  // Modals
  const [dischargeModalOpen, setDischargeModalOpen] = useState(Boolean(preSelectAdm));
  const [viewSummaryModalOpen, setViewSummaryModalOpen] = useState(false);
  const [selectedDischarge, setSelectedDischarge] = useState(null);

  // Active Inpatients (Admitted)
  const activeAdmittedList = useMemo(() => {
    return admissions.filter((a) => a.status === 'Admitted');
  }, [admissions]);

  // Discharge Form State (Section 7 Requirement)
  const [dischargeForm, setDischargeForm] = useState({
    admissionId: preSelectAdm?.id || (activeAdmittedList[0]?.id || ''),
    patientId: preSelectAdm?.patientId || (activeAdmittedList[0]?.patientId || ''),
    patientName: preSelectAdm?.patientName || (activeAdmittedList[0]?.patientName || ''),
    admissionDate: preSelectAdm?.admissionDate || (activeAdmittedList[0]?.admissionDate || ''),
    dischargeDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
    assignedDoctor: preSelectAdm?.assignedDoctor || (activeAdmittedList[0]?.assignedDoctor || 'Dr. Sarah Jenkins, MD'),
    ward: preSelectAdm?.ward || (activeAdmittedList[0]?.ward || ''),
    bedNumber: preSelectAdm?.bedNumber || (activeAdmittedList[0]?.bedNumber || ''),
    finalDiagnosis: preSelectAdm?.initialDiagnosis || 'Acute Coronary Syndrome - Clinically Resolved',
    treatmentSummary: 'Patient responded favorably to conservative clinical management. Hemodynamically stable, pain-free, tolerating oral feeds.',
    dischargeType: 'Normal Discharge (Clinically Stable)',
    followUpInstructions: 'Review in Outpatient Department (OPD) after 7 days. Return immediately to emergency in case of chest discomfort or dyspnea.',
    dischargeMedicines: '1. Tab Ecosprin 75mg once daily\n2. Tab Atorva 40mg once daily at night\n3. Tab Metoprolol XL 25mg once daily in morning',
    doctorsRemarks: 'Patient and family educated on dietary restrictions and medication adherence. Fit for discharge.',
    totalBillAmount: 1850.0,
    paymentStatus: 'Paid',
  });

  // Handle Admission Selection in Discharge Form
  const handleAdmissionChange = (admId) => {
    const matched = activeAdmittedList.find((a) => a.id === admId);
    if (matched) {
      setDischargeForm((prev) => ({
        ...prev,
        admissionId: matched.id,
        patientId: matched.patientId,
        patientName: matched.patientName,
        admissionDate: matched.admissionDate,
        assignedDoctor: matched.assignedDoctor,
        ward: matched.ward,
        bedNumber: matched.bedNumber,
        finalDiagnosis: matched.initialDiagnosis ? `${matched.initialDiagnosis} - Resolved` : prev.finalDiagnosis,
      }));
    }
  };

  // Open Discharge Form for Specific Admission
  const handleStartDischarge = (adm) => {
    handleAdmissionChange(adm.id);
    setDischargeModalOpen(true);
  };

  // Confirm Discharge
  const handleConfirmDischarge = (e) => {
    e.preventDefault();
    if (!dischargeForm.admissionId) {
      showToast('Please select an active inpatient admission.');
      return;
    }

    const created = dischargePatient(dischargeForm);
    showToast(`Discharge confirmed for ${created.patientName}! Bed ${created.bedNumber} is now Available.`);
    setDischargeModalOpen(false);
    setSelectedDischarge(created);
    setViewSummaryModalOpen(true);
    setActiveTab('discharged');
  };

  // Columns for Historical Discharges Table
  const dischargeColumns = [
    {
      header: 'Discharge ID',
      accessor: 'id',
      sortable: true,
      render: (val) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 800,
            fontSize: '12px',
            backgroundColor: '#F5F3FF',
            color: '#6D28D9',
            padding: '3px 8px',
            borderRadius: '6px',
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
      render: (val, row) => (
        <div>
          <strong style={{ color: '#0F172A', fontSize: '13px' }}>{val}</strong>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            ID: <span style={{ fontFamily: 'monospace' }}>{row.patientId}</span> • {row.patientGender}, {row.patientAge}y
          </div>
        </div>
      ),
    },
    {
      header: 'Attending Doctor',
      accessor: 'assignedDoctor',
      sortable: true,
      render: (val) => (
        <div style={{ fontSize: '12px', color: '#007A52', fontWeight: 700 }}>
          {val}
        </div>
      ),
    },
    {
      header: 'Final Clinical Diagnosis',
      accessor: 'finalDiagnosis',
      render: (val) => (
        <div style={{ fontSize: '12px', color: '#1E293B', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {val}
        </div>
      ),
    },
    {
      header: 'Discharge Date',
      accessor: 'dischargeDate',
      sortable: true,
      render: (val) => (
        <div style={{ fontSize: '11px', color: '#64748B' }}>
          {val}
        </div>
      ),
    },
    {
      header: 'Discharge Type',
      accessor: 'dischargeType',
      render: (val) => (
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            backgroundColor: '#ECFDF5',
            color: '#065F46',
            padding: '2px 8px',
            borderRadius: '12px',
          }}
        >
          {val?.split('(')[0] || 'Normal Discharge'}
        </span>
      ),
    },
    {
      header: 'Billing Status',
      accessor: 'paymentStatus',
      minWidth: '120px',
      render: (val, row) => (
        <div>
          <strong style={{ color: '#059669', fontSize: '13px' }}>
            ₹{row.totalBillAmount || 1200}
          </strong>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '10.5px',
              color: '#059669',
              fontWeight: 800,
              whiteSpace: 'nowrap',
              marginTop: '3px',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#059669',
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span>CLEARED</span>
          </div>
        </div>
      ),
    },
  ];

  // Actions for Discharges
  const dischargeActions = [
    {
      label: 'Summary',
      tooltip: 'View Official Printable Discharge Summary Certificate',
      icon: Eye,
      type: 'view',
      onClick: (d) => {
        setSelectedDischarge(d);
        setViewSummaryModalOpen(true);
      },
    },
  ];

  // Columns for Active Inpatient List Ready for Discharge
  const admittedColumns = [
    {
      header: 'Admission ID',
      accessor: 'id',
      sortable: true,
      render: (val) => <span style={{ fontFamily: 'monospace', fontWeight: 800, color: '#007A52' }}>{val}</span>,
    },
    {
      header: 'Inpatient Name',
      accessor: 'patientName',
      sortable: true,
      render: (val, row) => (
        <div>
          <strong style={{ color: '#0F172A' }}>{val}</strong>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            ID: {row.patientId} • {row.patientGender}, {row.patientAge}y
          </div>
        </div>
      ),
    },
    {
      header: 'Ward & Bed',
      accessor: 'bedNumber',
      render: (val, row) => (
        <div>
          <strong style={{ color: '#059669' }}>{val}</strong>
          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.ward}</div>
        </div>
      ),
    },
    {
      header: 'Assigned Doctor',
      accessor: 'assignedDoctor',
      render: (val) => <span style={{ fontSize: '12px', color: '#007A52', fontWeight: 600 }}>{val}</span>,
    },
    {
      header: 'Admission Date',
      accessor: 'admissionDate',
      render: (val) => <span style={{ fontSize: '11px', color: '#64748B' }}>{val}</span>,
    },
  ];

  const admittedActions = [
    {
      label: 'Discharge',
      tooltip: 'Initiate Discharge & Generate Summary',
      icon: HeartPulse,
      color: '#007A52',
      onClick: handleStartDischarge,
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
            6. Discharge Management
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Complete discharge workflow: treatment summary, prescription of discharge medicines, final billing verification, and bed release
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeAdmittedList.length > 0) {
              handleAdmissionChange(activeAdmittedList[0].id);
            }
            setDischargeModalOpen(true);
          }}
          disabled={activeAdmittedList.length === 0}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            backgroundColor: activeAdmittedList.length > 0 ? '#00684A' : '#94A3B8',
            color: '#FFFFFF',
            border: 'none',
            fontWeight: 800,
            fontSize: '13px',
            cursor: activeAdmittedList.length > 0 ? 'pointer' : 'not-allowed',
            boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
          }}
        >
          <HeartPulse size={16} /> + Process New Patient Discharge
        </button>
      </div>

      {/* Main Tab Toggle: Active Admitted vs Discharged Summaries */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('discharged')}
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            border: 'none',
            backgroundColor: activeTab === 'discharged' ? '#00684A' : '#F1F5F9',
            color: activeTab === 'discharged' ? '#FFFFFF' : '#475569',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          Discharged Patients History ({discharges.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('admitted')}
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            border: 'none',
            backgroundColor: activeTab === 'admitted' ? '#007A52' : '#F1F5F9',
            color: activeTab === 'admitted' ? '#FFFFFF' : '#475569',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          Inpatients Ready for Discharge ({activeAdmittedList.length})
        </button>
      </div>

      {/* Tab 1: Historical Discharges DataTable */}
      {activeTab === 'discharged' && (
        <DataTable
          title="Official Hospital Discharges & Certificates"
          subtitle="Signed medical discharge summaries, follow-up instructions, and billing records"
          columns={dischargeColumns}
          data={discharges}
          actions={dischargeActions}
          searchPlaceholder="Search by discharge ID, patient name, doctor, or diagnosis..."
          actionDropdown={true}
        />
      )}

      {/* Tab 2: Active Admitted Patients */}
      {activeTab === 'admitted' && (
        <DataTable
          title="Currently Admitted Patients (IPD Ward Occupants)"
          subtitle="Select an admitted patient to review treatment notes, finalize billing, and authorize discharge"
          columns={admittedColumns}
          data={activeAdmittedList}
          actions={admittedActions}
          searchPlaceholder="Search active inpatients by name, admission ID, or ward..."
          actionDropdown={true}
        />
      )}

      {/* ============================================================== */}
      {/* MODAL: DISCHARGE WORKFLOW (Section 7 Requirement)              */}
      {/* ============================================================== */}
      {dischargeModalOpen && (
        <AdminModal
          isOpen={dischargeModalOpen}
          onClose={() => setDischargeModalOpen(false)}
          title="Patient Discharge Authorization"
          subtitle="Generate final medical summary, discharge medicines, and free hospital bed"
          maxWidth="740px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setDischargeModalOpen(false)}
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
                onClick={handleConfirmDischarge}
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
                Confirm Discharge & Release Bed
              </button>
            </>
          }
        >
          <form onSubmit={handleConfirmDischarge} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Step 1: Admitted Patient Selection */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                Select Inpatient to Discharge *
              </label>
              <select
                value={dischargeForm.admissionId}
                onChange={(e) => handleAdmissionChange(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #007A52', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#ECFDF5', fontWeight: 700 }}
              >
                {activeAdmittedList.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.patientName} ({a.patientId}) — {a.ward} (Bed: {a.bedNumber}) — Adm: {a.id}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Discharge Dates & Type */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Admission Date
                </label>
                <input
                  type="text"
                  disabled
                  value={dischargeForm.admissionDate}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#F1F5F9' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Discharge Date & Time *
                </label>
                <input
                  type="text"
                  required
                  value={dischargeForm.dischargeDate}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeDate: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Discharge Type *
                </label>
                <select
                  value={dischargeForm.dischargeType}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeType: e.target.value })}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', boxSizing: 'border-box' }}
                >
                  <option value="Normal Discharge (Clinically Stable)">Normal Discharge (Clinically Stable)</option>
                  <option value="Discharge on Request (DOR)">Discharge on Request (DOR)</option>
                  <option value="Left Against Medical Advice (LAMA)">Left Against Medical Advice (LAMA)</option>
                  <option value="Transferred to Tertiary Center">Transferred to Tertiary Center</option>
                </select>
              </div>
            </div>

            {/* Step 3: Final Clinical Diagnosis & Summary */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Final Clinical Diagnosis *
              </label>
              <input
                type="text"
                required
                value={dischargeForm.finalDiagnosis}
                onChange={(e) => setDischargeForm({ ...dischargeForm, finalDiagnosis: e.target.value })}
                placeholder="e.g. Acute Coronary Syndrome (NSTEMI) - Clinically Resolved with preserved LV function"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Clinical Treatment Summary *
              </label>
              <textarea
                rows={2}
                required
                value={dischargeForm.treatmentSummary}
                onChange={(e) => setDischargeForm({ ...dischargeForm, treatmentSummary: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Step 4: Discharge Medicines & Follow-up */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Discharge Prescriptions & Medicines *
                </label>
                <textarea
                  rows={3}
                  required
                  value={dischargeForm.dischargeMedicines}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeMedicines: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Follow-up Instructions *
                </label>
                <textarea
                  rows={3}
                  required
                  value={dischargeForm.followUpInstructions}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, followUpInstructions: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Bed Release Notice */}
            <div
              style={{
                backgroundColor: '#ECFDF5',
                borderRadius: '8px',
                padding: '10px 14px',
                border: '1px solid #A7F3D0',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '12px',
                color: '#065F46',
              }}
            >
              <Bed size={16} />
              <span>
                Confirming discharge will automatically update <strong>Bed {dischargeForm.bedNumber}</strong> status to{' '}
                <strong>Available</strong> for new patient admissions.
              </span>
            </div>
          </form>
        </AdminModal>
      )}

      {/* ============================================================== */}
      {/* MODAL: OFFICIAL DISCHARGE SUMMARY CERTIFICATE (PRINTABLE)      */}
      {/* ============================================================== */}
      {selectedDischarge && (
        <AdminModal
          isOpen={viewSummaryModalOpen}
          onClose={() => setViewSummaryModalOpen(false)}
          title={`Hospital Discharge Summary: ${selectedDischarge.id}`}
          subtitle={`Issued by: ${hospitalProfile.name}`}
          maxWidth="700px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#ECFDF5',
                  color: '#065F46',
                  border: '1px solid #A7F3D0',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                <Printer size={14} /> Print Official Discharge Summary
              </button>

              <button
                type="button"
                onClick={() => setViewSummaryModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  backgroundColor: '#00684A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Close Certificate
              </button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13px' }}>
            {/* Certificate Header Banner */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '16px', fontWeight: 900, color: '#007A52' }}>
                  {hospitalProfile.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  {hospitalProfile.accreditation} • Reg: {hospitalProfile.registrationNumber}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    backgroundColor: '#ECFDF5',
                    color: '#065F46',
                    padding: '3px 10px',
                    borderRadius: '20px',
                    border: '1px solid #A7F3D0',
                  }}
                >
                  OFFICIALLY DISCHARGED
                </span>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                  Discharge ID: <strong>{selectedDischarge.id}</strong>
                </div>
              </div>
            </div>

            {/* Demographics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PATIENT NAME</span>
                <strong style={{ color: '#0F172A' }}>{selectedDischarge.patientName}</strong>
                <div style={{ fontSize: '11px', color: '#64748B' }}>ID: {selectedDischarge.patientId}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>ADMISSION DATE</span>
                <strong style={{ color: '#0F172A' }}>{selectedDischarge.admissionDate}</strong>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>DISCHARGE DATE</span>
                <strong style={{ color: '#059669' }}>{selectedDischarge.dischargeDate}</strong>
              </div>
            </div>

            {/* Clinical Diagnosis Box */}
            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block', textTransform: 'uppercase' }}>
                FINAL MEDICAL DIAGNOSIS
              </span>
              <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block', marginTop: '3px' }}>
                {selectedDischarge.finalDiagnosis}
              </strong>
            </div>

            {/* Treatment Summary */}
            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block', textTransform: 'uppercase' }}>
                TREATMENT SUMMARY & CLINICAL COURSE IN HOSPITAL
              </span>
              <p style={{ margin: '4px 0 0', color: '#334155', lineHeight: '1.5' }}>
                {selectedDischarge.treatmentSummary}
              </p>
            </div>

            {/* Prescriptions */}
            <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block', textTransform: 'uppercase' }}>
                DISCHARGE MEDICATIONS & DOSAGE
              </span>
              <pre
                style={{
                  margin: '6px 0 0',
                  fontFamily: 'inherit',
                  fontSize: '12px',
                  color: '#0F172A',
                  whiteSpace: 'pre-wrap',
                  backgroundColor: '#FFFFFF',
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                }}
              >
                {selectedDischarge.dischargeMedicines}
              </pre>
            </div>

            {/* Follow-up & Remarks */}
            <div style={{ backgroundColor: '#ECFDF5', padding: '14px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#065F46', display: 'block', textTransform: 'uppercase' }}>
                FOLLOW-UP INSTRUCTIONS & OUTPATIENT REVIEW
              </span>
              <p style={{ margin: '4px 0 0', color: '#047857', fontWeight: 600 }}>
                {selectedDischarge.followUpInstructions}
              </p>
            </div>

            {/* Doctor Sign-off */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #CBD5E1' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Attending Consultant Physician:</span>
                <div style={{ fontWeight: 800, color: '#007A52' }}>{selectedDischarge.assignedDoctor}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669' }}>Verified & Digitally Signed</div>
                <span style={{ fontSize: '10px', color: '#94A3B8' }}>Hospital Records Division</span>
              </div>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
