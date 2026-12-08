import React, { useState } from 'react';
import navbarEmblem from '../assets/images/inocare-navbar-emblem.png';
import exactFooterLogo from '../assets/images/inocare-footer-exact-logo.png';

export default function Logo({
  variant = 'default',
  size = 'normal',
  showTagline = false,
  iconOnly = false,
  style = {},
  className = '',
}) {
  const [imgError, setImgError] = useState(false);
  const isFooter = variant === 'footer';
  const isDark = variant === 'white' || variant === 'sidebar' || variant === 'dark';
  const isOrange = variant === 'orange' || variant === 'pharma';
  const isPurple = variant === 'purple' || variant === 'lab';
  const isDoctor = variant === 'doctor';
  const isHospital = variant === 'hospital';
  const isPatient = variant === 'patient';
  const isAdmin = variant === 'admin' || variant === 'superadmin';
  const isDashboardVariant = isDark || isOrange || isPurple || isDoctor || isHospital || isPatient || isAdmin || isFooter;

  const heightMap = {
    small: 34,
    normal: 48,
    large: 64,
  };

  const imgHeight = typeof size === 'number' ? size : (heightMap[size] || 48);

  if (variant === 'navbar') {
    return (
      <img
        src="/inocare-official-banner.png"
        alt="INOCARE 360 – A Complete Healthcare Ecosystem"
        style={{
          height: `${imgHeight}px`,
          width: 'auto',
          maxWidth: '220px',
          objectFit: 'contain',
          display: 'block',
          ...style,
        }}
        className={className}
      />
    );
  }

  // If icon-only requested (e.g. collapsed sidebar, favicons, compact badges)
  if (iconOnly) {
    let emblemSrc = navbarEmblem;
    if (isOrange) emblemSrc = '/inocare-emblem-orange.png?v=3';
    else if (isPurple) emblemSrc = '/inocare-emblem-purple.png?v=3';
    else if (isDoctor) emblemSrc = '/inocare-emblem-doctor.png?v=3';
    else if (isHospital) emblemSrc = '/inocare-emblem-hospital.png?v=3';
    else if (isPatient) emblemSrc = '/inocare-emblem-patient.png?v=3';
    else if (isAdmin || isDark) emblemSrc = '/inocare-emblem-admin.png?v=4';

    return (
      <img
        src={emblemSrc}
        alt="INOCARE 360 Emblem"
        style={{
          height: `${imgHeight}px`,
          width: 'auto',
          objectFit: 'contain',
          display: 'inline-block',
          verticalAlign: 'middle',
          ...style,
        }}
        className={className}
      />
    );
  }

  // Dark-background exact transparent PNG logo lockup for public Footer
  if (isFooter) {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          textDecoration: 'none',
          userSelect: 'none',
          lineHeight: 1,
          flexShrink: 0,
          ...style,
        }}
        className={className}
      >
        <img
          src={exactFooterLogo}
          alt="INOCARE 360 – A Complete Healthcare Ecosystem"
          style={{
            height: `${imgHeight}px`,
            width: 'auto',
            maxWidth: '100%',
            objectFit: 'contain',
            display: 'block',
            filter: 'contrast(1.04) saturate(1.08)',
          }}
        />
      </div>
    );
  }

  // Crisp centered wide navbar lockup: unclipped 50px emblem + vector INOCARE 360 TM + ECG heartbeat + tagline
  if (!isDashboardVariant) {
    const scale = Math.min(1, imgHeight / 60);
    const emblemH = Math.round(50 * scale);
    const titleSz = Math.round(20 * scale);
    const numSz = Math.round(21 * scale);
    const tagSz = Math.max(9, +(10 * scale).toFixed(1));

    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: `${Math.round(10 * scale)}px`,
          textDecoration: 'none',
          userSelect: 'none',
          lineHeight: 1,
          flexShrink: 0,
          ...style,
        }}
        className={className}
      >
        <img
          src={navbarEmblem}
          alt="INOCARE 360 Emblem"
          style={{
            height: `${emblemH}px`,
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
            flexShrink: 0,
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: `${Math.round(3 * scale)}px`,
          }}
        >
          {/* Crisp Vector INOCARE 360 + Orange Arc + TM */}
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: `${Math.round(4 * scale)}px` }}>
            <span
              style={{
                fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)',
                fontSize: `${titleSz}px`,
                fontWeight: 900,
                fontStyle: 'italic',
                letterSpacing: '0.01em',
                color: '#003057',
                lineHeight: 1,
              }}
            >
              INOCARE
            </span>
            <span
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                padding: `0 ${Math.round(5 * scale)}px`,
              }}
            >
              <svg
                viewBox="0 0 88 42"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: `-${Math.round(4 * scale)}px -${Math.round(5 * scale)}px`,
                  width: `calc(100% + ${Math.round(10 * scale)}px)`,
                  height: `calc(100% + ${Math.round(8 * scale)}px)`,
                  pointerEvents: 'none',
                  overflow: 'visible',
                }}
              >
                <path d="M14 9 C 38 -2, 76 1, 82 14 C 84 19, 77 21, 74 16 C 70 8, 42 5, 16 11 Z" fill="#f58220" />
                <path d="M8 34 C 34 42, 66 39, 78 29 C 62 36, 32 38, 12 31 Z" fill="#ffa94d" />
              </svg>
              <span
                style={{
                  fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)',
                  fontSize: `${numSz}px`,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  letterSpacing: '-0.02em',
                  color: '#1b9a32',
                  lineHeight: 1,
                  position: 'relative',
                }}
              >
                360
              </span>
            </span>
            <span
              style={{
                fontSize: `${Math.max(7.5, +(8 * scale).toFixed(1))}px`,
                fontWeight: 800,
                color: '#003057',
                border: '1px solid rgba(0, 48, 87, 0.65)',
                borderRadius: '9999px',
                padding: '1px 3px',
                lineHeight: 1,
                alignSelf: 'flex-start',
              }}
            >
              TM
            </span>
          </div>

          {/* Crisp Red ECG Heartbeat Underline */}
          <svg
            viewBox="0 0 210 10"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              width: '100%',
              height: `${Math.max(5, Math.round(6 * scale))}px`,
              display: 'block',
            }}
          >
            <defs>
              <linearGradient id="inocareNavPulseLine" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e11d2e" stopOpacity="0" />
                <stop offset="18%" stopColor="#e11d2e" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#e11d2e" stopOpacity="1" />
                <stop offset="82%" stopColor="#e11d2e" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#e11d2e" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 5.5 L88 5.5 L93 5.5 L97 2.5 L101 8.5 L105 1 L109 9 L113 3.5 L117 5.5 L210 5.5"
              fill="none"
              stroke="url(#inocareNavPulseLine)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Crisp Vector Tagline */}
          {showTagline && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}>
              <span style={{ flex: 1, height: '1.5px', background: 'linear-gradient(90deg, transparent, #2ea843)', minWidth: '8px' }} />
              <span
                style={{
                  fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)',
                  fontSize: `${tagSz}px`,
                  fontWeight: 700,
                  fontStyle: 'italic',
                  color: '#004b70',
                  letterSpacing: '0.015em',
                }}
              >
                A Complete Healthcare Ecosystem
              </span>
              <span style={{ flex: 1, height: '1.5px', background: 'linear-gradient(90deg, #2ea843, transparent)', minWidth: '8px' }} />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Choose appropriate logo file according to dashboard sidebar background/theme
  let logoSrc = '/inocare-logo.png?v=2';
  if (isOrange) {
    logoSrc = '/inocare-logo-orange.png?v=2';
  } else if (isPurple) {
    logoSrc = '/inocare-logo-purple.png?v=2';
  } else if (isDoctor) {
    logoSrc = '/inocare-logo-doctor.png?v=2';
  } else if (isHospital) {
    logoSrc = '/inocare-logo-hospital.png?v=2';
  } else if (isPatient) {
    logoSrc = '/inocare-logo-patient.png?v=2';
  } else if (isAdmin || isDark) {
    logoSrc = '/inocare-logo-admin.png?v=3';
  }

  if (imgError) {
    // Fallback if image path fails
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          textDecoration: 'none',
          userSelect: 'none',
          ...style,
        }}
        className={className}
      >
        <div
          style={{
            width: `${imgHeight}px`,
            height: `${imgHeight}px`,
            borderRadius: '10px',
            backgroundColor: '#0D47A1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontWeight: 900,
          }}
        >
          +
        </div>
        <div>
          <span style={{ fontSize: `${imgHeight * 0.45}px`, fontWeight: 800, color: isDark ? '#FFFFFF' : '#0D47A1' }}>
            INOCARE
          </span>{' '}
          <span style={{ fontSize: `${imgHeight * 0.45}px`, fontWeight: 900, color: '#43A047' }}>
            360
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        textDecoration: 'none',
        userSelect: 'none',
        ...style,
      }}
      className={className}
    >
      <img
        src={logoSrc}
        alt="INOCARE 360 – A Complete Healthcare Ecosystem"
        onError={() => setImgError(true)}
        style={{
          height: `${imgHeight}px`,
          width: 'auto',
          maxWidth: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
}
