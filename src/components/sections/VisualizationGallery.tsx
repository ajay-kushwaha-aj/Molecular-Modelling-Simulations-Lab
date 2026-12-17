import React from 'react';
import { Eye, Info } from 'lucide-react';
import { VISUALIZATION_GALLERY, type MoleculeType } from '../../data/labData';
import { SectionHeader } from '../common/SectionHeader';

interface VisualizationGalleryProps {
  activeModel: MoleculeType;
  onInspectModel: (model: MoleculeType) => void;
}

const SchematicPreview: React.FC<{ modelId: MoleculeType; title: string }> = ({
  modelId,
  title,
}) => {
  if (modelId === 'silk') {
    return (
      <svg
        viewBox="0 0 320 140"
        className="w-full h-36 rounded-xl border border-[var(--border-subtle)] bg-scientific-grid"
        role="img"
        aria-label={`Illustrative schematic diagram of ${title}`}
      >
        <g stroke="var(--brand-primary)" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M40 42 H280" strokeDasharray="8 6" />
          <path d="M40 70 H280" stroke="var(--brand-secondary)" />
          <path d="M40 98 H280" strokeDasharray="8 6" />
        </g>
        {[85, 160, 235].map((x) => (
          <g key={x}>
            <polygon
              points={`${x},52 ${x + 12},60 ${x + 12},80 ${x},88 ${x - 12},80 ${x - 12},60`}
              fill="var(--brand-tertiary)"
              opacity="0.88"
            />
            <circle cx={x} cy={42} r="5" fill="var(--brand-primary)" />
            <circle cx={x} cy={98} r="5" fill="var(--brand-primary)" />
          </g>
        ))}
      </svg>
    );
  }

  if (modelId === 'cellulase') {
    return (
      <svg
        viewBox="0 0 320 140"
        className="w-full h-36 rounded-xl border border-[var(--border-subtle)] bg-scientific-grid"
        role="img"
        aria-label={`Illustrative schematic diagram of ${title}`}
      >
        {/* SWCNT Lattice */}
        <rect
          x="36"
          y="78"
          width="248"
          height="32"
          rx="16"
          fill="none"
          stroke="var(--brand-primary)"
          strokeWidth="2.2"
        />
        {[65, 105, 145, 185, 225, 255].map((x) => (
          <line
            key={x}
            x1={x}
            y1="78"
            x2={x - 10}
            y2="110"
            stroke="var(--brand-secondary)"
            strokeWidth="1.5"
            opacity="0.65"
          />
        ))}
        {/* Immobilized Enzyme Globules */}
        <circle cx="115" cy="54" r="20" fill="var(--brand-tertiary)" opacity="0.85" />
        <circle cx="205" cy="54" r="20" fill="var(--brand-secondary)" opacity="0.85" />
        <circle cx="115" cy="54" r="7" fill="var(--bg-surface)" />
        <circle cx="205" cy="54" r="7" fill="var(--bg-surface)" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 140"
      className="w-full h-36 rounded-xl border border-[var(--border-subtle)] bg-scientific-grid"
      role="img"
      aria-label={`Illustrative schematic diagram of ${title}`}
    >
      {/* Organic Template Layer */}
      <path
        d="M36 96 Q100 84 160 96 T284 96"
        fill="none"
        stroke="var(--brand-tertiary)"
        strokeWidth="3"
      />
      {/* Ca2+ and CO3 2- Coordination Cluster */}
      {[90, 160, 230].map((x) => (
        <g key={x}>
          <circle cx={x} cy={52} r="10" fill="var(--brand-secondary)" />
          <polygon
            points={`${x},68 ${x + 12},84 ${x - 12},84`}
            fill="var(--brand-primary)"
            opacity="0.9"
          />
          <line
            x1={x}
            y1="62"
            x2={x}
            y2="68"
            stroke="var(--text-muted)"
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
        </g>
      ))}
    </svg>
  );
};

export const VisualizationGallery: React.FC<VisualizationGalleryProps> = ({
  activeModel,
  onInspectModel,
}) => {
  const handleInspect = (modelId: MoleculeType) => {
    onInspectModel(modelId);
    const stageEl = document.getElementById('research-3d-stage');
    if (stageEl) {
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="visualization-gallery"
      className="py-20 lg:py-28 border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/35"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          number="03"
          eyebrow="Scientific Visualization Gallery"
          title="Molecular &amp; Biomolecular System Models"
          subtitle="Conceptual scientific visualizations illustrating the molecular assemblies, enzyme–nanomaterial interfaces, and biomineralization motifs investigated in our laboratory."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VISUALIZATION_GALLERY.map((item) => {
            const isActive = activeModel === item.modelId;
            return (
              <article
                key={item.id}
                className={`rounded-2xl border bg-[var(--bg-surface)] shadow-sm p-6 flex flex-col justify-between gap-5 ${
                  isActive
                    ? 'ring-2 ring-[var(--brand-secondary)] border-[var(--brand-secondary)]'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="space-y-4">
                  <SchematicPreview modelId={item.modelId} title={item.title} />

                  <div className="space-y-2">
                    <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                      {item.category}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                  <div className="space-y-1 text-[11px] text-[var(--text-muted)]">
                    <p className="font-mono font-medium text-[var(--text-primary)]">
                      Source: {item.attribution}
                    </p>
                    <p className="flex items-start gap-1.5 leading-snug">
                      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                      <span>{item.disclaimer}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleInspect(item.modelId)}
                    className={`tactile-btn w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold border transition-colors ${
                      isActive
                        ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] border-[var(--brand-primary)]'
                        : 'bg-[var(--bg-page)] text-[var(--brand-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-secondary)]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{isActive ? 'Active in 3D Explorer' : 'Inspect in 3D Explorer'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
