import React, { useState, useEffect } from 'react';
import { DOCTORS, getDepartmentByDoctor } from '../data/mockData';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { useDoctor } from '../doctor/context/DoctorContext';
import {
  X,
  Calendar,
  Clock,
  Video,
  Building2,
  User,
  Stethoscope,
  CheckCircle2,
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Sparkles,
} from 'lucide-react';

export default function AppointmentModal({
  isOpen,
  onClose,
  preselectedDoctorId = null,
  preselectedDepartment = null,
}) {
  const { bookAppointment } = useData();
  const { t } = useLanguage();
  const doctorCtx = useDoctor();

  const allDoctors = doctorCtx?.doctors && doctorCtx.doctors.length > 0 ? doctorCtx.doctors : DOCTORS;

  const [selectedDoctorId, setSelectedDoctorId] = useState(preselectedDoctorId || allDoctors[0]?.id || DOCTORS[0].id);
  const [currentDept, setCurrentDept] = useState(null);
  const [consultationType, setConsultationType] = useState('In-Person Consultation');
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Sync state when modal opens or preselected props change
  useEffect(() => {
    if (!isOpen) return;

    let targetDocId = preselectedDoctorId;
    let deptObj = null;

    if (preselectedDepartment) {
      if (typeof preselectedDepartment === 'object' && preselectedDepartment.name) {
        deptObj = preselectedDepartment;
      } else if (typeof preselectedDepartment === 'string') {
        deptObj = getDepartmentByDoctor(preselectedDepartment);
      }
    }

    if (deptObj) {
      if (!targetDocId && deptObj.doctorId) {
        targetDocId = deptObj.doctorId;
      }
    } else if (targetDocId) {
      deptObj = getDepartmentByDoctor(targetDocId);
    } else {
      targetDocId = allDoctors[0]?.id || DOCTORS[0].id;
      deptObj = getDepartmentByDoctor(targetDocId);
    }

    setSelectedDoctorId(targetDocId || allDoctors[0]?.id || DOCTORS[0].id);
    setCurrentDept(deptObj);
  }, [isOpen, preselectedDoctorId, preselectedDepartment, allDoctors]);

  const doctor = allDoctors.find((d) => d.id === selectedDoctorId) || allDoctors[0] || DOCTORS[0];

  // Dynamic slot generation preventing double booking
  const availableSlotsList = React.useMemo(() => {
    if (doctorCtx?.generateSlots) {
      const slotData = doctorCtx.generateSlots(date, doctor.id);
      if (slotData.isWorkingDay && slotData.slots) {
        return slotData.slots.filter((s) => !s.isBooked).map((s) => s.time);
      }
      return [];
    }
    return doctor?.availableSlots || [];
  }, [doctorCtx, date, doctor]);

  useEffect(() => {
    if (availableSlotsList.length > 0) {
      if (!availableSlotsList.includes(selectedSlot)) {
        setSelectedSlot(availableSlotsList[0]);
      }
    } else {
      setSelectedSlot('');
    }
  }, [availableSlotsList, selectedSlot]);

  const handleDoctorChange = (newDocId) => {
    setSelectedDoctorId(newDocId);
    const relatedDept = getDepartmentByDoctor(newDocId);
    if (relatedDept) {
      setCurrentDept(relatedDept);
    }
  };

  const renderDepartmentIcon = (dept) => {
    if (!dept) return <Stethoscope size={20} />;
    const id = dept.id || '';
    const iconName = dept.iconName || '';
    if (id === 'cardio' || iconName === 'HeartPulse') return <HeartPulse size={20} />;
    if (id === 'neuro' || iconName === 'Brain') return <Brain size={20} />;
    if (id === 'pediatric' || iconName === 'Baby') return <Baby size={20} />;
    if (id === 'ortho' || iconName === 'Bone') return <Bone size={20} />;
    if (id === 'derma' || iconName === 'Sparkles') return <Sparkles size={20} />;
    return <Stethoscope size={20} />;
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      let currentUser = null;
      try {
        const savedUser = sessionStorage.getItem('inocare_user');
        if (savedUser) currentUser = JSON.parse(savedUser);
      } catch {}

      const patientName = currentUser?.fullName || currentUser?.name || 'Registered Patient';
      const patientPhone = currentUser?.phone || '+91 98220 00111';
      const patientEmail = currentUser?.email || '';
      const patientUid = currentUser?.uid || '';
      const patientId = currentUser?.patientId || currentUser?.id || 'INO-PAT-1082';
      const hospitalName = doctor.hospitalName || doctor.hospital || 'INOCARE Central Pavilion';
      const fee = doctor.fee || doctor.consultationFee || '500';
      const reasonText = symptoms || `Routine consultation for ${currentDept ? currentDept.name : doctor.specialty}`;

      // 1. Patient App appointment entry
      const createdApt = bookAppointment({
        doctorId: doctor.id,
        doctorName: doctor.name,
        specialty: doctor.specialty,
        department: currentDept ? currentDept.name : doctor.specialty,
        patientId,
        patientName,
        patientEmail,
        patientPhone,
        hospitalName,
        fee,
        date,
        timeSlot: selectedSlot,
        type: consultationType,
        symptoms: reasonText,
        status: 'Pending',
      });

      // 2. Doctor Portal Sync (appears as Pending on Doctor Dashboard unless auto-approved)
      if (doctorCtx?.bookPatientAppointment) {
        doctorCtx.bookPatientAppointment({
          id: createdApt?.id,
          ...(patientUid || createdApt?.uid ? { uid: patientUid || createdApt?.uid, patientUid: patientUid || createdApt?.patientUid } : {}),
          doctorId: doctor.id,
          doctorName: doctor.name,
          doctorSpecialty: doctor.specialty,
          hospitalName,
          fee,
          patientName,
          patientEmail,
          patientPhone,
          patientId,
          date,
          time: selectedSlot,
          type: consultationType,
          reason: reasonText,
        });
      }

      setIsSubmitting(false);
      setBookingSuccess(true);
      setTimeout(() => {
        setBookingSuccess(false);
        onClose();
      }, 1500);
    }, 600);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '640px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: currentDept ? currentDept.bg || '#EBF3FF' : '#EBF3FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: currentDept ? currentDept.color || '#0D47A1' : '#0D47A1',
              }}
            >
              {currentDept ? renderDepartmentIcon(currentDept) : <Calendar size={20} />}
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
                {currentDept ? `${currentDept.name} — ${t.bookDoctorAppointment || 'Book Appointment'}` : (t.bookDoctorAppointment || 'Book Doctor Appointment')}
              </h3>
              <p style={{ fontSize: '13px', color: '#64748B' }}>
                {currentDept?.tagline || (t.heroSubtext ? t.heroSubtext.slice(0, 65) + '...' : 'Instant confirmed digital appointment with top specialists')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              color: '#94A3B8',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {bookingSuccess ? (
          <div style={{ padding: '48px 24px', textAlign: 'center' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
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
            <h4 style={{ fontSize: '20px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
              {t.bookingSuccessMsg || 'Appointment Confirmed!'}
            </h4>
            <p style={{ fontSize: '14px', color: '#64748B' }}>
              Your appointment with <strong>{doctor.name}</strong> ({currentDept ? currentDept.name : doctor.specialty}) on <strong>{date}</strong> at{' '}
              <strong>{selectedSlot}</strong> has been confirmed.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Department Info Card */}
              {currentDept && (
                <div
                  style={{
                    borderRadius: '16px',
                    padding: '16px 18px',
                    backgroundColor: currentDept.bg || '#F8FAFF',
                    border: `1.5px solid ${currentDept.color || '#0D47A1'}33`,
                    boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '12px',
                          backgroundColor: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: currentDept.color || '#0D47A1',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                          flexShrink: 0,
                        }}
                      >
                        {renderDepartmentIcon(currentDept)}
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.6px',
                            color: currentDept.color || '#0D47A1',
                          }}
                        >
                          {t.selectedDepartment || 'Selected Department'}
                        </div>
                        <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                          {currentDept.name}
                        </h4>
                      </div>
                    </div>

                    {currentDept.timing && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          backgroundColor: '#FFFFFF',
                          color: '#334155',
                          border: '1px solid #E2E8F0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <Clock size={12} color={currentDept.color || '#0D47A1'} />
                        {currentDept.timing}
                      </span>
                    )}
                  </div>

                  {currentDept.tagline && (
                    <div style={{ fontSize: '13px', color: '#475569', fontWeight: 500, lineHeight: 1.4 }}>
                      {currentDept.tagline}
                    </div>
                  )}

                  {/* Key Department Clinical Capabilities */}
                  {currentDept.features && currentDept.features.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
                      {currentDept.features.slice(0, 3).map((feat, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: '#FFFFFF',
                            color: '#334155',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            border: '1px solid #E2E8F0',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <CheckCircle2 size={12} color="#43A047" />
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Doctor Selection */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">{t.findDoctor || 'Select Specialist Doctor'}</label>
                <select
                  className="form-input"
                  value={selectedDoctorId}
                  onChange={(e) => handleDoctorChange(e.target.value)}
                >
                  {allDoctors.map((d) => {
                    const isDeptSpecialist =
                      currentDept &&
                      (d.id === currentDept.doctorId ||
                        (d.specialty || '').toLowerCase() === (currentDept.specialty || '').toLowerCase());
                    return (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.specialty} {isDeptSpecialist ? '★ (Department Specialist)' : ''} ({d.fee || '₹500'})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Doctor Quick Preview Card */}
              {doctor && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: '#F8FAFF',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    style={{ width: '48px', height: '48px', borderRadius: '10px', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: '#0D47A1' }}>{doctor.name}</div>
                    <div style={{ fontSize: '13px', color: '#64748B' }}>
                      {doctor.specialty} • {doctor.experience}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#43A047' }}>{doctor.fee}</div>
                    <div style={{ fontSize: '11px', color: '#94A3B8' }}>{t.doc_available || 'Fee'}</div>
                  </div>
                </div>
              )}

              {/* Consultation Mode */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">{t.consultationType || 'Consultation Mode'}</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setConsultationType('In-Person Consultation')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: consultationType === 'In-Person Consultation' ? '2px solid #0D47A1' : '1px solid #E2E8F0',
                      background: consultationType === 'In-Person Consultation' ? '#EBF3FF' : '#FFFFFF',
                      color: consultationType === 'In-Person Consultation' ? '#0D47A1' : '#64748B',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    <Building2 size={16} />
                    {t.inPersonConsultation || 'In-Person Hospital Visit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsultationType('Video Teleconsultation')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: consultationType === 'Video Teleconsultation' ? '2px solid #43A047' : '1px solid #E2E8F0',
                      background: consultationType === 'Video Teleconsultation' ? '#E8F5E9' : '#FFFFFF',
                      color: consultationType === 'Video Teleconsultation' ? '#43A047' : '#64748B',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    <Video size={16} />
                    {t.videoConsultation || 'Secure HD Video Call'}
                  </button>
                </div>
              </div>

              {/* Date & Time Slot */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">{t.selectDate || 'Preferred Date'}</label>
                  <input
                    type="date"
                    className="form-input"
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">{t.availableSlots || 'Select Available Slot'}</label>
                  <select
                    className="form-input"
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    required
                  >
                    {availableSlotsList.length > 0 ? (
                      availableSlotsList.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {t.noSlotsAvailable || 'No available slots on this date'}
                      </option>
                    )}
                  </select>
                </div>
              </div>

              {/* Reason / Symptoms */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">{t.symptomsLabel || 'Symptoms / Reason for Consultation (Optional)'}</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder={
                    currentDept
                      ? `${t.symptomsPlaceholder || 'Describe symptoms...'} (${currentDept.name})`
                      : (t.symptomsPlaceholder || 'e.g., Blood pressure checkup, mild chest tightness, routine follow-up...')
                  }
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
                {t.close || 'Cancel'}
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? (t.sendingMessage || 'Confirming...') : (t.confirmBooking || 'Confirm Appointment')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
