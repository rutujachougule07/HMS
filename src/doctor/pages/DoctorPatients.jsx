import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDoctor } from '../context/DoctorContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Users,
  Search,
  Phone,
  Mail,
  Calendar,
  Eye,
  Stethoscope,
  Activity,
  AlertCircle,
  FileText,
  ChevronRight,
  X,
  ShieldAlert,
  Clock,
  Sparkles,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';

const INITIAL_NEW_PATIENT = {
  name: '',
  age: '',
  gender: 'Male',
  bloodGroup: 'O+',
  mobile: '',
  email: '',
  emergencyContact: '',
  allergies: '',
  conditions: '',
};

const FIELD_INPUT_STYLE = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '10px',
  border: '1.5px solid #CBD5E1',
  fontSize: '13px',
  color: '#0F172A',
  backgroundColor: '#FFFFFF',
  boxSizing: 'border-box',
  outline: 'none',
};

const FIELD_LABEL_STYLE = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '5px',
};

export default function DoctorPatients() {
  const { patients, addPatient } = useDoctor();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState(INITIAL_NEW_PATIENT);
  const [formError, setFormError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleOpenAddModal = () => {
    setFormError('');
    setNewPatient(INITIAL_NEW_PATIENT);
    setIsAddModalOpen(true);
  };

  const handleAddPatientSubmit = (e) => {
    e.preventDefault();
    if (!newPatient.name.trim() || !newPatient.age || !newPatient.mobile.trim()) {
      setFormError('Please enter Patient Name, Age, and Mobile Number.');
      return;
    }
    const created = addPatient(newPatient);
    setIsAddModalOpen(false);
    setNewPatient(INITIAL_NEW_PATIENT);
    setFormError('');
    setToastMessage(`${created.name} (${created.patientId}) added to Patient Directory.`);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const filteredPatients = patients.filter((pat) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      pat.name?.toLowerCase().includes(q) ||
      pat.patientId?.toLowerCase().includes(q) ||
      pat.mobile?.includes(q) ||
      pat.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner (Matching Doctor Dashboard Hero Style) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3FBFB 0%, #E2F5F6 40%, #B5E4E7 80%, #A3DFE3 100%)',
          borderRadius: '24px',
          padding: '24px 34px',
          color: '#0F172A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
          border: '1.5px solid #B5E4E7',
          boxShadow: '0 8px 25px rgba(11, 100, 107, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Luminous Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '35%',
            width: '450px',
            height: '160%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.3) 0%, rgba(11, 100, 107, 0) 70%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <div style={{ zIndex: 2, maxWidth: '680px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(11, 100, 107, 0.25)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              fontSize: '11px',
              fontWeight: 750,
              color: '#0B646B',
              marginBottom: '10px',
            }}
          >
            <Users size={13} color="#0B646B" />
            <span>PATIENT DIRECTORY &amp; RECORDS</span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 2.3vw, 26px)', fontWeight: 850, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
            Patient Management
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
            View patient profiles, visit history, emergency contacts, and jump directly into medical history or digital prescriptions.
          </p>
        </div>

        {/* Search & Add Patient Action */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', zIndex: 2 }}>
          <div style={{ position: 'relative', width: '290px', maxWidth: '100%' }}>
            <Search size={16} color="#0B646B" style={{ position: 'absolute', left: '16px', top: '13px' }} />
            <input
              type="text"
              placeholder="Search by name, ID, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px 10px 42px',
                borderRadius: '999px',
                border: '1.5px solid rgba(11, 100, 107, 0.3)',
                fontSize: '13px',
                boxSizing: 'border-box',
                backgroundColor: '#FFFFFF',
                outline: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 20px',
              borderRadius: '999px',
              border: 'none',
              background: 'linear-gradient(135deg, #0B646B 0%, #074C52 100%)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 750,
              cursor: 'pointer',
              boxShadow: '0 6px 16px rgba(11, 100, 107, 0.25)',
              whiteSpace: 'nowrap',
            }}
          >
            <UserPlus size={16} />
            <span>Add Patient</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 18px',
            borderRadius: '14px',
            backgroundColor: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            fontSize: '13px',
            fontWeight: 750,
          }}
        >
          <CheckCircle2 size={17} color="#059669" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Patient Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1.5px solid #CFEBEE',
          boxShadow: '0 4px 16px rgba(7, 89, 96, 0.03)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F0FAFA', borderBottom: '1.5px solid #CFEBEE' }}>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Patient Name
                </th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Patient ID
                </th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Age / Gender
                </th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Contact Information
                </th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Last Visit
                </th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Total Visits
                </th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'right' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '48px 24px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '52px',
                          height: '52px',
                          borderRadius: '16px',
                          backgroundColor: '#F0FAFA',
                          color: '#0B646B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Users size={24} />
                      </div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                        {searchTerm ? 'No matching patients found' : 'No patients added yet'}
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px' }}>
                        {searchTerm
                          ? 'Try adjusting your search query or add a new patient record.'
                          : 'Click "Add Patient" to register a patient profile into your clinical directory.'}
                      </div>
                      {!searchTerm && (
                        <button
                          type="button"
                          onClick={handleOpenAddModal}
                          style={{
                            marginTop: '6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '9px 18px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: '#0B646B',
                            color: '#FFFFFF',
                            fontSize: '13px',
                            fontWeight: 750,
                            cursor: 'pointer',
                          }}
                        >
                          <UserPlus size={15} />
                          <span>Add New Patient</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPatients.map((pat, idx) => (
                  <tr
                    key={pat.id}
                    onClick={() => setSelectedPatient(pat)}
                    style={{
                      borderBottom: idx === filteredPatients.length - 1 ? 'none' : '1px solid #F1F5F9',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                  >
                    {/* Name & Avatar */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '12px',
                            backgroundColor: '#F0FAFA',
                            color: '#0B646B',
                            fontSize: '15px',
                            fontWeight: 850,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {(pat.name || 'P').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 850, color: '#0F172A' }}>{pat.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>Blood: {pat.bloodGroup || 'O+'}</div>
                        </div>
                      </div>
                    </td>

                    {/* ID */}
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 750, color: '#0B646B', padding: '3px 8px', borderRadius: '6px', backgroundColor: '#F0FAFA' }}>
                        {pat.patientId}
                      </span>
                    </td>

                    {/* Age / Gender */}
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#334155', fontWeight: 600 }}>
                      {pat.age} Y • {pat.gender}
                    </td>

                    {/* Contact */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontSize: '12.5px', color: '#0F172A', fontWeight: 650 }}>{pat.mobile}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{pat.email || '—'}</div>
                    </td>

                    {/* Last Visit */}
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#0B646B', fontWeight: 700 }}>
                      {pat.lastVisit}
                    </td>

                    {/* Total Visits */}
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, padding: '3px 10px', borderRadius: '999px', backgroundColor: '#F0FAFA', color: '#0B646B' }}>
                        {pat.totalVisits || 1} Visits
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPatient(pat);
                        }}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#F1F5F9',
                          border: '1px solid #CBD5E1',
                          color: '#334155',
                          fontSize: '12px',
                          fontWeight: 750,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <Eye size={13} />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Patient Details Modal / Drawer */}
      {selectedPatient && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              maxWidth: '680px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1.5px solid #E2E8F0',
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            {/* Modal Header */}
            <div style={{ padding: '24px 28px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#ECFDF5', color: '#059669', fontSize: '18px', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {(selectedPatient.name || 'P').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 850, color: '#0F172A', margin: '0 0 2px 0' }}>
                    {selectedPatient.name}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Patient ID: <strong>{selectedPatient.patientId}</strong> • {selectedPatient.age} Y, {selectedPatient.gender}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Critical Allergies Box */}
              {selectedPatient.medicalHistory?.allergies?.length > 0 && (
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: '14px',
                    backgroundColor: '#FEF2F2',
                    border: '1.5px solid #FECACA',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                  }}
                >
                  <ShieldAlert size={20} color="#DC2626" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#DC2626' }}>
                      Known Allergies &amp; Contraindications:
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#7F1D1D', marginTop: '3px' }}>
                      {selectedPatient.medicalHistory.allergies.join(', ')}
                    </div>
                  </div>
                </div>
              )}

              {/* Patient Basic Info Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '14px',
                  padding: '16px',
                  borderRadius: '14px',
                  backgroundColor: '#F8FAFC',
                }}
              >
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, display: 'block' }}>Mobile Number</span>
                  <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 750 }}>{selectedPatient.mobile}</span>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, display: 'block' }}>Email Address</span>
                  <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 750 }}>{selectedPatient.email}</span>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, display: 'block' }}>Blood Group</span>
                  <span style={{ fontSize: '13px', color: '#DC2626', fontWeight: 800 }}>{selectedPatient.bloodGroup}</span>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, display: 'block' }}>Emergency Contact</span>
                  <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 750 }}>{selectedPatient.emergencyContact || 'None listed'}</span>
                </div>
              </div>

              {/* Conditions & Previous Diagnoses */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', margin: '0 0 10px 0' }}>
                  Documented Medical Conditions
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedPatient.medicalHistory?.conditions?.length > 0 ? (
                    selectedPatient.medicalHistory.conditions.map((c, i) => (
                      <span
                        key={i}
                        style={{
                          padding: '5px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#F0FAFA',
                          color: '#075960',
                          fontSize: '12px',
                          fontWeight: 750,
                        }}
                      >
                        {c}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: '12.5px', color: '#64748B' }}>None documented</span>
                  )}
                </div>
              </div>

              {/* Quick Jump Buttons */}
              <div style={{ display: 'flex', gap: '12px', paddingTop: '10px', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/doctor/medical-history', { state: { selectedPatientId: selectedPatient.id } });
                  }}
                  style={{
                    flex: 1,
                    padding: '11px',
                    borderRadius: '12px',
                    backgroundColor: '#075960',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                  }}
                >
                  <Activity size={15} />
                  <span>View Full Medical History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate('/doctor/prescriptions', { state: { selectedPatient: selectedPatient } });
                  }}
                  style={{
                    flex: 1,
                    padding: '11px',
                    borderRadius: '12px',
                    backgroundColor: '#059669',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                  }}
                >
                  <FileText size={15} />
                  <span>Create Digital Prescription</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Patient Modal */}
      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              maxWidth: '580px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1.5px solid #CFEBEE',
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            <div
              style={{
                padding: '20px 26px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'linear-gradient(135deg, #F3FBFB 0%, #E2F5F6 100%)',
                borderTopLeftRadius: '24px',
                borderTopRightRadius: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '11px',
                    backgroundColor: '#0B646B',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <UserPlus size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 850, color: '#0F172A' }}>
                    Add New Patient
                  </h3>
                  <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                    Register a patient into your clinical directory
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddPatientSubmit} style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {formError && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#DC2626',
                    fontSize: '12.5px',
                    fontWeight: 700,
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label style={FIELD_LABEL_STYLE}>Patient Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Patil"
                  value={newPatient.name}
                  onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                  style={FIELD_INPUT_STYLE}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Age (Years) *</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    required
                    placeholder="e.g. 32"
                    value={newPatient.age}
                    onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </div>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Gender *</label>
                  <select
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Blood Group</label>
                  <select
                    value={newPatient.bloodGroup}
                    onChange={(e) => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={newPatient.mobile}
                    onChange={(e) => setNewPatient({ ...newPatient, mobile: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </div>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Email Address</label>
                  <input
                    type="email"
                    placeholder="patient@example.com"
                    value={newPatient.email}
                    onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </div>
              </div>

              <div>
                <label style={FIELD_LABEL_STYLE}>Emergency Contact</label>
                <input
                  type="text"
                  placeholder="Name & phone (e.g. Rahul Patil - 9822000111)"
                  value={newPatient.emergencyContact}
                  onChange={(e) => setNewPatient({ ...newPatient, emergencyContact: e.target.value })}
                  style={FIELD_INPUT_STYLE}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Known Allergies (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Penicillin, Dust"
                    value={newPatient.allergies}
                    onChange={(e) => setNewPatient({ ...newPatient, allergies: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </div>
                <div>
                  <label style={FIELD_LABEL_STYLE}>Medical Conditions (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Hypertension, Diabetes"
                    value={newPatient.conditions}
                    onChange={(e) => setNewPatient({ ...newPatient, conditions: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F8FAFC',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '10px 22px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #0B646B 0%, #074C52 100%)',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 750,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(11, 100, 107, 0.25)',
                  }}
                >
                  <UserPlus size={15} />
                  <span>Save Patient</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
