import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Store,
  ShieldCheck,
  MapPin,
  X,
  LayoutDashboard,
  Pill,
  Boxes,
  CalendarX2,
  ShoppingBag,
  FileCheck2,
  Receipt,
  Truck,
  BarChart3,
  ArrowRight,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';

export default function PharmacyHeader() {
  const { pharmacyProfile } = usePharmacy();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef(null);

  const pharmacyName = pharmacyProfile?.name || 'Sanjivani 24x7 Medico & Super Speciality Pharmacy';
  const licenseNumber = (pharmacyProfile?.drugLicenseNumber || 'MH-PUN-20B-349021').split('&')[0].trim();
  const pharmacyCity = pharmacyProfile?.city || 'Pune';

  // 10 Core Pharmacy Modules searchable by name and relevant keywords
  const pharmacyModules = [
    {
      to: '/pharmacy/dashboard',
      label: 'Dashboard Overview',
      desc: 'Operational summary, metrics & live alerts',
      icon: LayoutDashboard,
      keywords: '1 dashboard overview home analytics main summary stats',
    },
    {
      to: '/pharmacy/profile',
      label: 'Pharmacy Profile',
      desc: 'Store details, FDA license & timing',
      icon: Store,
      keywords: '2 profile pharmacy store details fda license timing drug registration',
    },
    {
      to: '/pharmacy/medicines',
      label: 'Medicine Management',
      desc: 'Medicines catalog, formulary & dosage forms',
      icon: Pill,
      keywords: '3 medicine medicines drugs tablets capsules syrup formulary dosage',
    },
    {
      to: '/pharmacy/inventory',
      label: 'Inventory & Stock',
      desc: 'Stock counts, batches, reorder levels & suppliers',
      icon: Boxes,
      keywords: '4 inventory stock items batches quantity reorder supplier warehouse',
    },
    {
      to: '/pharmacy/expiry',
      label: 'Expiry Management',
      desc: 'Expiry tracking, near-expiry alerts & return claims',
      icon: CalendarX2,
      keywords: '5 expiry expiration expired near-expiry shelf life return alert',
    },
    {
      to: '/pharmacy/orders',
      label: 'Order Management',
      desc: 'Online patient orders, fulfillment & invoices',
      icon: ShoppingBag,
      keywords: '6 orders order online fulfillment customer pickup pending dispatch',
    },
    {
      to: '/pharmacy/prescriptions',
      label: 'Rx Verification',
      desc: 'Doctor prescription validation & digital audit',
      icon: FileCheck2,
      keywords: '7 rx prescription prescriptions verify validation doctor digital audit',
    },
    {
      to: '/pharmacy/billing',
      label: 'Billing & Invoicing',
      desc: 'POS counter billing, GST invoices & receipts',
      icon: Receipt,
      keywords: '8 billing pos invoice invoices tax gst payment counter receipt',
    },
    {
      to: '/pharmacy/reports',
      label: 'Sales & Revenue Reports',
      desc: 'Financial collections, sales charts & profit analysis',
      icon: BarChart3,
      keywords: '10 sales revenue reports daily collections finance profit accounts',
    },
  ];

  // Filter modules based on search query
  const trimmed = searchQuery.trim().toLowerCase();
  const filteredModules = trimmed
    ? pharmacyModules.filter(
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
      {/* 1. Left: Search Bar with Live Pharmacy Module Search */}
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
            color="#92400E"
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
            placeholder="Search pharmacy modules, medicines, orders, bills..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 38px 0 40px',
              borderRadius: '12px',
              border: '1.5px solid #FDE68A',
              backgroundColor: '#FFFBEB',
              color: '#0F172A',
              fontSize: '13px',
              fontWeight: 600,
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)',
            }}
            onFocusCapture={(e) => {
              e.target.style.borderColor = '#D97706';
              e.target.style.backgroundColor = '#FFFFFF';
              e.target.style.boxShadow = '0 0 0 3px rgba(217, 119, 6, 0.14)';
            }}
            onBlurCapture={(e) => {
              e.target.style.borderColor = '#FDE68A';
              e.target.style.backgroundColor = '#FFFBEB';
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
                color: '#B45309',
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
              border: '1.5px solid #FDE68A',
              boxShadow: '0 10px 25px -5px rgba(217, 119, 6, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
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
                    color: '#B45309',
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px',
                    padding: '6px 10px',
                  }}
                >
                  Matching Pharmacy Modules ({filteredModules.length})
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
                        e.currentTarget.style.backgroundColor = '#FFFBEB';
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
                            backgroundColor: '#FEF3C7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#D97706',
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={16} strokeWidth={2.2} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E1B4B' }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: '11px', color: '#6B7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={14} color="#D97706" style={{ flexShrink: 0, marginLeft: '8px' }} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: '18px 14px', textAlign: 'center', color: '#6B7280', fontSize: '12.5px' }}>
                No pharmacy module found for "{searchQuery}". Try searching "Medicines", "Stock", "Orders", or "Billing".
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Right: Pharmacy Info Badge & Notification Bell (No INOCARE 360 Logo) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
        {/* Pharmacy Store & License Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '6px 14px',
            borderRadius: '14px',
            backgroundColor: '#FFFBEB',
            border: '1px solid #FDE68A',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#FEF3C7',
              border: '1.5px solid #FCD34D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Store size={20} color="#D97706" strokeWidth={2.4} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 850,
                color: '#1E1B4B',
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                maxWidth: '280px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {pharmacyName}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              {licenseNumber && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 750,
                    color: '#B45309',
                    backgroundColor: '#FEF3C7',
                    padding: '1px 7px',
                    borderRadius: '999px',
                    border: '1px solid #FDE68A',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <ShieldCheck size={10} color="#D97706" />
                  {licenseNumber}
                </span>
              )}
              {pharmacyCity && (
                <span
                  style={{
                    fontSize: '10px',
                    color: '#6B7280',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <MapPin size={10} color="#9CA3AF" />
                  {pharmacyCity}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Notification Bell Icon */}
        <button
          type="button"
          onClick={() => {
            navigate('/pharmacy/orders');
          }}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            backgroundColor: '#FFFBEB',
            border: '1.5px solid #FDE68A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#B45309',
            cursor: 'pointer',
            position: 'relative',
            transition: 'all 0.15s ease',
          }}
          title="Pharmacy Orders & Alerts"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#FEF3C7';
            e.currentTarget.style.borderColor = '#FCD34D';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FFFBEB';
            e.currentTarget.style.borderColor = '#FDE68A';
          }}
        >
          <Bell size={19} color="#B45309" />
        </button>
      </div>
    </header>
  );
}
