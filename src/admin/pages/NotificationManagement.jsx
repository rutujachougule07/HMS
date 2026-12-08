import React, { useState } from 'react';
import {
  BellRing,
  Send,
  Users,
  CheckCircle,
  Clock,
  Radio,
  Mail,
  Smartphone,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';

export default function NotificationManagement() {
  const { systemNotifications, sendBroadcastNotification } = useAdmin();

  const [composeModalOpen, setComposeModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    audience: 'All Users',
    type: 'System Announcement',
    channels: ['In-App Broadcast', 'Email Alerts'],
  });

  const handleSend = (e) => {
    e.preventDefault();
    sendBroadcastNotification(formData.title, formData.message, formData.audience);
    setComposeModalOpen(false);
  };

  const columns = [
    {
      header: 'Notification Particulars',
      accessor: 'title',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A' }}>{val}</div>
          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{row.message}</div>
        </div>
      ),
    },
    {
      header: 'Target Audience',
      accessor: 'audience',
      sortable: true,
      render: (val) => (
        <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#1D4ED8', fontSize: '12px', fontWeight: 700 }}>
          {val || 'All Users'}
        </span>
      ),
    },
    {
      header: 'Category',
      accessor: 'type',
      sortable: true,
      render: (val) => (
        <span style={{ color: '#475569', fontSize: '12px', fontWeight: 500 }}>
          {val || 'Broadcast'}
        </span>
      ),
    },
    {
      header: 'Dispatched Date',
      accessor: 'date',
      sortable: true,
      render: (val) => (
        <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
          <Clock size={13} /> {val}
        </span>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            System Notification & Alert Broadcasting
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Dispatch real-time health alerts, maintenance advisories, and administrative bulletins.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({
              title: '',
              message: '',
              audience: 'All Users',
              type: 'System Announcement',
              channels: ['In-App Broadcast'],
            });
            setComposeModalOpen(true);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            backgroundColor: '#0D47A1',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
          }}
        >
          <Send size={16} />
          <span>Dispatch Broadcast</span>
        </button>
      </div>

      <DataTable
        title="Broadcast Dispatch History"
        subtitle="Historical notification audit trail sent across all user endpoints"
        columns={columns}
        data={systemNotifications}
        searchPlaceholder="Search notification history..."
      />

      {/* Compose Notification Modal */}
      <AdminModal
        isOpen={composeModalOpen}
        onClose={() => setComposeModalOpen(false)}
        title="Compose Broadcast Notification"
        subtitle="Broadcast an immediate alert to targeted healthcare user segments"
        maxWidth="540px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setComposeModalOpen(false)}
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
              onClick={handleSend}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Send Broadcast Now
            </button>
          </>
        }
      >
        <form style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Broadcast Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Scheduled Infrastructure Maintenance Notice"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Recipient Audience
            </label>
            <select
              value={formData.audience}
              onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none' }}
            >
              <option value="All Users">All Ecosystem Users (Patients, Doctors, Staff)</option>
              <option value="Patients Only">Registered Patients Only</option>
              <option value="Doctors Only">Licensed Physicians Only</option>
              <option value="Hospitals Only">Partner Hospitals & Clinics</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Message Content
            </label>
            <textarea
              rows="4"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Provide the comprehensive bulletin message..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', resize: 'vertical' }}
              required
            />
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
