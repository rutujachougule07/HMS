import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ClipboardCheck,
  Stethoscope,
  User,
  Calendar,
  Clock,
  Pill,
  FileText,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Search,
  Eye,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function ConsultationRecords() {
  const {
    consultations,
    appointments,
    patients,
    completeConsultation,
    currentDoctor,
  } = useDoctor();
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  // Active consultation state
  const [activeAppointmentId, setActiveAppointmentId] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [symptoms, setSymptoms] = useState('Intermittent palpitations and mild fatigue during brisk walking.');
  const [diagnosis, setDiagnosis] = useState('Sinus Tachycardia with Mild Stress-Related Stage 1 Hypertension');
  const [doctorNotes, setDoctorNotes] = useState(
    'Normal S1/S2 heart sounds, no audible murmurs or gallop. Chest bilateral air entry clear. Resting pulse 78 bpm, BP 128/84 mmHg. Recommended stress reduction and mild exercise.'
  );
  const [treatmentGiven, setTreatmentGiven] = useState(
    'Initiated low-dose selective beta-blocker therapy, antioxidant CoQ10 support, and lifestyle modification.'
  );
  const [followUpInstructions, setFollowUpInstructions] = useState(
    '1. Low sodium & reduced caffeine diet.\n2. Weekly morning BP log.\n3. Return after 30 days.'
  );
  const [followUpDate, setFollowUpDate] = useState('2026-12-24');

  const [medicines, setMedicines] = useState([
    {
      name: 'Metoprolol Succinate ER',
      dosage: '25 mg',
      frequency: 'Once daily (1-0-0)',
      duration: '30 Days',
      instructions: 'Take in morning with breakfast',
    },
    {
      name: 'Coenzyme Q10 (CoQ10)',
      dosage: '100 mg',
      frequency: 'Once daily (0-1-0)',
      duration: '60 Days',
      instructions: 'Take after lunch',
    },
  ]);

  const [activeTab, setActiveTab] = useState('activeRoom'); // 'activeRoom' | 'history'
  const [searchTerm, setSearchTerm] = useState('');
  const [completedSuccess, setCompletedSuccess] = useState(false);
  const [viewConsultation, setViewConsultation] = useState(null);

  // If navigated with appointment from Dashboard or Appointments
  useEffect(() => {
    if (location.state?.startWithAppointment) {
      const apt = location.state.startWithAppointment;
      setActiveAppointmentId(apt.id);
      setSelectedPatientId(apt.patientId);
      if (apt.symptoms) setSymptoms(apt.symptoms);
      setActiveTab('activeRoom');
    } else {
      // Default to first confirmed appointment or first patient
      const firstConfirmed = appointments.find((a) => a.status === 'Confirmed' || a.status === 'Pending');
      if (firstConfirmed) {
        setActiveAppointmentId(firstConfirmed.id);
        setSelectedPatientId(firstConfirmed.patientId);
        if (firstConfirmed.symptoms) setSymptoms(firstConfirmed.symptoms);
      } else if (patients.length > 0) {
        setSelectedPatientId(patients[0].patientId);
      }
    }
  }, [location.state, appointments, patients]);

  const activePatient =
    patients.find((p) => p.patientId === selectedPatientId || p.id === selectedPatientId) || patients[0];
  const activeAppointment = appointments.find((a) => a.id === activeAppointmentId);

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      { name: '', dosage: '10 mg', frequency: 'Once daily (1-0-0)', duration: '30 Days', instructions: 'Take with water' },
    ]);
  };

  const handleRemoveMedicine = (idx) => {
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const handleMedicineChange = (idx, field, val) => {
    const updated = [...medicines];
    updated[idx][field] = val;
    setMedicines(updated);
  };

  const handleFinishConsultation = (e) => {
    e.preventDefault();
    if (!activePatient) return;

    completeConsultation({
      appointmentId: activeAppointmentId || null,
      patientId: activePatient.patientId,
      patientName: activePatient.name,
      symptoms,
      diagnosis,
      doctorNotes,
      treatmentGiven,
      followUpInstructions,
      medicines,
      followUpDate,
    });

    setCompletedSuccess(true);
    setTimeout(() => {
      setCompletedSuccess(false);
      setActiveTab('history');
    }, 2000);
  };

  const filteredConsultations = consultations.filter((c) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      c.patientName?.toLowerCase().includes(q) ||
      c.patientId?.toLowerCase().includes(q) ||
      c.diagnosis?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner (Matching Doctor Dashboard Hero Style) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3FBFB 0%, #E2F5F6 40%, #B5E4E7 80%, #A3DFE3 100%)',
          borderRadius: '24px',
          padding: '24px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
          border: '1.5px solid #B5E4E7',
          boxShadow: '0 8px 25px rgba(11, 100, 107, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Luminous Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '35%',
            width: '450px',
            height: '160%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.3) 0%, rgba(11, 100, 107, 0) 70%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <div style={{ zIndex: 2, maxWidth: '680px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(11, 100, 107, 0.25)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              fontSize: '11px',
              fontWeight: 750,
              color: '#0B646B',
              marginBottom: '10px',
            }}
          >
            <ClipboardCheck size={13} color="#0B646B" />
            <span>CLINICAL CONSULTATION &amp; ENCOUNTER DESK</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Consultation Records &amp; Clinical Encounter
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            Conduct live patient consultations, review medical history, enter clinical diagnoses, generate digital prescriptions, and record permanent medical notes.
          </p>
        </div>

        {/* Switch between Live Consultation Room and Consultation History */}
        <div style={{ display: 'flex', gap: '8px', padding: '5px', borderRadius: '999px', backgroundColor: '#FFFFFF', border: '1.5px solid rgba(11, 100, 107, 0.3)', boxShadow: '0 2px 10px rgba(7, 89, 96, 0.03)', zIndex: 2 }}>
          <button
            type="button"
            onClick={() => setActiveTab('activeRoom')}
            style={{
              padding: '9px 20px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: activeTab === 'activeRoom' ? '#0B646B' : 'transparent',
              color: activeTab === 'activeRoom' ? '#FFFFFF' : '#475569',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: activeTab === 'activeRoom' ? '0 2px 8px rgba(11, 100, 107, 0.3)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <Stethoscope size={15} />
            <span>Consultation Room</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            style={{
              padding: '9px 20px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: activeTab === 'history' ? '#0B646B' : 'transparent',
              color: activeTab === 'history' ? '#FFFFFF' : '#475569',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: activeTab === 'history' ? '0 2px 8px rgba(11, 100, 107, 0.3)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <Clock size={15} />
            <span>Records History ({consultations.length})</span>
          </button>
        </div>
      </div>

      {completedSuccess && (
        <div
          style={{
            padding: '16px 22px',
            borderRadius: '16px',
            backgroundColor: '#ECFDF5',
            border: '2px solid #86EFAC',
            color: '#065F46',
            fontSize: '14px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.18)',
          }}
        >
          <CheckCircle2 size={22} color="#059669" />
          <div>
            <div>Consultation Completed Successfully!</div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#047857', marginTop: '2px' }}>
              Appointment marked as Completed. Prescription and Consultation Records have been saved to {activePatient?.name}'s Medical History.
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: ACTIVE CONSULTATION ROOM */}
      {activeTab === 'activeRoom' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
          {/* Left Column: Active Patient Summary & Quick EHR Glance (4 cols) */}
          <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Select Appointment to Consult */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '22px', border: '1.5px solid #E2E8F0' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, color: '#64748B', marginBottom: '8px' }}>
                Select Patient Appointment:
              </label>
              <select
                value={activeAppointmentId}
                onChange={(e) => {
                  setActiveAppointmentId(e.target.value);
                  const matched = appointments.find((a) => a.id === e.target.value);
                  if (matched) {
                    setSelectedPatientId(matched.patientId);
                    if (matched.symptoms) setSymptoms(matched.symptoms);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '13px',
                  fontWeight: 750,
                  color: '#0F172A',
                  boxSizing: 'border-box',
                }}
              >
                {appointments
                  .filter((a) => a.status !== 'Cancelled')
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.patientName} - {a.date} ({a.time}) [{a.status}]
                    </option>
                  ))}
              </select>
            </div>

            {/* Active Patient Details Card */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#ECFDF5', color: '#059669', fontSize: '20px', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {activePatient?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                    {activePatient?.name}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    {activePatient?.patientId} • {activePatient?.age} Y, {activePatient?.gender}
                  </div>
                </div>
              </div>

              {/* Known Allergies Alert */}
              {activePatient?.medicalHistory?.allergies?.length > 0 && (
                <div style={{ padding: '10px 14px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: '#DC2626' }}>
                    <ShieldAlert size={14} />
                    <span>Allergy Alert:</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#7F1D1D', marginTop: '2px', fontWeight: 600 }}>
                    {activePatient.medicalHistory.allergies.join(', ')}
                  </div>
                </div>
              )}

              {/* Vitals Summary */}
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Patient Vitals Recorded:
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', fontSize: '12px' }}>
                  <div>BP: <strong>{activePatient?.medicalHistory?.vitals?.bp || '128/84'}</strong></div>
                  <div>Pulse: <strong style={{ color: '#059669' }}>{activePatient?.medicalHistory?.vitals?.pulse || '76 bpm'}</strong></div>
                  <div>SpO2: <strong>{activePatient?.medicalHistory?.vitals?.spo2 || '99%'}</strong></div>
                  <div>Weight: <strong>{activePatient?.medicalHistory?.vitals?.weight || '58 kg'}</strong></div>
                </div>
              </div>

              {/* Known Conditions */}
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Chronic Conditions:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {activePatient?.medicalHistory?.conditions?.map((c, i) => (
                    <span key={i} style={{ fontSize: '11.5px', padding: '3px 8px', borderRadius: '6px', backgroundColor: '#F0FAFA', color: '#075960', fontWeight: 700 }}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Clinical Consultation Form (8 cols) */}
          <div style={{ gridColumn: 'span 8' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '24px',
                padding: '28px 32px',
                border: '1.5px solid #E2E8F0',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', borderBottom: '1px solid #F1F5F9', paddingBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '19px', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                    Active Clinical Consultation Flow
                  </h2>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    Attending Physician: <strong>{currentDoctor?.name || 'Dr. Rahul Patil'}</strong> ({currentDoctor?.specialty})
                  </div>
                </div>

                <div style={{ fontSize: '12px', color: '#059669', fontWeight: 800, padding: '4px 12px', borderRadius: '999px', backgroundColor: '#ECFDF5' }}>
                  ● Consultation Session Active
                </div>
              </div>

              <form onSubmit={handleFinishConsultation} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* 1. Chief Complaints / Symptoms */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                    1. Patient Symptoms &amp; Chief Complaints
                  </label>
                  <input
                    type="text"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* 2. Clinical Diagnosis */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                    2. Diagnosis &amp; Clinical Findings
                  </label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* 3. Doctor Notes */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                    3. Doctor Notes &amp; Physical Examination
                  </label>
                  <textarea
                    rows={3}
                    value={doctorNotes}
                    onChange={(e) => setDoctorNotes(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* 4. Treatment Given */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                    4. Treatment Given
                  </label>
                  <input
                    type="text"
                    value={treatmentGiven}
                    onChange={(e) => setTreatmentGiven(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* 5. Prescription Medications */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 800, color: '#334155' }}>
                      5. Digital Prescription Medicines
                    </label>
                    <button
                      type="button"
                      onClick={handleAddMedicine}
                      style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      + Add Drug
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {medicines.map((med, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '10px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          display: 'grid',
                          gridTemplateColumns: '2fr 1fr 1.5fr 1fr auto',
                          gap: '8px',
                          alignItems: 'center',
                        }}
                      >
                        <input
                          type="text"
                          placeholder="Medicine"
                          value={med.name}
                          onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                          style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                        />
                        <input
                          type="text"
                          placeholder="Dosage"
                          value={med.dosage}
                          onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                          style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                        />
                        <input
                          type="text"
                          placeholder="Frequency"
                          value={med.frequency}
                          onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                          style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                        />
                        <input
                          type="text"
                          placeholder="Duration"
                          value={med.duration}
                          onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                          style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                        />
                        {medicines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicine(idx)}
                            style={{ background: 'none', border: 'none', color: '#DC2626', cursor: 'pointer' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. Follow-up Instructions & Date */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Follow-up Advice &amp; Lifestyle Instructions
                    </label>
                    <textarea
                      rows={2}
                      value={followUpInstructions}
                      onChange={(e) => setFollowUpInstructions(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                      Follow-up Review Date
                    </label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                {/* Complete Button (Step 10 & 11) */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
                  <button
                    type="submit"
                    style={{
                      padding: '12px 28px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #0B646B 0%, #095B62 100%)',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '14px',
                      fontWeight: 850,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 6px 18px rgba(11, 100, 107, 0.3)',
                    }}
                  >
                    <CheckCircle2 size={18} />
                    <span>Complete Consultation &amp; Save Records</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: CONSULTATION RECORDS HISTORY */}
      {activeTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
              All Saved Consultation Records ({consultations.length})
            </h3>

            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
              <input
                type="text"
                placeholder="Search records by patient or diagnosis..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredConsultations.map((c) => (
              <div
                key={c.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '20px',
                  padding: '22px 24px',
                  border: '1.5px solid #E2E8F0',
                  boxShadow: '0 4px 18px rgba(15, 23, 42, 0.03)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', backgroundColor: '#F0FAFA', color: '#075960' }}>
                      {c.consultationId || c.id}
                    </span>
                    <h4 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                      {c.patientName}
                    </h4>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>Patient ID: {c.patientId}</span>
                  </div>

                  <div style={{ fontSize: '13.5px', fontWeight: 750, color: '#059669', marginBottom: '4px' }}>
                    Diagnosis: {c.diagnosis}
                  </div>

                  <div style={{ fontSize: '12px', color: '#64748B', maxWidth: '700px', lineHeight: 1.5 }}>
                    <strong>Symptoms:</strong> {c.symptoms} • <strong>Treatment:</strong> {c.treatmentGiven}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>{c.date}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.time || '10:30 AM'}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setViewConsultation(c)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: 750,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Eye size={14} />
                    <span>View Record</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View Consultation Modal */}
      {viewConsultation && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '24px', maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', border: '1.5px solid #E2E8F0', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                  Consultation Record: {viewConsultation.consultationId || viewConsultation.id}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Date: {viewConsultation.date} • Attending: {viewConsultation.doctorName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewConsultation(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <strong>Patient:</strong> {viewConsultation.patientName} ({viewConsultation.patientId})
              </div>
              <div>
                <strong>Chief Symptoms:</strong>
                <p style={{ margin: '4px 0 0 0', color: '#475569' }}>{viewConsultation.symptoms}</p>
              </div>
              <div>
                <strong>Clinical Diagnosis:</strong>
                <p style={{ margin: '4px 0 0 0', color: '#059669', fontWeight: 700 }}>{viewConsultation.diagnosis}</p>
              </div>
              <div>
                <strong>Physician Clinical Notes:</strong>
                <p style={{ margin: '4px 0 0 0', color: '#475569' }}>{viewConsultation.doctorNotes}</p>
              </div>
              <div>
                <strong>Treatment Given:</strong>
                <p style={{ margin: '4px 0 0 0', color: '#475569' }}>{viewConsultation.treatmentGiven}</p>
              </div>
              <div>
                <strong>Follow-Up Advice:</strong>
                <p style={{ margin: '4px 0 0 0', color: '#475569', whiteSpace: 'pre-line' }}>{viewConsultation.followUpInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
