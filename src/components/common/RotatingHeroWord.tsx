import { useEffect, useState } from 'react';

const HERO_WORDS = [
  'Simulations',
  'Dynamics',
  'Discovery',
  'Design',
  'Interactions',
  'Engineering',
  'Mechanisms',
] as const;

const ROTATION_INTERVAL_MS = 2800;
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
 * transition while reserving the width of the longest word ("Engineering")
 * to prevent layout shift across breakpoints.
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

  if (prefersReducedMotion) {
    return (
      <span className="font-serif italic font-medium text-[var(--brand-secondary)]">
        {HERO_WORDS[0]}
      </span>
    );
  }

  return (
    <span className="inline-grid align-baseline relative [perspective:900px] font-serif italic font-medium text-[var(--brand-secondary)]">
      <span className="sr-only">{HERO_WORDS[0]}</span>

      {/* Invisible sizer reserves exact responsive width of the longest word */}
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 invisible select-none pointer-events-none whitespace-nowrap pr-[0.06em]"
      >
        Engineering
      </span>

      {state.previous !== null && (
        <span
          key={`out-${state.flipKey}`}
          aria-hidden="true"
          className="col-start-1 row-start-1 justify-self-start whitespace-nowrap hero-word-flip-out"
        >
          {HERO_WORDS[state.previous]}
        </span>
      )}

      <span
        key={`in-${state.flipKey}`}
        aria-hidden="true"
        className={`col-start-1 row-start-1 justify-self-start whitespace-nowrap${
          state.flipKey > 0 ? ' hero-word-flip-in' : ''
        }`}
      >
        {HERO_WORDS[state.current]}
      </span>
    </span>
  );
}
