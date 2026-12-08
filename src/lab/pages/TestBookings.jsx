import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  CalendarCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Home,
  Building,
  Phone,
  Clock,
  ArrowRight,
  TestTube,
  AlertTriangle,
} from 'lucide-react';

export default function TestBookings() {
  const { bookings, confirmBooking, rejectBooking } = useLab();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Phlebotomist not available for home visit at this time slot');

  const filteredBookings = bookings.filter((b) => {
    const matchesTab =
      activeTab === 'All'
        ? true
        : activeTab === 'Pending'
        ? b.bookingStatus === 'Pending'
        : activeTab === 'Confirmed'
        ? b.bookingStatus === 'Confirmed'
        : b.bookingStatus === 'Rejected';

    const matchesSearch =
      b.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.contact.includes(searchQuery);

    return matchesTab && matchesSearch;
  });

  const handleOpenReject = (id) => {
    setSelectedBookingId(id);
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (selectedBookingId) {
      rejectBooking(selectedBookingId, rejectionReason);
      setRejectModalOpen(false);
      setSelectedBookingId(null);
    }
  };

  const pendingCount = bookings.filter((b) => b.bookingStatus === 'Pending').length;
  const confirmedCount = bookings.filter((b) => b.bookingStatus === 'Confirmed').length;
  const homeCount = bookings.filter((b) => b.bookingType.includes('Home')).length;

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
              MODULE 5
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '५. टेस्ट बुकिंग्ज व्यवस्थापन (Test Bookings)' : '5. Patient Diagnostic Test Bookings'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'Android App मधून रुग्णांनी बुक केलेल्या टेस्ट स्वीकारा किंवा नाकारा आणि सॅम्पल कलेक्शन सुरू करा.'
              : 'Review, accept, or reject incoming laboratory appointments from the patient mobile app & web.'}
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        {/* Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'All', label: 'All Bookings', count: bookings.length },
            { id: 'Pending', label: 'Pending Approval', count: pendingCount, badgeColor: '#EF4444' },
            { id: 'Confirmed', label: 'Confirmed', count: confirmedCount, badgeColor: '#059669' },
            { id: 'Rejected', label: 'Rejected', count: bookings.filter((b) => b.bookingStatus === 'Rejected').length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: activeTab === tab.id ? '1px solid #7C3AED' : '1px solid #E5E7EB',
                backgroundColor: activeTab === tab.id ? '#F5F3FF' : '#FFFFFF',
                color: activeTab === tab.id ? '#7C3AED' : '#4B5563',
                fontSize: '12.5px',
                fontWeight: activeTab === tab.id ? 700 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  backgroundColor: tab.badgeColor || '#EDE9FE',
                  color: tab.badgeColor ? '#FFFFFF' : '#C2410C',
                  padding: '1px 6px',
                  borderRadius: '999px',
                }}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '380px' }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient name, ID, or phone..."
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

      {/* Bookings Table / List */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #F3F4F6', color: '#6B7280', textAlign: 'left' }}>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Booking ID</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Patient Details</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Test & Price</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Appointment Slot</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Collection Type</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Payment</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Admin Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px 12px', color: '#9CA3AF' }}>
                    No bookings found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr
                    key={b.id}
                    style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                  >
                    <td style={{ padding: '14px 10px', fontWeight: 700, color: '#7C3AED' }}>
                      {b.id}
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontWeight: 700, color: '#111827' }}>{b.patientName}</div>
                      <div style={{ fontSize: '11.5px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>{b.patientId}</span> • <Phone size={11} /> <span>{b.contact}</span>
                      </div>
                    </td>

                    <td style={{ padding: '14px 10px', maxWidth: '240px' }}>
                      <div style={{ fontWeight: 600, color: '#1F2937' }}>{b.testName}</div>
                      <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669' }}>₹{b.amount}</div>
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontWeight: 600, color: '#374151' }}>{b.appointmentDate}</div>
                      <div style={{ fontSize: '11px', color: '#9CA3AF' }}>Booked: {b.bookingDate}</div>
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: b.bookingType.includes('Home') ? '#EDE9FE' : '#F3F4F6',
                          color: b.bookingType.includes('Home') ? '#5B21B6' : '#374151',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        {b.bookingType.includes('Home') ? <Home size={12} /> : <Building size={12} />}
                        {b.bookingType}
                      </span>
                      {b.address && (
                        <div style={{ fontSize: '10.5px', color: '#6B7280', marginTop: '3px', maxWidth: '180px' }}>
                          {b.address}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: b.paymentStatus === 'Paid' ? '#059669' : '#7C3AED',
                          backgroundColor: b.paymentStatus === 'Paid' ? '#ECFDF5' : '#F5F3FF',
                          padding: '2px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>

                    <td style={{ padding: '14px 10px' }}>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          backgroundColor:
                            b.bookingStatus === 'Confirmed'
                              ? '#ECFDF5'
                              : b.bookingStatus === 'Pending'
                              ? '#FEF2F2'
                              : '#F3F4F6',
                          color:
                            b.bookingStatus === 'Confirmed'
                              ? '#059669'
                              : b.bookingStatus === 'Pending'
                              ? '#DC2626'
                              : '#6B7280',
                        }}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>

                    <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                      {b.bookingStatus === 'Pending' ? (
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => confirmBooking(b.id)}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#059669',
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
                            <CheckCircle2 size={13} />
                            Accept
                          </button>
                          <button
                            onClick={() => handleOpenReject(b.id)}
                            style={{
                              padding: '6px 10px',
                              backgroundColor: '#FEE2E2',
                              color: '#DC2626',
                              borderRadius: '6px',
                              border: '1px solid #FECACA',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      ) : b.bookingStatus === 'Confirmed' ? (
                        <Link
                          to="/lab/samples"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#EDE9FE',
                            color: '#7C3AED',
                            borderRadius: '6px',
                            border: '1px solid #DDD6FE',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <TestTube size={13} />
                          Collect Sample
                        </Link>
                      ) : (
                        <span style={{ fontSize: '11.5px', color: '#9CA3AF' }}>Rejected</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectModalOpen && (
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
                Reject Patient Test Booking
              </h3>
            </div>

            <p style={{ fontSize: '13px', color: '#4B5563', margin: '0 0 14px 0' }}>
              Select or provide a clinical/operational reason for rejecting this booking. The patient will be notified in the Android app.
            </p>

            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Rejection Reason:
            </label>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                fontSize: '12.5px',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                marginBottom: '16px',
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
