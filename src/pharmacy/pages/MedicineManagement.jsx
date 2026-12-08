import React, { useState } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Pill,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit3,
  FileText,
  AlertCircle,
  X,
  CheckCircle2,
  Tag,
} from 'lucide-react';

export default function MedicineManagement() {
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = usePharmacy();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    brandName: '',
    manufacturer: '',
    category: 'Antibiotic',
    type: 'Tablet',
    composition: '',
    strength: '',
    packSize: '10 Tablets / Strip',
    mrp: 100,
    sellingPrice: 85,
    prescriptionRequired: false,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&auto=format&fit=crop&q=80',
    stock: 50,
    minThreshold: 20,
  });

  const categories = [
    'All',
    'Antibiotic',
    'Analgesic & Antipyretic',
    'Gastrointestinal / Antacid',
    'Antidiabetic',
    'Cardiovascular / Statin',
    'Respiratory / Cough',
    'Nutritional / Vitamin',
  ];

  const filteredMedicines = medicines.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.manufacturer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || m.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      genericName: '',
      brandName: '',
      manufacturer: '',
      category: 'Antibiotic',
      type: 'Tablet',
      composition: '',
      strength: '',
      packSize: '10 Tablets / Strip',
      mrp: 100,
      sellingPrice: 85,
      prescriptionRequired: false,
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&auto=format&fit=crop&q=80',
      stock: 50,
      minThreshold: 20,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (med) => {
    setEditingId(med.id);
    setFormData({
      name: med.name,
      genericName: med.genericName,
      brandName: med.brandName,
      manufacturer: med.manufacturer,
      category: med.category,
      type: med.type,
      composition: med.composition,
      strength: med.strength,
      packSize: med.packSize,
      mrp: med.mrp,
      sellingPrice: med.sellingPrice,
      prescriptionRequired: med.prescriptionRequired,
      image: med.image,
      stock: med.stock,
      minThreshold: med.minThreshold || 20,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateMedicine(editingId, formData);
    } else {
      addMedicine(formData);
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
                color: '#D97706',
                backgroundColor: '#FEF3C7',
                padding: '2px 8px',
                borderRadius: '6px',
                textTransform: 'uppercase',
              }}
            >
              MODULE 4
            </span>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: 0 }}>
              {lang === 'mr' ? '४. औषधे व्यवस्थापन (Medicine Management)' : '4. Drug Formulary & Medicine Management'}
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0 0' }}>
            {lang === 'mr'
              ? 'सर्व औषधांची माहिती, जेनेरिक नाव, डोस, पॅक साइज, एमआरपी आणि प्रिस्क्रिप्शनची गरज व्यवस्थापित करा.'
              : 'Add, catalog and edit pharmaceutical drugs, compositions, dosages, pricing, and prescription requirements.'}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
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
          <span>{lang === 'mr' ? 'नवीन औषध जोडा (Add Medicine)' : 'Add New Medicine'}</span>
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
            placeholder="Search by brand name, generic formula, manufacturer..."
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
                border: selectedCategory === cat ? '1px solid #D97706' : '1px solid #E5E7EB',
                backgroundColor: selectedCategory === cat ? '#FFFBEB' : '#FFFFFF',
                color: selectedCategory === cat ? '#B45309' : '#4B5563',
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

      {/* Medicine Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '18px',
        }}
      >
        {filteredMedicines.map((med) => (
          <div
            key={med.id}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E5E7EB',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
              position: 'relative',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: '#FEF3C7',
                    color: '#92400E',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  {med.category} • {med.type}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => handleOpenEdit(med)}
                    title="Edit Medicine"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4B5563', padding: '4px' }}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => deleteMedicine(med.id)}
                    title="Delete Medicine"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '4px' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Title & Brand */}
              <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#111827', margin: '0 0 2px 0' }}>
                {med.name}
              </h3>
              <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '8px' }}>
                Generic: <strong>{med.genericName}</strong>
              </div>

              {/* Composition & Manufacturer */}
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  fontSize: '11.5px',
                  marginBottom: '12px',
                }}
              >
                <div>Mfr: <strong>{med.manufacturer}</strong></div>
                <div>Strength: {med.strength} • Pack: {med.packSize}</div>
                <div style={{ color: '#4B5563' }}>Formula: {med.composition}</div>
              </div>

              {/* Prescription Flag & Stock pill */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: med.prescriptionRequired ? '#FEF2F2' : '#ECFDF5',
                    color: med.prescriptionRequired ? '#DC2626' : '#059669',
                    border: `1px solid ${med.prescriptionRequired ? '#FECACA' : '#A7F3D0'}`,
                  }}
                >
                  {med.prescriptionRequired ? '⚠️ Rx Prescription Required' : '✓ Non-Prescription (OTC)'}
                </span>

                <span
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: med.stock === 0 ? '#DC2626' : med.stock <= 20 ? '#EA580C' : '#059669',
                  }}
                >
                  {med.stock === 0 ? 'Out of Stock' : `Stock: ${med.stock} units`}
                </span>
              </div>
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
                <span style={{ fontSize: '11px', color: '#9CA3AF', textDecoration: 'line-through', marginRight: '6px' }}>
                  MRP ₹{med.mrp}
                </span>
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#059669' }}>
                  ₹{med.sellingPrice}
                </span>
              </div>

              <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669', backgroundColor: '#ECFDF5', padding: '2px 6px', borderRadius: '4px' }}>
                Save ₹{med.mrp - med.sellingPrice}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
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
                <Pill size={20} color="#D97706" />
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  {editingId ? 'Edit Medicine Details' : 'Add New Medicine to Formulary'}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Medicine / Brand Name (उदा. Dolo 650, Augmentin 625) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                  Generic Formula Name (जेनेरिक नाव) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.genericName}
                  onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                  placeholder="e.g. Paracetamol 650mg / Amoxicillin"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    <option value="Antibiotic">Antibiotic</option>
                    <option value="Analgesic & Antipyretic">Analgesic & Antipyretic</option>
                    <option value="Gastrointestinal / Antacid">Gastrointestinal / Antacid</option>
                    <option value="Antidiabetic">Antidiabetic</option>
                    <option value="Cardiovascular / Statin">Cardiovascular / Statin</option>
                    <option value="Respiratory / Cough">Respiratory / Cough</option>
                    <option value="Nutritional / Vitamin">Nutritional / Vitamin</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Medicine Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection / Pen">Injection / Pen</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Drops">Eye/Ear Drops</option>
                    <option value="Powder / Sachet">Powder / Sachet</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Manufacturer *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                    placeholder="e.g. Cipla Ltd / Abbott / Sun Pharma"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Pack Size *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.packSize}
                    onChange={(e) => setFormData({ ...formData, packSize: e.target.value })}
                    placeholder="e.g. 15 Tablets / Strip"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    MRP (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Opening Stock (Units)
                  </label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 700, color: '#1F2937', cursor: 'pointer', padding: '10px 0' }}>
                  <input
                    type="checkbox"
                    checked={formData.prescriptionRequired}
                    onChange={(e) => setFormData({ ...formData, prescriptionRequired: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: '#D97706' }}
                  />
                  <span>Prescription Required for Dispensing (डॉक्टरांचे प्रिस्क्रिप्शन अनिवार्य आहे का?)</span>
                </label>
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
                  Save Medicine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
