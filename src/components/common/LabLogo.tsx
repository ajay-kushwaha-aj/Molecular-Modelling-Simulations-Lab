import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import mmsLabLogo from '../../assets/mms-lab-logo.png';
import uohLogo from '../../assets/uoh-logo.png';
import { useTheme } from '../../context/ThemeContext';

const SUBTITLES = ['University of Hyderabad', 'Institute of Eminence'] as const;

interface LabLogoProps {
  variant?: 'navbar' | 'footer';
  showText?: boolean;
  className?: string;
  onLabClick?: () => void;
}

const FallbackLabSvg: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <polygon
      points="32,6 54,19 54,45 32,58 10,45 10,19"
      stroke="currentColor"
      strokeWidth="2.5"
      fill="none"
    />
    <path
      d="M22 24C26 24 28 40 32 40C36 40 38 24 42 24"
      stroke="#0284C7"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M22 40C26 40 28 24 32 24C36 24 38 40 42 40"
      stroke="#0D9488"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const LabLogo: React.FC<LabLogoProps> = ({
  variant = 'navbar',
  showText = true,
  className = '',
  onLabClick,
}) => {
  const { theme } = useTheme();
  const [labImgError, setLabImgError] = useState(false);
  const [uohImgError, setUohImgError] = useState(false);
  const [subtitleIdx, setSubtitleIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSubtitleIdx((prev) => (prev + 1) % SUBTITLES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const isFooter = variant === 'footer';
  const isDarkSurface = isFooter || theme === 'dark';

  const uohHeightClass = isFooter ? 'h-12 w-auto' : 'h-10 w-auto';
  const labHeightClass = isFooter ? 'h-10 w-auto' : 'h-8 sm:h-9 w-auto';
  const dividerClass = isFooter
    ? 'h-9 w-px bg-white/25 shrink-0'
    : 'h-8 w-px bg-[var(--border-subtle)] shrink-0';

  // High-contrast, halo-free rendering on dark surfaces without any boxy frame
  const uohFilter = isDarkSurface ? 'brightness(0) invert(1) opacity(0.95)' : undefined;
  const labFilter = isDarkSurface
    ? 'brightness(1.38) saturate(1.2) contrast(1.08)'
    : undefined;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Borderless Out-of-the-Box Lockup: University of Hyderabad -> Vertical Divider -> MMS Lab */}
      {!uohImgError && (
        <a
          href="https://uohyd.ac.in/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="University of Hyderabad Official Website"
          title="Visit University of Hyderabad (uohyd.ac.in)"
          className="shrink-0 rounded-lg py-0.5 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]"
        >
          <img
            src={uohLogo}
            alt="University of Hyderabad Crest"
            decoding="async"
            loading={isFooter ? 'lazy' : 'eager'}
            className={`block ${uohHeightClass} object-contain shrink-0 transition-[filter] duration-200`}
            style={{ filter: uohFilter }}
            onError={() => setUohImgError(true)}
          />
        </a>
      )}

      <span className={dividerClass} aria-hidden="true" />

      <Link
        to="/"
        onClick={onLabClick}
        aria-label="Molecular Modelling & Simulations Lab Home"
        className="inline-flex items-center gap-2.5 rounded-lg py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]"
      >
        {!labImgError ? (
          <img
            src={mmsLabLogo}
            alt="Molecular Modelling & Simulations Lab Logo"
            decoding="async"
            loading={isFooter ? 'lazy' : 'eager'}
            className={`block ${labHeightClass} object-contain shrink-0 transition-[filter] duration-200`}
            style={{ filter: labFilter }}
            onError={() => setLabImgError(true)}
          />
        ) : (
          <FallbackLabSvg className={labHeightClass} />
        )}

        {showText && (
          <div className="flex flex-col leading-tight">
            <span
              className={`font-display font-bold tracking-tight ${
                isFooter
                  ? 'text-base text-white'
                  : 'text-[13px] sm:text-sm text-[var(--text-primary)]'
              }`}
            >
              Molecular Modelling &amp; Simulations Lab
            </span>
            <div className="relative h-4 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={SUBTITLES[subtitleIdx]}
                  initial={{ y: -14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 14, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`block font-mono text-[10.5px] sm:text-[11px] leading-4 tracking-tight ${
                    isFooter ? 'text-sky-200/80' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {SUBTITLES[subtitleIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        )}
      </Link>
    </div>
  );
};
