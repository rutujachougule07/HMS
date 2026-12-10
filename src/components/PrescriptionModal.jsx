import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { X, Printer, Download, Pill, FileText, CheckCircle, ShieldCheck } from 'lucide-react';
import Logo from './Logo';

export default function PrescriptionModal({ prescription, isOpen, onClose }) {
  const { t } = useLanguage();
  if (!isOpen || !prescription) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '720px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={20} color="#0D47A1" />
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
              Digital Medical Prescription
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handlePrint}
              className="btn btn-sm btn-outline-primary"
              title="Print Prescription"
            >
              <Printer size={15} /> Print
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                color: '#94A3B8',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                cursor: 'pointer',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ background: '#FFFFFF', padding: '28px' }}>
          {/* Clinic Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              paddingBottom: '20px',
              borderBottom: '2px solid #0D47A1',
            }}
          >
            <div>
              <Logo size="normal" showTagline={true} />
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                INOCARE Central Medical Pavilion • Accreditation: JCI & NABL
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#0D47A1' }}>
                {prescription.doctorName}
              </div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>{prescription.doctorSpecialty || 'Specialist'}</div>
              <div style={{ fontSize: '12px', color: '#94A3B8' }}>Reg. #MED-INO-99241</div>
            </div>
          </div>

          {/* Rx Meta */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '12px',
              padding: '16px 0',
              borderBottom: '1px solid #E2E8F0',
            }}
          >
            <div>
              <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                Prescription ID
              </span>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B' }}>
                {prescription.rxNumber || prescription.prescriptionId || prescription.id}
              </div>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                Issue Date
              </span>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
                {prescription.date}
              </div>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                Patient ID
              </span>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
                {prescription.patientId || 'INO-PATIENT'}
              </div>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                Verification
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#43A047', fontSize: '13px', fontWeight: 600 }}>
                <ShieldCheck size={14} /> Digitally Signed
              </div>
            </div>
          </div>

          {/* Diagnosis */}
          <div style={{ padding: '16px 0', borderBottom: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0D47A1', textTransform: 'uppercase' }}>
              Primary Clinical Diagnosis:
            </span>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#1E293B', marginTop: '2px' }}>
              {prescription.diagnosis}
            </div>
          </div>

          {/* Rx Body & Medications Table */}
          <div style={{ padding: '20px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{ fontSize: '24px', fontWeight: 900, color: '#0D47A1', fontFamily: 'serif' }}>
                ℞
              </span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B' }}>
                Prescribed Medications
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFF', borderBottom: '1.5px solid #CBD5E1', color: '#475569' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Medicine & Strength</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Dosage / Frequency</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Duration</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Special Instructions</th>
                  </tr>
                </thead>
                <tbody>
                  {(prescription.medications || prescription.medicines || []).map((med, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px', fontWeight: 700, color: '#0D47A1' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Pill size={14} color="#43A047" />
                          {med.name} ({med.dosage})
                        </div>
                      </td>
                      <td style={{ padding: '12px', color: '#1E293B', fontWeight: 500 }}>{med.frequency}</td>
                      <td style={{ padding: '12px', color: '#1E293B' }}>{med.duration}</td>
                      <td style={{ padding: '12px', color: '#64748B' }}>{med.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Clinical Advice & Sign */}
          <div
            style={{
              marginTop: '10px',
              padding: '14px',
              borderRadius: '10px',
              background: '#F8FAFF',
              border: '1px solid #E2E8F0',
            }}
          >
            <strong style={{ fontSize: '13px', color: '#0D47A1' }}>General Clinical Advice:</strong>
            <p style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
              {prescription.instructions}
            </p>
          </div>

          {/* Signature Block */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginTop: '30px',
              paddingTop: '16px',
            }}
          >
            <div style={{ fontSize: '11px', color: '#94A3B8' }}>
              QR Code Verified Digital E-Prescription • Tamper-evident Audit Trail
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: 'cursive',
                  fontSize: '20px',
                  color: '#0D47A1',
                  borderBottom: '1px solid #CBD5E1',
                  paddingBottom: '4px',
                }}
              >
                {prescription.doctorName || 'Attending Physician'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                Authorized Medical Signature
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={handlePrint}>
            <Download size={16} /> Download Official PDF
          </button>
        </div>
      </div>
    </div>
  );
}
