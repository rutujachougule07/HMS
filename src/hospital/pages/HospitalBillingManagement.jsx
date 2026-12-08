import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Printer,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  IndianRupee,
  FileText,
  AlertCircle,
  Receipt,
  X,
  ShieldCheck,
  Building2,
  Calendar,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { exportInvoicePDF } from '../../admin/utils/reportExportUtils';

export default function HospitalBillingManagement() {
  const {
    bills,
    patients,
    admissions,
    createBill,
    receivePayment,
    hospitalProfile,
    totalRevenueCollected,
    pendingPaymentsAmount,
    grossBilledAmount,
  } = useHospital();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals state
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [payingBill, setPayingBill] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);

  // Payment Receipt form
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('UPI / QR');
  const [payRef, setPayRef] = useState('');

  // Generate Bill Form State
  const [newBill, setNewBill] = useState({
    patientId: '',
    patientName: '',
    admissionId: '',
    consultationCharges: 1000,
    roomCharges: 4500,
    nursingCharges: 1200,
    medicineCharges: 2800,
    labCharges: 1500,
    surgeryCharges: 0,
    discount: 500,
    taxPercentage: 5,
    paymentStatus: 'Pending',
    paymentMode: 'Cash',
  });

  const filteredBills = useMemo(() => {
    return (bills || []).filter((b) => {
      const matchesSearch =
        b.billNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.patientId?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || b.paymentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bills, searchTerm, statusFilter]);

  const handlePatientSelect = (e) => {
    const pId = e.target.value;
    const pat = patients.find((p) => p.id === pId);
    if (pat) {
      // Check if patient is currently admitted to prefill admissionId
      const adm = admissions.find((a) => a.patientId === pat.id && a.status === 'Admitted');
      setNewBill((prev) => ({
        ...prev,
        patientId: pat.id,
        patientName: pat.fullName,
        admissionId: adm ? adm.id : '',
      }));
    }
  };

  const calculatedTotal = useMemo(() => {
    const subtotal =
      Number(newBill.consultationCharges || 0) +
      Number(newBill.roomCharges || 0) +
      Number(newBill.nursingCharges || 0) +
      Number(newBill.medicineCharges || 0) +
      Number(newBill.labCharges || 0) +
      Number(newBill.surgeryCharges || 0);

    const afterDiscount = Math.max(0, subtotal - Number(newBill.discount || 0));
    const tax = (afterDiscount * Number(newBill.taxPercentage || 0)) / 100;
    return Math.round(afterDiscount + tax);
  }, [newBill]);

  const handleGenerateSubmit = (e) => {
    e.preventDefault();
    if (!newBill.patientName) {
      alert('Please select or specify Patient Name');
      return;
    }

    createBill({
      ...newBill,
      totalAmount: calculatedTotal,
      paidAmount: newBill.paymentStatus === 'Paid' ? calculatedTotal : 0,
      balanceDue: newBill.paymentStatus === 'Paid' ? 0 : calculatedTotal,
    });

    setIsGenerateModalOpen(false);
  };

  const handleReceivePaymentSubmit = (e) => {
    e.preventDefault();
    if (!payAmount || Number(payAmount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    receivePayment(payingBill.id || payingBill.billNo, Number(payAmount), payMode, payRef);
    setPayingBill(null);
    setPayAmount('');
    setPayRef('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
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
            <CreditCard size={22} />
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
              Billing & Invoicing
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Manage inpatient & OPD invoices, cash receipts, UPI payments and printable tax receipts
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsGenerateModalOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#00684A',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
          }}
        >
          <Plus size={18} /> Generate New Bill
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '20px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748B' }}>Total Gross Billed</span>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', marginTop: '6px' }}>
            ₹{(grossBilledAmount || 385000).toLocaleString('en-IN')}
          </div>
          <span style={{ fontSize: '11px', color: '#64748B' }}>All Inpatient & OPD Invoices</span>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '20px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#059669' }}>Total Revenue Collected</span>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#059669', marginTop: '6px' }}>
            ₹{(totalRevenueCollected || 320000).toLocaleString('en-IN')}
          </div>
          <span style={{ fontSize: '11px', color: '#059669' }}>● Fully Settled & Realized</span>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '20px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#DC2626' }}>Pending Balance Due</span>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#DC2626', marginTop: '6px' }}>
            ₹{(pendingPaymentsAmount || 65000).toLocaleString('en-IN')}
          </div>
          <span style={{ fontSize: '11px', color: '#DC2626' }}>Awaiting payment / TPA claim</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          backgroundColor: '#FFFFFF',
          padding: '14px 18px',
          borderRadius: '14px',
          border: '1px solid #E2E8F0',
        }}
      >
        <div style={{ position: 'relative', minWidth: '280px', flex: '1' }}>
          <Search
            size={18}
            color="#94A3B8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search bill by Invoice No, patient name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 38px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              outline: 'none',
            }}
          >
            <option value="ALL">All Payment Status</option>
            <option value="Paid">Fully Paid</option>
            <option value="Partial">Partial Payment</option>
            <option value="Pending">Pending Due</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Bill No & Date</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Patient Name & Ref</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Total Amount</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Paid / Balance</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Status</th>
              <th style={{ padding: '14px 18px', fontWeight: '700', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBills.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                  No billing invoices found matching search.
                </td>
              </tr>
            ) : (
              filteredBills.map((b) => {
                const isPaid = b.paymentStatus === 'Paid';
                const isPartial = b.paymentStatus === 'Partial';

                return (
                  <tr
                    key={b.id || b.billNo}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '700', color: '#007A52' }}>{b.billNo}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        {b.date || b.billDate}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '600', color: '#0F172A' }}>{b.patientName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                        ID: {b.patientId} {b.admissionId ? `• Adm: ${b.admissionId}` : ''}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '700', color: '#0F172A' }}>
                        ₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                        Mode: {b.paymentMode || 'Cash'}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ color: '#059669', fontWeight: '600' }}>
                        Paid: ₹{Number(b.paidAmount || 0).toLocaleString('en-IN')}
                      </div>
                      <div style={{ color: Number(b.balanceDue || 0) > 0 ? '#DC2626' : '#64748B', fontSize: '11.5px', fontWeight: '600' }}>
                        Due: ₹{Number(b.balanceDue || 0).toLocaleString('en-IN')}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: '700',
                          backgroundColor: isPaid ? '#ECFDF5' : isPartial ? '#FFFBEB' : '#FEF2F2',
                          color: isPaid ? '#059669' : isPartial ? '#D97706' : '#DC2626',
                          border: `1px solid ${isPaid ? '#A7F3D0' : isPartial ? '#FDE68A' : '#FECACA'}`,
                        }}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        {!isPaid && (
                          <button
                            onClick={() => {
                              setPayingBill(b);
                              setPayAmount(String(b.balanceDue || b.totalAmount));
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: '#059669',
                              color: '#FFFFFF',
                              fontSize: '12px',
                              fontWeight: '600',
                              cursor: 'pointer',
                            }}
                          >
                            <CreditCard size={13} /> Collect
                          </button>
                        )}

                        <button
                          onClick={() => setViewingInvoice(b)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            border: '1px solid #CBD5E1',
                            backgroundColor: '#FFFFFF',
                            color: '#007A52',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          <Receipt size={13} /> Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* RECEIVE PAYMENT MODAL */}
      {payingBill && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '460px',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0F172A' }}>
                Collect Payment
              </h2>
              <button
                onClick={() => setPayingBill(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '10px', marginBottom: '16px', fontSize: '13px' }}>
              <div>Invoice: <strong>{payingBill.billNo}</strong></div>
              <div>Patient: <strong>{payingBill.patientName}</strong></div>
              <div>Pending Due: <strong style={{ color: '#DC2626' }}>₹{Number(payingBill.balanceDue || payingBill.totalAmount).toLocaleString('en-IN')}</strong></div>
            </div>

            <form onSubmit={handleReceivePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Amount to Receive (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Payment Mode *
                </label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                >
                  <option value="UPI / QR">UPI / Dynamic QR</option>
                  <option value="Cash">Cash at Counter</option>
                  <option value="Credit/Debit Card">Credit / Debit Card (POS)</option>
                  <option value="TPA Insurance">TPA Health Insurance Claim</option>
                  <option value="Net Banking">Net Banking / RTGS</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Transaction / Ref Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. UPI-TXN-98212 or Receipt No"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setPayingBill(null)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F1F5F9',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#059669',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW / PRINT OFFICIAL TAX INVOICE MODAL */}
      {viewingInvoice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            id="printable-tax-invoice"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '680px',
              padding: '32px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxHeight: '92vh',
              overflowY: 'auto',
            }}
          >
            {/* Invoice Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #007A52', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#007A52' }}>
                  {hospitalProfile.name || 'INOCARE Central Hospital'}
                </div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  {hospitalProfile.address || 'Central Healthcare Campus, Senapati Bapat Marg'}
                </div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  Reg: {hospitalProfile.registrationNumber || 'HOSP-MH-2024-8841'} • GSTIN: 27AABCI9981K1Z2
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    backgroundColor: '#ECFDF5',
                    color: '#007A52',
                    fontSize: '12px',
                    fontWeight: '700',
                    marginBottom: '6px',
                  }}
                >
                  OFFICIAL TAX INVOICE
                </span>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>
                  {viewingInvoice.billNo}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Date: {viewingInvoice.date || viewingInvoice.billDate}
                </div>
              </div>
            </div>

            {/* Patient & Billing Metadata */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                padding: '14px',
                borderRadius: '10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                marginBottom: '20px',
                fontSize: '12.5px',
              }}
            >
              <div>
                <span style={{ color: '#64748B' }}>Billed To:</span>{' '}
                <strong style={{ color: '#0F172A' }}>{viewingInvoice.patientName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Patient MRN ID:</span>{' '}
                <strong style={{ color: '#007A52' }}>{viewingInvoice.patientId}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Payment Mode:</span>{' '}
                <strong>{viewingInvoice.paymentMode || 'Cash'}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Status:</span>{' '}
                <strong style={{ color: viewingInvoice.paymentStatus === 'Paid' ? '#059669' : '#DC2626' }}>
                  {viewingInvoice.paymentStatus}
                </strong>
              </div>
            </div>

            {/* Itemized Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', marginBottom: '20px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{ padding: '8px 10px', textAlign: 'left' }}>Description / Medical Service</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '8px 10px' }}>Doctor Consultation & Senior Specialist Rounds</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{Number(viewingInvoice.consultationCharges || 1000).toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '8px 10px' }}>Room / Bed & Nursing Care Charges</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{Number((viewingInvoice.roomCharges || 4500) + (viewingInvoice.nursingCharges || 1200)).toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '8px 10px' }}>Inpatient Pharmacy & Consumables</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{Number(viewingInvoice.medicineCharges || 2800).toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '8px 10px' }}>Diagnostic Pathology & Radiology Investigations</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{Number(viewingInvoice.labCharges || 1500).toLocaleString('en-IN')}</td>
                </tr>
                {Number(viewingInvoice.surgeryCharges || 0) > 0 && (
                  <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '8px 10px' }}>Operation Theater & Anesthesia Procedure</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{Number(viewingInvoice.surgeryCharges).toLocaleString('en-IN')}</td>
                  </tr>
                )}
                {Number(viewingInvoice.discount || 0) > 0 && (
                  <tr style={{ borderBottom: '1px solid #F1F5F9', color: '#059669' }}>
                    <td style={{ padding: '8px 10px' }}>Institutional Subsidy / Discount</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right' }}>-₹{Number(viewingInvoice.discount).toLocaleString('en-IN')}</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid #CBD5E1', fontSize: '14px', fontWeight: '800' }}>
                  <td style={{ padding: '10px' }}>Net Total Invoiced Amount:</td>
                  <td style={{ padding: '10px', textAlign: 'right', color: '#007A52' }}>
                    ₹{Number(viewingInvoice.totalAmount || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr style={{ fontSize: '13px', fontWeight: '700', color: '#059669' }}>
                  <td style={{ padding: '6px 10px' }}>Amount Received:</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right' }}>
                    ₹{Number(viewingInvoice.paidAmount || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr style={{ fontSize: '13px', fontWeight: '700', color: Number(viewingInvoice.balanceDue || 0) > 0 ? '#DC2626' : '#64748B' }}>
                  <td style={{ padding: '6px 10px' }}>Balance Outstanding:</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right' }}>
                    ₹{Number(viewingInvoice.balanceDue || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Bottom Actions and Stamp */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #CBD5E1', paddingTop: '16px' }}>
              <button
                type="button"
                onClick={() => exportInvoicePDF(viewingInvoice, hospitalProfile)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  backgroundColor: '#00684A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
                  transition: 'all 0.15s ease',
                }}
              >
                <Download size={15} /> Download Invoice (PDF)
              </button>

              <button
                onClick={() => setViewingInvoice(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#F1F5F9',
                  color: '#475569',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GENERATE NEW BILL MODAL */}
      {isGenerateModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '600px',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0F172A' }}>
                Generate New Hospital Bill
              </h2>
              <button
                onClick={() => setIsGenerateModalOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Select Patient *
                  </label>
                  <select
                    required
                    value={newBill.patientId}
                    onChange={handlePatientSelect}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} - {p.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Admission / IPD Ref
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INO-ADM-1001"
                    value={newBill.admissionId}
                    onChange={(e) => setNewBill({ ...newBill, admissionId: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Consultation (₹)
                  </label>
                  <input
                    type="number"
                    value={newBill.consultationCharges}
                    onChange={(e) => setNewBill({ ...newBill, consultationCharges: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Room / Bed (₹)
                  </label>
                  <input
                    type="number"
                    value={newBill.roomCharges}
                    onChange={(e) => setNewBill({ ...newBill, roomCharges: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Nursing Care (₹)
                  </label>
                  <input
                    type="number"
                    value={newBill.nursingCharges}
                    onChange={(e) => setNewBill({ ...newBill, nursingCharges: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Pharmacy / Meds (₹)
                  </label>
                  <input
                    type="number"
                    value={newBill.medicineCharges}
                    onChange={(e) => setNewBill({ ...newBill, medicineCharges: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Lab / Diagnostics (₹)
                  </label>
                  <input
                    type="number"
                    value={newBill.labCharges}
                    onChange={(e) => setNewBill({ ...newBill, labCharges: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    value={newBill.discount}
                    onChange={(e) => setNewBill({ ...newBill, discount: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Real-time total calculation box */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px',
                  borderRadius: '10px',
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                }}
              >
                <div>
                  <span style={{ fontSize: '12px', color: '#065F46', fontWeight: '600' }}>Calculated Total (With GST)</span>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#007A52' }}>
                    ₹{calculatedTotal.toLocaleString('en-IN')}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>
                    Initial Status
                  </label>
                  <select
                    value={newBill.paymentStatus}
                    onChange={(e) => setNewBill({ ...newBill, paymentStatus: e.target.value })}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #CBD5E1' }}
                  >
                    <option value="Pending">Pending Due</option>
                    <option value="Paid">Mark Paid</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setIsGenerateModalOpen(false)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F1F5F9',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#00684A',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
