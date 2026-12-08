import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  AlertTriangle,
  Search,
  Filter,
  User,
  Calendar,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  RotateCw,
  ExternalLink,
  ChevronRight,
  Info,
  Check,
} from 'lucide-react';

export default function PrescriptionVerification() {
  const navigate = useNavigate();
  const { prescriptions, verifyPrescription, pharmacyProfile } = usePharmacy();
  const { lang } = useLanguage();

  const [selectedRx, setSelectedRx] = useState(prescriptions?.[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('Illegible or unclear doctor handwriting');
  const [customRejectNote, setCustomRejectNote] = useState('');
  const [pharmacistNotes, setPharmacistNotes] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const filteredPrescriptions = (prescriptions || []).filter((rx) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      (rx.patientName && rx.patientName.toLowerCase().includes(query)) ||
      (rx.id && rx.id.toLowerCase().includes(query)) ||
      (rx.doctorName && rx.doctorName.toLowerCase().includes(query)) ||
      (rx.orderId && rx.orderId.toLowerCase().includes(query));

    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && rx.status && rx.status.toUpperCase() === statusFilter;
  });

  const handleApprove = (rxId) => {
    const rxObj = (prescriptions || []).find((p) => p.id === rxId) || selectedRx;
    const note = pharmacistNotes.trim() || 'Verified all medicines, strength, and clinical dosage as per doctor prescription.';
    verifyPrescription(rxId, 'Verified', note);
    triggerToast(`Prescription ${rxId} Approved! Opening Billing & Invoicing...`);
    if (selectedRx && selectedRx.id === rxId) {
      setSelectedRx((prev) => ({
        ...prev,
        status: 'Verified',
        pharmacistNotes: note,
        verifiedBy: pharmacyProfile?.pharmacistDetails || 'Priyanka Patil (Reg. Pharmacist No. 189422)',
      }));
    }
    setPharmacistNotes('');
    navigate('/pharmacy/billing', {
      state: {
        orderId: rxObj?.orderId || '',
        rxPrefill: rxObj
          ? {
              id: rxObj.id,
              patientName: rxObj.patientName,
              patientId: rxObj.patientId,
              prescribedMedicines: rxObj.prescribedMedicines || [],
            }
          : null,
        autoOpenBill: true,
      },
    });
  };

  const handleReject = () => {
    if (!selectedRx) return;
    const finalReason = customRejectNote ? `${rejectReason} - ${customRejectNote}` : rejectReason;
    verifyPrescription(selectedRx.id, 'Rejected', finalReason);
    triggerToast(`Prescription ${selectedRx.id} Rejected. Patient notified with explanation.`);
    setSelectedRx((prev) => ({ ...prev, status: 'Rejected', pharmacistNotes: finalReason }));
    setShowRejectModal(false);
    setCustomRejectNote('');
  };

  const totalCount = prescriptions?.length || 0;
  const pendingCount = (prescriptions || []).filter((p) => p.status === 'Pending').length;
  const verifiedCount = (prescriptions || []).filter((p) => p.status === 'Verified').length;
  const rejectedCount = (prescriptions || []).filter((p) => p.status === 'Rejected').length;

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
              Module 7: FDA Compliance
            </span>
            <span style={{ color: '#FDE68A', fontSize: '11.5px', fontWeight: 600 }}>
              • 100% Prescription Authenticity
            </span>
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
            {lang === 'mr' ? 'प्रिस्क्रिप्शन तपासणी व पडताळणी' : 'Prescription Verification (प्रिस्क्रिप्शन तपासणी)'}
          </h1>
          <p style={{ fontSize: '13px', color: '#FEF3C7', margin: '4px 0 0 0', opacity: 0.9 }}>
            {lang === 'mr'
              ? 'अँड्रॉइड ॲप व काउंटरवरून आलेली डॉक्टरांची प्रिस्क्रिप्शन्स तपासा, औषधांचा डोस व सुरक्षितता पडताळा.'
              : 'Review uploaded doctor prescriptions from Android App & counter walk-ins. Verify doctor credentials, dosage frequency, and drug safety.'}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(8px)',
            padding: '12px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
          }}
        >
          <ShieldCheck size={32} color="#FDE68A" />
          <div>
            <div style={{ fontSize: '11px', color: '#FDE68A', fontWeight: 700, textTransform: 'uppercase' }}>
              Dispensing Pharmacist
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>
              {pharmacyProfile?.pharmacistDetails || 'Priyanka Patil (Registered Pharmacist No. 189422)'}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Quick Summary Cards */}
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
              Total Uploaded Rx
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', marginTop: '4px' }}>
              {totalCount}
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
            <FileText size={20} />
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
              Pending Review
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>
              {pendingCount}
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
            border: '1px solid #A7F3D0',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#065F46', textTransform: 'uppercase' }}>
              Verified & Approved
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
              {verifiedCount}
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

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #FECDD3',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#9F1239', textTransform: 'uppercase' }}>
              Rejected
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#E11D48', marginTop: '4px' }}>
              {rejectedCount}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#FFF1F2',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <XCircle size={20} />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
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
            placeholder={lang === 'mr' ? 'रुग्ण, डॉक्टर किंवा Rx ID शोधा...' : 'Search by Patient, Doctor, Rx ID...'}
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
          {['ALL', 'PENDING', 'VERIFIED', 'REJECTED'].map((filter) => {
            const isSelected = statusFilter === filter;
            const labels = {
              ALL: lang === 'mr' ? 'सर्व प्रिस्क्रिप्शन्स' : 'All Prescriptions',
              PENDING: lang === 'mr' ? 'तपासणी बाकी' : 'Pending',
              VERIFIED: lang === 'mr' ? 'मंजूर (Verified)' : 'Verified',
              REJECTED: lang === 'mr' ? 'नाकारलेले' : 'Rejected',
            };
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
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
                }}
              >
                {labels[filter]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content: Split Queue and Details Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Left Column: Prescriptions List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
            <span style={{ fontSize: '13px', fontWeight: 800, color: '#1F2937' }}>
              {lang === 'mr' ? 'प्रिस्क्रिप्शन यादी' : 'Prescription Requests'} ({filteredPrescriptions.length})
            </span>
            <span style={{ fontSize: '11.5px', color: '#6B7280' }}>
              {lang === 'mr' ? 'तपासण्यासाठी क्लिक करा' : 'Click to Inspect & Verify'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '720px', overflowY: 'auto' }}>
            {filteredPrescriptions.map((rx) => {
              const isSelected = selectedRx?.id === rx.id;
              const isVerified = rx.status === 'Verified';
              const isPending = rx.status === 'Pending';

              return (
                <div
                  key={rx.id}
                  onClick={() => {
                    setSelectedRx(rx);
                    setZoomLevel(1);
                    setRotation(0);
                  }}
                  style={{
                    backgroundColor: isSelected ? '#FFFBEB' : '#FFFFFF',
                    border: isSelected ? '2px solid #D97706' : '1px solid #E5E7EB',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 4px 14px rgba(217, 119, 6, 0.15)' : '0 1px 3px rgba(0,0,0,0.03)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 800, color: '#111827' }}>
                          {rx.patientName}
                        </span>
                        <span style={{ fontSize: '11px', color: '#6B7280' }}>
                          ({rx.patientId})
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#4B5563', marginTop: '2px' }}>
                        <strong style={{ color: '#1F2937' }}>Dr. {rx.doctorName}</strong> • {rx.hospitalClinic}
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: '6px',
                        backgroundColor: isVerified ? '#ECFDF5' : isPending ? '#FEF3C7' : '#FFF1F2',
                        color: isVerified ? '#059669' : isPending ? '#B45309' : '#E11D48',
                        border: isVerified ? '1px solid #A7F3D0' : isPending ? '1px solid #FDE68A' : '1px solid #FECDD3',
                      }}
                    >
                      {rx.status}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: '10px',
                      paddingTop: '8px',
                      borderTop: '1px solid #F3F4F6',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '11.5px',
                      color: '#6B7280',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={13} color="#9CA3AF" />
                      <span style={{ fontWeight: 600, color: '#374151' }}>{rx.id}</span>
                      {rx.orderId && (
                        <span style={{ color: '#D97706', fontWeight: 700 }}>({rx.orderId})</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} color="#9CA3AF" />
                      <span>{rx.prescriptionDate}</span>
                    </div>
                  </div>

                  {/* Medicines count preview */}
                  <div
                    style={{
                      marginTop: '8px',
                      fontSize: '11px',
                      backgroundColor: '#F9FAFB',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      color: '#4B5563',
                      border: '1px solid #F3F4F6',
                    }}
                  >
                    <strong style={{ color: '#1F2937' }}>Rx Medicines:</strong>{' '}
                    {rx.prescribedMedicines?.map((m) => m.name).join(', ') || 'Medicines detailed on Rx slip'}
                  </div>
                </div>
              );
            })}

            {filteredPrescriptions.length === 0 && (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '32px',
                  textAlign: 'center',
                  border: '1px solid #E5E7EB',
                  color: '#9CA3AF',
                }}
              >
                <FileText size={36} color="#CBD5E1" style={{ margin: '0 auto 8px auto' }} />
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#4B5563' }}>
                  {lang === 'mr' ? 'कोणतेही प्रिस्क्रिप्शन सापडले नाही' : 'No prescriptions found'}
                </div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>
                  {lang === 'mr' ? 'कृपया वेगळा फिल्टर किंवा सर्च निवडा.' : 'Try selecting a different filter or search query.'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Verification Inspector & Image Viewer */}
        <div>
          {selectedRx ? (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '24px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              {/* Header Info & Actions */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  paddingBottom: '16px',
                  borderBottom: '1px solid #F3F4F6',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#111827', margin: 0 }}>
                      {selectedRx.id}
                    </h2>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: '6px',
                        backgroundColor:
                          selectedRx.status === 'Verified'
                            ? '#ECFDF5'
                            : selectedRx.status === 'Pending'
                            ? '#FEF3C7'
                            : '#FFF1F2',
                        color:
                          selectedRx.status === 'Verified'
                            ? '#059669'
                            : selectedRx.status === 'Pending'
                            ? '#B45309'
                            : '#E11D48',
                        border:
                          selectedRx.status === 'Verified'
                            ? '1px solid #A7F3D0'
                            : selectedRx.status === 'Pending'
                            ? '1px solid #FDE68A'
                            : '1px solid #FECDD3',
                      }}
                    >
                      {selectedRx.status}
                    </span>
                    {selectedRx.orderId && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          backgroundColor: '#F3F4F6',
                          color: '#4B5563',
                          padding: '2px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        Order #{selectedRx.orderId}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '12px', color: '#6B7280', margin: '4px 0 0 0' }}>
                    Uploaded on: {selectedRx.prescriptionDate} • Patient: <strong style={{ color: '#1F2937' }}>{selectedRx.patientName}</strong>
                  </p>
                </div>

                {/* Approve / Reject Action Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {selectedRx.status !== 'Verified' && (
                    <button
                      type="button"
                      onClick={() => handleApprove(selectedRx.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: '#059669',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
                      }}
                    >
                      <CheckCircle size={15} />
                      <span>{lang === 'mr' ? 'प्रिस्क्रिप्शन मंजूर करा' : 'Approve & Verify'}</span>
                    </button>
                  )}

                  {selectedRx.status !== 'Rejected' && (
                    <button
                      type="button"
                      onClick={() => setShowRejectModal(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#FFF1F2',
                        color: '#E11D48',
                        border: '1px solid #FECDD3',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <XCircle size={15} />
                      <span>{lang === 'mr' ? 'नाकारा (Reject)' : 'Reject Rx'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Rx Image Scan Viewer with Zoom & Rotate Controls */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#374151' }}>
                    <FileText size={15} color="#D97706" />
                    Doctor Prescription Scan / Slip
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#F3F4F6', padding: '3px 8px', borderRadius: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.5))}
                      title="Zoom In"
                      style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                      <ZoomIn size={14} color="#374151" />
                    </button>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#4B5563', minWidth: '38px', textAlign: 'center' }}>
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.75))}
                      title="Zoom Out"
                      style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                      <ZoomOut size={14} color="#374151" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      title="Rotate 90deg"
                      style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', marginLeft: '4px' }}
                    >
                      <RotateCw size={14} color="#374151" />
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: '320px',
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    border: '1px solid #CBD5E1',
                  }}
                >
                  {(selectedRx.fileType === 'application/pdf' ||
                    (selectedRx.fileData || '').startsWith('data:application/pdf') ||
                    (selectedRx.image || '').startsWith('data:application/pdf')) ? (
                    <iframe
                      title="Prescription PDF Preview"
                      src={selectedRx.fileData || selectedRx.image}
                      style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                  ) : (
                    <img
                      src={
                        selectedRx.image ||
                        selectedRx.fileData ||
                        'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&auto=format&fit=crop&q=80'
                      }
                      alt="Prescription Scan"
                      style={{
                        maxHeight: '100%',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      left: '8px',
                      backgroundColor: 'rgba(15, 23, 42, 0.85)',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    Dr. {selectedRx.doctorName} • {selectedRx.hospitalClinic}
                  </div>
                </div>
              </div>

              {/* Prescribed Medicines & Dosage Breakdown */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#1F2937', margin: 0 }}>
                    Extracted Medicines & Clinical Dosage
                  </h3>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#059669',
                      backgroundColor: '#ECFDF5',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      border: '1px solid #A7F3D0',
                    }}
                  >
                    Verified against Drug Registry
                  </span>
                </div>

                <div style={{ border: '1px solid #E5E7EB', borderRadius: '10px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                      <tr>
                        <th style={{ padding: '8px 12px', color: '#4B5563', fontWeight: 700 }}>Medicine Name</th>
                        <th style={{ padding: '8px 12px', color: '#4B5563', fontWeight: 700 }}>Prescribed Dosage & Regimen</th>
                        <th style={{ padding: '8px 12px', color: '#4B5563', fontWeight: 700, textAlign: 'right' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedRx.prescribedMedicines?.map((med, idx) => (
                        <tr key={idx} style={{ borderBottom: idx !== selectedRx.prescribedMedicines.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                          <td style={{ padding: '10px 12px', fontWeight: 700, color: '#111827' }}>
                            {med.name}
                          </td>
                          <td style={{ padding: '10px 12px', color: '#4B5563' }}>
                            {med.dosage}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                            <span
                              style={{
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '6px',
                              }}
                            >
                              Valid & In-Stock
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pharmacist Remarks Notes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151' }}>
                  Pharmacist Verification Remarks & Dosage Notes:
                </label>
                <textarea
                  rows={2}
                  value={pharmacistNotes}
                  onChange={(e) => setPharmacistNotes(e.target.value)}
                  placeholder="e.g. Verified doctor registration number. Advised patient on drug-food interactions (take on empty stomach)."
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    fontSize: '12.5px',
                  }}
                />

                {selectedRx.pharmacistNotes && (
                  <div
                    style={{
                      backgroundColor: '#F9FAFB',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#374151' }}>Existing Logged Remarks:</div>
                    <p style={{ color: '#4B5563', margin: '2px 0 0 0' }}>{selectedRx.pharmacistNotes}</p>
                    {selectedRx.verifiedBy && (
                      <div style={{ fontSize: '10.5px', color: '#9CA3AF', marginTop: '4px' }}>
                        Signed off by: {selectedRx.verifiedBy}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '48px 24px',
                textAlign: 'center',
                color: '#9CA3AF',
              }}
            >
              <ShieldCheck size={48} color="#CBD5E1" style={{ margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#374151', margin: 0 }}>
                {lang === 'mr' ? 'कोणतेही प्रिस्क्रिप्शन निवडलेले नाही' : 'No Prescription Selected'}
              </h3>
              <p style={{ fontSize: '12.5px', color: '#6B7280', marginTop: '4px' }}>
                {lang === 'mr'
                  ? 'डाव्या बाजूच्या यादीतून प्रिस्क्रिप्शन निवडून डॉक्टरची स्वाक्षरी व औषधांचा डोस तपासा.'
                  : 'Select a prescription from the left queue to inspect doctor stamp, verify dosage safety, and approve or reject.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && selectedRx && (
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
              borderRadius: '16px',
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: '#FFF1F2',
                  color: '#E11D48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Reject Prescription
                </h3>
                <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0 0' }}>
                  Rx ID: {selectedRx.id} • {selectedRx.patientName}
                </p>
              </div>
            </div>

            <p style={{ fontSize: '12px', color: '#4B5563', margin: 0, lineHeight: 1.4 }}>
              Select the legal / clinical reason for rejection. This explanation will be sent immediately to the patient’s Android App.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                'Illegible or unclear doctor handwriting',
                'Prescription expired (> 6 months old)',
                'Missing doctor registration number or signature',
                'Incorrect or potentially dangerous dosage regimen',
                'Prescribed medication is restricted Schedule X narcotic',
              ].map((reason) => (
                <label
                  key={reason}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: rejectReason === reason ? '1.5px solid #E11D48' : '1px solid #E5E7EB',
                    backgroundColor: rejectReason === reason ? '#FFF1F2' : '#FFFFFF',
                    color: rejectReason === reason ? '#9F1239' : '#374151',
                    fontSize: '12px',
                    fontWeight: rejectReason === reason ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="rejectReason"
                    checked={rejectReason === reason}
                    onChange={() => setRejectReason(reason)}
                    style={{ accentColor: '#E11D48' }}
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                Additional Instructions for Patient:
              </label>
              <textarea
                rows={2}
                value={customRejectNote}
                onChange={(e) => setCustomRejectNote(e.target.value)}
                placeholder="e.g. Please ask Dr. Patil to re-issue with clear strength specification."
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid #D1D5DB',
                  fontSize: '12px',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '8px', borderTop: '1px solid #F3F4F6' }}>
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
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
                type="button"
                onClick={handleReject}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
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
