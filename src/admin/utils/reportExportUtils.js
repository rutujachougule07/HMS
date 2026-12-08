/**
 * Inocare 360 - Unified Report Export Utilities
 * Generates genuine downloadable PDF files (.pdf), formatted Excel spreadsheets (.xls),
 * and Excel CSV (.csv) with direct file download capabilities.
 */

// Helper to extract clean string value for any column & row
export function getCleanCellValue(column, row) {
  let val;
  if (typeof column.exportValue === 'function') {
    val = column.exportValue(row);
  } else if (typeof column.accessor === 'function') {
    val = column.accessor(row);
  } else if (column.accessor) {
    val = row[column.accessor];
  }

  if (val === null || val === undefined) return '';

  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'string') return val.trim();

  if (Array.isArray(val)) {
    return val
      .map((item) => (typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item)))
      .join(', ');
  }

  if (typeof val === 'object') {
    return Object.values(val).filter(Boolean).join(' • ');
  }

  return String(val);
}

// Sanitize filename for safe downloading
function sanitizeFileName(name) {
  return (name || 'report')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 50);
}

// Escape PDF string characters (parens, backslashes, non-ASCII)
function escapePdfString(str) {
  if (!str) return '';
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' '); // Clean ASCII
}

/**
 * 1. Direct PDF Download (.pdf)
 * Generates a valid standard PDF 1.4 document binary and triggers
 * an immediate direct browser file download (no print dialog, no about:blank).
 */
