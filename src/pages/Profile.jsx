import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  HeartPulse,
  ShieldCheck,
  Save,
  CheckCircle,
  Camera,
  Upload,
  Trash2,
  Image,
  X,
  Check,
} from 'lucide-react';

// Preset realistic healthcare & user avatars
const PRESET_AVATARS = [
  { id: 'av-1', name: 'Female Portrait 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-2', name: 'Female Portrait 2', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-3', name: 'Female Portrait 3', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-4', name: 'Female Portrait 4', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-5', name: 'Male Portrait 1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-6', name: 'Male Portrait 2', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-7', name: 'Male Portrait 3', url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400' },
  { id: 'av-8', name: 'Medical Specialist', url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400' },
];

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useData();
  const { t } = useLanguage();

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || 'Johnathan Doe',
    email: user?.email || 'johnathan.doe@inocare.com',
    phone: user?.phone || '+1 (555) 234-5678',
    dob: user?.dob || '1988-06-14',
    gender: user?.gender || 'Male',
    bloodGroup: user?.bloodGroup || 'O+ Positive',
    address: user?.address || '742 Evergreen Terrace, Springfield, OR 97477',
    emergencyContact: user?.emergencyContact || 'Sarah Doe (Spouse) - +1 (555) 987-6543',
    allergies: user?.allergies || 'Penicillin, Shellfish',
    chronicConditions: user?.chronicConditions || 'Mild Hypertension (Managed)',
    avatar: user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  });

  const [saving, setSaving] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Upload image from user's device
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, JPEG, WEBP)', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size should be less than 5MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target.result;
      setFormData((prev) => ({ ...prev, avatar: base64Url }));
      updateProfile({ avatar: base64Url });
      showToast('Profile photo updated successfully!', 'success');
    };
    reader.readAsDataURL(file);
  };

  // Select preset avatar
  const handleSelectPresetAvatar = (url) => {
    setFormData((prev) => ({ ...prev, avatar: url }));
    updateProfile({ avatar: url });
    setAvatarModalOpen(false);
    showToast('Profile photo updated successfully!', 'success');
  };

  // Apply custom image URL
  const handleApplyCustomUrl = (e) => {
    e.preventDefault();
    if (!customUrlInput.trim()) return;
    setFormData((prev) => ({ ...prev, avatar: customUrlInput.trim() }));
    updateProfile({ avatar: customUrlInput.trim() });
    setCustomUrlInput('');
    setAvatarModalOpen(false);
    showToast('Profile photo updated successfully!', 'success');
  };

  // Reset photo to default
  const handleRemovePhoto = () => {
    const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';
    setFormData((prev) => ({ ...prev, avatar: defaultAvatar }));
    updateProfile({ avatar: defaultAvatar });
    showToast('Profile photo reset to default.', 'info');
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      updateProfile(formData);
      setSaving(false);
      showToast('Profile information updated successfully!', 'success');
    }, 500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Hidden File Input for Direct Upload */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
            {t.profileHeading && t.profileHeading !== 'profileHeading'
              ? t.profileHeading
              : 'Patient Profile & Medical ID'}
          </h1>
          <span className="badge badge-green">
            <CheckCircle size={12} /> {t.verifiedPatientBadge && t.verifiedPatientBadge !== 'verifiedPatientBadge' ? t.verifiedPatientBadge : 'Verified Patient'}
          </span>
        </div>
        <p style={{ fontSize: '14px', color: '#64748B', marginTop: '2px' }}>
          {t.profileSubtitle && t.profileSubtitle !== 'profileSubtitle'
            ? t.profileSubtitle
            : 'Manage your personal identifiers, contact details, emergency medical contacts, and health flags.'}
        </p>
      </div>

      <form onSubmit={handleSave}>
        {/* Profile Card */}
        <div className="card" style={{ padding: '32px', marginBottom: '24px' }}>
          {/* Avatar and Basic Header with Photo Edit Option */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              paddingBottom: '24px',
              borderBottom: '1px solid #E2E8F0',
              marginBottom: '28px',
              flexWrap: 'wrap',
            }}
          >
            {/* Interactive Photo Frame with Camera Badge */}
            <div style={{ position: 'relative' }}>
              <img
                src={formData.avatar || user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                alt={formData.fullName}
                style={{
                  width: '96px',
                  height: '96px',
                  borderRadius: '24px',
                  objectFit: 'cover',
                  border: '3px solid #0D47A1',
                  boxShadow: '0 8px 24px rgba(13, 71, 161, 0.18)',
                  display: 'block',
                }}
              />
              {/* Camera Icon Overlay Trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload / Change Profile Photo"
                style={{
                  position: 'absolute',
                  bottom: '-4px',
                  right: '-4px',
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  border: '2.5px solid #FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                  transition: 'transform 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                <Camera size={16} />
              </button>
            </div>

            {/* Profile Info and Action Buttons */}
            <div style={{ flex: 1, minWidth: '260px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
                <div>
                  <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1E293B' }}>{formData.fullName}</h2>
                  <div style={{ fontSize: '14px', color: '#0D47A1', fontWeight: 600 }}>
                    Patient ID: {user?.patientId || 'INO-8842-US'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                    Member Since: {user?.memberSince || 'March 2024'} • Status: Active Account
                  </div>
                </div>

                {/* Photo Editing Action Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-outline-primary btn-sm"
                    style={{ gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 700 }}
                  >
                    <Upload size={14} /> Upload Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvatarModalOpen(true)}
                    className="btn btn-secondary btn-sm"
                    style={{
                      backgroundColor: '#059669',
                      color: '#FFFFFF',
                      border: 'none',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    <Image size={14} /> Choose Avatar
                  </button>
                  {formData.avatar && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      title="Reset Photo"
                      style={{
                        backgroundColor: '#FEE2E2',
                        color: '#DC2626',
                        border: '1px solid #FECDD3',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields Grid */}
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B', marginBottom: '16px' }}>
            Personal & Contact Information
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="fullName"
                className="form-input"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number *</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                name="dob"
                className="form-input"
                value={formData.dob}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                name="gender"
                className="form-input"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary / Other">Non-binary / Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select
                name="bloodGroup"
                className="form-input"
                value={formData.bloodGroup}
                onChange={handleChange}
              >
                <option value="A+ Positive">A+ Positive</option>
                <option value="A- Negative">A- Negative</option>
                <option value="B+ Positive">B+ Positive</option>
                <option value="B- Negative">B- Negative</option>
                <option value="O+ Positive">O+ Positive</option>
                <option value="O- Negative">O- Negative</option>
                <option value="AB+ Positive">AB+ Positive</option>
                <option value="AB- Negative">AB- Negative</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '10px' }}>
            <label className="form-label">Home Address / City</label>
            <input
              type="text"
              name="address"
              className="form-input"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          {/* Medical Clinical Markers */}
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B', marginTop: '28px', marginBottom: '16px' }}>
            Clinical & Emergency Details
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label">Emergency Contact Person & Phone</label>
              <input
                type="text"
                name="emergencyContact"
                className="form-input"
                value={formData.emergencyContact}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Known Allergies</label>
              <input
                type="text"
                name="allergies"
                className="form-input"
                value={formData.allergies}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Chronic Conditions / Ongoing Regimens</label>
              <input
                type="text"
                name="chronicConditions"
                className="form-input"
                value={formData.chronicConditions}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Action Footer */}
          <div
            style={{
              paddingTop: '24px',
              borderTop: '1px solid #E2E8F0',
              marginTop: '20px',
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <button
              type="submit"
              className="btn btn-secondary btn-lg"
              disabled={saving}
              style={{ gap: '8px', backgroundColor: '#0D47A1', color: '#FFFFFF', border: 'none' }}
            >
              <Save size={18} />
              {saving ? 'Saving Profile...' : 'Save Profile Changes'}
            </button>
          </div>
        </div>
      </form>

      {/* ========================================================================= */}
      {/* AVATAR SELECTION & EDIT MODAL */}
      {/* ========================================================================= */}
      {avatarModalOpen && (
        <div className="modal-overlay" onClick={() => setAvatarModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Camera size={20} color="#0D47A1" />
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B' }}>
                  Edit Profile Photo
                </h3>
              </div>
              <button
                onClick={() => setAvatarModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Option 1: Direct File Upload */}
              <div
                onClick={() => {
                  fileInputRef.current?.click();
                  setAvatarModalOpen(false);
                }}
                style={{
                  border: '2px dashed #0D47A1',
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'center',
                  backgroundColor: '#F8FAFF',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease',
                }}
              >
                <Upload size={32} color="#0D47A1" style={{ margin: '0 auto 8px auto' }} />
                <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#1E293B' }}>
                  Upload Photo from Computer / Phone
                </h4>
                <p style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  Click to browse your device (supports PNG, JPG, JPEG, WEBP up to 5MB)
                </p>
              </div>

              {/* Option 2: Preset Avatar Gallery */}
              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', display: 'block', marginBottom: '10px' }}>
                  Or Choose from Ready Healthcare Avatars:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                  {PRESET_AVATARS.map((av) => (
                    <div
                      key={av.id}
                      onClick={() => handleSelectPresetAvatar(av.url)}
                      style={{
                        position: 'relative',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: formData.avatar === av.url ? '3px solid #0D47A1' : '2px solid #E2E8F0',
                        boxShadow: formData.avatar === av.url ? '0 4px 12px rgba(13, 71, 161, 0.25)' : 'none',
                        transition: 'transform 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    >
                      <img
                        src={av.url}
                        alt={av.name}
                        style={{ width: '100%', height: '80px', objectFit: 'cover', display: 'block' }}
                      />
                      {formData.avatar === av.url && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '6px',
                            right: '6px',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            backgroundColor: '#0D47A1',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Check size={12} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Option 3: Image URL input */}
              <form onSubmit={handleApplyCustomUrl}>
                <label style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                  Or Paste Image URL:
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="url"
                    placeholder="https://example.com/my-photo.jpg"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                    }}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '13px' }}
                  >
                    Apply URL
                  </button>
                </div>
              </form>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setAvatarModalOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
