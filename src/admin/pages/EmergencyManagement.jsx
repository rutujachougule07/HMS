import React, { useState, useMemo } from 'react';
import {
  Ambulance,
  Eye,
  MapPin,
  Radio,
  Navigation,
  Plus,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import AdminTable from '../components/AdminTable';
import AdminStatusBadge from '../components/AdminStatusBadge';
import AdminModal from '../components/AdminModal';
import '../styles/adminPanel.css';

export default function EmergencyManagement() {
  const {
    emergencies,
    createEmergencyRequest,
    assignAmbulanceToEmergency,
    updateEmergencyStatus,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState('all');
  const [selectedEmergency, setSelectedEmergency] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);

  // New request form
  const [newRequest, setNewRequest] = useState({
    patientName: '',
    patientPhone: '+91 98',
    location: '',
    emergencyType: 'Cardiac Arrest / Acute Chest Pain',
    assignedHospital: 'INOCARE Central Medical Pavilion',
  });

  const [selectedAmbId, setSelectedAmbId] = useState('');
  const [notification, setNotification] = useState('');

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3500);
  };

  const filteredEmergencies = useMemo(() => {
    return (emergencies || []).filter((emg) => {
      const status = (emg.status || emg.emergencyStatus || 'Active').toLowerCase();

      if (activeTab === 'all') return true;
      if (activeTab === 'new') return status === 'new' || status === 'active';
      if (activeTab === 'active') return status === 'active' || status === 'assigned' || status === 'on route';
      if (activeTab === 'assigned') return status === 'assigned' || status === 'on route';
      if (activeTab === 'ongoing') return status === 'on route' || status === 'active';
      if (activeTab === 'completed') return status === 'completed';
      if (activeTab === 'cancelled') return status === 'cancelled';
      return true;
    });
  }, [emergencies, activeTab]);

  const handleOpenDetails = (emg) => {
    setSelectedEmergency(emg);
    setDetailsModalOpen(true);
  };

  const handleOpenAssign = (emg) => {
    setSelectedEmergency(emg);
    setSelectedAmbId('');
    setAssignModalOpen(true);
  };

  const handleOpenTracking = (emg) => {
    setSelectedEmergency(emg);
    setTrackingModalOpen(true);
  };

  const handleConfirmAssignment = () => {
    if (!selectedEmergency) return;
    assignAmbulanceToEmergency(selectedEmergency.id, selectedAmbId || 'amb-101');
    showToast(`Ambulance successfully dispatched to ${selectedEmergency.patientName}.`);
    setAssignModalOpen(false);
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (!newRequest.patientName.trim() || !newRequest.location.trim()) return;
    createEmergencyRequest(newRequest);
    showToast('Emergency SOS alert registered and broadcast to dispatch.');
    setCreateModalOpen(false);
    setNewRequest({
      patientName: '',
      patientPhone: '+91 98',
      location: '',
      emergencyType: 'Cardiac Arrest / Acute Chest Pain',
      assignedHospital: 'INOCARE Central Medical Pavilion',
    });
  };

  const handleCompleteEmergency = (emg) => {
    updateEmergencyStatus(emg.id, 'Completed');
    showToast(`Emergency request ${emg.id} marked as Completed.`);
  };

  const columns = [
    {
      header: 'Emergency ID',
      key: 'id',
      render: (row) => (
        <span style={{ fontWeight: '700', color: '#DC2626' }}>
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
          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.emergencyType || 'Medical Emergency'}</div>
        </div>
      ),
    },
    {
      header: 'Contact Number',
      key: 'contactNumber',
      render: (row) => row.contactNumber || row.patientPhone || 'N/A',
    },
    {
      header: 'Patient Location',
      key: 'location',
      render: (row) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#334155' }}>
          <MapPin size={13} color="#DC2626" /> {row.location || row.patientLocation || 'Pune'}
        </span>
      ),
    },
    {
      header: 'Ambulance No.',
      key: 'ambulanceNumber',
      render: (row) => (
        <span style={{ fontWeight: '600', color: row.ambulanceNumber ? '#0D47A1' : '#94A3B8' }}>
          {row.ambulanceNumber || 'Pending Assignment'}
        </span>
      ),
    },
    {
      header: 'Driver Name',
      key: 'driverName',
      render: (row) => row.driverName || 'Unassigned',
    },
    {
      header: 'Assigned Hospital',
      key: 'assignedHospital',
      render: (row) => row.assignedHospital || 'INOCARE Central Pavilion',
    },
    {
      header: 'Request Time',
      key: 'requestTime',
      render: (row) => row.requestTime || 'Just now',
    },
    {
      header: 'Emergency Status',
      key: 'emergencyStatus',
      render: (row) => <AdminStatusBadge status={row.emergencyStatus || row.status || 'Active'} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button onClick={() => handleOpenDetails(row)} className="ap-btn ap-btn-secondary ap-btn-sm" title="View Details">
            <Eye size={14} /> View
          </button>
          <button onClick={() => handleOpenTracking(row)} className="ap-btn ap-btn-outline-primary ap-btn-sm" title="Track Live Location">
            <Navigation size={14} /> Track
          </button>
          {row.status !== 'Completed' && (
            <button onClick={() => handleOpenAssign(row)} className="ap-btn ap-btn-primary ap-btn-sm" title="Assign Ambulance">
              Assign
            </button>
          )}
          {row.status !== 'Completed' && (
            <button onClick={() => handleCompleteEmergency(row)} className="ap-btn ap-btn-success ap-btn-sm" title="Mark Completed">
              Done
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Ambulance size={22} color="#DC2626" />
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0F172A' }}>
              8. Emergency & Trauma Coordination Desk
            </h2>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
            Monitor emergency ambulance requests, authorized GPS telemetry, and coordinate with Emergency Operators.
          </p>
        </div>

        <button onClick={() => setCreateModalOpen(true)} className="ap-btn ap-btn-danger">
          <Plus size={16} /> Log Emergency SOS Request
        </button>
      </div>

      {notification && (
        <div style={{ padding: '10px 16px', backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #DCFCE7', borderRadius: '8px', fontSize: '13px', fontWeight: '500' }}>
          ✓ {notification}
        </div>
      )}

      {/* Tabs */}
      <div className="ap-tabs-bar">
        {[
          { key: 'all', label: `All Emergencies (${(emergencies || []).length})` },
          { key: 'active', label: 'Active Requests' },
          { key: 'assigned', label: 'Assigned Ambulances' },
          { key: 'ongoing', label: 'Ongoing Transit' },
          { key: 'completed', label: 'Completed' },
          { key: 'cancelled', label: 'Cancelled' },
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
        data={filteredEmergencies}
        searchPlaceholder="Search by patient, ambulance number, driver, or location..."
        emptyTitle="No Active Emergencies"
        emptyMessage="All emergency requests have been resolved or no SOS alerts are currently active."
      />

      {/* 1. View Details Modal */}
      <AdminModal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title="Emergency Case Telemetry"
        subtitle={selectedEmergency?.id}
        maxWidth="600px"
        footerActions={
          <button onClick={() => setDetailsModalOpen(false)} className="ap-btn ap-btn-primary">
            Close
          </button>
        }
      >
        {selectedEmergency && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13.5px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Caller / Patient</div>
                <div style={{ fontWeight: '600', color: '#0F172A' }}>{selectedEmergency.patientName}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Emergency Status</div>
                <div style={{ marginTop: '3px' }}><AdminStatusBadge status={selectedEmergency.emergencyStatus || selectedEmergency.status} /></div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Contact Hotline</div>
                <div style={{ fontWeight: '600' }}>{selectedEmergency.contactNumber || selectedEmergency.patientPhone}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Condition Triage</div>
                <div style={{ fontWeight: '600', color: '#DC2626' }}>{selectedEmergency.emergencyType}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Dispatched Ambulance</div>
                <div style={{ fontWeight: '600' }}>{selectedEmergency.ambulanceNumber || 'Pending'}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '12px' }}>Assigned Driver</div>
                <div style={{ fontWeight: '500' }}>{selectedEmergency.driverName || 'Unassigned'}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
              <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '4px' }}>Incident Location Coordinates</div>
              <div style={{ fontWeight: '500' }}>{selectedEmergency.location || selectedEmergency.patientLocation}</div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
              <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '4px' }}>Destination Hospital Trauma Center</div>
              <div style={{ fontWeight: '600', color: '#0D47A1' }}>{selectedEmergency.assignedHospital}</div>
            </div>
          </div>
        )}
      </AdminModal>

      {/* 2. Assign Ambulance Modal */}
      <AdminModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Coordinate Ambulance Dispatch"
        subtitle={selectedEmergency?.id}
        maxWidth="500px"
        footerActions={
          <>
            <button onClick={() => setAssignModalOpen(false)} className="ap-btn ap-btn-secondary">
              Cancel
            </button>
            <button onClick={handleConfirmAssignment} className="ap-btn ap-btn-danger">
              Confirm & Dispatch
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '13px', color: '#334155' }}>
            Select an available Advanced Life Support (ALS) or Basic Life Support (BLS) vehicle to assign to this patient incident:
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
              Select Vehicle
            </label>
            <select
              value={selectedAmbId}
              onChange={(e) => setSelectedAmbId(e.target.value)}
              className="ap-select"
            >
              <option value="amb-101">MH-12-EM-9921 (ALS Critical Care Unit - Driver: Ramesh Shinde)</option>
              <option value="amb-102">MH-12-EM-8842 (Cardiac Mobile ICU - Driver: Santosh Mane)</option>
              <option value="amb-103">MH-12-EM-7714 (Standard Trauma BLS - Driver: Vijay Pawar)</option>
            </select>
          </div>
        </div>
      </AdminModal>

      {/* 3. Live Location Tracking Modal */}
      <AdminModal
        isOpen={trackingModalOpen}
        onClose={() => setTrackingModalOpen(false)}
        title="Authorized Live Ambulance Tracking"
        subtitle={selectedEmergency?.id}
        maxWidth="600px"
        footerActions={
          <button onClick={() => setTrackingModalOpen(false)} className="ap-btn ap-btn-primary">
            Close Telemetry
          </button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              height: '240px',
              backgroundColor: '#0F172A',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Radio size={48} color="#38BDF8" style={{ marginBottom: '12px', animation: 'pulse 1.5s infinite' }} />
            <div style={{ fontSize: '14px', fontWeight: '700' }}>GPS Telemetry Active</div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>
              En route to: {selectedEmergency?.location || selectedEmergency?.patientLocation || 'Pune Center'}
            </div>
            <div style={{ position: 'absolute', bottom: '12px', left: '16px', fontSize: '11px', color: '#10B981' }}>
              ● Speed: 54 km/h • ETA: 8 Minutes
            </div>
          </div>
        </div>
      </AdminModal>

      {/* 4. Create New SOS Request Modal */}
      <AdminModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Log Emergency SOS Request"
        subtitle="Hotline Call-in / Direct Emergency Protocol"
        maxWidth="500px"
        footerActions={
          <>
            <button onClick={() => setCreateModalOpen(false)} className="ap-btn ap-btn-secondary">
              Cancel
            </button>
            <button onClick={handleCreateRequest} className="ap-btn ap-btn-danger">
              Broadcast SOS Request
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateRequest} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
              Patient / Caller Name
            </label>
            <input
              type="text"
              required
              value={newRequest.patientName}
              onChange={(e) => setNewRequest({ ...newRequest, patientName: e.target.value })}
              placeholder="e.g. Anand Deshmukh"
              className="ap-input"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
              Caller Phone Number
            </label>
            <input
              type="text"
              required
              value={newRequest.patientPhone}
              onChange={(e) => setNewRequest({ ...newRequest, patientPhone: e.target.value })}
              className="ap-input"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
              Incident Location Landmark / Address
            </label>
            <input
              type="text"
              required
              value={newRequest.location}
              onChange={(e) => setNewRequest({ ...newRequest, location: e.target.value })}
              placeholder="e.g. FC Road, Near Goodluck Cafe, Pune"
              className="ap-input"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
              Triage Condition
            </label>
            <select
              value={newRequest.emergencyType}
              onChange={(e) => setNewRequest({ ...newRequest, emergencyType: e.target.value })}
              className="ap-select"
            >
              <option value="Cardiac Arrest / Acute Chest Pain">Cardiac Arrest / Acute Chest Pain</option>
              <option value="Road Traffic Accident / Trauma">Road Traffic Accident / Trauma</option>
              <option value="Severe Respiratory Distress">Severe Respiratory Distress</option>
              <option value="Stroke / Neurological Paralysis">Stroke / Neurological Paralysis</option>
            </select>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
