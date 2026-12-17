import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as $3Dmol from '3dmol';
import { RefreshCw } from 'lucide-react';

export type PdbStyleMode = 'cartoon' | 'stick' | 'surface';

export interface RealPdbViewerHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
}

interface RealPdbViewerProps {
  pdbId: string;
  styleMode?: PdbStyleMode;
  isSpinning?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
}

const pdbCache = new Map<string, string>();

// Vite/esbuild production minification renames internal classes inside 3Dmol's
// serialized Blob SurfaceWorker, causing Web Worker surface meshes to fail silently
// on deployed builds. Synchronous surface generation runs safely in-bundle.
const threeDmolRuntime = $3Dmol as unknown as {
  setSyncSurface?: (val: boolean) => void;
};
threeDmolRuntime.setSyncSurface?.(true);

function applyPdbStyle(
  viewer: $3Dmol.GLViewer,
  styleMode: PdbStyleMode,
  theme: 'light' | 'dark'
): void {
  viewer.removeAllSurfaces();
  viewer.setBackgroundColor(theme === 'dark' ? '#0C2134' : '#F8FBFF', 1);

  if (styleMode === 'stick') {
    viewer.setStyle({ resn: 'HOH' }, {});
    viewer.setStyle(
      { not: { resn: 'HOH' } },
      { stick: { radius: 0.14, colorscheme: 'Jmol' } }
    );
    viewer.render();
    return;
  }

  viewer.setStyle({}, { cartoon: { color: 'spectrum' } });
  viewer.setStyle(
    { chain: 'A', hetflag: false },
    { cartoon: { color: theme === 'dark' ? '#38BDF8' : '#0284C7' } }
  );
  viewer.setStyle(
    { chain: 'B', hetflag: false },
    { cartoon: { color: theme === 'dark' ? '#2DD4BF' : '#0D9488' } }
  );

  viewer.setStyle({ resn: 'HOH' }, {});
  viewer.setStyle(
    { hetflag: true, not: { resn: 'HOH' } },
    {
      stick: { colorscheme: 'orangeCarbon', radius: 0.22 },
      sphere: { scale: 0.28, colorscheme: 'orangeCarbon' },
    }
  );

  if (styleMode === 'surface') {
    viewer.addSurface(
      $3Dmol.SurfaceType.SES,
      {
        opacity: theme === 'dark' ? 0.62 : 0.7,
        color: theme === 'dark' ? '#38BDF8' : '#0284C7',
      },
      { hetflag: false }
    );
  }

  viewer.render();
}

export const RealPdbViewer = forwardRef<RealPdbViewerHandle, RealPdbViewerProps>(
  ({ pdbId, styleMode = 'cartoon', isSpinning = true, theme = 'light', className = '' }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<$3Dmol.GLViewer | null>(null);
    const styleModeRef = useRef<PdbStyleMode>(styleMode);
    const themeRef = useRef<'light' | 'dark'>(theme);
    const isSpinningRef = useRef<boolean>(isSpinning);
    styleModeRef.current = styleMode;
    themeRef.current = theme;
    isSpinningRef.current = isSpinning;

    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [retryToken, setRetryToken] = useState<number>(0);

    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => {
          if (!viewerRef.current) return;
          viewerRef.current.zoom(1.2, 180);
          viewerRef.current.render();
        },
        zoomOut: () => {
          if (!viewerRef.current) return;
          viewerRef.current.zoom(0.82, 180);
          viewerRef.current.render();
        },
        resetView: () => {
          if (!viewerRef.current) return;
          viewerRef.current.zoomTo();
          viewerRef.current.zoom(0.98);
          viewerRef.current.render();
        },
      }),
      []
    );

    const loadStructure = useCallback(
      async (signal: AbortSignal) => {
        const normalizedId = pdbId.trim().toUpperCase();
        setLoading(true);
        setError(null);

        try {
          let pdbText = pdbCache.get(normalizedId);
          if (!pdbText) {
            const response = await fetch(
              `https://files.rcsb.org/download/${encodeURIComponent(normalizedId)}.pdb`,
              { signal }
            );
            if (!response.ok) {
              throw new Error(`RCSB returned HTTP ${response.status} for ${normalizedId}`);
            }
            pdbText = await response.text();
            pdbCache.set(normalizedId, pdbText);
          }

          if (signal.aborted || !containerRef.current) return;

          if (!viewerRef.current) {
            viewerRef.current = $3Dmol.createViewer(containerRef.current, {
              backgroundColor: themeRef.current === 'dark' ? '#0C2134' : '#F8FBFF',
              backgroundAlpha: 1,
              antialias: true,
            });
          }

          const viewer = viewerRef.current;
          viewer.removeAllSurfaces();
          viewer.removeAllModels();
          viewer.addModel(pdbText, 'pdb');
          applyPdbStyle(viewer, styleModeRef.current, themeRef.current);
          viewer.zoomTo();
          viewer.zoom(0.98);
          viewer.spin('y', isSpinningRef.current ? 0.35 : 0);
          viewer.render();
        } catch (err) {
          if (signal.aborted) return;
          setError(
            err instanceof Error ? err.message : `Failed to load PDB ${normalizedId} from RCSB.`
          );
        } finally {
          if (!signal.aborted) {
            setLoading(false);
          }
        }
      },
      [pdbId, retryToken]
    );

    useEffect(() => {
      const controller = new AbortController();
      void loadStructure(controller.signal);
      return () => {
        controller.abort();
      };
    }, [loadStructure]);

    useEffect(() => {
      if (!viewerRef.current) return;
      applyPdbStyle(viewerRef.current, styleMode, theme);
    }, [styleMode, theme]);

    useEffect(() => {
      if (!viewerRef.current) return;
      viewerRef.current.spin('y', isSpinning ? 0.35 : 0);
    }, [isSpinning]);

    // Non-passive mouse-wheel zoom directly on canvas container
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const handleWheel = (e: WheelEvent) => {
        if (!viewerRef.current) return;
        e.preventDefault();
        viewerRef.current.zoom(e.deltaY < 0 ? 1.12 : 0.88, 120);
        viewerRef.current.render();
      };

      el.addEventListener('wheel', handleWheel, { passive: false });
      return () => {
        el.removeEventListener('wheel', handleWheel);
      };
    }, []);

    // ResizeObserver & cleanup
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const observer = new ResizeObserver(() => {
        viewerRef.current?.resize();
      });
      observer.observe(el);

      return () => {
        observer.disconnect();
        if (viewerRef.current) {
          viewerRef.current.clear();
          viewerRef.current = null;
        }
      };
    }, []);

    return (
      <div className={`relative w-full h-full ${className}`}>
        <div
          ref={containerRef}
          style={{ position: 'relative', width: '100%', height: '100%' }}
        />

        {loading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface)]/55 backdrop-blur-[2px]">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--brand-secondary)] border-t-transparent" />
            <span className="font-mono text-[11px] font-medium text-[var(--text-primary)]">
              Fetching PDB {pdbId.toUpperCase()} from RCSB…
            </span>
          </div>
        )}

        {error && !loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--bg-surface)]/90 p-6 text-center">
            <p className="font-mono text-xs text-red-600 dark:text-red-400">{error}</p>
            <button
              type="button"
              onClick={() => setRetryToken((t) => t + 1)}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--bg-surface)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Fetch</span>
            </button>
          </div>
        )}
      </div>
    );
  }
);

RealPdbViewer.displayName = 'RealPdbViewer';
