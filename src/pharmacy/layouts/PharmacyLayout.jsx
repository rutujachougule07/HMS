import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import PharmacySidebar from './PharmacySidebar';
import PharmacyHeader from './PharmacyHeader';
import { useAuth } from '../../context/AuthContext';
import { usePharmacy } from '../context/PharmacyContext';

export default function PharmacyLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { pharmacyProfile } = usePharmacy();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* 1. Dedicated Left Navigation Sidebar */}
      <PharmacySidebar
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
        className="pharmacy-main-content"
      >
        <PharmacyHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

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
