import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cpu } from 'lucide-react';
import { useCmsData } from '../../context/CmsDataContext';
import { SectionHeader } from '../common/SectionHeader';

const MethodIllustration: React.FC<{ methodId: string }> = ({ methodId }) => {
  switch (methodId) {
    case 'md':
      return (
        <svg viewBox="0 0 280 140" className="w-full h-36" aria-hidden="true">
          <line x1="24" y1="115" x2="260" y2="115" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <line x1="24" y1="20" x2="24" y2="115" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <path
            d="M 28 85 C 55 45, 78 95, 105 62 C 132 30, 160 88, 188 58 C 215 32, 236 74, 256 48"
            fill="none"
            stroke="var(--brand-secondary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {[
            [52, 62],
            [105, 62],
            [154, 60],
            [188, 58],
            [236, 56],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="4.5"
              fill="var(--bg-surface)"
              stroke="var(--brand-primary)"
              strokeWidth="2"
            />
          ))}
          <text x="140" y="132" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
            Time Evolution r(t)
          </text>
        </svg>
      );
    case 'enhanced-sampling':
      return (
        <svg viewBox="0 0 280 140" className="w-full h-36" aria-hidden="true">
          <path
            d="M 24 98 Q 62 112 85 52 Q 112 18 140 62 Q 168 106 196 48 Q 222 20 256 92"
            fill="none"
            stroke="var(--brand-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 62 96 Q 112 10 198 46"
            fill="none"
            stroke="var(--brand-tertiary)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="62" cy="96" r="5" fill="var(--brand-secondary)" />
          <circle cx="198" cy="46" r="5" fill="var(--brand-tertiary)" />
          <text x="140" y="132" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
            Collective Variable (Barrier Crossing)
          </text>
        </svg>
      );
    case 'free-energy':
      return (
        <svg viewBox="0 0 280 140" className="w-full h-36" aria-hidden="true">
          <path
            d="M 28 36 L 90 36 C 120 36, 132 98, 165 98 L 252 98"
            fill="none"
            stroke="var(--brand-secondary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line x1="210" y1="36" x2="210" y2="98" stroke="var(--brand-tertiary)" strokeWidth="2" />
          <polygon points="210,98 206,90 214,90" fill="var(--brand-tertiary)" />
          <polygon points="210,36 206,44 214,44" fill="var(--brand-tertiary)" />
          <line x1="90" y1="36" x2="225" y2="36" stroke="var(--border-subtle)" strokeDasharray="3 3" />
          <text x="220" y="70" fill="var(--brand-tertiary)" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">
            ΔG
          </text>
          <text x="140" y="132" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
            Reaction / Binding Coordinate
          </text>
        </svg>
      );
    case 'quantum':
      return (
        <svg viewBox="0 0 280 140" className="w-full h-36" aria-hidden="true">
          <ellipse
            cx="140"
            cy="68"
            rx="68"
            ry="24"
            fill="none"
            stroke="var(--brand-secondary)"
            strokeWidth="1.75"
            transform="rotate(-24 140 68)"
          />
          <ellipse
            cx="140"
            cy="68"
            rx="68"
            ry="24"
            fill="none"
            stroke="var(--brand-tertiary)"
            strokeWidth="1.75"
            transform="rotate(24 140 68)"
          />
          <circle cx="140" cy="68" r="10" fill="var(--brand-primary)" />
          <circle cx="88" cy="46" r="4.5" fill="var(--brand-secondary)" />
          <circle cx="192" cy="90" r="4.5" fill="var(--brand-tertiary)" />
          <text x="140" y="132" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
            Electronic Structure &amp; Coordination
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 280 140" className="w-full h-36" aria-hidden="true">
          {[42, 82, 122, 162, 202, 238].map((x, idx) => (
            <g key={x}>
              <rect
                x={x - 12}
                y="24"
                width="24"
                height="20"
                rx="5"
                fill="var(--bg-surface)"
                stroke={idx % 2 === 0 ? 'var(--brand-secondary)' : 'var(--brand-tertiary)'}
                strokeWidth="1.75"
              />
              {idx < 5 && (
                <line x1={x + 12} y1="34" x2={x + 28} y2="34" stroke="var(--border-subtle)" strokeWidth="1.5" />
              )}
            </g>
          ))}
          <path
            d="M 140 50 L 140 68"
            stroke="var(--brand-primary)"
            strokeWidth="1.75"
            strokeDasharray="3 3"
          />
          <path
            d="M 76 92 Q 112 66 140 92 T 204 92"
            fill="none"
            stroke="var(--brand-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x="140" y="132" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
            Sequence → Folded Interface Motif
          </text>
        </svg>
      );
  }
};

