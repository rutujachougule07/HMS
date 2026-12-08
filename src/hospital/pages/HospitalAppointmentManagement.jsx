import React, { useState, useMemo } from 'react';
import {
  CalendarClock,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  Stethoscope,
  IndianRupee,
  RefreshCw,
  AlertCircle,
  X,
  FileCheck,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { normalizeDoctorName } from '../../utils/appointmentSync';

export default function HospitalAppointmentManagement() {
  const {
    appointments,
    patients,
    doctors,
    hospitalDoctors,
    addAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
    cancelAppointment,
  } = useHospital();

  const scopedDoctors = hospitalDoctors || doctors || [];

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState('ALL');

  // Modal states
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [reschedulingAppt, setReschedulingAppt] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    patientId: '',
    patientName: '',
    doctorId: '',
    doctorName: '',
    department: 'Cardiology',
    appointmentDate: new Date().toISOString().split('T')[0],
    timeSlot: '10:00 AM',
    type: 'In-Person Consultation',
    fee: 800,
    symptoms: '',
  });

  const filteredAppointments = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return (appointments || []).filter((appt) => {
      const matchesSearch =
        !q ||
        appt.patientName?.toLowerCase().includes(q) ||
        appt.doctorName?.toLowerCase().includes(q) ||
        appt.id?.toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'ALL' || appt.status === statusFilter;
      const matchesDoc =
        selectedDoctorFilter === 'ALL' ||
        appt.doctorName === selectedDoctorFilter ||
        normalizeDoctorName(appt.doctorName) === normalizeDoctorName(selectedDoctorFilter);

      return matchesSearch && matchesStatus && matchesDoc;
    });
  }, [appointments, searchTerm, statusFilter, selectedDoctorFilter]);

  const handlePatientSelect = (e) => {
    const pId = e.target.value;
    const pat = patients.find((p) => p.id === pId);
    if (pat) {
      setBookingForm((prev) => ({
        ...prev,
        patientId: pat.id,
        patientName: pat.fullName,
      }));
    } else {
      setBookingForm((prev) => ({
        ...prev,
        patientId: '',
        patientName: '',
      }));
    }
  };

  const handleDoctorSelect = (e) => {
    const dId = e.target.value;
    const doc = scopedDoctors.find((d) => d.id === dId);
    if (doc) {
      setBookingForm((prev) => ({
        ...prev,
        doctorId: doc.id,
        doctorName: doc.name,
        department: doc.specialty || doc.specialization || 'General Medicine',
        fee: Number(doc.consultationFee || doc.fee || 500),
      }));
    }
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!bookingForm.patientName || !bookingForm.doctorName) {
      alert('Please select both Patient and Doctor');
      return;
    }
    addAppointment({
      ...bookingForm,
      status: 'Confirmed',
      paymentStatus: 'Pending',
    });
    setIsBookModalOpen(false);
    setBookingForm({
      patientId: '',
      patientName: '',
      doctorId: '',
      doctorName: '',
      department: 'Cardiology',
      appointmentDate: new Date().toISOString().split('T')[0],
      timeSlot: '10:00 AM',
      type: 'In-Person Consultation',
      fee: 800,
      symptoms: '',
    });
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!newDate || !newTime) {
      alert('Please select new Date and Time');
      return;
    }
    rescheduleAppointment(reschedulingAppt.id, newDate, newTime);
    setReschedulingAppt(null);
    setNewDate('');
    setNewTime('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <CalendarClock size={22} />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: '700',
                color: '#0F172A',
                letterSpacing: '-0.02em',
              }}
            >
              Appointment Management
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Manage clinical consultation slots, doctor schedules, confirmations and patient queues
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsBookModalOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#00684A',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
          }}
        >
          <Plus size={18} /> Book New Appointment
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          backgroundColor: '#FFFFFF',
          padding: '14px 18px',
          borderRadius: '14px',
          border: '1px solid #E2E8F0',
        }}
      >
        <div style={{ position: 'relative', minWidth: '260px', flex: '1' }}>
          <Search
            size={18}
            color="#94A3B8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search appointment by patient name, doctor, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 38px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <select
            value={selectedDoctorFilter}
            onChange={(e) => setSelectedDoctorFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              outline: 'none',
            }}
          >
            <option value="ALL">All Doctors ({scopedDoctors.length})</option>
            {scopedDoctors.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name} ({d.specialty || d.specialization || 'General'})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              outline: 'none',
            }}
          >
            <option value="ALL">All Status</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Rescheduled">Rescheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Appointment Data Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Appt ID & Date</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Patient Details</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Assigned Doctor</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Type & Fee</th>
              <th style={{ padding: '14px 18px', fontWeight: '700' }}>Status</th>
              <th style={{ padding: '14px 18px', fontWeight: '700', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                  No appointments found matching current filters.
                </td>
              </tr>
            ) : (
              filteredAppointments.map((appt) => {
                const isConfirmed = appt.status === 'Confirmed';
                const isUpcoming = appt.status === 'Upcoming' || appt.status === 'Rescheduled';
                const isCompleted = appt.status === 'Completed';
                const isCancelled = appt.status === 'Cancelled';

                const statusColor = isCompleted
                  ? { bg: '#D1FAE5', text: '#004D34', border: '#6EE7B7' }
                  : isConfirmed
                  ? { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0' }
                  : isUpcoming
                  ? { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' }
                  : isCancelled
                  ? { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' }
                  : { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A' };

                return (
                  <tr
                    key={appt.id}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '700', color: '#007A52' }}>{appt.id}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        <Calendar size={13} /> {appt.appointmentDate}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', fontWeight: '600' }}>
                        <Clock size={13} /> {appt.timeSlot}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '600', color: '#0F172A' }}>{appt.patientName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                        ID: {appt.patientId || 'Walk-in'}
                      </div>
                      {appt.symptoms && (
                        <div style={{ fontSize: '11px', color: '#64748B', fontStyle: 'italic', marginTop: '2px' }}>
                          Note: {appt.symptoms}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Stethoscope size={14} color="#007A52" />
                        <span style={{ fontWeight: '600', color: '#0F172A' }}>{appt.doctorName}</span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                        {appt.department}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                        {appt.type || 'In-Person Consultation'}
                      </div>
                      <div style={{ fontWeight: '700', color: '#0F172A', marginTop: '2px' }}>
                        ₹{appt.fee || 800}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: '700',
                          backgroundColor: statusColor.bg,
                          color: statusColor.text,
                          border: `1px solid ${statusColor.border}`,
                        }}
                      >
                        {appt.status}
                      </span>
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        {appt.status !== 'Completed' && appt.status !== 'Cancelled' && (
                          <>
                            <button
                              onClick={() => updateAppointmentStatus(appt.id, 'Completed')}
                              title="Mark Completed"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                border: '1px solid #A7F3D0',
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                              }}
                            >
                              <CheckCircle2 size={13} /> Complete
                            </button>

                            <button
                              onClick={() => {
                                setReschedulingAppt(appt);
                                setNewDate(appt.appointmentDate);
                                setNewTime(appt.timeSlot);
                              }}
                              title="Reschedule"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: '#FFFFFF',
                                color: '#334155',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                              }}
                            >
                              <RefreshCw size={13} /> Reschedule
                            </button>

                            <button
                              onClick={() => cancelAppointment(appt.id)}
                              title="Cancel Appointment"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '6px 8px',
                                borderRadius: '6px',
                                border: '1px solid #FCA5A5',
                                backgroundColor: '#FEF2F2',
                                color: '#DC2626',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                              }}
                            >
                              <XCircle size={13} />
                            </button>
                          </>
                        )}

                        {appt.status === 'Completed' && (
                          <span style={{ fontSize: '11px', color: '#059669', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <FileCheck size={14} /> Consultation Completed
                          </span>
                        )}

                        {appt.status === 'Cancelled' && (
                          <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '600' }}>
                            Cancelled
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* BOOK APPOINTMENT MODAL */}
      {isBookModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '560px',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0F172A' }}>
                Book Clinical Appointment
              </h2>
              <button
                onClick={() => setIsBookModalOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Select Registered Patient *
                </label>
                <select
                  value={bookingForm.patientId}
                  onChange={handlePatientSelect}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                >
                  <option value="">-- Choose Existing Patient or Type Name below --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} - {p.fullName} ({p.gender}, {p.age} yrs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter patient full name"
                  value={bookingForm.patientName}
                  onChange={(e) => setBookingForm({ ...bookingForm, patientName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Consulting Doctor *
                  </label>
                  <select
                    required
                    value={bookingForm.doctorId}
                    onChange={handleDoctorSelect}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  >
                    <option value="">-- Select Doctor --</option>
                    {scopedDoctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.specialty || d.specialization || 'General'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Department
                  </label>
                  <input
                    type="text"
                    disabled
                    value={bookingForm.department}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Appointment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.appointmentDate}
                    onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                    Time Slot *
                  </label>
                  <select
                    value={bookingForm.timeSlot}
                    onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  Symptoms / Reason for Visit
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Chest discomfort, follow-up on hypertension..."
                  value={bookingForm.symptoms}
                  onChange={(e) => setBookingForm({ ...bookingForm, symptoms: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F1F5F9',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#00684A',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {reschedulingAppt && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '440px',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0F172A' }}>
                Reschedule Appointment
              </h2>
              <button
                onClick={() => setReschedulingAppt(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#475569' }}>
              Patient: <strong>{reschedulingAppt.patientName}</strong> with <strong>{reschedulingAppt.doctorName}</strong>
            </p>

            <form onSubmit={handleRescheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  New Date *
                </label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                  New Time Slot *
                </label>
                <select
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="06:00 PM">06:00 PM</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setReschedulingAppt(null)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F1F5F9',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#00684A',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Save New Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
