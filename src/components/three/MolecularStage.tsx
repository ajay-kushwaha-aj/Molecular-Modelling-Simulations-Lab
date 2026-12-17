import React, { useEffect, useRef, useState } from 'react';
import {
  Atom,
  Dna,
  ExternalLink,
  Info,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { MoleculeType } from '../../data/labData';
import {
  RealPdbViewer,
  type PdbStyleMode,
  type RealPdbViewerHandle,
} from './RealPdbViewer';

interface MolecularStageProps {
  activeModel: MoleculeType;
  onSelectModel: (model: MoleculeType) => void;
}

const PDB_MODELS: Array<{
  id: MoleculeType;
  pdbId: string;
  shortName: string;
  hudTitle: string;
  caption: string;
}> = [
  {
    id: 'silk',
    pdbId: '3LR2',
    shortName: 'Silk',
    hudTitle: 'Spider Silk',
    caption:
      'Reference RCSB PDB X-ray structure (1.70 Å) of Major Ampullate Spidroin 1 (MaSp1) N-terminal domain.',
  },
  {
    id: 'cellulase',
    pdbId: '1L2A',
    shortName: 'Cellulase',
    hudTitle: 'Cellulase CelS',
    caption:
      'Reference RCSB PDB X-ray structure of CelS in complex with bound cellobiose/cellohexaose.',
  },
  {
    id: 'caco3',
    pdbId: '1GZ2',
    shortName: 'CaCO₃',
    hudTitle: 'Ovocleidin-17',
    caption:
      'Reference RCSB PDB X-ray structure of Ovocleidin-17 regulating CaCO₃ biomineralization.',
  },
];

interface IconTooltipButtonProps {
  id: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  wideTooltip?: boolean;
  align?: 'left' | 'center' | 'right';
  isTooltipOpen: boolean;
  onOpenTooltip: (id: string) => void;
  onCloseTooltip: (id: string) => void;
  onClick?: () => void;
}

const IconTooltipButton: React.FC<IconTooltipButtonProps> = ({
  id,
  icon,
  label,
  active = false,
  wideTooltip = false,
  align = 'center',
  isTooltipOpen,
  onOpenTooltip,
  onCloseTooltip,
  onClick,
}) => {
  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div
      className="relative"
      onMouseEnter={() => onOpenTooltip(id)}
      onMouseLeave={() => onCloseTooltip(id)}
    >
      <button
        type="button"
        onClick={() => {
          onCloseTooltip(id);
          onClick?.();
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) {
            onOpenTooltip(id);
          }
        }}
        onBlur={() => onCloseTooltip(id)}
        aria-label={label}
        aria-pressed={active || undefined}
        className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
          active
            ? 'bg-[#0C4A6E] dark:bg-[#38BDF8] text-white dark:text-[#06131F] border-transparent'
            : 'bg-transparent text-[var(--text-muted)] border-transparent hover:bg-[#E8F6FF]/80 dark:hover:bg-[#102A43] hover:text-[var(--text-primary)]'
        }`}
      >
        {icon}
      </button>
      <div
        role="tooltip"
        aria-hidden={!isTooltipOpen}
        className={`pointer-events-none absolute ${alignClass} z-40 rounded-md bg-[#0A2540] dark:bg-[#F0F9FF] px-2.5 py-1 text-[11px] font-medium text-white dark:text-[#06131F] shadow-lg transition-all duration-150 ${
          wideTooltip
            ? '-top-14 w-max max-w-[240px] whitespace-normal text-center leading-snug'
            : '-top-9 whitespace-nowrap'
        } ${isTooltipOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}
      >
        {label}
      </div>
    </div>
  );
};

