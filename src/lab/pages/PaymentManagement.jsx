import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import jsPDF from 'jspdf';
import {
  CreditCard,
  Search,
  Filter,
  Plus,
  Download,
  Receipt,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

export default function PaymentManagement() {
  const { labProfile, payments, bookings, recordPayment, stats } = useLab();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);

  // New Payment Form state
  const [formData, setFormData] = useState({
    bookingId: '',
    patientName: '',
    patientId: '',
    testName: '',
    totalAmount: 500,
    discount: 50,
    paidAmount: 450,
    paymentMethod: 'UPI (Google Pay)',
  });

  const filteredPayments = payments.filter((p) => {
    const matchesStatus = filterStatus === 'All' ? true : p.paymentStatus === filterStatus;
    const matchesSearch =
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.bookingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.receiptNo.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleBookingSelect = (bId) => {
    const b = bookings.find((item) => item.id === bId);
    if (b) {
      setFormData({
        bookingId: b.id,
        patientName: b.patientName,
        patientId: b.patientId,
        testName: b.testName,
        totalAmount: b.amount,
        discount: 0,
        paidAmount: b.amount,
        paymentMethod: 'UPI (Google Pay)',
      });
    }
  };

  const handleRecordSubmit = (e) => {
    e.preventDefault();
    const newTxn = recordPayment(formData);
    setModalOpen(false);
    setCurrentReceipt(newTxn);
    setReceiptModalOpen(true);
  };

  const handleViewReceipt = (payment) => {
    setCurrentReceipt(payment);
    setReceiptModalOpen(true);
  };

  // Direct PDF Receipt Download using jsPDF
  const downloadReceiptPdf = (p) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a5', // Compact A5 voucher receipt
      });

      // Header
      doc.setFillColor(30, 27, 75); // Dark Purple
      doc.rect(0, 0, 148, 22, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(labProfile.name.toUpperCase(), 10, 10);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(221, 214, 254);
      doc.text(`Official Diagnostic Fee Payment Receipt • Reg: ${labProfile.registrationNumber}`, 10, 16);

      // Receipt Demographics Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(10, 26, 128, 30, 2, 2, 'FD');

      doc.setTextColor(17, 24, 39);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`RECEIPT NO: ${p.receiptNo}`, 14, 33);
      doc.text(`Date & Time: ${p.date}`, 80, 33);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(75, 85, 99);
      doc.text(`Patient: ${p.patientName} (${p.patientId || 'PT-1001'})`, 14, 40);
      doc.text(`Booking Ref: ${p.bookingId}`, 80, 40);
      doc.text(`Test Name: ${p.testName}`, 14, 47);
      doc.text(`Payment Mode: ${p.paymentMethod}`, 80, 47);

      // Accounting Breakdown Table
      doc.setDrawColor(229, 231, 235);
      doc.line(10, 62, 138, 62);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(17, 24, 39);
      doc.text('Description', 14, 68);
      doc.text('Amount (INR)', 110, 68);
      doc.line(10, 72, 138, 72);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(`Diagnostic Investigation Fee (${p.testName})`, 14, 78);
      doc.text(`Rs. ${p.totalAmount}.00`, 110, 78);

      doc.text('Diagnostic Camp / Patient Discount', 14, 85);
      doc.text(`- Rs. ${p.discount || 0}.00`, 110, 85);

      doc.line(10, 90, 138, 90);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(5, 150, 105);
      doc.text('Total Paid Amount:', 14, 96);
      doc.text(`Rs. ${p.paidAmount}.00`, 110, 96);

      if (p.pendingAmount > 0) {
        doc.setTextColor(220, 38, 38);
        doc.text('Pending Balance Due:', 14, 103);
        doc.text(`Rs. ${p.pendingAmount}.00`, 110, 103);
      }

      // Status Stamp & Footer
      doc.setFillColor(236, 253, 245);
      doc.roundedRect(10, 114, 128, 16, 2, 2, 'F');
      doc.setTextColor(4, 120, 87);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`TRANSACTION STATUS: ${p.paymentStatus.toUpperCase()} • PAYMENT VERIFIED`, 14, 124);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(156, 163, 175);
      doc.text('Thank you for choosing INOCARE Diagnostics. Valid computer-generated billing receipt.', 10, 142);

      doc.save(`Receipt_${p.receiptNo}_${p.patientName.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('Receipt generation error:', err);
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
              MODULE 10
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '१०. पेमेंट व पावती व्यवस्थापन (Payment Management)' : '10. Diagnostic Billing, Payments & Receipts'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'टेस्ट फी, ऑनलाइन UPI/कॅश व्यवहार, शिल्लक रक्कम नोंदवा आणि अधिकृत पावत्या जनरेट करा.'
              : 'Track laboratory revenue, register counter or online test fee collections, and generate instant digital receipts.'}
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#7C3AED',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C2410C')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#7C3AED')}
        >
          <Plus size={18} />
          <span>{lang === 'mr' ? 'पेमेंट नोंदवा (Record Payment)' : 'Record New Payment'}</span>
        </button>
      </div>

      {/* Financial KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #DDD6FE', boxShadow: '0 2px 6px rgba(124, 58, 237, 0.04)' }}>
          <div style={{ fontSize: '11.5px', color: '#9A3412', fontWeight: 600 }}>Total Diagnostic Revenue</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#7C3AED', marginTop: '4px' }}>
            ₹{stats.totalRevenue.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: '#C2410C', marginTop: '2px' }}>All collected payments</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #E5E7EB', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: '11.5px', color: '#5B21B6', fontWeight: 600 }}>Outstanding / Pending Dues</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#6D28D9', marginTop: '4px' }}>
            ₹{stats.pendingPaymentsAmount.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: '#7C3AED', marginTop: '2px' }}>Pending sample draw collections</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px 20px', border: '1px solid #DDD6FE', boxShadow: '0 2px 6px rgba(124, 58, 237, 0.04)' }}>
          <div style={{ fontSize: '11.5px', color: '#9A3412', fontWeight: 600 }}>Total Invoiced Transactions</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#7C3AED', marginTop: '4px' }}>
            {payments.length}
          </div>
          <div style={{ fontSize: '11px', color: '#C2410C', marginTop: '2px' }}>Verified computer receipts</div>
        </div>
      </div>

      {/* Transactions Table & Filters */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '14px' }}>
          {/* Status Filter buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {['All', 'Paid', 'Pending'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: filterStatus === st ? '1px solid #7C3AED' : '1px solid #E5E7EB',
                  backgroundColor: filterStatus === st ? '#F5F3FF' : '#FFFFFF',
                  color: filterStatus === st ? '#7C3AED' : '#4B5563',
                  fontSize: '12.5px',
                  fontWeight: filterStatus === st ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Search */}
          <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '360px' }}>
            <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by receipt no, patient, booking..."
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

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #F3F4F6', color: '#6B7280', textAlign: 'left' }}>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Receipt No & Date</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Patient Details</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Booking & Test</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Total / Disc</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Paid Amount</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Pending</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Method</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((p) => (
                <tr
                  key={p.id}
                  style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                >
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontWeight: 800, color: '#7C3AED', fontFamily: 'monospace' }}>
                      {p.receiptNo}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9CA3AF' }}>{p.date}</div>
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{p.patientName}</div>
                    <div style={{ fontSize: '11px', color: '#6B7280' }}>{p.patientId}</div>
                  </td>

                  <td style={{ padding: '14px 10px', maxWidth: '220px' }}>
                    <div style={{ fontWeight: 600, color: '#1F2937' }}>{p.testName}</div>
                    <div style={{ fontSize: '11px', color: '#C2410C' }}>{p.bookingId}</div>
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontWeight: 600, color: '#374151' }}>₹{p.totalAmount}</div>
                    {p.discount > 0 && (
                      <div style={{ fontSize: '11px', color: '#059669' }}>-₹{p.discount} disc</div>
                    )}
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#059669' }}>
                      ₹{p.paidAmount}
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: p.pendingAmount > 0 ? 800 : 500,
                        color: p.pendingAmount > 0 ? '#DC2626' : '#9CA3AF',
                      }}
                    >
                      ₹{p.pendingAmount}
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '12px', color: '#4B5563' }}>
                    {p.paymentMethod}
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        backgroundColor: p.paymentStatus === 'Paid' ? '#ECFDF5' : '#F5F3FF',
                        color: p.paymentStatus === 'Paid' ? '#059669' : '#7C3AED',
                      }}
                    >
                      {p.paymentStatus}
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        onClick={() => handleViewReceipt(p)}
                        title="View Receipt Modal"
                        style={{
                          padding: '6px 10px',
                          backgroundColor: '#F3F4F6',
                          color: '#374151',
                          borderRadius: '6px',
                          border: '1px solid #D1D5DB',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <Receipt size={13} />
                      </button>

                      <button
                        onClick={() => downloadReceiptPdf(p)}
                        title="Direct Download PDF Receipt"
                        style={{
                          padding: '6px 10px',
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
                        }}
                      >
                        <Download size={13} />
                        <span>PDF</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {modalOpen && (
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
              maxWidth: '520px',
              width: '100%',
              padding: '24px 26px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={20} color="#7C3AED" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Record Diagnostic Test Payment
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Link Patient Booking:
                </label>
                <select
                  value={formData.bookingId}
                  onChange={(e) => handleBookingSelect(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="">Select confirmed patient booking...</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} — {b.patientName} ({b.testName} - ₹{b.amount})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Test Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.testName}
                  onChange={(e) => setFormData({ ...formData, testName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Total (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Paid (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Payment Method:
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="UPI (Google Pay)">UPI (Google Pay)</option>
                  <option value="UPI (PhonePe)">UPI (PhonePe)</option>
                  <option value="UPI (Paytm)">UPI (Paytm)</option>
                  <option value="Cash (Counter / Home)">Cash (Counter / Home)</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#7C3AED', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save & Generate Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Receipt Voucher Modal */}
      {receiptModalOpen && currentReceipt && (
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
              maxWidth: '480px',
              width: '100%',
              padding: '24px 26px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Receipt size={20} color="#7C3AED" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Diagnostic Payment Receipt
                </h3>
              </div>
              <button
                onClick={() => setReceiptModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: '#1E1B4B', color: '#FFFFFF', padding: '14px 16px', borderRadius: '12px', marginBottom: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>{labProfile.name}</div>
              <div style={{ fontSize: '11px', color: '#C4B5FD' }}>
                Receipt: {currentReceipt.receiptNo} • Date: {currentReceipt.date}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6B7280' }}>Patient:</span>
                <span style={{ fontWeight: 700, color: '#111827' }}>{currentReceipt.patientName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6B7280' }}>Booking ID:</span>
                <span style={{ fontWeight: 600 }}>{currentReceipt.bookingId}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6B7280' }}>Investigation:</span>
                <span style={{ fontWeight: 600 }}>{currentReceipt.testName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6B7280' }}>Payment Mode:</span>
                <span style={{ fontWeight: 600 }}>{currentReceipt.paymentMethod}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #F3F4F6', margin: '4px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6B7280' }}>Gross Fee:</span>
                <span>₹{currentReceipt.totalAmount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#059669' }}>Discount:</span>
                <span style={{ color: '#059669' }}>-₹{currentReceipt.discount || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 800 }}>
                <span>Paid Amount:</span>
                <span style={{ color: '#059669' }}>₹{currentReceipt.paidAmount}</span>
              </div>
              {currentReceipt.pendingAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#DC2626', fontWeight: 700 }}>
                  <span>Pending Due:</span>
                  <span>₹{currentReceipt.pendingAmount}</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setReceiptModalOpen(false)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                onClick={() => downloadReceiptPdf(currentReceipt)}
                style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#7C3AED', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <Download size={14} />
                <span>Download PDF Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
