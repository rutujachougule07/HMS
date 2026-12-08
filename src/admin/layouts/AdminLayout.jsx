import React, { useState } from 'react';
import { Outlet, Navigate, useLocation, Link } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import { useAdmin } from '../context/AdminContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function AdminLayout() {
  const { adminUser, isAdminAuthenticated, hasPermission } = useAdmin();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  const basePath = location.pathname.startsWith('/admin') ? '/admin' : '/superadmin';

  // If not authenticated, redirect to portal login
  if (!isAdminAuthenticated || !adminUser) {
    return <Navigate to={`${basePath}/login`} state={{ from: location }} replace />;
  }

  const isSuperAdminRoute = basePath === '/superadmin';
  const isSuperAdmin = adminUser.role === 'super_admin';
  if (isSuperAdminRoute !== isSuperAdmin) {
    return (
      <Navigate
        to={isSuperAdmin ? '/superadmin/dashboard' : '/admin/dashboard'}
        replace
      />
    );
  }

  // Determine current module from route path
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentModule = pathParts[1] || 'dashboard';

  // Check if role has permission to view this module
  const canViewModule = hasPermission(currentModule, 'view');

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Collapsible Left Admin Sidebar */}
      <AdminSidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Main Admin Working Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflowX: 'hidden',
        }}
      >
        <AdminHeader />

        <main
          style={{
            flex: 1,
            padding: '28px',
            maxWidth: '1600px',
            width: '100%',
            margin: '0 auto',
            boxSizing: 'border-box',
          }}
        >
          {canViewModule ? (
            <Outlet />
          ) : (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
                maxWidth: '600px',
                margin: '40px auto',
              }}
            >
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                }}
              >
                <ShieldAlert size={32} />
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
                Access Restricted
              </h2>
              <p style={{ color: '#64748B', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
                Your current role (<strong>{adminUser.roleTitle}</strong>) does not have permission
                to view the <strong>{currentModule}</strong> module. Please contact a Super Admin or switch
                your active role using the role selector in the top bar.
              </p>
              <Link
                to={`${basePath}/dashboard`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  backgroundColor: '#4F46E5',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <ArrowLeft size={16} />
                <span>Return to Dashboard</span>
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
