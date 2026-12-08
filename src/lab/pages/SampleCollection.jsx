import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  TestTube,
  CheckCircle2,
  Clock,
  Search,
  UserCheck,
  Barcode,
  Microscope,
  ArrowRight,
  PlusCircle,
  X,
  FileText,
} from 'lucide-react';

export default function SampleCollection() {
  const { bookings, samples, collectSample } = useLab();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [staffName, setStaffName] = useState('Ramesh Kadam (Senior Phlebotomist)');
  const [sampleNotes, setSampleNotes] = useState('Sample drawn under sterile NABL conditions. Correct specimen vial labeled with barcode.');

  // Confirmed bookings that do not have a sampleId yet
  const pendingCollectionBookings = bookings.filter(
    (b) => b.bookingStatus === 'Confirmed' && !b.sampleId
  );

  const filteredSamples = samples.filter(
    (s) =>
      s.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.testName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenCollectModal = (booking) => {
    setSelectedBooking(booking);
    setStaffName(
      booking.bookingType.includes('Home')
        ? 'Ramesh Kadam (Home Collection Phlebotomist)'
        : 'Pooja Shinde (Senior Phlebotomy Tech)'
    );
    setModalOpen(true);
  };

  const handleConfirmCollection = (e) => {
    e.preventDefault();
    if (!selectedBooking) return;

    const newSample = collectSample({
      bookingId: selectedBooking.id,
      patientName: selectedBooking.patientName,
      patientId: selectedBooking.patientId,
      testName: selectedBooking.testName,
      sampleType: selectedBooking.testName.includes('X-Ray')
        ? 'Digital Radiographic Scan'
        : selectedBooking.testName.includes('Urine')
        ? 'Midstream Sterile Urine'
        : 'Venous Whole Blood (3 ml)',
      collectionStaff: staffName,
      notes: sampleNotes,
    });

    setModalOpen(false);
    setSelectedBooking(null);
    setToastMsg(
      lang === 'mr'
        ? `सॅम्पल यशस्वीरीत्या नोंदवले गेले! युनिक आयडी: ${newSample.id}. टेस्ट प्रोसेसिंग सुरू झाली आहे.`
        : `Sample collected successfully! ID generated: ${newSample.id}. Queued for laboratory processing.`
    );
    setTimeout(() => setToastMsg(''), 5000);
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
              MODULE 6
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '६. सॅम्पल कलेक्शन व्यवस्थापन (Sample Collection)' : '6. Diagnostic Specimen & Sample Collection'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'पुष्टी झालेल्या बुकिंग्जसाठी सॅम्पल घ्या, युनिक सॅम्पल आयडी (Barcode) जनरेट करा आणि प्रोसेसिंगसाठी पाठवा.'
              : 'Record phlebotomy draws, generate unique barcode sample IDs, and automatically route specimens to clinical analyzers.'}
          </p>
        </div>

        <Link
          to="/lab/processing"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#F5F3FF',
            color: '#7C3AED',
            border: '1px solid #DDD6FE',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <Microscope size={16} />
          <span>Go to Live Processing Pipeline →</span>
        </Link>
      </div>

      {toastMsg && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #6EE7B7',
            borderRadius: '12px',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#065F46',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* SECTION 1: Pending Bookings Requiring Sample Draw */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={17} color="#7C3AED" />
              <span>Pending Sample Draws ({pendingCollectionBookings.length})</span>
            </h3>
            <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0 0' }}>
              Confirmed patient appointments waiting for specimen accessioning or home phlebotomy visit.
            </p>
          </div>
        </div>

        {pendingCollectionBookings.length === 0 ? (
          <div
            style={{
              padding: '24px',
              textAlign: 'center',
              backgroundColor: '#F9FAFB',
              borderRadius: '12px',
              border: '1px dashed #E5E7EB',
              color: '#6B7280',
              fontSize: '13px',
            }}
          >
            All confirmed bookings have completed sample collections! New bookings will appear here immediately.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
            {pendingCollectionBookings.map((b) => (
              <div
                key={b.id}
                style={{
                  backgroundColor: '#F5F3FF',
                  border: '1.5px solid #DDD6FE',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#6D28D9' }}>
                      {b.id}
                    </span>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 700,
                        backgroundColor: '#EDE9FE',
                        color: '#5B21B6',
                        padding: '2px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {b.bookingType}
                    </span>
                  </div>

                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#111827' }}>
                    {b.patientName}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#6B7280' }}>
                    {b.patientId} • {b.contact}
                  </div>

                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#7C3AED', marginTop: '8px' }}>
                    {b.testName}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#4B5563', marginTop: '2px' }}>
                    Scheduled: <strong>{b.appointmentDate}</strong>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenCollectModal(b)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '9px 14px',
                    background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                    color: '#FFFFFF',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(124, 58, 237, 0.25)',
                  }}
                >
                  <TestTube size={15} />
                  <span>Record Sample Collection</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Sample Collections Log Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? 'सॅम्पल कलेक्शन रजिस्टर' : 'Collected Specimens & Accessioning Log'}
            </h3>
            <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0 0' }}>
              Barcode-labeled diagnostic samples with phlebotomist timestamps and status.
            </p>
          </div>

          <div style={{ position: 'relative', minWidth: '260px' }}>
            <Search size={15} color="#9CA3AF" style={{ position: 'absolute', top: '10px', left: '10px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by Sample ID, Patient..."
              style={{
                width: '100%',
                padding: '8px 10px 8px 34px',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                fontSize: '12.5px',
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
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Sample ID (Barcode)</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Patient Details</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Test Name</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Sample Type</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Collection Time</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Phlebotomist / Staff</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Track</th>
              </tr>
            </thead>
            <tbody>
              {filteredSamples.map((s) => (
                <tr
                  key={s.id}
                  style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                >
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Barcode size={18} color="#7C3AED" />
                      <span style={{ fontWeight: 800, color: '#C2410C', fontFamily: 'monospace', fontSize: '13px' }}>
                        {s.id}
                      </span>
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#9CA3AF' }}>Booking: {s.bookingId}</div>
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{s.patientName}</div>
                    <div style={{ fontSize: '11px', color: '#6B7280' }}>{s.patientId}</div>
                  </td>

                  <td style={{ padding: '14px 10px', fontWeight: 600, color: '#374151', maxWidth: '220px' }}>
                    {s.testName}
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 600,
                        backgroundColor: '#F3F4F6',
                        color: '#374151',
                        padding: '3px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {s.sampleType}
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '12px', color: '#4B5563' }}>
                    {s.collectionDate}
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '12px', color: '#4B5563' }}>
                    {s.collectionStaff}
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: '#ECFDF5',
                        color: '#059669',
                        padding: '3px 8px',
                        borderRadius: '999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <CheckCircle2 size={12} />
                      {s.status}
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                    <Link
                      to="/lab/processing"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#7C3AED',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>Analyze</span>
                      <ArrowRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collect Sample Modal */}
      {modalOpen && selectedBooking && (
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
                <TestTube size={20} color="#7C3AED" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Record Sample Collection & Generate ID
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: '#F5F3FF',
                borderRadius: '12px',
                padding: '12px 14px',
                border: '1px solid #DDD6FE',
                marginBottom: '16px',
              }}
            >
              <div style={{ fontSize: '11px', color: '#C2410C', fontWeight: 700, textTransform: 'uppercase' }}>
                Patient Booking
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#431407' }}>
                {selectedBooking.patientName} ({selectedBooking.patientId})
              </div>
              <div style={{ fontSize: '12px', color: '#4B5563', marginTop: '2px' }}>
                Test: <strong>{selectedBooking.testName}</strong> • {selectedBooking.bookingType}
              </div>
            </div>

            <form onSubmit={handleConfirmCollection} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Phlebotomist / Collection Technician:
                </label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Collection Notes & Tube Validation:
                </label>
                <textarea
                  rows={2}
                  value={sampleNotes}
                  onChange={(e) => setSampleNotes(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px', boxSizing: 'border-box', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Barcode size={16} />
                  <span>Generate Sample ID & Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
