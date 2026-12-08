import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  FlaskConical,
  Plus,
  Search,
  Filter,
  Clock,
  TestTube,
  FileText,
  Trash2,
  Edit3,
  CheckCircle2,
  X,
  Sparkles,
  Info,
} from 'lucide-react';

export default function TestManagement() {
  const { testCatalog, addTest, updateTest, deleteTest } = useLab();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTestId, setEditingTestId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Hematology',
    sampleType: 'EDTA Whole Blood (2 ml)',
    prepInstructions: 'No special fasting required.',
    duration: '2 - 3 Hours',
    description: '',
    normalRange: '',
    originalPrice: 500,
    discount: 10,
  });

  const categories = ['All', 'Hematology', 'Biochemistry', 'Endocrinology', 'Radiology', 'Clinical Pathology'];

  const filteredTests = testCatalog.filter((test) => {
    const matchesSearch =
      test.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.sampleType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || test.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleOpenAdd = () => {
    setEditingTestId(null);
    setFormData({
      name: '',
      category: 'Hematology',
      sampleType: 'EDTA Whole Blood (2 ml)',
      prepInstructions: 'No special fasting required.',
      duration: '2 - 3 Hours',
      description: '',
      normalRange: '',
      originalPrice: 500,
      discount: 10,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (test) => {
    setEditingTestId(test.id);
    setFormData({
      name: test.name,
      category: test.category,
      sampleType: test.sampleType,
      prepInstructions: test.prepInstructions,
      duration: test.duration,
      description: test.description,
      normalRange: test.normalRange,
      originalPrice: test.originalPrice,
      discount: test.discount,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTestId) {
      updateTest(editingTestId, formData);
    } else {
      addTest(formData);
    }
    setModalOpen(false);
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
                color: '#C2410C',
                backgroundColor: '#EDE9FE',
                border: '1px solid #DDD6FE',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 3
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '३. टेस्ट व्यवस्थापन (Test Management)' : '3. Diagnostic Test Catalog Management'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'लॅबमधील सर्व टेस्ट, सॅम्पल प्रकार, तयारीच्या सूचना, वेळ आणि नॉर्मल रेंज व्यवस्थापित करा.'
              : 'Add and configure diagnostic laboratory tests, sample requirements, reference ranges, and test durations.'}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
          }}
        >
          <Plus size={18} />
          <span>{lang === 'mr' ? 'नवीन टेस्ट जोडा (Add New Test)' : 'Add New Test'}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', minWidth: '280px', flex: 1 }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', top: '12px', left: '12px' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search test by name, sample type, or category..."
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

        {/* Categories Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: selectedCategory === cat ? '1px solid #7C3AED' : '1px solid #E5E7EB',
                backgroundColor: selectedCategory === cat ? '#F5F3FF' : '#FFFFFF',
                color: selectedCategory === cat ? '#7C3AED' : '#4B5563',
                fontSize: '12px',
                fontWeight: selectedCategory === cat ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tests Catalog Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '18px',
        }}
      >
        {filteredTests.map((test) => (
          <div
            key={test.id}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E5E7EB',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
              transition: 'all 0.2s ease',
            }}
          >
            <div>
              {/* Category & Actions */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: '#EDE9FE',
                    color: '#C2410C',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  {test.category}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => handleOpenEdit(test)}
                    title="Edit Test"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#4B5563',
                      padding: '4px',
                      borderRadius: '4px',
                    }}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => deleteTest(test.id)}
                    title="Delete Test"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#EF4444',
                      padding: '4px',
                      borderRadius: '4px',
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Title & Description */}
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#111827', margin: '0 0 6px 0', lineHeight: 1.3 }}>
                {test.name}
              </h3>
              <p style={{ fontSize: '12px', color: '#4B5563', margin: '0 0 14px 0', lineHeight: 1.4 }}>
                {test.description}
              </p>

              {/* Specimen and Duration Badges */}
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  fontSize: '11.5px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#374151' }}>
                  <TestTube size={14} color="#7C3AED" style={{ flexShrink: 0 }} />
                  <span>Sample: <strong>{test.sampleType}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#374151' }}>
                  <Clock size={14} color="#2563EB" style={{ flexShrink: 0 }} />
                  <span>Duration: <strong>{test.duration}</strong></span>
                </div>
                {test.prepInstructions && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: '#6B7280' }}>
                    <Info size={14} color="#7C3AED" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>Prep: {test.prepInstructions}</span>
                  </div>
                )}
              </div>

              {/* Normal Reference Range */}
              {test.normalRange && (
                <div style={{ fontSize: '11.5px', color: '#065F46', backgroundColor: '#ECFDF5', padding: '6px 10px', borderRadius: '8px', border: '1px solid #A7F3D0', marginBottom: '14px' }}>
                  <strong>Normal Range:</strong> {test.normalRange}
                </div>
              )}
            </div>

            {/* Price Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '12px',
                borderTop: '1px solid #F3F4F6',
              }}
            >
              <div>
                <span style={{ fontSize: '11px', color: '#6B7280' }}>Pricing: </span>
                <span style={{ fontSize: '11.5px', textDecoration: 'line-through', color: '#9CA3AF', marginRight: '6px' }}>
                  ₹{test.originalPrice}
                </span>
                <span style={{ fontSize: '15px', fontWeight: 800, color: '#059669' }}>
                  ₹{test.finalPrice}
                </span>
              </div>

              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor: '#EDE9FE',
                  color: '#5B21B6',
                  padding: '2px 6px',
                  borderRadius: '6px',
                }}
              >
                {test.discount}% OFF
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Test Modal Dialog */}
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
              maxWidth: '600px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px 26px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
            className="custom-scrollbar"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FlaskConical size={20} color="#7C3AED" />
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  {editingTestId ? 'Edit Diagnostic Test' : 'Add New Diagnostic Test'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Test Name (टेस्टचे नाव) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Complete Blood Count (CBC with ESR)"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Category (वर्गवारी) *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    <option value="Hematology">Hematology</option>
                    <option value="Biochemistry">Biochemistry</option>
                    <option value="Endocrinology">Endocrinology</option>
                    <option value="Radiology">Radiology</option>
                    <option value="Clinical Pathology">Clinical Pathology</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Sample Type (सॅम्पल प्रकार) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sampleType}
                    onChange={(e) => setFormData({ ...formData, sampleType: e.target.value })}
                    placeholder="e.g. EDTA Whole Blood (2 ml)"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Test Duration (टेस्ट कालावधी) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g. 2 - 3 Hours"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Preparation Instructions (तयारी)
                  </label>
                  <input
                    type="text"
                    value={formData.prepInstructions}
                    onChange={(e) => setFormData({ ...formData, prepInstructions: e.target.value })}
                    placeholder="e.g. 10 to 12 hours fasting"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Normal Reference Range (नॉर्मल रेंज)
                </label>
                <input
                  type="text"
                  value={formData.normalRange}
                  onChange={(e) => setFormData({ ...formData, normalRange: e.target.value })}
                  placeholder="e.g. Hemoglobin: 13.0 - 17.0 g/dL"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Original Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Discount (% सूट)
                  </label>
                  <input
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Test Description (वर्णन)
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Clinical purpose and parameters measured..."
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#7C3AED', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Test Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
