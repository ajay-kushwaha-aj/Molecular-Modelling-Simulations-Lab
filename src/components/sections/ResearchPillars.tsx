import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Droplets,
  ExternalLink,
  FlaskConical,
  HelpCircle,
  Info,
  Leaf,
  Target,
} from 'lucide-react';
import {
  type MoleculeType,
} from '../../data/labData';
import { useCmsData } from '../../context/CmsDataContext';
import { GoogleScholarIcon } from '../common/GoogleScholarIcon';
import { SectionHeader } from '../common/SectionHeader';

interface ResearchPillarsProps {
  activeModel: MoleculeType;
  selectedPillarId: MoleculeType;
  onSelectPillar: (pillar: MoleculeType) => void;
  onInspect3D: (model: MoleculeType) => void;
}

const PILLAR_ICONS: Record<MoleculeType, React.ReactNode> = {
  silk: <Droplets className="h-7 w-7" strokeWidth={2} />,
  cellulase: <Leaf className="h-7 w-7" strokeWidth={2} />,
  caco3: <Atom className="h-7 w-7" strokeWidth={2} />,
};

export const ResearchPillars: React.FC<ResearchPillarsProps> = ({
  activeModel,
  selectedPillarId,
  onSelectPillar,
  onInspect3D,
}) => {
  const { researchPillars: RESEARCH_PILLARS, publications: PUBLICATIONS } = useCmsData();
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);

  const selectedIndex = useMemo(() => {
    const idx = RESEARCH_PILLARS.findIndex((p) => p.id === selectedPillarId);
    return idx >= 0 ? idx : 0;
  }, [RESEARCH_PILLARS, selectedPillarId]);

  const selectedPillar = useMemo(
    () => RESEARCH_PILLARS[selectedIndex] ?? RESEARCH_PILLARS[0],
    [RESEARCH_PILLARS, selectedIndex]
  );

  const prevPillar =
    RESEARCH_PILLARS[(selectedIndex - 1 + RESEARCH_PILLARS.length) % RESEARCH_PILLARS.length];
  const nextPillar =
    RESEARCH_PILLARS[(selectedIndex + 1) % RESEARCH_PILLARS.length];

  const handleSwitchPillarInPlace = (targetId: MoleculeType, dir?: 1 | -1) => {
    const targetIdx = RESEARCH_PILLARS.findIndex((p) => p.id === targetId);
    if (dir) {
      setFlipDirection(dir);
    } else if (targetIdx >= 0) {
      setFlipDirection(targetIdx >= selectedIndex ? 1 : -1);
    }
    onSelectPillar(targetId);
  };

  const relatedPublications = useMemo(
    () =>
      PUBLICATIONS.filter((pub) =>
        selectedPillar.relatedPublicationIds.includes(pub.id)
      ),
    [PUBLICATIONS, selectedPillar]
  );

  const handleExplorePillar = (id: MoleculeType) => {
    onSelectPillar(id);
    onInspect3D(id);
    setTimeout(() => {
      detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  return (
    <section
      id="research"
      className="py-20 lg:py-28 border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/55"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          number="01"
          eyebrow="Research Pillars"
          title="Computational Discovery Across Biomaterials & Energy"
          subtitle="Select a research pillar to inspect its scientific background, conceptual framework, research questions, molecular systems, computational approaches, and related publications."
        />

        {/* 3 Core Research Theme Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESEARCH_PILLARS.map((pillar, index) => {
            const isSelected = selectedPillarId === pillar.id;
            const isModelActive = activeModel === pillar.id;
            const accentColor =
              pillar.accent === 'tertiary'
                ? 'var(--brand-tertiary)'
                : pillar.accent === 'secondary'
                  ? 'var(--brand-secondary)'
                  : 'var(--brand-primary)';

            return (
              <motion.article
                key={pillar.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => handleExplorePillar(pillar.id)}
                className={`scientific-card group cursor-pointer rounded-2xl p-6 sm:p-8 flex flex-col justify-between ${
                  isSelected
                    ? 'ring-2 ring-[var(--brand-secondary)] border-[var(--brand-secondary)]'
                    : isModelActive
                      ? 'ring-1 ring-[var(--brand-secondary)]/50'
                      : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] transition-transform duration-200 group-hover:scale-105"
                      style={{ color: accentColor }}
                    >
                      {PILLAR_ICONS[pillar.id]}
                    </div>
                    <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
                      PILLAR {pillar.number}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[var(--brand-secondary)]">
                    {pillar.subtitle}
                  </p>
                  <p className="mt-4 text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                    {pillar.moleculeLabel}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExplorePillar(pillar.id);
                    }}
                    className={`tactile-btn shrink-0 inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${
                      isSelected
                        ? 'text-[var(--brand-secondary)]'
                        : 'text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]'
                    }`}
                  >
                    <span>{isSelected ? 'Selected' : 'Explore Research'}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Detailed Research Theme Explorer Panel */}
        <div ref={detailPanelRef} className="mt-8" style={{ perspective: 1400 }}>
          <AnimatePresence mode="wait" custom={flipDirection}>
            <motion.div
              key={selectedPillar.id}
              custom={flipDirection}
              initial={{
                opacity: 0,
                rotateY: flipDirection > 0 ? 10 : -10,
                x: flipDirection > 0 ? 28 : -28,
                transformOrigin: flipDirection > 0 ? 'left center' : 'right center',
              }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{
                opacity: 0,
                rotateY: flipDirection > 0 ? -10 : 10,
                x: flipDirection > 0 ? -28 : 28,
              }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-8 shadow-sm"
            >
              {/* Detail Header + In-Place Notebook Page-Turn Switcher */}
              <div className="flex flex-col gap-4 pb-6 border-b border-[var(--border-subtle)]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                        Pillar {selectedPillar.number} · Research Focus
                      </span>
                      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        Verified CV &amp; Published Records
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                      {selectedPillar.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
                    {/* Notebook Prev / Pillar Pills / Next */}
                    <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/55 p-1">
                      <div className="relative group">
                        <button
                          type="button"
                          onClick={() => handleSwitchPillarInPlace(prevPillar.id, -1)}
                          aria-label={`Previous: ${prevPillar.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-surface)] hover:text-[var(--brand-secondary)] transition-colors"
                        >
                          <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                        </button>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--text-primary)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--bg-surface)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                        >
                          ← Pillar {prevPillar.number}: {prevPillar.title}
                        </span>
                      </div>

                      {RESEARCH_PILLARS.map((p) => {
                        const active = p.id === selectedPillar.id;
                        return (
                          <div key={`switch-${p.id}`} className="relative group">
                            <button
                              type="button"
                              onClick={() => handleSwitchPillarInPlace(p.id)}
                              aria-label={`Switch to Pillar ${p.number}: ${p.title}`}
                              className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-sm'
                                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {p.number}
                            </button>
                            <span
                              role="tooltip"
                              className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--text-primary)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--bg-surface)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                            >
                              Pillar {p.number}: {p.title}
                            </span>
                          </div>
                        );
                      })}

                      <div className="relative group">
                        <button
                          type="button"
                          onClick={() => handleSwitchPillarInPlace(nextPillar.id, 1)}
                          aria-label={`Next: ${nextPillar.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-surface)] hover:text-[var(--brand-secondary)] transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" strokeWidth={2} />
                        </button>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute right-0 bottom-full z-30 mb-2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--text-primary)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--bg-surface)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                        >
                          Pillar {nextPillar.number}: {nextPillar.title} →
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onInspect3D(selectedPillar.id);
                        const stageEl = document.querySelector('#research-3d-stage');
                        stageEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                    >
                      <span>Inspect Illustrative 3D Model ↑</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 1. Scientific Background */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                  <Compass className="h-4 w-4" strokeWidth={1.75} />
                  <span>1. Scientific Background</span>
                </div>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  {selectedPillar.scientificBackground}
                </p>
              </div>

              {/* Conceptual Scientific Workflow / Relationship */}
              {selectedPillar.conceptualFlow && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/45 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {selectedPillar.conceptualFlow.title}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                      <Info className="h-3.5 w-3.5 text-[var(--brand-secondary)] shrink-0" />
                      {selectedPillar.conceptualFlow.disclaimer}
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                    {selectedPillar.conceptualFlow.steps.map((step, sIdx) => (
                      <React.Fragment key={step}>
                        <div className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-center">
                          <span className="block font-mono text-[10px] text-[var(--brand-secondary)] mb-0.5">
                            0{sIdx + 1}
                          </span>
                          <span className="font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                            {step}
                          </span>
                        </div>
                        {sIdx < selectedPillar.conceptualFlow!.steps.length - 1 && (
                          <ArrowRight
                            className="h-4 w-4 text-[var(--brand-secondary)] shrink-0 self-center rotate-90 md:rotate-0"
                            strokeWidth={2}
                          />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {selectedPillar.conceptualFlow.supportingNote && (
                    <p className="font-mono text-xs text-[var(--brand-primary)] pt-1">
                      {selectedPillar.conceptualFlow.supportingNote}
                    </p>
                  )}
                </div>
              )}

              {/* 2. Research Questions & 3. Research Directions & Objectives */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                    <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
                    <span>2. Research Questions</span>
                  </div>
                  <ul className="space-y-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                    {selectedPillar.researchQuestions.map((q) => (
                      <li key={q} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--brand-secondary)] shrink-0" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-tertiary)]">
                    <Target className="h-4 w-4" strokeWidth={1.75} />
                    <span>3. Research Directions &amp; Objectives</span>
                  </div>
                  <ul className="space-y-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                    {selectedPillar.researchObjectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--brand-tertiary)] shrink-0" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 4. Computational Approaches & 5. Molecular Systems */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    <Cpu className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <span>4. Relevant Computational Approaches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedPillar.computationalApproaches.map((approach) => (
                      <span
                        key={approach}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-band)]/70 px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                      >
                        {approach}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    <FlaskConical
                      className="h-4 w-4 text-[var(--brand-tertiary)]"
                      strokeWidth={1.75}
                    />
                    <span>5. {selectedPillar.molecularSystemsHeading}</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
                    {selectedPillar.molecularSystems.map((sys) => (
                      <li key={sys} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-[var(--brand-secondary)]">•</span>
                        <span>{sys}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 6. Related Publications */}
              <div className="pt-6 border-t border-[var(--border-subtle)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    <BookOpen className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <span>6. Related Publications ({relatedPublications.length})</span>
                  </div>
                  <Link
                    to={`/publications?theme=${
                      selectedPillar.id === 'silk'
                        ? 'silk'
                        : selectedPillar.id === 'cellulase'
                          ? 'biofuels'
                          : 'biomimetic'
                    }`}
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
                  >
                    <span>View All Related Publications</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {relatedPublications.map((pub) => (
                    <div
                      key={pub.id}
                      className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 p-4 hover:border-[var(--brand-secondary)] transition-colors flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[var(--brand-secondary)]">
                              {pub.year ?? 'Archive'}
                            </span>
                            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                              {pub.publicationType}
                            </span>
                          </div>
                          {pub.doiUrl ? (
                            <a
                              href={pub.doiUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--brand-tertiary)] hover:underline"
                            >
                              <span>DOI</span>
                              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                            </a>
                          ) : (
                            <a
                              href={pub.scholarUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--brand-secondary)]"
                            >
                              <GoogleScholarIcon className="h-3 w-3 shrink-0" />
                              <span>Scholar</span>
                              <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
                            </a>
                          )}
                        </div>

                        <h4 className="font-display text-sm font-bold text-[var(--text-primary)] leading-snug">
                          <a
                            href={pub.doiUrl ?? pub.scholarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[var(--brand-secondary)] transition-colors"
                          >
                            {pub.title}
                          </a>
                        </h4>
                        <p className="text-xs text-[var(--text-muted)]">{pub.authors.join(', ')}</p>
                      </div>
                      <p className="font-mono text-[11px] text-[var(--text-primary)]">
                        {pub.journal}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Notebook Page-Turn Footer */}
              <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative group">
                  <button
                    type="button"
                    onClick={() => handleSwitchPillarInPlace(prevPillar.id, -1)}
                    className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/45 px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span className="font-mono">Previous · Pillar {prevPillar.number}</span>
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute left-0 bottom-full z-30 mb-2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--text-primary)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--bg-surface)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    ← {prevPillar.title}
                  </span>
                </div>

                <div className="relative group">
                  <button
                    type="button"
                    onClick={() => handleSwitchPillarInPlace(nextPillar.id, 1)}
                    className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-end gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/45 px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    <span className="font-mono">Next · Pillar {nextPillar.number}</span>
                    <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2} />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute right-0 bottom-full z-30 mb-2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--text-primary)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--bg-surface)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    {nextPillar.title} →
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
