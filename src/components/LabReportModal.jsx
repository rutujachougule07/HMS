import React, { useState, useEffect, useMemo } from 'react';
import { X, Printer, Download, TestTube, FileText } from 'lucide-react';
import Logo from './Logo';
import {
  downloadLabReportPdf,
  getReportPdfBlob,
  isImageDataUrl,
  isPersistentPdfDataUrl,
  normalizeReportForView,
} from '../utils/labReportPdf';

export default function LabReportModal({ report: rawReport, isOpen, onClose }) {
  const report = useMemo(() => (rawReport ? normalizeReportForView(rawReport) : null), [rawReport]);
  const [viewMode, setViewMode] = useState('pdf'); // 'pdf' | 'summary'
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);

  useEffect(() => {
    if (!isOpen || !report) {
      setPdfBlobUrl(null);
      return undefined;
    }

    // Always default to showing the exact PDF document (uploaded or generated)
    setViewMode('pdf');

    const blob = getReportPdfBlob(report);
    if (!blob) {
      setPdfBlobUrl(null);
      return undefined;
    }

    const url = URL.createObjectURL(blob);
    setPdfBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [isOpen, report]);

  if (!isOpen || !report) return null;

  const hasAttachedPdf = isPersistentPdfDataUrl(report.pdfDataUrl);
  const isImageReport = isImageDataUrl(report.pdfDataUrl);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    downloadLabReportPdf(report);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '820px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TestTube size={20} color="#00BFA5" />
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                {report.testName || 'Diagnostic Laboratory Report'}
              </h3>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                {report.laboratory} • Ref: {report.code}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {pdfBlobUrl && (
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'pdf' ? 'summary' : 'pdf'))}
                className="btn btn-sm btn-outline-primary"
                style={{ gap: '5px' }}
              >
                <FileText size={14} />
                {viewMode === 'pdf' ? 'Report Summary' : 'View PDF Document'}
              </button>
            )}
            <button type="button" onClick={handlePrint} className="btn btn-sm btn-outline-primary">
              <Printer size={15} /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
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

        <div className="modal-body" style={{ background: '#FFFFFF', padding: '24px' }}>
          {viewMode === 'pdf' && pdfBlobUrl ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '12.5px',
                  color: '#475569',
                }}
              >
                <span>
                  {hasAttachedPdf ? 'Lab Uploaded Report File: ' : 'Official Report File: '}
                  <strong>{report.reportFile || `${report.testName}.pdf`}</strong>
                </span>
                <span style={{ color: '#059669', fontWeight: 700 }}>
                  {report.patientName ? `Patient: ${report.patientName}` : ''}
                </span>
              </div>
              {isImageReport ? (
                <img
                  src={pdfBlobUrl}
                  alt={report.testName || 'Diagnostic Report'}
                  style={{
                    width: '100%',
                    maxHeight: '540px',
                    objectFit: 'contain',
                    border: '1px solid #CBD5E1',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFC',
                  }}
                />
              ) : (
                <iframe
                  src={pdfBlobUrl}
                  title={report.testName || 'Diagnostic Report PDF'}
                  style={{
                    width: '100%',
                    height: '520px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFC',
                  }}
                />
              )}
            </div>
          ) : (
            <>
              {/* Lab Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  paddingBottom: '20px',
                  borderBottom: '2px solid #00BFA5',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <Logo size="normal" showTagline={true} />
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                    {report.laboratory} • ISO 15189 / NABL Accredited
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0D47A1' }}>
                    Report Ref: {report.code}
                  </div>
                  <div style={{ fontSize: '13px', color: '#64748B' }}>Date: {report.date}</div>
                  <div style={{ fontSize: '12px', color: '#43A047', fontWeight: 600 }}>
                    Status: Verified &amp; Released
                  </div>
                </div>
              </div>

              {/* Test Meta */}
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
                    Test Name
                  </span>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B' }}>{report.testName}</div>
                </div>
                {report.patientName && (
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                      Patient
                    </span>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
                      {report.patientName} {report.patientId ? `(${report.patientId})` : ''}
                    </div>
                  </div>
                )}
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                    Pathologist / Physician
                  </span>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>{report.doctor}</div>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>
                    Overall Impression
                  </span>
                  <div>
                    <span
                      className={`badge ${
                        report.status === 'Normal' || report.status === 'Published' ? 'badge-green' : 'badge-warning'
                      }`}
                    >
                      {report.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Test Parameters Table */}
              <div style={{ padding: '20px 0' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', marginBottom: '12px' }}>
                  Test Biomarkers &amp; Quantitative Values
                </h4>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFF', borderBottom: '1.5px solid #CBD5E1', color: '#475569' }}>
                        <th style={{ padding: '10px 12px', fontWeight: 700 }}>Investigation Parameter</th>
                        <th style={{ padding: '10px 12px', fontWeight: 700 }}>Observed Value</th>
                        <th style={{ padding: '10px 12px', fontWeight: 700 }}>Units</th>
                        <th style={{ padding: '10px 12px', fontWeight: 700 }}>Biological Reference Interval</th>
                        <th style={{ padding: '10px 12px', fontWeight: 700 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.parameters.map((param, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '12px', fontWeight: 600, color: '#1E293B' }}>{param.parameter}</td>
                          <td style={{ padding: '12px', fontWeight: 700, color: param.status === 'Normal' ? '#0D47A1' : '#D97706' }}>
                            {param.value}
                          </td>
                          <td style={{ padding: '12px', color: '#64748B' }}>{param.unit}</td>
                          <td style={{ padding: '12px', color: '#64748B' }}>{param.normalRange}</td>
                          <td style={{ padding: '12px' }}>
                            <span className={`badge ${param.status === 'Normal' ? 'badge-green' : 'badge-warning'}`}>
                              {param.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Lab Notes */}
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: '#F8FAFF',
                  border: '1px solid #E2E8F0',
                }}
              >
                <strong style={{ fontSize: '13px', color: '#0D47A1' }}>Pathologist Clinical Note:</strong>
                <p style={{ fontSize: '13px', color: '#475569', marginTop: '4px', marginBottom: 0 }}>
                  {report.findingsSummary}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload} style={{ gap: '6px' }}>
            <Download size={16} /> Download Signed Report
          </button>
        </div>
      </div>
    </div>
  );
}
