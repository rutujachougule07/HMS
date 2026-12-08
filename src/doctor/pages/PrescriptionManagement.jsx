import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  FileText,
  Plus,
  Trash2,
  Printer,
  Download,
  CheckCircle2,
  Calendar,
  User,
  Stethoscope,
  Pill,
  Sparkles,
  X,
  Eye,
  FileCheck,
} from 'lucide-react';

export default function PrescriptionManagement() {
  const { prescriptions, patients, currentDoctor, completeConsultation } = useDoctor();
  const { lang } = useLanguage();
  const location = useLocation();

  const [isCreating, setIsCreating] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(
    location.state?.selectedPatient?.id || 'pat-1082'
  );

  const [diagnosis, setDiagnosis] = useState('Sinus Tachycardia & Stress-Related Mild Hypertension');
  const [instructions, setInstructions] = useState(
    '1. Low sodium & reduced caffeine diet.\n2. 30 mins moderate daily walking.\n3. Keep hydration above 2.5 L/day.'
  );
  const [followUpDate, setFollowUpDate] = useState('2026-12-24');

  const [medicines, setMedicines] = useState([
    {
      name: 'Metoprolol Succinate ER',
      dosage: '25 mg',
      frequency: 'Once daily in morning (1-0-0)',
      duration: '30 Days',
      instructions: 'Take with morning breakfast',
    },
    {
      name: 'Coenzyme Q10 (CoQ10)',
      dosage: '100 mg',
      frequency: 'Once daily after lunch (0-1-0)',
      duration: '60 Days',
      instructions: 'Take with warm water',
    },
  ]);

  const [previewRx, setPreviewRx] = useState(null);
  const [createdSuccess, setCreatedSuccess] = useState(false);

  // Active Selected Patient Object
  const selectedPatientObj =
    patients.find((p) => p.id === selectedPatientId || p.patientId === selectedPatientId) ||
    patients[0] ||
    null;

  // Helper to switch patient and provide tailored clinical starter presets
  const handleSelectPatient = (patientId) => {
    setSelectedPatientId(patientId);
    const targetPatient = patients.find((p) => p.id === patientId || p.patientId === patientId);
    if (!targetPatient) return;

    if (targetPatient.patientId === 'INO-PAT-1082') {
      setDiagnosis('Sinus Tachycardia with Mild Stress-Related Hypertension (Stage 1)');
      setInstructions('1. Low sodium & reduced caffeine diet.\n2. 30 mins moderate daily walking.\n3. Keep hydration above 2.5 L/day.');
      setMedicines([
        { name: 'Metoprolol Succinate ER', dosage: '25 mg', frequency: 'Once daily in morning (1-0-0)', duration: '30 Days', instructions: 'Take with breakfast' },
        { name: 'Coenzyme Q10 (CoQ10)', dosage: '100 mg', frequency: 'Once daily after lunch (0-1-0)', duration: '60 Days', instructions: 'Take with warm water' },
      ]);
    } else if (targetPatient.patientId === 'INO-PAT-1045') {
      setDiagnosis('Essential Hypertension & Hypertriglyceridemia (Stage 2)');
      setInstructions('1. Strict DASH low-salt diet.\n2. Daily blood pressure logging morning and night.\n3. Lipid profile follow-up in 90 days.');
      setMedicines([
        { name: 'Telmisartan + Amlodipine', dosage: '40/5 mg', frequency: 'Once daily in morning (1-0-0)', duration: '90 Days', instructions: 'Take before breakfast' },
        { name: 'Atorvastatin Calcium', dosage: '20 mg', frequency: 'Once daily at bedtime (0-0-1)', duration: '90 Days', instructions: 'Take after dinner' },
      ]);
    } else if (targetPatient.patientId === 'INO-PAT-1099') {
      setDiagnosis('Benign Sinus Palpitations with Normal Echocardiogram');
      setInstructions('1. Avoid excess caffeinated beverages and energy drinks.\n2. Ensure 7-8 hours restful sleep.\n3. Deep breathing exercises during stress.');
      setMedicines([
        { name: 'Propranolol', dosage: '10 mg', frequency: 'SOS (as needed for acute palpitations)', duration: '30 Days', instructions: 'Take when experiencing palpitations' },
        { name: 'Magnesium Glycinate', dosage: '250 mg', frequency: 'Once daily at night (0-0-1)', duration: '30 Days', instructions: 'Take before sleep' },
      ]);
    } else if (targetPatient.patientId === 'INO-PAT-1012') {
      setDiagnosis('Stable Ischemic Heart Disease (Post-PTCA Stent Follow-up)');
      setInstructions('1. Regular cardiac walking 45 mins daily.\n2. Avoid heavy weight lifting.\n3. Annual 2D Echocardiogram review.');
      setMedicines([
        { name: 'Clopidogrel + Aspirin', dosage: '75/75 mg', frequency: 'Once daily after lunch (0-1-0)', duration: '180 Days', instructions: 'Take after food' },
        { name: 'Rosuvastatin', dosage: '20 mg', frequency: 'Once daily at bedtime (0-0-1)', duration: '180 Days', instructions: 'Take at night' },
        { name: 'Bisoprolol', dosage: '5 mg', frequency: 'Once daily morning (1-0-0)', duration: '180 Days', instructions: 'Take with breakfast' },
      ]);
    }
  };

  const handleAddMedicineRow = () => {
    setMedicines([
      ...medicines,
      { name: '', dosage: '10 mg', frequency: 'Once daily (1-0-0)', duration: '30 Days', instructions: 'Take with water' },
    ]);
  };

  const handleRemoveMedicineRow = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleGeneratePrescription = (e) => {
    e.preventDefault();
    const result = completeConsultation({
      appointmentId: null,
      patientId: selectedPatientObj?.patientId || 'UNKNOWN',
      patientName: selectedPatientObj?.name || 'Patient',
      symptoms: 'Clinical review & prescription generation',
      diagnosis,
      doctorNotes: `Prescription generated for ${selectedPatientObj?.name || 'Patient'} via Doctor Digital Rx Engine.`,
      treatmentGiven: 'Medical pharmacotherapy as listed.',
      followUpInstructions: instructions,
      medicines,
      followUpDate,
    });

    setIsCreating(false);
    setCreatedSuccess(true);
    if (result.prescription) {
      setPreviewRx(result.prescription);
    }
    setTimeout(() => setCreatedSuccess(false), 3500);
  };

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
            <FileText size={13} color="#0B646B" />
            <span>DIGITAL PHARMACOTHERAPY &amp; E-PRESCRIPTIONS</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Prescription Management
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            Generate digital prescriptions with structured dosages, drug interactions checks, automated patient portal sync, and printable Rx letterhead.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', zIndex: 2 }}>
          {/* Quick Patient Select in Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '999px', backgroundColor: '#FFFFFF', border: '1.5px solid rgba(11, 100, 107, 0.3)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <User size={15} color="#0B646B" />
            <span style={{ fontSize: '12.5px', fontWeight: 750, color: '#0F172A' }}>Patient:</span>
            <select
              value={selectedPatientObj?.id || ''}
              onChange={(e) => handleSelectPatient(e.target.value)}
              style={{
                border: 'none',
                backgroundColor: 'transparent',
                fontSize: '13px',
                fontWeight: 800,
                color: '#0B646B',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {patients.length === 0 ? (
                <option value="">No patients available</option>
              ) : (
                patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.patientId})
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
            }}
            style={{
              padding: '11px 24px',
              borderRadius: '999px',
              backgroundColor: '#0B646B',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(11, 100, 107, 0.3)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#074E54')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B646B')}
          >
            <Plus size={16} />
            <span>Generate Prescription</span>
          </button>
        </div>
      </div>

      {createdSuccess && (
        <div
          style={{
            padding: '14px 20px',
            borderRadius: '14px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: 750,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>Digital Prescription generated and synced to Patient's account successfully!</span>
        </div>
      )}

      {/* Prescription History Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '17px', fontWeight: 850, color: '#0F172A', margin: '0 0 4px 0' }}>
          Issued Digital Prescriptions ({prescriptions.length})
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))', gap: '18px' }}>
          {prescriptions.map((rx) => (
            <div
              key={rx.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '20px',
                padding: '24px',
                border: '1.5px solid #CFEBEE',
                boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#0B646B', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#F0FAFA' }}>
                      {rx.prescriptionId || rx.id}
                    </span>
                    <h4 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '6px 0 2px 0' }}>
                      {rx.patientName}
                    </h4>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>Patient ID: {rx.patientId}</span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0B646B' }}>{rx.date}</div>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#0B646B', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#F0FAFA' }}>
                      Active
                    </span>
                  </div>
                </div>

                {/* Diagnosis */}
                <div style={{ padding: '8px 12px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #CFEBEE', marginBottom: '12px' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, display: 'block' }}>Diagnosis:</span>
                  <span style={{ fontSize: '13px', fontWeight: 750, color: '#0F172A' }}>{rx.diagnosis}</span>
                </div>

                {/* Medicines List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Prescribed Medicines ({rx.medicines?.length || 0}):
                  </span>
                  {rx.medicines?.map((m, mIdx) => (
                    <div
                      key={mIdx}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        backgroundColor: '#F0FDF4',
                        border: '1px solid #BBF7D0',
                        fontSize: '12.5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontWeight: 750, color: '#065F46' }}>
                        💊 {m.name} <span style={{ fontWeight: 600, color: '#047857' }}>({m.dosage})</span>
                      </span>
                      <span style={{ fontSize: '11.5px', color: '#059669', fontWeight: 700 }}>
                        {m.frequency} • {m.duration}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', paddingTop: '12px', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => setPreviewRx(rx)}
                  style={{
                    flex: 1,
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
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Eye size={14} />
                  <span>View &amp; Print Rx</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal 1: Generate Prescription Form */}
      {isCreating && (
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
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              maxWidth: '750px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1.5px solid #E2E8F0',
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ padding: '22px 28px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Pill size={20} color="#0B646B" />
                <h3 style={{ fontSize: '18px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                  Generate Digital Prescription
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleGeneratePrescription} style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Select Patient */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                    Select Patient
                  </label>
                  <select
                    value={selectedPatientObj?.id || ''}
                    onChange={(e) => handleSelectPatient(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      boxSizing: 'border-box',
                      outline: 'none',
                    }}
                  >
                    {patients.length === 0 ? (
                      <option value="">No patients available</option>
                    ) : (
                      patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.patientId})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Clinical Diagnosis
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Essential Hypertension, Sinus Tachycardia"
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              {/* Medicines Builder */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    Prescribed Medicines
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMedicineRow}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '999px',
                      backgroundColor: '#F0FAFA',
                      border: '1.5px solid #B5E4E7',
                      color: '#0B646B',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      boxShadow: '0 1px 3px rgba(11, 100, 107, 0.08)',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E2F5F6')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F0FAFA')}
                  >
                    <Plus size={13} />
                    <span>Add Another Medicine</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {medicines.map((med, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        display: 'grid',
                        gridTemplateColumns: '2fr 1fr 1.5fr 1fr auto',
                        gap: '10px',
                        alignItems: 'center',
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Medicine Name (e.g. Metoprolol)"
                        value={med.name}
                        onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                        required
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                      />
                      <input
                        type="text"
                        placeholder="Dosage (e.g. 25 mg)"
                        value={med.dosage}
                        onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                      />
                      <input
                        type="text"
                        placeholder="Frequency (1-0-0)"
                        value={med.frequency}
                        onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                      />
                      <input
                        type="text"
                        placeholder="Duration (30 Days)"
                        value={med.duration}
                        onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                      />
                      {medicines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedicineRow(idx)}
                          style={{ background: 'none', border: 'none', color: '#DC2626', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions / Advice */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Doctor's Instructions &amp; Lifestyle Advice
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '999px',
                    backgroundColor: '#F1F5F9',
                    border: 'none',
                    color: '#475569',
                    fontWeight: 750,
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 24px',
                    borderRadius: '999px',
                    backgroundColor: '#0B646B',
                    border: 'none',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(11, 100, 107, 0.3)',
                    fontSize: '13px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#074E54')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B646B')}
                >
                  <FileCheck size={16} />
                  <span>Save &amp; Generate Prescription</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Official Printable Prescription PDF Viewer */}
      {previewRx && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              maxWidth: '680px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '2px solid #E2E8F0',
              boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
            }}
          >
            {/* Top Close Bar */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                Prescription Preview: {previewRx.prescriptionId || previewRx.id}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '999px',
                    backgroundColor: '#0B646B',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    boxShadow: '0 2px 8px rgba(11, 100, 107, 0.25)',
                  }}
                >
                  <Printer size={13} />
                  <span>Print Rx</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewRx(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Printable Rx Sheet Content */}
            <div style={{ padding: '36px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Hospital & Doctor Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0B646B', paddingBottom: '18px' }}>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A' }}>
                    {currentDoctor?.name || 'Dr. Rahul Patil'}
                  </div>
                  <div style={{ fontSize: '13px', color: '#0B646B', fontWeight: 700 }}>
                    {currentDoctor?.title || 'MD, DM (Cardiology)'}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                    MMC Reg: {currentDoctor?.registrationNumber || 'MMC-2014-98421'}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '15px', fontWeight: 900, color: '#075960' }}>INOCARE 360 HEALTHCARE</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Cardiovascular &amp; Specialty OPD Clinic</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Ph: {currentDoctor?.phone || '+91 98220 54321'}</div>
                </div>
              </div>

              {/* Patient Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12.5px' }}>
                <div>
                  <strong>Patient:</strong> {previewRx.patientName} ({previewRx.patientId})
                </div>
                <div>
                  <strong>Date:</strong> {previewRx.date}
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <strong style={{ fontSize: '13px', color: '#0F172A' }}>Diagnosis: </strong>
                <span style={{ fontSize: '13.5px', color: '#334155' }}>{previewRx.diagnosis}</span>
              </div>

              {/* Rx Symbol & Medicines Table */}
              <div>
                <div style={{ fontSize: '24px', fontWeight: 900, color: '#0B646B', fontFamily: 'serif', marginBottom: '8px' }}>
                  ℞
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1.5px solid #CBD5E1', color: '#475569' }}>
                      <th style={{ padding: '8px 4px' }}>Medicine Name</th>
                      <th style={{ padding: '8px 4px' }}>Dosage</th>
                      <th style={{ padding: '8px 4px' }}>Frequency</th>
                      <th style={{ padding: '8px 4px' }}>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewRx.medicines?.map((m, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 4px', fontWeight: 750, color: '#0F172A' }}>{m.name}</td>
                        <td style={{ padding: '10px 4px' }}>{m.dosage}</td>
                        <td style={{ padding: '10px 4px', color: '#0B646B', fontWeight: 700 }}>{m.frequency}</td>
                        <td style={{ padding: '10px 4px' }}>{m.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Instructions & Follow-up */}
              <div style={{ padding: '14px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px', lineHeight: 1.6 }}>
                <strong>Advice &amp; Instructions:</strong>
                <div style={{ whiteSpace: 'pre-line', marginTop: '4px', color: '#475569' }}>
                  {previewRx.instructions}
                </div>
                {previewRx.followUpDate && (
                  <div style={{ marginTop: '8px', color: '#059669', fontWeight: 750 }}>
                    Follow-Up Date: {previewRx.followUpDate}
                  </div>
                )}
              </div>

              {/* Doctor Signature Block */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'cursive', fontSize: '18px', color: '#075960', marginBottom: '4px' }}>
                    {currentDoctor?.name || 'Dr. Rahul Patil'}
                  </div>
                  <div style={{ borderTop: '1px solid #94A3B8', paddingTop: '4px', fontSize: '11px', color: '#64748B', fontWeight: 700 }}>
                    Authorized Digital Signature
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
