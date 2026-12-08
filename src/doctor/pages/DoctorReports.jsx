import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  FileBarChart,
  Search,
  Calendar,
  User,
  Activity,
  CheckCircle2,
  AlertCircle,
  FileText,
  Eye,
  Plus,
  MessageSquare,
  Sparkles,
  X,
  Save,
} from 'lucide-react';

export default function DoctorReports() {
  const { reports, addReportNote, patients } = useDoctor();
  const { lang } = useLanguage();
  const location = useLocation();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const categories = [
    { id: 'all', label: 'All Reports' },
    { id: 'Blood Test', label: 'Blood Tests' },
    { id: 'ECG', label: '12-Lead ECG' },
    { id: '2D Echocardiogram', label: '2D Echo' },
    { id: 'X-Ray', label: 'Chest X-Ray' },
  ];

  const filteredReports = reports.filter((rep) => {
    if (activeCategory !== 'all' && rep.type !== activeCategory) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        rep.title?.toLowerCase().includes(q) ||
        rep.patientName?.toLowerCase().includes(q) ||
        rep.patientId?.toLowerCase().includes(q) ||
        rep.type?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenNoteModal = (report) => {
    setSelectedReport(report);
    setNoteText(report.doctorNotes || '');
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!selectedReport) return;
    addReportNote(selectedReport.id, noteText);
    setSelectedReport({ ...selectedReport, doctorNotes: noteText });
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '24px',
          padding: '28px 32px',
          border: '1.5px solid #E2E8F0',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#F5F3FF', color: '#7C3AED', fontSize: '11px', fontWeight: 800, marginBottom: '8px' }}>
            <FileBarChart size={13} color="#7C3AED" />
            <span>CLINICAL DIAGNOSTICS &amp; LAB ARCHIVE</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Report Management
          </h1>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748B', maxWidth: '680px' }}>
            Review blood chemistry, 12-lead ECG strips, 2D Echocardiograms, and radiology imaging to formulate precision treatment protocols.
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '300px' }}>
          <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          <input
            type="text"
            placeholder="Search report, patient, or test..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: '12px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      {/* Categories Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              style={{
                padding: '8px 18px',
                borderRadius: '10px',
                border: isActive ? '1.5px solid #059669' : '1px solid #E2E8F0',
                backgroundColor: isActive ? '#ECFDF5' : '#FFFFFF',
                color: isActive ? '#065F46' : '#475569',
                fontSize: '12.5px',
                fontWeight: isActive ? 800 : 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Reports Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))', gap: '20px' }}>
        {filteredReports.map((rep) => (
          <div
            key={rep.id}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              padding: '24px',
              border: '1.5px solid #E2E8F0',
              boxShadow: '0 4px 18px rgba(15, 23, 42, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      backgroundColor: '#EEF2FF',
                      color: '#4338CA',
                    }}
                  >
                    {rep.type}
                  </span>
                  <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '6px 0 2px 0' }}>
                    {rep.title}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Patient: <strong style={{ color: '#0F172A' }}>{rep.patientName}</strong> ({rep.patientId})
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>{rep.testDate}</div>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>{rep.laboratory}</span>
                </div>
              </div>

              {/* Summary */}
              <div style={{ padding: '10px 14px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12.5px', color: '#334155', lineHeight: 1.5, marginBottom: '12px' }}>
                <strong>Key Findings: </strong>
                <span>{rep.summary}</span>
              </div>

              {/* Parameters Breakdown */}
              {rep.parameters && rep.parameters.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Parameters Evaluated:
                  </span>
                  {rep.parameters.slice(0, 4).map((p, pIdx) => {
                    const isBorderline = p.status?.includes('Borderline');
                    const isAbnormal = p.status?.includes('Abnormal') || p.status?.includes('High');
                    return (
                      <div
                        key={pIdx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '12px',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          backgroundColor: isBorderline ? '#FFFBEB' : '#F8FAFC',
                          border: isBorderline ? '1px solid #FDE68A' : '1px solid #F1F5F9',
                        }}
                      >
                        <span style={{ fontWeight: 600, color: '#0F172A' }}>{p.name}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ color: isBorderline ? '#D97706' : '#059669' }}>{p.result}</strong>
                          <span style={{ fontSize: '10.5px', color: '#94A3B8' }}>({p.normalRange})</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Doctor's Notes */}
              {rep.doctorNotes && (
                <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', fontSize: '12px', color: '#065F46' }}>
                  <strong>Doctor Clinical Evaluation:</strong> {rep.doctorNotes}
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', paddingTop: '10px', borderTop: '1px solid #F1F5F9' }}>
              <button
                type="button"
                onClick={() => handleOpenNoteModal(rep)}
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
                <MessageSquare size={14} color="#059669" />
                <span>{rep.doctorNotes ? 'Edit Clinical Note' : 'Add Clinical Note'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Clinical Note Modal */}
      {selectedReport && (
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', maxWidth: '520px', width: '100%', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                Clinical Note: {selectedReport.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            {noteSaved && (
              <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#ECFDF5', color: '#065F46', fontSize: '12px', fontWeight: 700, marginBottom: '10px' }}>
                ✓ Clinical note saved to diagnostic report!
              </div>
            )}

            <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  Doctor's Clinical Interpretation &amp; Treatment Directives
                </label>
                <textarea
                  rows={4}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Enter medical observations, treatment modifications, or follow-up tests requested..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', backgroundColor: '#F1F5F9', border: 'none', color: '#475569', fontWeight: 700, cursor: 'pointer' }}
                >
                  Close
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '8px', backgroundColor: '#059669', border: 'none', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Save size={14} />
                  <span>Save Note</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
