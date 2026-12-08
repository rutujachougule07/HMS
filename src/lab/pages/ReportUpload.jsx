import React, { useState, useEffect, useRef } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  FileUp,
  CheckCircle2,
  FileText,
  UploadCloud,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Download,
  Check,
  RefreshCw,
} from 'lucide-react';

export default function ReportUpload() {
  const { labProfile, processingTests, uploadReport } = useLab();
  const { lang } = useLanguage();
  const fileInputRef = useRef(null);
  const attachedFileRef = useRef(null);

  // Available tests for optional quick selection
  const completedTests = processingTests.filter(
    (p) =>
      p.currentStage === 'Testing Completed' ||
      p.currentStage === 'Report Pending' ||
      p.currentStage === 'Under Testing'
  );
  const allAvailableTests = completedTests.length > 0 ? completedTests : processingTests;

  // Selected test state
  const [selectedTestId, setSelectedTestId] = useState(allAvailableTests[0]?.id || '');
  const selectedTest = allAvailableTests.find((t) => t.id === selectedTestId) || allAvailableTests[0];

  // The 7 Core Required Fields
  const [patientName, setPatientName] = useState(selectedTest?.patientName || 'Harold Jenkins Sr.');
  const [patientId, setPatientId] = useState(selectedTest?.patientId || 'INO-PT-1004');
  const [testName, setTestName] = useState(selectedTest?.testName || 'Complete Blood Count (CBC with ESR)');
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportFileName, setReportFileName] = useState('');
  const [reportFileSize, setReportFileSize] = useState('');
  const [hasPdfAttached, setHasPdfAttached] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [persistentPdfDataUrl, setPersistentPdfDataUrl] = useState(null);
  const [generatedPdfDoc, setGeneratedPdfDoc] = useState(null);
  const [doctorTechnicianName, setDoctorTechnicianName] = useState(
    selectedTest?.doctorInCharge || selectedTest?.technicianName || labProfile.ownerName || 'Dr. Arvind Deshmukh, MD Pathologist'
  );
  const [reportStatus, setReportStatus] = useState('Pending Verification'); // 'Pending Verification' | 'Verified & Ready' | 'Published & Live in App'

  // Verification & Clinical findings
  const [findingsSummary, setFindingsSummary] = useState(
    'All analytical parameters evaluated in accordance with NABL ISO 15189 reference limits. Values are clinically validated and approved for patient release.'
  );
  const [isVerifiedByDoctor, setIsVerifiedByDoctor] = useState(true);
  const [publishedReport, setPublishedReport] = useState(null);

  // Sync form when test dropdown changes
  const handleSelectTest = (testId) => {
    setSelectedTestId(testId);
    const t = allAvailableTests.find((x) => x.id === testId);
    if (t) {
      setPatientName(t.patientName || '');
      setPatientId(t.patientId || '');
      setTestName(t.testName || '');
      setDoctorTechnicianName(t.doctorInCharge || t.technicianName || labProfile.ownerName || 'Dr. Arvind Deshmukh, MD Pathologist');
      setTestDate(new Date().toISOString().split('T')[0]);
      setReportFileName('');
      setReportFileSize('');
      setHasPdfAttached(false);
      setPdfPreviewUrl(null);
      setPersistentPdfDataUrl(null);
      attachedFileRef.current = null;
      setGeneratedPdfDoc(null);
      setReportStatus('Pending Verification');
      setPublishedReport(null);
    }
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        resolve(typeof ev.target?.result === 'string' ? ev.target.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  // Handle local PDF (or image) file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const lower = file.name.toLowerCase();
      const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower);
      if (!isPdf && !isImage) {
        alert(lang === 'mr' ? 'कृपया वैध PDF किंवा Image फाईल निवडा.' : 'Please select a valid PDF or image file.');
        return;
      }
      attachedFileRef.current = file;
      setReportFileName(file.name);
      setReportFileSize(`${Math.max(1, Math.round(file.size / 1024))} KB`);
      setHasPdfAttached(true);
      const url = URL.createObjectURL(file);
      setPdfPreviewUrl(url);
      setGeneratedPdfDoc(null);

      // Persist file as base64 data URL so Patient Dashboard & Lab Portal can view & download it
      const dataUrl = await readFileAsDataUrl(file);
      if (dataUrl) {
        setPersistentPdfDataUrl(dataUrl);
      }

      if (isVerifiedByDoctor) {
        setReportStatus('Verified & Ready');
      }
    }
  };

  // Auto-generate official signed diagnostic PDF via jsPDF
  const handleGenerateOfficialPdf = () => {
    const t = selectedTest;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Top Header Banner
    doc.setFillColor(30, 27, 75);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text((labProfile.name || 'APEX NABL DIAGNOSTIC & PATHOLOGY LABORATORIES').toUpperCase(), 14, 11);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(221, 214, 254);
    doc.text(`${labProfile.address || ''}, ${labProfile.city || ''} • Tel: ${labProfile.contact || ''}`, 14, 17);
    doc.text(`Accreditation: ${labProfile.accreditation || 'NABL Accredited & ICMR Approved ISO 15189:2022'} • License: ${labProfile.registrationNumber || ''}`, 14, 22);

    // Patient Demographics Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, 34, 182, 34, 2, 2, 'FD');

    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('PATIENT DEMOGRAPHICS & CLINICAL ACCESSION:', 18, 41);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);
    doc.text(`Patient Name: ${patientName}`, 18, 48);
    doc.text(`Patient ID: ${patientId}`, 18, 54);
    doc.text(`Sample ID: ${t?.sampleId || 'SMP-2026-NABL-01'}`, 18, 60);

    doc.text(`Test Name: ${testName}`, 115, 48);
    doc.text(`Test Date: ${testDate}`, 115, 54);
    doc.text(`Doctor / Lab In-Charge: ${doctorTechnicianName}`, 115, 60);

    // Test Title
    doc.setTextColor(109, 40, 217);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(`DIAGNOSTIC TEST REPORT: ${testName.toUpperCase()}`, 14, 76);

    // Parameter Table
    const tableBody = t?.resultsDraft && Object.keys(t.resultsDraft).length > 0
      ? Object.entries(t.resultsDraft).map(([key, val]) => [key, String(val), 'Index / Units', 'Biological Reference Interval', 'Normal'])
      : [
          ['Primary Clinical Diagnostic Parameter', 'Verified Normal', 'Index', 'Normal Biological Range', 'Normal'],
          ['Automated Clinical Analyzer Reading', 'Within Calibrated Limits', 'Score', 'Standard Quality Control', 'Normal'],
          ['Pathological Microscopic Evaluation', 'No significant abnormality', 'Microscopy', 'Clear / Negative', 'Normal'],
        ];

    autoTable(doc, {
      startY: 81,
      head: [['Test Parameter', 'Observed Value', 'Unit', 'Reference Interval', 'Status']],
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [249, 250, 251] },
      margin: { left: 14, right: 14 },
      styles: { fontSize: 8.5, cellPadding: 3.5 },
    });

    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 155;

    // Findings
    doc.setTextColor(30, 27, 75);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('PATHOLOGIST FINDINGS & CLINICAL IMPRESSION:', 14, finalY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);
    doc.setFontSize(8.5);
    doc.text(findingsSummary, 14, finalY + 6, { maxWidth: 182 });

    // Signatures
    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Digitally Signed & Certified By:', 14, finalY + 24);

    doc.setTextColor(109, 40, 217);
    doc.text(doctorTechnicianName, 14, finalY + 30);

    doc.setTextColor(107, 114, 128);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(
      `Official NABL Accredited Diagnostic Center • Instant Report Synchronization with INOCARE Patient Android App`,
      14,
      finalY + 36
    );

    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const dataUri = doc.output('datauristring');
    const generatedName = `${testName.replace(/[^a-zA-Z0-9]/g, '-')}_Report_${patientId}.pdf`;

    setGeneratedPdfDoc(doc);
    setPdfPreviewUrl(pdfUrl);
    setPersistentPdfDataUrl(dataUri);
    setReportFileName(generatedName);
    setReportFileSize(`${Math.round(pdfBlob.size / 1024)} KB`);
    setHasPdfAttached(true);
    if (isVerifiedByDoctor) {
      setReportStatus('Verified & Ready');
    }
  };

  // Toggle verification
  const handleToggleVerification = (checked) => {
    setIsVerifiedByDoctor(checked);
    if (checked) {
      setReportStatus(hasPdfAttached ? 'Verified & Ready' : 'Pending Verification');
    } else {
      setReportStatus('Pending Verification');
    }
  };

  // Publish report to Patient App & Lab Archive
  const handlePublishReport = async (e) => {
    if (e) e.preventDefault();

    if (!hasPdfAttached) {
      alert(lang === 'mr' ? 'कृपया आधी रिपोर्ट PDF फाईल जोडणी करा (Upload किंवा Auto-Generate करा).' : 'Please attach a report PDF file first.');
      return;
    }

    if (!isVerifiedByDoctor) {
      alert(lang === 'mr' ? 'कृपया रिपोर्ट प्रसिद्ध करण्यापूर्वी पडताळणी (Verify) पूर्ण करा.' : 'Please verify and certify the report before publishing.');
      return;
    }

    let finalDataUrl = persistentPdfDataUrl;
    if (!finalDataUrl && attachedFileRef.current) {
      finalDataUrl = await readFileAsDataUrl(attachedFileRef.current);
      if (finalDataUrl) setPersistentPdfDataUrl(finalDataUrl);
    }

    const created = uploadReport({
      bookingId: selectedTest?.bookingId,
      sampleId: selectedTest?.sampleId || `SMP-2026-${Math.floor(100 + Math.random() * 900)}`,
      patientName,
      patientId,
      testName,
      testDate,
      doctorTechnician: doctorTechnicianName,
      reportFile: reportFileName || `${testName.replace(/[^a-zA-Z0-9]/g, '-')}-SignedReport.pdf`,
      fileSize: reportFileSize || '640 KB',
      pdfDataUrl: finalDataUrl || pdfPreviewUrl,
      laboratory: labProfile.name,
      labId: labProfile.id,
      findingsSummary,
      status: 'Published',
    });

    setPublishedReport(created);
    setReportStatus('Published & Live in App');
  };

  // Download PDF
  const handleDownloadAttachedPdf = () => {
    if (generatedPdfDoc) {
      generatedPdfDoc.save(reportFileName || 'Diagnostic_Report.pdf');
    } else if (pdfPreviewUrl) {
      const a = document.createElement('a');
      a.href = pdfPreviewUrl;
      a.download = reportFileName || 'Diagnostic_Report.pdf';
      a.click();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '20px 24px',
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
              MODULE 8
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '८. रिपोर्ट अपलोड व प्रकाशन (Report Upload)' : '8. Diagnostic Report Upload & Publishing'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0', fontWeight: 500 }}>
            {lang === 'mr'
              ? 'या Module मध्ये पूर्ण झालेल्या टेस्टचे Reports Upload केले जातील.'
              : 'In this module, reports of completed tests will be uploaded, verified, and published to the patient Android app.'}
          </p>
        </div>
      </div>

      {/* Published to Android App Success Banner */}
      {publishedReport && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '2px solid #34D399',
            borderRadius: '16px',
            padding: '20px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: '0 4px 16px rgba(5, 150, 105, 0.1)',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                backgroundColor: '#D1FAE5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Smartphone size={26} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, backgroundColor: '#059669', color: '#FFFFFF', padding: '2px 8px', borderRadius: '6px' }}>
                  PUBLISHED
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#065F46', margin: 0 }}>
                  {lang === 'mr' ? 'रिपोर्ट Patient च्या Android App मध्ये उपलब्ध झाला!' : 'Report is now Live on Patient Android App!'}
                </h3>
              </div>
              <div style={{ fontSize: '12.5px', color: '#047857', marginTop: '4px' }}>
                Patient: <strong>{publishedReport.patientName}</strong> ({publishedReport.patientId}) • Test: <strong>{publishedReport.testName}</strong> • Report ID: <strong>{publishedReport.id}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleDownloadAttachedPdf}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 16px',
                backgroundColor: '#7C3AED',
                color: '#FFFFFF',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Download size={15} />
              <span>{lang === 'mr' ? 'PDF डाउनलोड करा' : 'Download PDF Report'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPublishedReport(null);
                setHasPdfAttached(false);
                setReportFileName('');
                setReportStatus('Pending Verification');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 16px',
                backgroundColor: '#FFFFFF',
                color: '#065F46',
                border: '1px solid #A7F3D0',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} />
              <span>{lang === 'mr' ? 'पुढील रिपोर्ट अपलोड करा' : 'Upload Another Report'}</span>
            </button>
          </div>
        </div>
      )}

      {/* The 7 Core Fields Report Upload Form */}
      <form
        onSubmit={handlePublishReport}
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1.5px solid #E5E7EB',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '22px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
          {/* Form Top Row: Optional Quick Test Picker & Bullet 7 Report Status */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F3F4F6', paddingBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ flex: 1, minWidth: '260px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#6B7280', marginBottom: '6px' }}>
                {lang === 'mr' ? 'पूर्ण झालेली टेस्ट निवडा (Optional Auto-Fill):' : 'Select Completed Test to Auto-Fill:'}
              </label>
              <select
                value={selectedTestId}
                onChange={(e) => handleSelectTest(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#F8FAFC',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#1E293B',
                  outline: 'none',
                }}
              >
                {allAvailableTests.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.testName} — {t.patientName} ({t.patientId}) [{t.currentStage}]
                  </option>
                ))}
              </select>
            </div>

            {/* Bullet 7: Report Status Badge */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#6B7280', marginBottom: '6px' }}>
                • Report Status:
              </label>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '12px',
                  fontWeight: 800,
                  padding: '7px 14px',
                  borderRadius: '8px',
                  backgroundColor:
                    reportStatus === 'Published & Live in App'
                      ? '#ECFDF5'
                      : reportStatus === 'Verified & Ready'
                      ? '#EFF6FF'
                      : '#EDE9FE',
                  color:
                    reportStatus === 'Published & Live in App'
                      ? '#059669'
                      : reportStatus === 'Verified & Ready'
                      ? '#1D4ED8'
                      : '#7C3AED',
                  border:
                    reportStatus === 'Published & Live in App'
                      ? '1px solid #A7F3D0'
                      : reportStatus === 'Verified & Ready'
                      ? '1px solid #BFDBFE'
                      : '1px solid #DDD6FE',
                }}
              >
                {reportStatus}
              </span>
            </div>
          </div>

          {/* Bullets 1 & 2: Patient Name & Patient ID */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {/* Bullet 1: Patient Name */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: '#374151', marginBottom: '6px' }}>
                • Patient Name (रुग्णाचे नाव) *
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Full Patient Name"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  fontWeight: 600,
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Bullet 2: Patient ID */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: '#374151', marginBottom: '6px' }}>
                • Patient ID (रुग्ण आयडी) *
              </label>
              <input
                type="text"
                required
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="e.g. INO-PT-1004"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Bullets 3 & 4: Test Name & Test Date */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {/* Bullet 3: Test Name */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: '#374151', marginBottom: '6px' }}>
                • Test Name (टेस्टचे नाव) *
              </label>
              <input
                type="text"
                required
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="Diagnostic Test Name"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  fontWeight: 600,
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Bullet 4: Test Date */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: '#374151', marginBottom: '6px' }}>
                • Test Date (टेस्टची तारीख) *
              </label>
              <input
                type="date"
                required
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #D1D5DB',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Bullet 5: Report File (PDF) */}
          <div style={{ backgroundColor: '#F8FAFC', padding: '18px', borderRadius: '12px', border: '1.5px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                • Report File (PDF) *
              </label>

              <button
                type="button"
                onClick={handleGenerateOfficialPdf}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: '#EDE9FE',
                  color: '#C2410C',
                  border: '1px solid #DDD6FE',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Sparkles size={13} />
                <span>ऑटो-जनरेट NABL PDF</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />

            {hasPdfAttached ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #10B981',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px' }}>
                    PDF
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#111827' }}>
                      {reportFileName}
                    </div>
                    <div style={{ fontSize: '11px', color: '#059669', fontWeight: 700, marginTop: '2px' }}>
                      ✓ PDF Attached ({reportFileSize}) • Ready to Publish
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleDownloadAttachedPdf}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#F3F4F6',
                      color: '#374151',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Download size={13} />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#FFFFFF',
                      color: '#7C3AED',
                      borderRadius: '6px',
                      border: '1px solid #DDD6FE',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Change File
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed #DDD6FE',
                  borderRadius: '10px',
                  padding: '20px',
                  textAlign: 'center',
                  backgroundColor: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#EDE9FE', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px auto' }}>
                  <UploadCloud size={20} />
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                  Click to Browse or Drag & Drop Signed Diagnostic PDF Report
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  Standard NABL PDF format (Max 15MB). Or click 'ऑटो-जनरेट NABL PDF' above.
                </div>
              </div>
            )}
          </div>

          {/* Bullet 6: Doctor / Lab Technician Name & Verification */}
          <div style={{ backgroundColor: '#F5F3FF', padding: '18px', borderRadius: '12px', border: '1.5px solid #DDD6FE' }}>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: '#1E1B4B', marginBottom: '8px' }}>
              • Doctor / Lab Technician Name *
            </label>
            <input
              type="text"
              required
              value={doctorTechnicianName}
              onChange={(e) => setDoctorTechnicianName(e.target.value)}
              placeholder="Doctor or Pathologist Name"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #C4B5FD',
                backgroundColor: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                boxSizing: 'border-box',
                marginBottom: '12px',
              }}
            />

            {/* Findings Summary */}
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#4B5563', marginBottom: '4px' }}>
              Clinical Findings & Pathologist Impression Summary:
            </label>
            <textarea
              rows={2}
              value={findingsSummary}
              onChange={(e) => setFindingsSummary(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #C4B5FD',
                backgroundColor: '#FFFFFF',
                fontSize: '12.5px',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                marginBottom: '12px',
              }}
            />

            {/* Verify Checkbox */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '12px', color: '#1E1B4B', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={isVerifiedByDoctor}
                onChange={(e) => handleToggleVerification(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#7C3AED', marginTop: '2px', cursor: 'pointer' }}
              />
              <span>
                I, <strong>{doctorTechnicianName}</strong>, verify and approve this diagnostic report. The clinical findings are authorized to be published to the patient app.
              </span>
            </label>
          </div>

          {/* Action Button: Publish to Android App */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
            <button
              type="submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                color: '#FFFFFF',
                padding: '12px 28px',
                borderRadius: '10px',
                border: 'none',
                fontSize: '13.5px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)',
              }}
            >
              <Smartphone size={18} />
              <span>Publish</span>
            </button>
          </div>
        </form>
    </div>
  );
}
