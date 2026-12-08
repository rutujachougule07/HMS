import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ImageUploadField({
  label = 'Upload Image',
  value = '',
  onChange,
  onFileSelect,
  required = false,
  helperText = 'PNG, JPG, WEBP, SVG or GIF (Max 10MB)',
  maxSizeMB = 10,
  style = {}
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [fileDetails, setFileDetails] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setError('');

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, WEBP, SVG, GIF).');
      return;
    }

    // Check file size
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`Image size exceeds ${maxSizeMB}MB limit. Please choose a smaller file.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      
      // Compute dimensions using temporary image element
      const img = new window.Image();
      img.onload = () => {
        const details = {
          name: file.name,
          size: file.size < 1024 * 1024 
            ? `${(file.size / 1024).toFixed(1)} KB` 
            : `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          dimensions: `${img.naturalWidth} x ${img.naturalHeight}`,
          type: file.type
        };
        setFileDetails(details);
        if (onFileSelect) {
          onFileSelect(file, dataUrl, details);
        }
      };
      img.src = dataUrl;

      if (onChange) {
        onChange(dataUrl);
      }
    };

    reader.onerror = () => {
      setError('Failed to read image file. Please try again.');
    };

    reader.readAsDataURL(file);
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    setError('');
    setFileDetails(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onChange) {
      onChange('');
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div style={{ ...style }}>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
            {label} {required && <span style={{ color: '#EF4444' }}>*</span>}
          </label>
          {value && (
            <span style={{ fontSize: '11px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
              <CheckCircle2 size={12} /> Image Ready
            </span>
          )}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />

      {value ? (
        /* Image Preview Box */
        <div
          style={{
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            padding: '10px',
            backgroundColor: '#F8FAFC',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          <div
            style={{
              position: 'relative',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: '#0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              maxHeight: '200px',
              minHeight: '140px'
            }}
          >
            <img
              src={value}
              alt="Uploaded Preview"
              style={{
                width: '100%',
                maxHeight: '200px',
                objectFit: 'contain',
                display: 'block'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#64748B' }}>
              <ImageIcon size={14} color="#0D47A1" />
              <span>
                {fileDetails?.name || (value.startsWith('data:') ? 'Local Image Uploaded' : 'Configured Image')}
              </span>
              {fileDetails?.dimensions && (
                <span style={{ backgroundColor: '#E2E8F0', padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 600 }}>
                  {fileDetails.dimensions}
                </span>
              )}
              {fileDetails?.size && (
                <span style={{ backgroundColor: '#E2E8F0', padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 600 }}>
                  {fileDetails.size}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={triggerFileInput}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background-color 0.15s'
                }}
              >
                <RefreshCw size={12} />
                Change Image
              </button>

              <button
                type="button"
                onClick={handleRemove}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #FCA5A5',
                  backgroundColor: '#FEF2F2',
                  color: '#B91C1C',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={12} />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Dropzone Box */
        <div
          onClick={triggerFileInput}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${isDragging ? '#0D47A1' : '#CBD5E1'}`,
            borderRadius: '10px',
            padding: '24px 16px',
            textAlign: 'center',
            backgroundColor: isDragging ? '#EFF6FF' : '#F8FAFC',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: isDragging ? '#DBEAFE' : '#E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDragging ? '#0D47A1' : '#475569'
            }}
          >
            <UploadCloud size={22} />
          </div>

          <div>
            <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
              Click to browse or drag and drop image
            </p>
            <p style={{ margin: '3px 0 0', fontSize: '11px', color: '#64748B' }}>
              {helperText}
            </p>
          </div>

          <button
            type="button"
            style={{
              marginTop: '4px',
              padding: '6px 14px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#0D47A1',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Choose File from Device
          </button>
        </div>
      )}

      {error && (
        <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#DC2626' }}>
          <AlertCircle size={12} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
