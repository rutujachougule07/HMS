import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  DollarSign,
  Search,
  CheckCircle2,
  Save,
  RefreshCw,
  Tag,
  TrendingDown,
  Sparkles,
} from 'lucide-react';

export default function TestPricing() {
  const { testCatalog, updateTestPricing } = useLab();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editDiscount, setEditDiscount] = useState('');
  const [syncToast, setSyncToast] = useState('');

  const filteredTests = testCatalog.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startEdit = (test) => {
    setEditingId(test.id);
    setEditPrice(test.originalPrice);
    setEditDiscount(test.discount);
  };

  const handleSavePrice = (id) => {
    updateTestPricing(id, editPrice, editDiscount);
    setEditingId(null);
    setSyncToast(
      lang === 'mr'
        ? 'किंमत यशस्वीरीत्या अपडेट झाली व पेशंट Android App वर लाइव्ह झाली आहे!'
        : 'Test pricing saved! Synchronized with Android Patient App & Inocare Portal.'
    );
    setTimeout(() => setSyncToast(''), 4000);
  };

  const totalDiscounted = testCatalog.filter((t) => t.discount > 0).length;
  const avgPrice = Math.round(
    testCatalog.reduce((acc, t) => acc + Number(t.finalPrice), 0) / (testCatalog.length || 1)
  );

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
                color: '#C2410C',
                backgroundColor: '#EDE9FE',
                border: '1px solid #DDD6FE',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 4
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '४. टेस्ट किंमत व्यवस्थापन (Test Pricing)' : '4. Diagnostic Test Pricing & Discounts'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'प्रत्येक टेस्टची मूळ किंमत आणि सवलत सेट करा; बदललेली किंमत थेट Android App मध्ये दिसेल.'
              : 'Configure test tariffs, discount rates, and final prices instantly synced with the patient Android mobile app.'}
          </p>
        </div>
      </div>

      {syncToast && (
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
          <span>{syncToast}</span>
        </div>
      )}

      {/* Pricing Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#6B7280', fontWeight: 600 }}>Active Tests Priced</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', marginTop: '2px' }}>{testCatalog.length}</div>
          <div style={{ fontSize: '11px', color: '#059669', marginTop: '2px' }}>100% catalog priced</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #DDD6FE' }}>
          <div style={{ fontSize: '11.5px', color: '#6B7280', fontWeight: 600 }}>Tests with Active Discounts</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#7C3AED', marginTop: '2px' }}>{totalDiscounted} Tests</div>
          <div style={{ fontSize: '11px', color: '#C2410C', marginTop: '2px' }}>Offers visible on patient app</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '16px 20px', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '11.5px', color: '#6B7280', fontWeight: 600 }}>Average Patient Tariff</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', marginTop: '2px' }}>₹{avgPrice}</div>
          <div style={{ fontSize: '11px', color: '#6B7280', marginTop: '2px' }}>Net payable price</div>
        </div>
      </div>

      {/* Pricing Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E5E7EB',
          padding: '20px 22px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ position: 'relative', minWidth: '280px', flex: 1 }}>
            <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '11px', left: '12px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search test for pricing adjustment..."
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

          <div style={{ fontSize: '12px', color: '#6B7280' }}>
            Click <strong>"Edit Price"</strong> to update original price or discount percentage.
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #F3F4F6', color: '#6B7280', textAlign: 'left' }}>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Test Name</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Original Price</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Discount (%)</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Final Price</th>
                <th style={{ padding: '12px 10px', fontWeight: 600 }}>Updated Date</th>
                <th style={{ padding: '12px 10px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTests.map((test) => {
                const isThisEditing = editingId === test.id;
                const liveCalculatedFinal = isThisEditing
                  ? Math.round(Number(editPrice) - (Number(editPrice) * Number(editDiscount || 0)) / 100)
                  : test.finalPrice;

                return (
                  <tr
                    key={test.id}
                    style={{
                      borderBottom: '1px solid #F9FAFB',
                      backgroundColor: isThisEditing ? '#F5F3FF' : 'transparent',
                      transition: 'background-color 0.15s',
                    }}
                  >
                    <td style={{ padding: '14px 10px', fontWeight: 700, color: '#111827' }}>
                      {test.name}
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: '#EDE9FE',
                          color: '#C2410C',
                          padding: '2px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        {test.category}
                      </span>
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      {isThisEditing ? (
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          style={{
                            width: '90px',
                            padding: '6px 8px',
                            borderRadius: '6px',
                            border: '1.5px solid #7C3AED',
                            fontSize: '13px',
                            fontWeight: 700,
                          }}
                        />
                      ) : (
                        <span style={{ fontWeight: 600, color: '#4B5563' }}>₹{test.originalPrice}</span>
                      )}
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      {isThisEditing ? (
                        <input
                          type="number"
                          value={editDiscount}
                          onChange={(e) => setEditDiscount(e.target.value)}
                          style={{
                            width: '70px',
                            padding: '6px 8px',
                            borderRadius: '6px',
                            border: '1.5px solid #7C3AED',
                            fontSize: '13px',
                            fontWeight: 700,
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: test.discount > 0 ? '#6D28D9' : '#6B7280',
                            backgroundColor: test.discount > 0 ? '#EDE9FE' : '#F3F4F6',
                            padding: '2px 8px',
                            borderRadius: '6px',
                          }}
                        >
                          {test.discount}%
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800, color: '#059669' }}>
                        ₹{liveCalculatedFinal}
                      </span>
                    </td>
                    <td style={{ padding: '14px 10px', fontSize: '12px', color: '#6B7280' }}>
                      {test.updatedDate || '2026-11-25'}
                    </td>
                    <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                      {isThisEditing ? (
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleSavePrice(test.id)}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#059669',
                              color: '#FFFFFF',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            style={{
                              padding: '6px 10px',
                              backgroundColor: '#E5E7EB',
                              color: '#374151',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEdit(test)}
                          style={{
                            padding: '6px 14px',
                            backgroundColor: '#F5F3FF',
                            color: '#7C3AED',
                            border: '1px solid #DDD6FE',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Edit Price
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
