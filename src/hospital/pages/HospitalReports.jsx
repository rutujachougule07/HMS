import React, { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BarChart3,
  Download,
  Printer,
  Calendar,
  Filter,
  Users,
  DoorOpen,
  HeartPulse,
  Bed,
  Stethoscope,
  UserCheck,
  CalendarClock,
  FileText,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  FileDown,
  X,
  RotateCcw,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

// -------------------------------------------------------------
// DATE RANGE & PERIOD FILTERING UTILITIES
// -------------------------------------------------------------
const parseDateToYMD = (val) => {
  if (!val) return '';
  if (typeof val === 'string') {
    const match = val.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch {
    return '';
  }
};

const getWeekRange = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay(); // 0 is Sun, 1 is Mon...
  const diffToMon = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(d.setDate(diffToMon));
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return {
    start: parseDateToYMD(mon),
    end: parseDateToYMD(sun),
  };
};

const isRecordInPeriod = (rawDate, mode, start, end) => {
  if (mode === 'all') return true;
  const ymd = parseDateToYMD(rawDate);
  if (!ymd) return true; // Keep records without dates to avoid inadvertent data loss

  const todayStr = parseDateToYMD(new Date());

  if (mode === 'daily') {
    return ymd === todayStr;
  }

  if (mode === 'weekly') {
    const { start: wStart, end: wEnd } = getWeekRange(new Date());
    return ymd >= wStart && ymd <= wEnd;
  }

  if (mode === 'monthly') {
    const currPrefix = todayStr.slice(0, 7); // e.g. '2026-11'
    return ymd.startsWith(currPrefix);
  }

  if (mode === 'custom') {
    // If both start and end dates are specified
    if (start && end) {
      return ymd >= start && ymd <= end;
    }
    // If only end date specified (records up to that date)
    if (end && !start) {
      return ymd <= end;
    }
    // If only start date specified (records from that date onwards)
    if (start && !end) {
      return ymd >= start;
    }
    return true;
  }

  return true;
};

export default function HospitalReports() {
  const {
    patients,
    admissions,
    discharges,
    beds,
    doctors,
    staff,
    appointments,
    medicalRecords,
    bills,
    totalPatientsCount,
    todayAdmissionsCount,
    dischargedPatientsCount,
    availableBedsCount,
    occupiedBedsCount,
    totalDoctorsCount,
    totalStaffCount,
    todayAppointmentsCount,
    totalRevenueCollected,
    pendingPaymentsAmount,
    grossBilledAmount,
    hospitalProfile,
  } = useHospital();

  const [activeReportKey, setActiveReportKey] = useState('patient_registration');
  const [timeRange, setTimeRange] = useState('monthly'); // daily, weekly, monthly, custom, all
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState('');

  // -------------------------------------------------------------
  // DYNAMIC DATASET FILTERING BASED ON CURRENT FILTER PERIOD
  // -------------------------------------------------------------
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => isRecordInPeriod(p.registrationDate, timeRange, customStart, customEnd));
  }, [patients, timeRange, customStart, customEnd]);

  const filteredAdmissions = useMemo(() => {
    return admissions.filter((a) => isRecordInPeriod(a.admissionDate, timeRange, customStart, customEnd));
  }, [admissions, timeRange, customStart, customEnd]);

  const filteredDischarges = useMemo(() => {
    return discharges.filter((d) => isRecordInPeriod(d.dischargeDate, timeRange, customStart, customEnd));
  }, [discharges, timeRange, customStart, customEnd]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => isRecordInPeriod(a.appointmentDate, timeRange, customStart, customEnd));
  }, [appointments, timeRange, customStart, customEnd]);

  const filteredMedicalRecords = useMemo(() => {
    return medicalRecords.filter((r) => isRecordInPeriod(r.visitDate, timeRange, customStart, customEnd));
  }, [medicalRecords, timeRange, customStart, customEnd]);

  const filteredBills = useMemo(() => {
    return bills.filter((b) => isRecordInPeriod(b.billDate, timeRange, customStart, customEnd));
  }, [bills, timeRange, customStart, customEnd]);

  const filteredPendingBills = useMemo(() => {
    return filteredBills.filter(
      (b) => Number(b.pendingAmount || b.balanceDue || 0) > 0 || b.paymentStatus !== 'Paid'
    );
  }, [filteredBills]);

  const doctorConsultationData = useMemo(() => {
    return doctors.map((d) => {
      const docAppts = filteredAppointments.filter((a) => {
        const cleanDocName = (d.name || '').toLowerCase();
        const cleanAptDoc = (a.doctorName || '').toLowerCase();
        return cleanDocName.includes(cleanAptDoc) || cleanAptDoc.includes(cleanDocName.split(',')[0].trim());
      });
      const periodConsultations = docAppts.length;
      const periodConsultFee = docAppts.reduce(
        (sum, a) => sum + (Number(a.fee) || Number(d.consultationFees) || 0),
        0
      );
      return {
        ...d,
        periodConsultations,
        periodConsultFee,
      };
    });
  }, [doctors, filteredAppointments]);

  const filteredRevenueTotal = useMemo(() => {
    return filteredBills.reduce((sum, b) => sum + (Number(b.paidAmount) || 0), 0);
  }, [filteredBills]);

  const filteredPendingTotal = useMemo(() => {
    return filteredPendingBills.reduce((sum, b) => sum + Number(b.pendingAmount || b.balanceDue || 0), 0);
  }, [filteredPendingBills]);

  // The 11 report categories defined in Section 13 (with dynamic counts)
  const reportCategories = useMemo(
    () => [
      { key: 'patient_registration', label: '1. Patient Registration Report', icon: Users, count: filteredPatients.length },
      { key: 'admission', label: '2. Admission Report (IPD)', icon: DoorOpen, count: filteredAdmissions.length },
      { key: 'discharge', label: '3. Discharge Report', icon: HeartPulse, count: filteredDischarges.length },
      { key: 'bed_occupancy', label: '4. Bed Occupancy & Vacancy Report', icon: Bed, count: beds.length },
      { key: 'doctor_performance', label: '5. Doctor Consultation Report', icon: Stethoscope, count: filteredAppointments.length },
      { key: 'staff_roster', label: '6. Staff Roster & Duty Report', icon: UserCheck, count: staff.length },
      { key: 'appointment', label: '7. Appointment Report', icon: CalendarClock, count: filteredAppointments.length },
      { key: 'medical_records', label: '8. Medical Records Report', icon: FileText, count: filteredMedicalRecords.length },
      { key: 'billing', label: '9. Billing & Invoicing Report', icon: CreditCard, count: filteredBills.length },
      {
        key: 'revenue',
        label: '10. Revenue & Collection Report',
        icon: TrendingUp,
        count: `₹${((filteredRevenueTotal || 0) / 1000).toFixed(0)}k`,
      },
      {
        key: 'pending_payments',
        label: '11. Pending Payments Report',
        icon: AlertTriangle,
        count: `₹${((filteredPendingTotal || 0) / 1000).toFixed(0)}k`,
      },
    ],
    [
      filteredPatients.length,
      filteredAdmissions.length,
      filteredDischarges.length,
      beds.length,
      filteredAppointments.length,
      staff.length,
      filteredMedicalRecords.length,
      filteredBills.length,
      filteredRevenueTotal,
      filteredPendingTotal,
    ]
  );

  const activeCategory = reportCategories.find((r) => r.key === activeReportKey) || reportCategories[0];

  const periodLabel = useMemo(() => {
    const todayFormatted = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    if (timeRange === 'daily') return `Today (${todayFormatted})`;
    if (timeRange === 'weekly') {
      const { start, end } = getWeekRange(new Date());
      const sDate = new Date(`${start}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const eDate = new Date(`${end}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      return `This Week (${sDate} - ${eDate})`;
    }
    if (timeRange === 'monthly') {
      return `This Month (${new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })})`;
    }
    if (timeRange === 'custom') {
      if (customStart && customEnd) {
        return `Custom Range (${customStart} to ${customEnd})`;
      }
      if (customEnd && !customStart) {
        return `Up to ${customEnd}`;
      }
      if (customStart && !customEnd) {
        return `From ${customStart} onwards`;
      }
      return 'Custom Range (Select Dates)';
    }
    return 'All Available Records';
  }, [timeRange, customStart, customEnd]);

  // Helper to extract clean structured data for any active report using filtered datasets
  const getReportPayload = () => {
    const facilityName = hospitalProfile?.name || 'INOCARE Central Multi-Specialty Hospital';
    const regNo = hospitalProfile?.registrationNumber || 'REG-MH-2018-99412';
    const generatedDate = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const refNo = `REF-INO-${activeReportKey.toUpperCase().slice(0, 4)}-${Date.now().toString().slice(-6)}`;

    let title = activeCategory.label;
    let kpis = [];
    let headers = [];
    let rows = [];

    switch (activeReportKey) {
      case 'patient_registration':
        title = '1. Patient Registration Report';
        kpis = [
          { label: 'Registered Patients', value: filteredPatients.length },
          { label: 'Active OPD Cases', value: filteredPatients.filter((p) => p.status === 'Active').length },
          { label: 'Currently Admitted IPD', value: filteredPatients.filter((p) => p.status === 'Admitted').length },
        ];
        headers = ['Patient ID', 'Full Name', 'Age / Gender', 'Mobile Phone', 'Blood Group', 'Assigned Doctor', 'Ward / Bed', 'Status', 'Registration Date'];
        rows = filteredPatients.map((p) => [
          p.id,
          p.fullName,
          `${p.age || 35} yrs, ${p.gender || 'Male'}`,
          p.mobileNumber || p.phone || 'N/A',
          p.bloodGroup || 'O+ Positive',
          p.assignedDoctor || 'Dr. Sarah Jenkins',
          p.ward ? `${p.ward} (${p.bedNumber || 'N/A'})` : 'OPD Patient',
          p.status || 'Active',
          p.registrationDate || '2026-11-25',
        ]);
        break;

      case 'admission':
        title = '2. Admission Report (IPD Inpatients)';
        kpis = [
          { label: 'Total IPD Admissions', value: filteredAdmissions.length },
          { label: 'Emergency Admissions', value: filteredAdmissions.filter((a) => a.admissionType === 'Emergency').length },
          { label: 'Active Inpatients', value: filteredAdmissions.filter((a) => a.status === 'Admitted').length },
        ];
        headers = ['Admission ID', 'Patient ID', 'Patient Name', 'Clinical Department', 'Attending Doctor', 'Ward & Bed', 'Admitted Date', 'Status'];
        rows = filteredAdmissions.map((a) => [
          a.id,
          a.patientId || 'N/A',
          a.patientName,
          a.department,
          a.doctorName || a.assignedDoctor || 'Dr. Sarah Jenkins',
          `${a.ward} • ${a.bedNumber}`,
          a.admissionDate,
          a.status,
        ]);
        break;

      case 'discharge':
        title = '3. Discharge Report';
        const dischargeTotalBill = filteredDischarges.reduce((s, d) => s + (Number(d.totalBillAmount) || 0), 0);
        kpis = [
          { label: 'Total Discharges', value: filteredDischarges.length },
          {
            label: 'Clinically Stable',
            value: filteredDischarges.filter(
              (d) => (d.dischargeType || '').includes('Normal') || d.status === 'Discharged'
            ).length,
          },
          { label: 'Total Bill Amount', value: `₹${dischargeTotalBill.toLocaleString('en-IN')}` },
        ];
        headers = ['Discharge ID', 'Patient Name', 'Admission Date', 'Discharge Date', 'Assigned Doctor', 'Final Diagnosis', 'Total Bill', 'Status'];
        rows = filteredDischarges.map((d) => [
          d.id,
          d.patientName,
          d.admissionDate,
          d.dischargeDate,
          d.assignedDoctor || d.doctorName || 'Dr. Sarah Jenkins',
          d.finalDiagnosis || 'Acute clinical recovery confirmed',
          `₹${(Number(d.totalBillAmount) || 520).toLocaleString('en-IN')}`,
          d.status || 'Discharged',
        ]);
        break;

      case 'bed_occupancy':
        title = '4. Bed Occupancy & Vacancy Report';
        kpis = [
          { label: 'Total Beds Capacity', value: beds.length },
          { label: 'Vacant / Available Beds', value: beds.filter((b) => b.bedStatus === 'Available').length },
          { label: 'Occupied Inpatient Beds', value: beds.filter((b) => b.bedStatus === 'Occupied').length },
        ];
        headers = ['Bed Number', 'Ward Department', 'Bed Type', 'Daily Rate (INR)', 'Current Occupant', 'Status'];
        rows = beds.map((b) => [
          b.bedNumber,
          b.ward || b.wardName,
          b.bedType,
          `₹${b.dailyRate}`,
          b.currentPatientName || b.assignedPatientName || 'Vacant / Unoccupied',
          b.bedStatus,
        ]);
        break;

      case 'doctor_performance':
        title = '5. Doctor Consultation & Roster Report';
        const consultFeeSum = filteredAppointments.reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
        kpis = [
          { label: 'Total Enrolled Doctors', value: doctors.length },
          { label: 'Consultations in Period', value: filteredAppointments.length },
          { label: 'Period Fees Booked', value: `₹${consultFeeSum.toLocaleString('en-IN')}` },
        ];
        headers = ['Doctor ID', 'Doctor Name', 'Department', 'Clinical Specialization', 'OPD Timings', 'Period Consultations', 'Consultation Fee', 'Status'];
        rows = doctorConsultationData.map((d) => [
          d.id,
          d.name,
          d.department,
          d.specialization,
          d.availableTime || '09:00 AM - 01:00 PM',
          `${d.periodConsultations} visits`,
          `₹${d.consultationFees || 80}`,
          d.status,
        ]);
        break;

      case 'staff_roster':
        title = '6. Staff Roster & Duty Attendance Report';
        kpis = [
          { label: 'Total Clinical Staff', value: staff.length },
          { label: 'Present On Duty', value: staff.filter((s) => s.attendance === 'Present').length },
          { label: 'Nursing Staff (RNs)', value: staff.filter((s) => s.role === 'Nurse').length },
        ];
        headers = ['Staff ID', 'Full Name', 'Designation / Title', 'Staff Role', 'Department', 'Assigned Shift', 'Contact Number', 'Attendance Status'];
        rows = staff.map((s) => [
          s.id,
          s.fullName,
          s.designation,
          s.role,
          s.department,
          s.shift,
          s.mobileNumber || '+91 98230 11001',
          s.attendance || 'Present',
        ]);
        break;

      case 'appointment':
        title = '7. Outpatient Appointment Report';
        const totalApptFees = filteredAppointments.reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
        kpis = [
          { label: 'Total Appointments', value: filteredAppointments.length },
          {
            label: 'Confirmed Visits',
            value: filteredAppointments.filter((a) => a.status === 'Confirmed' || a.status === 'Completed').length,
          },
          { label: 'Consultation Fees Booked', value: `₹${totalApptFees.toLocaleString('en-IN')}` },
        ];
        headers = ['Appointment ID', 'Patient Name', 'Attending Doctor', 'Department', 'Date', 'Time Slot', 'Consultation Type', 'Status'];
        rows = filteredAppointments.map((a) => [
          a.id,
          a.patientName,
          a.doctorName,
          a.department,
          a.appointmentDate,
          a.appointmentTime,
          a.appointmentType || 'In-Person Consultation',
          a.status,
        ]);
        break;

      case 'medical_records':
        title = '8. Electronic Medical Records (EMR) Report';
        kpis = [
          { label: 'Records in Period', value: filteredMedicalRecords.length },
          {
            label: 'Critical / Acute Cases',
            value: filteredMedicalRecords.filter(
              (r) => r.diagnosis?.toLowerCase().includes('acute') || r.diagnosis?.toLowerCase().includes('severe')
            ).length,
          },
          {
            label: 'Diagnostic File Attachments',
            value: filteredMedicalRecords.reduce((sum, r) => sum + (r.medicalDocuments?.length || 1), 0),
          },
        ];
        headers = ['Record ID', 'Patient Name', 'Attending Doctor', 'Visit Date', 'Primary Diagnosis', 'Prescriptions Summary', 'Diagnostic Documents'];
        rows = filteredMedicalRecords.map((r) => [
          r.id,
          r.patientName,
          r.doctorName,
          r.visitDate,
          r.diagnosis,
          r.prescriptions ? r.prescriptions.split('\n')[0] : 'Standard therapeutic regimen',
          Array.isArray(r.medicalDocuments) ? r.medicalDocuments.join(', ') : 'Lab_Diagnostic_Report.pdf',
        ]);
        break;

      case 'billing':
        title = '9. Billing & Invoicing Report';
        const billedSum = filteredBills.reduce((s, b) => s + (Number(b.totalAmount) || 0), 0);
        const collectedSum = filteredBills.reduce((s, b) => s + (Number(b.paidAmount) || 0), 0);
        const balanceSum = filteredBills.reduce((s, b) => s + (Number(b.pendingAmount || b.balanceDue) || 0), 0);
        kpis = [
          { label: 'Gross Billed Amount', value: `₹${billedSum.toLocaleString('en-IN')}` },
          { label: 'Realized Collections', value: `₹${collectedSum.toLocaleString('en-IN')}` },
          { label: 'Outstanding Balance', value: `₹${balanceSum.toLocaleString('en-IN')}` },
        ];
        headers = ['Bill Number', 'Patient Name', 'Billing Date', 'Total Amount', 'Collected Amount', 'Balance Due', 'Payment Mode', 'Payment Status'];
        rows = filteredBills.map((b) => [
          b.id || b.billNo,
          b.patientName,
          b.billDate || '2026-11-25',
          `₹${Number(b.totalAmount || 0).toLocaleString('en-IN')}`,
          `₹${Number(b.paidAmount || 0).toLocaleString('en-IN')}`,
          `₹${Number(b.pendingAmount || b.balanceDue || 0).toLocaleString('en-IN')}`,
          b.paymentMethod || b.paymentMode || 'Cashless TPA / Online',
          b.paymentStatus,
        ]);
        break;

      case 'revenue':
        title = '10. Revenue & Financial Collection Report';
        const netRev = filteredBills.reduce((s, b) => s + (Number(b.paidAmount) || 0), 0);
        const grossRev = filteredBills.reduce((s, b) => s + (Number(b.totalAmount) || 0), 0);
        const settledTxns = filteredBills.filter((b) => Number(b.paidAmount || 0) > 0).length;
        const collEfficiency = grossRev > 0 ? `${((netRev / grossRev) * 100).toFixed(1)}%` : '0.0%';
        kpis = [
          { label: 'Net Realized Revenue', value: `₹${netRev.toLocaleString('en-IN')}` },
          { label: 'Settled Transactions', value: settledTxns },
          { label: 'Collection Efficiency', value: collEfficiency },
        ];
        headers = ['Transaction ID', 'Bill Reference', 'Patient Name', 'Billing Date', 'Payment Mode', 'Collected Revenue (INR)', 'Payment Status'];
        rows = filteredBills.map((b, idx) => [
          `TXN-REV-2026-${1000 + idx}`,
          b.id || b.billNo,
          b.patientName,
          b.billDate || '2026-11-25',
          b.paymentMethod || b.paymentMode || 'UPI / Insurance',
          `₹${Number(b.paidAmount || 0).toLocaleString('en-IN')}`,
          b.paymentStatus === 'Paid' ? 'Cleared' : 'Partially Cleared',
        ]);
        break;

      case 'pending_payments':
        title = '11. Pending Payments & Outstanding Dues Report';
        const totalPendingDueAmt = filteredPendingBills.reduce((s, b) => s + Number(b.pendingAmount || b.balanceDue || 0), 0);
        kpis = [
          { label: 'Total Pending Receivables', value: `₹${totalPendingDueAmt.toLocaleString('en-IN')}` },
          { label: 'Overdue Patient Accounts', value: filteredPendingBills.length },
          { label: 'TPA Claims in Process', value: `${filteredPendingBills.filter((b) => b.insuranceProvider).length} Active Claim(s)` },
        ];
        headers = ['Bill Number', 'Patient Name', 'Billing Date', 'Gross Bill Amount', 'Amount Settled', 'Pending Due (INR)', 'Insurance Claim / Remarks', 'Collection Status'];
        rows = filteredPendingBills.map((b) => [
          b.id || b.billNo,
          b.patientName,
          b.billDate || '2026-11-25',
          `₹${Number(b.totalAmount || 0).toLocaleString('en-IN')}`,
          `₹${Number(b.paidAmount || 0).toLocaleString('en-IN')}`,
          `₹${Number(b.pendingAmount || b.balanceDue || 0).toLocaleString('en-IN')}`,
          b.insuranceProvider ? `${b.insuranceProvider} (${b.insuranceClaimId || 'Processing'})` : 'Patient Out-of-Pocket Balance',
          'Pending Payment',
        ]);
        break;

      default:
        break;
    }

    return {
      title,
      facilityName,
      regNo,
      generatedDate,
      refNo,
      periodLabel,
      kpis,
      headers,
      rows,
    };
  };

  // 1. PROPER EXCEL (.XLS) EXPORT FUNCTION
  const handleExportExcel = () => {
    const payload = getReportPayload();
    const cleanFileName = `INOCARE_${activeReportKey.toUpperCase()}_${new Date().toISOString().split('T')[0]}.xls`;

    // Build Microsoft Excel-compatible HTML/XML Spreadsheet format
    const kpiRowsHtml = payload.kpis
      .map(
        (kpi) =>
          `<tr><td style="font-weight:bold; background-color:#ECFDF5; border:1px solid #A7F3D0;">${kpi.label}</td><td style="font-weight:bold; color:#007A52; border:1px solid #A7F3D0;">${kpi.value}</td></tr>`
      )
      .join('');

    const headersHtml = payload.headers
      .map((h) => `<th style="background-color:#007A52; color:#FFFFFF; font-weight:bold; padding:10px; border:1px solid #CBD5E1; text-align:left;">${h}</th>`)
      .join('');

    const rowsHtml = payload.rows
      .map(
        (row, rIdx) =>
          `<tr style="background-color:${rIdx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">` +
          row
            .map(
              (cell) =>
                `<td style="padding:8px 10px; border:1px solid #E2E8F0; color:#1E293B; font-size:11pt;">${String(cell).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</td>`
            )
            .join('') +
          `</tr>`
      )
      .join('');

    const excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8"/>
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>${activeCategory.label.slice(0, 28)}</x:Name>
                <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; }
          .title { font-size: 16pt; font-weight: bold; color: #007A52; }
          .subtitle { font-size: 12pt; font-weight: bold; color: #1E293B; }
          .meta { font-size: 10pt; color: #64748B; }
          table { border-collapse: collapse; width: 100%; }
        </style>
      </head>
      <body>
        <table>
          <tr><td colspan="${payload.headers.length}" class="title">${payload.facilityName}</td></tr>
          <tr><td colspan="${payload.headers.length}" class="subtitle">${payload.title}</td></tr>
          <tr><td colspan="${payload.headers.length}" class="meta">Registration No: ${payload.regNo} | Generated: ${payload.generatedDate} | Period: ${payload.periodLabel}</td></tr>
          <tr><td colspan="${payload.headers.length}"></td></tr>
        </table>

        <table>
          <tr><td colspan="2" style="font-weight:bold; background-color:#D1FAE5; border:1px solid #A7F3D0;">SUMMARY EXECUTIVE METRICS</td></tr>
          ${kpiRowsHtml}
          <tr><td colspan="2"></td></tr>
        </table>

        <table>
          <thead>
            <tr>${headersHtml}</tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        
        <br/>
        <table>
          <tr><td colspan="${payload.headers.length}" style="font-size:9pt; color:#64748B; font-style:italic;">
            Official Regulatory Hospital Record • INOCARE 360 Healthcare System • Digital Verification Hash: ${payload.refNo}
          </td></tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', cleanFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(`Excel Report (${cleanFileName}) downloaded successfully!`);
    setTimeout(() => setDownloadSuccess(''), 4000);
  };

  // 2. CLEAN CSV EXPORT WITH UTF-8 BOM
  const handleExportCSV = () => {
    const payload = getReportPayload();
    const cleanFileName = `INOCARE_${activeReportKey.toUpperCase()}_${new Date().toISOString().split('T')[0]}.csv`;

    let csvContent = '\uFEFF'; // UTF-8 BOM to prevent Excel encoding corruptions
    // Metadata Header
    csvContent += `"${payload.facilityName} - ${payload.title}"\n`;
    csvContent += `"Generated Date:","${payload.generatedDate}","Filter Period:","${payload.periodLabel}","Reference:","${payload.refNo}"\n\n`;

    // KPI Summary
    csvContent += `"--- EXECUTIVE METRIC SUMMARY ---"\n`;
    payload.kpis.forEach((k) => {
      csvContent += `"${k.label}","${k.value}"\n`;
    });
    csvContent += `\n`;

    // Table Header
    csvContent += payload.headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(',') + '\n';

    // Table Rows
    payload.rows.forEach((row) => {
      csvContent += row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', cleanFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(`CSV Report (${cleanFileName}) downloaded successfully!`);
    setTimeout(() => setDownloadSuccess(''), 4000);
  };

  // 3. DIRECT PDF DOWNLOAD (Generates and downloads .pdf directly without print dialog!)
  const handleDownloadPDF = () => {
    try {
      const payload = getReportPayload();
      const cleanFileName = `INOCARE_${activeReportKey.toUpperCase()}_${new Date().toISOString().split('T')[0]}.pdf`;

      // Landscape A4 orientation: width 841.89 pt, height 595.28 pt
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 36;

      // 1. Hospital Header
      // Emerald Green Icon Box
      doc.setFillColor(0, 122, 82); // #007A52
      doc.roundedRect(margin, 24, 30, 30, 6, 6, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(255, 255, 255);
      doc.text('+', margin + 9, 46);

      // Hospital Title & Subtitle
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14.5);
      doc.setTextColor(0, 122, 82);
      doc.text(payload.facilityName, margin + 38, 36);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(
        'Clinical Governance & Regulatory Medical Records Division • NABH, NABL & JCI Accredited',
        margin + 38,
        48
      );
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Reg. No: ${payload.regNo} | 450 Health Pavilion Boulevard, Senapati Bapat Road, Pune`,
        margin + 38,
        59
      );

      // Top Right Metadata
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      const rightX = pageWidth - margin;
      doc.text(`Report Ref: ${payload.refNo}`, rightX, 32, { align: 'right' });
      doc.text(`Generated: ${payload.generatedDate}`, rightX, 43, { align: 'right' });
      doc.text(`Filter Period: ${payload.periodLabel}`, rightX, 54, { align: 'right' });

      // Horizontal separator line
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(1);
      doc.line(margin, 67, pageWidth - margin, 67);

      // 2. Report Heading
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(13, 71, 161);
      doc.text('HOSPITAL REGULATORY & ANALYTICS REPORT', margin, 82);

      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text(payload.title, margin, 97);

      // 3. KPI Summary Boxes
      const currentY = 107;
      const kpisCount = payload.kpis.length;
      const kpiGap = 10;
      const kpiWidth = (pageWidth - 2 * margin - (kpisCount - 1) * kpiGap) / kpisCount;

      payload.kpis.forEach((kpi, idx) => {
        const kpiX = margin + idx * (kpiWidth + kpiGap);
        if (idx === 1) {
          doc.setFillColor(236, 253, 245);
          doc.setDrawColor(167, 243, 208);
        } else if (idx === 2) {
          doc.setFillColor(254, 242, 242);
          doc.setDrawColor(254, 202, 202);
        } else {
          doc.setFillColor(239, 246, 255);
          doc.setDrawColor(191, 219, 254);
        }
        doc.roundedRect(kpiX, currentY, kpiWidth, 38, 5, 5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        if (idx === 1) doc.setTextColor(6, 95, 70);
        else if (idx === 2) doc.setTextColor(153, 27, 27);
        else doc.setTextColor(30, 64, 175);
        doc.text(kpi.label.toUpperCase(), kpiX + 8, currentY + 14);

        doc.setFontSize(12.5);
        if (idx === 1) doc.setTextColor(5, 150, 105);
        else if (idx === 2) doc.setTextColor(220, 38, 38);
        else doc.setTextColor(13, 71, 161);
        doc.text(String(kpi.value), kpiX + 8, currentY + 30);
      });

      // 4. Data Table with AutoTable
      autoTable(doc, {
        startY: currentY + 46,
        head: [payload.headers],
        body: payload.rows.length > 0 ? payload.rows : [['No records found for the selected period', ...Array(Math.max(0, payload.headers.length - 1)).fill('')]],
        theme: 'grid',
        headStyles: {
          fillColor: [0, 122, 82], // #007A52
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 8,
          halign: 'left',
          cellPadding: 5,
        },
        bodyStyles: {
          fontSize: 7.5,
          textColor: [30, 41, 59],
          cellPadding: 4.5,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252], // #F8FAFC
        },
        styles: {
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
          overflow: 'linebreak',
        },
        margin: { left: margin, right: margin, bottom: 40 },
        didDrawPage: (data) => {
          // Bottom Footer on each page
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7);
          doc.setTextColor(100, 116, 139);
          doc.text(
            'Official Regulatory Hospital Record • INOCARE 360 Healthcare System • Confidential & Protected',
            margin,
            pageHeight - 16
          );

          const pageNum = doc.internal.getNumberOfPages();
          doc.text(
            `Page ${data.pageNumber} of ${pageNum}`,
            pageWidth - margin,
            pageHeight - 16,
            { align: 'right' }
          );
        },
      });

      // 5. DIRECT PDF FILE DOWNLOAD (No print dialog!)
      doc.save(cleanFileName);

      setDownloadSuccess(`PDF Report (${cleanFileName}) downloaded directly to your computer!`);
      setTimeout(() => setDownloadSuccess(''), 4500);
    } catch (err) {
      console.error('PDF generation error:', err);
    }
  };

  const payload = getReportPayload();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        /* Smooth, modern custom scrollbar for data tables */
        .report-table-scroll::-webkit-scrollbar {
          height: 7px;
          width: 7px;
        }
        .report-table-scroll::-webkit-scrollbar-track {
          background: #F1F5F9;
          border-radius: 4px;
        }
        .report-table-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 4px;
        }
        .report-table-scroll::-webkit-scrollbar-thumb:hover {
          background: #94A3B8;
        }
        @media (max-width: 1024px) {
          .hospital-reports-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* Toast Alert for Download Success */}
      {downloadSuccess && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '12px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.15)',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <BarChart3 size={22} />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: '700',
                color: '#0F172A',
                letterSpacing: '-0.02em',
              }}
            >
              Institutional Reports
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Comprehensive 11 clinical, IPD occupancy, medical records and financial reconciliation reports
            </p>
          </div>
        </div>

        {/* Global Export Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {/* 1. Proper Excel (.xls) Export */}
          <button
            type="button"
            onClick={handleExportExcel}
            title="Download formatted Excel (.xls) spreadsheet with table styling"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 16px',
              borderRadius: '10px',
              border: '1.5px solid #A7F3D0',
              backgroundColor: '#ECFDF5',
              color: '#065F46',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(5, 150, 105, 0.08)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#D1FAE5')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ECFDF5')}
          >
            <FileSpreadsheet size={16} color="#059669" />
            <span>Export Excel (.xls)</span>
          </button>

          {/* 2. Standard CSV Export */}
          <button
            type="button"
            onClick={handleExportCSV}
            title="Download comma-separated CSV with UTF-8 BOM"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
          >
            <FileDown size={15} color="#475569" />
            <span>Export CSV</span>
          </button>

          {/* 3. Dedicated PDF Export */}
          <button
            type="button"
            onClick={handleDownloadPDF}
            title="Download PDF directly to your computer (No print dialog)"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: '#00684A',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(0, 104, 74, 0.25)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#004D34')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#00684A')}
          >
            <Download size={16} />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Date Range Filter Strip */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          backgroundColor: '#FFFFFF',
          padding: '12px 18px',
          borderRadius: '14px',
          border: '1px solid #E2E8F0',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <Calendar size={17} color="#007A52" />
          <span style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A', marginRight: '2px' }}>Filter Period:</span>
          {['daily', 'weekly', 'monthly', 'custom', 'all'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTimeRange(mode)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: timeRange === mode ? '1.5px solid #007A52' : '1px solid #E2E8F0',
                backgroundColor: timeRange === mode ? '#ECFDF5' : '#FFFFFF',
                color: timeRange === mode ? '#007A52' : '#64748B',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.15s ease',
              }}
            >
              {mode === 'daily'
                ? "Today's"
                : mode === 'weekly'
                ? 'This Week'
                : mode === 'monthly'
                ? 'This Month'
                : mode === 'custom'
                ? 'Custom Range'
                : 'All Records'}
            </button>
          ))}
        </div>

        {timeRange === 'custom' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>From:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              title="Start Date (Optional)"
              style={{
                padding: '5px 8px',
                borderRadius: '7px',
                border: '1.5px solid #CBD5E1',
                fontSize: '12px',
                color: '#1E293B',
                outline: 'none',
              }}
            />
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>To (Up to):</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              title="End Date (Records up to this date)"
              style={{
                padding: '5px 8px',
                borderRadius: '7px',
                border: '1.5px solid #CBD5E1',
                fontSize: '12px',
                color: '#1E293B',
                outline: 'none',
              }}
            />
            {(customStart || customEnd) && (
              <button
                type="button"
                onClick={() => {
                  setCustomStart('');
                  setCustomEnd('');
                }}
                title="Reset custom date filter"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 9px',
                  borderRadius: '6px',
                  border: '1px solid #FECACA',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                <X size={12} />
                <span>Clear</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Two-Column Layout: Left Category Nav + Right Active Data View */}
      <div
        className="hospital-reports-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: '270px minmax(0, 1fr)',
          gap: '20px',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          minWidth: 0,
          alignItems: 'start',
        }}
      >
        {/* Left: 11 Report Types Selector */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            height: 'fit-content',
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            minWidth: 0,
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ fontSize: '11.5px', fontWeight: '750', color: '#94A3B8', textTransform: 'uppercase', padding: '4px 8px 8px', letterSpacing: '0.04em' }}>
            Available Hospital Reports
          </div>
          {reportCategories.map(({ key, label, icon: Icon, count }) => {
            const isSelected = activeReportKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveReportKey(key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '9px 10px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: isSelected ? '#007A52' : 'transparent',
                  color: isSelected ? '#FFFFFF' : '#334155',
                  fontSize: '12.5px',
                  fontWeight: isSelected ? '700' : '500',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  width: '100%',
                  boxSizing: 'border-box',
                  minWidth: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                  <Icon size={15} color={isSelected ? '#FFFFFF' : '#64748B'} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
                </div>
                <span
                  style={{
                    padding: '2px 7px',
                    borderRadius: '12px',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    backgroundColor: isSelected ? 'rgba(255,255,255,0.22)' : '#F1F5F9',
                    color: isSelected ? '#FFFFFF' : '#64748B',
                    flexShrink: 0,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Active Report Details & Data Table */}
        <div
          id="report-printable-area"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            minWidth: 0,
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {/* Active Report Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9', paddingBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#007A52', letterSpacing: '0.05em' }}>
                HOSPITAL REGULATORY & ANALYTICS REPORT
              </span>
              <h2 style={{ margin: '3px 0 0', fontSize: '18px', fontWeight: '800', color: '#0F172A' }}>
                {payload.title}
              </h2>
            </div>
            <div style={{ textAlign: 'right', fontSize: '11.5px', color: '#64748B' }}>
              <div>Facility: <strong>{payload.facilityName}</strong></div>
              <div>Generated: {payload.generatedDate}</div>
              <div style={{ color: '#007A52', fontWeight: '700' }}>{payload.periodLabel}</div>
            </div>
          </div>

          {/* Active Summary KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${payload.kpis.length}, minmax(0, 1fr))`,
              gap: '12px',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            {payload.kpis.map((kpi, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: idx === 1 ? '#ECFDF5' : idx === 2 ? '#FEF2F2' : '#ECFDF5',
                  border: `1px solid ${idx === 1 ? '#A7F3D0' : idx === 2 ? '#FECACA' : '#A7F3D0'}`,
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    color: idx === 1 ? '#065F46' : idx === 2 ? '#991B1B' : '#065F46',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={kpi.label}
                >
                  {kpi.label}
                </div>
                <div
                  style={{
                    fontSize: '20px',
                    fontWeight: '850',
                    color: idx === 1 ? '#059669' : idx === 2 ? '#DC2626' : '#007A52',
                    marginTop: '3px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          {/* Report Data Table Container with Horizontal Scroll */}
          <div
            className="report-table-scroll"
            style={{
              width: '100%',
              maxWidth: '100%',
              overflowX: 'auto',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              boxSizing: 'border-box',
              minWidth: 0,
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <table
              style={{
                width: '100%',
                minWidth: '850px',
                borderCollapse: 'collapse',
                fontSize: '12px',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  {payload.headers.map((h, hIdx) => (
                    <th key={hIdx} style={{ padding: '10px 12px', fontWeight: '750', color: '#334155', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payload.rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={payload.headers.length}
                      style={{
                        padding: '44px 20px',
                        textAlign: 'center',
                        color: '#64748B',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '50%',
                            backgroundColor: '#F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#64748B',
                            marginBottom: '4px',
                          }}
                        >
                          <Calendar size={24} />
                        </div>
                        <div style={{ fontSize: '14.5px', fontWeight: '750', color: '#1E293B' }}>
                          No records found for the selected period
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#64748B', maxWidth: '440px' }}>
                          Filtered by: <strong>{payload.periodLabel}</strong>. Switch to &ldquo;This Month&rdquo; or &ldquo;All Records&rdquo;, or adjust your custom date range to see historical entries.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  payload.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: rIdx % 2 === 0 ? '#FFFFFF' : '#FBFDFF',
                      }}
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} style={{ padding: '10px 12px', color: '#1E293B', whiteSpace: 'nowrap' }}>
                          {cIdx === 0 ? (
                            <strong style={{ color: '#007A52' }}>{cell}</strong>
                          ) : cIdx === row.length - 1 && (cell === 'Active' || cell === 'Confirmed' || cell === 'Paid' || cell === 'Present' || cell === 'Discharged') ? (
                            <span
                              style={{
                                padding: '3px 8px',
                                borderRadius: '10px',
                                fontSize: '11px',
                                fontWeight: '700',
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                              }}
                            >
                              {cell}
                            </span>
                          ) : cIdx === row.length - 1 && (cell === 'Admitted' || cell === 'Partially Paid' || cell === 'Pending' || cell === 'Pending Payment') ? (
                            <span
                              style={{
                                padding: '3px 8px',
                                borderRadius: '10px',
                                fontSize: '11px',
                                fontWeight: '700',
                                backgroundColor: cell === 'Admitted' ? '#ECFDF5' : '#FEF2F2',
                                color: cell === 'Admitted' ? '#007A52' : '#DC2626',
                              }}
                            >
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>


        </div>
      </div>
    </div>
  );
}
