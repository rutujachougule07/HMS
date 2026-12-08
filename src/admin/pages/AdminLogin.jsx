import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import AdminPortalLogin from './AdminPortalLogin';

/**
 * AdminLogin page:
 * Renders the dedicated administrator login interface for the Super Admin portal.
 * If already logged in, redirects directly to /superadmin/dashboard.
 */
export default function AdminLogin() {
  const { adminUser, isAdminAuthenticated } = useAdmin();

  if (isAdminAuthenticated && adminUser) {
    return (
      <Navigate
        to={adminUser.role === 'super_admin' ? '/superadmin/dashboard' : '/admin/dashboard'}
        replace
      />
    );
  }

  return <AdminPortalLogin roleCode="super_admin" redirectTo="/superadmin/dashboard" />;
}
