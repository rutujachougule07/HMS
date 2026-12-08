import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  downloadLabReportPdf,
  filterReportsForCurrentPatient,
} from '../utils/labReportPdf';
import {
  UploadCloud,
  Search,
  Download,
  Eye,
  ShieldCheck,
  Calendar,
  Trash2,
  X,
} from 'lucide-react';

export default function MedicalRecords() {
  const { medicalRecords = [], labReports = [], deleteLabReport, deleteMedicalRecord } = useData();
  const { onOpenUpload, onViewLabReport } = useOutletContext() || {};
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);

  const categories = ['All', 'Lab Tests', 'Prescription', 'Radiology', 'Vaccination', 'General'];

  const combinedRecords = useMemo(() => {
    const labRecords = filterReportsForCurrentPatient(labReports).map((rep) => ({
      id: `lab-rec-${rep.id}`,
      title: rep.testName || 'Diagnostic Lab Report',
      doctor: rep.doctor,
      department: rep.laboratory,
      date: rep.date,
      category: 'Lab Tests',
      fileSize: rep.fileSize || 'PDF',
      fileType: rep.reportFile || 'PDF Document',
      summary: rep.findingsSummary,
      _rawReport: rep,
    }));

    return [...labRecords, ...medicalRecords];
  }, [labReports, medicalRecords]);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return combinedRecords.filter((rec) => {
      const matchesCat =
        activeCategory === 'All' || (rec.category || '').toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch =
        (rec.title || '').toLowerCase().includes(q) ||
        (rec.doctor || '').toLowerCase().includes(q) ||
        (rec.department || '').toLowerCase().includes(q) ||
        (rec.summary || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [combinedRecords, activeCategory, searchTerm]);

  const handleView = (record) => {
    if (record._rawReport && onViewLabReport) {
      onViewLabReport(record._rawReport);
      return;
    }
    setSelectedRecord(record);
  };

  const handleDownload = (record) => {
    if (record._rawReport) {
      downloadLabReportPdf(record._rawReport);
      return;
    }
    downloadLabReportPdf({
      id: record.id,
      code: record.id,
      testName: record.title,
      doctor: record.doctor,
      laboratory: record.department || 'INOCARE Health Record',
      date: record.date,
      findingsSummary: record.summary,
      reportFile: `${(record.title || 'Medical-Record').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`,
      status: record.category || 'Verified',
      parameters: [
        {
          parameter: record.category || 'Clinical Record',
          value: 'Verified',
          unit: 'Document',
          normalRange: record.department || 'EHR Archive',
          status: 'Normal',
        },
      ],
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
              {t.recordsCardTitle && t.recordsCardTitle !== 'recordsCardTitle'
                ? t.recordsCardTitle
                : 'Electronic Health Records (EHR)'}
            </h1>
            <span className="badge badge-green">
              <ShieldCheck size={12} />{' '}
              {t.ehrEncryptedBadge && t.ehrEncryptedBadge !== 'ehrEncryptedBadge'
                ? t.ehrEncryptedBadge
                : '256-bit AES Encrypted'}
            </span>
          </div>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '2px' }}>
            {t.recordsCardDesc && t.recordsCardDesc !== 'recordsCardDesc'
              ? t.recordsCardDesc
              : 'Store, view, and download your confidential diagnostic tests, lab reports, and clinical summaries.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenUpload}
          className="btn btn-primary"
          style={{ gap: '8px' }}
        >
          <UploadCloud size={18} />{' '}
          {t.btnUploadRecord && t.btnUploadRecord !== 'btnUploadRecord'
            ? t.btnUploadRecord
            : 'Upload Document'}
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                backgroundColor: activeCategory === cat ? '#0D47A1' : '#F1F5F9',
                color: activeCategory === cat ? '#FFFFFF' : '#475569',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '240px' }}>
          <Search size={16} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search records by title or doctor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ padding: '8px 12px', fontSize: '13px' }}
          />
        </div>
      </div>

      {/* Records Cards Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '44px 24px', textAlign: 'center', color: '#64748B' }}>
          No medical records or diagnostic reports match your current filter.
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((record) => (
            <div
              key={record.id}
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className="badge badge-blue">{record.category}</span>
                  <span style={{ fontSize: '12px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12} /> {record.date}
                  </span>
                </div>

                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1E293B', marginBottom: '4px' }}>
                  {record.title}
                </h3>
                <div style={{ fontSize: '13px', color: '#0D47A1', fontWeight: 600 }}>
                  {record.doctor} • {record.department}
                </div>

                <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5, marginTop: '8px' }}>
                  {record.summary}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '12px',
                  borderTop: '1px solid #F1F5F9',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                  {record.fileType} • {record.fileSize}
                </span>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleView(record)}
                    style={{ gap: '4px' }}
                  >
                    <Eye size={13} /> View
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDownload(record)}
                    style={{ gap: '4px' }}
                  >
                    <Download size={13} /> Download
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingRecord(record)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      border: '1px solid #FECACA',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                    title="Delete Record"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Non-Lab Record Preview Modal */}
      {selectedRecord && (
        <div className="modal-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
                {selectedRecord.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: '#F8FAFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div><strong>Category:</strong> {selectedRecord.category}</div>
                <div><strong>Issuing Authority:</strong> {selectedRecord.doctor} ({selectedRecord.department})</div>
                <div><strong>Date of Record:</strong> {selectedRecord.date}</div>
                <div><strong>Security Classification:</strong> Confidential / HIPAA Encrypted</div>
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', marginBottom: '6px' }}>Clinical Summary</h4>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>{selectedRecord.summary}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setSelectedRecord(null)}>
                Close
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleDownload(selectedRecord)} style={{ gap: '6px' }}>
                <Download size={16} /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Record Confirmation Modal */}
      {deletingRecord && (
        <div className="modal-overlay" onClick={() => setDeletingRecord(null)}>
          <div className="modal-content" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF2F2',
                    color: '#DC2626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Trash2 size={18} />
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                  Delete Medical Record
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '13.5px', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                Are you sure you want to delete <strong>{deletingRecord.title}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setDeletingRecord(null)}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deletingRecord._rawReport) {
                    deleteLabReport(deletingRecord._rawReport.id);
                  } else {
                    deleteMedicalRecord(deletingRecord.id);
                  }
                  setDeletingRecord(null);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
