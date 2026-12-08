import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Microscope,
  CheckCircle2,
  Clock,
  ArrowRight,
  TestTube,
  FileClock,
  FileCheck2,
  Edit3,
  X,
  Play,
  FlaskConical,
  Barcode,
  Sparkles,
} from 'lucide-react';

export default function TestProcessing() {
  const { processingTests, updateProcessingStage, PROCESSING_STAGES } = useLab();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [activeStageFilter, setActiveStageFilter] = useState('All');
  const [selectedProc, setSelectedProc] = useState(null);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [observations, setObservations] = useState('');
  const [resultsParamText, setResultsParamText] = useState('');

  const filteredTests = processingTests.filter((p) =>
    activeStageFilter === 'All' ? true : p.currentStage === activeStageFilter
  );

  const getStageColor = (stage) => {
    switch (stage) {
      case 'Sample Collected':
        return { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' };
      case 'Processing Started':
        return { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' };
      case 'Under Testing':
        return { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE' };
      case 'Testing Completed':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Report Pending':
        return { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' };
      case 'Report Uploaded':
        return { bg: '#EEF2FF', text: '#4338CA', border: '#C7D2FE' };
      default:
        return { bg: '#F3F4F6', text: '#374151', border: '#E5E7EB' };
    }
  };

  const handleAdvance = (proc) => {
    const currentIndex = PROCESSING_STAGES.indexOf(proc.currentStage);
    if (currentIndex < PROCESSING_STAGES.length - 1) {
      const nextStage = PROCESSING_STAGES[currentIndex + 1];
      updateProcessingStage(proc.id, nextStage);
    }
  };

  const handleOpenResultModal = (proc) => {
    setSelectedProc(proc);
    setObservations(proc.observations || '');
    setResultsParamText(
      Object.entries(proc.resultsDraft || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')
    );
    setResultModalOpen(true);
  };

  const handleSaveResultModal = (e) => {
    e.preventDefault();
    if (!selectedProc) return;

    const draftMap = {};
    resultsParamText.split('\n').forEach((line) => {
      const [key, val] = line.split(':');
      if (key && val) {
        draftMap[key.trim()] = val.trim();
      }
    });

    updateProcessingStage(selectedProc.id, selectedProc.currentStage, observations, draftMap);
    setResultModalOpen(false);
    setSelectedProc(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '22px 24px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#C2410C',
                backgroundColor: '#EDE9FE',
                border: '1px solid #DDD6FE',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 7
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '७. टेस्ट प्रोसेसिंग पाइपलाइन (Test Processing)' : '7. Laboratory Testing Pipeline & Stages'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'सॅम्पल ते रिपोर्ट अपलोड दरम्यानच्या ६ अधिकृत टप्प्यांमधील टेस्टिंग प्रगती आणि निकाल नोंदणी.'
              : 'Interactive 6-stage clinical laboratory testing workflow from specimen receipt to final result entry.'}
          </p>
        </div>

        <Link
          to="/lab/report-upload"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            textDecoration: 'none',
            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
          }}
        >
          <span>Proceed to Report Upload (Module 8) →</span>
        </Link>
      </div>

      {/* 6-Stage Visual Stepper Pipeline Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '18px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#374151' }}>
          Official 6-Stage Testing Flow:
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '8px',
          }}
        >
          {PROCESSING_STAGES.map((stg, idx) => {
            const count = processingTests.filter((p) => p.currentStage === stg).length;
            const isFilterActive = activeStageFilter === stg;
            const style = getStageColor(stg);

            return (
              <button
                key={stg}
                onClick={() => setActiveStageFilter(isFilterActive ? 'All' : stg)}
                style={{
                  backgroundColor: isFilterActive ? style.bg : '#F9FAFB',
                  border: isFilterActive ? `2px solid ${style.text}` : '1px solid #E5E7EB',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#6B7280' }}>
                    Stage {idx + 1}
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      backgroundColor: style.bg,
                      color: style.text,
                      padding: '1px 6px',
                      borderRadius: '999px',
                    }}
                  >
                    {count}
                  </span>
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1F2937', lineHeight: 1.2 }}>
                  {stg}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tests in Pipeline Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: '18px',
        }}
      >
        {filteredTests.map((proc) => {
          const currentStageIndex = PROCESSING_STAGES.indexOf(proc.currentStage);
          const style = getStageColor(proc.currentStage);
          const isFinalStage = currentStageIndex === PROCESSING_STAGES.length - 1;
          const nextStageName = !isFinalStage ? PROCESSING_STAGES[currentStageIndex + 1] : null;

          return (
            <div
              key={proc.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1.5px solid #E5E7EB',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
              }}
            >
              <div>
                {/* Header: Sample Barcode & Current Stage Badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Barcode size={16} color="#7C3AED" />
                    <code style={{ fontSize: '12.5px', fontWeight: 800, color: '#C2410C' }}>
                      {proc.sampleId}
                    </code>
                  </div>

                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      backgroundColor: style.bg,
                      color: style.text,
                      border: `1px solid ${style.border}`,
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    {proc.currentStage}
                  </span>
                </div>

                {/* Patient and Test Title */}
                <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#111827', margin: '0 0 2px 0' }}>
                  {proc.testName}
                </h3>
                <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '12px' }}>
                  Patient: <strong style={{ color: '#1F2937' }}>{proc.patientName}</strong> ({proc.patientId})
                </div>

                {/* Progress Bar of the 6 stages */}
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: '#6B7280', marginBottom: '4px' }}>
                    <span>Progress: Stage {currentStageIndex + 1} of 6</span>
                    <span>{Math.round(((currentStageIndex + 1) / 6) * 100)}%</span>
                  </div>
                  <div style={{ height: '6px', width: '100%', backgroundColor: '#F3F4F6', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${((currentStageIndex + 1) / 6) * 100}%`,
                        backgroundColor: '#7C3AED',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                </div>

                {/* Equipment & Technician Meta */}
                <div
                  style={{
                    backgroundColor: '#F9FAFB',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    fontSize: '11.5px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    marginBottom: '14px',
                  }}
                >
                  <div style={{ color: '#374151' }}>
                    Analyzer: <strong>{proc.analyzer}</strong>
                  </div>
                  <div style={{ color: '#4B5563' }}>
                    Technician: {proc.technicianName} • Doctor: {proc.doctorInCharge}
                  </div>
                  <div style={{ color: '#6B7280', fontSize: '11px' }}>
                    Started: {proc.startedAt} • ETA: {proc.estimatedReady}
                  </div>
                </div>

                {/* Technician Observations & Result draft */}
                {proc.observations && (
                  <div style={{ fontSize: '12px', color: '#4B5563', marginBottom: '10px', fontStyle: 'italic' }}>
                    "{proc.observations}"
                  </div>
                )}

                {Object.keys(proc.resultsDraft || {}).length > 0 && (
                  <div
                    style={{
                      backgroundColor: '#ECFDF5',
                      border: '1px solid #A7F3D0',
                      borderRadius: '8px',
                      padding: '8px 10px',
                      fontSize: '11.5px',
                      color: '#065F46',
                      marginBottom: '14px',
                    }}
                  >
                    <strong>Observed Result Values:</strong>
                    <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {Object.entries(proc.resultsDraft).map(([k, v]) => (
                        <div key={k}>• {k}: <strong>{v}</strong></div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px solid #F3F4F6',
                  gap: '8px',
                }}
              >
                <button
                  onClick={() => handleOpenResultModal(proc)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#F3F4F6',
                    border: '1px solid #D1D5DB',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Edit3 size={13} />
                  <span>Enter Results</span>
                </button>

                {!isFinalStage ? (
                  <button
                    onClick={() => handleAdvance(proc)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#7C3AED',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(124, 58, 237, 0.25)',
                    }}
                  >
                    <span>Advance to: {nextStageName}</span>
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <Link
                    to="/lab/reports"
                    style={{
                      padding: '7px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#ECFDF5',
                      color: '#059669',
                      border: '1px solid #A7F3D0',
                      fontSize: '12px',
                      fontWeight: 700,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <CheckCircle2 size={13} />
                    View Uploaded Report
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Enter Result Modal */}
      {resultModalOpen && selectedProc && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 60,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '540px',
              width: '100%',
              padding: '24px 26px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Microscope size={20} color="#7C3AED" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Enter Analyzer Findings & Result Values
                </h3>
              </div>
              <button
                onClick={() => setResultModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: '#F9FAFB', padding: '12px', borderRadius: '10px', marginBottom: '14px', fontSize: '12.5px' }}>
              <div>Test: <strong>{selectedProc.testName}</strong></div>
              <div>Patient: <strong>{selectedProc.patientName}</strong> ({selectedProc.patientId}) • Sample: <code style={{ color: '#7C3AED' }}>{selectedProc.sampleId}</code></div>
            </div>

            <form onSubmit={handleSaveResultModal} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Observed Clinical Values (One per line as "Parameter: Value"):
                </label>
                <textarea
                  rows={4}
                  value={resultsParamText}
                  onChange={(e) => setResultsParamText(e.target.value)}
                  placeholder="Hemoglobin: 14.2 g/dL&#10;Total WBC Count: 7,400 /mcL&#10;Platelet Count: 2.8 Lakhs/mcL"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box', fontFamily: 'monospace' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Technician Observations / Pathologist Comments:
                </label>
                <textarea
                  rows={2}
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Sample morphology normal. No atypical cells detected."
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px', boxSizing: 'border-box', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setResultModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#7C3AED', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Results
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