export const MethodsTabs: React.FC = () => {
  const { methods: COMPUTATIONAL_METHODS } = useCmsData();
  const [activeId, setActiveId] = useState<string>(COMPUTATIONAL_METHODS[0]?.id ?? 'md');
  const activeMethod =
    COMPUTATIONAL_METHODS.find((m) => m.id === activeId) ?? COMPUTATIONAL_METHODS[0];

  return (
    <section id="methods" className="py-20 lg:py-28 border-t border-[var(--border-subtle)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          number="02"
          eyebrow="Computational Methodologies"
          title="Computational & Theoretical Approaches"
          subtitle="Five core computational methodologies—applied selectively where appropriate across our research themes—to investigate biomolecular interactions, energetics, and materials design."
        />

        {/* 5 Interactive Pill Tabs */}
        <div
          className="flex flex-wrap gap-2 mb-8"
          role="tablist"
          aria-label="Computational Methods"
          onKeyDown={(e) => {
            const currentIndex = COMPUTATIONAL_METHODS.findIndex((m) => m.id === activeId);
            if (currentIndex === -1) return;
            let nextIndex: number | null = null;
            if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % COMPUTATIONAL_METHODS.length;
            else if (e.key === 'ArrowLeft')
              nextIndex =
                (currentIndex - 1 + COMPUTATIONAL_METHODS.length) % COMPUTATIONAL_METHODS.length;
            else if (e.key === 'Home') nextIndex = 0;
            else if (e.key === 'End') nextIndex = COMPUTATIONAL_METHODS.length - 1;
            if (nextIndex !== null) {
              e.preventDefault();
              setActiveId(COMPUTATIONAL_METHODS[nextIndex].id);
            }
          }}
        >
          {COMPUTATIONAL_METHODS.map((method) => {
            const isSelected = method.id === activeId;
            return (
              <button
                key={method.id}
                id={`method-tab-${method.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`method-panel-${method.id}`}
                onClick={() => setActiveId(method.id)}
                className={`relative rounded-xl px-4 py-2.5 text-sm font-medium border transition-colors ${
                  isSelected
                    ? 'text-[var(--bg-surface)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--brand-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="methods-active-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[var(--brand-primary)]"
                  />
                )}
                <span className="relative z-10">{method.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Method Detail Panel */}
        <div
          id={`method-panel-${activeMethod.id}`}
          role="tabpanel"
          aria-labelledby={`method-tab-${activeMethod.id}`}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMethod.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Scientific Introduction, Purpose, Investigates & Lab Relevance */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--brand-tertiary)]">
                  <Cpu className="h-4 w-4" strokeWidth={1.75} />
                  <span>COMPUTATIONAL METHODOLOGY</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {activeMethod.name}
                </h3>

                <div className="space-y-4">
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--brand-secondary)] mb-1">
                      Scientific Introduction
                    </span>
                    <p className="text-base text-[var(--text-muted)] leading-relaxed">
                      {activeMethod.introduction}
                    </p>
                  </div>

                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--brand-secondary)] mb-1">
                      General Computational Purpose
                    </span>
                    <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                      {activeMethod.computationalPurpose}
                    </p>
                  </div>

                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--brand-secondary)] mb-1.5">
                      What It Helps Investigate
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-[var(--text-muted)]">
                      {activeMethod.whatItInvestigates.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--brand-secondary)] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeMethod.verifiedSystems && (
                    <div>
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                        Relevant Molecular Systems (From Published Studies)
                      </span>
                      <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                        {activeMethod.verifiedSystems}
                      </p>
                    </div>
                  )}

                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--brand-tertiary)] mb-1">
                      Relevance to Laboratory Research
                    </span>
                    <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
                      {activeMethod.labRelevance}
                    </p>
                  </div>
                </div>
              </div>

              {/* Scientific Illustration Box */}
              <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/60 p-5 space-y-3">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Conceptual Illustration
                </span>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <MethodIllustration methodId={activeMethod.id} />
                </div>
                <p className="font-mono text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {activeMethod.illustrationCaption}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
