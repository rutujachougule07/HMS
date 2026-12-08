import React, { useState, useMemo } from 'react';
import {
  MessageSquare,
  Mail,
  Phone,
  Clock,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock3,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  Eye,
  Edit,
  Send,
  Building2,
  User,
  CheckCircle2,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import AdminStatCard from '../components/AdminStatCard';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function InquiryManagement() {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useAdmin();

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [responseNote, setResponseNote] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, inquiry: null });

  // Key stats
  const totalInquiries = inquiries.length;
  const newCount = inquiries.filter((i) => i.status === 'New').length;
  const inProgressCount = inquiries.filter((i) => i.status === 'In Progress').length;
  const resolvedCount = inquiries.filter((i) => i.status === 'Resolved').length;

  const handleOpenDetail = (inq) => {
    setSelectedInquiry(inq);
    setResponseNote(inq.responseNote || '');
    setDetailModalOpen(true);
  };

  const handleStatusChange = (newStatus) => {
    if (!selectedInquiry) return;
    updateInquiryStatus(selectedInquiry.id, newStatus, responseNote);
    setSelectedInquiry({ ...selectedInquiry, status: newStatus, responseNote });
  };

  const handleSaveNotes = () => {
    if (!selectedInquiry) return;
    updateInquiryStatus(selectedInquiry.id, selectedInquiry.status, responseNote);
    setSelectedInquiry({ ...selectedInquiry, responseNote });
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.inquiry) {
      deleteInquiry(deleteDialog.inquiry.id);
      if (selectedInquiry && selectedInquiry.id === deleteDialog.inquiry.id) {
        setDetailModalOpen(false);
      }
      setDeleteDialog({ open: false, inquiry: null });
    }
  };

  const columns = [
    {
      header: 'Inquiry ID & Date',
      accessor: 'id',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MessageSquare size={14} color="#0D47A1" />
            <span>{val}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '3px' }}>
            <Clock size={11} /> {row.submittedAt}
          </div>
        </div>
      ),
    },
    {
      header: 'Patient Contact',
      accessor: 'fullName',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: '#EFF6FF',
              color: '#0D47A1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            {val ? val.charAt(0) : 'P'}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#1E293B', fontSize: '14px' }}>{val}</div>
            <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span>{row.email}</span>
              <span>•</span>
              <span>{row.phone}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Department',
      accessor: 'departmentLabel',
      sortable: true,
      render: (val) => (
        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: '6px',
            backgroundColor: '#F1F5F9',
            color: '#334155',
            display: 'inline-block',
          }}
        >
          {val || 'General Inquiry'}
        </span>
      ),
    },
    {
      header: 'Message Preview',
      accessor: 'message',
      render: (val) => (
        <div
          style={{
            fontSize: '13px',
            color: '#475569',
            maxWidth: '300px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          title={val}
        >
          {val}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val) => {
        let type = 'info';
        if (val === 'New') type = 'warning';
        if (val === 'In Progress') type = 'primary';
        if (val === 'Resolved') type = 'success';
        return <StatusBadge status={val} type={type} />;
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
          Patient Inquiries & Messages
        </h2>
        <p style={{ fontSize: '14px', color: '#64748B' }}>
          Review, respond to, and manage patient inquiries submitted via the Contact Us and website inquiry forms.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
        }}
      >
        <AdminStatCard
          title="Total Inquiries"
          value={totalInquiries}
          subtitle="All received submissions"
          icon={MessageSquare}
          color="#0D47A1"
        />
        <AdminStatCard
          title="New / Unread"
          value={newCount}
          subtitle="Awaiting response"
          icon={AlertCircle}
          color="#F59E0B"
          badge={newCount > 0 ? `${newCount} Action Needed` : null}
        />
        <AdminStatCard
          title="In Progress"
          value={inProgressCount}
          subtitle="Under clinical review"
          icon={Clock3}
          color="#1565C0"
        />
        <AdminStatCard
          title="Resolved"
          value={resolvedCount}
          subtitle="Addressed by medical desk"
          icon={CheckCircle}
          color="#10B981"
        />
      </div>

      {/* Main Table */}
      <DataTable
        title="Direct Patient Inquiries"
        subtitle="Live inquiries and messages submitted by patients via the Contact Us page"
        actionDropdown={true}
        columns={columns}
        data={inquiries}
        actions={[
          {
            label: 'Seen',
            tooltip: 'View Full Message & Patient Details (माहिती पाहणे)',
            type: 'view',
            icon: Eye,
            onClick: handleOpenDetail,
          },
          {
            label: 'Update',
            tooltip: 'Update Status & Clinical Response Notes (संपादित करणे)',
            type: 'edit',
            icon: Edit,
            onClick: handleOpenDetail,
          },
          {
            label: 'Delete',
            tooltip: 'Delete Inquiry Record (काढून टाकणे)',
            type: 'delete',
            icon: Trash2,
            color: '#DC2626',
            onClick: (row) => setDeleteDialog({ open: true, inquiry: row }),
          },
        ]}
        emptyMessage="No patient inquiries match your filters. Incoming contact submissions will appear here automatically."
      />

      {/* Inquiry Detail & Response Modal */}
      {selectedInquiry && (
        <AdminModal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Inquiry Details: ${selectedInquiry.id}`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header Ribbon */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 18px',
                borderRadius: '12px',
                backgroundColor: '#F8FAFF',
                border: '1px solid #E2E8F0',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  Received On
                </span>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={13} color="#0D47A1" />
                  <span>{selectedInquiry.submittedAt}</span>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  Inquiry Department
                </span>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0D47A1' }}>
                  {selectedInquiry.departmentLabel}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  Current Status
                </span>
                <div>
                  <StatusBadge
                    status={selectedInquiry.status}
                    type={
                      selectedInquiry.status === 'Resolved'
                        ? 'success'
                        : selectedInquiry.status === 'In Progress'
                        ? 'primary'
                        : 'warning'
                    }
                  />
                </div>
              </div>
            </div>

            {/* Patient Information Card */}
            <div
              style={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '16px',
                backgroundColor: '#FFFFFF',
              }}
            >
              <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#1E293B', marginBottom: '12px' }}>
                Patient Contact Information
              </h4>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '14px',
                  marginBottom: '14px',
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Full Name</div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                    {selectedInquiry.fullName}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Email Address</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0D47A1' }}>
                    {selectedInquiry.email}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Phone Number</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
                    {selectedInquiry.phone}
                  </div>
                </div>
              </div>

              {/* Direct Action Links */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href={`tel:${selectedInquiry.phone}`}
                  className="btn btn-outline-primary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Phone size={13} /> Call Patient ({selectedInquiry.phone})
                </a>
                <a
                  href={`mailto:${selectedInquiry.email}?subject=RE: ${encodeURIComponent(selectedInquiry.departmentLabel)} - INOCARE 360`}
                  className="btn btn-outline-primary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Mail size={13} /> Email Patient
                </a>
              </div>
            </div>

            {/* Message Body */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '6px' }}>
                Patient's Message / Inquired Concern:
              </label>
              <div
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  backgroundColor: '#F8FAFF',
                  border: '1px solid #CBD5E1',
                  color: '#1E293B',
                  fontSize: '14px',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {selectedInquiry.message}
              </div>
            </div>

            {/* Admin Response & Status Action */}
            <div
              style={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '16px',
                backgroundColor: '#FAF5FF',
              }}
            >
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#581C87', marginBottom: '6px' }}>
                Administrative Action & Internal Notes:
              </label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Log internal clinical notes, coordinator assignment, or summary of phone conversation with patient..."
                value={responseNote}
                onChange={(e) => setResponseNote(e.target.value)}
                style={{ marginBottom: '12px' }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>Change Status:</span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleStatusChange('New')}
                    style={{
                      backgroundColor: selectedInquiry.status === 'New' ? '#F59E0B' : '#FFFFFF',
                      color: selectedInquiry.status === 'New' ? '#FFFFFF' : '#64748B',
                      border: '1px solid #CBD5E1',
                      fontSize: '12px',
                      padding: '4px 10px',
                    }}
                  >
                    New
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleStatusChange('In Progress')}
                    style={{
                      backgroundColor: selectedInquiry.status === 'In Progress' ? '#1565C0' : '#FFFFFF',
                      color: selectedInquiry.status === 'In Progress' ? '#FFFFFF' : '#64748B',
                      border: '1px solid #CBD5E1',
                      fontSize: '12px',
                      padding: '4px 10px',
                    }}
                  >
                    In Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleStatusChange('Resolved')}
                    style={{
                      backgroundColor: selectedInquiry.status === 'Resolved' ? '#10B981' : '#FFFFFF',
                      color: selectedInquiry.status === 'Resolved' ? '#FFFFFF' : '#64748B',
                      border: '1px solid #CBD5E1',
                      fontSize: '12px',
                      padding: '4px 10px',
                    }}
                  >
                    Resolved
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleSaveNotes}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <CheckCircle2 size={14} />
                  <span>Save Notes & Update</span>
                </button>
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, inquiry: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Patient Inquiry"
        message={`Are you sure you want to permanently delete the inquiry submitted by "${deleteDialog.inquiry?.fullName}"?`}
        confirmText="Delete Inquiry"
        confirmType="danger"
      />
    </div>
  );
}
