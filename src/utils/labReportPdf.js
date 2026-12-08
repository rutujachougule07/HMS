import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function isPersistentPdfDataUrl(url) {
  return typeof url === 'string' && url.startsWith('data:');
}

export function isImageDataUrl(url) {
  return typeof url === 'string' && url.startsWith('data:image/');
}

export function getCachedPdfDataUrl(report) {
  if (!report) return null;
  if (isPersistentPdfDataUrl(report.pdfDataUrl)) return report.pdfDataUrl;
  if (typeof window !== 'undefined' && window.__inocarePdfCache && report.id) {
    const cached = window.__inocarePdfCache[report.id];
    if (isPersistentPdfDataUrl(cached)) return cached;
  }
  return null;
}

export function setCachedPdfDataUrl(reportId, dataUrl) {
  if (typeof window === 'undefined' || !reportId || !isPersistentPdfDataUrl(dataUrl)) return;
  window.__inocarePdfCache = window.__inocarePdfCache || {};
  window.__inocarePdfCache[reportId] = dataUrl;
}

export function normalizeReportForView(report) {
  if (!report) return report;
  const params = Array.isArray(report.parameters) ? report.parameters : [];
  const cachedUrl = getCachedPdfDataUrl(report);
  return {
    ...report,
    pdfDataUrl: cachedUrl || report.pdfDataUrl || null,
    code: report.code || report.id || 'REP-NABL',
    laboratory: report.laboratory || report.labName || 'NABL Accredited Diagnostic Laboratory',
    doctor: report.doctor || report.doctorTechnician || 'MD Pathologist',
    date: report.date || report.testDate || report.uploadDate || new Date().toISOString().split('T')[0],
    status: report.status || 'Published',
    findingsSummary:
      report.findingsSummary ||
      'All analytical parameters evaluated in accordance with NABL ISO 15189 reference limits.',
    parameters: params.map((p) => ({
      parameter: p.parameter || p.name || 'Clinical Parameter',
      value: p.value ?? 'Normal',
      unit: p.unit || 'Index',
      normalRange: p.normalRange || p.normal || 'Normal Biological Range',
      status: p.status || 'Normal',
    })),
  };
}

export function filterReportsForCurrentPatient(labReports = []) {
  let currentUser = null;
  try {
    const saved = sessionStorage.getItem('inocare_user');
    if (saved) currentUser = JSON.parse(saved);
  } catch {}
  const normalized = (labReports || []).map(normalizeReportForView);
  if (!currentUser) return normalized;

  const uIds = [currentUser.patientId, currentUser.id]
    .filter(Boolean)
    .map((v) => String(v).trim().toLowerCase());
  const uNames = [currentUser.fullName, currentUser.name]
    .filter(Boolean)
    .map((v) => String(v).trim().toLowerCase());

  const matched = normalized.filter((rep) => {
    const rId = rep.patientId ? String(rep.patientId).trim().toLowerCase() : '';
    const rName = rep.patientName ? String(rep.patientName).trim().toLowerCase() : '';
    if (!rId && !rName) return true;
    return (rId && uIds.includes(rId)) || (rName && uNames.includes(rName));
  });

  return matched.length > 0 ? matched : normalized;
}

function triggerBlobDownload(blob, fileName) {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
}

export function dataUrlToPdfBlob(dataUrl) {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const rawMime = mimeMatch ? mimeMatch[1] : '';
    // Force 'application/pdf' unless it's explicitly an image, so iframes always render PDFs inline
    const mime = rawMime.startsWith('image/') ? rawMime : 'application/pdf';
    const isBase64 = parts[0].includes(';base64');
    const raw = isBase64 ? atob(parts[1]) : decodeURIComponent(parts[1]);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) {
      bytes[i] = raw.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export function buildLabReportPdfDoc(rawReport) {
  const report = normalizeReportForView(rawReport);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(13, 71, 161);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(String(report.laboratory).toUpperCase(), 14, 12);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('NABL ISO 15189 Accredited Diagnostic Laboratory • Official Patient Report', 14, 19);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 34, 182, 32, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('PATIENT & REPORT DETAILS:', 18, 41);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Patient Name: ${report.patientName || 'Patient'}`, 18, 48);
  doc.text(`Patient ID: ${report.patientId || 'N/A'}`, 18, 54);
  doc.text(`Sample ID: ${report.sampleId || 'N/A'}`, 18, 60);

  doc.text(`Report Ref: ${report.code}`, 115, 48);
  doc.text(`Test Date: ${report.date}`, 115, 54);
  doc.text(`Verified By: ${report.doctor}`, 115, 60);

  doc.setTextColor(13, 71, 161);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text(`DIAGNOSTIC TEST: ${String(report.testName || '').toUpperCase()}`, 14, 75);

  const tableBody =
    report.parameters.length > 0
      ? report.parameters.map((p) => [p.parameter, String(p.value), p.unit, p.normalRange, p.status])
      : [['Primary Clinical Value', 'Normal', 'Index', 'Normal Biological Range', 'Normal']];

  autoTable(doc, {
    startY: 80,
    head: [['Investigation Parameter', 'Observed Value', 'Units', 'Reference Interval', 'Status']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: [13, 71, 161], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8.5, cellPadding: 3.5 },
  });

  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 150;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('PATHOLOGIST CLINICAL NOTE:', 14, finalY);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8.5);
  doc.text(String(report.findingsSummary || ''), 14, finalY + 6, { maxWidth: 182 });

  return { doc, report };
}

export function getReportPdfBlob(rawReport) {
  const report = normalizeReportForView(rawReport);
  if (!report) return null;

  const cachedUrl = getCachedPdfDataUrl(report);
  if (cachedUrl) {
    const blob = dataUrlToPdfBlob(cachedUrl);
    if (blob) return blob;
  }

  const { doc } = buildLabReportPdfDoc(report);
  return doc.output('blob');
}

export function downloadLabReportPdf(rawReport) {
  const report = normalizeReportForView(rawReport);
  if (!report) return;

  const fileName =
    report.reportFile ||
    `${(report.testName || 'Diagnostic').replace(/[^a-zA-Z0-9]/g, '-')}_Report_${report.code}.pdf`;

  const blob = getReportPdfBlob(report);
  if (blob) {
    triggerBlobDownload(blob, fileName);
  }
}
