import React, { Component, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Atom } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { MoleculeType } from '../../data/labData';
import { MoleculeModels } from './MoleculeModels';

interface MolecularStageProps {
  activeModel: MoleculeType;
  onSelectModel: (model: MoleculeType) => void;
}

const MODEL_OPTIONS: Array<{ id: MoleculeType; label: string; hudTitle: string }> = [
  {
    id: 'silk',
    label: 'Silk Fibroin–Riboflavin Hydrogel',
    hudTitle: 'Silk Fibroin–Riboflavin Hydrogel (Illustrative Model)',
  },
  {
    id: 'cellulase',
    label: 'Cellulase–Nanomaterial Interactions',
    hudTitle: 'Cellulase–SWCNT Interaction (Illustrative Model)',
  },
  {
    id: 'caco3',
    label: 'Calcium Carbonate Biomineralization',
    hudTitle: 'CaCO₃ Biomineralization (Illustrative Model)',
  },
];

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; activeModel: MoleculeType },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; activeModel: MoleculeType }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
          <Atom className="h-12 w-12 text-[var(--brand-secondary)] mb-3" strokeWidth={1.5} />
          <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Interactive 3D Molecular Viewer
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
            Active system: {this.props.activeModel.toUpperCase()}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const MolecularStage: React.FC<MolecularStageProps> = ({
  activeModel,
  onSelectModel,
}) => {
  const { theme } = useTheme();
  const [hovered, setHovered] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = 700;
      const progress = Math.min(window.scrollY / maxScroll, 1);
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointerOffset({ x, y });
  };

  const activeMeta = MODEL_OPTIONS.find((m) => m.id === activeModel) ?? MODEL_OPTIONS[0];

  return (
    <div
      role="region"
      aria-label={`Interactive 3D illustrative molecular model of ${activeMeta.label}`}
      className="relative flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-sm"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setPointerOffset({ x: 0, y: 0 });
      }}
      onPointerMove={handlePointerMove}
    >
      {/* Top-Left HUD Pill */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md px-3 py-1.5">
        <span className="h-2 w-2 rounded-full bg-[var(--brand-tertiary)] animate-pulse" />
        <span className="font-mono text-[11px] font-medium text-[var(--text-primary)]">
          {activeMeta.hudTitle}
        </span>
      </div>

      {/* Top-Right Interaction Hint */}
      <div className="pointer-events-none absolute top-4 right-4 z-10 hidden sm:flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md px-2.5 py-1">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Drag · Hover · Scroll
        </span>
      </div>

      {/* 3D WebGL Canvas */}
      <div className="h-[240px] sm:h-[280px] lg:h-[clamp(235px,36svh,355px)] w-full bg-scientific-grid">
        <CanvasErrorBoundary activeModel={activeModel}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.2, 5.4], fov: 42 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={theme === 'dark' ? 0.75 : 0.9} />
            <directionalLight position={[5, 6, 5]} intensity={theme === 'dark' ? 1.4 : 1.15} />
            <pointLight
              position={[-4, -3, -4]}
              intensity={theme === 'dark' ? 0.8 : 0.5}
              color={theme === 'dark' ? '#38BDF8' : '#0D9488'}
            />
            <MoleculeModels
              activeModel={activeModel}
              theme={theme}
              hovered={hovered}
              scrollProgress={scrollProgress}
              pointerOffset={pointerOffset}
            />
            <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.55} />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Bottom Molecule Switcher Pills */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/70 px-3.5 py-2 flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Illustrative Scientific Models
        </span>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select 3D molecule">
          {MODEL_OPTIONS.map((option) => {
            const isSelected = activeModel === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectModel(option.id)}
                className={`tactile-btn rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-medium border transition-colors ${
                  isSelected
                    ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--brand-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
