import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { X, UploadCloud, FileText, CheckCircle2 } from 'lucide-react';

export default function UploadRecordModal({ isOpen, onClose }) {
  const { addMedicalRecord } = useData();
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [doctor, setDoctor] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [category, setCategory] = useState('Lab Tests');
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title) return;

    setIsSubmitting(true);
    setTimeout(() => {
      addMedicalRecord({
        title,
        doctor: doctor || 'External Clinical Lab',
        department,
        category,
        date: new Date().toISOString().split('T')[0],
        fileSize: '1.6 MB',
        summary: `Patient uploaded file: ${fileName || 'Health_Document.pdf'}`,
      });
      setIsSubmitting(false);
      onClose();
    }, 500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '560px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UploadCloud size={20} color="#0D47A1" />
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
              {t.btnUploadRecord || 'Upload Medical Record'}
            </h3>
          </div>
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

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Document Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Blood Glucose Test Report, MRI Scan, Discharge Summary"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Lab Tests">Lab Tests</option>
                  <option value="Prescription">Prescription</option>
                  <option value="Radiology">Radiology / Imaging</option>
                  <option value="Vaccination">Vaccination Certificate</option>
                  <option value="General">General Medical Summary</option>
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Clinical Department</label>
                <select
                  className="form-input"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="General Medicine">General Medicine</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Dermatology">Dermatology</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Issuing Doctor / Hospital</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Dr. Sarah Jenkins / City Diagnostics"
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
              />
            </div>

            {/* Drag & Drop simulated area */}
            <div
              style={{
                border: '2px dashed #93C5FD',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center',
                backgroundColor: '#F8FAFF',
                cursor: 'pointer',
              }}
              onClick={() => {
                const dummyName = 'INOCARE_Report_' + Math.floor(100 + Math.random() * 900) + '.pdf';
                setFileName(dummyName);
              }}
            >
              <UploadCloud size={32} color="#0D47A1" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
                {fileName ? `Selected: ${fileName}` : 'Click to select or drag and drop file'}
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                PDF, JPG, PNG or DICOM up to 25MB (256-bit AES Encrypted Vault)
              </p>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Encrypting & Uploading...' : 'Save & Encrypt Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
