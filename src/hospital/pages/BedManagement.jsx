import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bed,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  DoorOpen,
  Edit,
  Trash2,
  Eye,
  Building2,
  Activity,
  Layers,
  Wrench,
  Check,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import DataTable from '../../admin/components/DataTable';
import AdminModal from '../../admin/components/AdminModal';
import ConfirmDialog from '../../admin/components/ConfirmDialog';

export default function BedManagement() {
  const {
    beds,
    addBed,
    updateBed,
    deleteBed,
    updateBedStatus,
    patients,
  } = useHospital();

  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Status Filter: 'ALL' | 'Available' | 'Occupied' | 'Reserved' | 'Under Maintenance'
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [wardFilter, setWardFilter] = useState('ALL');

  // Modals
  const [addBedModalOpen, setAddBedModalOpen] = useState(false);
  const [newBedForm, setNewBedForm] = useState({
    wardName: 'General Medical Ward (Male)',
    roomNumber: 'Ward 501',
    bedNumber: 'Bed G5',
    bedType: 'General',
    bedStatus: 'Available',
    dailyRate: 120.0,
    notes: '',
  });

  const [statusModal, setStatusModal] = useState({ open: false, bed: null, newStatus: 'Available', notes: '' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, bed: null });

  // Filtered beds
  const filteredBeds = useMemo(() => {
    return beds.filter((b) => {
      const matchStatus = statusFilter === 'ALL' || b.bedStatus === statusFilter;
      const matchWard = wardFilter === 'ALL' || b.wardName === wardFilter;
      return matchStatus && matchWard;
    });
  }, [beds, statusFilter, wardFilter]);

  // Unique wards
  const uniqueWards = useMemo(() => {
    return Array.from(new Set(beds.map((b) => b.wardName)));
  }, [beds]);

  // Handle Add Bed
  const handleSaveAddBed = (e) => {
    e.preventDefault();
    const created = addBed(newBedForm);
    showToast(`Bed ${created.id} added to ${created.wardName} successfully.`);
    setAddBedModalOpen(false);
    setNewBedForm({
      wardName: 'General Medical Ward (Male)',
      roomNumber: 'Ward 501',
      bedNumber: 'Bed G5',
      bedType: 'General',
      bedStatus: 'Available',
      dailyRate: 120.0,
      notes: '',
    });
  };

  // Handle Update Bed Status
  const handleConfirmStatusChange = (e) => {
    e.preventDefault();
    if (!statusModal.bed) return;
    updateBedStatus(statusModal.bed.id, statusModal.newStatus, statusModal.notes);
    showToast(`Bed ${statusModal.bed.id} status updated to "${statusModal.newStatus}".`);
    setStatusModal({ open: false, bed: null, newStatus: 'Available', notes: '' });
  };

  // Handle Delete Bed
  const handleConfirmDelete = () => {
    if (!deleteDialog.bed) return;
    try {
      deleteBed(deleteDialog.bed.id);
      showToast(`Bed ${deleteDialog.bed.id} removed from hospital inventory.`);
      setDeleteDialog({ open: false, bed: null });
    } catch (err) {
      showToast(err.message || 'Cannot delete occupied bed.');
    }
  };

  // Columns for Bed Master Table
  const columns = [
    {
      header: 'Bed ID',
      accessor: 'id',
      sortable: true,
      minWidth: '110px',
      render: (val) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 800, color: '#007A52', fontSize: '13px', whiteSpace: 'nowrap' }}>
          {val}
        </span>
      ),
    },
    {
      header: 'Ward Name & Location',
      accessor: 'wardName',
      sortable: true,
      minWidth: '160px',
      render: (val, row) => (
        <div>
          <strong style={{ color: '#0F172A', fontSize: '13px', whiteSpace: 'nowrap' }}>{val}</strong>
          <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>
            {row.roomNumber} • <strong>{row.bedNumber}</strong>
          </div>
        </div>
      ),
    },
    {
      header: 'Bed Type',
      accessor: 'bedType',
      sortable: true,
      minWidth: '130px',
      render: (val) => {
        let bg = '#F1F5F9';
        let color = '#334155';
        if (val === 'ICU') {
          bg = '#FEE2E2';
          color = '#DC2626';
        } else if (val === 'Emergency') {
          bg = '#FEF3C7';
          color = '#D97706';
        } else if (val === 'Private') {
          bg = '#ECFDF5';
          color = '#065F46';
        }
        return (
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 800,
              backgroundColor: bg,
              color,
              whiteSpace: 'nowrap',
            }}
          >
            {val}
          </span>
        );
      },
    },
    {
      header: 'Daily Tariff Rate',
      accessor: 'dailyRate',
      sortable: true,
      minWidth: '130px',
      render: (val) => (
        <strong style={{ color: '#059669', fontSize: '13px', whiteSpace: 'nowrap' }}>₹{val || 150}/day</strong>
      ),
    },
    {
      header: 'Current Bed Status',
      accessor: 'bedStatus',
      sortable: true,
      minWidth: '130px',
      render: (val, row) => {
        let bg = '#ECFDF5';
        let color = '#065F46';
        let border = '#A7F3D0';
        let dot = '#059669';
        if (val === 'Occupied') {
          bg = '#D1FAE5';
          color = '#004D34';
          border = '#6EE7B7';
          dot = '#007A52';
        } else if (val === 'Under Maintenance') {
          bg = '#FEF2F2';
          color = '#DC2626';
          border = '#FECACA';
          dot = '#DC2626';
        } else if (val === 'Reserved') {
          bg = '#FEF3C7';
          color = '#92400E';
          border = '#FDE68A';
          dot = '#D97706';
        }

        return (
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '11.5px',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                lineHeight: 1,
                backgroundColor: bg,
                color,
                border: `1px solid ${border}`,
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: dot,
                  flexShrink: 0,
                }}
              />
              <span>{val}</span>
            </span>
            {row.assignedPatientName && (
              <div style={{ fontSize: '11px', color: '#0F172A', fontWeight: 600, marginTop: '4px', whiteSpace: 'nowrap' }}>
                Occupant: {row.assignedPatientName}
              </div>
            )}
            {row.notes && !row.assignedPatientName && (
              <div style={{ fontSize: '10px', color: '#64748B', marginTop: '2px' }}>
                {row.notes}
              </div>
            )}
          </div>
        );
      },
    },
  ];

  // Actions
  const actions = [
    {
      label: 'Update Status',
      tooltip: 'Change Bed Status (Available / Maintenance / Reserved)',
      icon: Edit,
      color: '#007A52',
      onClick: (b) => setStatusModal({ open: true, bed: b, newStatus: b.bedStatus, notes: b.notes || '' }),
    },
    {
      label: 'Assign to Inpatient',
      tooltip: 'Assign Vacant Bed in Admission Management',
      icon: DoorOpen,
      color: '#059669',
      show: (b) => b.bedStatus === 'Available',
      onClick: () => navigate('/hospital/admissions'),
    },
    {
      label: 'Delete Bed',
      tooltip: 'Delete Bed (Vacant Only)',
      icon: Trash2,
      type: 'delete',
      show: (b) => b.bedStatus !== 'Occupied',
      onClick: (b) => setDeleteDialog({ open: true, bed: b }),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={16} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#0F172A', margin: 0 }}>
            7. Bed Management
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Live ward occupancy matrix, bed allocations, sanitary maintenance locks, and daily tariff rates
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddBedModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
            color: '#FFFFFF',
            border: 'none',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
          }}
        >
          <Plus size={16} /> + Add Hospital Bed
        </button>
      </div>

      {/* Visual Ward Bed Matrix Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '14px',
        }}
      >
        {uniqueWards.map((w) => {
          const wBeds = beds.filter((b) => b.wardName === w);
          const vac = wBeds.filter((b) => b.bedStatus === 'Available').length;
          const occ = wBeds.filter((b) => b.bedStatus === 'Occupied').length;
          const maint = wBeds.filter((b) => b.bedStatus === 'Under Maintenance').length;

          return (
            <div
              key={w}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                padding: '16px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '13px', color: '#0F172A' }}>{w}</strong>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: vac > 0 ? '#059669' : '#DC2626',
                    backgroundColor: vac > 0 ? '#ECFDF5' : '#FEF2F2',
                    padding: '2px 8px',
                    borderRadius: '10px',
                  }}
                >
                  {vac} Vacant
                </span>
              </div>

              {/* Visual Bed Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
                {wBeds.map((b) => {
                  let pillBg = '#ECFDF5';
                  let pillColor = '#065F46';
                  let pillBorder = '#A7F3D0';
                  if (b.bedStatus === 'Occupied') {
                    pillBg = '#D1FAE5';
                    pillColor = '#004D34';
                    pillBorder = '#6EE7B7';
                  } else if (b.bedStatus === 'Under Maintenance') {
                    pillBg = '#FEF2F2';
                    pillColor = '#DC2626';
                    pillBorder = '#FECACA';
                  } else if (b.bedStatus === 'Reserved') {
                    pillBg = '#FEF3C7';
                    pillColor = '#92400E';
                    pillBorder = '#FDE68A';
                  }

                  return (
                    <div
                      key={b.id}
                      onClick={() => setStatusModal({ open: true, bed: b, newStatus: b.bedStatus, notes: b.notes || '' })}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        backgroundColor: pillBg,
                        color: pillColor,
                        border: `1px solid ${pillBorder}`,
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                      }}
                      title={`${b.id} (${b.bedStatus}) - Click to update status`}
                    >
                      <Bed size={10} />
                      <span>{b.bedNumber.replace('Bed ', '')}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs & DataTable */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['ALL', 'Available', 'Occupied', 'Reserved', 'Under Maintenance'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: 'none',
              backgroundColor: statusFilter === st ? '#007A52' : '#F1F5F9',
              color: statusFilter === st ? '#FFFFFF' : '#475569',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {st === 'ALL' ? `All Beds (${beds.length})` : `${st} (${beds.filter((b) => b.bedStatus === st).length})`}
          </button>
        ))}
      </div>

      <DataTable
        title="Hospital Master Bed Registry"
        subtitle={`Showing ${filteredBeds.length} hospital beds`}
        columns={columns}
        data={filteredBeds}
        actions={actions}
        searchPlaceholder="Search by bed ID, ward name, room, or patient name..."
        actionDropdown={true}
      />

      {/* ============================================================== */}
      {/* MODAL: ADD NEW BED (Section 8 Requirement)                     */}
      {/* ============================================================== */}
      {addBedModalOpen && (
        <AdminModal
          isOpen={addBedModalOpen}
          onClose={() => setAddBedModalOpen(false)}
          title="Add New Hospital Bed"
          subtitle="Configure ward placement, room, bed category, and daily tariff"
          maxWidth="560px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setAddBedModalOpen(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAddBed}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#00684A',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Save Hospital Bed
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveAddBed} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Ward Name *
              </label>
              <select
                value={newBedForm.wardName}
                onChange={(e) => setNewBedForm({ ...newBedForm, wardName: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                {uniqueWards.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
                <option value="Cardiology Post-ICU Ward">Cardiology Post-ICU Ward</option>
                <option value="Pediatric NICU/PICU Suite">Pediatric NICU/PICU Suite</option>
                <option value="Day Care Dialysis Ward">Day Care Dialysis Ward</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Room Number *
                </label>
                <input
                  type="text"
                  required
                  value={newBedForm.roomNumber}
                  onChange={(e) => setNewBedForm({ ...newBedForm, roomNumber: e.target.value })}
                  placeholder="e.g. Room 204"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Bed Number / Label *
                </label>
                <input
                  type="text"
                  required
                  value={newBedForm.bedNumber}
                  onChange={(e) => setNewBedForm({ ...newBedForm, bedNumber: e.target.value })}
                  placeholder="e.g. Bed 4"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Bed Type Category *
                </label>
                <select
                  value={newBedForm.bedType}
                  onChange={(e) => setNewBedForm({ ...newBedForm, bedType: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="General">General Ward</option>
                  <option value="Semi-Private">Semi-Private Room</option>
                  <option value="Private">Private Suite</option>
                  <option value="ICU">ICU / Critical Care</option>
                  <option value="Emergency">Emergency Trauma Bay</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Daily Tariff Rate (₹ / Day) *
                </label>
                <input
                  type="number"
                  required
                  value={newBedForm.dailyRate}
                  onChange={(e) => setNewBedForm({ ...newBedForm, dailyRate: Number(e.target.value) })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Initial Bed Status
              </label>
              <select
                value={newBedForm.bedStatus}
                onChange={(e) => setNewBedForm({ ...newBedForm, bedStatus: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Under Maintenance">Under Maintenance</option>
              </select>
            </div>
          </form>
        </AdminModal>
      )}

      {/* ============================================================== */}
      {/* MODAL: UPDATE BED STATUS (Section 8 Requirement)              */}
      {/* ============================================================== */}
      {statusModal.open && statusModal.bed && (
        <AdminModal
          isOpen={statusModal.open}
          onClose={() => setStatusModal({ open: false, bed: null, newStatus: 'Available', notes: '' })}
          title={`Update Status: ${statusModal.bed.id}`}
          subtitle={`${statusModal.bed.wardName} (${statusModal.bed.roomNumber}, ${statusModal.bed.bedNumber})`}
          maxWidth="480px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setStatusModal({ open: false, bed: null, newStatus: 'Available', notes: '' })}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusChange}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#00684A',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Apply Status Change
              </button>
            </>
          }
        >
          <form onSubmit={handleConfirmStatusChange} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Select Bed Status *
              </label>
              <select
                value={statusModal.newStatus}
                onChange={(e) => setStatusModal({ ...statusModal, newStatus: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Available">Available (Ready for Admission)</option>
                <option value="Occupied">Occupied</option>
                <option value="Reserved">Reserved</option>
                <option value="Under Maintenance">Under Maintenance / Sanitization</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Notes / Justification
              </label>
              <input
                type="text"
                value={statusModal.notes}
                onChange={(e) => setStatusModal({ ...statusModal, notes: e.target.value })}
                placeholder="e.g. Cleaned & fumigated, oxygen port checked"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </form>
        </AdminModal>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, bed: null })}
        onConfirm={handleConfirmDelete}
        title="Delete Hospital Bed"
        message={`Are you sure you want to remove bed ${deleteDialog.bed?.id} from ${deleteDialog.bed?.wardName}? This action cannot be undone.`}
        confirmText="Delete Bed"
        confirmColor="#DC2626"
      />
    </div>
  );
}
