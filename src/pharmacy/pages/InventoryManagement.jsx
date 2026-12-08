import React, { useState } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Boxes,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ArrowRight,
  TrendingDown,
  X,
  PlusCircle,
} from 'lucide-react';

export default function InventoryManagement() {
  const { medicines, inventory, addInventoryStock, stats } = usePharmacy();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [batchData, setBatchData] = useState({
    medicineName: medicines[0]?.name || 'Dolo 650mg Tablet',
    batchNumber: '',
    purchaseQuantity: 100,
    supplierName: 'Cipla & Micro Super Distributors, Pune',
    purchasePrice: 24,
    sellingPrice: 30,
    mfgDate: '2025-01',
    expiryDate: '2027-12',
  });

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplierName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === 'All'
        ? true
        : filterStatus === 'Low'
        ? item.availableQuantity > 0 && item.availableQuantity <= 20
        : filterStatus === 'Out'
        ? item.availableQuantity === 0
        : item.availableQuantity > 20;

    return matchesSearch && matchesStatus;
  });

  const handleOpenAddStock = () => {
    setBatchData({
      medicineName: medicines[0]?.name || 'Dolo 650mg Tablet',
      batchNumber: `BT-${Math.floor(10 + Math.random() * 89)}K${Math.floor(10 + Math.random() * 89)}`,
      purchaseQuantity: 100,
      supplierName: 'Cipla & Micro Super Distributors, Pune',
      purchasePrice: 24,
      sellingPrice: 30,
      mfgDate: '2025-01',
      expiryDate: '2027-12',
    });
    setModalOpen(true);
  };

  const handleStockSubmit = (e) => {
    e.preventDefault();
    const created = addInventoryStock(batchData);
    setModalOpen(false);
    setToastMsg(
      lang === 'mr'
        ? `नवीन स्टॉक यशस्वीरीत्या सेव्ह झाला! बॅच: ${created.batchNumber}, उपलब्ध साठा अपडेट झाला.`
        : `New batch ${created.batchNumber} received & stock updated successfully!`
    );
    setTimeout(() => setToastMsg(''), 4500);
  };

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
              MODULE 5
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '५. औषध स्टॉक / इन्व्हेंटरी (Inventory Management)' : '5. Batch Inventory & Stock Tracking'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'नवीन औषधांचा स्टॉक नोंदवा, खरेदी-विक्री ट्रॅक करा आणि शिल्लक साठ्यावर बारकाईने लक्ष ठेवा.'
              : 'Record incoming supplier shipments, manage batch stock, and track live consumption.'}
          </p>
        </div>

        <button
          onClick={handleOpenAddStock}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#D97706',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)',
          }}
        >
          <Plus size={18} />
          <span>{lang === 'mr' ? 'स्टॉक रिसीव्ह करा (Receive Stock)' : 'Receive Inward Stock'}</span>
        </button>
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

      {/* Inventory KPI Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#6B7280', fontWeight: 600 }}>Total Units in Stock</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', marginTop: '2px' }}>{stats.availableStock} Units</div>
          <div style={{ fontSize: '11px', color: '#059669', marginTop: '2px' }}>Across all verified batches</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#B45309', fontWeight: 600 }}>Low Stock Alert</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706', marginTop: '2px' }}>{stats.lowStockMedicines} Batches</div>
          <div style={{ fontSize: '11px', color: '#B45309', marginTop: '2px' }}>Quantity &lt; 20 units</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#DC2626', fontWeight: 600 }}>Out of Stock</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#DC2626', marginTop: '2px' }}>{stats.outOfStockMedicines} Items</div>
          <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>Requires immediate reorder</div>
        </div>
      </div>

      {/* Inventory Table */}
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
              { id: 'All', label: 'All Batches' },
              { id: 'Low', label: 'Low Stock' },
              { id: 'Out', label: 'Out of Stock' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterStatus(st.id)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: filterStatus === st.id ? '1px solid #D97706' : '1px solid #E5E7EB',
                  backgroundColor: filterStatus === st.id ? '#FFFBEB' : '#FFFFFF',
                  color: filterStatus === st.id ? '#B45309' : '#4B5563',
                  fontSize: '12.5px',
                  fontWeight: filterStatus === st.id ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '360px' }}>
            <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by medicine, batch, supplier..."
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
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Medicine & Batch No.</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Purchased</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Sold Qty</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Available Stock</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Purchase / MRP</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Supplier</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Expiry Date</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((item) => (
                <tr
                  key={item.id}
                  style={{ borderBottom: '1px solid #F9FAFB', transition: 'background-color 0.15s' }}
                >
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{item.medicineName}</div>
                    <div style={{ fontSize: '11px', color: '#B45309', fontFamily: 'monospace' }}>
                      Batch: {item.batchNumber}
                    </div>
                  </td>

                  <td style={{ padding: '14px 10px', color: '#4B5563', fontWeight: 600 }}>
                    {item.purchaseQuantity}
                  </td>

                  <td style={{ padding: '14px 10px', color: '#6B7280' }}>
                    {item.sellingQuantity}
                  </td>

                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 800,
                        color:
                          item.availableQuantity === 0
                            ? '#DC2626'
                            : item.availableQuantity <= 20
                            ? '#D97706'
                            : '#059669',
                      }}
                    >
                      {item.availableQuantity} units
                    </span>
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '12px' }}>
                    <div>Buy: ₹{item.purchasePrice}</div>
                    <div style={{ color: '#059669', fontWeight: 600 }}>Sell: ₹{item.sellingPrice}</div>
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '12px', color: '#4B5563', maxWidth: '200px' }}>
                    {item.supplierName}
                  </td>

                  <td style={{ padding: '14px 10px', fontSize: '12px', color: '#374151' }}>
                    {item.expiryDate}
                  </td>

                  <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        backgroundColor:
                          item.availableQuantity === 0
                            ? '#FEF2F2'
                            : item.availableQuantity <= 20
                            ? '#FFFBEB'
                            : '#ECFDF5',
                        color:
                          item.availableQuantity === 0
                            ? '#DC2626'
                            : item.availableQuantity <= 20
                            ? '#B45309'
                            : '#059669',
                      }}
                    >
                      {item.availableQuantity === 0
                        ? 'Out of Stock'
                        : item.availableQuantity <= 20
                        ? 'Low Stock'
                        : 'Available'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inward Stock Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 60,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '540px',
              width: '100%',
              padding: '24px 26px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Boxes size={20} color="#D97706" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Receive Inward Stock / New Batch
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleStockSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Select Medicine (औषध निवडा) *
                </label>
                <select
                  value={batchData.medicineName}
                  onChange={(e) => setBatchData({ ...batchData, medicineName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  {medicines.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name} ({m.genericName})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Batch Number (बॅच क्रमांक) *
                  </label>
                  <input
                    type="text"
                    required
                    value={batchData.batchNumber}
                    onChange={(e) => setBatchData({ ...batchData, batchNumber: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Received Quantity (नग संख्या) *
                  </label>
                  <input
                    type="number"
                    required
                    value={batchData.purchaseQuantity}
                    onChange={(e) => setBatchData({ ...batchData, purchaseQuantity: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Purchase Price (₹ खरेदी किंमत)
                  </label>
                  <input
                    type="number"
                    value={batchData.purchasePrice}
                    onChange={(e) => setBatchData({ ...batchData, purchasePrice: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Expiry Date (एक्स्पायरी तारीख - YYYY-MM) *
                  </label>
                  <input
                    type="month"
                    required
                    value={batchData.expiryDate}
                    onChange={(e) => setBatchData({ ...batchData, expiryDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Supplier / Distributor Name
                </label>
                <input
                  type="text"
                  value={batchData.supplierName}
                  onChange={(e) => setBatchData({ ...batchData, supplierName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#D97706', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Inward Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
