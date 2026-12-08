import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Eye,
  Edit,
  Activity,
  Ban,
  Clock,
  Calendar,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Laptop,
  Check,
  RotateCcw,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function UserManagement() {
  const {
    patients,
    addPatient,
    updateUserProfile,
    updateUserStatus,
    deletePatient,
  } = useAdmin();

  // Active Tab: 'all' | 'new_users' | 'blocked'
  const [activeTab, setActiveTab] = useState('all');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // -------------------------------------------------------------------------
  // REGISTERED USERS LIST (Portal Users & Patients)
  // -------------------------------------------------------------------------
  const registeredUsers = useMemo(() => {
    return (patients || []).map((p) => {
      const isNew = p.status === 'Pending Verification' || p.isNewUser || p.registeredDate?.includes('2026-11');
      return {
        id: p.id,
        userCode: p.patientCode || p.id,
        name: p.fullName || p.name || 'Registered User',
        email: p.email || 'user@inocare360.com',
        phone: p.phone || '+1 (555) 000-0000',
        status: p.status === 'Deactivated' ? 'Inactive' : (p.status || 'Active'),
        statusReason: p.statusReason || '',
        isNewUser: Boolean(isNew),
        registeredDate: p.registeredDate || p.joinedDate || '2024-03-12',
        registrationChannel: p.registrationChannel || 'Web Portal Self-Registration',
        lastLogin: p.lastLogin || 'Today, 09:30 AM',
        loginDevice: p.loginDevice || 'Chrome (Windows 11)',
        ipAddress: p.ipAddress || '192.168.1.102',
        age: p.age || 32,
        gender: p.gender || 'Male',
        bloodGroup: p.bloodGroup || 'O+ Positive',
        city: p.city || 'Central City',
        address: p.address || '',
        emergencyContact: p.emergencyContact || 'None Provided',
        raw: p,
      };
    });
  }, [patients]);

  // Metric counts
  const totalUsers = registeredUsers.length;
  const newUsersCount = registeredUsers.filter((u) => u.isNewUser || u.status === 'Pending Verification').length;
  const activeUsersCount = registeredUsers.filter((u) => u.status === 'Active').length;
  const inactiveUsersCount = registeredUsers.filter((u) => u.status === 'Inactive').length;
  const blockedUsersCount = registeredUsers.filter((u) => u.status === 'Blocked' || u.status === 'Suspended').length;

  // Filtered list based on active tab
  const filteredUsers = useMemo(() => {
    if (activeTab === 'new_users') {
      return registeredUsers.filter((u) => u.isNewUser || u.status === 'Pending Verification');
    }
    if (activeTab === 'blocked') {
      return registeredUsers.filter((u) => u.status === 'Blocked' || u.status === 'Suspended');
    }
    return registeredUsers;
  }, [registeredUsers, activeTab]);

  // -------------------------------------------------------------------------
  // MODAL STATES
  // -------------------------------------------------------------------------
  const [selectedUser, setSelectedUser] = useState(null);
  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null });

  // Form state for Update Profile / Add User
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: 30,
    gender: 'Male',
    bloodGroup: 'O+ Positive',
    city: 'Central City',
    address: '',
    emergencyContact: '',
    status: 'Active',
  });

  const [blockReason, setBlockReason] = useState('');

  // -------------------------------------------------------------------------
  // 1. INSPECT USER DETAILS (नवीन Users ची माहिती तपासणे)
  // -------------------------------------------------------------------------
  const handleInspectUser = (user) => {
    setSelectedUser(user);
    setInspectModalOpen(true);
  };

  // -------------------------------------------------------------------------
  // 2. UPDATE USER PROFILE (User Profile Update करणे)
  // -------------------------------------------------------------------------
  const handleOpenEditUser = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      age: user.age || 30,
      gender: user.gender || 'Male',
      bloodGroup: user.bloodGroup || 'O+ Positive',
      city: user.city || 'Central City',
      address: user.address || '',
      emergencyContact: user.emergencyContact || '',
      status: user.status || 'Active',
    });
    setEditModalOpen(true);
  };

  const handleSaveProfileUpdate = (e) => {
    e.preventDefault();
    if (!selectedUser || !formData.name.trim()) return;

    updateUserProfile(selectedUser.id, {
      fullName: formData.name,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      age: Number(formData.age) || 30,
      gender: formData.gender,
      bloodGroup: formData.bloodGroup,
      city: formData.city,
      address: formData.address,
      emergencyContact: formData.emergencyContact,
      status: formData.status,
    });

    showToast(`User profile updated successfully: ${formData.name}`);
    setEditModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // 3. USER ACCOUNT ACTIVE / INACTIVE (User Account Active / Inactive करणे)
  // -------------------------------------------------------------------------
  const handleToggleActiveStatus = (user) => {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    updateUserStatus(user.id, nextStatus, `Account set to ${nextStatus} by administrator`);
    showToast(`User account for ${user.name} changed to ${nextStatus}.`);
  };

  // -------------------------------------------------------------------------
  // 4. BLOCK / UNBLOCK SUSPICIOUS ACCOUNTS (चुकीचे किंवा संशयास्पद Accounts Block करणे)
  // -------------------------------------------------------------------------
  const handleOpenBlockModal = (user) => {
    setSelectedUser(user);
    setBlockReason(
      user.status === 'Blocked'
        ? ''
        : 'Suspicious bot activity or invalid identification details reported'
    );
    setBlockModalOpen(true);
  };

  const handleConfirmBlockToggle = (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (selectedUser.status === 'Blocked') {
      updateUserStatus(selectedUser.id, 'Active', 'Unblocked by administrator');
      showToast(`User account unblocked: ${selectedUser.name}`);
    } else {
      updateUserStatus(selectedUser.id, 'Blocked', blockReason || 'Blocked by administrator');
      showToast(`Suspicious account blocked: ${selectedUser.name}`);
    }
    setBlockModalOpen(false);
  };

  // -------------------------------------------------------------------------
  // 5. REGISTRATION HISTORY (User Registration History पाहणे)
  // -------------------------------------------------------------------------
  const handleViewRegistrationHistory = (user) => {
    setSelectedUser(user);
    setHistoryModalOpen(true);
  };

  // -------------------------------------------------------------------------
  // ADD NEW USER
  // -------------------------------------------------------------------------
  const handleOpenAddUser = () => {
    setFormData({
      name: '',
      email: '',
      phone: '+1 (555) ',
      age: 28,
      gender: 'Male',
      bloodGroup: 'O+ Positive',
      city: 'Central City',
      address: '',
      emergencyContact: '',
      status: 'Active',
    });
    setAddUserModalOpen(true);
  };

  const handleSaveAddUser = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    addPatient({
      fullName: formData.name,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      age: Number(formData.age) || 30,
      gender: formData.gender,
      bloodGroup: formData.bloodGroup,
      status: formData.status,
      city: formData.city,
      address: formData.address,
      emergencyContact: formData.emergencyContact,
      registeredDate: new Date().toISOString().split('T')[0],
      registrationChannel: 'Admin Direct Registration',
      isNewUser: true,
    });

    showToast(`New user registered: ${formData.name}`);
    setAddUserModalOpen(false);
  };

  // Delete User
  const handleConfirmDelete = () => {
    if (deleteDialog.user) {
      deletePatient(deleteDialog.user.id);
      showToast(`User account removed: ${deleteDialog.user.name}`);
      setDeleteDialog({ open: false, user: null });
    }
  };

  // -------------------------------------------------------------------------
  // EXPORT REGISTERED USERS CSV (With Excel Date Fix)
  // -------------------------------------------------------------------------
  const handleExportUsersCSV = (dataToExport) => {
    const list = dataToExport && dataToExport.length ? dataToExport : filteredUsers;
    if (!list.length) {
      showToast('No user records available to export.');
      return;
    }

    const headers = [
      'User ID',
      'Full Name',
      'Email Address',
      'Phone Number',
      'Age',
      'Gender',
      'Blood Group',
      'City',
      'Account Status',
      'Registration Date',
      'Registration Channel',
    ];

    const rows = list.map((u) => [
      `"${u.userCode || u.id}"`,
      `"${(u.name || '').replace(/"/g, '""')}"`,
      `"${(u.email || '').replace(/"/g, '""')}"`,
      `"${(u.phone || '').replace(/"/g, '""')}"`,
      `"${u.age || ''}"`,
      `"${u.gender || ''}"`,
      `"${u.bloodGroup || ''}"`,
      `"${(u.city || '').replace(/"/g, '""')}"`,
      `"${u.status || 'Active'}"`,
      // Format as Excel text formula: ="YYYY-MM-DD" so Excel NEVER renders ########
      `="` + (u.registeredDate || '2024-03-12').split('T')[0] + `"`,
      `"${(u.registrationChannel || 'Web Portal Self-Registration').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.map((h) => `"${h}"`).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `registered_users_${activeTab}_${Date.now()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('User list exported to CSV successfully.');
  };

  // -------------------------------------------------------------------------
  // DATATABLE COLUMNS & ACTIONS
  // -------------------------------------------------------------------------
  const columns = [
    {
      header: 'User Profile',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: row.status === 'Blocked' ? '#FEE2E2' : '#EFF6FF',
              color: row.status === 'Blocked' ? '#DC2626' : '#0D47A1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '14px',
              flexShrink: 0,
            }}
          >
            {val.charAt(0)}
          </div>
          <div>
            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '14px' }}>{val}</div>
            <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span style={{ backgroundColor: '#F1F5F9', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                {row.userCode}
              </span>
              {row.isNewUser && (
                <span style={{ backgroundColor: '#E0F2FE', color: '#0369A1', fontSize: '11px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px' }}>
                  New Signup
                </span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Contact Info',
      accessor: 'email',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
            <Mail size={13} color="#0D47A1" /> {val}
          </div>
          <div style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', marginTop: '3px' }}>
            <Phone size={12} color="#94A3B8" /> {row.phone}
          </div>
        </div>
      ),
    },
    {
      header: 'Demographics',
      accessor: 'city',
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
            {row.age} Yrs • {row.gender}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={11} color="#94A3B8" /> {val} • {row.bloodGroup}
          </div>
        </div>
      ),
    },
    {
      header: 'Account Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const isBlocked = val === 'Blocked';
        const isInactive = val === 'Inactive';
        const isPending = val === 'Pending Verification';
        const currentVal = isBlocked ? 'Blocked' : isInactive ? 'Inactive' : isPending ? 'Pending Verification' : 'Active';

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={currentVal}
              onChange={(e) => {
                const nextStatus = e.target.value;
                if (nextStatus === 'Blocked') {
                  handleOpenBlockModal(row);
                } else {
                  updateUserStatus(row.id, nextStatus, '');
                  showToast(`User account status updated: ${row.name} is now ${nextStatus}.`);
                }
              }}
              style={{
                width: '105px',
                height: '28px',
                padding: '2px 8px 2px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                border: isBlocked
                  ? '1.5px solid #FECACA'
                  : isInactive
                  ? '1.5px solid #CBD5E1'
                  : isPending
                  ? '1.5px solid #FDE68A'
                  : '1.5px solid #A7F3D0',
                backgroundColor: isBlocked
                  ? '#FEF2F2'
                  : isInactive
                  ? '#F8FAFC'
                  : isPending
                  ? '#FFFBEB'
                  : '#ECFDF5',
                color: isBlocked
                  ? '#DC2626'
                  : isInactive
                  ? '#475569'
                  : isPending
                  ? '#D97706'
                  : '#059669',
                outline: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <option value="Active" style={{ color: '#059669', fontWeight: 700 }}>● Active</option>
              <option value="Inactive" style={{ color: '#64748B', fontWeight: 700 }}>○ Inactive</option>
              {isBlocked && (
                <option value="Blocked" style={{ color: '#DC2626', fontWeight: 700 }}>⊘ Blocked</option>
              )}
              {isPending && (
                <option value="Pending Verification" style={{ color: '#D97706', fontWeight: 700 }}>⚠ Pending</option>
              )}
            </select>
          </div>
        );
      },
    },
    {
      header: 'Registration Date',
      accessor: 'registeredDate',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 600 }}>
            <Calendar size={13} color="#0D47A1" /> {val}
          </div>
          <div style={{ color: '#64748B', fontSize: '11px', marginTop: '3px' }}>
            via {row.registrationChannel}
          </div>
        </div>
      ),
    },
  ];

  // Actions dropdown with exactly 4 options: Edit, Seen, Block, Delete
  const actions = [
    {
      label: 'Edit',
      tooltip: 'Update User Profile (Profile Update करणे)',
      type: 'edit',
      icon: Edit,
      onClick: handleOpenEditUser,
    },
    {
      label: 'Seen',
      tooltip: 'Seen / Inspect Details (नवीन Users ची माहिती तपासणे)',
      type: 'view',
      icon: Eye,
      onClick: handleInspectUser,
    },
    {
      label: (user) => (user.status === 'Blocked' ? 'Unblock' : 'Block'),
      tooltip: 'Block / Unblock Suspicious Account (Accounts Block करणे)',
      icon: Ban,
      color: '#DC2626',
      onClick: handleOpenBlockModal,
    },
    {
      label: 'Delete',
      tooltip: 'Delete User Account',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (user) => setDeleteDialog({ open: true, user }),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '60px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            backgroundColor: '#071838',
            color: '#FFFFFF',
            padding: '14px 22px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '14px',
            fontWeight: 700,
            borderLeft: '5px solid #00BFA5',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <CheckCircle2 size={18} color="#00BFA5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Users size={22} color="#0D47A1" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              User Management
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Inspect registered users, review new signups, update profiles, toggle active status, block suspicious accounts, and view registration history.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddUser}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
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
          <UserPlus size={16} />
          <span>Register New User</span>
        </button>
      </div>

      {/* Top 5 KPI Summary Cards strictly aligned to requested sections */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
        }}
      >
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>All Registered Users</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#EFF6FF', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={16} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A' }}>{totalUsers}</div>
          <div style={{ fontSize: '11px', color: '#059669', fontWeight: 600, marginTop: '2px' }}>
            Total User Accounts
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>New Users for Review</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E0F2FE', color: '#0369A1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Eye size={16} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0369A1' }}>{newUsersCount}</div>
          <div style={{ fontSize: '11px', color: '#0369A1', fontWeight: 600, marginTop: '2px' }}>
            Recent Signups to Inspect
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Active Accounts</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#F0FDF4', color: '#15803D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#15803D' }}>{activeUsersCount}</div>
          <div style={{ fontSize: '11px', color: '#059669', fontWeight: 600, marginTop: '2px' }}>
            Fully Operational
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Inactive Accounts</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#F1F5F9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <XCircle size={16} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#475569' }}>{inactiveUsersCount}</div>
          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, marginTop: '2px' }}>
            Deactivated by Admin
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Blocked Suspicious Accounts</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#FEF2F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Ban size={16} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#DC2626' }}>{blockedUsersCount}</div>
          <div style={{ fontSize: '11px', color: '#DC2626', fontWeight: 600, marginTop: '2px' }}>
            Security Restricted
          </div>
        </div>
      </div>

      {/* Tabs strictly addressing the user requirements */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #E2E8F0',
          overflowX: 'auto',
          paddingBottom: '2px',
        }}
      >
        {[
          { key: 'all', label: 'All Registered Users', icon: Users, count: totalUsers },
          { key: 'new_users', label: 'Inspect New Users', icon: Eye, count: newUsersCount },
          { key: 'blocked', label: 'Blocked Accounts', icon: Ban, count: blockedUsersCount },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 18px',
                border: 'none',
                background: 'transparent',
                borderBottom: isActive ? '3px solid #0D47A1' : '3px solid transparent',
                marginBottom: '-2px',
                color: isActive ? '#0D47A1' : '#64748B',
                fontWeight: isActive ? 800 : 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={16} color={isActive ? '#0D47A1' : '#94A3B8'} />
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  backgroundColor: isActive ? '#EBF3FF' : '#F1F5F9',
                  color: isActive ? '#0D47A1' : '#64748B',
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main DataTable */}
      <DataTable
        title={
          activeTab === 'new_users'
            ? 'New User Registrations Awaiting Inspection'
            : activeTab === 'blocked'
            ? 'Blocked & Suspicious User Accounts'
            : 'Registered Users Directory'
        }
        subtitle={`Showing ${filteredUsers.length} user records with administrative controls`}
        columns={columns}
        data={filteredUsers}
        actions={actions}
        searchPlaceholder="Search by user name, ID, email, phone, or city..."
        onExport={handleExportUsersCSV}
        actionDropdown={false}
      />

      {/* ===================================================================== */}
      {/* 1. INSPECT USER DETAILS MODAL (नवीन Users ची माहिती तपासणे)          */}
      {/* ===================================================================== */}
      {selectedUser && (
        <AdminModal
          isOpen={inspectModalOpen}
          onClose={() => setInspectModalOpen(false)}
          title={`Inspect User Information: ${selectedUser.name}`}
          subtitle={`Account ID: ${selectedUser.userCode} • Registered: ${selectedUser.registeredDate}`}
          maxWidth="600px"
          footer={
            <button
              type="button"
              onClick={() => setInspectModalOpen(false)}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                  {selectedUser.name}
                </h3>
                <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                  Status: <strong style={{ color: selectedUser.status === 'Active' ? '#059669' : '#DC2626' }}>{selectedUser.status}</strong>
                  {selectedUser.isNewUser && ' • (New Registration)'}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Email</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.email}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Phone</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.phone}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Demographics</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  {selectedUser.age} Yrs • {selectedUser.gender} • {selectedUser.bloodGroup}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>City / Location</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.city}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Registration Date</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.registeredDate}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Channel</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.registrationChannel}</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Address</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.address || 'Not Provided'}</div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>Emergency Contact</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{selectedUser.emergencyContact}</div>
            </div>

            {selectedUser.statusReason && (
              <div style={{ backgroundColor: '#FEF2F2', padding: '12px', borderRadius: '10px', border: '1px solid #FECACA' }}>
                <div style={{ fontSize: '11px', color: '#DC2626', fontWeight: 700, textTransform: 'uppercase' }}>Block / Status Notice</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#B91C1C', marginTop: '2px' }}>{selectedUser.statusReason}</div>
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 2. UPDATE USER PROFILE MODAL (User Profile Update करणे)               */}
      {/* ===================================================================== */}
      {selectedUser && (
        <AdminModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Update User Profile: ${selectedUser.name}`}
          subtitle="Edit personal information, contact credentials, and residential address"
          maxWidth="620px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveProfileUpdate}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Save Profile
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Phone Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Age
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Blood Group
                </label>
                <input
                  type="text"
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Account Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Address
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g. 742 Evergreen Terrace, Central City"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </form>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 3. BLOCK / UNBLOCK SUSPICIOUS ACCOUNTS MODAL                           */}
      {/* ===================================================================== */}
      {selectedUser && (
        <AdminModal
          isOpen={blockModalOpen}
          onClose={() => setBlockModalOpen(false)}
          title={
            selectedUser.status === 'Blocked'
              ? `Unblock User Account: ${selectedUser.name}`
              : `Block Suspicious Account: ${selectedUser.name}`
          }
          subtitle={`Account ID: ${selectedUser.userCode} • ${selectedUser.email}`}
          maxWidth="500px"
          footer={
            <>
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBlockToggle}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: selectedUser.status === 'Blocked' ? '#059669' : '#DC2626',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {selectedUser.status === 'Blocked' ? 'Confirm Unblock' : 'Block Account'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {selectedUser.status === 'Blocked' ? (
              <div style={{ backgroundColor: '#ECFDF5', padding: '14px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#047857' }}>
                  Are you sure you want to unblock {selectedUser.name}?
                </div>
                <div style={{ fontSize: '12px', color: '#065F46', marginTop: '4px' }}>
                  The user will regain portal access, appointments booking, and medical records privileges.
                </div>
              </div>
            ) : (
              <>
                <div style={{ backgroundColor: '#FEF2F2', padding: '14px', borderRadius: '10px', border: '1px solid #FECACA' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#DC2626' }}>
                    Blocking will immediately revoke all active sessions for this suspicious user.
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Reason for Blocking Account *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="e.g. Fraudulent profile, spam activity, or unverified contact details."
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </>
            )}
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 4. USER REGISTRATION HISTORY & TIMELINE MODAL                         */}
      {/* ===================================================================== */}
      {selectedUser && (
        <AdminModal
          isOpen={historyModalOpen}
          onClose={() => setHistoryModalOpen(false)}
          title={`Registration History & Logs: ${selectedUser.name}`}
          subtitle={`Account ID: ${selectedUser.userCode}`}
          maxWidth="580px"
          footer={
            <button
              type="button"
              onClick={() => setHistoryModalOpen(false)}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close History
            </button>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Account Registration Date</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {selectedUser.registeredDate}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Signup Platform</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0D47A1', marginTop: '2px' }}>
                  {selectedUser.registrationChannel}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Last Login Session</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {selectedUser.lastLogin}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>Login IP & Device</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {selectedUser.ipAddress}
                </div>
              </div>
            </div>

            {/* Lifecycle Timeline */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '14px' }}>
                Account Lifecycle Timeline
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                    <Check size={14} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                      User Registered on Portal
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                      Registered on {selectedUser.registeredDate} via {selectedUser.registrationChannel}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                    <Laptop size={14} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                      Authorized Portal Login
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                      Client: {selectedUser.loginDevice} • IP: {selectedUser.ipAddress}
                    </div>
                  </div>
                </div>

                {selectedUser.status === 'Blocked' && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#FEF2F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                      <Ban size={14} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#DC2626' }}>
                        Account Blocked by Administrator
                      </div>
                      <div style={{ fontSize: '11px', color: '#B91C1C', marginTop: '2px' }}>
                        Reason: {selectedUser.statusReason || 'Suspicious activity'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* ===================================================================== */}
      {/* 5. ADD NEW USER MODAL                                                 */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={addUserModalOpen}
        onClose={() => setAddUserModalOpen(false)}
        title="Register New User"
        subtitle="Create a new registered user profile in the healthcare system"
        maxWidth="600px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddUserModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAddUser}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Register User
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. David Miller"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Email Address *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="user@example.com"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Age
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Blood Group
              </label>
              <input
                type="text"
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              City & Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 742 Evergreen Terrace, Central City"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* Delete User Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, user: null })}
        onConfirm={handleConfirmDelete}
        title="Delete User Account?"
        message={`Are you sure you want to permanently remove the account for ${deleteDialog.user?.name}? This action cannot be undone.`}
        confirmText="Yes, Delete Account"
        type="danger"
      />
    </div>
  );
}
