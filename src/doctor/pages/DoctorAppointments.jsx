import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Calendar,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CalendarCheck2,
  Stethoscope,
  Filter,
  Search,
  Phone,
  Video,
  Building2,
  RefreshCw,
  X,
  Sparkles,
} from 'lucide-react';

export default function DoctorAppointments() {
  const {
    appointments,
    acceptAppointment,
    rejectAppointment,
    rescheduleAppointment,
    generateSlots,
  } = useDoctor();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'
  const [searchTerm, setSearchTerm] = useState('');
  const [rescheduleModal, setRescheduleModal] = useState({ isOpen: false, appointment: null });
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [rejectModal, setRejectModal] = useState({ isOpen: false, appointment: null, reason: '' });
  const [actionNotice, setActionNotice] = useState('');

  const showNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4000);
  };

  // Filter appointments
  const filteredAppointments = appointments.filter((apt) => {
    // Status filter
    if (activeTab === 'pending' && apt.status !== 'Pending' && apt.status !== 'Upcoming') return false;
    if (activeTab === 'confirmed' && apt.status !== 'Confirmed') return false;
    if (activeTab === 'completed' && apt.status !== 'Completed') return false;
    if (activeTab === 'cancelled' && apt.status !== 'Cancelled' && apt.status !== 'Rejected') return false;

    // Search filter
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = apt.patientName?.toLowerCase().includes(q);
      const matchId = apt.patientId?.toLowerCase().includes(q);
      const matchReason = apt.reason?.toLowerCase().includes(q);
      return matchName || matchId || matchReason;
    }
    return true;
  });

  const pendingCount = appointments.filter((a) => a.status === 'Pending' || a.status === 'Upcoming').length;
  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;

  const handleAcceptRequest = (apt) => {
    acceptAppointment(apt.id);
    showNotice(`Appointment confirmed & notification sent to ${apt.patientName || 'patient'}.`);
  };

  const handleConfirmReschedule = (e) => {
    e.preventDefault();
    if (!rescheduleModal.appointment || !newDate || !newTime) return;
    const patientName = rescheduleModal.appointment.patientName || 'patient';
    rescheduleAppointment(rescheduleModal.appointment.id, newDate, newTime);
    setRescheduleModal({ isOpen: false, appointment: null });
    showNotice(`Appointment rescheduled & confirmation notification sent to ${patientName}.`);
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!rejectModal.appointment) return;
    const patientName = rejectModal.appointment.patientName || 'patient';
    rejectAppointment(rejectModal.appointment.id, rejectModal.reason || 'Doctor unavailable at this slot');
    setRejectModal({ isOpen: false, appointment: null, reason: '' });
    showNotice(`Appointment cancelled & patient ${patientName} has been notified.`);
  };

  const availableSlotsForNewDate = newDate ? generateSlots(newDate).slots.filter((s) => !s.isBooked) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner (Matching Doctor Dashboard Hero Style) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3FBFB 0%, #E2F5F6 40%, #B5E4E7 80%, #A3DFE3 100%)',
          borderRadius: '24px',
          padding: '24px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
          border: '1.5px solid #B5E4E7',
          boxShadow: '0 8px 25px rgba(11, 100, 107, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Luminous Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '35%',
            width: '450px',
            height: '160%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.3) 0%, rgba(11, 100, 107, 0) 70%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <div style={{ zIndex: 2, maxWidth: '680px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(11, 100, 107, 0.25)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              fontSize: '11px',
              fontWeight: 750,
              color: '#0B646B',
              marginBottom: '10px',
            }}
          >
            <CalendarCheck2 size={13} color="#0B646B" />
            <span>APPOINTMENT CONTROL CONSOLE</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Appointment Requests &amp; Schedule Management
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            Manage upcoming patient visits, review appointment requests, accept/reject slots, and initiate clinical consultations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', zIndex: 2 }}>
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            style={{
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: pendingCount > 0 ? '#FEF3C7' : '#FFFFFF',
              border: pendingCount > 0 ? '1.5px solid #FCD34D' : '1.5px solid rgba(11, 100, 107, 0.3)',
              color: pendingCount > 0 ? '#92400E' : '#0B646B',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
          >
            <AlertCircle size={15} color={pendingCount > 0 ? '#D97706' : '#0B646B'} />
            <span>{pendingCount} Pending Requests</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs and Search Bar */}
      {actionNotice && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '14px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: 750,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={17} color="#059669" />
          <span>{actionNotice}</span>
        </div>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        {/* Tabs */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px',
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #CFEBEE',
            boxShadow: '0 2px 10px rgba(7, 89, 96, 0.03)',
          }}
        >
          {[
            { id: 'all', label: `All (${appointments.length})` },
            { id: 'pending', label: `Pending Requests (${pendingCount})`, badge: pendingCount > 0 },
            { id: 'confirmed', label: `Confirmed (${confirmedCount})` },
            { id: 'completed', label: `Completed (${completedCount})` },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: isActive ? '#0B646B' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#475569',
                  fontSize: '12.5px',
                  fontWeight: isActive ? 800 : 600,
                  cursor: 'pointer',
                  boxShadow: isActive ? '0 2px 8px rgba(11, 100, 107, 0.3)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
          <input
            type="text"
            placeholder="Search patient, ID, or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 36px',
              borderRadius: '12px',
              border: '1.5px solid #CBD5E1',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Appointment Cards List */}
      {filteredAppointments.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            padding: '48px',
            textAlign: 'center',
            border: '1.5px solid #E2E8F0',
            color: '#94A3B8',
          }}
        >
          <CalendarCheck2 size={36} style={{ margin: '0 auto 12px auto', display: 'block', opacity: 0.5 }} />
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#334155' }}>No appointments match this filter.</div>
          <div style={{ fontSize: '12.5px', marginTop: '4px' }}>Try switching tabs or clearing your search term.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredAppointments.map((apt) => {
            const isPending = apt.status === 'Pending' || apt.status === 'Upcoming';
            const isConfirmed = apt.status === 'Confirmed';
            const isCompleted = apt.status === 'Completed';
            const isCancelled = apt.status === 'Cancelled' || apt.status === 'Rejected';

            return (
              <div
                key={apt.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '20px',
                  padding: '22px 24px',
                  border: isPending ? '1.5px solid #FCD34D' : '1.5px solid #CFEBEE',
                  boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '18px',
                  transition: 'all 0.2s ease',
                }}
              >
                {/* Left: Patient Avatar & Details */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '16px',
                      backgroundColor: isPending ? '#FEF3C7' : isCompleted ? '#DCFCE7' : '#F0FAFA',
                      color: isPending ? '#B45309' : isCompleted ? '#15803D' : '#0B646B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {apt.patientName?.charAt(0) || 'P'}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A' }}>
                        {apt.patientName}
                      </span>
                      <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                        {apt.patientId} • {apt.patientAge} Y, {apt.patientGender}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          backgroundColor:
                            apt.status === 'Completed'
                              ? '#DCFCE7'
                              : apt.status === 'Confirmed'
                              ? '#D8EFF0'
                              : apt.status === 'Pending'
                              ? '#FEF3C7'
                              : '#FEE2E2',
                          color:
                            apt.status === 'Completed'
                              ? '#15803D'
                              : apt.status === 'Confirmed'
                              ? '#0B646B'
                              : apt.status === 'Pending'
                              ? '#B45309'
                              : '#DC2626',
                        }}
                      >
                        {apt.status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12.5px', color: '#475569', flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, color: '#0B646B' }}>
                        <Calendar size={13} />
                        {apt.date}
                      </span>
                      <span>•</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, color: '#075960' }}>
                        <Clock size={13} />
                        {apt.timeSlot || apt.time}
                      </span>
                      <span>•</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        {apt.type?.includes('Video') ? <Video size={13} color="#7C3AED" /> : <Building2 size={13} color="#0B646B" />}
                        <span>{apt.type} ({apt.room})</span>
                      </span>
                    </div>

                    {apt.reason && (
                      <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '6px' }}>
                        <strong>Reason:</strong> {apt.reason}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  {/* PENDING ACTIONS: Accept / Reject */}
                  {isPending && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(apt)}
                        style={{
                          padding: '9px 18px',
                          borderRadius: '999px',
                          backgroundColor: '#0B646B',
                          color: '#FFFFFF',
                          border: 'none',
                          fontSize: '13px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 4px 12px rgba(11, 100, 107, 0.25)',
                        }}
                      >
                        <CheckCircle2 size={15} />
                        <span>Accept Request</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRejectModal({ isOpen: true, appointment: apt, reason: '' })}
                        style={{
                          padding: '9px 14px',
                          borderRadius: '999px',
                          backgroundColor: '#FEE2E2',
                          color: '#DC2626',
                          border: '1px solid #FECACA',
                          fontSize: '13px',
                          fontWeight: 750,
                          cursor: 'pointer',
                        }}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {/* CONFIRMED ACTIONS: Start Consultation / Reschedule / Cancel */}
                  {isConfirmed && (
                    <>
                      <button
                        type="button"
                        onClick={() => navigate('/doctor/consultations', { state: { startWithAppointment: apt } })}
                        style={{
                          padding: '9px 20px',
                          borderRadius: '999px',
                          background: 'linear-gradient(135deg, #0B646B 0%, #095B62 100%)',
                          color: '#FFFFFF',
                          border: 'none',
                          fontSize: '13px',
                          fontWeight: 850,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 4px 14px rgba(11, 100, 107, 0.25)',
                        }}
                      >
                        <Stethoscope size={15} />
                        <span>Start Consultation</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleModal({ isOpen: true, appointment: apt });
                          setNewDate(apt.date);
                        }}
                        style={{
                          padding: '9px 16px',
                          borderRadius: '999px',
                          backgroundColor: '#F8FAFC',
                          color: '#334155',
                          border: '1px solid #CBD5E1',
                          fontSize: '12.5px',
                          fontWeight: 750,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <RefreshCw size={13} />
                        <span>Reschedule</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRejectModal({ isOpen: true, appointment: apt, reason: 'Patient cancelled request' })}
                        style={{
                          padding: '9px 12px',
                          borderRadius: '11px',
                          backgroundColor: '#FFFFFF',
                          color: '#64748B',
                          border: '1px solid #E2E8F0',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {/* COMPLETED ACTIONS: View Medical History */}
                  {isCompleted && (
                    <button
                      type="button"
                      onClick={() => navigate('/doctor/medical-history', { state: { selectedPatientId: apt.patientId } })}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '11px',
                        backgroundColor: '#F0FDF4',
                        color: '#065F46',
                        border: '1px solid #A7F3D0',
                        fontSize: '12.5px',
                        fontWeight: 750,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <CheckCircle2 size={14} color="#059669" />
                      <span>View Consultation Record</span>
                    </button>
                  )}

                  {isCancelled && (
                    <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 600, padding: '6px 10px', borderRadius: '8px', backgroundColor: '#FEF2F2' }}>
                      Slot Freed
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModal.isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', maxWidth: '480px', width: '100%', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                Reschedule Appointment
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleModal({ isOpen: false, appointment: null })}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmReschedule} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                  Select New Date
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                  Select Available Time Slot
                </label>
                {availableSlotsForNewDate.length === 0 ? (
                  <div style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#FEF2F2', color: '#DC2626', fontSize: '12px' }}>
                    No slots available or non-OPD day. Please pick another date.
                  </div>
                ) : (
                  <select
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    required
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    <option value="">-- Choose Slot --</option>
                    {availableSlotsForNewDate.map((s) => (
                      <option key={s.time} value={s.time}>
                        {s.time} (Available)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setRescheduleModal({ isOpen: false, appointment: null })}
                  style={{ padding: '8px 16px', borderRadius: '8px', backgroundColor: '#F1F5F9', border: 'none', color: '#475569', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTime}
                  style={{ padding: '8px 18px', borderRadius: '8px', backgroundColor: '#059669', border: 'none', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}
                >
                  Confirm Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject / Cancel Confirmation Modal */}
      {rejectModal.isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', maxWidth: '440px', width: '100%', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 850, color: '#DC2626', margin: '0 0 10px 0' }}>
              Decline Appointment Request
            </h3>
            <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5, margin: '0 0 14px 0' }}>
              Declining this appointment will immediately notify {rejectModal.appointment?.patientName} and make the time slot available for other patients.
            </p>

            <form onSubmit={handleConfirmReject} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                  Reason for Cancellation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Emergency surgery, Doctor away"
                  value={rejectModal.reason}
                  onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setRejectModal({ isOpen: false, appointment: null, reason: '' })}
                  style={{ padding: '8px 16px', borderRadius: '8px', backgroundColor: '#F1F5F9', border: 'none', color: '#475569', fontWeight: 700, cursor: 'pointer' }}
                >
                  Go Back
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '8px', backgroundColor: '#DC2626', border: 'none', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}
                >
                  Decline &amp; Free Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
