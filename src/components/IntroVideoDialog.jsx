import React, { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import Logo from './Logo';
import inocareIntroVideo from '../assets/videos/inocare-intro.mp4';
import introPoster from '../assets/images/inocare-intro-poster.jpg';

function computeVideoLogoBox(stageRect) {
  const videoRatio = 16 / 9;
  const stageRatio = stageRect.width / Math.max(1, stageRect.height);
  const isContain = stageRatio <= 4 / 3;

  let renderedWidth;
  let renderedHeight;
  let offsetX;
  let offsetY;

  if (isContain) {
    renderedWidth = stageRect.width;
    renderedHeight = stageRect.width / videoRatio;
    offsetX = stageRect.left;
    offsetY = stageRect.top + (stageRect.height - renderedHeight) / 2;
  } else if (stageRatio > videoRatio) {
    renderedWidth = stageRect.width;
    renderedHeight = stageRect.width / videoRatio;
    offsetX = stageRect.left;
    offsetY = stageRect.top - (renderedHeight - stageRect.height) / 2;
  } else {
    renderedHeight = stageRect.height;
    renderedWidth = stageRect.height * videoRatio;
    offsetX = stageRect.left - (renderedWidth - stageRect.width) / 2;
    offsetY = stageRect.top;
  }

  // Center and dimensions of the logo lockup at 7.15s in inocare-intro.mp4
  return {
    centerX: offsetX + renderedWidth * 0.505,
    centerY: offsetY + renderedHeight * 0.438,
    width: renderedWidth * 0.7,
    height: renderedHeight * 0.395,
  };
}

/**
 * Full-screen opening intro video overlay that flies the crisp vector
 * <Logo variant="navbar" /> lockup directly into #site-navbar-logo.
 */
export default function IntroVideoDialog({ isOpen, onClose }) {
  const overlayRef = useRef(null);
  const videoRef = useRef(null);
  const flyingLogoRef = useRef(null);
  const hasTriggeredHandoffRef = useRef(false);
  const isMountedRef = useRef(true);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      const navbarLogo = document.getElementById('site-navbar-logo');
      if (navbarLogo) {
        navbarLogo.style.opacity = '';
        navbarLogo.style.transition = '';
      }
    };
  }, []);

  const triggerSeamlessHandoff = useCallback(async () => {
    if (hasTriggeredHandoffRef.current) return;
    hasTriggeredHandoffRef.current = true;

    const overlay = overlayRef.current;
    const video = videoRef.current;
    const flying = flyingLogoRef.current;
    const navbarLogo = document.getElementById('site-navbar-logo');
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!overlay || !video || !flying || !navbarLogo || prefersReduced) {
      onCloseRef.current?.();
      return;
    }

    const targetRect = navbarLogo.getBoundingClientRect();
    if (!targetRect || targetRect.width === 0 || targetRect.height === 0) {
      onCloseRef.current?.();
      return;
    }

    overlay.style.pointerEvents = 'none';
    overlay.style.background = 'transparent';

    const stageRect = overlay.getBoundingClientRect();
    const videoLogo = computeVideoLogoBox(stageRect);

    const startScale = Math.max(
      1.2,
      Math.min(videoLogo.width / targetRect.width, videoLogo.height / targetRect.height)
    );
    const startLeft = videoLogo.centerX - (targetRect.width * startScale) / 2;
    const startTop = videoLogo.centerY - (targetRect.height * startScale) / 2;
    const startDx = startLeft - targetRect.left;
    const startDy = startTop - targetRect.top;

    // Keep navbar logo slot clear while the crisp vector logo glides into it
    navbarLogo.style.transition = 'none';
    navbarLogo.style.opacity = '0';

    flying.style.left = `${targetRect.left}px`;
    flying.style.top = `${targetRect.top}px`;

    // Fade the still-playing video directly out over the live website
    const videoFade = video.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 380,
      easing: 'ease-out',
      fill: 'forwards',
    });

    // Glide the identical crisp vector <Logo variant="navbar" /> down into scale(1) at targetRect
    const flightAnim = flying.animate(
      [
        {
          transform: `translate3d(${startDx}px, ${startDy}px, 0) scale(${startScale})`,
          filter: 'drop-shadow(0 0 14px rgba(255, 255, 255, 0.92)) drop-shadow(0 0 28px rgba(46, 224, 180, 0.65))',
          opacity: 0,
        },
        {
          transform: `translate3d(${startDx}px, ${startDy}px, 0) scale(${startScale})`,
          filter: 'drop-shadow(0 0 14px rgba(255, 255, 255, 0.92)) drop-shadow(0 0 28px rgba(46, 224, 180, 0.65))',
          opacity: 1,
          offset: 0.14,
        },
        {
          transform: `translate3d(${startDx}px, ${startDy}px, 0) scale(${startScale})`,
          filter: 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.85)) drop-shadow(0 0 24px rgba(46, 224, 180, 0.55))',
          opacity: 1,
          offset: 0.22,
        },
        {
          transform: `translate3d(${startDx * 0.45}px, ${startDy * 0.45}px, 0) scale(${(startScale + 1) * 0.5})`,
          filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.65))',
          opacity: 1,
          offset: 0.56,
        },
        {
          transform: 'translate3d(0px, 0px, 0) scale(1)',
          filter: 'drop-shadow(0 0 0px rgba(255, 255, 255, 0))',
          opacity: 1,
          offset: 0.88,
        },
        {
          transform: 'translate3d(0px, 0px, 0) scale(1)',
          filter: 'drop-shadow(0 0 0px rgba(255, 255, 255, 0))',
          opacity: 1,
        },
      ],
      {
        duration: 920,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    const revealTimer = setTimeout(() => {
      if (!isMountedRef.current) return;
      navbarLogo.style.opacity = '1';
    }, 820);

    try {
      await Promise.all([videoFade.finished, flightAnim.finished]);
    } catch {
      // Ignore canceled animations if unmounted early
    } finally {
      clearTimeout(revealTimer);
      if (isMountedRef.current) {
        navbarLogo.style.opacity = '1';
        navbarLogo.style.transition = '';
        onCloseRef.current?.();
      }
    }
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;

    hasTriggeredHandoffRef.current = false;
    const overlay = overlayRef.current;
    const video = videoRef.current;
    const flying = flyingLogoRef.current;

    if (overlay) {
      overlay.style.pointerEvents = 'auto';
      overlay.style.background = '';
    }
    if (flying) {
      flying.getAnimations().forEach((a) => a.cancel());
      flying.style.opacity = '0';
      flying.style.transform = '';
    }
    if (video) {
      video.getAnimations().forEach((a) => a.cancel());
      video.style.opacity = '1';
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          onCloseRef.current?.();
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let rafId;
    const monitorProgress = () => {
      const video = videoRef.current;
      if (video && !hasTriggeredHandoffRef.current && video.currentTime >= 7.15) {
        triggerSeamlessHandoff();
        return;
      }
      if (!hasTriggeredHandoffRef.current) {
        rafId = requestAnimationFrame(monitorProgress);
      }
    };
    rafId = requestAnimationFrame(monitorProgress);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, triggerSeamlessHandoff]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="intro-overlay"
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        className="intro-overlay__video"
        src={inocareIntroVideo}
        poster={introPoster}
        autoPlay
        muted
        playsInline
        preload="auto"
        width={1920}
        height={1080}
        onEnded={triggerSeamlessHandoff}
      />

      <div ref={flyingLogoRef} className="intro-overlay__flying-emblem">
        <Logo variant="navbar" size={56} />
      </div>
    </div>
  );
}
