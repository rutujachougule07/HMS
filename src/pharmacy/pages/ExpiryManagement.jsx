import React, { useState } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  CalendarX2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
  Trash2,
} from 'lucide-react';

export default function ExpiryManagement() {
  const { expiryRecords, updateExpiryStatus } = usePharmacy();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const filteredRecords = expiryRecords.filter((rec) => {
    const matchesTab = activeTab === 'All' ? true : rec.status === activeTab;
    const matchesSearch =
      rec.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.batchNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleReturnToSupplier = (id, medName) => {
    updateExpiryStatus(id, 'Returned', 'Dispatched back to pharma distributor for credit note');
    setToastMsg(`Batch for ${medName} marked for supplier return & credit note!`);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleDispose = (id, medName) => {
    updateExpiryStatus(id, 'Disposed', 'Incinerated per biomedical disposal norms');
    setToastMsg(`Expired batch for ${medName} safely disposed!`);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const expiredCount = expiryRecords.filter((r) => r.status === 'Expired').length;
  const expiringSoonCount = expiryRecords.filter((r) => r.status === 'Expiring Soon').length;
  const activeStockCount = expiryRecords.filter((r) => r.status === 'Active Stock').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '22px 24px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#D97706',
                backgroundColor: '#FEF3C7',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 6
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '६. एक्स्पायरी तारीख ट्रॅकिंग (Expiry Management)' : '6. Medicine Expiry Surveillance & Compliance'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'एक्स्पायरी जवळ आलेली औषधे ओळखा, मुदत संपलेली औषधे विक्रीतून ब्लॉक करा आणि सप्लायर रिटर्न प्रक्रिया पूर्ण करा.'
              : 'Automated 30/60/90-day expiry warning triggers, quarantine locks, and supplier return credit management.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <div
            style={{
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: '10px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ShieldAlert size={16} />
            <span>Automatic Sale Block Active</span>
          </div>
        </div>
      </div>

      {toastMsg && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #6EE7B7',
            borderRadius: '12px',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#065F46',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Expiry KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#059669', fontWeight: 600 }}>Active Shelf Life (&gt; 6 Mos)</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', marginTop: '2px' }}>{activeStockCount} Batches</div>
          <div style={{ fontSize: '11px', color: '#6B7280', marginTop: '2px' }}>Safe for retail dispensing</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#D97706', fontWeight: 600 }}>Expiring Soon (&lt; 60 Days)</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706', marginTop: '2px' }}>{expiringSoonCount} Batches</div>
          <div style={{ fontSize: '11px', color: '#B45309', marginTop: '2px' }}>Priority dispense / supplier alert</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#DC2626', fontWeight: 600 }}>Expired Stock (Blocked)</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#DC2626', marginTop: '2px' }}>{expiredCount} Batches</div>
          <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '2px' }}>Quarantined in bio-hazard bin</div>
        </div>
      </div>

      {/* Expiry Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {[
              { id: 'All', label: 'All Stock' },
              { id: 'Expiring Soon', label: 'Expiring Soon' },
              { id: 'Expired', label: 'Expired' },
              { id: 'Active Stock', label: 'Active Stock' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: activeTab === tab.id ? '1px solid #D97706' : '1px solid #E5E7EB',
                  backgroundColor: activeTab === tab.id ? '#FFFBEB' : '#FFFFFF',
                  color: activeTab === tab.id ? '#B45309' : '#4B5563',
                  fontSize: '12.5px',
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '360px' }}>
            <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search expired batch or medicine..."
              style={{
                width: '100%',
                padding: '9px 12px 9px 38px',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                fontSize: '13px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #F3F4F6', color: '#6B7280', textAlign: 'left' }}>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Medicine Name</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Batch Number</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Mfg Date</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Expiry Date</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Stock Qty</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Compliance Action</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((r) => (
                <tr
                  key={r.id}
                  style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                >
                  <td style={{ padding: '14px 10px', fontWeight: 700, color: '#111827' }}>
                    {r.medicineName}
                  </td>

                  <td style={{ padding: '14px 10px', fontFamily: 'monospace', color: '#6D28D9' }}>
                    {r.batchNumber}
                  </td>

                  <td style={{ padding: '14px 10px', color: '#6B7280' }}>
                    {r.mfgDate}
                  </td>

                  <td style={{ padding: '14px 10px', fontWeight: 700, color: r.status === 'Expired' ? '#DC2626' : r.status === 'Expiring Soon' ? '#D97706' : '#059669' }}>
                    {r.expiryDate}
                  </td>

                  <td style={{ padding: '14px 10px', fontWeight: 600 }}>
                    {r.availableQuantity} units
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        backgroundColor:
                          r.status === 'Expired'
                            ? '#FEF2F2'
                            : r.status === 'Expiring Soon'
                            ? '#FFFBEB'
                            : '#ECFDF5',
                        color:
                          r.status === 'Expired'
                            ? '#DC2626'
                            : r.status === 'Expiring Soon'
                            ? '#D97706'
                            : '#059669',
                      }}
                    >
                      {r.status}
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '11.5px', color: '#4B5563', maxWidth: '220px' }}>
                    {r.actionTaken}
                  </td>

                  <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                    {r.status === 'Expired' ? (
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          onClick={() => handleReturnToSupplier(r.id, r.medicineName)}
                          style={{
                            padding: '6px 10px',
                            backgroundColor: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #BFDBFE',
                            borderRadius: '6px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Return
                        </button>
                        <button
                          onClick={() => handleDispose(r.id, r.medicineName)}
                          style={{
                            padding: '6px 10px',
                            backgroundColor: '#FEF2F2',
                            color: '#DC2626',
                            border: '1px solid #FECACA',
                            borderRadius: '6px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Dispose
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '11.5px', color: '#059669', fontWeight: 600 }}>
                        ✓ Active in Stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
