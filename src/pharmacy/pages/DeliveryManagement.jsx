import React, { useState } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  User,
  Search,
  Filter,
  Check,
  ChevronRight,
  ShieldCheck,
  Package,
  Calendar,
  AlertCircle,
  X,
  ExternalLink,
} from 'lucide-react';

const RIDERS_ROSTER = [
  { name: 'Kiran Shinde', contact: '+91 97654 32110', vehicle: 'Thermal Cold-Chain Van (MH12-DE-4412)' },
  { name: 'Sameer More', contact: '+91 98231 45678', vehicle: 'Express Two-Wheeler (MH12-TC-9801)' },
  { name: 'Pravin Jadhav', contact: '+91 94220 88765', vehicle: 'Express Two-Wheeler (MH12-RT-3319)' },
];

export default function DeliveryManagement() {
  const { deliveries, updateDeliveryStatus, pharmacyProfile } = usePharmacy();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [riderName, setRiderName] = useState('');
  const [riderContact, setRiderContact] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleOpenAssign = (delivery) => {
    setSelectedDelivery(delivery);
    setRiderName(delivery.deliveryPerson !== 'Unassigned' ? delivery.deliveryPerson : RIDERS_ROSTER[0].name);
    setRiderContact(delivery.deliveryContact || RIDERS_ROSTER[0].contact);
    setShowAssignModal(true);
  };

  const handleConfirmAssign = (e) => {
    e.preventDefault();
    if (!selectedDelivery) return;

    updateDeliveryStatus(selectedDelivery.id, 'Assigned', {
      deliveryPerson: riderName,
      deliveryContact: riderContact,
      trackingNotes: `Rider ${riderName} assigned. Thermal box sealed for delivery.`,
    });

    triggerToast(`Rider ${riderName} assigned to order #${selectedDelivery.orderId}!`);
    setShowAssignModal(false);
  };

  const handleStatusChange = (deliveryId, newStatus) => {
    updateDeliveryStatus(deliveryId, newStatus);
    triggerToast(`Delivery #${deliveryId} marked as "${newStatus}"!`);
  };

  const filteredDeliveries = (deliveries || []).filter((d) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      (d.patientName && d.patientName.toLowerCase().includes(query)) ||
      (d.orderId && d.orderId.toLowerCase().includes(query)) ||
      (d.deliveryAddress && d.deliveryAddress.toLowerCase().includes(query)) ||
      (d.deliveryPerson && d.deliveryPerson.toLowerCase().includes(query));

    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && d.status && d.status.toUpperCase() === statusFilter.toUpperCase();
  });

  const totalDeliveries = deliveries?.length || 0;
  const readyCount = (deliveries || []).filter((d) => d.status === 'Ready for Delivery').length;
  const outCount = (deliveries || []).filter((d) => d.status === 'Out for Delivery').length;
  const deliveredCount = (deliveries || []).filter((d) => d.status === 'Delivered').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: '#059669',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          <CheckCircle size={18} color="#FFFFFF" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)',
          borderRadius: '18px',
          padding: '24px 28px',
          color: '#FFFFFF',
          boxShadow: '0 4px 16px rgba(217, 119, 6, 0.2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                backgroundColor: 'rgba(254, 243, 199, 0.25)',
                color: '#FEF3C7',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 9px',
                borderRadius: '6px',
                border: '1px solid rgba(253, 230, 138, 0.4)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Module 9: Home Delivery Dispatch
            </span>
            <span style={{ color: '#FDE68A', fontSize: '11.5px', fontWeight: 600 }}>
              • Thermal Cold-Chain Fleet
            </span>
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
            {lang === 'mr' ? 'औषध वितरण व डिलिव्हरी व्यवस्थापन' : 'Delivery Management (औषध वितरण व्यवस्थापन)'}
          </h1>
          <p style={{ fontSize: '13px', color: '#FEF3C7', margin: '4px 0 0 0', opacity: 0.9 }}>
            {lang === 'mr'
              ? 'डिलिव्हरी रायडर्स नियुक्त करा, थेट डिस्पॅच ट्रॅक करा आणि इन्सुलिन/बायोलॉजिक्ससाठी कोल्ड-चेन सुरक्षा सुनिश्चित करा.'
              : 'Assign delivery riders, track real-time dispatch stages, cold-chain safety for insulins/biologics, and confirm doorstep deliveries.'}
          </p>
        </div>

        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(8px)',
            padding: '12px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            fontSize: '12px',
          }}
        >
          <div style={{ color: '#FDE68A', fontWeight: 700 }}>Active Pharmacy Hub:</div>
          <div style={{ fontWeight: 800, color: '#FFFFFF', fontSize: '13px', marginTop: '2px' }}>
            {pharmacyProfile?.name || 'Sanjivani 24x7 Medico'} • {pharmacyProfile?.city || 'Pune'}
          </div>
          <div style={{ color: '#FEF3C7', marginTop: '2px', fontSize: '11px' }}>
            Express Delivery Radius: {pharmacyProfile?.deliveryRadius || '12 km'}
          </div>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Total Deliveries
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', marginTop: '4px' }}>
              {totalDeliveries}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Package size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #FDE68A',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#92400E', textTransform: 'uppercase' }}>
              Ready For Pickup
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>
              {readyCount}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#FEF3C7',
              color: '#B45309',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Clock size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #E0E7FF',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#3730A3', textTransform: 'uppercase' }}>
              Out For Delivery
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#4F46E5', marginTop: '4px' }}>
              {outCount}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#EEF2FF',
              color: '#4F46E5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Truck size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #A7F3D0',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#065F46', textTransform: 'uppercase' }}>
              Delivered Safely
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
              {deliveredCount}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle size={20} />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          padding: '14px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: '260px', maxWidth: '420px' }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', left: '12px', top: '11px' }} />
          <input
            type="text"
            placeholder={lang === 'mr' ? 'ऑर्डर ID, रुग्ण, पत्ता किंवा रायडर शोधा...' : 'Search by order ID, patient, address, rider...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 36px',
              borderRadius: '8px',
              border: '1px solid #D1D5DB',
              fontSize: '13px',
              backgroundColor: '#F9FAFB',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {['ALL', 'Ready for Delivery', 'Assigned', 'Out for Delivery', 'Delivered'].map((status) => {
            const isSelected = statusFilter.toUpperCase() === status.toUpperCase();
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: isSelected ? '1px solid #D97706' : '1px solid #E5E7EB',
                  backgroundColor: isSelected ? '#D97706' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#4B5563',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {status === 'ALL' ? 'All Deliveries' : status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Deliveries Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px',
        }}
      >
        {filteredDeliveries.map((delivery) => {
          const isDelivered = delivery.status === 'Delivered';
          const isOutForDelivery = delivery.status === 'Out for Delivery';
          const isReady = delivery.status === 'Ready for Delivery';

          return (
            <div
              key={delivery.id}
              style={{
                backgroundColor: isDelivered ? '#F0FDF4' : '#FFFFFF',
                borderRadius: '16px',
                border: isOutForDelivery
                  ? '2px solid #818CF8'
                  : isDelivered
                  ? '1px solid #BBF7D0'
                  : '1px solid #E5E7EB',
                padding: '20px',
                boxShadow: isOutForDelivery
                  ? '0 6px 20px rgba(99, 102, 241, 0.15)'
                  : '0 2px 6px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                {/* Card Top */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '8px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid #F3F4F6',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#111827' }}>
                        {delivery.orderId}
                      </span>
                      <span style={{ fontSize: '11px', color: '#9CA3AF', fontFamily: 'monospace' }}>
                        ({delivery.id})
                      </span>
                    </div>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#374151', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={13} color="#9CA3AF" />
                      {delivery.patientName}
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '6px',
                      backgroundColor: isDelivered ? '#DCFCE7' : isOutForDelivery ? '#EEF2FF' : '#FEF3C7',
                      color: isDelivered ? '#166534' : isOutForDelivery ? '#3730A3' : '#92400E',
                      border: isDelivered ? '1px solid #86EFAC' : isOutForDelivery ? '1px solid #C7D2FE' : '1px solid #FDE68A',
                    }}
                  >
                    {delivery.status}
                  </span>
                </div>

                {/* Patient Address & Phone */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px', fontSize: '12px', color: '#4B5563' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <MapPin size={15} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ lineHeight: 1.4 }}>{delivery.deliveryAddress}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Phone size={14} color="#9CA3AF" style={{ flexShrink: 0 }} />
                    <span>{delivery.contact}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={14} color="#D97706" style={{ flexShrink: 0 }} />
                    <span>Dispatched: <strong>{delivery.dispatchTime}</strong> ({delivery.estimatedTime})</span>
                  </div>
                </div>

                {/* Rider Details Box */}
                <div
                  style={{
                    marginTop: '14px',
                    padding: '12px',
                    backgroundColor: '#F9FAFB',
                    borderRadius: '10px',
                    border: '1px solid #F3F4F6',
                    fontSize: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    Assigned Delivery Rider:
                  </div>
                  <div style={{ fontWeight: 800, color: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{delivery.deliveryPerson || 'Unassigned Rider'}</span>
                    {delivery.deliveryPerson !== 'Unassigned' && (
                      <span style={{ fontSize: '10px', fontWeight: 700, color: '#059669', backgroundColor: '#ECFDF5', padding: '1px 6px', borderRadius: '4px' }}>
                        Active on Duty
                      </span>
                    )}
                  </div>
                  {delivery.deliveryContact && (
                    <div style={{ color: '#6B7280', fontSize: '11px' }}>Contact: {delivery.deliveryContact}</div>
                  )}
                  {delivery.trackingNotes && (
                    <div style={{ fontSize: '11px', color: '#92400E', backgroundColor: '#FEF3C7', padding: '4px 8px', borderRadius: '6px', marginTop: '4px' }}>
                      {delivery.trackingNotes}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Controls */}
              <div style={{ paddingTop: '12px', borderTop: '1px solid #F3F4F6' }}>
                {isReady && (
                  <button
                    type="button"
                    onClick={() => handleOpenAssign(delivery)}
                    style={{
                      width: '100%',
                      padding: '9px',
                      backgroundColor: '#D97706',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)',
                    }}
                  >
                    <User size={15} />
                    <span>Assign Rider</span>
                  </button>
                )}

                {delivery.status === 'Assigned' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(delivery.id, 'Out for Delivery')}
                    style={{
                      width: '100%',
                      padding: '9px',
                      backgroundColor: '#4F46E5',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
                    }}
                  >
                    <Truck size={15} />
                    <span>Dispatch (Out for Delivery)</span>
                  </button>
                )}

                {isOutForDelivery && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(delivery.id, 'Delivered')}
                    style={{
                      width: '100%',
                      padding: '9px',
                      backgroundColor: '#059669',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
                    }}
                  >
                    <CheckCircle size={15} />
                    <span>Confirm Doorstep Delivery (OTP)</span>
                  </button>
                )}

                {isDelivered && (
                  <div
                    style={{
                      width: '100%',
                      padding: '9px',
                      backgroundColor: '#ECFDF5',
                      color: '#059669',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      textAlign: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      border: '1px solid #A7F3D0',
                    }}
                  >
                    <Check size={14} />
                    <span>Successfully Delivered to Patient</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredDeliveries.length === 0 && (
          <div
            style={{
              gridColumn: '1 / -1',
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '48px',
              textAlign: 'center',
              border: '1px solid #E5E7EB',
              color: '#9CA3AF',
            }}
          >
            <Truck size={48} color="#CBD5E1" style={{ margin: '0 auto 12px auto' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#374151', margin: 0 }}>
              No Deliveries Found
            </h3>
            <p style={{ fontSize: '12.5px', color: '#6B7280', marginTop: '4px' }}>
              Confirmed orders ready for home delivery will appear here automatically.
            </p>
          </div>
        )}
      </div>

      {/* Assign Rider Modal */}
      {showAssignModal && selectedDelivery && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F3F4F6', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Assign Delivery Rider
                </h3>
                <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0 0' }}>
                  Order: {selectedDelivery.orderId} • {selectedDelivery.patientName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmAssign} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '8px' }}>
                  Select from Available Riders:
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {RIDERS_ROSTER.map((rider) => (
                    <label
                      key={rider.name}
                      onClick={() => {
                        setRiderName(rider.name);
                        setRiderContact(rider.contact);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: riderName === rider.name ? '2px solid #D97706' : '1px solid #E5E7EB',
                        backgroundColor: riderName === rider.name ? '#FFFBEB' : '#FFFFFF',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <input
                          type="radio"
                          name="rider"
                          checked={riderName === rider.name}
                          onChange={() => {}}
                          style={{ accentColor: '#D97706' }}
                        />
                        <div>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#111827' }}>{rider.name}</div>
                          <div style={{ fontSize: '11px', color: '#6B7280' }}>{rider.vehicle}</div>
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#4B5563' }}>{rider.contact}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Or Custom Rider Name & Contact:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    value={riderName}
                    onChange={(e) => setRiderName(e.target.value)}
                    placeholder="Rider Name"
                    style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '12px' }}
                  />
                  <input
                    type="text"
                    value={riderContact}
                    onChange={(e) => setRiderContact(e.target.value)}
                    placeholder="Mobile Number"
                    style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '12px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #F3F4F6' }}>
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    backgroundColor: '#FFFFFF',
                    color: '#374151',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#D97706',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)',
                  }}
                >
                  Confirm & Dispatch Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
