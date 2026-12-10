import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  FileCheck2,
  XCircle,
  Phone,
  MapPin,
  ArrowRight,
  Receipt,
  AlertTriangle,
  Send,
} from 'lucide-react';

export default function OrderManagement() {
  const {
    orders,
    ORDER_STAGES,
    updateOrderStatus,
    confirmOrder,
    sendOrderConfirmationToPatient,
    cancelOrder,
  } = usePharmacy();
  const { lang } = useLanguage();

  const [activeStageFilter, setActiveStageFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState('Out of stock / Invalid prescription');
  const [actionBanner, setActionBanner] = useState('');

  const showBanner = (msg) => {
    setActionBanner(msg);
    setTimeout(() => setActionBanner(''), 4000);
  };

  const handleConfirmOrder = (ord) => {
    confirmOrder(ord.id);
    showBanner(`Order ${ord.id} confirmed and sent to ${ord.patientName || 'Patient'}'s Dashboard!`);
  };

  const handleSendToPatient = (ord) => {
    sendOrderConfirmationToPatient(ord.id);
    showBanner(`Order ${ord.id} confirmation sent to ${ord.patientName || 'Patient'}'s Dashboard!`);
  };

  const filteredOrders = orders.filter((ord) => {
    const matchesStage = activeStageFilter === 'All' ? true : ord.status === activeStageFilter;
    const matchesSearch =
      ord.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.contact.includes(searchQuery) ||
      ord.medicines.some((m) => m.medicineName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStage && matchesSearch;
  });

  const handleOpenCancel = (id) => {
    setSelectedOrderId(id);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (selectedOrderId) {
      cancelOrder(selectedOrderId, cancelReason);
      setCancelModalOpen(false);
      setSelectedOrderId(null);
    }
  };

  const getStatusBadgeColor = (st) => {
    switch (st) {
      case 'New Order':
        return { bg: '#EFF6FF', text: '#1D4ED8' };
      case 'Pending Verification':
        return { bg: '#FFFBEB', text: '#B45309' };
      case 'Verified':
      case 'Confirmed':
        return { bg: '#EDE9FE', text: '#6D28D9' };
      case 'Processing':
        return { bg: '#FEF3C7', text: '#92400E' };
      case 'Ready for Delivery':
        return { bg: '#EEF2FF', text: '#4338CA' };
      case 'Out for Delivery':
        return { bg: '#ECFDF5', text: '#047857' };
      case 'Delivered':
        return { bg: '#ECFDF5', text: '#059669' };
      case 'Cancelled':
        return { bg: '#FEF2F2', text: '#DC2626' };
      default:
        return { bg: '#F3F4F6', text: '#374151' };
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
                color: '#D97706',
                backgroundColor: '#FEF3C7',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 7
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '७. ऑर्डर्स व्यवस्थापन (Order Management)' : '7. Patient Medicine Order Fulfillment Pipeline'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'Android App वरून रुग्णांनी बुक केलेल्या औषधांच्या सर्व ९ टप्प्यांमधील ऑर्डर्स तपासा, कन्फर्म करा व पुढे पाठवा.'
              : 'Complete 9-stage order lifecycle management from patient checkout to home delivery.'}
          </p>
        </div>

        <Link
          to="/pharmacy/prescriptions"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FFFBEB',
            color: '#B45309',
            border: '1px solid #FDE68A',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <FileCheck2 size={16} />
          <span>Go to Rx Verification (Module 8) →</span>
        </Link>
      </div>

      {/* 9 Stage Stepper Buttons */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#6B7280' }}>
          Filter Orders by Pipeline Stage (सर्व ९ टप्पे):
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            onClick={() => setActiveStageFilter('All')}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: activeStageFilter === 'All' ? '1.5px solid #D97706' : '1px solid #E5E7EB',
              backgroundColor: activeStageFilter === 'All' ? '#FFFBEB' : '#FFFFFF',
              color: activeStageFilter === 'All' ? '#B45309' : '#4B5563',
              fontSize: '12px',
              fontWeight: activeStageFilter === 'All' ? 700 : 500,
              cursor: 'pointer',
            }}
          >
            All ({orders.length})
          </button>
          {ORDER_STAGES.map((stg) => {
            const count = orders.filter((o) => o.status === stg).length;
            const isSelected = activeStageFilter === stg;
            return (
              <button
                key={stg}
                onClick={() => setActiveStageFilter(stg)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: isSelected ? '1.5px solid #D97706' : '1px solid #E5E7EB',
                  backgroundColor: isSelected ? '#FFFBEB' : '#FFFFFF',
                  color: isSelected ? '#B45309' : '#4B5563',
                  fontSize: '12px',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{stg}</span>
                {count > 0 && (
                  <span style={{ fontSize: '10.5px', fontWeight: 800, backgroundColor: '#FEF3C7', color: '#92400E', padding: '1px 5px', borderRadius: '999px' }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      {actionBanner && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '12px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={17} color="#059669" />
          <span>{actionBanner}</span>
        </div>
      )}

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
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
            Live Orders Feed ({filteredOrders.length})
          </h3>

          <div style={{ position: 'relative', minWidth: '280px', maxWidth: '360px' }}>
            <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order ID, patient, medicine..."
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
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Order ID</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Patient Details</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Prescribed Medicines</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Order Time</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Address & Delivery</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Payment</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#9CA3AF' }}>
                    No orders found matching selected stage.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const badge = getStatusBadgeColor(ord.status);
                  return (
                    <tr
                      key={ord.id}
                      style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                    >
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontWeight: 800, color: '#B45309', fontFamily: 'monospace' }}>
                          {ord.id}
                        </div>
                        {ord.prescriptionRequired && (
                          <div style={{ fontSize: '10.5px', color: ord.prescriptionVerified ? '#059669' : '#DC2626', fontWeight: 700 }}>
                            {ord.prescriptionVerified ? '✓ Rx Verified' : '⚠️ Rx Pending'}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontWeight: 700, color: '#111827' }}>{ord.patientName}</div>
                        <div style={{ fontSize: '11px', color: '#6B7280' }}>
                          {ord.patientId} • {ord.contact}
                        </div>
                      </td>

                      <td style={{ padding: '14px 10px', maxWidth: '240px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          {ord.medicines.map((m, idx) => (
                            <div key={idx} style={{ fontSize: '12px', color: '#1F2937' }}>
                              • {m.medicineName} <strong>(x{m.quantity})</strong>
                            </div>
                          ))}
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
                          ₹{ord.totalAmount}
                        </div>
                      </td>

                      <td style={{ padding: '14px 10px', fontSize: '12px', color: '#4B5563' }}>
                        {ord.orderDate}
                      </td>

                      <td style={{ padding: '14px 10px', fontSize: '11.5px', color: '#4B5563', maxWidth: '200px' }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ord.deliveryAddress}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#B45309', marginTop: '2px' }}>
                          Rider: {ord.deliveryPerson || 'Unassigned'}
                        </div>
                      </td>

                      <td style={{ padding: '14px 10px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: ord.paymentStatus === 'Paid' ? '#ECFDF5' : '#FFFBEB',
                            color: ord.paymentStatus === 'Paid' ? '#059669' : '#D97706',
                          }}
                        >
                          {ord.paymentStatus}
                        </span>
                      </td>

                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '3px 10px',
                              borderRadius: '999px',
                              backgroundColor: badge.bg,
                              color: badge.text,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            {ord.status}
                          </span>
                          {ord.sentToPatientDashboard && (
                            <span style={{ fontSize: '10px', fontWeight: 700, color: '#059669' }}>
                              ✓ Sent to Patient
                            </span>
                          )}
                        </div>
                      </td>

                      <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                        {ord.status === 'New Order' || ord.status === 'Pending Verification' ? (
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => handleConfirmOrder(ord)}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#059669',
                                color: '#FFFFFF',
                                borderRadius: '6px',
                                border: 'none',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Confirm &amp; Send
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenCancel(ord.id)}
                              style={{
                                padding: '6px 8px',
                                backgroundColor: '#FEF2F2',
                                color: '#DC2626',
                                borderRadius: '6px',
                                border: '1px solid #FECACA',
                                fontSize: '11.5px',
                                cursor: 'pointer',
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : ord.status === 'Confirmed' || ord.status === 'Verified' ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => handleSendToPatient(ord)}
                              style={{
                                padding: '6px 11px',
                                backgroundColor: ord.sentToPatientDashboard ? '#ECFDF5' : '#059669',
                                color: ord.sentToPatientDashboard ? '#065F46' : '#FFFFFF',
                                borderRadius: '6px',
                                border: ord.sentToPatientDashboard ? '1px solid #A7F3D0' : 'none',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <Send size={12} />
                              <span>{ord.sentToPatientDashboard ? 'Sent • Notify' : 'Send to Patient'}</span>
                            </button>
                            <Link
                              to="/pharmacy/billing"
                              state={{ orderId: ord.id, autoOpenBill: true }}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#D97706',
                                color: '#FFFFFF',
                                borderRadius: '6px',
                                border: 'none',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <Receipt size={13} />
                              Create Invoice
                            </Link>
                          </div>
                        ) : ord.status === 'Processing' ? (
                          <button
                            type="button"
                            onClick={() => {
                              updateOrderStatus(ord.id, 'Ready for Delivery');
                              showBanner(`Order ${ord.id} marked Ready for Delivery & patient notified!`);
                            }}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#2563EB',
                              color: '#FFFFFF',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Mark Ready
                          </button>
                        ) : ord.status === 'Ready for Delivery' ? (
                          <button
                            type="button"
                            onClick={() => {
                              updateOrderStatus(ord.id, 'Delivered');
                              showBanner(`Order ${ord.id} marked Delivered & patient notified!`);
                            }}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#059669',
                              color: '#FFFFFF',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Truck size={13} />
                            Mark Delivered
                          </button>
                        ) : (
                          <span style={{ fontSize: '11.5px', color: '#6B7280' }}>
                            {ord.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {cancelModalOpen && (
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
              maxWidth: '440px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626' }}>
                <AlertTriangle size={20} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                Cancel Medicine Order
              </h3>
            </div>

            <p style={{ fontSize: '13px', color: '#4B5563', margin: '0 0 14px 0' }}>
              Select reason for cancellation. Patient will receive real-time status update in mobile app.
            </p>

            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px', boxSizing: 'border-box', fontFamily: 'inherit', marginBottom: '16px' }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
