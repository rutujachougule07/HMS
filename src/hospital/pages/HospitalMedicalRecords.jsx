import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Eye,
  Printer,
  Calendar,
  User,
  Stethoscope,
  Pill,
  FlaskConical,
  Activity,
  Download,
  AlertCircle,
  X,
  FileCheck,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalMedicalRecords() {
  const { medicalRecords, patients, doctors, addMedicalRecord, hospitalProfile } = useHospital();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocFilter, setSelectedDocFilter] = useState('ALL');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState(null);

  // New Record State
  const [newRecord, setNewRecord] = useState({
    patientId: '',
    patientName: '',
    doctorId: '',
    doctorName: '',
    date: new Date().toISOString().split('T')[0],
    visitType: 'OPD Consultation',
    chiefComplaints: '',
    diagnosis: '',
    vitals: { bp: '120/80', pulse: '76 bpm', temp: '98.6 °F', spo2: '99%' },
    treatmentPlan: '',
    prescriptions: [{ medicine: 'Tab Paracetamol 650mg', dosage: '1-0-1', duration: '5 Days' }],
    labTests: 'CBC, Lipid Profile',
    clinicalNotes: 'Advised rest and low sodium diet.',
  });

  const filteredRecords = useMemo(() => {
    return (medicalRecords || []).filter((rec) => {
      const matchesSearch =
        rec.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.patientId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.id?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDoc = selectedDocFilter === 'ALL' || rec.doctorName === selectedDocFilter;

      return matchesSearch && matchesDoc;
    });
  }, [medicalRecords, searchTerm, selectedDocFilter]);

  const handlePatientSelect = (e) => {
    const pId = e.target.value;
    const pat = patients.find((p) => p.id === pId);
    if (pat) {
      setNewRecord((prev) => ({
        ...prev,
        patientId: pat.id,
        patientName: pat.fullName,
      }));
    }
  };

  const handleDoctorSelect = (e) => {
    const dId = e.target.value;
    const doc = doctors.find((d) => d.id === dId);
    if (doc) {
      setNewRecord((prev) => ({
        ...prev,
        doctorId: doc.id,
        doctorName: doc.name,
      }));
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newRecord.patientName || !newRecord.doctorName || !newRecord.diagnosis) {
      alert('Please fill Patient, Doctor, and Diagnosis');
      return;
    }
    addMedicalRecord(newRecord);
    setIsAddModalOpen(false);
    setNewRecord({
      patientId: '',
      patientName: '',
      doctorId: '',
      doctorName: '',
      date: new Date().toISOString().split('T')[0],
      visitType: 'OPD Consultation',
      chiefComplaints: '',
      diagnosis: '',
      vitals: { bp: '120/80', pulse: '76 bpm', temp: '98.6 °F', spo2: '99%' },
      treatmentPlan: '',
      prescriptions: [{ medicine: 'Tab Paracetamol 650mg', dosage: '1-0-1', duration: '5 Days' }],
      labTests: 'CBC, Lipid Profile',
      clinicalNotes: 'Advised rest and low sodium diet.',
    });
  };

  const handlePrintRecord = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <FileText size={22} />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: '700',
                color: '#0F172A',
                letterSpacing: '-0.02em',
              }}
            >
              Medical Records EMR
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Manage clinical diagnoses, vital observations, medications prescribed and printable EMR dossiers
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#00684A',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
          }}
        >
          <Plus size={18} /> Add New Medical Record
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          backgroundColor: '#FFFFFF',
          padding: '14px 18px',
          borderRadius: '14px',
          border: '1px solid #E2E8F0',
        }}
      >
        <div style={{ position: 'relative', minWidth: '280px', flex: '1' }}>
          <Search
            size={18}
            color="#94A3B8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search by patient name, record ID, diagnosis, or MRN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 38px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <select
            value={selectedDocFilter}
            onChange={(e) => setSelectedDocFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              outline: 'none',
            }}
          >
            <option value="ALL">All Attending Doctors</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Records Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Record ID & Date</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Patient Details</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Attending Physician</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Clinical Diagnosis</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Visit Type</th>
              <th style={{ padding: '14px 18px', fontWeight: '700', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                  No medical records found.
                </td>
              </tr>
            ) : (
              filteredRecords.map((rec) => (
                <tr
                  key={rec.id}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: '700', color: '#007A52' }}>{rec.id}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                      <Calendar size={13} /> {rec.date}
                    </div>
                  </td>

                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: '600', color: '#0F172A' }}>{rec.patientName}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                      MRN: {rec.patientId || 'N/A'}
                    </div>
                  </td>

                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Stethoscope size={14} color="#007A52" />
                      <span style={{ fontWeight: '600', color: '#0F172A' }}>{rec.doctorName}</span>
                    </div>
                  </td>

                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        backgroundColor: '#ECFDF5',
                        color: '#007A52',
                        fontWeight: '600',
                        fontSize: '12px',
                      }}
                    >
                      {rec.diagnosis}
                    </span>
                    {rec.chiefComplaints && (
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '3px' }}>
                        {rec.chiefComplaints}
                      </div>
                    )}
                  </td>

                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '10px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: rec.visitType === 'IPD Inpatient' ? '#FEF3C7' : '#F1F5F9',
                        color: rec.visitType === 'IPD Inpatient' ? '#92400E' : '#334155',
                      }}
                    >
                      {rec.visitType || 'OPD Visit'}
                    </span>
                  </td>

                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        onClick={() => setViewingRecord(rec)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          color: '#007A52',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                      >
                        <Eye size={13} /> View Dossier
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* VIEW / PRINT MEDICAL RECORD MODAL */}
      {viewingRecord && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            id="printable-emr-record"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '680px',
              padding: '32px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxHeight: '92vh',
              overflowY: 'auto',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: '#007A52' }}>
                  {hospitalProfile.name || 'INOCARE Central Hospital'}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                  Department of Clinical Records • {hospitalProfile.accreditation || 'NABH Certified'}
                </div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#0F172A', marginTop: '6px' }}>
                  CLINICAL CASE SUMMARY & PRESCRIPTION
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handlePrintRecord}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#00684A',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  <Printer size={14} /> Print EMR
                </button>
                <button
                  onClick={() => setViewingRecord(null)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Patient & Doctor metadata */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                padding: '14px',
                borderRadius: '12px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                marginBottom: '20px',
                fontSize: '12.5px',
              }}
            >
              <div>
                <span style={{ color: '#64748B' }}>Patient Name:</span>{' '}
                <strong style={{ color: '#0F172A' }}>{viewingRecord.patientName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Patient MRN ID:</span>{' '}
                <strong style={{ color: '#007A52' }}>{viewingRecord.patientId}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Attending Physician:</span>{' '}
                <strong style={{ color: '#0F172A' }}>{viewingRecord.doctorName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Consultation Date:</span>{' '}
                <strong>{viewingRecord.date}</strong>
              </div>
            </div>

            {/* Vitals */}
            {viewingRecord.vitals && (
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={15} color="#007A52" /> Clinical Vitals
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                    <div style={{ fontSize: '11px', color: '#065F46' }}>Blood Pressure</div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#007A52' }}>{viewingRecord.vitals.bp || '120/80'}</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                    <div style={{ fontSize: '11px', color: '#065F46' }}>Pulse Rate</div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#007A52' }}>{viewingRecord.vitals.pulse || '76 bpm'}</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                    <div style={{ fontSize: '11px', color: '#065F46' }}>Temperature</div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#007A52' }}>{viewingRecord.vitals.temp || '98.6 °F'}</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                    <div style={{ fontSize: '11px', color: '#065F46' }}>SpO2 Saturation</div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#007A52' }}>{viewingRecord.vitals.spo2 || '99%'}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Diagnosis & Complaints */}
            <div style={{ marginBottom: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748B' }}>CHIEF COMPLAINTS:</span>
                <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#0F172A' }}>
                  {viewingRecord.chiefComplaints || 'Routine health evaluation'}
                </p>
              </div>

              <div>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748B' }}>PRIMARY CLINICAL DIAGNOSIS:</span>
                <p style={{ margin: '3px 0 0', fontSize: '14px', fontWeight: '700', color: '#007A52' }}>
                  {viewingRecord.diagnosis}
                </p>
              </div>
            </div>

            {/* Prescriptions */}
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Pill size={15} color="#059669" /> Prescribed Medications
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', border: '1px solid #E2E8F0' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Medicine Name</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Dosage & Timing</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {(viewingRecord.prescriptions || [
                    { medicine: 'Tab Paracetamol 650mg', dosage: '1-0-1 After Food', duration: '5 Days' },
                  ]).map((med, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px', fontWeight: '600' }}>{med.medicine}</td>
                      <td style={{ padding: '8px', color: '#475569' }}>{med.dosage}</td>
                      <td style={{ padding: '8px', color: '#475569' }}>{med.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Lab Investigations & Advice */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '20px', fontSize: '12.5px' }}>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: '700', color: '#334155', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FlaskConical size={14} color="#007A52" /> Lab Tests Ordered
                </div>
                <div style={{ color: '#475569' }}>{viewingRecord.labTests || 'None ordered'}</div>
              </div>

              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Physician Advice & Dietary Notes
                </div>
                <div style={{ color: '#475569' }}>{viewingRecord.clinicalNotes || 'Maintain adequate hydration and rest.'}</div>
              </div>
            </div>

            {/* Footer Doctor Stamp */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px dashed #CBD5E1', paddingTop: '16px' }}>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                Generated via INOCARE 360° EMR System • Certified Digital Record
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>{viewingRecord.doctorName}</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Authorized Clinical Signatory</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW MEDICAL RECORD MODAL */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '600px',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0F172A' }}>
                Create Medical Record
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Select Patient *
                  </label>
                  <select
                    required
                    value={newRecord.patientId}
                    onChange={handlePatientSelect}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} - {p.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Attending Physician *
                  </label>
                  <select
                    required
                    value={newRecord.doctorId}
                    onChange={handleDoctorSelect}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  >
                    <option value="">-- Choose Doctor --</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.specialty})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Chief Symptoms & Complaints *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Severe headache, persistent cough for 4 days"
                  value={newRecord.chiefComplaints}
                  onChange={(e) => setNewRecord({ ...newRecord, chiefComplaints: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Clinical Diagnosis *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acute Bronchitis / Stage 1 Hypertension"
                  value={newRecord.diagnosis}
                  onChange={(e) => setNewRecord({ ...newRecord, diagnosis: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>BP</label>
                  <input
                    type="text"
                    value={newRecord.vitals.bp}
                    onChange={(e) => setNewRecord({ ...newRecord, vitals: { ...newRecord.vitals, bp: e.target.value } })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>Pulse</label>
                  <input
                    type="text"
                    value={newRecord.vitals.pulse}
                    onChange={(e) => setNewRecord({ ...newRecord, vitals: { ...newRecord.vitals, pulse: e.target.value } })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>Temp</label>
                  <input
                    type="text"
                    value={newRecord.vitals.temp}
                    onChange={(e) => setNewRecord({ ...newRecord, vitals: { ...newRecord.vitals, temp: e.target.value } })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>SpO2</label>
                  <input
                    type="text"
                    value={newRecord.vitals.spo2}
                    onChange={(e) => setNewRecord({ ...newRecord, vitals: { ...newRecord.vitals, spo2: e.target.value } })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Lab Tests & Diagnostic Investigations
                </label>
                <input
                  type="text"
                  placeholder="e.g. CBC, ESR, Chest X-Ray"
                  value={newRecord.labTests}
                  onChange={(e) => setNewRecord({ ...newRecord, labTests: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Doctor Advice & Treatment Course
                </label>
                <textarea
                  rows={2}
                  value={newRecord.clinicalNotes}
                  onChange={(e) => setNewRecord({ ...newRecord, clinicalNotes: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F1F5F9',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#00684A',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
