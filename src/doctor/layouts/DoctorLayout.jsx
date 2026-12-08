import React, { useState } from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import DoctorSidebar from './DoctorSidebar';
import DoctorHeader from './DoctorHeader';
import { useDoctor } from '../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function DoctorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { currentDoctor, approveDoctorRegistration } = useDoctor();
  const { isAuthenticated, user } = useAuth();

  // If doctor is logged out or session ended, redirect to login page
  if (!isAuthenticated || (user && user.role !== 'doctor' && user.role !== 'admin' && user.role !== 'superadmin')) {
    return <Navigate to="/login" replace />;
  }

  const isPending =
    currentDoctor?.approvalStatus === 'Pending' ||
    currentDoctor?.approvalStatus === 'Pending Verification' ||
    currentDoctor?.accountStatus === 'Pending Verification';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* 1. Left Sidebar - Sticky collapsible */}
      <DoctorSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      {/* 2. Main Content Wrapper */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Top Header */}
        <DoctorHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Pending Verification Notice Banner */}
        {isPending && (
          <div
            style={{
              backgroundColor: '#FEF3C7',
              borderBottom: '1.5px solid #FCD34D',
              padding: '12px 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertCircle size={20} color="#D97706" style={{ flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#92400E' }}>
                  Doctor Account Under Verification (Admin Approval Required):
                </span>
                <span style={{ fontSize: '12.5px', color: '#78350F', marginLeft: '6px' }}>
                  Your profile and medical license are currently in the Admin verification queue.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => approveDoctorRegistration(currentDoctor.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
                }}
              >
                <CheckCircle2 size={14} />
                <span>Simulate Admin Approval (1-Click)</span>
              </button>

              <Link
                to="/superadmin/doctors"
                style={{
                  fontSize: '12px',
                  fontWeight: 750,
                  color: '#92400E',
                  textDecoration: 'underline',
                }}
              >
                Open Super Admin Console
              </Link>
            </div>
          </div>
        )}

        {/* 3. Page Content Area */}
        <main style={{ flex: 1, padding: '28px', maxWidth: '1600px', width: '100%', boxSizing: 'border-box', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>

      {/* Global CSS helper for Doctor Layout */}
      <style>{`
        .doctor-sidebar-desktop {
          display: flex;
        }
        .doctor-sidebar-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .doctor-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .doctor-sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 4px;
        }
        .doctor-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.4);
        }
      `}</style>
    </div>
  );
}
