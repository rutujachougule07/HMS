import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  DollarSign,
  RotateCcw,
  Download,
  CheckCircle,
  XCircle,
  FileText,
  ShieldCheck,
  Receipt,
  Plus,
  Calendar,
  Clock,
  User,
  Building2,
  AlertTriangle,
  TrendingUp,
  Activity,
  Filter,
  Layers,
  Eye,
  Printer,
  RefreshCw,
  AlertCircle,
  Check,
  Send,
  PieChart,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import AdminStatCard from '../components/AdminStatCard';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PaymentManagement() {
  const { payments = [], refundPayment, processRefund, addPayment, updatePaymentStatus } = useAdmin();

  // Active Main Tab: 'ledger' | 'refunds' | 'failed' | 'analytics'
  const [activeTab, setActiveTab] = useState('ledger');

  // Sub-filter for Ledger: 'ALL' | 'Paid' | 'Pending' | 'Failed' | 'Refunded'
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Modals State
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [viewReceiptModalOpen, setViewReceiptModalOpen] = useState(false);
  const [recordPaymentModalOpen, setRecordPaymentModalOpen] = useState(false);
  const [refundModal, setRefundModal] = useState({
    open: false,
    payment: null,
    amount: '',
    reason: 'Patient cancelled consultation 24h prior',
    customReason: '',
    method: 'Original Payment Source',
    notes: '',
  });
  const [failureLogModal, setFailureLogModal] = useState({ open: false, payment: null });

  // Record Offline / Manual Payment Form State
  const [newPayForm, setNewPayForm] = useState({
    patientName: '',
    patientId: `INO-PT-${Math.floor(1000 + Math.random() * 9000)}`,
    service: 'Specialist Outpatient Consultation',
    department: 'General Medicine',
    doctor: 'Dr. Arthur Pendelton',
    amount: 100.0,
    gateway: 'Counter POS Machine',
    method: 'Credit Card (Visa / Mastercard POS)',
    status: 'Paid',
    notes: 'Walk-in hospital counter billing',
  });

  // ------------------ KPI Figures ------------------
  const totalTransactionsCount = payments.length;

  const paidPayments = payments.filter((p) => p.status === 'Paid');
  const pendingPayments = payments.filter((p) => p.status === 'Pending');
  const failedPayments = payments.filter((p) => p.status === 'Failed');
  const refundedPayments = payments.filter((p) => p.status === 'Refunded');

  const grossSettled = paidPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalPendingAmount = pendingPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalFailedAmount = failedPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalRefundedAmount = refundedPayments.reduce(
    (sum, p) => sum + (Number(p.refundAmount || p.amount) || 0),
    0
  );
  const netRevenue = Math.max(0, grossSettled - totalRefundedAmount);

  // ------------------ Filtered Data ------------------
  const filteredLedger = useMemo(() => {
    if (statusFilter === 'ALL') return payments;
    return payments.filter((p) => p.status === statusFilter);
  }, [payments, statusFilter]);

  // ------------------ Handlers ------------------
  // 1. Open Full Refund Modal
  const handleOpenRefundModal = (payment) => {
    setRefundModal({
      open: true,
      payment,
      amount: String(payment.amount || ''),
      reason: 'Patient cancelled consultation 24h prior',
      customReason: '',
      method: payment.method?.includes('Cashless') ? 'Insurance Credit Reversal' : 'Original Payment Source',
      notes: `Authorization reference: AUDIT-REF-${Date.now().toString().slice(-4)}`,
    });
  };

  const handleConfirmRefund = (e) => {
    e.preventDefault();
    if (!refundModal.payment) return;

    const finalReason =
      refundModal.reason === 'Other' && refundModal.customReason
        ? refundModal.customReason
        : refundModal.reason;

    if (processRefund) {
      processRefund(refundModal.payment.id, {
        amount: Number(refundModal.amount) || refundModal.payment.amount,
        reason: finalReason,
        method: refundModal.method,
        notes: refundModal.notes,
        approvedBy: 'Super Admin',
      });
    } else {
      refundPayment(refundModal.payment.id, finalReason);
    }

    showToast(`✓ Refund of $${Number(refundModal.amount || refundModal.payment.amount).toFixed(2)} issued successfully.`);
    setRefundModal({ open: false, payment: null, amount: '', reason: '', customReason: '', method: '', notes: '' });
  };

  // 2. Mark Pending Payment as Paid
  const handleMarkPaymentSettled = (payment) => {
    updatePaymentStatus(payment.id, 'Paid');
    showToast(`✓ Payment ${payment.transactionId} marked as Settled / Paid.`);
  };

  // 3. Retry Notification for Failed Transaction
  const handleSendFailedPaymentReminder = (payment) => {
    showToast(`✉ Payment recovery link sent to ${payment.patientName || 'patient'} via SMS & Email.`);
  };

  // 4. Record Manual Payment
  const handleSaveManualPayment = (e) => {
    e.preventDefault();
    addPayment(newPayForm);
    setRecordPaymentModalOpen(false);
    showToast(`✓ Payment of $${Number(newPayForm.amount).toFixed(2)} recorded successfully.`);
    setNewPayForm({
      patientName: '',
      patientId: `INO-PT-${Math.floor(1000 + Math.random() * 9000)}`,
      service: 'Specialist Outpatient Consultation',
      department: 'General Medicine',
      doctor: 'Dr. Arthur Pendelton',
      amount: 100.0,
      gateway: 'Counter POS Machine',
      method: 'Credit Card (Visa / Mastercard POS)',
      status: 'Paid',
      notes: 'Walk-in hospital counter billing',
    });
  };

  // ------------------ Data Columns ------------------
  // 1. All Payments & Ledger Columns
  const ledgerColumns = [
    {
      header: 'Transaction ID & Time',
      accessor: 'transactionId',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#0D47A1', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>{val || row.id}</span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                backgroundColor: '#EFF6FF',
                color: '#1E40AF',
                padding: '1px 5px',
                borderRadius: '4px',
              }}
            >
              {row.invoiceNumber || 'INV-2026'}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
            <Calendar size={11} /> {row.date} {row.time && `• ${row.time}`}
          </div>
        </div>
      ),
    },
    {
      header: 'Patient Payer',
      accessor: 'patientName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <User size={12} color="#64748B" /> {val || 'Patient'}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            ID: <strong>{row.patientId || 'INO-PT-REG'}</strong>
          </div>
        </div>
      ),
    },
    {
      header: 'Billed Service & Dept',
      accessor: 'service',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', maxWidth: '260px' }}>
            {val}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Building2 size={11} color="#0D47A1" /> {row.department || 'Outpatient Services'} {row.doctor && `• ${row.doctor}`}
          </div>
        </div>
      ),
    },
    {
      header: 'Gateway & Method',
      accessor: 'gateway',
      sortable: true,
      render: (val, row) => {
        let badgeBg = '#EFF6FF';
        let badgeColor = '#1D4ED8';
        if (val === 'Razorpay' || val?.includes('UPI')) {
          badgeBg = '#ECFDF5';
          badgeColor = '#065F46';
        } else if (val?.includes('Insurance')) {
          badgeBg = '#FEF3C7';
          badgeColor = '#92400E';
        }

        return (
          <div>
            <div style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', backgroundColor: badgeBg, color: badgeColor, fontSize: '11px', fontWeight: 800 }}>
              {val || 'Stripe'}
            </div>
            <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
              {row.method || 'Online Payment'}
            </div>
          </div>
        );
      },
    },
    {
      header: 'Amount',
      accessor: 'amount',
      sortable: true,
      render: (val, row) => {
        const isRefunded = row.status === 'Refunded';
        const isFailed = row.status === 'Failed';
        return (
          <div>
            <strong style={{ color: isRefunded ? '#DC2626' : isFailed ? '#94A3B8' : '#059669', fontSize: '14px' }}>
              {isRefunded && '-'}${Number(val || 0).toFixed(2)}
            </strong>
            <div style={{ fontSize: '10px', color: '#64748B' }}>USD</div>
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val) => <StatusBadge status={val} size="sm" />,
    },
  ];

  // Actions for All Payments Table
  const ledgerActions = [
    {
      label: 'Seen',
      tooltip: 'View Official Receipt & Invoice (पावती पहा)',
      type: 'view',
      icon: Eye,
      onClick: (p) => {
        setSelectedPayment(p);
        setViewReceiptModalOpen(true);
      },
    },
    {
      label: 'Refund',
      tooltip: 'Issue Full or Partial Refund (परतावा द्या)',
      icon: RotateCcw,
      color: '#DC2626',
      show: (p) => p.status === 'Paid',
      onClick: handleOpenRefundModal,
    },
    {
      label: 'Settle',
      tooltip: 'Mark Pending Payment as Paid (मंजूर करा)',
      icon: CheckCircle,
      color: '#059669',
      show: (p) => p.status === 'Pending',
      onClick: handleMarkPaymentSettled,
    },
    {
      label: 'Inspect',
      tooltip: 'View Failure Diagnostics (अयशस्वी कारण पहा)',
      icon: AlertCircle,
      color: '#DC2626',
      show: (p) => p.status === 'Failed',
      onClick: (p) => setFailureLogModal({ open: true, payment: p }),
    },
  ];

  // 2. Refund Records Table Columns
  const refundColumns = [
    {
      header: 'Refund Reference',
      accessor: 'refundId',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#DC2626' }}>{val || `RFD-${row.id}`}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            Orig TXN: <strong>{row.transactionId}</strong>
          </div>
        </div>
      ),
    },
    {
      header: 'Patient Profile',
      accessor: 'patientName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>Ref: {row.patientId}</div>
        </div>
      ),
    },
    {
      header: 'Refunded Service',
      accessor: 'service',
      render: (val) => <span style={{ fontSize: '12px', color: '#334155' }}>{val}</span>,
    },
    {
      header: 'Refund Amount',
      accessor: 'refundAmount',
      sortable: true,
      render: (val, row) => (
        <strong style={{ color: '#DC2626', fontSize: '14px' }}>
          -${Number(val || row.amount || 0).toFixed(2)}
        </strong>
      ),
    },
    {
      header: 'Reason & Justification',
      accessor: 'refundReason',
      render: (val) => (
        <div style={{ fontSize: '12px', color: '#475569', maxWidth: '280px' }}>
          {val || 'Patient cancellation'}
        </div>
      ),
    },
    {
      header: 'Method & Destination',
      accessor: 'refundMethod',
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B' }}>{val || row.method}</div>
          <div style={{ fontSize: '11px', color: '#059669', fontWeight: 700 }}>
            {row.refundStatus || 'Completed'}
          </div>
        </div>
      ),
    },
    {
      header: 'Date & Approver',
      accessor: 'refundDate',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{val || row.date}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            By: <strong>{row.refundApprovedBy || 'Super Admin'}</strong>
          </div>
        </div>
      ),
    },
  ];

  const refundActions = [
    {
      label: 'Seen',
      tooltip: 'View Original Transaction & Credit Note',
      type: 'view',
      icon: Eye,
      onClick: (p) => {
        setSelectedPayment(p);
        setViewReceiptModalOpen(true);
      },
    },
  ];

  // 3. Failed Transactions Table Columns
  const failedColumns = [
    {
      header: 'Failed Transaction ID',
      accessor: 'transactionId',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#DC2626' }}>{val || row.id}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            {row.date} • {row.time || '10:00 AM'}
          </div>
        </div>
      ),
    },
    {
      header: 'Patient Payer',
      accessor: 'patientName',
      sortable: true,
      render: (val) => <strong style={{ color: '#0F172A' }}>{val}</strong>,
    },
    {
      header: 'Attempted Service',
      accessor: 'service',
      render: (val) => <span style={{ fontSize: '12px', color: '#334155' }}>{val}</span>,
    },
    {
      header: 'Attempted Amount',
      accessor: 'amount',
      sortable: true,
      render: (val) => <strong style={{ color: '#64748B', fontSize: '14px' }}>${Number(val).toFixed(2)}</strong>,
    },
    {
      header: 'Gateway Error Reason',
      accessor: 'failureReason',
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#991B1B', fontSize: '12px', fontWeight: 600, maxWidth: '320px' }}>
          <AlertTriangle size={14} color="#DC2626" style={{ flexShrink: 0 }} />
          <span>{val || 'Card Declined or Gateway Timeout'}</span>
        </div>
      ),
    },
    {
      header: 'Resolution Status',
      accessor: 'settlementStatus',
      render: () => (
        <span style={{ fontSize: '11px', fontWeight: 800, color: '#DC2626', backgroundColor: '#FEE2E2', padding: '2px 8px', borderRadius: '4px' }}>
          FAILED (UNPAID)
        </span>
      ),
    },
  ];

  const failedActions = [
    {
      label: 'Diagnose',
      tooltip: 'Inspect Error Log',
      type: 'view',
      icon: Eye,
      onClick: (p) => setFailureLogModal({ open: true, payment: p }),
    },
    {
      label: 'Remind',
      tooltip: 'Send Payment Recovery Link to Patient',
      icon: Send,
      color: '#0D47A1',
      onClick: handleSendFailedPaymentReminder,
    },
    {
      label: 'Settle',
      tooltip: 'Mark as Manually Paid at Counter',
      icon: CheckCircle,
      color: '#059669',
      onClick: handleMarkPaymentSettled,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Toast Feedback */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle size={16} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Quick Actions */}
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
            Payment & Transaction Management
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Audit digital gateway transactions, supervise customer refund reversals, examine payment disputes, and monitor revenue throughput.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setRecordPaymentModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '9px',
              backgroundColor: '#0D47A1',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(13, 71, 161, 0.2)',
            }}
          >
            <Plus size={16} /> Record Manual Payment
          </button>
        </div>
      </div>

      {/* 5 Comprehensive KPI Revenue & Financial Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
        }}
      >
        <AdminStatCard
          title="Gross Revenue Collected"
          value={`$${grossSettled.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${paidPayments.length} Successful Transactions`}
          icon={CreditCard}
          trend="+12.8%"
          trendType="up"
          color="#047857"
          bgColor="#ECFDF5"
          onClick={() => {
            setActiveTab('ledger');
            setStatusFilter('Paid');
          }}
        />
        <AdminStatCard
          title="Net Hospital Revenue"
          value={`$${netRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle="Gross minus settled refunds"
          icon={TrendingUp}
          color="#0D47A1"
          bgColor="#EBF3FF"
          onClick={() => setActiveTab('analytics')}
        />
        <AdminStatCard
          title="Pending Settlements"
          value={`$${totalPendingAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${pendingPayments.length} In-transit / Pre-Auth`}
          icon={Clock}
          color="#D97706"
          bgColor="#FEF3C7"
          onClick={() => {
            setActiveTab('ledger');
            setStatusFilter('Pending');
          }}
        />
        <AdminStatCard
          title="Refunds Processed"
          value={`$${totalRefundedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${refundedPayments.length} Reversals Completed`}
          icon={RotateCcw}
          color="#7C3AED"
          bgColor="#F5F3FF"
          onClick={() => setActiveTab('refunds')}
        />
        <AdminStatCard
          title="Failed Transactions"
          value={`$${totalFailedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${failedPayments.length} Declined / Timeouts`}
          icon={AlertTriangle}
          color="#DC2626"
          bgColor="#FEF2F2"
          onClick={() => setActiveTab('failed')}
        />
      </div>

      {/* Main Tab Switcher Bar - matching LabManagement & PharmacyManagement */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '2px',
          overflowX: 'auto',
        }}
      >
        {[
          { key: 'ledger', label: `Online Payments & Ledger (${payments.length})`, icon: CreditCard },
          { key: 'refunds', label: `Refund Records (${refundedPayments.length})`, icon: RotateCcw },
          { key: 'failed', label: `Failed & Disputed (${failedPayments.length})`, icon: AlertTriangle },
          { key: 'analytics', label: 'Revenue & Gateway Analytics', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 20px',
                borderRadius: '8px 8px 0 0',
                border: 'none',
                background: isActive ? '#FFFFFF' : 'transparent',
                borderBottom: isActive ? '2.5px solid #0D47A1' : 'none',
                color: isActive ? '#0D47A1' : '#64748B',
                fontSize: '14px',
                fontWeight: isActive ? 800 : 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: ALL PAYMENTS & TRANSACTION HISTORY ================= */}
      {activeTab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Sub-Filter Pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: statusFilter === 'ALL' ? '#0D47A1' : '#F1F5F9',
                color: statusFilter === 'ALL' ? '#FFFFFF' : '#475569',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              All Payments ({payments.length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('Paid')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: statusFilter === 'Paid' ? '#059669' : '#ECFDF5',
                color: statusFilter === 'Paid' ? '#FFFFFF' : '#065F46',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              ● Successful / Paid ({paidPayments.length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('Pending')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: statusFilter === 'Pending' ? '#D97706' : '#FEF3C7',
                color: statusFilter === 'Pending' ? '#FFFFFF' : '#92400E',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              ⏳ Pending / Pre-Auth ({pendingPayments.length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('Failed')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: statusFilter === 'Failed' ? '#DC2626' : '#FEF2F2',
                color: statusFilter === 'Failed' ? '#FFFFFF' : '#991B1B',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              ✕ Failed ({failedPayments.length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('Refunded')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: statusFilter === 'Refunded' ? '#7C3AED' : '#F5F3FF',
                color: statusFilter === 'Refunded' ? '#FFFFFF' : '#6D28D9',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              🔄 Refunded ({refundedPayments.length})
            </button>
          </div>

          <DataTable
            title="Online Payments & Transaction Ledger"
            subtitle="Immutable audit record of all patient billings, digital payments, card captures, and insurance settlements"
            columns={ledgerColumns}
            data={filteredLedger}
            actions={ledgerActions}
            searchPlaceholder="Search by transaction ID, invoice, patient name, doctor, or gateway..."
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================= TAB 2: REFUND RECORDS MANAGEMENT ================= */}
      {activeTab === 'refunds' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <RotateCcw size={22} color="#1D4ED8" />
              <div>
                <div style={{ fontWeight: 800, color: '#1E3A8A', fontSize: '14px' }}>
                  Refund Audit & Reversal Control ({refundedPayments.length} Total Records)
                </div>
                <div style={{ fontSize: '12px', color: '#1E40AF' }}>
                  Track customer refunds, insurance chargebacks, cancellation reason codes, and authorized administrative reversed amounts.
                </div>
              </div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#DC2626' }}>
              Total Disbursed: -${totalRefundedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>

          <DataTable
            title="Authorized Refund & Reversal Records"
            subtitle="Complete audit trail of refunded payments, reason justifications, and destination accounts"
            columns={refundColumns}
            data={refundedPayments}
            actions={refundActions}
            searchPlaceholder="Search by refund ID, patient, transaction ID, or reason..."
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================= TAB 3: FAILED & DISPUTED PAYMENTS ================= */}
      {activeTab === 'failed' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <AlertTriangle size={22} color="#DC2626" />
              <div>
                <div style={{ fontWeight: 800, color: '#991B1B', fontSize: '14px' }}>
                  Gateway Decline & Failure Diagnostics ({failedPayments.length} Failed Transactions)
                </div>
                <div style={{ fontSize: '12px', color: '#B91C1C' }}>
                  Review technical gateway errors, 3D secure timeouts, card decline codes, and re-trigger patient payment links.
                </div>
              </div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#DC2626' }}>
              At Risk: ${totalFailedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>

          <DataTable
            title="Failed Gateway Transactions & Incomplete Payments"
            subtitle="Diagnose root causes for card declines, bank timeouts, and send direct payment recovery links"
            columns={failedColumns}
            data={failedPayments}
            actions={failedActions}
            searchPlaceholder="Search by transaction ID, patient name, or failure reason..."
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================= TAB 4: REVENUE & GATEWAY ANALYTICS ================= */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Revenue Breakdown Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
            }}
          >
            {/* Revenue by Gateway */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                padding: '20px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Revenue by Payment Gateway
                </h3>
                <span style={{ fontSize: '12px', color: '#059669', fontWeight: 700 }}>Active Nodes</span>
              </div>

              {['Stripe', 'Razorpay', 'Insurance Cashless', 'Hospital Bank Gateway', 'PhonePe'].map((gw) => {
                const gwPayments = payments.filter((p) => p.gateway?.includes(gw) && p.status === 'Paid');
                const gwTotal = gwPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
                const percentage = grossSettled > 0 ? Math.round((gwTotal / grossSettled) * 100) : 0;

                return (
                  <div key={gw} style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>{gw}</span>
                      <strong style={{ color: '#0F172A' }}>
                        ${gwTotal.toFixed(2)} ({percentage}%)
                      </strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${percentage}%`, height: '100%', backgroundColor: '#0D47A1', borderRadius: '3px' }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Revenue by Department */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                padding: '20px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Revenue by Clinical Service Department
                </h3>
                <span style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 700 }}>Throughput</span>
              </div>

              {[
                { name: 'Cardiology Services', count: 3, total: 330.0 },
                { name: 'Inpatient Hospitalization', count: 1, total: 850.0 },
                { name: 'Radiology & MRI Imaging', count: 1, total: 320.0 },
                { name: 'Neurology Consultation', count: 1, total: 150.0 },
                { name: 'Pathology Diagnostics', count: 1, total: 85.0 },
                { name: 'Pharmacy Formulations', count: 1, total: 68.5 },
              ].map((dept) => {
                const percentage = grossSettled > 0 ? Math.round((dept.total / grossSettled) * 100) : 0;
                return (
                  <div key={dept.name} style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>{dept.name}</span>
                      <strong style={{ color: '#0F172A' }}>
                        ${dept.total.toFixed(2)} ({percentage}%)
                      </strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${percentage}%`, height: '100%', backgroundColor: '#059669', borderRadius: '3px' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 1: VIEW OFFICIAL RECEIPT & INVOICE ================= */}
      {selectedPayment && (
        <AdminModal
          isOpen={viewReceiptModalOpen}
          onClose={() => setViewReceiptModalOpen(false)}
          title={`Official Transaction Receipt: ${selectedPayment.transactionId}`}
          subtitle={`Invoice: ${selectedPayment.invoiceNumber} • Date: ${selectedPayment.date}`}
          maxWidth="560px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  border: '1px solid #BFDBFE',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                <Printer size={14} /> Print Receipt
              </button>

              <button
                type="button"
                onClick={() => setViewReceiptModalOpen(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Hospital Receipt Header */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                padding: '14px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '16px', fontWeight: 900, color: '#0D47A1' }}>INOCARE 360°</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Healthcare Command Center • Tax Invoice</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <StatusBadge status={selectedPayment.status} />
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px' }}>
                  Receipt: <strong>{selectedPayment.receiptId || 'REC-XXXX'}</strong>
                </div>
              </div>
            </div>

            {/* Amount Box */}
            <div
              style={{
                padding: '14px 18px',
                borderRadius: '10px',
                backgroundColor: selectedPayment.status === 'Refunded' ? '#FEF2F2' : '#ECFDF5',
                border: selectedPayment.status === 'Refunded' ? '1px solid #FECACA' : '1px solid #A7F3D0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: selectedPayment.status === 'Refunded' ? '#991B1B' : '#065F46', textTransform: 'uppercase' }}>
                  {selectedPayment.status === 'Refunded' ? 'REFUNDED TOTAL' : 'TOTAL SETTLED'}
                </span>
                <div style={{ fontSize: '24px', fontWeight: 900, color: selectedPayment.status === 'Refunded' ? '#DC2626' : '#047857' }}>
                  {selectedPayment.status === 'Refunded' && '-'}${Number(selectedPayment.amount || 0).toFixed(2)}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#475569' }}>
                <div>Gateway: <strong>{selectedPayment.gateway}</strong></div>
                <div>Method: <strong>{selectedPayment.method}</strong></div>
              </div>
            </div>

            {/* Details Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PATIENT NAME</span>
                <strong style={{ color: '#0F172A', fontSize: '13px' }}>{selectedPayment.patientName}</strong>
                <div style={{ fontSize: '11px', color: '#64748B' }}>ID: {selectedPayment.patientId || 'INO-PT-REG'}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>DATE & TIME</span>
                <strong style={{ color: '#0F172A' }}>{selectedPayment.date}</strong>
                <div style={{ fontSize: '11px', color: '#64748B' }}>{selectedPayment.time || '10:00 AM'}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>SERVICE BILLED</span>
                <strong style={{ color: '#0F172A' }}>{selectedPayment.service}</strong>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>DEPARTMENT & DOCTOR</span>
                <strong style={{ color: '#0F172A' }}>{selectedPayment.department || 'Outpatient Services'}</strong>
                <div style={{ fontSize: '11px', color: '#64748B' }}>{selectedPayment.doctor || 'Senior Consultant'}</div>
              </div>
            </div>

            {/* If Refunded, Show Refund Metadata */}
            {selectedPayment.status === 'Refunded' && (
              <div style={{ backgroundColor: '#FEF2F2', padding: '12px', borderRadius: '8px', border: '1px solid #FECACA', fontSize: '12px' }}>
                <div style={{ fontWeight: 800, color: '#991B1B', marginBottom: '4px' }}>
                  Refund Reversal Reference: {selectedPayment.refundId || 'RFD-XXXX'}
                </div>
                <div style={{ color: '#7F1D1D' }}>
                  <strong>Reason:</strong> {selectedPayment.refundReason || 'Patient cancellation'}
                </div>
                <div style={{ color: '#7F1D1D', marginTop: '2px' }}>
                  <strong>Refunded On:</strong> {selectedPayment.refundDate} • <strong>Approved By:</strong> {selectedPayment.refundApprovedBy || 'Admin'}
                </div>
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* ================= MODAL 2: PROCESS TRANSACTION REFUND ================= */}
      {refundModal.open && refundModal.payment && (
        <AdminModal
          isOpen={refundModal.open}
          onClose={() => setRefundModal({ open: false, payment: null, amount: '', reason: '', customReason: '', method: '', notes: '' })}
          title="Process Transaction Refund"
          subtitle={`Authorize customer refund for transaction ${refundModal.payment.transactionId}`}
          maxWidth="520px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setRefundModal({ open: false, payment: null, amount: '', reason: '', customReason: '', method: '', notes: '' })}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRefund}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Authorize & Issue Refund
              </button>
            </>
          }
        >
          <form onSubmit={handleConfirmRefund} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Patient:</span>
                <strong style={{ color: '#0F172A' }}>{refundModal.payment.patientName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <span style={{ color: '#64748B' }}>Service:</span>
                <strong style={{ color: '#0F172A' }}>{refundModal.payment.service}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <span style={{ color: '#64748B' }}>Original Amount:</span>
                <strong style={{ color: '#059669' }}>${Number(refundModal.payment.amount).toFixed(2)}</strong>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Refund Amount ($ USD) *
              </label>
              <input
                type="number"
                step="0.01"
                max={refundModal.payment.amount}
                value={refundModal.amount}
                onChange={(e) => setRefundModal({ ...refundModal, amount: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Refund Reason Code *
              </label>
              <select
                value={refundModal.reason}
                onChange={(e) => setRefundModal({ ...refundModal, reason: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              >
                <option value="Patient cancelled consultation 24h prior">Patient cancelled consultation 24h prior</option>
                <option value="Doctor emergency reschedule / hospital unavailability">Doctor emergency reschedule / hospital unavailability</option>
                <option value="Diagnostic lab test cancelled due to non-fasting">Diagnostic lab test cancelled due to non-fasting</option>
                <option value="Billing adjustment / Overcharge dispute correction">Billing adjustment / Overcharge dispute correction</option>
                <option value="Other">Other (Specify below)</option>
              </select>
            </div>

            {refundModal.reason === 'Other' && (
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Custom Reason Explanation *
                </label>
                <input
                  type="text"
                  value={refundModal.customReason}
                  onChange={(e) => setRefundModal({ ...refundModal, customReason: e.target.value })}
                  placeholder="Enter specific refund reason..."
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  required
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Refund Destination Method
              </label>
              <select
                value={refundModal.method}
                onChange={(e) => setRefundModal({ ...refundModal, method: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              >
                <option value="Original Payment Source">Original Payment Source ({refundModal.payment.method})</option>
                <option value="Direct Hospital NEFT / Wire Transfer">Direct Hospital NEFT / Wire Transfer</option>
                <option value="Inocare Patient Health Wallet Credit">Inocare Patient Health Wallet Credit</option>
              </select>
            </div>
          </form>
        </AdminModal>
      )}

      {/* ================= MODAL 3: FAILURE DIAGNOSTICS ================= */}
      {failureLogModal.open && failureLogModal.payment && (
        <AdminModal
          isOpen={failureLogModal.open}
          onClose={() => setFailureLogModal({ open: false, payment: null })}
          title="Payment Gateway Error Diagnostics"
          subtitle={`Trace log for transaction ${failureLogModal.payment.transactionId}`}
          maxWidth="500px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <button
                type="button"
                onClick={() => {
                  handleSendFailedPaymentReminder(failureLogModal.payment);
                  setFailureLogModal({ open: false, payment: null });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  border: '1px solid #BFDBFE',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                <Send size={14} /> Send Payment Link to Patient
              </button>

              <button
                type="button"
                onClick={() => setFailureLogModal({ open: false, payment: null })}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
            <div style={{ backgroundColor: '#FEF2F2', padding: '14px', borderRadius: '10px', border: '1px solid #FECACA' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#991B1B', textTransform: 'uppercase' }}>
                GATEWAY ERROR RESPONSE
              </div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#B91C1C', marginTop: '4px' }}>
                {failureLogModal.payment.failureReason || 'Declined: Card Issuer Refused Transaction'}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>GATEWAY NODE</span>
                <strong style={{ color: '#0F172A' }}>{failureLogModal.payment.gateway}</strong>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>ATTEMPTED AMOUNT</span>
                <strong style={{ color: '#0F172A' }}>${Number(failureLogModal.payment.amount).toFixed(2)}</strong>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>RECOMMENDED ACTION</span>
              <p style={{ margin: '4px 0 0', color: '#334155', lineHeight: '1.4' }}>
                Patient should be contacted to verify with their issuing bank or provided a secure UPI / Net Banking payment link to complete the clinical booking.
              </p>
            </div>
          </div>
        </AdminModal>
      )}

      {/* ================= MODAL 4: RECORD OFFLINE / MANUAL PAYMENT ================= */}
      <AdminModal
        isOpen={recordPaymentModalOpen}
        onClose={() => setRecordPaymentModalOpen(false)}
        title="Record Manual / Counter Payment"
        subtitle="Log offline hospital payments, POS swipes, counter cash, or corporate checks"
        maxWidth="540px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRecordPaymentModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveManualPayment}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Record Payment
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveManualPayment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Patient Full Name *
            </label>
            <input
              type="text"
              value={newPayForm.patientName}
              onChange={(e) => setNewPayForm({ ...newPayForm, patientName: e.target.value })}
              placeholder="e.g. Ramesh Kulkarni"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Billed Amount ($ USD) *
              </label>
              <input
                type="number"
                step="0.01"
                value={newPayForm.amount}
                onChange={(e) => setNewPayForm({ ...newPayForm, amount: Number(e.target.value) })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Payment Method / Channel *
              </label>
              <select
                value={newPayForm.method}
                onChange={(e) => setNewPayForm({ ...newPayForm, method: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              >
                <option value="Credit Card (Visa / Mastercard POS)">Credit Card (Visa / Mastercard POS)</option>
                <option value="Debit Card (RuPay / Maestro POS)">Debit Card (RuPay / Maestro POS)</option>
                <option value="Counter Cash (Accounts Desk)">Counter Cash (Accounts Desk)</option>
                <option value="Counter UPI QR Code">Counter UPI QR Code</option>
                <option value="Corporate Health TPA Cheque">Corporate Health TPA Cheque</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Service Description
              </label>
              <input
                type="text"
                value={newPayForm.service}
                onChange={(e) => setNewPayForm({ ...newPayForm, service: e.target.value })}
                placeholder="e.g. Inpatient Admission Advance"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Department
              </label>
              <select
                value={newPayForm.department}
                onChange={(e) => setNewPayForm({ ...newPayForm, department: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              >
                <option value="General Medicine">General Medicine</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Pathology & Diagnostics">Pathology & Diagnostics</option>
                <option value="Radiology & Imaging">Radiology & Imaging</option>
                <option value="Inpatient Hospitalization">Inpatient Hospitalization</option>
                <option value="Pharmacy Retail">Pharmacy Retail</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Audit Note / Reference
            </label>
            <input
              type="text"
              value={newPayForm.notes}
              onChange={(e) => setNewPayForm({ ...newPayForm, notes: e.target.value })}
              placeholder="e.g. Counter receipt #CR-9041 issued"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
