import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import LabSidebar from './LabSidebar';
import LabHeader from './LabHeader';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../context/LabContext';

export default function LabLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { labProfile } = useLab();

  // Block unauthenticated users
  if (!isAuthenticated || !user) {
    return <Navigate to="/login?role=lab" replace />;
  }

  // Block non-lab roles (except admins viewing for oversight)
  if (user.role !== 'lab_admin' && user.role !== 'admin' && user.role !== 'superadmin') {
    return <Navigate to="/login?role=lab" replace />;
  }

  // Block pending / unapproved lab accounts
  if (user.role === 'lab_admin') {
    const approval = user.approvalStatus || 'Pending Verification';
    const status = user.accountStatus || user.status || 'Pending';

    if (approval === 'Rejected' || status === 'Rejected' || status === 'Inactive') {
      return <Navigate to="/login?role=lab&rejected=1" replace />;
    }

    const isApproved =
      approval === 'Approved' && (status === 'Active' || status === 'Approved');

    if (!isApproved) {
      return <Navigate to="/login?role=lab&pending=1" replace />;
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* 1. Dedicated Left Navigation Sidebar */}
      <LabSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      {/* 2. Main Content View Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflowX: 'hidden',
        }}
        className="lab-main-content"
      >
        <LabHeader />

        <main
          style={{
            flex: 1,
            padding: '24px',
            maxWidth: '1440px',
            width: '100%',
            margin: '0 auto',
            boxSizing: 'border-box',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