export function exportToPDF({ title, subtitle, columns, data }) {
  if (!data || !data.length) {
    alert('No data available to export.');
    return;
  }

  const cleanTitle = title || 'Operational Audit Report';
  const fileName = `${sanitizeFileName(cleanTitle)}_Report_${Date.now()}.pdf`;

  const pageWidth = 841.89; // A4 Landscape
  const pageHeight = 595.28;
  const marginLeft = 36;
  const marginRight = 36;
  const marginTop = 32;
  const marginBottom = 32;
  const contentWidth = pageWidth - marginLeft - marginRight;

  const exportableCols = columns.filter((c) => c.accessor || c.exportValue);
  const totalCols = Math.max(1, exportableCols.length);

  // Proportional column weighting
  const colWeights = exportableCols.map((c) => {
    const h = (c.exportHeader || c.header || '').toLowerCase();
    if (h.includes('id') || h.includes('code') || h.includes('sku') || h.includes('batch')) return 1.0;
    if (h.includes('status') || h.includes('mode') || h.includes('type')) return 1.0;
    if (h.includes('fee') || h.includes('price') || h.includes('amount') || h.includes('cost')) return 1.0;
    if (h.includes('date') || h.includes('time')) return 1.1;
    if (h.includes('patient') || h.includes('doctor') || h.includes('hospital') || h.includes('pharmacy') || h.includes('name')) return 1.8;
    if (h.includes('detail') || h.includes('address') || h.includes('description') || h.includes('particular')) return 2.0;
    return 1.2;
  });

  const sumWeights = colWeights.reduce((a, b) => a + b, 0);
  const colWidths = colWeights.map((w) => (w / sumWeights) * contentWidth);

  const rowHeight = 20;
  const headerHeight = 24;
  const topBlockHeight = 100; // Header & banner
  const availableTableHeight = pageHeight - marginTop - marginBottom - topBlockHeight;
  const rowsPerPage = Math.max(5, Math.floor(availableTableHeight / rowHeight));

  const totalPages = Math.max(1, Math.ceil(data.length / rowsPerPage));
  const pages = [];
  const currentDate = new Date().toISOString().split('T')[0];
  const currentTime = new Date().toLocaleTimeString();

  for (let p = 0; p < totalPages; p++) {
    const pageRows = data.slice(p * rowsPerPage, (p + 1) * rowsPerPage);
    let stream = '';

    // Header Branding
    stream += `BT\n`;
    stream += `/F2 18 Tf\n`;
    stream += `0.05 0.28 0.63 rg\n`;
    stream += `${marginLeft} ${pageHeight - marginTop - 16} Td\n`;
    stream += `(INOCARE 360) Tj\n`;
    stream += `ET\n`;

    stream += `BT\n`;
    stream += `/F2 8 Tf\n`;
    stream += `0.02 0.59 0.41 rg\n`;
    stream += `${marginLeft} ${pageHeight - marginTop - 28} Td\n`;
    stream += `(CERTIFIED JCI & NABL HEALTHCARE ECOSYSTEM - OFFICIAL REGISTRY) Tj\n`;
    stream += `ET\n`;

    // Metadata Right-aligned
    stream += `BT\n`;
    stream += `/F1 8 Tf\n`;
    stream += `0.39 0.45 0.55 rg\n`;
    stream += `${pageWidth - marginRight - 230} ${pageHeight - marginTop - 14} Td\n`;
    stream += `(Date: ${escapePdfString(currentDate)} ${escapePdfString(currentTime)} | Records: ${data.length}) Tj\n`;
    stream += `ET\n`;

    stream += `BT\n`;
    stream += `/F1 8 Tf\n`;
    stream += `0.39 0.45 0.55 rg\n`;
    stream += `${pageWidth - marginRight - 230} ${pageHeight - marginTop - 25} Td\n`;
    stream += `(Security: Confidential / Administrator Audit Ledger) Tj\n`;
    stream += `ET\n`;

    // Horizontal Divider
    stream += `0.05 0.28 0.63 RG\n`;
    stream += `2 w\n`;
    stream += `${marginLeft} ${pageHeight - marginTop - 35} m ${pageWidth - marginRight} ${pageHeight - marginTop - 35} l S\n`;

    // Report Title & Subtitle
    stream += `BT\n`;
    stream += `/F2 13 Tf\n`;
    stream += `0.06 0.09 0.16 rg\n`;
    stream += `${marginLeft} ${pageHeight - marginTop - 54} Td\n`;
    stream += `(${escapePdfString(cleanTitle)}) Tj\n`;
    stream += `ET\n`;

    if (subtitle) {
      stream += `BT\n`;
      stream += `/F1 8.5 Tf\n`;
      stream += `0.39 0.45 0.55 rg\n`;
      stream += `${marginLeft} ${pageHeight - marginTop - 66} Td\n`;
      stream += `(${escapePdfString(subtitle)}) Tj\n`;
      stream += `ET\n`;
    }

    // Table Header
    const tableTopY = pageHeight - marginTop - topBlockHeight;

    // Table Header background
    stream += `0.05 0.28 0.63 rg\n`;
    stream += `${marginLeft} ${tableTopY - headerHeight} ${contentWidth} ${headerHeight} re f\n`;

    // Table Header columns
    let runningX = marginLeft;
    exportableCols.forEach((col, cIdx) => {
      const w = colWidths[cIdx];
      const headerText = escapePdfString((col.exportHeader || col.header || '').toUpperCase());
      const maxHeaderChars = Math.max(4, Math.floor((w - 8) / 5.2));

      if (cIdx > 0) {
        stream += `0.10 0.35 0.75 RG\n`;
        stream += `0.5 w\n`;
        stream += `${runningX} ${tableTopY - headerHeight} m ${runningX} ${tableTopY} l S\n`;
      }

      stream += `BT\n`;
      stream += `/F2 8 Tf\n`;
      stream += `1 1 1 rg\n`;
      stream += `${runningX + 6} ${tableTopY - 16} Td\n`;
      stream += `(${headerText.slice(0, maxHeaderChars)}) Tj\n`;
      stream += `ET\n`;

      runningX += w;
    });

    // Table Rows
    pageRows.forEach((row, rIdx) => {
      const rowY = tableTopY - headerHeight - (rIdx + 1) * rowHeight;
      const isAlt = rIdx % 2 === 1;

      // Row background
      if (isAlt) {
        stream += `0.97 0.98 0.99 rg\n`;
      } else {
        stream += `1 1 1 rg\n`;
      }
      stream += `${marginLeft} ${rowY} ${contentWidth} ${rowHeight} re f\n`;

      // Bottom border
      stream += `0.88 0.91 0.94 RG\n`;
      stream += `0.5 w\n`;
      stream += `${marginLeft} ${rowY} m ${pageWidth - marginRight} ${rowY} l S\n`;

      // Row cells
      let cellX = marginLeft;
      exportableCols.forEach((col, cIdx) => {
        const w = colWidths[cIdx];

        if (cIdx > 0) {
          stream += `0.88 0.91 0.94 RG\n`;
          stream += `0.5 w\n`;
          stream += `${cellX} ${rowY} m ${cellX} ${rowY + rowHeight} l S\n`;
        }

        const rawVal = getCleanCellValue(col, row);
        const isNum = !isNaN(Number(rawVal)) && rawVal !== '' && !/^\d{4}-\d{2}/.test(rawVal);
        const maxChars = Math.max(4, Math.floor((w - 10) / 4.4));
        let displayVal = escapePdfString(rawVal);
        if (displayVal.length > maxChars) {
          displayVal = displayVal.slice(0, maxChars - 2) + '..';
        }

        stream += `BT\n`;
        stream += `/F1 8 Tf\n`;
        stream += `0.12 0.16 0.23 rg\n`;
        stream += `${cellX + 6} ${rowY + 6} Td\n`;
        stream += `(${displayVal || '-'}) Tj\n`;
        stream += `ET\n`;

        cellX += w;
      });
    });

    // Table outer border
    const tableActualHeight = headerHeight + pageRows.length * rowHeight;
    stream += `0.05 0.28 0.63 RG\n`;
    stream += `1 w\n`;
    stream += `${marginLeft} ${tableTopY - tableActualHeight} ${contentWidth} ${tableActualHeight} re S\n`;

    // Footer
    stream += `0.88 0.91 0.94 RG\n`;
    stream += `0.5 w\n`;
    stream += `${marginLeft} ${marginBottom + 12} m ${pageWidth - marginRight} ${marginBottom + 12} l S\n`;

    stream += `BT\n`;
    stream += `/F1 7.5 Tf\n`;
    stream += `0.45 0.50 0.58 rg\n`;
    stream += `${marginLeft} ${marginBottom + 2} Td\n`;
    stream += `(INOCARE 360 Healthcare Management - Official Confidential Record) Tj\n`;
    stream += `ET\n`;

    stream += `BT\n`;
    stream += `/F2 7.5 Tf\n`;
    stream += `0.05 0.28 0.63 rg\n`;
    stream += `${pageWidth - marginRight - 90} ${marginBottom + 2} Td\n`;
    stream += `(Page ${p + 1} of ${totalPages}) Tj\n`;
    stream += `ET\n`;

    pages.push(stream);
  }

  // Assemble Complete PDF 1.4 File String
  let pdf = `%PDF-1.4\n%\xE2\xE3\xCF\xD3\n`;
  const offsets = [];

  // Obj 1: Catalog
  offsets.push(pdf.length);
  pdf += `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;

  // Obj 2: Pages root
  const pageObjIds = [];
  for (let i = 0; i < totalPages; i++) {
    pageObjIds.push(`${3 + i * 2} 0 R`);
  }
  offsets.push(pdf.length);
  pdf += `2 0 obj\n<< /Type /Pages /Kids [ ${pageObjIds.join(' ')} ] /Count ${totalPages} >>\nendobj\n`;

  // For each page: Page Obj (3 + i*2), Contents Obj (4 + i*2)
  for (let i = 0; i < totalPages; i++) {
    const pageId = 3 + i * 2;
    const contentsId = 4 + i * 2;
    const contentStream = pages[i];

    offsets.push(pdf.length);
    pdf += `${pageId} 0 obj\n<<\n  /Type /Page\n  /Parent 2 0 R\n  /MediaBox [ 0 0 ${pageWidth} ${pageHeight} ]\n  /Contents ${contentsId} 0 R\n  /Resources <<\n    /Font <<\n      /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\n      /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\n    >>\n  >>\n>>\nendobj\n`;

    offsets.push(pdf.length);
    pdf += `${contentsId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`;
  }

  // Cross-reference table
  const xrefOffset = pdf.length;
  const totalObjs = 2 + totalPages * 2;
  pdf += `xref\n0 ${totalObjs + 1}\n`;
  pdf += `0000000000 65535 f \n`;
  for (let i = 0; i < offsets.length; i++) {
    const off = String(offsets[i]).padStart(10, '0');
    pdf += `${off} 00000 n \n`;
  }

  // Trailer
  pdf += `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  // Create Blob & Trigger Direct Download (Pure PDF file)
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 2. Export as Excel Spreadsheet (.xls)
 * Compatible with Microsoft Excel, Office 365, Google Sheets, LibreOffice Calc
 */
export function exportToExcel({ title, subtitle, columns, data }) {
  if (!data || !data.length) {
    alert('No data available to export.');
    return;
  }

  const exportableCols = columns.filter((c) => c.accessor || c.exportValue);
  const cleanTitle = title || 'Audit_Report';
  const fileName = `${sanitizeFileName(cleanTitle)}_${Date.now()}.xls`;
  const generatedAt = new Date().toLocaleString();

  // Build Excel HTML / XML spreadsheet
  let tableRows = '';
  data.forEach((row, rIdx) => {
    const isAlt = rIdx % 2 === 1;
    let cells = '';
    exportableCols.forEach((col) => {
      const rawVal = getCleanCellValue(col, row);
      const isNum = !isNaN(Number(rawVal)) && rawVal !== '' && !/^\d{4}-\d{2}/.test(rawVal);

      let tdStyle = `border: 1px solid #CBD5E1; padding: 7px 10px; font-size: 11pt; color: #1E293B; background-color: ${isAlt ? '#F8FAFC' : '#FFFFFF'};`;
      if (isNum) {
        tdStyle += ' text-align: right;';
      }

      const escapedVal = rawVal
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

      cells += `<td style="${tdStyle}">${escapedVal}</td>`;
    });
    tableRows += `<tr>${cells}</tr>`;
  });

  const excelHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>${cleanTitle.slice(0, 30)}</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: Calibri, Arial, sans-serif; }
          .main-title { font-size: 18pt; font-weight: bold; color: #0D47A1; margin: 0; }
          .sub-title { font-size: 11pt; color: #475569; }
          .meta-info { font-size: 10pt; color: #64748B; }
          th { background-color: #0D47A1; color: #FFFFFF; font-weight: bold; border: 1px solid #0A387E; padding: 10px; font-size: 11pt; text-align: left; }
        </style>
      </head>
      <body>
        <table>
          <tr>
            <td colspan="${exportableCols.length}" class="main-title">INOCARE 360° HEALTHCARE MANAGEMENT</td>
          </tr>
          <tr>
            <td colspan="${exportableCols.length}" class="sub-title">${cleanTitle} - ${subtitle || 'Official Ecosystem Audit'}</td>
          </tr>
          <tr>
            <td colspan="${exportableCols.length}" class="meta-info">Generated: ${generatedAt} | Total Records: ${data.length} | Confidential Audit Document</td>
          </tr>
          <tr><td colspan="${exportableCols.length}"></td></tr>
          <thead>
            <tr>
              ${exportableCols.map((c) => `<th>${c.exportHeader || c.header}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 3. Export as Excel CSV (.csv)
 * Universal UTF-8 BOM CSV formatted for Excel
 */
export function exportToCSV({ title, columns, data }) {
  if (!data || !data.length) {
    alert('No data available to export.');
    return;
  }

  const exportableCols = columns.filter((c) => c.accessor || c.exportValue);
  const headers = exportableCols
    .map((c) => `"${(c.exportHeader || c.header).replace(/"/g, '""')}"`)
    .join(',');

  const rows = data.map((row) =>
    exportableCols
      .map((c) => {
        const str = getCleanCellValue(c, row);
        const isDate =
          /^\d{4}-\d{2}-\d{2}/.test(str) ||
          ((c.header || '').toLowerCase().includes('date') && !isNaN(Date.parse(str)));

        if (isDate) {
          const cleanDate = str.split('T')[0];
          return `="${cleanDate}"`;
        }
        return `"${str.replace(/"/g, '""')}"`;
      })
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${sanitizeFileName(title)}_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 4. Print Report (Optional)
 * For physical printer output
 */
export function printReportDocument({ title, subtitle, columns, data }) {
  window.print();
}

/**
 * 5. Direct Official Tax Invoice PDF Download (.pdf)
 * Generates an institutional standard A4 Tax Invoice PDF with full itemization,
 * hospital registration headers, and financial summary.
 */
export function exportInvoicePDF(inv, hosp = {}) {
  if (!inv) return;

  const pw = 595.28; // A4 Portrait
  const ph = 841.89;
  const ml = 40;
  const mr = 40;
  const cw = pw - ml - mr;

  const hospName = hosp.name || 'INOCARE Central Multi-Specialty Hospital';
  const hospAddress = hosp.address || '450 Health Pavilion Boulevard, Senapati Bapat Road, Pune, Maharashtra 411016';
  const hospReg = hosp.registrationNumber || 'REG-MH-2018-99412';
  const billNo = inv.billNo || 'BILL-2026-001';
  const billDate = inv.date || inv.billDate || new Date().toISOString().split('T')[0];
  const patientName = inv.patientName || 'Patient';
  const patientId = inv.patientId || 'INO-PT-000';
  const paymentMode = inv.paymentMode || 'Cash';
  const paymentStatus = inv.paymentStatus || 'Pending';
  const isPaid = (paymentStatus || '').toLowerCase() === 'paid';

  let stream = '';

  // Top header bar
  stream += '0.05 0.28 0.63 rg\n';
  stream += `${ml} 790 ${cw} 4 re f\n`;

  // Hospital Name & Sub-details
  stream += `BT\n/F2 15 Tf\n0.05 0.28 0.63 rg\n${ml} 765 Td\n(${escapePdfString(hospName)}) Tj\nET\n`;
  stream += `BT\n/F1 8.5 Tf\n0.28 0.33 0.41 rg\n${ml} 750 Td\n(${escapePdfString(hospAddress)}) Tj\nET\n`;
  stream += `BT\n/F1 8 Tf\n0.35 0.40 0.48 rg\n${ml} 738 Td\n(Reg: ${escapePdfString(hospReg)}  |  GSTIN: 27AABCI9981K1Z2) Tj\nET\n`;

  // Badge: OFFICIAL TAX INVOICE
  stream += '0.93 0.96 1.0 rg\n';
  stream += `${pw - mr - 130} 760 130 20 re f\n`;
  stream += `0.05 0.28 0.63 RG\n0.5 w\n${pw - mr - 130} 760 130 20 re S\n`;
  stream += `BT\n/F2 8.5 Tf\n0.05 0.28 0.63 rg\n${pw - mr - 120} 766 Td\n(OFFICIAL TAX INVOICE) Tj\nET\n`;

  // Invoice Number & Date
  stream += `BT\n/F2 10 Tf\n0.06 0.09 0.16 rg\n${pw - mr - 130} 746 Td\n(${escapePdfString(billNo)}) Tj\nET\n`;
  stream += `BT\n/F1 8.5 Tf\n0.35 0.40 0.48 rg\n${pw - mr - 130} 734 Td\n(Date: ${escapePdfString(billDate)}) Tj\nET\n`;

  // Divider
  stream += `0.88 0.91 0.94 RG\n1 w\n${ml} 722 m ${pw - mr} 722 l S\n`;

  // Metadata Box (Patient & Billing Info)
  stream += `0.97 0.98 0.99 rg\n${ml} 665 ${cw} 48 re f\n`;
  stream += `0.88 0.91 0.94 RG\n0.5 w\n${ml} 665 ${cw} 48 re S\n`;

  stream += `BT\n/F1 9 Tf\n0.40 0.45 0.52 rg\n${ml + 12} 698 Td\n(Billed To:) Tj\nET\n`;
  stream += `BT\n/F2 10 Tf\n0.06 0.09 0.16 rg\n${ml + 65} 698 Td\n(${escapePdfString(patientName)}) Tj\nET\n`;

  stream += `BT\n/F1 9 Tf\n0.40 0.45 0.52 rg\n${ml + 12} 678 Td\n(Payment Mode:) Tj\nET\n`;
  stream += `BT\n/F2 9.5 Tf\n0.06 0.09 0.16 rg\n${ml + 85} 678 Td\n(${escapePdfString(paymentMode)}) Tj\nET\n`;

  stream += `BT\n/F1 9 Tf\n0.40 0.45 0.52 rg\n${ml + 280} 698 Td\n(Patient MRN ID:) Tj\nET\n`;
  stream += `BT\n/F2 10 Tf\n0.05 0.28 0.63 rg\n${ml + 360} 698 Td\n(${escapePdfString(patientId)}) Tj\nET\n`;

  stream += `BT\n/F1 9 Tf\n0.40 0.45 0.52 rg\n${ml + 280} 678 Td\n(Status:) Tj\nET\n`;
  if (isPaid) {
    stream += `BT\n/F2 9.5 Tf\n0.02 0.59 0.41 rg\n${ml + 325} 678 Td\n(Paid / Settled) Tj\nET\n`;
  } else {
    stream += `BT\n/F2 9.5 Tf\n0.86 0.15 0.15 rg\n${ml + 325} 678 Td\n(Pending / Due) Tj\nET\n`;
  }

  // Table Header
  const tableY = 640;
  stream += `0.05 0.28 0.63 rg\n${ml} ${tableY - 22} ${cw} 22 re f\n`;
  stream += `BT\n/F2 9 Tf\n1 1 1 rg\n${ml + 10} ${tableY - 15} Td\n(DESCRIPTION / MEDICAL SERVICE) Tj\nET\n`;
  stream += `BT\n/F2 9 Tf\n1 1 1 rg\n${pw - mr - 95} ${tableY - 15} Td\n(AMOUNT (INR)) Tj\nET\n`;

  // Itemized charges
  const consultation = Number(inv.consultationCharges || 100);
  const roomAndNursing = Number((inv.roomCharges || 0) + (inv.nursingCharges || 0) || 5700);
  const pharmacy = Number(inv.medicineCharges || 80);
  const lab = Number(inv.labCharges || 1500);

  const items = [
    { desc: 'Doctor Consultation & Senior Specialist Rounds', amt: consultation },
    { desc: 'Room / Bed & Nursing Care Charges', amt: roomAndNursing },
    { desc: 'Inpatient Pharmacy & Consumables', amt: pharmacy },
    { desc: 'Diagnostic Pathology & Radiology Investigations', amt: lab },
  ];

  if (Number(inv.surgeryCharges || 0) > 0) {
    items.push({ desc: 'Operation Theater & Anesthesia Procedure', amt: Number(inv.surgeryCharges) });
  }

  let currY = tableY - 22;
  items.forEach((it, idx) => {
    currY -= 22;
    if (idx % 2 === 1) {
      stream += `0.98 0.99 1.0 rg\n${ml} ${currY} ${cw} 22 re f\n`;
    }
    stream += `0.88 0.91 0.94 RG\n0.5 w\n${ml} ${currY} m ${pw - mr} ${currY} l S\n`;

    stream += `BT\n/F1 9 Tf\n0.12 0.16 0.23 rg\n${ml + 10} ${currY + 7} Td\n(${escapePdfString(it.desc)}) Tj\nET\n`;
    stream += `BT\n/F2 9 Tf\n0.06 0.09 0.16 rg\n${pw - mr - 80} ${currY + 7} Td\n(INR ${escapePdfString(Number(it.amt).toLocaleString('en-IN'))}) Tj\nET\n`;
  });

  // Table Outer Border
  const tHeight = tableY - currY;
  stream += `0.05 0.28 0.63 RG\n1 w\n${ml} ${currY} ${cw} ${tHeight} re S\n`;

  // Totals Box
  currY -= 15;
  stream += `0.97 0.98 0.99 rg\n${ml + 240} ${currY - 70} ${cw - 240} 70 re f\n`;
  stream += `0.88 0.91 0.94 RG\n0.5 w\n${ml + 240} ${currY - 70} ${cw - 240} 70 re S\n`;

  // Net Total Invoiced Amount
  stream += `BT\n/F2 9.5 Tf\n0.05 0.28 0.63 rg\n${ml + 252} ${currY - 20} Td\n(Net Total Invoiced:) Tj\nET\n`;
  stream += `BT\n/F2 11 Tf\n0.05 0.28 0.63 rg\n${pw - mr - 85} ${currY - 20} Td\n(INR ${escapePdfString(Number(inv.totalAmount || 0).toLocaleString('en-IN'))}) Tj\nET\n`;

  // Amount Received
  stream += `BT\n/F2 9 Tf\n0.02 0.59 0.41 rg\n${ml + 252} ${currY - 40} Td\n(Amount Received:) Tj\nET\n`;
  stream += `BT\n/F2 10 Tf\n0.02 0.59 0.41 rg\n${pw - mr - 85} ${currY - 40} Td\n(INR ${escapePdfString(Number(inv.paidAmount || 0).toLocaleString('en-IN'))}) Tj\nET\n`;

  // Balance Due
  const bal = Number(inv.balanceDue || 0);
  stream += `BT\n/F2 9 Tf\n${bal > 0 ? '0.86 0.15 0.15' : '0.40 0.45 0.52'} rg\n${ml + 252} ${currY - 60} Td\n(Balance Outstanding:) Tj\nET\n`;
  stream += `BT\n/F2 10 Tf\n${bal > 0 ? '0.86 0.15 0.15' : '0.40 0.45 0.52'} rg\n${pw - mr - 85} ${currY - 60} Td\n(INR ${escapePdfString(bal.toLocaleString('en-IN'))}) Tj\nET\n`;

  // Footer & Authorized Signature
  const footerY = 90;
  stream += `0.88 0.91 0.94 RG\n0.5 w\n${ml} ${footerY} m ${pw - mr} ${footerY} l S\n`;

  stream += `BT\n/F1 7.5 Tf\n0.45 0.50 0.58 rg\n${ml} ${footerY - 14} Td\n(This is an electronically generated official hospital tax invoice. Valid without physical signature.) Tj\nET\n`;
  stream += `BT\n/F2 7.5 Tf\n0.05 0.28 0.63 rg\n${ml} ${footerY - 26} Td\n(INOCARE 360 Central Hospital Management System  |  NABH & JCI Accredited Facility) Tj\nET\n`;

  stream += `BT\n/F2 8 Tf\n0.12 0.16 0.23 rg\n${pw - mr - 130} ${footerY - 26} Td\n(Authorized Billing Officer) Tj\nET\n`;

  // Assemble PDF 1.4 Binary Structure
  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];

  offsets.push(pdf.length);
  pdf += '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';

  offsets.push(pdf.length);
  pdf += '2 0 obj\n<< /Type /Pages /Kids [ 3 0 R ] /Count 1 >>\nendobj\n';

  offsets.push(pdf.length);
  pdf += `3 0 obj\n<<\n  /Type /Page\n  /Parent 2 0 R\n  /MediaBox [ 0 0 ${pw} ${ph} ]\n  /Contents 4 0 R\n  /Resources <<\n    /Font <<\n      /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\n      /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\n    >>\n  >>\n>>\nendobj\n`;

  offsets.push(pdf.length);
  pdf += `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`;

  const xrefOffset = pdf.length;
  pdf += 'xref\n0 5\n';
  pdf += '0000000000 65535 f \n';
  for (let i = 0; i < offsets.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  // Trigger Immediate Direct Download
  const fileName = `Invoice_${sanitizeFileName(billNo)}_${sanitizeFileName(patientName)}.pdf`;
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
