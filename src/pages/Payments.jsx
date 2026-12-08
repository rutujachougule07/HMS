import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { CreditCard, CheckCircle2, Clock, Download, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function Payments() {
  const { payments } = useData();
  const { onOpenPayment } = useOutletContext();
  const { t } = useLanguage();

  const totalSpent = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, item) => sum + item.amount, 0);

  const pendingTotal = payments
    .filter((p) => p.status === 'Pending')
    .reduce((sum, item) => sum + item.amount, 0);

  const handleDownloadInvoice = (pay) => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
            {t.invoicesAndBilling || 'Billing & Payment History'}
          </h1>
          <span className="badge badge-green">
            <ShieldCheck size={12} /> PCI-DSS Level 1 Encrypted
          </span>
        </div>
        <p style={{ fontSize: '14px', color: '#64748B', marginTop: '2px' }}>
          {t.paymentsSubtitle || 'Review your medical invoices, insurance claims, and download receipts for consultations and lab procedures.'}
        </p>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 600 }}>Total Settled Amount</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#0D47A1', marginTop: '4px' }}>
            ${totalSpent.toFixed(2)}
          </div>
          <span style={{ fontSize: '12px', color: '#10B981', fontWeight: 600 }}>3 Paid Transactions</span>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 600 }}>Pending Invoices</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: pendingTotal > 0 ? '#D97706' : '#10B981', marginTop: '4px' }}>
            ${pendingTotal.toFixed(2)}
          </div>
          <span style={{ fontSize: '12px', color: '#64748B' }}>
            {pendingTotal > 0 ? 'Due for upcoming consultation' : 'All accounts settled'}
          </span>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 600 }}>Insurance Copay</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#43A047', marginTop: '4px' }}>
            Active (80%)
          </div>
          <span style={{ fontSize: '12px', color: '#64748B' }}>BlueCross Preferred Care</span>
        </div>
      </div>

      {/* Invoices Table Card */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B', marginBottom: '16px' }}>
          Transaction Records & Invoices
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#F8FAFF', borderBottom: '1.5px solid #CBD5E1', color: '#475569' }}>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Invoice ID</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Service Description</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Date</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Payment Method</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Amount</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Status</th>
                <th style={{ padding: '12px 14px', fontWeight: 700, textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((pay) => (
                <tr key={pay.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '14px', fontWeight: 700, color: '#0D47A1' }}>
                    {pay.invoiceNumber}
                  </td>
                  <td style={{ padding: '14px', fontWeight: 600, color: '#1E293B' }}>
                    {pay.service}
                  </td>
                  <td style={{ padding: '14px', color: '#64748B' }}>{pay.date}</td>
                  <td style={{ padding: '14px', color: '#475569' }}>{pay.method}</td>
                  <td style={{ padding: '14px', fontWeight: 800, color: '#1E293B', fontSize: '14px' }}>
                    ${pay.amount.toFixed(2)}
                  </td>
                  <td style={{ padding: '14px' }}>
                    <span className={`badge ${pay.status === 'Paid' ? 'badge-green' : 'badge-warning'}`}>
                      {pay.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px', textAlign: 'right' }}>
                    {pay.status === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => onOpenPayment(pay)}
                        className="btn btn-secondary btn-sm"
                        style={{ gap: '4px' }}
                      >
                        <CreditCard size={13} /> Pay Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(pay)}
                        className="btn btn-outline-primary btn-sm"
                        style={{ gap: '4px' }}
                      >
                        <Download size={13} /> Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
