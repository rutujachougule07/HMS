/**
 * INOCARE 360° - CMS Utility Functions
 * Helper functions for SEO slugs, date formatting, video embedding, and content validation.
 */

// Generate an SEO-friendly URL slug from any title string
export function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word characters (except spaces and hyphens)
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with single hyphen
    .replace(/^-+|-+$/g, ''); // Trim leading and trailing hyphens
}

// Ensure unique slug across an existing collection
export function ensureUniqueSlug(slug, existingItems = [], currentId = null) {
  let baseSlug = slug || 'content';
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (existingItems.some((item) => item.slug === uniqueSlug && item.id !== currentId)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
  }
  return uniqueSlug;
}

// Extract YouTube video ID from various YouTube URL formats
export function extractYouTubeEmbedId(url) {
  if (!url) return 'dQw4w9WgXcQ';
  if (url.length === 11 && !url.includes('/') && !url.includes('.')) {
    return url;
  }
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : 'dQw4w9WgXcQ';
}

// Format date into human-readable format
export function formatCmsDate(dateString) {
  if (!dateString) return 'Recent';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

// Category badge color mapping
export function getCategoryBadgeStyle(categoryName) {
  const map = {
    'Cardiology': { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
    'Heart Health': { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
    'Diabetes & Metabolism': { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
    'Nutrition & Diet': { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
    'General Health': { bg: '#F8FAFC', text: '#334155', border: '#CBD5E1' },
    'Mental Health': { bg: '#FAF5FF', text: '#7E22CE', border: '#E9D5FF' },
    'Fitness & Exercise': { bg: '#FFF7ED', text: '#C2410C', border: '#FFEDD5' },
    'Pediatrics': { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' },
    'Child Health': { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' },
    'Women\'s Health': { bg: '#FDF2F8', text: '#BE185D', border: '#FBCFE8' },
    'Neurosciences': { bg: '#EEF2FF', text: '#4338CA', border: '#C7D2FE' },
    'Disease Awareness': { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  };

  return (
    map[categoryName] || {
      bg: '#F1F5F9',
      text: '#475569',
      border: '#E2E8F0',
    }
  );
}

// Validate media file upload
export function validateMediaUpload(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4'];
  const maxSize = 25 * 1024 * 1024; // 25 MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type (${file.type}). Allowed: JPG, PNG, WEBP, GIF, SVG, MP4.`,
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds 25 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  return { valid: true };
}
