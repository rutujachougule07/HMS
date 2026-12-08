import React, { useState, useMemo } from 'react';
import {
  Shield,
  ShieldPlus,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  Search,
  Plus,
  Edit,
  Trash2,
  KeyRound,
  Eye,
  EyeOff,
  Mail,
  Phone,
  User,
  AtSign,
  Calendar,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  Sparkles,
  Lock,
  RefreshCw,
  UserCheck,
  UserX,
  X,
  Check,
  Copy,
  Building2,
  HeartPulse,
  FlaskConical,
  Pill,
  CalendarClock,
  CreditCard,
  LayoutTemplate,
  MessageSquare,
  LayoutDashboard,
  Users,
  Layers,
  Settings2,
  SlidersHorizontal,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { SYSTEM_SECTIONS, ROLE_SECTION_PRESETS } from '../data/adminMockData';
import AdminModal from '../components/AdminModal';
import AccountStatusSelect from '../components/AccountStatusSelect';
import ConfirmDialog from '../components/ConfirmDialog';

// =========================================================================
// HELPER: RENDER SECTION ICON
// =========================================================================
function getSectionIcon(sectionId, size = 16, color) {
  switch (sectionId) {
    case 'dashboard':
      return <LayoutDashboard size={size} color={color || '#0D47A1'} />;
    case 'users':
      return <Users size={size} color={color || '#0284C7'} />;
    case 'admin-management':
      return <Shield size={size} color={color || '#0D47A1'} />;
    case 'doctors':
      return <UserCheck size={size} color={color || '#059669'} />;
    case 'hospitals':
      return <Building2 size={size} color={color || '#D97706'} />;
    case 'patients':
      return <HeartPulse size={size} color={color || '#DC2626'} />;
    case 'labs':
      return <FlaskConical size={size} color={color || '#7C3AED'} />;
    case 'pharmacies':
      return <Pill size={size} color={color || '#EA580C'} />;
    case 'appointments':
      return <CalendarClock size={size} color={color || '#2563EB'} />;
    case 'payments':
      return <CreditCard size={size} color={color || '#059669'} />;
    case 'website-content':
    case 'cms':
      return <LayoutTemplate size={size} color={color || '#475569'} />;
    case 'inquiries':
      return <MessageSquare size={size} color={color || '#DB2777'} />;
    default:
      return <Layers size={size} color={color || '#64748B'} />;
  }
}

// =========================================================================
// HELPER: GET ASSIGNED SECTIONS LIST FOR AN ADMIN
// =========================================================================
function getAdminAssignedSections(admin) {
  if (!admin) return [];
  if (
    admin.role === 'super_admin' ||
    admin.id === 'adm-001' ||
    (Array.isArray(admin.assignedSections) && admin.assignedSections.includes('all'))
  ) {
    return SYSTEM_SECTIONS.map((s) => s.id);
  }
  if (Array.isArray(admin.assignedSections) && admin.assignedSections.length > 0) {
    return admin.assignedSections.filter((s) => s !== 'admin-management');
  }
  return ['dashboard', 'patients'];
}

// =========================================================================
// COMPONENT: SECTION ACCESS SELECTOR (FOR ADD / EDIT / MANAGE MODALS)
// =========================================================================
function SectionAccessSelector({
  selectedSections = [],
  onChange,
  disabled = false,
}) {
  const toggleSection = (id) => {
    if (disabled) return;
    if (selectedSections.includes(id)) {
      onChange(selectedSections.filter((s) => s !== id));
    } else {
      onChange([...selectedSections, id]);
    }
  };

  const handleSelectAll = () => {
    if (disabled) return;
    onChange(SYSTEM_SECTIONS.map((s) => s.id));
  };

  const handleClearAll = () => {
    if (disabled) return;
    onChange(['dashboard']);
  };

  const applyPreset = (presetSections) => {
    if (disabled) return;
    onChange(presetSections);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        padding: '16px',
      }}
    >
      {/* Top Header & Quick Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: '#0F172A',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Shield size={15} color="#0D47A1" />
            Allowed Sections / Modules Access (ॲक्सेस परवानगी)
          </span>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
            Select which sections this admin is allowed to see and manage.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            disabled={disabled}
            onClick={handleSelectAll}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#EFF6FF',
              color: '#0D47A1',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: disabled ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Check size={13} />
            Select All ({SYSTEM_SECTIONS.length})
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={handleClearAll}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#F8FAFC',
              color: '#64748B',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: disabled ? 'not-allowed' : 'pointer',
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Preset Templates */}
      <div>
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
          Quick Presets:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {ROLE_SECTION_PRESETS.map((preset) => {
            const isMatch =
              preset.sections.length === selectedSections.length &&
              preset.sections.every((s) => selectedSections.includes(s));
            return (
              <button
                key={preset.id}
                type="button"
                disabled={disabled}
                onClick={() => applyPreset(preset.sections)}
                style={{
                  border: isMatch ? '1.5px solid #0D47A1' : '1px solid #E2E8F0',
                  backgroundColor: isMatch ? '#EFF6FF' : '#F8FAFC',
                  color: isMatch ? '#0D47A1' : '#475569',
                  padding: '5px 11px',
                  borderRadius: '7px',
                  fontSize: '11.5px',
                  fontWeight: isMatch ? 700 : 500,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Count Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          backgroundColor: '#F8FAFC',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          fontSize: '12px',
          fontWeight: 600,
          color: '#334155',
        }}
      >
        <span>
          Selected Sections: <strong style={{ color: '#0D47A1' }}>{selectedSections.length}</strong> of{' '}
          {SYSTEM_SECTIONS.length}
        </span>
        <span style={{ fontSize: '11.5px', color: selectedSections.length === SYSTEM_SECTIONS.length ? '#059669' : '#0D47A1' }}>
          {selectedSections.length === SYSTEM_SECTIONS.length
            ? '✓ Full System Access'
            : `${selectedSections.length} Sections Granted`}
        </span>
      </div>

      {/* Sections Checkbox Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '8px',
          maxHeight: '320px',
          overflowY: 'auto',
          padding: '2px',
        }}
      >
        {SYSTEM_SECTIONS.map((sec) => {
          const isSelected = selectedSections.includes(sec.id);
          return (
            <div
              key={sec.id}
              onClick={() => toggleSection(sec.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '8px',
                border: isSelected ? '1.5px solid #0D47A1' : '1px solid #E2E8F0',
                backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                cursor: disabled ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <input
                type="checkbox"
                disabled={disabled}
                checked={isSelected}
                onChange={() => {}}
                style={{
                  accentColor: '#0D47A1',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  width: '16px',
                  height: '16px',
                  margin: 0,
                }}
              />
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '6px',
                  backgroundColor: isSelected ? '#DBEAFE' : '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {getSectionIcon(sec.id, 14, sec.color)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: isSelected ? 700 : 600,
                    color: isSelected ? '#0D47A1' : '#1E293B',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {sec.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// MAIN COMPONENT: ADMIN MANAGEMENT
// =========================================================================
export default function AdminManagement() {
  const {
    admins = [],
    adminUser,
    addAdminAccount,
    updateAdminAccount,
    deleteAdminAccount,
  } = useAdmin();

  // -------------------------------------------------------------
  // 1. LOCAL STATE: SEARCH, FILTERS, SORTING, PAGINATION
  // -------------------------------------------------------------
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'Active' | 'Inactive' | 'Pending'
  const [sectionFilter, setSectionFilter] = useState('ALL'); // 'ALL' | sectionId
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest' | 'name_asc' | 'name_desc'
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSectionAccessModalOpen, setIsSectionAccessModalOpen] = useState(false);

  // Selected Admin for modal actions
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [activeDropdownId, setActiveDropdownId] = useState(null);

  // Dedicated Section Access Modal state
  const [sectionAccessList, setSectionAccessList] = useState([]);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  // -------------------------------------------------------------
  // 2. FORM STATES
  // -------------------------------------------------------------
  // Add Admin Form
  const defaultAddSections = ['dashboard', 'doctors', 'hospitals', 'patients', 'appointments'];
  const initialAddForm = {
    fullName: '',
    email: '',
    phone: '',
    username: '',
    temporaryPassword: '',
    confirmPassword: '',
    status: 'Active',
    assignedSections: defaultAddSections,
  };
  const [addFormData, setAddFormData] = useState(initialAddForm);
  const [addFormErrors, setAddFormErrors] = useState({});
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [showAddConfirmPassword, setShowAddConfirmPassword] = useState(false);

  // Edit Admin Form
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    username: '',
    status: 'Active',
    assignedSections: [],
  });
  const [editFormErrors, setEditFormErrors] = useState({});

  // Reset Password Form
  const [newTempPassword, setNewTempPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [requirePasswordChange, setRequirePasswordChange] = useState(true);

  // -------------------------------------------------------------
  // 3. STATS COMPUTATION
  // -------------------------------------------------------------
  const stats = useMemo(() => {
    const total = admins.length;
    const active = admins.filter(
      (a) => a.status === 'Active' || a.status === 'active'
    ).length;
    const inactive = admins.filter(
      (a) =>
        a.status === 'Inactive' ||
        a.status === 'inactive' ||
        a.status === 'Deactivated'
    ).length;
    const pending = admins.filter(
      (a) => a.status === 'Pending' || a.status === 'pending'
    ).length;

    return { total, active, inactive, pending };
  }, [admins]);

  // -------------------------------------------------------------
  // 4. FILTERING & SORTING & PAGINATION
  // -------------------------------------------------------------
  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      const q = searchQuery.trim().toLowerCase();
      const adminId = (admin.id || '').toLowerCase();
      const name = (admin.fullName || admin.name || '').toLowerCase();
      const email = (admin.email || '').toLowerCase();
      const uname = (admin.username || (admin.email ? admin.email.split('@')[0] : '')).toLowerCase();
      const phone = (admin.phone || admin.mobileNumber || '').toLowerCase();

      const matchesSearch =
        !q ||
        adminId.includes(q) ||
        name.includes(q) ||
        email.includes(q) ||
        uname.includes(q) ||
        phone.includes(q);

      const normalizedStatus =
        admin.status === 'Deactivated' ? 'Inactive' : (admin.status || 'Active');

      const matchesStatus =
        statusFilter === 'ALL' ||
        normalizedStatus.toLowerCase() === statusFilter.toLowerCase();

      // Section Access filter
      const adminSections = getAdminAssignedSections(admin);
      const matchesSection =
        sectionFilter === 'ALL' ||
        admin.role === 'super_admin' ||
        adminSections.includes('all') ||
        adminSections.includes(sectionFilter);

      return matchesSearch && matchesStatus && matchesSection;
    });
  }, [admins, searchQuery, statusFilter, sectionFilter]);

  const sortedAdmins = useMemo(() => {
    const list = [...filteredAdmins];
    list.sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.createdAt || '2024-01-01') - new Date(a.createdAt || '2024-01-01');
      }
      if (sortOrder === 'oldest') {
        return new Date(a.createdAt || '2024-01-01') - new Date(b.createdAt || '2024-01-01');
      }
      if (sortOrder === 'name_asc') {
        const nameA = a.fullName || a.name || '';
        const nameB = b.fullName || b.name || '';
        return nameA.localeCompare(nameB);
      }
      if (sortOrder === 'name_desc') {
        const nameA = a.fullName || a.name || '';
        const nameB = b.fullName || b.name || '';
        return nameB.localeCompare(nameA);
      }
      return 0;
    });
    return list;
  }, [filteredAdmins, sortOrder]);

  const totalPages = Math.ceil(sortedAdmins.length / pageSize) || 1;
  const paginatedAdmins = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedAdmins.slice(startIndex, startIndex + pageSize);
  }, [sortedAdmins, currentPage, pageSize]);

  // Reset to page 1 on search or filter change
  const handleFilterChange = (newStatus) => {
    setStatusFilter(newStatus);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  // -------------------------------------------------------------
  // 5. HELPER: GENERATE STRONG PASSWORD
  // -------------------------------------------------------------
  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!';
    let pass = 'Admin@';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  // -------------------------------------------------------------
  // 6. ACTION HANDLERS
  // -------------------------------------------------------------
  // Open Add Admin Modal
  const openAddModal = () => {
    setAddFormData({
      ...initialAddForm,
      temporaryPassword: generateStrongPassword(),
      confirmPassword: '',
      assignedSections: ['dashboard', 'doctors', 'patients', 'appointments'],
    });
    setAddFormErrors({});
    setIsAddModalOpen(true);
  };

  // Submit Add Admin
  const handleAddSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!addFormData.fullName.trim()) errors.fullName = 'Full Name is required';
    if (!addFormData.email.trim()) {
      errors.email = 'Email Address is required';
    } else if (!/\S+@\S+\.\S+/.test(addFormData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!addFormData.phone.trim()) errors.phone = 'Mobile Number is required';
    if (!addFormData.username.trim()) {
      errors.username = 'Username is required';
    } else if (/\s/.test(addFormData.username)) {
      errors.username = 'Username must not contain spaces';
    }
    if (!addFormData.temporaryPassword) {
      errors.temporaryPassword = 'Temporary Password is required';
    } else if (addFormData.temporaryPassword.length < 6) {
      errors.temporaryPassword = 'Password must be at least 6 characters';
    }
    if (addFormData.temporaryPassword !== addFormData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (addFormData.assignedSections.length === 0) {
      errors.assignedSections = 'Please select at least one section for this administrator';
    }

    // Check duplicate email or username
    const existingEmail = admins.find(
      (a) => a.email.toLowerCase() === addFormData.email.trim().toLowerCase()
    );
    if (existingEmail) {
      errors.email = 'An administrator with this email already exists';
    }

    const cleanUsername = addFormData.username.trim().replace(/^@/, '').toLowerCase();
    const existingUsername = admins.find(
      (a) =>
        (a.username || (a.email ? a.email.split('@')[0] : '')).toLowerCase() === cleanUsername
    );
    if (existingUsername) {
      errors.username = 'This username is already taken';
    }

    if (Object.keys(errors).length > 0) {
      setAddFormErrors(errors);
      return;
    }

    const created = addAdminAccount({
      fullName: addFormData.fullName.trim(),
      name: addFormData.fullName.trim(),
      email: addFormData.email.trim().toLowerCase(),
      phone: addFormData.phone.trim(),
      mobileNumber: addFormData.phone.trim(),
      username: cleanUsername,
      password: addFormData.temporaryPassword,
      status: addFormData.status,
      assignedSections: addFormData.assignedSections,
      role: 'admin',
      roleLabel:
        addFormData.assignedSections.length === SYSTEM_SECTIONS.length
          ? 'System Administrator'
          : 'Department Administrator',
      department: 'Central Administration',
    });

    setIsAddModalOpen(false);
    showNotification(
      `Administrator ${created.fullName} (@${created.username}) created with ${created.assignedSections?.length || 0} section permissions!`
    );
  };

  // Open Edit Admin Modal
  const openEditModal = (admin) => {
    setSelectedAdmin(admin);
    const existingSections = getAdminAssignedSections(admin);
    setEditFormData({
      fullName: admin.fullName || admin.name || '',
      email: admin.email || '',
      phone: admin.phone || admin.mobileNumber || '',
      username: admin.username || (admin.email ? admin.email.split('@')[0] : ''),
      status: admin.status === 'Deactivated' ? 'Inactive' : (admin.status || 'Active'),
      assignedSections: existingSections,
    });
    setEditFormErrors({});
    setActiveDropdownId(null);
    setIsEditModalOpen(true);
  };

  // Submit Edit Admin
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!selectedAdmin) return;

    const errors = {};
    if (!editFormData.fullName.trim()) errors.fullName = 'Full Name is required';
    if (!editFormData.email.trim()) {
      errors.email = 'Email Address is required';
    } else if (!/\S+@\S+\.\S+/.test(editFormData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!editFormData.phone.trim()) errors.phone = 'Mobile Number is required';
    if (!editFormData.username.trim()) {
      errors.username = 'Username is required';
    }

    if (editFormData.assignedSections.length === 0) {
      errors.assignedSections = 'Please grant access to at least one section';
    }

    const cleanUsername = editFormData.username.trim().replace(/^@/, '').toLowerCase();
    const duplicateEmail = admins.find(
      (a) =>
        a.id !== selectedAdmin.id &&
        a.email.toLowerCase() === editFormData.email.trim().toLowerCase()
    );
    if (duplicateEmail) errors.email = 'Email is already in use by another admin';

    const duplicateUsername = admins.find(
      (a) =>
        a.id !== selectedAdmin.id &&
        (a.username || (a.email ? a.email.split('@')[0] : '')).toLowerCase() === cleanUsername
    );
    if (duplicateUsername) errors.username = 'Username is already in use';

    if (Object.keys(errors).length > 0) {
      setEditFormErrors(errors);
      return;
    }

    updateAdminAccount(selectedAdmin.id, {
      fullName: editFormData.fullName.trim(),
      name: editFormData.fullName.trim(),
      email: editFormData.email.trim().toLowerCase(),
      phone: editFormData.phone.trim(),
      mobileNumber: editFormData.phone.trim(),
      username: cleanUsername,
      status: editFormData.status,
      assignedSections: editFormData.assignedSections,
    });

    setIsEditModalOpen(false);
    showNotification(`Administrator ${editFormData.fullName} and section permissions updated successfully!`);
  };

  // Open Dedicated Manage Section Access Modal
  const openSectionAccessModal = (admin) => {
    setSelectedAdmin(admin);
    const existing = getAdminAssignedSections(admin);
    setSectionAccessList(existing);
    setActiveDropdownId(null);
    setIsSectionAccessModalOpen(true);
  };

  // Save Dedicated Section Access
  const handleSaveSectionAccess = () => {
    if (!selectedAdmin) return;
    if (sectionAccessList.length === 0) {
      showNotification('Please select at least one section for this administrator.', 'error');
      return;
    }

    updateAdminAccount(selectedAdmin.id, {
      assignedSections: sectionAccessList,
    });

    setIsSectionAccessModalOpen(false);
    showNotification(
      `Section access permissions updated for ${selectedAdmin.fullName || 'Admin'} (${sectionAccessList.length} sections granted)!`
    );
  };

  // Open Details Modal
  const openDetailsModal = (admin) => {
    setSelectedAdmin(admin);
    setActiveDropdownId(null);
    setIsDetailsModalOpen(true);
  };

  // Activate / Deactivate Toggle
  const handleToggleStatus = (admin) => {
    setActiveDropdownId(null);
    const currentStatus = admin.status === 'Deactivated' ? 'Inactive' : (admin.status || 'Active');
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';

    updateAdminAccount(admin.id, { status: newStatus });
    showNotification(
      `Administrator ${admin.fullName} has been ${newStatus === 'Active' ? 'activated' : 'deactivated'}.`,
      newStatus === 'Active' ? 'success' : 'info'
    );
  };

  // Open Reset Password Modal
  const openResetPasswordModal = (admin) => {
    setSelectedAdmin(admin);
    setNewTempPassword(generateStrongPassword());
    setShowResetPassword(false);
    setActiveDropdownId(null);
    setIsResetPasswordModalOpen(true);
  };

  // Submit Password Reset
  const handleResetPasswordSubmit = () => {
    if (!selectedAdmin) return;
    if (!newTempPassword || newTempPassword.length < 6) {
      showNotification('Temporary password must be at least 6 characters.', 'error');
      return;
    }

    updateAdminAccount(selectedAdmin.id, {
      password: newTempPassword,
      mustChangePassword: requirePasswordChange,
      passwordResetAt: new Date().toISOString(),
    });

    setIsResetPasswordModalOpen(false);
    showNotification(
      `Password successfully reset for ${selectedAdmin.fullName}. Temporary password: ${newTempPassword}`,
      'success'
    );
  };

  // Open Delete Confirmation Dialog
  const openDeleteDialog = (admin) => {
    setActiveDropdownId(null);
    setSelectedAdmin(admin);
    setIsDeleteDialogOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!selectedAdmin) return;
    deleteAdminAccount(selectedAdmin.id);
    setIsDeleteDialogOpen(false);
    showNotification(`Administrator ${selectedAdmin.fullName} was permanently deleted.`);
    setSelectedAdmin(null);
  };

  // -------------------------------------------------------------
  // 7. RENDER HELPER FOR STATUS BADGE
  // -------------------------------------------------------------
  const renderStatusBadge = (status) => {
    const s = (status === 'Deactivated' ? 'Inactive' : status) || 'Active';
    if (s === 'Active') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '9999px',
            backgroundColor: '#ECFDF5',
            color: '#059669',
            border: '1px solid #A7F3D0',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: '#10B981',
            }}
          />
          Active
        </span>
      );
    }
    if (s === 'Pending') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '9999px',
            backgroundColor: '#FFFBEB',
            color: '#D97706',
            border: '1px solid #FDE68A',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: '#F59E0B',
            }}
          />
          Pending
        </span>
      );
    }
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '9999px',
          backgroundColor: '#FEF2F2',
          color: '#DC2626',
          border: '1px solid #FECACA',
          fontSize: '12px',
          fontWeight: 700,
        }}
      >
        <span
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: '#EF4444',
          }}
        />
        Inactive
      </span>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ---------------------------------------------------------
          FLOATING TOAST NOTIFICATION
          --------------------------------------------------------- */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '28px',
            zIndex: 9999,
            backgroundColor:
              toast.type === 'error'
                ? '#991B1B'
                : toast.type === 'info'
                ? '#1E40AF'
                : '#065F46',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
            fontWeight: 600,
            animation: 'fadeInDown 0.2s ease-out',
          }}
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} />
          ) : toast.type === 'info' ? (
            <AlertTriangle size={18} />
          ) : (
            <CheckCircle2 size={18} color="#34D399" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* =========================================================
          1. PAGE HEADER
          ========================================================= */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '4px',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '4px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0D47A1',
                border: '1px solid #BFDBFE',
              }}
            >
              <Shield size={20} />
            </div>
            <h1
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.4px',
                margin: 0,
              }}
            >
              Admin Management
            </h1>
          </div>
          <p
            style={{
              fontSize: '13.5px',
              color: '#64748B',
              margin: '2px 0 0',
            }}
          >
            Manage and control system administrators and configure section-level access.
          </p>
        </div>

        {/* Add New Admin Button */}
        <button
          type="button"
          onClick={openAddModal}
          style={{
            backgroundColor: '#0D47A1',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '11px 20px',
            fontSize: '13.5px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#1565C0';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#0D47A1';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <Plus size={18} strokeWidth={2.4} />
          <span>Add New Admin</span>
        </button>
      </div>

      {/* =========================================================
          2. ADMIN STATISTICS CARDS (4 SUMMARY CARDS)
          ========================================================= */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        {/* Card 1: Total Admins */}
        <div
          onClick={() => handleFilterChange('ALL')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '20px',
            border: statusFilter === 'ALL' ? '2px solid #0D47A1' : '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <div>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#64748B',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Total Admins
            </span>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '4px',
              }}
            >
              {stats.total}
            </div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              System administrators
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: '#EFF6FF',
              color: '#0D47A1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Shield size={24} strokeWidth={2.2} />
          </div>
        </div>

        {/* Card 2: Active Admins */}
        <div
          onClick={() => handleFilterChange('Active')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '20px',
            border: statusFilter === 'Active' ? '2px solid #059669' : '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <div>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#059669',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Active Admins
            </span>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '4px',
              }}
            >
              {stats.active}
            </div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              Full system access
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={24} strokeWidth={2.2} />
          </div>
        </div>

        {/* Card 3: Inactive Admins */}
        <div
          onClick={() => handleFilterChange('Inactive')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '20px',
            border: statusFilter === 'Inactive' ? '2px solid #DC2626' : '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <div>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#DC2626',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Inactive Admins
            </span>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '4px',
              }}
            >
              {stats.inactive}
            </div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              Login access disabled
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: '#FEF2F2',
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <XCircle size={24} strokeWidth={2.2} />
          </div>
        </div>

        {/* Card 4: Pending Admins */}
        <div
          onClick={() => handleFilterChange('Pending')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '20px',
            border: statusFilter === 'Pending' ? '2px solid #D97706' : '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <div>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#D97706',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Pending Admins
            </span>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '4px',
              }}
            >
              {stats.pending}
            </div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              Awaiting activation
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: '#FFFBEB',
              color: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Clock size={24} strokeWidth={2.2} />
          </div>
        </div>
      </div>

      {/* =========================================================
          3. SEARCH CONTROL
          ========================================================= */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          padding: '14px 18px',
          borderRadius: '14px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 4px rgba(15, 23, 42, 0.02)',
        }}
      >
        {/* Search Input */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search
            size={16}
            color="#94A3B8"
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by Name, Email, Username, or Admin ID..."
            style={{
              width: '100%',
              padding: '10px 36px 10px 36px',
              borderRadius: '9px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              color: '#0F172A',
              outline: 'none',
              boxSizing: 'border-box',
              backgroundColor: '#F8FAFC',
              transition: 'border 0.15s ease',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#0D47A1';
              e.target.style.backgroundColor = '#FFFFFF';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#CBD5E1';
              e.target.style.backgroundColor = '#F8FAFC';
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#94A3B8',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* =========================================================
          4. ADMIN MANAGEMENT DATA TABLE (WITH SECTION ACCESS COLUMN)
          ========================================================= */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '13px',
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  color: '#475569',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                <th style={{ padding: '14px 18px' }}>Admin ID</th>
                <th style={{ padding: '14px 18px' }}>Admin Name</th>
                <th style={{ padding: '14px 18px' }}>Email Address</th>
                <th style={{ padding: '14px 18px' }}>Mobile No</th>
                <th style={{ padding: '14px 18px' }}>Account Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAdmins.map((admin, idx) => {
                const username =
                  admin.username || (admin.email ? admin.email.split('@')[0] : `admin.${admin.id}`);
                const phone = admin.phone || admin.mobileNumber || '+1 (800) 360-0000';
                const createdDate = admin.createdAt || '2024-01-15';
                const isDropdownOpen = activeDropdownId === admin.id;
                const assignedList = getAdminAssignedSections(admin);
                const hasFullAccess =
                  admin.role === 'super_admin' ||
                  admin.id === 'adm-001' ||
                  assignedList.length >= SYSTEM_SECTIONS.length;

                return (
                  <tr
                    key={admin.id}
                    style={{
                      borderBottom:
                        idx === paginatedAdmins.length - 1
                          ? 'none'
                          : '1px solid #F1F5F9',
                      transition: 'background-color 0.15s ease',
                      backgroundColor: '#FFFFFF',
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.backgroundColor = '#F8FAFC')
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor = '#FFFFFF')
                    }
                  >
                    {/* 1. Admin ID */}
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          fontFamily: "'SFMono-Regular', Consolas, monospace",
                          fontWeight: 700,
                          fontSize: '12px',
                          color: '#0D47A1',
                          backgroundColor: '#EFF6FF',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid #DBEAFE',
                        }}
                      >
                        {admin.id.toUpperCase()}
                      </span>
                    </td>

                    {/* 2. Full Name & Avatar */}
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={
                            admin.avatar ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
                          }
                          alt={admin.fullName || admin.name}
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            backgroundColor: '#E2E8F0',
                            border: '1.5px solid #FFFFFF',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                          }}
                          onError={(e) => {
                            e.target.src =
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';
                          }}
                        />
                        <div>
                          <div
                            style={{
                              fontWeight: 700,
                              color: '#0F172A',
                              fontSize: '13.5px',
                            }}
                          >
                            {admin.fullName || admin.name || 'Admin'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            {admin.roleLabel || 'System Administrator'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 3. Email Address */}
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <a
                        href={`mailto:${admin.email}`}
                        style={{
                          color: '#2563EB',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '13px',
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                        onMouseOut={(e) => (e.currentTarget.style.textDecoration = 'none')}
                      >
                        <Mail size={14} color="#64748B" />
                        <span>{admin.email}</span>
                      </a>
                    </td>

                    {/* 4. Mobile No */}
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <div
                        style={{
                          color: '#334155',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '13px',
                        }}
                      >
                        <Phone size={14} color="#64748B" />
                        <span>{phone}</span>
                      </div>
                    </td>

                    {/* 5. Account Status */}
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <AccountStatusSelect
                        value={admin.status === 'Deactivated' ? 'Inactive' : admin.status || 'Active'}
                        onChange={(nextStatus) => {
                          updateAdminAccount(admin.id, { status: nextStatus });
                          showNotification(
                            `Administrator ${admin.fullName} has been ${nextStatus === 'Active' ? 'activated' : 'deactivated'}.`,
                            nextStatus === 'Active' ? 'success' : 'info'
                          );
                        }}
                      />
                    </td>

                    {/* 6. Action */}
                    <td
                      style={{
                        padding: '14px 18px',
                        whiteSpace: 'nowrap',
                        textAlign: 'right',
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: '8px',
                        }}
                      >
                        {/* 1. View Button */}
                        <button
                          type="button"
                          onClick={() => openDetailsModal(admin)}
                          title="View Admin Details"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #BFDBFE',
                            backgroundColor: '#EFF6FF',
                            color: '#0D47A1',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#DBEAFE';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#EFF6FF';
                          }}
                        >
                          <Eye size={14} color="#0D47A1" />
                          <span>View</span>
                        </button>

                        {/* 2. Edit Button */}
                        <button
                          type="button"
                          onClick={() => openEditModal(admin)}
                          title="Edit Admin"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #BBF7D0',
                            backgroundColor: '#F0FDF4',
                            color: '#059669',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#DCFCE7';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#F0FDF4';
                          }}
                        >
                          <Edit size={14} color="#059669" />
                          <span>Edit</span>
                        </button>

                        {/* 3. Delete Button */}
                        <button
                          type="button"
                          onClick={() => openDeleteDialog(admin)}
                          title="Delete Admin"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #FECACA',
                            backgroundColor: '#FEF2F2',
                            color: '#DC2626',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#FEE2E2';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#FEF2F2';
                          }}
                        >
                          <Trash2 size={14} color="#DC2626" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {paginatedAdmins.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: '48px 20px',
                      textAlign: 'center',
                      color: '#64748B',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '50%',
                          backgroundColor: '#F1F5F9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#94A3B8',
                        }}
                      >
                        <UserX size={24} />
                      </div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                        No administrators found
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px' }}>
                        No admin accounts match your current search query. Try clearing the search or adding a new admin.
                      </div>
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                          }}
                          style={{
                            marginTop: '8px',
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            backgroundColor: '#FFFFFF',
                            color: '#0D47A1',
                            fontSize: '13px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* =========================================================
            PAGINATION FOOTER
            ========================================================= */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '14px 20px',
            borderTop: '1px solid #F1F5F9',
            backgroundColor: '#F8FAFC',
            fontSize: '12.5px',
            color: '#64748B',
          }}
        >
          <div>
            Showing{' '}
            <strong style={{ color: '#0F172A' }}>
              {sortedAdmins.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </strong>{' '}
            to{' '}
            <strong style={{ color: '#0F172A' }}>
              {Math.min(currentPage * pageSize, sortedAdmins.length)}
            </strong>{' '}
            of <strong style={{ color: '#0F172A' }}>{sortedAdmins.length}</strong> administrators
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Page Size Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#334155',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>

            {/* Prev / Next Pagination Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: currentPage <= 1 ? '#F1F5F9' : '#FFFFFF',
                  color: currentPage <= 1 ? '#94A3B8' : '#334155',
                  cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <ChevronLeft size={15} />
              </button>

              <span style={{ fontWeight: 600, color: '#0F172A', padding: '0 4px' }}>
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: currentPage >= totalPages ? '#F1F5F9' : '#FFFFFF',
                  color: currentPage >= totalPages ? '#94A3B8' : '#334155',
                  cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          MODAL 1: ADD NEW ADMIN MODAL (WITH SECTION ACCESS)
          ========================================================= */}
      <AdminModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Administrator"
        subtitle="Provision a system administrator and assign departmental section access."
        maxWidth="740px"
      >
        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Row 1: Full Name & Email */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Full Name <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="text"
                value={addFormData.fullName}
                onChange={(e) => setAddFormData({ ...addFormData, fullName: e.target.value })}
                placeholder="e.g. Dr. Arthur Pendelton"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: addFormErrors.fullName ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {addFormErrors.fullName && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {addFormErrors.fullName}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Email Address <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="email"
                value={addFormData.email}
                onChange={(e) => setAddFormData({ ...addFormData, email: e.target.value })}
                placeholder="e.g. admin.arthur@inocare360.com"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: addFormErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {addFormErrors.email && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {addFormErrors.email}
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Mobile Number & Username */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Mobile Number <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="text"
                value={addFormData.phone}
                onChange={(e) => setAddFormData({ ...addFormData, phone: e.target.value })}
                placeholder="+1 (800) 360-0001"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: addFormErrors.phone ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {addFormErrors.phone && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {addFormErrors.phone}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Username <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94A3B8',
                    fontSize: '13px',
                    fontWeight: 700,
                  }}
                >
                  @
                </span>
                <input
                  type="text"
                  value={addFormData.username}
                  onChange={(e) =>
                    setAddFormData({
                      ...addFormData,
                      username: e.target.value.replace(/^@/, ''),
                    })
                  }
                  placeholder="arthur.pendelton"
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 28px',
                    borderRadius: '8px',
                    border: addFormErrors.username ? '1px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>
              {addFormErrors.username && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {addFormErrors.username}
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Passwords & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            {/* Temporary Password */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>
                  Temp Password <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const pass = generateStrongPassword();
                    setAddFormData({
                      ...addFormData,
                      temporaryPassword: pass,
                      confirmPassword: pass,
                    });
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#0D47A1',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Generate
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showAddPassword ? 'text' : 'password'}
                  value={addFormData.temporaryPassword}
                  onChange={(e) => setAddFormData({ ...addFormData, temporaryPassword: e.target.value })}
                  placeholder="Temporary password"
                  style={{
                    width: '100%',
                    padding: '9px 34px 9px 12px',
                    borderRadius: '8px',
                    border: addFormErrors.temporaryPassword ? '1px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowAddPassword(!showAddPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                >
                  {showAddPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {addFormErrors.temporaryPassword && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {addFormErrors.temporaryPassword}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Confirm Password <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showAddConfirmPassword ? 'text' : 'password'}
                  value={addFormData.confirmPassword}
                  onChange={(e) => setAddFormData({ ...addFormData, confirmPassword: e.target.value })}
                  placeholder="Re-type password"
                  style={{
                    width: '100%',
                    padding: '9px 34px 9px 12px',
                    borderRadius: '8px',
                    border: addFormErrors.confirmPassword ? '1px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowAddConfirmPassword(!showAddConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                >
                  {showAddConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {addFormErrors.confirmPassword && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {addFormErrors.confirmPassword}
                </div>
              )}
            </div>

            {/* Account Status */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Account Status
              </label>
              <select
                value={addFormData.status}
                onChange={(e) => setAddFormData({ ...addFormData, status: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <option value="Active">Active (Ready to login)</option>
                <option value="Inactive">Inactive (Suspended)</option>
                <option value="Pending">Pending (Requires Activation)</option>
              </select>
            </div>
          </div>

          {/* Row 4: SECTION ACCESS SELECTION COMPONENT */}
          <div style={{ marginTop: '4px' }}>
            <SectionAccessSelector
              selectedSections={addFormData.assignedSections}
              onChange={(newSections) =>
                setAddFormData({ ...addFormData, assignedSections: newSections })
              }
            />
            {addFormErrors.assignedSections && (
              <div style={{ fontSize: '12px', color: '#DC2626', marginTop: '6px' }}>
                {addFormErrors.assignedSections}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              marginTop: '12px',
              borderTop: '1px solid #E2E8F0',
              paddingTop: '16px',
            }}
          >
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '9px 22px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 2px 6px rgba(13, 71, 161, 0.3)',
              }}
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>Create Admin</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* =========================================================
          MODAL 2: EDIT ADMIN MODAL (WITH SECTION ACCESS)
          ========================================================= */}
      <AdminModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Administrator: ${selectedAdmin?.fullName || ''}`}
        subtitle="Update administrative contact details and section access permissions."
        maxWidth="740px"
      >
        <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Full Name <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="text"
                value={editFormData.fullName}
                onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: editFormErrors.fullName ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {editFormErrors.fullName && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {editFormErrors.fullName}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Email Address <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: editFormErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {editFormErrors.email && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {editFormErrors.email}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Mobile Number <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="text"
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: editFormErrors.phone ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {editFormErrors.phone && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {editFormErrors.phone}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Username <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94A3B8',
                    fontSize: '13px',
                    fontWeight: 700,
                  }}
                >
                  @
                </span>
                <input
                  type="text"
                  value={editFormData.username}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      username: e.target.value.replace(/^@/, ''),
                    })
                  }
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 28px',
                    borderRadius: '8px',
                    border: editFormErrors.username ? '1px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>
              {editFormErrors.username && (
                <div style={{ fontSize: '11.5px', color: '#DC2626', marginTop: '4px' }}>
                  {editFormErrors.username}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Account Status
              </label>
              <select
                value={editFormData.status}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Section Access Selector */}
          <div style={{ marginTop: '4px' }}>
            <SectionAccessSelector
              selectedSections={editFormData.assignedSections}
              onChange={(newSections) =>
                setEditFormData({ ...editFormData, assignedSections: newSections })
              }
            />
            {editFormErrors.assignedSections && (
              <div style={{ fontSize: '12px', color: '#DC2626', marginTop: '6px' }}>
                {editFormErrors.assignedSections}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              marginTop: '12px',
              borderTop: '1px solid #E2E8F0',
              paddingTop: '16px',
            }}
          >
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '9px 22px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 2px 6px rgba(13, 71, 161, 0.3)',
              }}
            >
              <Check size={16} />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* =========================================================
          MODAL 3: DEDICATED MANAGE SECTION ACCESS MODAL
          ========================================================= */}
      <AdminModal
        isOpen={isSectionAccessModalOpen}
        onClose={() => setIsSectionAccessModalOpen(false)}
        title={`Section Permissions: ${selectedAdmin?.fullName || 'Administrator'}`}
        subtitle="Configure which sections and operational modules this administrator is authorized to access."
        maxWidth="740px"
        footer={
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Changes take effect immediately on next page refresh or login.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsSectionAccessModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSectionAccess}
                style={{
                  padding: '9px 22px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 6px rgba(13, 71, 161, 0.3)',
                }}
              >
                <ShieldCheck size={16} />
                <span>Save Section Access</span>
              </button>
            </div>
          </div>
        }
      >
        {selectedAdmin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Admin Header Card */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <img
                src={
                  selectedAdmin.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
                }
                alt={selectedAdmin.fullName}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                    {selectedAdmin.fullName || selectedAdmin.name}
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '6px',
                      backgroundColor: '#EFF6FF',
                      color: '#0D47A1',
                      border: '1px solid #DBEAFE',
                    }}
                  >
                    {selectedAdmin.id?.toUpperCase()}
                  </span>
                  {renderStatusBadge(selectedAdmin.status)}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  {selectedAdmin.email} • @{selectedAdmin.username}
                </div>
              </div>
            </div>

            {/* Section Access Selector */}
            <SectionAccessSelector
              selectedSections={sectionAccessList}
              onChange={(newList) => setSectionAccessList(newList)}
            />
          </div>
        )}
      </AdminModal>

      {/* =========================================================
          MODAL 4: ADMIN DETAILS PROFILE MODAL
          ========================================================= */}
      <AdminModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title="Administrator Profile"
        subtitle="Complete system credentials, activity log, and section access privileges."
        maxWidth="740px"
        footer={
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setIsDetailsModalOpen(false);
                  openSectionAccessModal(selectedAdmin);
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #BFDBFE',
                  backgroundColor: '#EFF6FF',
                  color: '#0D47A1',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Shield size={15} />
                <span>Configure Sections</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDetailsModalOpen(false);
                  openEditModal(selectedAdmin);
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Edit size={14} />
                <span>Edit Profile</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsDetailsModalOpen(false)}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#F1F5F9',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedAdmin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header Profile Card */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <img
                src={
                  selectedAdmin.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
                }
                alt={selectedAdmin.fullName}
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                    {selectedAdmin.fullName || selectedAdmin.name}
                  </h3>
                  {renderStatusBadge(selectedAdmin.status)}
                </div>
                <div style={{ fontSize: '13px', color: '#64748B', marginTop: '3px' }}>
                  {selectedAdmin.roleLabel || 'System Administrator'} • {selectedAdmin.department || 'Central Administration'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                  <span
                    style={{
                      fontFamily: "'SFMono-Regular', Consolas, monospace",
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#0D47A1',
                      backgroundColor: '#EFF6FF',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid #DBEAFE',
                    }}
                  >
                    ID: {selectedAdmin.id.toUpperCase()}
                  </span>
                  <span style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                    @{selectedAdmin.username || (selectedAdmin.email ? selectedAdmin.email.split('@')[0] : '')}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Grid Info */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
              }}
            >
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                  Email Address
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '4px' }}>
                  {selectedAdmin.email}
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                  Mobile Number
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '4px' }}>
                  {selectedAdmin.phone || selectedAdmin.mobileNumber || '+1 (800) 360-0000'}
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                  Created Date
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '4px' }}>
                  {selectedAdmin.createdAt || '2024-01-15'}
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                  Last Login Activity
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0D47A1', marginTop: '4px' }}>
                  {selectedAdmin.lastLogin || 'Never'}
                </div>
              </div>
            </div>

            {/* Assigned Section Access & Privileges Card */}
            {(() => {
              const assigned = getAdminAssignedSections(selectedAdmin);
              return (
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#F8FAFC',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '12px',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                        Assigned Section Privileges (विभागांचे ॲक्सेस)
                      </h4>
                      <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
                        {assigned.length} of {SYSTEM_SECTIONS.length} operational sections authorized
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                      gap: '8px',
                    }}
                  >
                    {SYSTEM_SECTIONS.map((sec) => {
                      const hasAccess = assigned.includes(sec.id);
                      return (
                        <div
                          key={sec.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            backgroundColor: hasAccess ? '#FFFFFF' : '#F1F5F9',
                            border: hasAccess ? '1px solid #CBD5E1' : '1px dashed #CBD5E1',
                            opacity: hasAccess ? 1 : 0.55,
                          }}
                        >
                          {hasAccess ? (
                            <CheckCircle2 size={16} color="#059669" />
                          ) : (
                            <Lock size={14} color="#94A3B8" />
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '12px',
                                fontWeight: hasAccess ? 700 : 500,
                                color: hasAccess ? '#0F172A' : '#64748B',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {sec.label}
                            </div>
                          </div>
                          {hasAccess ? (
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 700,
                                color: '#059669',
                                backgroundColor: '#ECFDF5',
                                padding: '2px 6px',
                                borderRadius: '4px',
                              }}
                            >
                              Allowed
                            </span>
                          ) : (
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 600,
                                color: '#94A3B8',
                              }}
                            >
                              Locked
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </AdminModal>

      {/* =========================================================
          MODAL 5: RESET PASSWORD MODAL
          ========================================================= */}
      <AdminModal
        isOpen={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        title={`Reset Password: ${selectedAdmin?.fullName || ''}`}
        subtitle="Set a secure temporary password for this administrator account."
        maxWidth="500px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', width: '100%' }}>
            <button
              type="button"
              onClick={() => setIsResetPasswordModalOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleResetPasswordSubmit}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <KeyRound size={16} />
              <span>Confirm Password Reset</span>
            </button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>
                New Temporary Password
              </label>
              <button
                type="button"
                onClick={() => setNewTempPassword(generateStrongPassword())}
                style={{
                  border: 'none',
                  background: 'none',
                  color: '#0D47A1',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <RefreshCw size={12} />
                Generate Random
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showResetPassword ? 'text' : 'password'}
                value={newTempPassword}
                onChange={(e) => setNewTempPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 70px 9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  fontFamily: "'SFMono-Regular', Consolas, monospace",
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowResetPassword(!showResetPassword)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex',
                  }}
                  title={showResetPassword ? 'Hide password' : 'Show password'}
                >
                  {showResetPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(newTempPassword);
                    showNotification('Password copied to clipboard!', 'info');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0D47A1',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex',
                  }}
                  title="Copy password"
                >
                  <Copy size={15} />
                </button>
              </div>
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12.5px',
              color: '#334155',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={requirePasswordChange}
              onChange={(e) => setRequirePasswordChange(e.target.checked)}
              style={{ accentColor: '#0D47A1', cursor: 'pointer' }}
            />
            Require administrator to change password on first login
          </label>
        </div>
      </AdminModal>

      {/* =========================================================
          MODAL 6: DELETE CONFIRMATION DIALOG
          ========================================================= */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Administrator Account"
        message={`Are you sure you want to delete administrator "${selectedAdmin?.fullName || 'this user'}" (@${selectedAdmin?.username})? This action cannot be undone.`}
        confirmText="Yes, Delete Admin"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}
