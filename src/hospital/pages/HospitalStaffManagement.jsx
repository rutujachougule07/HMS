import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  Clock,
  Building2,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Shield,
  Briefcase,
  AlertCircle,
  X,
  Eye,
  Calendar,
  Users,
  Award,
  MapPin,
  HeartPulse,
  Stethoscope,
  ChevronRight,
  ArrowRight,
  Check,
  RefreshCw,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function HospitalStaffManagement() {
  const { staff, addStaff, updateStaff, deleteStaff, toggleStaffStatus } = useHospital();

  // Active view tab: 'directory' | 'attendance'
  const [activeTab, setActiveTab] = useState('directory');

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedShift, setSelectedShift] = useState('ALL');
  const [selectedAttendance, setSelectedAttendance] = useState('ALL');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addStep, setAddStep] = useState(1); // 1: Details, 2: Department & Shift
  const [editingStaff, setEditingStaff] = useState(null);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [deletingStaffId, setDeletingStaffId] = useState(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // New Staff Multi-step Form State
  const [newStaff, setNewStaff] = useState({
    fullName: '',
    role: 'Nurse',
    designation: 'Senior Staff Nurse (GNM / B.Sc)',
    gender: 'Female',
    mobileNumber: '',
    email: '',
    department: 'Critical Care & ICU',
    shift: 'Morning (08:00 - 16:00)',
    attendance: 'Present',
    qualification: 'B.Sc. Nursing',
    address: '',
    emergencyContact: '',
    joiningDate: new Date().toISOString().split('T')[0],
    employmentStatus: 'Active',
  });

  // Pre-configured options
  const roleCategories = [
    { value: 'ALL', label: 'All Staff Categories' },
    { value: 'Nurse', label: 'Nurses (Staff / Head / ICU)' },
    { value: 'Receptionist', label: 'Receptionists & Front-Desk' },
    { value: 'Lab Technician', label: 'Laboratory & Diagnostic Techs' },
    { value: 'Pharmacist', label: 'Pharmacists & Dispensary' },
    { value: 'Billing Staff', label: 'Billing & TPA Insurance' },
    { value: 'Support Staff', label: 'Ward Assistants & Support' },
  ];

  const departmentList = [
    'Critical Care & ICU',
    'Emergency & Trauma Care',
    'Patient Registration & Front Desk',
    'General Medical Ward (Male/Female)',
    'Cardiology Ward (Wing A)',
    'Neurology High Dependency Unit',
    'Orthopedic Post-Op Ward',
    'Pathology & Diagnostic Laboratory',
    'Pharmacy & Clinical Pharmacology',
    'Hospital Billing & Insurance TPA',
    'Pediatrics & Neonatal Care',
  ];

  const shiftOptions = [
    { value: 'Morning (08:00 - 16:00)', label: 'Morning Shift (08:00 - 16:00)', icon: Sun, color: '#D97706' },
    { value: 'Evening (16:00 - 00:00)', label: 'Evening Shift (16:00 - 00:00)', icon: Sunset, color: '#7C3AED' },
    { value: 'Night (00:00 - 08:00)', label: 'Night Shift (00:00 - 08:00)', icon: Moon, color: '#065F46' },
    { value: 'General (09:00 - 18:00)', label: 'General Shift (09:00 - 18:00)', icon: Clock, color: '#059669' },
  ];

  // Helper to normalize staff record fields safely
  const getStaffName = (s) => s.fullName || s.name || 'Staff Member';
  const getStaffPhone = (s) => s.mobileNumber || s.phone || '—';
  const getStaffRole = (s) => s.designation || s.role || 'Staff Nurse';
  const getStaffCategory = (s) => s.role || 'Staff';
  const getStaffStatus = (s) => s.employmentStatus || s.status || 'Active';
  const getStaffShift = (s) => s.shift || 'Morning (08:00 - 16:00)';
  const getStaffAttendance = (s) => s.attendance || 'Present';

  // Metrics calculation
  const totalStaffCount = staff.length;
  const presentCount = staff.filter((s) => getStaffAttendance(s) === 'Present').length;
  const onLeaveCount = staff.filter((s) => getStaffAttendance(s) === 'On Leave' || getStaffStatus(s) === 'On Leave').length;
  const morningShiftCount = staff.filter((s) => getStaffShift(s).includes('Morning')).length;

  // Filtered staff list
  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const name = getStaffName(s).toLowerCase();
      const id = (s.id || '').toLowerCase();
      const dept = (s.department || '').toLowerCase();
      const role = getStaffRole(s).toLowerCase();
      const phone = getStaffPhone(s).toLowerCase();
      const q = searchTerm.toLowerCase();

      const matchesSearch = !q || name.includes(q) || id.includes(q) || dept.includes(q) || role.includes(q) || phone.includes(q);

      const category = getStaffCategory(s);
      const matchesRole =
        selectedRole === 'ALL' ||
        category === selectedRole ||
        (selectedRole === 'Nurse' && (category.includes('Nurse') || role.includes('nurse'))) ||
        (selectedRole === 'Receptionist' && (category.includes('Reception') || role.includes('reception')));

      const matchesDept = selectedDept === 'ALL' || s.department === selectedDept;
      const matchesShift = selectedShift === 'ALL' || getStaffShift(s).includes(selectedShift);
      const matchesAttendance = selectedAttendance === 'ALL' || getStaffAttendance(s) === selectedAttendance;

      return matchesSearch && matchesRole && matchesDept && matchesShift && matchesAttendance;
    });
  }, [staff, searchTerm, selectedRole, selectedDept, selectedShift, selectedAttendance]);

  // Handle Add Staff multi-step submission
  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newStaff.fullName.trim()) {
      showToast('Please enter Staff Full Name');
      return;
    }
    if (!newStaff.mobileNumber.trim()) {
      showToast('Please enter Staff Mobile Number');
      return;
    }
    if (!newStaff.department) {
      showToast('Please assign a department');
      return;
    }

    const created = addStaff({
      fullName: newStaff.fullName,
      name: newStaff.fullName,
      role: newStaff.role,
      designation: newStaff.designation,
      gender: newStaff.gender,
      mobileNumber: newStaff.mobileNumber,
      phone: newStaff.mobileNumber,
      email: newStaff.email || `${newStaff.fullName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@central.inocare.com`,
      department: newStaff.department,
      shift: newStaff.shift,
      attendance: newStaff.attendance || 'Present',
      qualification: newStaff.qualification || 'Certified Professional',
      address: newStaff.address || 'Hospital Staff Quarters / Pune',
      emergencyContact: newStaff.emergencyContact || 'Available on institutional records',
      joiningDate: newStaff.joiningDate || new Date().toISOString().split('T')[0],
      employmentStatus: 'Active',
      status: 'Active',
    });

    showToast(`Staff member registered successfully! ID: ${created.id}`);
    setIsAddModalOpen(false);
    setAddStep(1);

    // Reset form
    setNewStaff({
      fullName: '',
      role: 'Nurse',
      designation: 'Senior Staff Nurse (GNM / B.Sc)',
      gender: 'Female',
      mobileNumber: '',
      email: '',
      department: 'Critical Care & ICU',
      shift: 'Morning (08:00 - 16:00)',
      attendance: 'Present',
      qualification: 'B.Sc. Nursing',
      address: '',
      emergencyContact: '',
      joiningDate: new Date().toISOString().split('T')[0],
      employmentStatus: 'Active',
    });
  };

  // Handle Edit Staff submission
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingStaff) return;
    updateStaff(editingStaff.id, {
      fullName: editingStaff.fullName || editingStaff.name,
      name: editingStaff.fullName || editingStaff.name,
      mobileNumber: editingStaff.mobileNumber || editingStaff.phone,
      phone: editingStaff.mobileNumber || editingStaff.phone,
      designation: editingStaff.designation || editingStaff.role,
      role: editingStaff.role || editingStaff.designation,
      department: editingStaff.department,
      shift: editingStaff.shift,
      attendance: editingStaff.attendance,
      qualification: editingStaff.qualification,
      address: editingStaff.address,
      emergencyContact: editingStaff.emergencyContact,
      employmentStatus: editingStaff.employmentStatus || editingStaff.status,
      status: editingStaff.employmentStatus || editingStaff.status,
    });
    showToast(`Staff details updated for ${getStaffName(editingStaff)}`);
    setEditingStaff(null);
  };

  // Quick Attendance Switcher
  const handleQuickAttendanceChange = (staffId, newStatus) => {
    updateStaff(staffId, { attendance: newStatus });
    showToast(`Attendance marked as ${newStatus}`);
  };

  // Quick Shift Switcher
  const handleQuickShiftChange = (staffId, newShift) => {
    updateStaff(staffId, { shift: newShift });
    showToast(`Duty shift updated to ${newShift.split(' ')[0]}`);
  };

  // Mark all active staff as present
  const handleMarkAllPresent = () => {
    staff.forEach((s) => {
      if (getStaffStatus(s) === 'Active') {
        updateStaff(s.id, { attendance: 'Present' });
      }
    });
    showToast('All active staff members marked Present for today');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={16} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(0, 104, 74, 0.25)',
            }}
          >
            <UserCheck size={24} />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.02em',
              }}
            >
              Staff Management
            </h1>
            <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
              Institutional staff directory, department allocation, nurse & receptionist profiles, and shift & attendance management
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setAddStep(1);
            setIsAddModalOpen(true);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#00684A',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '11px 20px',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0, 104, 74, 0.25)',
            transition: 'all 0.15s ease',
          }}
        >
          <Plus size={18} /> Add New Staff
        </button>
      </div>



      {/* Summary KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Total Registered Staff</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
              {totalStaffCount}
            </div>
            <div style={{ fontSize: '11px', color: '#007A52', fontWeight: 600, marginTop: '2px' }}>
              Nurses, Receptionists & Techs
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#ECFDF5',
              color: '#007A52',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Users size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Present On Duty Today</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#059669', marginTop: '2px' }}>
              {presentCount} / {totalStaffCount}
            </div>
            <div style={{ fontSize: '11px', color: '#059669', fontWeight: 600, marginTop: '2px' }}>
              {Math.round((presentCount / (totalStaffCount || 1)) * 100)}% Institutional Attendance
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Morning Duty Shift</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#D97706', marginTop: '2px' }}>
              {morningShiftCount} Staff
            </div>
            <div style={{ fontSize: '11px', color: '#D97706', fontWeight: 600, marginTop: '2px' }}>
              Active on morning roster (08:00 - 16:00)
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#FEF3C7',
              color: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sun size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>On Leave / Absent</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: onLeaveCount > 0 ? '#DC2626' : '#64748B', marginTop: '2px' }}>
              {onLeaveCount} Staff
            </div>
            <div style={{ fontSize: '11px', color: onLeaveCount > 0 ? '#DC2626' : '#64748B', fontWeight: 600, marginTop: '2px' }}>
              Approved leaves and off-duty logs
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: onLeaveCount > 0 ? '#FEF2F2' : '#F1F5F9',
              color: onLeaveCount > 0 ? '#DC2626' : '#64748B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Calendar size={20} />
          </div>
        </div>
      </div>

      {/* Tab Switcher & Quick Actions */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          borderBottom: '2px solid #E2E8F0',
          paddingBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: activeTab === 'directory' ? '#007A52' : '#F1F5F9',
              color: activeTab === 'directory' ? '#FFFFFF' : '#475569',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Users size={16} /> Staff Directory ({staff.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: activeTab === 'attendance' ? '#007A52' : '#F1F5F9',
              color: activeTab === 'attendance' ? '#FFFFFF' : '#475569',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Clock size={16} /> Shift & Daily Attendance Tracker
          </button>
        </div>

        {activeTab === 'attendance' && (
          <button
            type="button"
            onClick={handleMarkAllPresent}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #A7F3D0',
              backgroundColor: '#ECFDF5',
              color: '#065F46',
              fontWeight: 700,
              fontSize: '12.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Check size={14} /> Mark All Active Staff Present
          </button>
        )}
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
            placeholder="Search staff by name, role, department or mobile..."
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
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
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
            {roleCategories.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>

          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              outline: 'none',
              maxWidth: '180px',
            }}
          >
            <option value="ALL">All Departments</option>
            {departmentList.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={selectedShift}
            onChange={(e) => setSelectedShift(e.target.value)}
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
            <option value="ALL">All Shifts</option>
            <option value="Morning">Morning Shift</option>
            <option value="Evening">Evening Shift</option>
            <option value="Night">Night Shift</option>
            <option value="General">General Shift</option>
          </select>

          {activeTab === 'attendance' && (
            <select
              value={selectedAttendance}
              onChange={(e) => setSelectedAttendance(e.target.value)}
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
              <option value="ALL">All Attendance</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="On Leave">On Leave</option>
              <option value="Half Day">Half Day</option>
            </select>
          )}
        </div>
      </div>

      {/* VIEW TAB 1: STAFF DIRECTORY */}
      {activeTab === 'directory' && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '950px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>
                    Staff ID
                  </th>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Staff Member & Designation
                  </th>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Department
                  </th>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Duty Shift
                  </th>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Contact
                  </th>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Status
                  </th>
                  <th style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'right' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '48px', textAlign: 'center', color: '#94A3B8' }}>
                      <Users size={36} color="#CBD5E1" style={{ margin: '0 auto 10px' }} />
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155' }}>No staff members match the selected criteria</div>
                      <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>Try resetting filters or use the Add New Staff button</div>
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((item, idx) => {
                    const name = getStaffName(item);
                    const phone = getStaffPhone(item);
                    const designation = getStaffRole(item);
                    const status = getStaffStatus(item);
                    const shift = getStaffShift(item);
                    const isActive = status === 'Active';

                    return (
                      <tr
                        key={item.id || idx}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFCFF',
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        {/* Staff ID */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              fontFamily: 'monospace',
                              fontWeight: 800,
                              fontSize: '12px',
                              backgroundColor: '#ECFDF5',
                              color: '#007A52',
                              padding: '3px 8px',
                              borderRadius: '6px',
                            }}
                          >
                            {item.id}
                          </span>
                        </td>

                        {/* Staff Member & Role */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={item.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                              alt={name}
                              style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '1.5px solid #007A52',
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <div
                                style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px', cursor: 'pointer' }}
                                onClick={() => setViewingStaff(item)}
                                title="Click to view full dossier"
                              >
                                {name}
                              </div>
                              <div style={{ fontSize: '11px', color: '#007A52', fontWeight: 600 }}>
                                {designation}
                              </div>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                                {item.gender} • {item.qualification || 'Certified Staff'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#1E293B', fontWeight: 600 }}>
                            <Building2 size={13} color="#64748B" />
                            <span>{item.department || 'General Ward'}</span>
                          </div>
                        </td>

                        {/* Duty Shift */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              color: shift.includes('Morning') ? '#B45309' : shift.includes('Night') ? '#065F46' : '#6B21A8',
                              backgroundColor: shift.includes('Morning') ? '#FEF3C7' : shift.includes('Night') ? '#ECFDF5' : '#F5F3FF',
                              border: `1px solid ${shift.includes('Morning') ? '#FDE68A' : shift.includes('Night') ? '#A7F3D0' : '#DDD6FE'}`,
                              padding: '3px 10px',
                              borderRadius: '9999px',
                            }}
                          >
                            <Clock size={12} />
                            <span>{shift.split(' ')[0]}</span>
                          </span>
                          <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '3px' }}>
                            {shift.includes('(') ? shift.slice(shift.indexOf('(')) : ''}
                          </div>
                        </td>

                        {/* Contact */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 600, color: '#1E293B' }}>
                            <Phone size={12} color="#007A52" />
                            <span>{phone}</span>
                          </div>
                          {item.email && (
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                              {item.email}
                            </div>
                          )}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => toggleStaffStatus(item.id)}
                            title="Click to toggle active status"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '4px 12px',
                              borderRadius: '9999px',
                              fontSize: '11px',
                              fontWeight: 800,
                              border: `1px solid ${isActive ? '#A7F3D0' : '#E2E8F0'}`,
                              backgroundColor: isActive ? '#ECFDF5' : '#F1F5F9',
                              color: isActive ? '#065F46' : '#64748B',
                              cursor: 'pointer',
                            }}
                          >
                            <span
                              style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                backgroundColor: isActive ? '#059669' : '#64748B',
                                flexShrink: 0,
                              }}
                            />
                            <span>{status}</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 18px', verticalAlign: 'middle', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => setViewingStaff(item)}
                              title="View Staff Dossier"
                              style={{
                                padding: '6px 8px',
                                borderRadius: '6px',
                                border: '1px solid #A7F3D0',
                                backgroundColor: '#ECFDF5',
                                color: '#065F46',
                                cursor: 'pointer',
                              }}
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingStaff({ ...item })}
                              title="Edit Staff Details"
                              style={{
                                padding: '6px 8px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: '#FFFFFF',
                                color: '#334155',
                                cursor: 'pointer',
                              }}
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingStaffId(item.id)}
                              title="Remove Staff Member"
                              style={{
                                padding: '6px 8px',
                                borderRadius: '6px',
                                border: '1px solid #FECACA',
                                backgroundColor: '#FEF2F2',
                                color: '#DC2626',
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW TAB 2: SHIFT & ATTENDANCE TRACKER */}
      {activeTab === 'attendance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Shift Duty Roster Banner */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '14px',
            }}
          >
            {shiftOptions.map((sh) => {
              const ShiftIcon = sh.icon;
              const countInShift = staff.filter((s) => getStaffShift(s).includes(sh.value.split(' ')[0])).length;
              return (
                <div
                  key={sh.value}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>{sh.label}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                      {countInShift} Staff Allocated
                    </div>
                  </div>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: `${sh.color}15`,
                      color: sh.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ShiftIcon size={18} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Attendance & Shift Roster Table */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '14px', color: '#0F172A' }}>Daily Shift & Attendance Control Console</strong>
                <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                  Update today's clinical attendance and reassign operational duty shifts in real time
                </div>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#007A52', backgroundColor: '#ECFDF5', padding: '4px 10px', borderRadius: '6px' }}>
                Date: {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                    <th style={{ padding: '12px 18px', fontSize: '12px', fontWeight: 700, color: '#475569' }}>Staff Member</th>
                    <th style={{ padding: '12px 18px', fontSize: '12px', fontWeight: 700, color: '#475569' }}>Department</th>
                    <th style={{ padding: '12px 18px', fontSize: '12px', fontWeight: 700, color: '#475569' }}>Assign Shift</th>
                    <th style={{ padding: '12px 18px', fontSize: '12px', fontWeight: 700, color: '#475569' }}>Mark Daily Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaff.map((item, idx) => {
                    const name = getStaffName(item);
                    const shift = getStaffShift(item);
                    const attendance = getStaffAttendance(item);

                    return (
                      <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFCFF' }}>
                        <td style={{ padding: '12px 18px', verticalAlign: 'middle' }}>
                          <strong style={{ fontSize: '13px', color: '#0F172A' }}>{name}</strong>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            {item.id} • {getStaffRole(item)}
                          </div>
                        </td>

                        <td style={{ padding: '12px 18px', verticalAlign: 'middle' }}>
                          <span style={{ fontSize: '12px', color: '#334155', fontWeight: 600 }}>
                            {item.department}
                          </span>
                        </td>

                        {/* Shift Selector */}
                        <td style={{ padding: '12px 18px', verticalAlign: 'middle' }}>
                          <select
                            value={shift}
                            onChange={(e) => handleQuickShiftChange(item.id, e.target.value)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: '8px',
                              border: '1px solid #CBD5E1',
                              fontSize: '12px',
                              backgroundColor: '#FFFFFF',
                              color: '#1E293B',
                              fontWeight: 600,
                              outline: 'none',
                              cursor: 'pointer',
                            }}
                          >
                            {shiftOptions.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Attendance Quick Radio Buttons */}
                        <td style={{ padding: '12px 18px', verticalAlign: 'middle' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {[
                              { label: 'Present', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' },
                              { label: 'Absent', color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' },
                              { label: 'On Leave', color: '#D97706', bg: '#FEF3C7', border: '#FDE68A' },
                              { label: 'Half Day', color: '#0F766E', bg: '#F0FDFA', border: '#99F6E4' },
                            ].map((att) => {
                              const isSelected = attendance === att.label;
                              return (
                                <button
                                  key={att.label}
                                  type="button"
                                  onClick={() => handleQuickAttendanceChange(item.id, att.label)}
                                  style={{
                                    padding: '5px 10px',
                                    borderRadius: '6px',
                                    border: `1px solid ${isSelected ? att.color : att.border}`,
                                    backgroundColor: isSelected ? att.color : att.bg,
                                    color: isSelected ? '#FFFFFF' : att.color,
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                  }}
                                >
                                  {att.label}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MULTI-STEP ADD STAFF MODAL */}
      {isAddModalOpen && (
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
              maxWidth: '580px',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                  Register New Hospital Staff
                </h2>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  Flow: Add Staff → Enter Details → Assign Department & Shift → Save
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Step Tabs Indicator */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
                marginBottom: '20px',
              }}
            >
              <div
                onClick={() => setAddStep(1)}
                style={{
                  padding: '10px 14px',
                  borderRadius: '10px',
                  backgroundColor: addStep === 1 ? '#ECFDF5' : '#F8FAFC',
                  border: `1.5px solid ${addStep === 1 ? '#007A52' : '#E2E8F0'}`,
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: addStep === 1 ? '#007A52' : '#64748B' }}>
                  STEP 1
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>Personal & Contact Details</div>
              </div>

              <div
                onClick={() => {
                  if (newStaff.fullName && newStaff.mobileNumber) setAddStep(2);
                  else showToast('Please enter Name and Contact first');
                }}
                style={{
                  padding: '10px 14px',
                  borderRadius: '10px',
                  backgroundColor: addStep === 2 ? '#ECFDF5' : '#F8FAFC',
                  border: `1.5px solid ${addStep === 2 ? '#007A52' : '#E2E8F0'}`,
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: addStep === 2 ? '#007A52' : '#64748B' }}>
                  STEP 2
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>Assign Department & Shift</div>
              </div>
            </div>

            <form onSubmit={handleAddSubmit}>
              {/* STEP 1: Personal & Contact Details */}
              {addStep === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Staff Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sister Sunita Patil or Nurse Emily Watson"
                      value={newStaff.fullName}
                      onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Staff Category *
                      </label>
                      <select
                        value={newStaff.role}
                        onChange={(e) => {
                          const r = e.target.value;
                          let defaultDesig = 'Staff Nurse';
                          if (r === 'Receptionist') defaultDesig = 'Patient Registration & Front-Desk Receptionist';
                          else if (r === 'Lab Technician') defaultDesig = 'Chief Laboratory Technologist (MLT)';
                          else if (r === 'Pharmacist') defaultDesig = 'Registered Clinical Pharmacist';
                          else if (r === 'Billing Staff') defaultDesig = 'Senior Billing & TPA Executive';
                          else if (r === 'Support Staff') defaultDesig = 'Ward Assistant / Nursing Aide';
                          setNewStaff({ ...newStaff, role: r, designation: defaultDesig });
                        }}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                      >
                        <option value="Nurse">Nurse (Staff / Head / ICU)</option>
                        <option value="Receptionist">Receptionist / Front Desk</option>
                        <option value="Lab Technician">Lab / Pathology Technician</option>
                        <option value="Pharmacist">Pharmacist / Dispensary</option>
                        <option value="Billing Staff">Billing & Accounts Executive</option>
                        <option value="Support Staff">Ward Assistant / Housekeeping</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Gender *
                      </label>
                      <select
                        value={newStaff.gender}
                        onChange={(e) => setNewStaff({ ...newStaff, gender: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Designation Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Head Clinical Nurse Specialist or Front Desk Coordinator"
                      value={newStaff.designation}
                      onChange={(e) => setNewStaff({ ...newStaff, designation: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98XXXXXXXX"
                        value={newStaff.mobileNumber}
                        onChange={(e) => setNewStaff({ ...newStaff, mobileNumber: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="staff@inocare.com"
                        value={newStaff.email}
                        onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Residential Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sector 4, Kalyani Nagar, Pune"
                      value={newStaff.address}
                      onChange={(e) => setNewStaff({ ...newStaff, address: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#F1F5F9', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newStaff.fullName || !newStaff.mobileNumber) {
                          showToast('Please fill Staff Full Name and Mobile Number');
                          return;
                        }
                        setAddStep(2);
                      }}
                      style={{
                        padding: '9px 20px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#00684A',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      Next: Assign Department <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Assign Department & Shift */}
              {addStep === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Assign Hospital Department *
                    </label>
                    <select
                      value={newStaff.department}
                      onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                    >
                      {departmentList.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Duty Shift Schedule *
                      </label>
                      <select
                        value={newStaff.shift}
                        onChange={(e) => setNewStaff({ ...newStaff, shift: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                      >
                        {shiftOptions.map((sh) => (
                          <option key={sh.value} value={sh.value}>
                            {sh.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Qualification / Degree
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. B.Sc Nursing, GNM, DMLT"
                        value={newStaff.qualification}
                        onChange={(e) => setNewStaff({ ...newStaff, qualification: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Joining Date
                      </label>
                      <input
                        type="date"
                        value={newStaff.joiningDate}
                        onChange={(e) => setNewStaff({ ...newStaff, joiningDate: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Today's Attendance Status
                      </label>
                      <select
                        value={newStaff.attendance}
                        onChange={(e) => setNewStaff({ ...newStaff, attendance: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                      >
                        <option value="Present">Present</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Absent">Absent</option>
                        <option value="Half Day">Half Day</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Emergency Contact Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. +91 98220 99999 (Spouse / Guardian)"
                      value={newStaff.emergencyContact}
                      onChange={(e) => setNewStaff({ ...newStaff, emergencyContact: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setAddStep(1)}
                      style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#F1F5F9', fontWeight: 600, cursor: 'pointer' }}
                    >
                      ← Back to Details
                    </button>
                    <button
                      type="submit"
                      style={{
                        padding: '10px 22px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#00684A',
                        color: '#FFFFFF',
                        fontWeight: 800,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(0, 104, 74, 0.25)',
                      }}
                    >
                      Save Staff & Add to List
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* EDIT STAFF MODAL */}
      {editingStaff && (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                  Update Staff Details
                </h2>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  Staff ID: <strong>{editingStaff.id}</strong> • Editing profile
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Staff Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editingStaff.fullName || editingStaff.name || ''}
                  onChange={(e) => setEditingStaff({ ...editingStaff, fullName: e.target.value, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Designation
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStaff.designation || editingStaff.role || ''}
                    onChange={(e) => setEditingStaff({ ...editingStaff, designation: e.target.value, role: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Department
                  </label>
                  <select
                    value={editingStaff.department || 'General Ward'}
                    onChange={(e) => setEditingStaff({ ...editingStaff, department: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    {departmentList.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={editingStaff.mobileNumber || editingStaff.phone || ''}
                    onChange={(e) => setEditingStaff({ ...editingStaff, mobileNumber: e.target.value, phone: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Duty Shift
                  </label>
                  <select
                    value={editingStaff.shift || 'Morning (08:00 - 16:00)'}
                    onChange={(e) => setEditingStaff({ ...editingStaff, shift: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    {shiftOptions.map((sh) => (
                      <option key={sh.value} value={sh.value}>
                        {sh.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Today's Attendance
                  </label>
                  <select
                    value={editingStaff.attendance || 'Present'}
                    onChange={(e) => setEditingStaff({ ...editingStaff, attendance: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Half Day">Half Day</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Employment Status
                  </label>
                  <select
                    value={editingStaff.employmentStatus || editingStaff.status || 'Active'}
                    onChange={(e) => setEditingStaff({ ...editingStaff, employmentStatus: e.target.value, status: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#F1F5F9', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#00684A',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW DOSSIER MODAL */}
      {viewingStaff && (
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
              maxWidth: '540px',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
          >
            {/* Header Banner */}
            <div style={{ background: 'linear-gradient(135deg, #007A52 0%, #00684A 100%)', padding: '24px', color: '#FFFFFF', position: 'relative' }}>
              <button
                type="button"
                onClick={() => setViewingStaff(null)}
                style={{
                  position: 'absolute',
                  top: '18px',
                  right: '18px',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <img
                  src={viewingStaff.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                  alt={getStaffName(viewingStaff)}
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #FFFFFF',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                  }}
                />
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 800, backgroundColor: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px' }}>
                    {viewingStaff.id}
                  </span>
                  <h3 style={{ margin: '4px 0 2px', fontSize: '18px', fontWeight: 800 }}>
                    {getStaffName(viewingStaff)}
                  </h3>
                  <div style={{ fontSize: '12.5px', color: '#E0F2FE' }}>
                    {getStaffRole(viewingStaff)}
                  </div>
                </div>
              </div>
            </div>

            {/* Details Grid */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Assigned Department</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                    {viewingStaff.department || 'General Ward'}
                  </div>
                </div>

                <div style={{ backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Duty Shift Schedule</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#D97706', marginTop: '2px' }}>
                    {getStaffShift(viewingStaff)}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Contact Number</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                    {getStaffPhone(viewingStaff)}
                  </div>
                </div>

                <div style={{ backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Today's Attendance</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>
                    ● {getStaffAttendance(viewingStaff)}
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Qualifications & Credentials</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  {viewingStaff.qualification || 'Certified Healthcare Professional'}
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Residential Address & Emergency Contact</div>
                <div style={{ fontSize: '12.5px', color: '#0F172A', marginTop: '2px' }}>
                  {viewingStaff.address || 'Kalyani Nagar, Pune, Maharashtra'}
                </div>
                {viewingStaff.emergencyContact && (
                  <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                    Emergency: <strong>{viewingStaff.emergencyContact}</strong>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setViewingStaff(null)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#00684A',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Close Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingStaffId && (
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
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '400px',
              width: '100%',
              textAlign: 'center',
            }}
          >
            <AlertCircle size={44} color="#DC2626" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: '#0F172A', fontWeight: 800 }}>
              Remove Staff Member?
            </h3>
            <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748B' }}>
              Are you sure you want to remove staff member <strong>{deletingStaffId}</strong> from the institutional hospital roster?
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setDeletingStaffId(null)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteStaff(deletingStaffId);
                  showToast(`Staff member ${deletingStaffId} removed`);
                  setDeletingStaffId(null);
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#DC2626',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
