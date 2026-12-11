import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface LabPreloaderProps {
  /** Optional path or imported asset for your custom lab logo (e.g. mmsLabLogo) */
  logoSrc?: string;
  /** Total loading duration in milliseconds (default: 2400ms) */
  durationMs?: number;
  /** If true, plays only once per browser session via sessionStorage */
  onlyOncePerSession?: boolean;
  /** Callback fired once the exit transition finishes */
  onComplete?: () => void;
}

const LEFT_STATUS_STEPS = [
  'INITIALIZING SIMULATIONS...',
  'BUILDING MOLECULAR LATTICE...',
  'CALIBRATING 3D ENGINE...',
  'ENVIRONMENT READY',
];

const RIGHT_STATUS_STEPS = [
  'LOADING DATABASE...',
  'SYNCING CV & PUBLICATIONS...',
  'MOUNTING WEBGL SHADERS...',
  'MMS LAB · UoH',
];

export const LabPreloader: React.FC<LabPreloaderProps> = ({
  logoSrc,
  durationMs = 2400,
  onlyOncePerSession = false,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (onlyOncePerSession && typeof window !== 'undefined') {
      return !sessionStorage.getItem('mms_lab_preloaded');
    }
    return true;
  });
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (!isVisible) return;

    // Lock body scroll while preloader is active
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const effectiveDuration = prefersReducedMotion ? 500 : durationMs;
    const startTime = performance.now();
    let frameId: number;
    let timeoutId: number | undefined;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawRatio = Math.min(elapsed / effectiveDuration, 1);
      // Smooth ease-out cubic curve for realistic scientific telemetry feel
      const eased = 1 - Math.pow(1 - rawRatio, 3);
      const nextValue = Math.round(eased * 100);

      setProgress(nextValue);

      if (rawRatio < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        timeoutId = window.setTimeout(() => {
          if (onlyOncePerSession && typeof window !== 'undefined') {
            sessionStorage.setItem('mms_lab_preloaded', 'true');
          }
          setIsVisible(false);
          document.body.style.overflow = originalOverflow;
          onComplete?.();
        }, 280);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      document.body.style.overflow = originalOverflow;
    };
  }, [isVisible, durationMs, onlyOncePerSession, prefersReducedMotion, onComplete]);

  const stepIndex = Math.min(
    LEFT_STATUS_STEPS.length - 1,
    Math.floor((progress / 100) * LEFT_STATUS_STEPS.length)
  );

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="mms-lab-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            filter: 'blur(6px)',
            transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#040D16] text-[#F0F9FF] select-none"
          role="status"
          aria-live="polite"
          aria-label="Loading Molecular Modelling and Simulations Lab"
        >
          {/* Ambient Radial Scientific Glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(2, 132, 199, 0.22) 0%, rgba(13, 148, 136, 0.1) 34%, rgba(4, 13, 22, 0.98) 74%)',
            }}
          />

          {/* Subtle Technical Coordinate Grid Backdrop */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(56, 189, 248, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.28) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage:
                'radial-gradient(ellipse at center, black 18%, transparent 78%)',
              WebkitMaskImage:
                'radial-gradient(ellipse at center, black 18%, transparent 78%)',
            }}
          />

          {/* Main Centered Telemetry & Logo Stage */}
          <div className="relative z-10 flex flex-col items-center px-6 w-full max-w-2xl">
            {/* Concentric Futuristic Orbital Rings + Logo */}
            <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 mb-6">
              {/* Outer Slow-Rotating Telemetry Ring */}
              <motion.svg
                viewBox="0 0 320 320"
                className="absolute inset-0 w-full h-full"
                animate={prefersReducedMotion ? {} : { rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
              >
                <defs>
                  <linearGradient id="orbitCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#2DD4BF" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <circle
                  cx="160"
                  cy="160"
                  r="146"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.16)"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="134"
                  fill="none"
                  stroke="url(#orbitCyan)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="190 660"
                />
                {/* Orbiting Molecular Node */}
                <circle cx="160" cy="26" r="4" fill="#38BDF8" />
              </motion.svg>

              {/* Middle Counter-Rotating Precision Ring */}
              <motion.svg
                viewBox="0 0 260 260"
                className="absolute w-[82%] h-[82%]"
                animate={prefersReducedMotion ? {} : { rotate: -360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              >
                <defs>
                  <linearGradient id="orbitTeal" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <circle
                  cx="130"
                  cy="130"
                  r="112"
                  fill="none"
                  stroke="url(#orbitTeal)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="140 560"
                />
                <circle cx="242" cy="130" r="3.5" fill="#2DD4BF" />
              </motion.svg>

              {/* Tilted Elliptical Simulation Orbit */}
              <motion.svg
                viewBox="0 0 300 300"
                className="absolute w-[96%] h-[96%] opacity-70"
                animate={
                  prefersReducedMotion
                    ? {}
                    : { rotate: [0, 8, 0, -8, 0], scale: [0.98, 1.02, 0.98] }
                }
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ellipse
                  cx="150"
                  cy="150"
                  rx="136"
                  ry="52"
                  transform="rotate(-22 150 150)"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.35)"
                  strokeWidth="1.25"
                  strokeDasharray="3 5"
                />
                <ellipse
                  cx="150"
                  cy="150"
                  rx="136"
                  ry="52"
                  transform="rotate(22 150 150)"
                  fill="none"
                  stroke="rgba(45, 212, 191, 0.28)"
                  strokeWidth="1.25"
                />
              </motion.svg>

              {/* Soft Core Halo Behind Logo */}
              <motion.div
                className="absolute w-32 h-32 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(45,212,191,0.18) 60%, transparent 100%)',
                }}
                animate={prefersReducedMotion ? {} : { opacity: [0.55, 0.95, 0.55], scale: [0.92, 1.08, 0.92] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Centered Lab Logo Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-[#0C2134]/80 border border-[#38BDF8]/30 backdrop-blur-md shadow-[0_0_40px_rgba(2,132,199,0.35)] p-3"
              >
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt="MMS Lab Logo"
                    className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]"
                  />
                ) : (
                  /* Crisp Geometric Fallback Emblem if logoSrc is not passed */
                  <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    className="w-20 h-20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#2DD4BF" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M32 8L52 19.5V28.5M52 36.5V44.5L32 56L12 44.5V36.5M12 27.5V19.5L32 8"
                      stroke="url(#logoGrad)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M8 35C16.5 23.5 24.5 23.5 32 32C39.5 40.5 47.5 40.5 56 29"
                      stroke="#F0F9FF"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="32" cy="8" r="3.5" fill="#38BDF8" />
                    <circle cx="52" cy="44.5" r="3.5" fill="#2DD4BF" />
                    <circle cx="12" cy="44.5" r="3.5" fill="#38BDF8" />
                  </svg>
                )}
              </motion.div>
            </div>

            {/* Lab Title Typography */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="text-center space-y-1.5 mb-8"
            >
              <p
                className="text-xl sm:text-3xl font-bold tracking-[0.14em] text-white uppercase leading-tight"
                style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
              >
                Molecular Modelling
                <span className="block text-[#38BDF8] mt-0.5">&amp; Simulations Lab</span>
              </p>
              <p
                className="text-[11px] tracking-[0.22em] text-[#93B4CE] uppercase"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                University of Hyderabad
              </p>
            </motion.div>

            {/* Futuristic Telemetry Progress Bar */}
            <div className="w-full max-w-md space-y-2.5">
              {/* Progress Track */}
              <div className="relative h-[3px] w-full rounded-full bg-[#183650] overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    background:
                      'linear-gradient(90deg, #0284C7 0%, #38BDF8 55%, #2DD4BF 100%)',
                    boxShadow: '0 0 14px rgba(56, 189, 248, 0.85)',
                  }}
                />
              </div>

              {/* Telemetry Labels + Centered Percentage */}
              <div
                className="grid grid-cols-3 items-center text-[10px] sm:text-[11px] tracking-wider"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span className="text-left text-[#93B4CE] truncate">
                  {LEFT_STATUS_STEPS[stepIndex]}
                </span>
                <span className="text-center text-sm sm:text-base font-semibold text-[#38BDF8]">
                  {progress}%
                </span>
                <span className="text-right text-[#93B4CE] truncate">
                  {RIGHT_STATUS_STEPS[stepIndex]}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LabPreloader;
