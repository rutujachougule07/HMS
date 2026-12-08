import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  FlaskConical,
  Award,
  MapPin,
  X,
  LayoutDashboard,
  Store,
  TestTube,
  DollarSign,
  CalendarCheck,
  Microscope,
  FileUp,
  FileText,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import { useLab } from '../context/LabContext';

export default function LabHeader() {
  const { labProfile } = useLab();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef(null);

  const labName = labProfile?.name || 'Diagnostic & Pathology Laboratory';
  const regNumber = labProfile?.registrationNumber || '';
  const labCity = labProfile?.city || '';

  // 10 Core Lab Modules searchable by name and relevant keywords
  const labModules = [
    {
      to: '/lab/dashboard',
      label: 'Dashboard Overview',
      desc: 'Overview, analytics & quick actions',
      icon: LayoutDashboard,
      keywords: '1 dashboard overview home analytics main summary stats',
    },
    {
      to: '/lab/profile',
      label: 'Lab Profile',
      desc: 'Laboratory details & NABL accreditation',
      icon: Store,
      keywords: '2 profile lab details nabl license accreditation',
    },
    {
      to: '/lab/tests',
      label: 'Test Management',
      desc: 'Pathology & diagnostic test directory',
      icon: FlaskConical,
      keywords: '3 test tests management blood urine cbc pathology catalog investigation',
    },
    {
      to: '/lab/pricing',
      label: 'Test Pricing',
      desc: 'Pricing, packages & discount rates',
      icon: DollarSign,
      keywords: '4 pricing price packages rates costs fees discount cost',
    },
    {
      to: '/lab/bookings',
      label: 'Test Bookings',
      desc: 'Scheduled patient appointments & bookings',
      icon: CalendarCheck,
      keywords: '5 bookings booking appointments schedule patient token slot',
    },
    {
      to: '/lab/samples',
      label: 'Sample Collection',
      desc: 'Phlebotomy, vial barcoding & tracking',
      icon: TestTube,
      keywords: '6 sample samples collection phlebotomy vial tube barcode blood specimen',
    },
    {
      to: '/lab/processing',
      label: 'Test Processing',
      desc: 'Analyzer worklist & testing stages',
      icon: Microscope,
      keywords: '7 processing analyzer machine testing test lab examination quality control',
    },
    {
      to: '/lab/upload-reports',
      label: 'Report Upload',
      desc: 'Upload PDF results & digital signatures',
      icon: FileUp,
      keywords: '8 upload upload reports report pdf sign attach generate publish',
    },
    {
      to: '/lab/reports',
      label: 'Report Management',
      desc: 'Patient test reports & downloads',
      icon: FileText,
      keywords: '9 reports report management results download print dispatch verified',
    },
    {
      to: '/lab/payments',
      label: 'Payment Management',
      desc: 'Invoices, billing collections & receipts',
      icon: CreditCard,
      keywords: '10 payment payments billing invoice receipts revenue collections cash upi',
    },
  ];

  // Filter modules based on search query
  const trimmed = searchQuery.trim().toLowerCase();
  const filteredModules = trimmed
    ? labModules.filter(
        (m) =>
          m.label.toLowerCase().includes(trimmed) ||
          m.desc.toLowerCase().includes(trimmed) ||
          m.keywords.toLowerCase().includes(trimmed)
      )
    : [];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectModule = (to) => {
    navigate(to);
    setSearchQuery('');
    setIsDropdownOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredModules.length > 0) {
      handleSelectModule(filteredModules[0].to);
    }
  };

  return (
    <header
      style={{
        height: '68px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1.5px solid #F3F4F6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        gap: '20px',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      {/* 1. Left: Search Bar with Live Module Search */}
      <div
        ref={searchContainerRef}
        style={{
          flex: '0 1 460px',
          maxWidth: '500px',
          minWidth: '220px',
          position: 'relative',
        }}
      >
        <form
          onSubmit={handleSearchSubmit}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Search
            size={17}
            color="#64748B"
            style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            onFocus={() => {
              if (searchQuery.trim()) setIsDropdownOpen(true);
            }}
            placeholder="Search lab modules, tests, bookings, reports..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 38px 0 40px',
              borderRadius: '12px',
              border: '1.5px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#0F172A',
              fontSize: '13px',
              fontWeight: 600,
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)',
            }}
            onFocusCapture={(e) => {
              e.target.style.borderColor = '#7C3AED';
              e.target.style.backgroundColor = '#FFFFFF';
              e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.12)';
            }}
            onBlurCapture={(e) => {
              e.target.style.borderColor = '#E2E8F0';
              e.target.style.backgroundColor = '#F8FAFC';
              e.target.style.boxShadow = 'inset 0 1px 2px rgba(0,0,0,0.02)';
            }}
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setIsDropdownOpen(false);
              }}
              style={{
                position: 'absolute',
                right: '12px',
                background: 'none',
                border: 'none',
                padding: '2px',
                cursor: 'pointer',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
              }}
              title="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </form>

        {/* Live Search Results Dropdown */}
        {isDropdownOpen && searchQuery.trim() && (
          <div
            style={{
              position: 'absolute',
              top: '48px',
              left: 0,
              right: 0,
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1.5px solid #E2E8F0',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
              zIndex: 50,
              overflow: 'hidden',
              maxHeight: '340px',
              overflowY: 'auto',
            }}
          >
            {filteredModules.length > 0 ? (
              <div style={{ padding: '6px' }}>
                <div
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 750,
                    color: '#6B7280',
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px',
                    padding: '6px 10px',
                  }}
                >
                  Matching Lab Modules ({filteredModules.length})
                </div>
                {filteredModules.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.to}
                      onClick={() => handleSelectModule(item.to)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#F5F3FF';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            backgroundColor: '#EDE9FE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#7C3AED',
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={16} strokeWidth={2.2} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={14} color="#7C3AED" style={{ flexShrink: 0, marginLeft: '8px' }} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: '18px 14px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>
                No lab module found for "{searchQuery}". Try searching "Tests", "Bookings", "Reports" or "Payments".
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Right: Lab Name Badge + Bell Icon */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
        {/* Lab Name & Registration Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '6px 14px',
            borderRadius: '14px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#F5F3FF',
              border: '1.5px solid #DDD6FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FlaskConical size={20} color="#7C3AED" strokeWidth={2.4} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 850,
                color: '#0F172A',
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                maxWidth: '280px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {labName}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              {regNumber && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 750,
                    color: '#5B21B6',
                    backgroundColor: '#F5F3FF',
                    padding: '1px 7px',
                    borderRadius: '999px',
                    border: '1px solid #DDD6FE',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Award size={10} color="#7C3AED" />
                  {regNumber}
                </span>
              )}
              {labCity && (
                <span
                  style={{
                    fontSize: '10px',
                    color: '#64748B',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <MapPin size={10} color="#94A3B8" />
                  {labCity}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Notification Bell Icon */}
        <button
          type="button"
          onClick={() => {
            navigate('/lab/bookings');
          }}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            backgroundColor: '#F8FAFC',
            border: '1.5px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155',
            cursor: 'pointer',
            position: 'relative',
            transition: 'all 0.15s ease',
          }}
          title="Lab Notifications & Alerts"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#F5F3FF';
            e.currentTarget.style.borderColor = '#DDD6FE';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#F8FAFC';
            e.currentTarget.style.borderColor = '#E2E8F0';
          }}
        >
          <Bell size={19} color="#334155" />
        </button>
      </div>
    </header>
  );
}
