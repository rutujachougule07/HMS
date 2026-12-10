import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Calendar,
  Clock,
  Plus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building2,
  Video,
  Eye,
  Trash2,
  RefreshCw,
} from 'lucide-react';

export default function Appointments() {
  const { appointments, cancelAppointment, rescheduleAppointment } = useData();
  const { onOpenBooking } = useOutletContext();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [rescheduleData, setRescheduleData] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');

  const filtered = appointments.filter((apt) => {
    const statusLower = String(apt.status || '').toLowerCase();
    const matchesTab =
      activeTab === 'All'
        ? true
        : activeTab === 'Upcoming'
        ? ['upcoming', 'confirmed', 'pending', 'rescheduled'].includes(statusLower)
        : statusLower === activeTab.toLowerCase();
    const matchesSearch =
      apt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.doctorSpecialty.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleOpenReschedule = (apt) => {
    setRescheduleData(apt);
    setNewDate(apt.date);
    setNewSlot(apt.time);
  };

  const handleConfirmReschedule = (e) => {
    e.preventDefault();
    if (rescheduleData && newDate && newSlot) {
      rescheduleAppointment(rescheduleData.id, newDate, newSlot);
      setRescheduleData(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
            {t.apptMgmtTitle || 'Appointments Management'}
          </h1>
          <p style={{ fontSize: '14px', color: '#64748B' }}>
            {t.apptMgmtSubtitle || 'View, schedule, and manage all your hospital visits and video teleconsultations.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenBooking()}
          className="btn btn-primary"
          style={{ gap: '8px' }}
        >
          <Plus size={18} /> {t.bookNewVisit || 'Book New Appointment'}
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { id: 'All', label: t.tabAllStatus || 'All' },
            { id: 'Upcoming', label: t.tabUpcomingStatus || 'Upcoming' },
            { id: 'Completed', label: t.tabCompletedStatus || 'Completed' },
            { id: 'Cancelled', label: t.tabCancelledStatus || 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                backgroundColor: activeTab === tab.id ? '#0D47A1' : '#F1F5F9',
                color: activeTab === tab.id ? '#FFFFFF' : '#475569',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '240px' }}>
          <Search size={16} color="#94A3B8" />
          <input
            type="text"
            placeholder={t.searchApptPlaceholder || 'Search by doctor or specialty...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ padding: '8px 12px', fontSize: '13px' }}
          />
        </div>
      </div>

      {/* Appointments List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ padding: '60px 20px', textAlign: 'center', color: '#64748B' }}>
            <Calendar size={48} color="#CBD5E1" style={{ margin: '0 auto 12px auto' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B' }}>No Appointments Found</h3>
            <p style={{ fontSize: '13px', marginTop: '4px' }}>
              No appointments matching your current tab filter or search query.
            </p>
          </div>
        ) : (
          filtered.map((apt) => (
            <div
              key={apt.id}
              className="card"
              style={{
                padding: '20px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                <img
                  src={apt.doctorImage}
                  alt={apt.doctorName}
                  style={{ width: '60px', height: '60px', borderRadius: '14px', objectFit: 'cover' }}
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1E293B' }}>
                      {apt.doctorName}
                    </h3>
                    <span
                      className={`badge ${
                        apt.status === 'Confirmed' || apt.status === 'Completed'
                          ? 'badge-green'
                          : apt.status === 'Upcoming' || apt.status === 'Pending' || apt.status === 'Rescheduled'
                          ? 'badge-blue'
                          : 'badge-danger'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0D47A1', marginTop: '2px' }}>
                    {apt.doctorSpecialty}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      fontSize: '13px',
                      color: '#64748B',
                      marginTop: '6px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={14} color="#0D47A1" /> {apt.date}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} color="#43A047" /> {apt.time}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {apt.type.includes('Video') ? (
                        <Video size={14} color="#00BFA5" />
                      ) : (
                        <Building2 size={14} color="#0D47A1" />
                      )}
                      {apt.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {['Upcoming', 'Confirmed', 'Pending', 'Rescheduled'].includes(apt.status) && (
                  <>
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleOpenReschedule(apt)}
                      style={{ gap: '6px' }}
                    >
                      <RefreshCw size={13} /> Reschedule
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => cancelAppointment(apt.id)}
                      style={{ color: '#EF4444', gap: '4px' }}
                      title="Cancel Appointment"
                    >
                      <Trash2 size={14} /> Cancel
                    </button>
                  </>
                )}
                <div style={{ textAlign: 'right', minWidth: '70px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#43A047' }}>{apt.fee}</div>
                  <div style={{ fontSize: '11px', color: '#94A3B8' }}>Consult Fee</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleData && (
        <div className="modal-overlay" onClick={() => setRescheduleData(null)}>
          <div className="modal-content" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>
                Reschedule Appointment
              </h3>
              <button
                onClick={() => setRescheduleData(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleConfirmReschedule}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <p style={{ fontSize: '14px', color: '#475569' }}>
                  Rescheduling consultation with <strong>{rescheduleData.doctorName}</strong>:
                </p>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">New Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setNewDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">New Time Slot *</label>
                  <select
                    className="form-input"
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    required
                  >
                    <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM</option>
                    <option value="10:30 AM - 11:00 AM">10:30 AM - 11:00 AM</option>
                    <option value="11:45 AM - 12:15 PM">11:45 AM - 12:15 PM</option>
                    <option value="02:00 PM - 02:30 PM">02:00 PM - 02:30 PM</option>
                    <option value="04:00 PM - 04:30 PM">04:00 PM - 04:30 PM</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setRescheduleData(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
