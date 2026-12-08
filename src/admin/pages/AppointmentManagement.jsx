import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Eye,
  CheckCircle,
  CheckCircle2,
  XCircle,
  Ban,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import RowActionsDropdown from '../components/RowActionsDropdown';
import { patchAppointmentAcrossStores } from '../../utils/appointmentSync';
import AdminTable from '../components/AdminTable';
import AdminStatusBadge from '../components/AdminStatusBadge';
import AdminModal from '../components/AdminModal';
import '../styles/adminPanel.css';

export default function AppointmentManagement() {
  const { appointments, updateAppointmentStatus } = useAdmin();

  const [activeTab, setActiveTab] = useState('all');
  const [openAptActionRow, setOpenAptActionRow] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState('cancel'); // 'confirm' | 'cancel' | 'reschedule'
  const [adminNote, setAdminNote] = useState('');
  const [notification, setNotification] = useState('');

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3500);
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredAppointments = useMemo(() => {
    return (appointments || []).filter((apt) => {
      const aptDate = apt.date || apt.appointmentDate || '';
      const aptStatus = (apt.status || 'Pending').toLowerCase();
      const consultType = (apt.type || apt.consultationType || 'in-person').toLowerCase();

      if (activeTab === 'all') return true;
      if (activeTab === 'today') return aptDate === todayStr;
      if (activeTab === 'upcoming') return aptDate >= todayStr && aptStatus !== 'completed' && aptStatus !== 'cancelled';
      if (activeTab === 'pending') return aptStatus === 'pending';
      if (activeTab === 'confirmed') return aptStatus === 'confirmed';
      if (activeTab === 'completed') return aptStatus === 'completed';
      if (activeTab === 'cancelled') return aptStatus === 'cancelled';
      if (activeTab === 'rejected') return aptStatus === 'rejected';
      if (activeTab === 'online') return consultType.includes('online') || consultType.includes('video') || consultType.includes('tele');
      if (activeTab === 'offline') return !consultType.includes('online') && !consultType.includes('video');
      return true;
    });
  }, [appointments, activeTab, todayStr]);

  const handleOpenDetails = (apt) => {
    setSelectedAppointment(apt);
    setDetailsModalOpen(true);
  };

  const handleOpenAction = (apt, type) => {
    setSelectedAppointment(apt);
    setActionType(type);
    setAdminNote('');
    setActionModalOpen(true);
  };

  const handleExecuteAction = () => {
    if (!selectedAppointment) return;
    const newStatus = actionType === 'confirm' ? 'Confirmed' : actionType === 'cancel' ? 'Cancelled' : 'Rescheduled';
    const note = adminNote || 'Updated via Super Admin coordination.';
    updateAppointmentStatus(selectedAppointment.id, newStatus, note);
    patchAppointmentAcrossStores(selectedAppointment.id, { status: newStatus, adminNote: note });
    showToast(`Appointment ${selectedAppointment.id} updated to ${newStatus}.`);
    setActionModalOpen(false);
  };

  const columns = [
    {
      header: 'Appointment ID',
      key: 'id',
      render: (row) => (
        <span style={{ fontWeight: '600', color: '#0D47A1' }}>
          {row.id}
        </span>
      ),
    },
    {
      header: 'Patient Name',
      key: 'patientName',
      render: (row) => (
        <div>
          <div style={{ fontWeight: '600', color: '#0F172A' }}>{row.patientName}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.patientPhone || row.phone || '+91 98220 00111'}</div>
        </div>
      ),
    },
    {
      header: 'Doctor Name',
      key: 'doctorName',
      render: (row) => {
        const docName = row.doctorName || 'Medical Specialist';
        return (
          <div style={{ fontWeight: '500', color: '#0F172A' }}>
            {docName.startsWith('Dr.') ? docName : `Dr. ${docName}`}
          </div>
        );
      },
    },
    {
      header: 'Hospital Name',
      key: 'hospitalName',
      render: (row) => row.hospitalName || 'INOCARE Central Pavilion',
    },
    {
      header: 'Appointment Date',
      key: 'date',
      render: (row) => row.date || row.appointmentDate || 'Today',
    },
    {
      header: 'Appointment Status',
      key: 'status',
      render: (row) => <AdminStatusBadge status={row.status || 'Confirmed'} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => {
        const statusLower = (row.status || '').toLowerCase();
        const items = [
          {
            label: 'View',
            icon: Eye,
            color: '#1D4ED8',
            hoverBg: '#EFF6FF',
            onClick: () => handleOpenDetails(row),
          },
          ...(statusLower === 'pending' || statusLower === 'upcoming'
            ? [
                {
                  label: 'Confirm',
                  icon: CheckCircle,
                  color: '#059669',
                  hoverBg: '#ECFDF5',
                  onClick: () => handleOpenAction(row, 'confirm'),
                },
              ]
            : []),
          ...(statusLower !== 'completed' && statusLower !== 'cancelled' && statusLower !== 'rejected'
            ? [
                {
                  label: 'Mark Completed',
                  icon: CheckCircle2,
                  color: '#0284C7',
                  hoverBg: '#F0F9FF',
                  onClick: () => {
                    updateAppointmentStatus(row.id, 'Completed', 'Marked completed via Super Admin.');
                    patchAppointmentAcrossStores(row.id, { status: 'Completed' });
                    showToast(`Appointment ${row.id} marked as Completed.`);
                  },
                },
              ]
            : []),
          ...(statusLower !== 'rejected' && statusLower !== 'completed'
            ? [
                {
                  label: 'Reject',
                  icon: XCircle,
                  color: '#D97706',
                  hoverBg: '#FFFBEB',
                  onClick: () => {
                    updateAppointmentStatus(row.id, 'Rejected', 'Rejected via Super Admin coordination.');
                    patchAppointmentAcrossStores(row.id, { status: 'Rejected' });
                    showToast(`Appointment ${row.id} marked as Rejected.`);
                  },
                },
              ]
            : []),
          ...(statusLower !== 'cancelled' && statusLower !== 'completed'
            ? [
                {
                  label: 'Cancel',
                  icon: Ban,
                  color: '#DC2626',
                  hoverBg: '#FEF2F2',
                  dividerBefore: true,
                  onClick: () => handleOpenAction(row, 'cancel'),
                },
              ]
            : []),
        ];

        return (
          <RowActionsDropdown
            rowId={row.id}
            activeMenu={openAptActionRow}
            setActiveMenu={setOpenAptActionRow}
            items={items}
          />
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Title */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <Calendar size={24} color="#0D47A1" />
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
            Appointment Desk & Booking Operations
          </h1>
        </div>
        <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
          Monitor specialist consultations, handle patient rescheduling requests, and oversee clinical slots.
        </p>
      </div>

      {notification && (
        <div style={{ padding: '10px 16px', backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #DCFCE7', borderRadius: '8px', fontSize: '13px', fontWeight: '500' }}>
          ✓ {notification}
        </div>
      )}

      {/* Tabs */}
      <div className="ap-tabs-bar">
        {[
          { key: 'all', label: `All Appointments (${(appointments || []).length})` },
          { key: 'pending', label: 'Pending Appointments' },
          { key: 'confirmed', label: 'Confirmed' },
          { key: 'completed', label: 'Completed' },
          { key: 'rejected', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`ap-tab-item ${activeTab === tab.key ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <AdminTable
        columns={columns}
        data={filteredAppointments}
        searchPlaceholder="Search appointments by patient, doctor, hospital, or ID..."
        emptyTitle="No Appointments Scheduled"
        emptyMessage="No consultation bookings found for the selected tab."
      />

      {/* 1. Appointment Details Modal */}
      <AdminModal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title="Consultation Appointment Details"
        subtitle={selectedAppointment?.id}
        maxWidth="600px"
        footerActions={
          <button onClick={() => setDetailsModalOpen(false)} className="ap-btn ap-btn-primary">
            Close
          </button>
        }
      >
        {selectedAppointment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13.5px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Patient Name</div>
                <div style={{ fontWeight: '600', color: '#0F172A' }}>{selectedAppointment.patientName}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Consulting Doctor</div>
                <div style={{ fontWeight: '600', color: '#0D47A1' }}>
                  {(selectedAppointment.doctorName || '').startsWith('Dr.') ? selectedAppointment.doctorName : `Dr. ${selectedAppointment.doctorName}`}
                </div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Date & Slot</div>
                <div style={{ fontWeight: '500' }}>{selectedAppointment.date || selectedAppointment.appointmentDate} at {selectedAppointment.time || selectedAppointment.timeSlot}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Consultation Type</div>
                <div style={{ fontWeight: '500' }}>{selectedAppointment.type || 'In-Person Consultation'}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Hospital Pavilion</div>
                <div style={{ fontWeight: '500' }}>{selectedAppointment.hospitalName || 'INOCARE Central Pavilion'}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Consultation Fee</div>
                <div style={{ fontWeight: '600', color: '#16A34A' }}>
                  ₹{selectedAppointment.fee !== undefined && selectedAppointment.fee !== null ? String(selectedAppointment.fee).replace('$', '').replace('₹', '') : 500}
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
              <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '4px' }}>Chief Complaint / Symptoms</div>
              <div style={{ fontWeight: '500', color: '#334155' }}>
                {selectedAppointment.symptoms || 'Routine follow-up / general specialist consultation requested by patient.'}
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px', color: '#64748B' }}>
              <strong>🔒 Governance Note:</strong> As a Super Administrator, you coordinate appointment logistics, slot availability, and patient complaints. Clinical consults and diagnoses must be conducted and closed by the consulting doctor.
            </div>
          </div>
        )}
      </AdminModal>

      {/* 2. Action (Confirm/Cancel/Reschedule) Modal */}
      <AdminModal
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        title="Coordinate Appointment Status"
        subtitle={selectedAppointment?.id}
        maxWidth="480px"
        footerActions={
          <>
            <button onClick={() => setActionModalOpen(false)} className="ap-btn ap-btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleExecuteAction}
              className={`ap-btn ${actionType === 'confirm' ? 'ap-btn-primary' : 'ap-btn-danger'}`}
            >
              {actionType === 'confirm' ? 'Confirm Appointment' : 'Confirm Status Change'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '13px', color: '#334155' }}>
            Are you sure you want to {actionType === 'confirm' ? 'confirm' : 'cancel'} this appointment for <strong>{selectedAppointment?.patientName}</strong> with{' '}
            <strong>
              {(selectedAppointment?.doctorName || '').startsWith('Dr.')
                ? selectedAppointment?.doctorName
                : `Dr. ${selectedAppointment?.doctorName}`}
            </strong>?
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
              Administrative Coordination Note
            </label>
            <textarea
              rows={3}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="e.g. Patient requested cancellation 24h prior due to personal emergency..."
              className="ap-textarea"
            />
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