export const MolecularStage: React.FC<MolecularStageProps> = ({
  activeModel,
  onSelectModel,
}) => {
  const { theme } = useTheme();
  const viewerRef = useRef<RealPdbViewerHandle>(null);
  const fullscreenViewerRef = useRef<RealPdbViewerHandle>(null);

  const [styleMode, setStyleMode] = useState<PdbStyleMode>('cartoon');
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [isCanvasHovered, setIsCanvasHovered] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);

  const openTooltip = (id: string) => setActiveTooltipId(id);
  const closeTooltip = (id: string) =>
    setActiveTooltipId((prev) => (prev === id ? null : prev));

  const activeMeta = PDB_MODELS.find((m) => m.id === activeModel) ?? PDB_MODELS[0];

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const activeHandle = isFullscreen ? fullscreenViewerRef : viewerRef;

  return (
    <>
      <div
        role="region"
        aria-label={`Interactive 3D RCSB PDB crystal structure of ${activeMeta.hudTitle} (PDB ID: ${activeMeta.pdbId})`}
        className="relative flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-visible"
      >
        {/* Clean, Unobstructed 3D Canvas Viewport */}
        <div
          className="relative h-[340px] sm:h-[365px] lg:h-[385px] w-full bg-scientific-grid overflow-hidden rounded-t-2xl"
          onMouseEnter={() => setIsCanvasHovered(true)}
          onMouseLeave={() => setIsCanvasHovered(false)}
        >
          {/* Floating Top-Left PDB Pill — Auto-hides on hover */}
          <div
            className={`absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md px-3 py-1 transition-all duration-300 ${
              isCanvasHovered
                ? 'opacity-0 -translate-y-2 pointer-events-none'
                : 'opacity-100 translate-y-0 pointer-events-auto'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
              {activeMeta.hudTitle}
            </span>
            <span className="text-[var(--text-muted)] text-[11px]" aria-hidden="true">
              ·
            </span>
            <a
              href={`https://www.rcsb.org/structure/${activeMeta.pdbId}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open PDB ${activeMeta.pdbId} on RCSB Protein Data Bank`}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--brand-secondary)] hover:underline"
            >
              <span>{activeMeta.pdbId}</span>
              <ExternalLink className="h-3 w-3" strokeWidth={2} />
            </a>
          </div>

          <RealPdbViewer
            ref={viewerRef}
            pdbId={activeMeta.pdbId}
            styleMode={styleMode}
            isSpinning={isSpinning}
            theme={theme}
          />
        </div>

        {/* Ultra-Sleek Icon-Only Control Bar + Single-Row PDB Switcher */}
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-b-2xl space-y-3 overflow-visible">
          {/* Row 1: Minimal Icon Toolbar */}
          <div className="flex items-center justify-between gap-2">
            {/* Left Group: View Mode Icons */}
            <div
              className="inline-flex items-center gap-0.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-0.5"
              role="group"
              aria-label="Molecular representation style"
            >
              <IconTooltipButton
                id="style-cartoon"
                icon={<Dna className="h-4 w-4" strokeWidth={1.8} />}
                label="Cartoon Ribbon View"
                align="left"
                active={styleMode === 'cartoon'}
                isTooltipOpen={activeTooltipId === 'style-cartoon'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => setStyleMode('cartoon')}
              />
              <IconTooltipButton
                id="style-surface"
                icon={<Layers className="h-4 w-4" strokeWidth={1.8} />}
                label="Molecular Surface View"
                active={styleMode === 'surface'}
                isTooltipOpen={activeTooltipId === 'style-surface'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => setStyleMode('surface')}
              />
              <IconTooltipButton
                id="style-stick"
                icon={<Atom className="h-4 w-4" strokeWidth={1.8} />}
                label="Ball & Stick View"
                active={styleMode === 'stick'}
                isTooltipOpen={activeTooltipId === 'style-stick'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => setStyleMode('stick')}
              />
            </div>

            {/* Right Group: Action Icons */}
            <div className="flex items-center gap-0.5" role="group" aria-label="3D viewer controls">
              <IconTooltipButton
                id="ctrl-zoom-in"
                icon={<ZoomIn className="h-4 w-4" strokeWidth={1.8} />}
                label="Zoom In"
                isTooltipOpen={activeTooltipId === 'ctrl-zoom-in'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => viewerRef.current?.zoomIn()}
              />
              <IconTooltipButton
                id="ctrl-zoom-out"
                icon={<ZoomOut className="h-4 w-4" strokeWidth={1.8} />}
                label="Zoom Out"
                isTooltipOpen={activeTooltipId === 'ctrl-zoom-out'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => viewerRef.current?.zoomOut()}
              />
              <IconTooltipButton
                id="ctrl-reset"
                icon={<RotateCcw className="h-4 w-4" strokeWidth={1.8} />}
                label="Reset View"
                isTooltipOpen={activeTooltipId === 'ctrl-reset'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => viewerRef.current?.resetView()}
              />
              <IconTooltipButton
                id="ctrl-spin"
                icon={
                  isSpinning ? (
                    <Pause className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <Play className="h-4 w-4" strokeWidth={1.8} />
                  )
                }
                label={isSpinning ? 'Pause Rotation' : 'Resume Rotation'}
                isTooltipOpen={activeTooltipId === 'ctrl-spin'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => setIsSpinning((prev) => !prev)}
              />
              <IconTooltipButton
                id="ctrl-info"
                icon={<Info className="h-4 w-4" strokeWidth={1.8} />}
                label={activeMeta.caption}
                align="right"
                wideTooltip
                isTooltipOpen={activeTooltipId === 'ctrl-info'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
              />
              <IconTooltipButton
                id="ctrl-fullscreen"
                icon={<Maximize2 className="h-4 w-4" strokeWidth={1.8} />}
                label="Expand Fullscreen"
                align="right"
                isTooltipOpen={activeTooltipId === 'ctrl-fullscreen'}
                onOpenTooltip={openTooltip}
                onCloseTooltip={closeTooltip}
                onClick={() => setIsFullscreen(true)}
              />
            </div>
          </div>

          {/* Row 2: Single-Row 3-Column PDB Switcher */}
          <div
            className="grid grid-cols-3 gap-1.5"
            role="group"
            aria-label="Select RCSB PDB structure"
          >
            {PDB_MODELS.map((option) => {
              const isSelected = activeModel === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectModel(option.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#0C4A6E] dark:bg-[#38BDF8] text-white dark:text-[#06131F] font-semibold'
                      : 'bg-[#E8F6FF]/60 dark:bg-[#091928] text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
                  }`}
                >
                  <span className="truncate">{option.shortName}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? 'opacity-85' : 'opacity-70'
                    }`}
                  >
                    {option.pdbId}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fullscreen Deep-Inspection Modal */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen 3D viewer for ${activeMeta.hudTitle}`}
          className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="w-[92vw] h-[85vh] flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/60">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  {activeMeta.hudTitle}
                </span>
                <a
                  href={`https://www.rcsb.org/structure/${activeMeta.pdbId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
                >
                  <span>PDB: {activeMeta.pdbId}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                  {(
                    [
                      { id: 'cartoon', label: 'Cartoon' },
                      { id: 'surface', label: 'Surface' },
                      { id: 'stick', label: 'Stick' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setStyleMode(mode.id)}
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs font-medium ${
                        styleMode === mode.id
                          ? 'bg-[#0C4A6E] dark:bg-[#38BDF8] text-white dark:text-[#06131F]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => activeHandle.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => activeHandle.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => activeHandle.current?.resetView()}
                  aria-label="Reset camera view"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSpinning((prev) => !prev)}
                  aria-label={isSpinning ? 'Pause rotation' : 'Resume rotation'}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {isSpinning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Close fullscreen molecular viewer"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0C4A6E] dark:bg-[#38BDF8] text-white dark:text-[#06131F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full bg-scientific-grid">
              <RealPdbViewer
                ref={fullscreenViewerRef}
                pdbId={activeMeta.pdbId}
                styleMode={styleMode}
                isSpinning={isSpinning}
                theme={theme}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
