import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Activity,
  User,
  ShieldAlert,
  HeartPulse,
  Pill,
  Clock,
  Calendar,
  FileText,
  Stethoscope,
  ChevronRight,
  AlertCircle,
  FileBarChart,
  CheckCircle2,
  X,
  Printer,
} from 'lucide-react';

export default function DoctorMedicalHistory() {
  const { patients, appointments, prescriptions, reports } = useDoctor();
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  // If navigated with state.selectedPatientId, use it; otherwise default to first patient (Priya Patil)
  const initialPatientId = location.state?.selectedPatientId || 'pat-1082';
  const [selectedId, setSelectedId] = useState(initialPatientId);
  const [viewReport, setViewReport] = useState(null);

  useEffect(() => {
    if (location.state?.selectedPatientId) {
      setSelectedId(location.state.selectedPatientId);
    }
  }, [location.state]);

  const currentPatient =
    patients.find((p) => p.id === selectedId || p.patientId === selectedId) || patients[0];

  const patientHistory = currentPatient?.medicalHistory || {};
  const patientPrescriptions = prescriptions.filter(
    (rx) => rx.patientId === currentPatient?.patientId || rx.patientId === currentPatient?.id
  );
  const patientReports = reports.filter(
    (rep) => rep.patientId === currentPatient?.patientId || rep.patientId === currentPatient?.id
  );
  const patientAppointments = appointments.filter(
    (a) => a.patientId === currentPatient?.patientId || a.patientId === currentPatient?.id
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner & Patient Selector (Matching Doctor Dashboard Hero Style) */}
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
            <Activity size={13} color="#0B646B" />
            <span>CLINICAL ELECTRONIC HEALTH RECORD (EHR)</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Patient Medical History &amp; Clinical Background
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            Comprehensive clinical audit trail: past diseases, verified drug allergies, previous diagnoses, previous prescriptions, and surgical history.
          </p>
        </div>

        {/* Patient Switcher Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', zIndex: 2 }}>
          <label style={{ fontSize: '12.5px', fontWeight: 750, color: '#0F172A' }}>Select Patient:</label>
          <select
            value={currentPatient?.id}
            onChange={(e) => setSelectedId(e.target.value)}
            style={{
              padding: '10px 18px',
              borderRadius: '999px',
              border: '1.5px solid rgba(11, 100, 107, 0.3)',
              backgroundColor: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 800,
              color: '#0F172A',
              cursor: 'pointer',
              outline: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.patientId})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient Header Vitals & Demographics Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          padding: '24px 28px',
          border: '1.5px solid #CFEBEE',
          boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: '#F0FAFA',
              color: '#0B646B',
              fontSize: '22px',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {currentPatient?.name?.charAt(0) || 'P'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '19px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                {currentPatient?.name || 'Patient Overview'}
              </h2>
              {currentPatient?.patientId && (
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#0B646B', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#F0FAFA' }}>
                  {currentPatient.patientId}
                </span>
              )}
            </div>
            <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>
              {currentPatient ? (
                <>
                  {currentPatient.age} Years • {currentPatient.gender} • Blood Group: <strong style={{ color: '#DC2626' }}>{currentPatient.bloodGroup}</strong> • Total Visits: {currentPatient.totalVisits}
                </>
              ) : (
                'No patient selected'
              )}
            </div>
          </div>
        </div>

        {/* Vitals Summary Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          {patientHistory.vitals && (
            <div style={{ display: 'flex', gap: '12px', padding: '8px 16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #CFEBEE' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 700, display: 'block' }}>BP</span>
                <span style={{ fontSize: '13px', fontWeight: 850, color: '#0F172A' }}>{patientHistory.vitals.bp}</span>
              </div>
              <div style={{ width: '1px', backgroundColor: '#CBD5E1' }} />
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 700, display: 'block' }}>PULSE</span>
                <span style={{ fontSize: '13px', fontWeight: 850, color: '#0B646B' }}>{patientHistory.vitals.pulse}</span>
              </div>
              <div style={{ width: '1px', backgroundColor: '#CBD5E1' }} />
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 700, display: 'block' }}>SPO2</span>
                <span style={{ fontSize: '13px', fontWeight: 850, color: '#075960' }}>{patientHistory.vitals.spo2}</span>
              </div>
              <div style={{ width: '1px', backgroundColor: '#CBD5E1' }} />
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 700, display: 'block' }}>WEIGHT</span>
                <span style={{ fontSize: '13px', fontWeight: 850, color: '#475569' }}>{patientHistory.vitals.weight}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/doctor/prescriptions', { state: { selectedPatient: currentPatient } })}
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: '#0B646B',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 14px rgba(11, 100, 107, 0.3)',
            }}
          >
            <Pill size={15} />
            <span>Write Prescription</span>
          </button>
        </div>
      </div>

      {/* Grid of Medical History Modules */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
        {/* Left Column: Allergies, Conditions, Past Treatments (7 cols) */}
        <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 1. Allergies & Contraindications */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              padding: '24px',
              border: patientHistory.allergies?.length > 0 ? '1.5px solid #FECACA' : '1.5px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <ShieldAlert size={18} color="#DC2626" />
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#DC2626', margin: 0 }}>
                1. Drug Allergies &amp; Contraindications
              </h3>
            </div>

            {patientHistory.allergies?.length === 0 ? (
              <div style={{ fontSize: '13px', color: '#16A34A', fontWeight: 700 }}>No known drug allergies reported.</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {patientHistory.allergies?.map((allergy, i) => (
                  <span
                    key={i}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#FEF2F2',
                      border: '1px solid #FCA5A5',
                      color: '#B91C1C',
                      fontSize: '12.5px',
                      fontWeight: 800,
                    }}
                  >
                    ⚠️ {allergy}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 2. Medical Conditions & Previous Diseases */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 14px 0' }}>
              2. Documented Diseases &amp; Chronic Conditions
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {patientHistory.conditions?.map((cond, i) => (
                <span
                  key={i}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#F0FAFA',
                    border: '1px solid #B5E4E7',
                    color: '#075960',
                    fontSize: '13px',
                    fontWeight: 750,
                  }}
                >
                  {cond}
                </span>
              ))}
            </div>
          </div>

          {/* 3. Past Treatments & Surgeries */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 14px 0' }}>
              3. Past Medical Treatments &amp; Surgeries
            </h3>
            {patientHistory.pastTreatments?.length === 0 ? (
              <div style={{ fontSize: '13px', color: '#64748B' }}>No major past surgeries or procedures on record.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {patientHistory.pastTreatments?.map((proc, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>{proc.procedure}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>{proc.hospital}</div>
                    </div>
                    <span style={{ fontSize: '12px', color: '#059669', fontWeight: 700 }}>{proc.date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Previous Diagnoses Timeline */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 14px 0' }}>
              4. Previous Diagnoses
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {patientHistory.previousDiagnoses?.map((diag, i) => (
                <div
                  key={i}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#065F46' }}>{diag.condition}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>Diagnosed by {diag.doctor}</div>
                  </div>
                  <span style={{ fontSize: '12px', color: '#047857', fontWeight: 700 }}>{diag.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Prescriptions History & Lab Reports (5 cols) */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 5. Previous Prescriptions */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                5. Previous Prescriptions
              </h3>
              <span style={{ fontSize: '12px', color: '#059669', fontWeight: 700 }}>{patientPrescriptions.length} Records</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {patientPrescriptions.map((rx) => (
                <div
                  key={rx.id}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#075960' }}>{rx.prescriptionId}</span>
                    <span style={{ fontSize: '11.5px', color: '#64748B' }}>{rx.date}</span>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 750, color: '#0F172A', marginBottom: '8px' }}>
                    {rx.diagnosis}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {rx.medications?.map((m, mIdx) => (
                      <div key={mIdx} style={{ fontSize: '11.5px', color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                        <span>• {m.name} ({m.dosage})</span>
                        <span style={{ color: '#059669', fontWeight: 700 }}>{m.frequency}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Medical Reports linked to patient */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                6. Diagnostic Reports
              </h3>
              <span style={{ fontSize: '12px', color: '#4338CA', fontWeight: 700 }}>{patientReports.length} Reports</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {patientReports.map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => setViewReport(rep)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFC',
                    border: '1.5px solid #E2E8F0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>{rep.title}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{rep.type} • {rep.testDate}</div>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 750, color: '#059669', padding: '3px 10px', borderRadius: '6px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                    View Report
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Previous Doctor Visits */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 14px 0' }}>
              7. Consultation Visits Timeline
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {patientAppointments.map((a) => (
                <div key={a.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12.5px', padding: '8px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{a.date}</span>
                  <span style={{ color: '#64748B' }}>{a.time}</span>
                  <span style={{ fontWeight: 750, color: a.status === 'Completed' ? '#059669' : '#075960' }}>{a.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Diagnostic Report Preview Modal */}
      {viewReport && (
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
            <div style={{ padding: '18px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileBarChart size={18} color="#059669" />
                <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                  {viewReport.title}
                </h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#059669',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Printer size={13} />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewReport(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Meta bar */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', padding: '12px 14px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px' }}>
                <div><strong>Patient:</strong> {viewReport.patientName}</div>
                <div><strong>Test Date:</strong> {viewReport.testDate}</div>
                <div><strong>Type:</strong> {viewReport.type}</div>
                <div style={{ gridColumn: 'span 3', color: '#64748B' }}>
                  <strong>Lab:</strong> {viewReport.laboratory}
                </div>
              </div>

              {/* Summary */}
              {viewReport.summary && (
                <div style={{ padding: '12px 14px', borderRadius: '10px', backgroundColor: '#F0FAFA', border: '1px solid #B5E4E7', fontSize: '12.5px', color: '#064E54', lineHeight: 1.5 }}>
                  <strong>Summary Finding:</strong> {viewReport.summary}
                </div>
              )}

              {/* Parameters Table */}
              {viewReport.parameters?.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
                    Laboratory Test Parameters
                  </h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1.5px solid #CBD5E1', color: '#475569' }}>
                        <th style={{ padding: '8px 4px' }}>Parameter</th>
                        <th style={{ padding: '8px 4px' }}>Result</th>
                        <th style={{ padding: '8px 4px' }}>Normal Range</th>
                        <th style={{ padding: '8px 4px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewReport.parameters.map((p, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '8px 4px', fontWeight: 700, color: '#0F172A' }}>{p.name}</td>
                          <td style={{ padding: '8px 4px', fontWeight: 750 }}>{p.result}</td>
                          <td style={{ padding: '8px 4px', color: '#64748B' }}>{p.normalRange}</td>
                          <td style={{ padding: '8px 4px' }}>
                            <span style={{ fontSize: '10.5px', fontWeight: 750, padding: '2px 6px', borderRadius: '4px', backgroundColor: p.status === 'Normal' ? '#DCFCE7' : '#FEF3C7', color: p.status === 'Normal' ? '#166534' : '#92400E' }}>
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Doctor Notes */}
              {viewReport.doctorNotes && (
                <div style={{ padding: '12px 14px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px', lineHeight: 1.5 }}>
                  <strong style={{ color: '#0F172A' }}>Doctor Clinical Review: </strong>
                  <span style={{ color: '#475569' }}>{viewReport.doctorNotes}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
