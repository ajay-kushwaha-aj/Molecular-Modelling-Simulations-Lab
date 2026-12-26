import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SCROLL_STORAGE_KEY = 'mms-lab-scroll-positions-v1';
const MAX_SAVED_KEYS = 30;

function readSavedPositions(): Record<string, number> {
  try {
    const raw = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function writeSavedPositions(map: Record<string, number>): void {
  try {
    const entries = Object.entries(map);
    const trimmed = entries.length > MAX_SAVED_KEYS ? entries.slice(-MAX_SAVED_KEYS) : entries;
    sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(Object.fromEntries(trimmed)));
  } catch {
    // Ignore storage quota or restriction errors
  }
}

export const SmoothScrollManager: React.FC = () => {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const lenisRef = useRef<Lenis | null>(null);
  const positionsRef = useRef<Record<string, number>>(readSavedPositions());
  const currentKeyRef = useRef<string>(key || pathname);

  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isAdminRoute || prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      prevent: (node) =>
        node.getAttribute('role') === 'dialog' ||
        node.hasAttribute('data-lenis-prevent') ||
        document.body.style.overflow === 'hidden',
    });
    lenisRef.current = lenis;

    const onScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onScroll);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdminRoute]);

  // Continuously save scroll position for the active route key
  useEffect(() => {
    currentKeyRef.current = key || pathname;
    let rafId: number | null = null;

    const persistCurrent = () => {
      const y = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
      positionsRef.current[currentKeyRef.current] = y;
      writeSavedPositions(positionsRef.current);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        persistCurrent();
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pagehide', persistCurrent);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      persistCurrent();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', persistCurrent);
    };
  }, [key, pathname]);

  // Restore scroll position on Back/Forward (POP), scroll to hash, or reset to top on forward navigation
  useEffect(() => {
    const routeKey = key || pathname;
    const savedY = positionsRef.current[routeKey];

    const scrollToY = (targetY: number, immediate: boolean) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate });
      } else {
        window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' });
      }
    };

    let timer: number | null = null;

    if (navigationType === 'POP' && typeof savedY === 'number') {
      // Allow lazy route content to paint before restoring scroll offset
      timer = window.setTimeout(() => {
        scrollToY(savedY, true);
        ScrollTrigger.refresh();
      }, 60);
    } else if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        ScrollTrigger.refresh();
      }, 90);
    } else {
      scrollToY(0, true);
      timer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    }

    return () => {
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [pathname, hash, key, navigationType]);

  return null;
};
