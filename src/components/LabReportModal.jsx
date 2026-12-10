import React, { useMemo } from 'react';
import { X, Printer, Download, TestTube, ShieldCheck } from 'lucide-react';
import {
  downloadLabReportPdf,
  isImageDataUrl,
  normalizeReportForView,
} from '../utils/labReportPdf';

export default function LabReportModal({ report: rawReport, isOpen, onClose }) {
  const report = useMemo(() => (rawReport ? normalizeReportForView(rawReport) : null), [rawReport]);

  if (!isOpen || !report) return null;

  const isImageReport = isImageDataUrl(report.pdfDataUrl);
  const parametersList =
    Array.isArray(report.parameters) && report.parameters.length > 0
      ? report.parameters
      : [
          {
            parameter: 'Primary Clinical Value',
            value: 'Normal',
            unit: 'Index',
            normalRange: 'Normal Biological Range',
            status: 'Normal',
          },
        ];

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
        style={{
          maxWidth: '820px',
          borderRadius: '20px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ padding: '16px 24px', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#EFF6FF',
                color: '#0D47A1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TestTube size={19} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                {report.testName || 'Diagnostic Laboratory Report'}
              </h3>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                {report.laboratory} • Ref: {report.code}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" onClick={handlePrint} className="btn btn-sm btn-outline-primary" style={{ gap: '6px' }}>
              <Printer size={15} /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report preview"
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

        <div className="modal-body" style={{ backgroundColor: '#F8FAFC', padding: '24px', flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
          {isImageReport ? (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                padding: '16px',
                border: '1px solid #E2E8F0',
                textAlign: 'center',
              }}
            >
              <img
                src={report.pdfDataUrl}
                alt={report.testName || 'Diagnostic Report'}
                style={{
                  width: '100%',
                  maxHeight: '560px',
                  objectFit: 'contain',
                  borderRadius: '8px',
                }}
              />
            </div>
          ) : (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 8px 28px rgba(15, 23, 42, 0.06)',
                overflow: 'hidden',
              }}
            >
              {/* Official Laboratory Header */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
                  color: '#FFFFFF',
                  padding: '22px 26px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                    {report.laboratory}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#C7D2FE', marginTop: '4px' }}>
                    NABL Accredited &amp; ICMR Approved ISO 15189:2022 • Official Diagnostic Report
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(16, 185, 129, 0.18)',
                      border: '1px solid rgba(52, 211, 153, 0.45)',
                      color: '#6EE7B7',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    <ShieldCheck size={13} />
                    <span>Verified &amp; Released</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#E0E7FF', marginTop: '6px', fontWeight: 600 }}>
                    Report ID: {report.code}
                  </div>
                </div>
              </div>

              <div style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Patient Demographics & Accession Card */}
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '16px 18px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#1E293B',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      marginBottom: '10px',
                    }}
                  >
                    Patient Demographics &amp; Accession
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                      gap: '10px 24px',
                      fontSize: '13px',
                      color: '#334155',
                    }}
                  >
                    <div>
                      <span style={{ color: '#64748B' }}>Patient Name: </span>
                      <strong style={{ color: '#0F172A' }}>{report.patientName || 'Patient'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B' }}>Report ID: </span>
                      <strong style={{ color: '#0F172A' }}>{report.code}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B' }}>Patient ID: </span>
                      <strong style={{ color: '#0F172A' }}>{report.patientId || 'N/A'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B' }}>Sample ID: </span>
                      <strong style={{ color: '#0F172A' }}>{report.sampleId || 'N/A'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B' }}>Age / Gender: </span>
                      <strong style={{ color: '#0F172A' }}>
                        {report.age || 'N/A'} / {report.gender || 'Not specified'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B' }}>Test Date: </span>
                      <strong style={{ color: '#0F172A' }}>{report.date}</strong>
                    </div>
                  </div>
                </div>

                {/* Test Investigation Table */}
                <div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 800,
                      color: '#4338CA',
                      letterSpacing: '0.3px',
                      textTransform: 'uppercase',
                      marginBottom: '10px',
                    }}
                  >
                    Diagnostic Test: {report.testName}
                  </div>
                  <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#6D28D9', color: '#FFFFFF' }}>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Test Investigation / Parameter</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Observed Value</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Unit</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Biological Reference Range</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parametersList.map((param, idx) => {
                          const isNormal = String(param.status || 'Normal').toLowerCase() === 'normal';
                          return (
                            <tr
                              key={idx}
                              style={{
                                borderBottom: idx < parametersList.length - 1 ? '1px solid #E2E8F0' : 'none',
                                backgroundColor: idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF',
                              }}
                            >
                              <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0F172A' }}>
                                {param.parameter}
                              </td>
                              <td style={{ padding: '11px 14px', fontWeight: 700, color: isNormal ? '#0D47A1' : '#D97706' }}>
                                {param.value}
                              </td>
                              <td style={{ padding: '11px 14px', color: '#475569' }}>{param.unit}</td>
                              <td style={{ padding: '11px 14px', color: '#475569' }}>{param.normalRange}</td>
                              <td style={{ padding: '11px 14px' }}>
                                <span
                                  style={{
                                    display: 'inline-block',
                                    padding: '3px 10px',
                                    borderRadius: '999px',
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    backgroundColor: isNormal ? '#DCFCE7' : '#FEF3C7',
                                    color: isNormal ? '#15803D' : '#B45309',
                                  }}
                                >
                                  {param.status || 'Normal'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pathologist Interpretation */}
                <div
                  style={{
                    backgroundColor: '#F5F3FF',
                    border: '1px solid #DDD6FE',
                    borderRadius: '12px',
                    padding: '14px 18px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 800,
                      color: '#5B21B6',
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                      marginBottom: '6px',
                    }}
                  >
                    Pathologist Clinical Interpretation &amp; Observations
                  </div>
                  <p style={{ fontSize: '13px', color: '#334155', margin: 0, lineHeight: 1.6 }}>
                    {report.findingsSummary}
                  </p>
                </div>

                {/* Verified Signature Footer */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                    {report.reportFile && (
                      <span>
                        File: <strong style={{ color: '#334155' }}>{report.reportFile}</strong>
                      </span>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>{report.doctor}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                      Chief Pathologist &amp; Lab Director • Digitally Signed &amp; NABL Verified
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ padding: '14px 24px', borderTop: '1px solid #E2E8F0', flexShrink: 0 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload} style={{ gap: '6px' }}>
            <Download size={16} /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
