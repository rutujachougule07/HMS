import React, { useState } from 'react';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  CalendarClock,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Save,
  Sparkles,
  Coffee,
  AlertCircle,
  Check,
} from 'lucide-react';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function ScheduleManagement() {
  const { schedule, setSchedule, generateSlots, currentDoctor } = useDoctor();
  const { lang } = useLanguage();

  const [workingDays, setWorkingDays] = useState(schedule.workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [startTime, setStartTime] = useState(schedule.startTime || '10:00');
  const [endTime, setEndTime] = useState(schedule.endTime || '14:00');
  const [slotDuration, setSlotDuration] = useState(schedule.slotDuration || 30);
  const [breakStart, setBreakStart] = useState(schedule.breakStart || '12:30');
  const [breakEnd, setBreakEnd] = useState(schedule.breakEnd || '13:00');
  const [leaves, setLeaves] = useState(schedule.leaves || ['2026-12-10', '2026-12-11']);
  const [newLeaveDate, setNewLeaveDate] = useState('');
  const [previewDate, setPreviewDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const toggleDay = (day) => {
    if (workingDays.includes(day)) {
      setWorkingDays(workingDays.filter((d) => d !== day));
    } else {
      setWorkingDays([...workingDays, day]);
    }
  };

  const handleAddLeave = (e) => {
    e.preventDefault();
    if (!newLeaveDate) return;
    if (!leaves.includes(newLeaveDate)) {
      setLeaves([...leaves, newLeaveDate]);
    }
    setNewLeaveDate('');
  };

  const handleRemoveLeave = (dateToRemove) => {
    setLeaves(leaves.filter((d) => d !== dateToRemove));
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    const updated = {
      ...schedule,
      workingDays,
      startTime,
      endTime,
      slotDuration: Number(slotDuration),
      breakStart,
      breakEnd,
      leaves,
    };
    setSchedule(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Generate live preview slots for selected previewDate
  const previewSlotsData = generateSlots(previewDate);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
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
            <CalendarClock size={13} color="#0B646B" />
            <span>CLINICAL TIMETABLE &amp; SLOTS ENGINE</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Schedule &amp; Time Slot Management
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            Configure your active consulting days, OPD hours, and slot durations. System automatically generates available slots in the Patient Booking App in real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveSchedule}
          style={{
            padding: '11px 24px',
            borderRadius: '999px',
            backgroundColor: '#0B646B',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(11, 100, 107, 0.3)',
            transition: 'all 0.15s ease',
            zIndex: 2,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#074E54')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B646B')}
        >
          <Save size={16} />
          <span>Save &amp; Publish Schedule</span>
        </button>
      </div>

      {saveSuccess && (
        <div
          style={{
            padding: '14px 20px',
            borderRadius: '14px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13.5px',
            fontWeight: 750,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>Schedule updated successfully! Available time slots in Patient App have been recalculated.</span>
        </div>
      )}

      {/* Main Two-Column Configuration */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
        {/* Left Column: Form Controls (7 cols) */}
        <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 1. Working Days Toggle (Mon to Sun) */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0' }}>
              1. Available Consulting Days
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 16px 0' }}>
              Select the days you are available at {currentDoctor?.hospital || 'the hospital'}. Days left unselected will be shown as "Unavailable".
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
              {ALL_DAYS.map((day) => {
                const isSelected = workingDays.includes(day);

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: isSelected ? '1.5px solid #0B646B' : '1px solid #CBD5E1',
                      backgroundColor: isSelected ? '#F0FAFA' : '#F8FAFC',
                      color: isSelected ? '#0B646B' : '#64748B',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: isSelected ? 800 : 600 }}>{day}</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: isSelected ? '#0B646B' : '#94A3B8' }}>
                      {isSelected ? 'Available' : 'Unavailable'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Consulting Hours & Slot Duration */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #CFEBEE', boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 16px 0' }}>
              2. OPD Hours &amp; Slot Duration
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  OPD Start Time
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#0F172A',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '6px' }}>
                  OPD End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#0F172A',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Slot Duration Selector (15 / 30 / 45 min) */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 750, color: '#334155', marginBottom: '8px' }}>
                Consultation Slot Duration (per patient)
              </label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {[15, 30, 45].map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setSlotDuration(dur)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '10px',
                      border: slotDuration === dur ? '2px solid #0B646B' : '1px solid #CBD5E1',
                      backgroundColor: slotDuration === dur ? '#F0FAFA' : '#FFFFFF',
                      color: slotDuration === dur ? '#0B646B' : '#475569',
                      fontSize: '13px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {dur} Minutes
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Break Time (Lunch / Rest) */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Coffee size={18} color="#D97706" />
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                3. Break Time (Lunch / Ward Rounds)
              </h3>
            </div>
            <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 16px 0' }}>
              No appointments will be generated during this window.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '6px' }}>
                  Break Starts At
                </label>
                <input
                  type="time"
                  value={breakStart}
                  onChange={(e) => setBreakStart(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '6px' }}>
                  Break Ends At
                </label>
                <input
                  type="time"
                  value={breakEnd}
                  onChange={(e) => setBreakEnd(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>

          {/* 4. Leave & Holiday Management */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0' }}>
              4. Leave &amp; Holiday Management
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 16px 0' }}>
              Add planned leaves or medical conference dates. Slots will be blocked automatically.
            </p>

            <form onSubmit={handleAddLeave} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <input
                type="date"
                value={newLeaveDate}
                onChange={(e) => setNewLeaveDate(e.target.value)}
                style={{ padding: '9px 14px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', fontWeight: 600, flex: 1 }}
              />
              <button
                type="submit"
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  backgroundColor: '#075960',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '12.5px',
                  fontWeight: 750,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Plus size={15} />
                <span>Add Leave Date</span>
              </button>
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {leaves.map((lDate) => (
                <div
                  key={lDate}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#DC2626',
                    fontSize: '12px',
                    fontWeight: 750,
                  }}
                >
                  <Calendar size={13} />
                  <span>{lDate} (Leave)</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveLeave(lDate)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#DC2626', padding: '0 0 0 4px' }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Generated Slots Preview (5 cols) */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              padding: '24px',
              border: '1.5px solid #CFEBEE',
              boxShadow: '0 4px 16px rgba(7, 89, 96, 0.04)',
              position: 'sticky',
              top: '90px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Sparkles size={16} color="#0B646B" />
              <h3 style={{ fontSize: '16px', fontWeight: 850, color: '#0F172A', margin: 0 }}>
                Live Time Slots Preview
              </h3>
            </div>
            <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 16px 0' }}>
              This displays how patients see your slots on the Patient App.
            </p>

            {/* Date Picker for Preview */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 750, color: '#64748B', marginBottom: '5px' }}>
                Select Preview Date
              </label>
              <input
                type="date"
                value={previewDate}
                onChange={(e) => setPreviewDate(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13px', fontWeight: 700, boxSizing: 'border-box' }}
              />
            </div>

            {/* Status summary */}
            {!previewSlotsData.isWorkingDay ? (
              <div
                style={{
                  padding: '20px',
                  borderRadius: '14px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  textAlign: 'center',
                  color: '#DC2626',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                <AlertCircle size={24} style={{ margin: '0 auto 8px auto', display: 'block' }} />
                <span>{previewSlotsData.reason}</span>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 700, marginBottom: '10px' }}>
                  <span style={{ color: '#0F172A' }}>{previewSlotsData.dayName} Generated Slots</span>
                  <span style={{ color: '#0B646B' }}>
                    {previewSlotsData.slots.filter((s) => !s.isBooked).length} Available
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '420px', overflowY: 'auto' }}>
                  {previewSlotsData.slots.map((slot, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '12px',
                        backgroundColor: slot.isBooked ? '#F0FAFA' : '#FFFFFF',
                        border: slot.isBooked ? '1.5px solid #B5E4E7' : '1px solid #CFEBEE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: slot.isBooked ? '#0B646B' : '#94A3B8',
                          }}
                        />
                        <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>
                          {slot.time}
                        </span>
                      </div>

                      {slot.isBooked ? (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: '#D1FAE5',
                            color: '#065F46',
                          }}
                        >
                          Booked by {slot.bookedPatient}
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 750,
                            color: '#10B981',
                          }}
                        >
                          Open Available Slot
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
