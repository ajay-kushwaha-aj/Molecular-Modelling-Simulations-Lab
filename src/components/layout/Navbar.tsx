import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, matchPath, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ChevronRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { LabLogo } from '../common/LabLogo';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Research', to: '/research' },
  { label: 'Publications', to: '/publications' },
  { label: 'Meet the Team', to: '/team' },
  { label: 'Activities', to: '/activities' },
  { label: 'Contact & Opportunities', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLElement | null>(null);
  const [pillStyle, setPillStyle] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
    visible: boolean;
  } | null>(null);
  const [shouldAnimatePill, setShouldAnimatePill] = useState(false);
  const prevActiveIndexRef = useRef<number>(-1);

  const activeIndex = NAV_ITEMS.findIndex((item) =>
    Boolean(matchPath({ path: item.to, end: item.to === '/' }, pathname))
  );

  const measureActivePill = useCallback(
    (animate: boolean) => {
      const navEl = navRef.current;
      if (!navEl || activeIndex < 0) {
        setShouldAnimatePill(false);
        setPillStyle((prev) => (prev ? { ...prev, visible: false } : null));
        return;
      }

      const activeEl = itemRefs.current[activeIndex];
      if (!activeEl) return;

      const navRect = navEl.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();

      setShouldAnimatePill(animate && !prefersReducedMotion);
      setPillStyle({
        x: itemRect.left - navRect.left,
        y: itemRect.top - navRect.top,
        width: itemRect.width,
        height: itemRect.height,
        visible: true,
      });
    },
    [activeIndex, prefersReducedMotion]
  );

  useLayoutEffect(() => {
    const hadPreviousActive = prevActiveIndexRef.current >= 0;
    const isTabSwitch = hadPreviousActive && prevActiveIndexRef.current !== activeIndex;
    prevActiveIndexRef.current = activeIndex;
    measureActivePill(isTabSwitch);
  }, [activeIndex, measureActivePill]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    let lastWidth = navEl.getBoundingClientRect().width;

    const handleResize = () => {
      const currentWidth = navEl.getBoundingClientRect().width;
      if (Math.abs(currentWidth - lastWidth) < 0.5) return;
      lastWidth = currentWidth;
      measureActivePill(false);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(navEl);
    window.addEventListener('resize', handleResize);
    void document.fonts?.ready.then(() => measureActivePill(false));

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [measureActivePill]);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (e.key === 'Tab' && mobileDrawerRef.current) {
        const focusables = mobileDrawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const handleMediaResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    const focusTimer = window.setTimeout(() => {
      mobileCloseRef.current?.focus();
    }, 30);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleMediaResize);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleMediaResize);
      mobileToggleRef.current?.focus();
    };
  }, [mobileOpen]);

  const handleDesktopNavKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const activeEl = document.activeElement;
    const currentIndex = itemRefs.current.findIndex((el) => el === activeEl);
    if (currentIndex < 0) return;

    let nextIndex = -1;
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % NAV_ITEMS.length;
    else if (e.key === 'ArrowLeft')
      nextIndex = (currentIndex - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = NAV_ITEMS.length - 1;

    if (nextIndex >= 0) {
      e.preventDefault();
      itemRefs.current[nextIndex]?.focus();
    }
  };

  const mobileDrawer =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                key="mobile-nav-backdrop"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: 'easeOut' }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-50 bg-[#06131F]/45 backdrop-blur-[2px] lg:hidden"
              />
            )}
            {mobileOpen && (
              <motion.aside
                ref={mobileDrawerRef}
                key="mobile-nav-drawer"
                id="mobile-nav-drawer"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Mobile Navigation"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 360, damping: 34, mass: 0.85 }
                  }
                  drag={prefersReducedMotion ? false : 'x'}
                  dragConstraints={{ left: 0, right: 320 }}
                  dragElastic={{ left: 0, right: 0.16 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x > 72 || info.velocity.x > 360) {
                      setMobileOpen(false);
                    }
                  }}
                  style={{ willChange: 'transform' }}
                  className="fixed top-0 right-0 bottom-0 z-50 flex w-[min(84vw,320px)] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl lg:hidden"
                >
                  <div className="flex h-[68px] items-center justify-between border-b border-[var(--border-subtle)] px-5">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Navigation
                    </span>
                    <button
                      ref={mobileCloseRef}
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close navigation menu"
                      className="tactile-btn flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)]"
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <nav aria-label="Mobile Navigation" className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
                    {NAV_ITEMS.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition-colors duration-150 ${
                            isActive
                              ? 'bg-[var(--bg-band)] text-[var(--brand-primary)] border border-[var(--border-subtle)] shadow-sm'
                              : 'text-[var(--text-primary)] hover:bg-[var(--bg-band)]/55'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span>{item.label}</span>
                            <ChevronRight
                              className={`h-4 w-4 transition-opacity ${
                                isActive ? 'opacity-90 text-[var(--brand-secondary)]' : 'opacity-35'
                              }`}
                              strokeWidth={1.75}
                            />
                          </>
                        )}
                      </NavLink>
                    ))}
                  </nav>

                  <div className="border-t border-[var(--border-subtle)] px-5 py-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="font-mono">MMS Lab · UoH</span>
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--brand-secondary)] transition-colors"
                    >
                      {theme === 'light' ? (
                        <>
                          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Dark</span>
                        </>
                      ) : (
                        <>
                          <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Light</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.aside>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <header
        className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] backdrop-blur-md transition-colors duration-200"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Borderless Institutional & Lab Lockup */}
        <LabLogo variant="navbar" showText className="min-w-0" onLabClick={() => setMobileOpen(false)} />

        {/* Center: Desktop Multi-Page Navigation */}
        <nav
          ref={navRef}
          aria-label="Primary Navigation"
          onKeyDown={handleDesktopNavKeyDown}
          className="relative hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          {pillStyle && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                x: pillStyle.x,
                y: pillStyle.y,
                width: pillStyle.width,
                height: pillStyle.height,
                opacity: pillStyle.visible ? 1 : 0,
              }}
              transition={
                shouldAnimatePill
                  ? { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 }
                  : { duration: 0 }
              }
              style={{ willChange: 'transform, width' }}
              className="pointer-events-none absolute top-0 left-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm"
            />
          )}

          {NAV_ITEMS.map((item, idx) => (
            <NavLink
              key={item.to}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative z-10 px-2.5 xl:px-3.5 py-2 text-[13px] xl:text-sm font-medium rounded-lg whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? 'text-[var(--brand-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-band)]/55'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Theme Toggle + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="tactile-btn flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)]"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="tactile-btn lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Thin Horizontal Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-[var(--border-subtle)]/35 overflow-hidden"
      >
        <motion.div
          style={{ scaleX }}
          className="h-full w-full origin-left bg-gradient-to-r from-[var(--brand-secondary)] to-[var(--brand-tertiary)]"
        />
      </div>
    </header>
      {mobileDrawer}
    </>
  );
};
