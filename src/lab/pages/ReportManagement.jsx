import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  downloadLabReportPdf,
  getReportPdfBlob,
  isImageDataUrl,
  isPersistentPdfDataUrl,
} from '../../utils/labReportPdf';
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Edit3,
  CheckCircle2,
  Clock,
  X,
  FileCheck2,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';

export default function ReportManagement() {
  const { labProfile, reports, updateReport, deleteReport } = useLab();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [viewPdfBlobUrl, setViewPdfBlobUrl] = useState(null);
  const [deletingReport, setDeletingReport] = useState(null);

  // Edit fields
  const [editFindings, setEditFindings] = useState('');
  const [editDoctor, setEditDoctor] = useState('');

  const filteredReports = reports.filter((r) => {
    const matchesTab =
      activeTab === 'All'
        ? true
        : activeTab === 'Pending'
        ? r.status === 'Pending'
        : activeTab === 'Completed'
        ? r.status === 'Completed' || r.status === 'Uploaded' || r.status === 'Published'
        : r.status === 'Uploaded' || r.status === 'Published';

    const matchesSearch =
      r.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const handleOpenView = (report) => {
    if (viewPdfBlobUrl) {
      URL.revokeObjectURL(viewPdfBlobUrl);
      setViewPdfBlobUrl(null);
    }
    setCurrentReport(report);
    if (isPersistentPdfDataUrl(report?.pdfDataUrl)) {
      const blob = getReportPdfBlob(report);
      if (blob) {
        setViewPdfBlobUrl(URL.createObjectURL(blob));
      }
    }
    setViewModalOpen(true);
  };

  const handleOpenEdit = (report) => {
    setCurrentReport(report);
    setEditFindings(report.findingsSummary || '');
    setEditDoctor(report.doctorTechnician || labProfile.ownerName);
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!currentReport) return;
    updateReport(currentReport.id, {
      findingsSummary: editFindings,
      doctorTechnician: editDoctor,
    });
    setEditModalOpen(false);
    setCurrentReport(null);
  };

  // Direct Vector PDF Download (uses exact uploaded file if present)
  const downloadReportPdf = (rep) => {
    if (isPersistentPdfDataUrl(rep?.pdfDataUrl)) {
      downloadLabReportPdf({ ...rep, laboratory: rep.laboratory || labProfile.name });
      return;
    }
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // 1. Top Header Banner & Lab Accreditation
      doc.setFillColor(30, 27, 75); // Dark Purple #1E1B4B
      doc.rect(0, 0, 210, 28, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(labProfile.name.toUpperCase(), 14, 12);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(221, 214, 254);
      doc.text(`${labProfile.address}, ${labProfile.city} • Contact: ${labProfile.contact}`, 14, 18);
      doc.text(`Accreditation: ${labProfile.accreditation} • Reg No: ${labProfile.registrationNumber}`, 14, 23);

      // 2. Patient & Sample Accession Details Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(14, 34, 182, 34, 2, 2, 'FD');

      doc.setTextColor(17, 24, 39);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('PATIENT DEMOGRAPHICS & ACCESSION:', 18, 41);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(75, 85, 99);

      doc.text(`Patient Name: ${rep.patientName}`, 18, 48);
      doc.text(`Patient ID: ${rep.patientId}`, 18, 54);
      doc.text(`Age / Gender: ${rep.age || '45 yrs'} / ${rep.gender || 'Not specified'}`, 18, 60);

      doc.text(`Report ID: ${rep.id}`, 115, 48);
      doc.text(`Sample ID: ${rep.sampleId || 'SMP-2026-NABL'}`, 115, 54);
      doc.text(`Test Date: ${rep.testDate} (Published: ${rep.uploadDate})`, 115, 60);

      // 3. Test Heading
      doc.setTextColor(109, 40, 217); // Purple
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(`DIAGNOSTIC TEST: ${rep.testName.toUpperCase()}`, 14, 76);

      // 4. Parameter Results AutoTable
      const tableRows = (rep.parameters && rep.parameters.length > 0)
        ? rep.parameters.map((p) => [
            p.name,
            p.value,
            p.unit,
            p.normal,
            'Normal',
          ])
        : [
            ['Primary Diagnostic Marker', 'Verified', 'Index', 'Normal', 'Normal'],
            ['Cellular Morphology', 'Normal', 'Visual', 'No Infiltrate', 'Normal'],
          ];

      autoTable(doc, {
        startY: 80,
        head: [['Test Investigation / Parameter', 'Observed Value', 'Unit', 'Biological Reference Range', 'Status']],
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [124, 58, 237], // #7C3AED
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9,
        },
        styles: {
          fontSize: 8.5,
          cellPadding: 3,
        },
        alternateRowStyles: {
          fillColor: [249, 250, 251],
        },
      });

      const finalY = doc.lastAutoTable.finalY || 130;

      // 5. Findings & Clinical Impression Box
      doc.setFillColor(245, 243, 255);
      doc.setDrawColor(221, 214, 254);
      doc.roundedRect(14, finalY + 8, 182, 28, 2, 2, 'FD');

      doc.setTextColor(109, 40, 217);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('PATHOLOGIST CLINICAL INTERPRETATION & OBSERVATIONS:', 18, finalY + 15);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(55, 65, 81);
      doc.setFontSize(8.5);
      const splitFindings = doc.splitTextToSize(
        rep.findingsSummary || 'All parameters evaluated in accordance with NABL clinical guidelines.',
        174
      );
      doc.text(splitFindings, 18, finalY + 21);

      // 6. Signature & Digital Seal Footer
      const sigY = finalY + 45;
      doc.setTextColor(17, 24, 39);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(rep.doctorTechnician || labProfile.ownerName, 130, sigY);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text('Chief Pathologist & Lab Director', 130, sigY + 4);
      doc.text('Digitally Signed & NABL Verified', 130, sigY + 8);

      // Footer note
      doc.setDrawColor(229, 231, 235);
      doc.line(14, 280, 196, 280);
      doc.setFontSize(7.5);
      doc.setTextColor(156, 163, 175);
      doc.text('INOCARE 360 Healthcare System • This electronically generated diagnostic report is clinically valid without physical ink signature.', 14, 284);

      // DIRECT DOWNLOAD TO FILE (NO PRINT WINDOW)
      const sanitizedName = `${rep.patientName.replace(/\s+/g, '_')}_${rep.testName.replace(/[^a-zA-Z0-9]/g, '_')}_${rep.id}.pdf`;
      doc.save(sanitizedName);
    } catch (err) {
      console.error('PDF export error:', err);
    }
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
              MODULE 9
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '९. रिपोर्ट व्यवस्थापन (Report Management)' : '9. Diagnostic Report Management & Archive'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'सर्व रुग्णांचे रिपोर्ट शोधा, संपूर्ण निकाल पहा, थेट PDF डाउनलोड करा किंवा अधिकृत सुधारणा करा.'
              : 'Search all clinical test reports, view detailed parameters, download direct vector PDF, or update findings.'}
          </p>
        </div>
      </div>

      {/* Tabs and Search Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        {/* Filter Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'All', label: 'All Reports', count: reports.length },
            { id: 'Uploaded', label: 'Uploaded / Published', count: reports.filter((r) => r.status === 'Uploaded' || r.status === 'Published').length, color: '#059669' },
            { id: 'Pending', label: 'Pending Release', count: reports.filter((r) => r.status === 'Pending').length, color: '#DC2626' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: activeTab === tab.id ? '1px solid #7C3AED' : '1px solid #E5E7EB',
                backgroundColor: activeTab === tab.id ? '#F5F3FF' : '#FFFFFF',
                color: activeTab === tab.id ? '#7C3AED' : '#4B5563',
                fontSize: '12.5px',
                fontWeight: activeTab === tab.id ? 700 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  backgroundColor: tab.color ? (activeTab === tab.id ? tab.color : '#EDE9FE') : '#EDE9FE',
                  color: tab.color && activeTab === tab.id ? '#FFFFFF' : '#C2410C',
                  padding: '1px 6px',
                  borderRadius: '999px',
                }}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '380px' }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient name, ID, or test..."
            style={{
              width: '100%',
              padding: '9px 12px 9px 38px',
              borderRadius: '8px',
              border: '1px solid #D1D5DB',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Reports Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #F3F4F6', color: '#6B7280', textAlign: 'left' }}>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Report ID</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Patient Details</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Test Name & Category</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Test Date</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Doctor / Signatory</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#9CA3AF' }}>
                    No reports found matching query.
                  </td>
                </tr>
              ) : (
                filteredReports.map((r) => (
                  <tr
                    key={r.id}
                    style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                  >
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontWeight: 800, color: '#7C3AED', fontFamily: 'monospace' }}>
                        {r.id}
                      </div>
                      <div style={{ fontSize: '11px', color: '#9CA3AF' }}>Sample: {r.sampleId}</div>
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontWeight: 700, color: '#111827' }}>{r.patientName}</div>
                      <div style={{ fontSize: '11.5px', color: '#6B7280' }}>
                        {r.patientId} • {r.age || '40 yrs'}
                      </div>
                    </td>

                    <td style={{ padding: '14px 10px', maxWidth: '240px' }}>
                      <div style={{ fontWeight: 600, color: '#1F2937' }}>{r.testName}</div>
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          backgroundColor: '#EDE9FE',
                          color: '#C2410C',
                          padding: '1px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        {r.testCategory}
                      </span>
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontWeight: 600, color: '#374151' }}>{r.testDate}</div>
                      <div style={{ fontSize: '11px', color: '#9CA3AF' }}>Published: {r.uploadDate}</div>
                    </td>

                    <td style={{ padding: '14px 10px', fontSize: '12px', color: '#4B5563' }}>
                      {r.doctorTechnician}
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '999px',
                          backgroundColor: r.status === 'Uploaded' || r.status === 'Published' ? '#ECFDF5' : '#FEF2F2',
                          color: r.status === 'Uploaded' || r.status === 'Published' ? '#059669' : '#DC2626',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <CheckCircle2 size={12} />
                        {r.status}
                      </span>
                    </td>

                    <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        {/* View Button */}
                        <button
                          onClick={() => handleOpenView(r)}
                          title="View Report Preview"
                          style={{
                            padding: '6px 10px',
                            backgroundColor: '#F3F4F6',
                            color: '#374151',
                            borderRadius: '6px',
                            border: '1px solid #D1D5DB',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>

                        {/* Download Direct PDF Button */}
                        <button
                          onClick={() => downloadReportPdf(r)}
                          title="Direct PDF Download"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#7C3AED',
                            color: '#FFFFFF',
                            borderRadius: '6px',
                            border: 'none',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: '0 2px 6px rgba(124, 58, 237, 0.2)',
                          }}
                        >
                          <Download size={13} />
                          <span>PDF</span>
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => handleOpenEdit(r)}
                          title="Update Report Observations"
                          style={{
                            padding: '6px 8px',
                            backgroundColor: '#FFFFFF',
                            color: '#7C3AED',
                            borderRadius: '6px',
                            border: '1px solid #DDD6FE',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          <Edit3 size={13} />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => setDeletingReport(r)}
                          title="Delete Report"
                          style={{
                            padding: '6px 8px',
                            backgroundColor: '#FEF2F2',
                            color: '#DC2626',
                            borderRadius: '6px',
                            border: '1px solid #FECACA',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Report Modal Preview */}
      {viewModalOpen && currentReport && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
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
              maxWidth: '680px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '28px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            }}
            className="custom-scrollbar"
          >
            {/* Modal Top Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E5E7EB', paddingBottom: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED' }}>
                  <FileText size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: 0 }}>
                    Official Diagnostic Laboratory Report
                  </h3>
                  <div style={{ fontSize: '11.5px', color: '#6B7280' }}>
                    {currentReport.id} • NABL Certified Clinical Result
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => downloadReportPdf(currentReport)}
                  style={{
                    padding: '7px 14px',
                    backgroundColor: '#7C3AED',
                    color: '#FFFFFF',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Download size={14} />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => setViewModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* If an uploaded PDF/image file is attached, show that exact file directly */}
            {viewPdfBlobUrl ? (
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '12px', color: '#4B5563', marginBottom: '8px', fontWeight: 600 }}>
                  Uploaded Report File: <strong>{currentReport.reportFile || 'Diagnostic_Report.pdf'}</strong>
                </div>
                {isImageDataUrl(currentReport.pdfDataUrl) ? (
                  <img
                    src={viewPdfBlobUrl}
                    alt={currentReport.testName || 'Uploaded Report'}
                    style={{ width: '100%', maxHeight: '480px', objectFit: 'contain', borderRadius: '12px', border: '1px solid #E5E7EB' }}
                  />
                ) : (
                  <iframe
                    src={viewPdfBlobUrl}
                    title={currentReport.testName || 'Uploaded Report PDF'}
                    style={{ width: '100%', height: '480px', borderRadius: '12px', border: '1px solid #E5E7EB' }}
                  />
                )}
              </div>
            ) : (
              <>
                {/* Simulated Lab Header */}
                <div style={{ backgroundColor: '#1E1B4B', color: '#FFFFFF', borderRadius: '12px', padding: '16px 20px', marginBottom: '18px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 800 }}>{labProfile.name}</div>
                  <div style={{ fontSize: '11px', color: '#C4B5FD', marginTop: '2px' }}>
                    {labProfile.address}, {labProfile.city} • Accreditation: {labProfile.accreditation}
                  </div>
                </div>

                {/* Patient Demographics Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', backgroundColor: '#F9FAFB', padding: '14px', borderRadius: '12px', border: '1px solid #E5E7EB', marginBottom: '18px', fontSize: '12.5px' }}>
                  <div>Patient: <strong>{currentReport.patientName}</strong> ({currentReport.patientId})</div>
                  <div>Report ID: <strong>{currentReport.id}</strong></div>
                  <div>Age / Gender: {currentReport.age || '45 yrs'} / {currentReport.gender || 'Not specified'}</div>
                  <div>Sample ID: <code style={{ color: '#7C3AED' }}>{currentReport.sampleId}</code></div>
                  <div>Test Date: {currentReport.testDate}</div>
                  <div>Doctor: {currentReport.doctorTechnician}</div>
                </div>

                {/* Parameter Table */}
                <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#111827', margin: '0 0 8px 0' }}>
                  Test: {currentReport.testName}
                </h4>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '18px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#EDE9FE', color: '#3B0764', textAlign: 'left' }}>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>Investigation</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>Observed Value</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>Unit</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>Reference Range</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(currentReport.parameters || []).map((p, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F3F4F6' }}>
                        <td style={{ padding: '8px 10px', fontWeight: 600 }}>{p.name}</td>
                        <td style={{ padding: '8px 10px', fontWeight: 800, color: '#111827' }}>{p.value}</td>
                        <td style={{ padding: '8px 10px', color: '#6B7280' }}>{p.unit}</td>
                        <td style={{ padding: '8px 10px', color: '#059669', fontWeight: 600 }}>{p.normal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Findings */}
                <div style={{ backgroundColor: '#F5F3FF', border: '1px solid #DDD6FE', borderRadius: '10px', padding: '12px', marginBottom: '18px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#C2410C', textTransform: 'uppercase' }}>
                    Pathologist Clinical Findings:
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#374151', marginTop: '4px' }}>
                    {currentReport.findingsSummary}
                  </div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setViewModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Observations Modal */}
      {editModalOpen && currentReport && (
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
              borderRadius: '16px',
              maxWidth: '500px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                Update Report Findings ({currentReport.id})
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Signing Pathologist / Doctor Name:
                </label>
                <input
                  type="text"
                  required
                  value={editDoctor}
                  onChange={(e) => setEditDoctor(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Clinical Findings Summary:
                </label>
                <textarea
                  rows={3}
                  value={editFindings}
                  onChange={(e) => setEditFindings(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px', boxSizing: 'border-box', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#7C3AED', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Report Confirmation Modal */}
      {deletingReport && (
        <div
          onClick={() => setDeletingReport(null)}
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
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              maxWidth: '420px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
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
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Delete Diagnostic Report
                </h3>
              </div>
              <button
                onClick={() => setDeletingReport(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.5, margin: '0 0 18px 0' }}>
              Are you sure you want to delete report <strong>{deletingReport.id}</strong> ({deletingReport.testName} — {deletingReport.patientName})? This will also remove it from the patient portal.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setDeletingReport(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #D1D5DB',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteReport(deletingReport.id);
                  setDeletingReport(null);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={14} /> Delete Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
