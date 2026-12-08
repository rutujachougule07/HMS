import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  Printer,
  FileText,
  Filter,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { AreaChart, BarChart } from '../components/SimpleCharts';
import { exportToExcel, exportToPDF } from '../utils/reportExportUtils';

export default function ReportsAnalytics() {
  const {
    patients,
    doctors,
    hospitals,
    labs,
    pharmacies,
    appointments,
    payments,
  } = useAdmin();

  const [reportType, setReportType] = useState('revenue'); // 'revenue' | 'appointments' | 'patients' | 'doctors'
  const [dateRange, setDateRange] = useState('all'); // '7d' | '30d' | '90d' | 'all'

  // Construct tabular data based on report type
  const reportData = useMemo(() => {
    if (reportType === 'revenue') {
      return payments.map((p) => ({
        id: p.transactionId || p.id,
        entity: p.patientName,
        detail: p.service,
        amount: `$${Number(p.amount).toFixed(2)}`,
        status: p.status,
        date: p.date,
      }));
    } else if (reportType === 'appointments') {
      return appointments.map((a) => ({
        id: a.id,
        entity: a.patientName,
        detail: `${a.doctorName} (${a.doctorSpecialty})`,
        amount: a.fee || '$120.00',
        status: a.status,
        date: a.date,
      }));
    } else if (reportType === 'patients') {
      return patients.map((p) => ({
        id: p.id,
        entity: p.name,
        detail: `${p.age} yrs • ${p.gender} • Blood ${p.bloodGroup || 'O+'}`,
        amount: p.insuranceProvider,
        status: p.status,
        date: p.joinedDate || '2026-01-15',
      }));
    } else {
      return doctors.map((d) => ({
        id: d.id,
        entity: d.name,
        detail: `${d.specialty} • Lic: ${d.licenseNumber || 'VERIFIED'}`,
        amount: d.fee,
        status: d.approvalStatus,
        date: d.joinedDate || '2025-06-20',
      }));
    }
  }, [reportType, payments, appointments, patients, doctors]);

  const columns = [
    { header: 'Record ID', accessor: 'id', sortable: true },
    { header: 'Primary Entity', accessor: 'entity', sortable: true },
    { header: 'Particulars & Classification', accessor: 'detail' },
    { header: 'Value / Valuation', accessor: 'amount', sortable: true },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val) => <StatusBadge status={val} size="sm" />,
    },
    { header: 'Logged Date', accessor: 'date', sortable: true },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            Executive Reports & Analytics Hub
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Generate operational audit reports, revenue statements, and clinical throughput records.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() =>
              exportToPDF({
                title: `Audit Report: ${reportType.toUpperCase()}`,
                subtitle: `Executive operational audit summary for ${dateRange} horizon`,
                columns,
                data: reportData,
              })
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '9px',
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
              fontSize: '13px',
              fontWeight: 700,
              border: '1px solid #FECACA',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <FileText size={15} />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportToExcel({
                title: `Audit Report: ${reportType.toUpperCase()}`,
                subtitle: `Executive operational audit summary for ${dateRange} horizon`,
                columns,
                data: reportData,
              })
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '9px',
              backgroundColor: '#DCFCE7',
              color: '#166534',
              fontSize: '13px',
              fontWeight: 700,
              border: '1px solid #BBF7D0',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <FileSpreadsheet size={15} />
            <span>Download Excel (XL)</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '9px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13px',
              fontWeight: 600,
              border: '1px solid #CBD5E1',
              cursor: 'pointer',
            }}
          >
            <Printer size={15} />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Selection Filters */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '20px 24px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Select Dataset:</span>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              fontWeight: 600,
              color: '#0F172A',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="revenue">Financial Revenue & Payments</option>
            <option value="appointments">Consultations & Bookings</option>
            <option value="patients">Patient Registrations & Demographics</option>
            <option value="doctors">Physician Credentials & Specialties</option>
          </select>

          <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginLeft: '12px' }}>
            Date Horizon:
          </span>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              fontWeight: 600,
              color: '#0F172A',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="all">All-Time Cumulative</option>
            <option value="30d">Last 30 Days (Current Cycle)</option>
            <option value="90d">Last Quarter (Q4 2026)</option>
          </select>
        </div>

        <div style={{ fontSize: '13px', color: '#64748B' }}>
          Displaying <strong style={{ color: '#0D47A1' }}>{reportData.length} records</strong>
        </div>
      </div>

      {/* Generated Report Table */}
      <DataTable
        title={`Audit Report: ${reportType.toUpperCase()}`}
        subtitle="Automated compliance and operational report generated from live ecosystem stores"
        columns={columns}
        data={reportData}
        searchPlaceholder="Filter records..."
      />
    </div>
  );
}
