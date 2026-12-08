import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import HospitalSidebar from './HospitalSidebar';
import HospitalHeader from './HospitalHeader';
import { useHospital } from '../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';

export default function HospitalLayout() {
  const { hospitalAdmin, isHospitalAuthenticated, setHospitalAdmin, setIsHospitalAuthenticated } = useHospital();
  const { user, isAuthenticated } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  // Storage fallback check for immediate transitions
  const storedUser = (() => {
    try {
      const s = sessionStorage.getItem('inocare_hospital_admin_user');
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  })();

  const isAuth =
    (isHospitalAuthenticated && hospitalAdmin) ||
    Boolean(storedUser) ||
    (isAuthenticated && (user?.role === 'hospital_admin' || user?.role === 'hospital' || user?.role === 'admin' || user?.role === 'superadmin'));

  // Sync state if context was empty during immediate navigation
  useEffect(() => {
    if (!hospitalAdmin && storedUser && setHospitalAdmin) {
      setHospitalAdmin(storedUser);
      if (setIsHospitalAuthenticated) setIsHospitalAuthenticated(true);
    }
  }, [hospitalAdmin, storedUser, setHospitalAdmin, setIsHospitalAuthenticated]);

  // If not authenticated, redirect to /login
  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Collapsible Left Hospital Sidebar with all 18 modules */}
      <HospitalSidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Main Working Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflowX: 'hidden',
        }}
      >
        <HospitalHeader />

        <main
          style={{
            flex: 1,
            padding: '24px 28px',
            maxWidth: '1600px',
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
