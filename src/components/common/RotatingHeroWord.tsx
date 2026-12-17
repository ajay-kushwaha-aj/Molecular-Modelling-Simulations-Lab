import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Ordered smoothly by visual width (wide -> slightly narrower) so continuous flipping
// keeps exact single-space alignment before "Lab" without jarring left-right jumps.
const HERO_WORDS = [
  'Simulations',
  'Engineering',
  'Interactions',
  'Mechanisms',
  'Biophysics',
  'Discovery',
  'Dynamics',
] as const;

const ROTATION_INTERVAL_MS = 3200;
const TRANSITION_CLEANUP_MS = 600;

interface FlipState {
  current: number;
  previous: number | null;
  flipKey: number;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Displays the highlighted hero keyword with a smooth vertical 3D flip
 * transition across size-ordered domain words, dynamically matching each
 * word's exact width so "Lab" sits cleanly without awkward gaps or jitter.
 */
export function RotatingHeroWord() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    getPrefersReducedMotion
  );
  const [state, setState] = useState<FlipState>({
    current: 0,
    previous: null,
    flipKey: 0,
  });
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const [wordWidth, setWordWidth] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setState({ current: 0, previous: null, flipKey: 0 });
      }
    };

    setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setState((prev) => ({
        current: (prev.current + 1) % HERO_WORDS.length,
        previous: prev.current,
        flipKey: prev.flipKey + 1,
      }));
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (state.previous === null) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setState((prev) =>
        prev.previous === null ? prev : { ...prev, previous: null }
      );
    }, TRANSITION_CLEANUP_MS);

    return () => window.clearTimeout(timeoutId);
  }, [state.flipKey, state.previous]);

  useLayoutEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const el = wordRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setWordWidth(nextWidth);
      }
    };

    updateWidth();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    resizeObserver?.observe(el);
    void document.fonts?.ready.then(updateWidth);

    return () => {
      resizeObserver?.disconnect();
    };
  }, [state.current, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <span className="font-serif italic font-medium text-[var(--brand-secondary)]">
        {HERO_WORDS[0]}
      </span>
    );
  }

  return (
    <span
      style={wordWidth !== undefined ? { width: `${wordWidth}px` } : undefined}
      className="inline-grid align-baseline relative [perspective:900px] font-serif italic font-medium text-[var(--brand-secondary)] transition-[width] duration-[580ms] ease-[cubic-bezier(0.45,0,0.55,1)]"
    >
      <span className="sr-only">{HERO_WORDS[0]}</span>

      {state.previous !== null && (
        <span
          key={`out-${state.flipKey}`}
          aria-hidden="true"
          className="col-start-1 row-start-1 justify-self-start w-max whitespace-nowrap pr-[0.04em] hero-word-flip-out"
        >
          {HERO_WORDS[state.previous]}
        </span>
      )}

      <span
        ref={wordRef}
        key={`in-${state.flipKey}`}
        aria-hidden="true"
        className={`col-start-1 row-start-1 justify-self-start w-max whitespace-nowrap pr-[0.04em]${
          state.flipKey > 0 ? ' hero-word-flip-in' : ''
        }`}
      >
        {HERO_WORDS[state.current]}
      </span>
    </span>
  );
}
