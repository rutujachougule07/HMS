import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { X, CreditCard, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function PaymentModal({ invoice, isOpen, onClose }) {
  const { payInvoice } = useData();
  const { t } = useLanguage();
  const [method, setMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen || !invoice) return null;

  const handlePay = (e) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      payInvoice(invoice.id);
      setIsProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    }, 600);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '520px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={20} color="#0D47A1" />
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
              Secure Healthcare Checkout
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              color: '#94A3B8',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div style={{ padding: '40px 24px', textAlign: 'center' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: '#E8F5E9',
                color: '#43A047',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
              }}
            >
              <CheckCircle2 size={36} />
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
              Payment Successful!
            </h4>
            <p style={{ fontSize: '14px', color: '#64748B', marginTop: '6px' }}>
              ${invoice.amount.toFixed(2)} paid for {invoice.service}.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePay}>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Invoice Breakdown */}
              <div
                style={{
                  background: '#F8FAFF',
                  padding: '16px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#64748B' }}>Invoice ID:</span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                    {invoice.invoiceNumber}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#64748B' }}>Service:</span>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                    {invoice.service}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: '8px',
                    borderTop: '1px solid #CBD5E1',
                    marginTop: '8px',
                  }}
                >
                  <span style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B' }}>Total Due:</span>
                  <span style={{ fontSize: '18px', fontWeight: 800, color: '#0D47A1' }}>
                    ${invoice.amount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Payment Methods */}
              <div>
                <label className="form-label">Select Payment Method</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {[
                    { id: 'card', label: 'Credit Card', sub: 'Visa / MC' },
                    { id: 'insurance', label: 'Insurance', sub: 'Direct Claim' },
                    { id: 'upi', label: 'UPI / Wallet', sub: 'Instant Pay' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      style={{
                        padding: '12px 8px',
                        borderRadius: '10px',
                        border: method === item.id ? '2px solid #0D47A1' : '1px solid #E2E8F0',
                        background: method === item.id ? '#EBF3FF' : '#FFFFFF',
                        color: method === item.id ? '#0D47A1' : '#64748B',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: 700 }}>{item.label}</div>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>{item.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {method === 'card' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Card Number</label>
                    <input
                      type="text"
                      className="form-input"
                      defaultValue="•••• •••• •••• 4242"
                      readOnly
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Expiry Date</label>
                      <input type="text" className="form-input" defaultValue="12/28" readOnly />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">CVC / CVV</label>
                      <input type="password" className="form-input" defaultValue="•••" readOnly />
                    </div>
                  </div>
                </div>
              )}

              {method === 'insurance' && (
                <div style={{ background: '#E8F5E9', padding: '14px', borderRadius: '10px', fontSize: '13px', color: '#2E7D32' }}>
                  <strong>Linked Policy:</strong> BlueCross Preferred Care (#BC-99218-PA). Eligible for direct copay settlement.
                </div>
              )}

              {method === 'upi' && (
                <div style={{ background: '#E0F2F1', padding: '14px', borderRadius: '10px', fontSize: '13px', color: '#00695C' }}>
                  <strong>Scan QR / UPI ID:</strong> patient@inocare. Ready to authorize from your banking app.
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
                <ShieldCheck size={16} color="#43A047" /> 256-bit SSL Encrypted PCI-DSS Level 1 Compliant Checkout
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isProcessing}>
                Cancel
              </button>
              <button type="submit" className="btn btn-secondary" disabled={isProcessing}>
                {isProcessing ? 'Processing Payment...' : `Pay $${invoice.amount.toFixed(2)} Now`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
