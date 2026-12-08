import React, { useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Check,
  X,
  Save,
  Lock,
  Plus,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import StatusBadge from '../components/StatusBadge';

export default function RolesPermissions() {
  const { roles, updateRolePermissions } = useAdmin();
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id || 'role-super-admin');
  const [rolePermissions, setRolePermissions] = useState(() => {
    const map = {};
    roles.forEach((r) => {
      map[r.id] = { ...r.permissions };
    });
    return map;
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];
  const currentPerms = rolePermissions[selectedRoleId] || {};

  const modules = [
    { key: 'dashboard', label: 'Command Dashboard' },
    { key: 'users', label: 'User Directory' },
    { key: 'admin-management', label: 'Admin Staffing' },
    { key: 'doctors', label: 'Doctor Management' },
    { key: 'hospitals', label: 'Hospital Network' },
    { key: 'patients', label: 'Patient Medical Records (EHR)' },
    { key: 'labs', label: 'Diagnostic Labs & Tests' },
    { key: 'pharmacies', label: 'Pharmacies & Inventory' },
    { key: 'appointments', label: 'Appointments & Scheduling' },
    { key: 'payments', label: 'Payments & Financial Ledger' },
    { key: 'reports', label: 'Analytics & Audit Reports' },
    { key: 'cms', label: 'Health Content (CMS)' },
    { key: 'notifications', label: 'Alert Broadcasting' },
    { key: 'roles-permissions', label: 'Roles & Privileges' },
    { key: 'settings', label: 'System Configuration' },
  ];

  const permissionActions = ['view', 'add', 'edit', 'delete', 'approve', 'export'];

  const handleToggle = (moduleKey, action) => {
    // If Super Admin, keep everything enabled
    if (selectedRoleId === 'role-super-admin') return;

    setRolePermissions((prev) => {
      const roleObj = { ...prev[selectedRoleId] };
      const currentModuleActions = roleObj[moduleKey] ? [...roleObj[moduleKey]] : [];

      if (currentModuleActions.includes(action)) {
        roleObj[moduleKey] = currentModuleActions.filter((a) => a !== action);
      } else {
        roleObj[moduleKey] = [...currentModuleActions, action];
      }

      return {
        ...prev,
        [selectedRoleId]: roleObj,
      };
    });
  };

  const handleSaveChanges = () => {
    updateRolePermissions(selectedRoleId, rolePermissions[selectedRoleId]);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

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
            Role-Based Access Control (RBAC)
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Enforce granular department permissions across all 15 operational modules.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveChanges}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '10px',
            backgroundColor: savedSuccess ? '#10B981' : '#0D47A1',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
            transition: 'all 0.2s',
          }}
        >
          {savedSuccess ? <Check size={16} /> : <Save size={16} />}
          <span>{savedSuccess ? 'Privileges Updated!' : 'Save Role Matrix'}</span>
        </button>
      </div>

      {/* Role Picker Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}
      >
        {roles.map((r) => {
          const isSelected = selectedRoleId === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRoleId(r.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '12px',
                border: isSelected ? '1.5px solid #0D47A1' : '1px solid #E2E8F0',
                backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                color: isSelected ? '#1D4ED8' : '#334155',
                fontSize: '13px',
                fontWeight: isSelected ? 800 : 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s',
              }}
            >
              <KeyRound size={15} color={isSelected ? '#1D4ED8' : '#94A3B8'} />
              <span>{r.title}</span>
            </button>
          );
        })}
      </div>

      {/* Role Summary Banner */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '20px 24px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              {selectedRole.title}
            </h2>
            <StatusBadge status={selectedRole.title} size="sm" />
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748B' }}>
            {selectedRole.description}
          </p>
        </div>

        {selectedRole.id === 'role-super-admin' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: '#EFF6FF',
              color: '#1E40AF',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <Lock size={14} />
            <span>Root Super Admin possesses unrestricted master permissions</span>
          </div>
        )}
      </div>

      {/* Interactive Permission Matrix Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
        }}
      >
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '14px 24px', fontSize: '12px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  System Module
                </th>
                {permissionActions.map((act) => (
                  <th
                    key={act}
                    style={{
                      padding: '14px 16px',
                      fontSize: '12px',
                      fontWeight: 800,
                      color: '#475569',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                    }}
                  >
                    {act}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {modules.map((mod, idx) => {
                const assignedActions = currentPerms[mod.key] || [];

                return (
                  <tr
                    key={mod.key}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFCFF',
                    }}
                  >
                    <td style={{ padding: '14px 24px', fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {mod.label}
                    </td>

                    {permissionActions.map((act) => {
                      const isGranted = assignedActions.includes(act);
                      const isSuperAdmin = selectedRoleId === 'role-super-admin';

                      return (
                        <td
                          key={act}
                          style={{ padding: '14px 16px', textAlign: 'center', verticalAlign: 'middle' }}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggle(mod.key, act)}
                            disabled={isSuperAdmin}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '7px',
                              border: 'none',
                              backgroundColor: isGranted ? '#ECFDF5' : '#F1F5F9',
                              color: isGranted ? '#059669' : '#CBD5E1',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: isSuperAdmin ? 'default' : 'pointer',
                              transition: 'all 0.15s',
                            }}
                            title={isGranted ? 'Permission Enabled' : 'Permission Revoked'}
                          >
                            {isGranted ? <Check size={16} strokeWidth={2.6} /> : <X size={15} strokeWidth={2} />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
