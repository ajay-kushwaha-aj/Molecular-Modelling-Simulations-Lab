import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, BookOpen, Quote, Sparkles, TrendingUp, X } from 'lucide-react';
import { useCmsData } from '../../context/CmsDataContext';
import { GoogleScholarIcon } from '../common/GoogleScholarIcon';

interface PublicationsBarChartProps {
  selectedYear: number | null;
  onSelectYear: (year: number | null) => void;
}

interface YearStat {
  year: number;
  count: number;
  citations: number;
}

export const PublicationsBarChart: React.FC<PublicationsBarChartProps> = ({
  selectedYear,
  onSelectYear,
}) => {
  const { publications: PUBLICATIONS, scholarMetrics: SCHOLAR_METRICS } = useCmsData();
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [hasMountedHighlight, setHasMountedHighlight] = useState(false);
  const [highlightBox, setHighlightBox] = useState<{
    x: number;
    width: number;
    tooltipX: number;
  } | null>(null);

  const yearStats = useMemo<YearStat[]>(() => {
    const map = new Map<number, { count: number; citations: number }>();
    for (const pub of PUBLICATIONS) {
      if (pub.year === null) continue;
      const existing = map.get(pub.year) ?? { count: 0, citations: 0 };
      map.set(pub.year, {
        count: existing.count + 1,
        citations: existing.citations + pub.citations,
      });
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([year, data]) => ({
        year,
        count: data.count,
        citations: data.citations,
      }));
  }, [PUBLICATIONS]);

  const maxCount = useMemo(
    () => Math.max(...yearStats.map((s) => s.count), 1),
    [yearStats]
  );

  const activeHover = useMemo(
    () => (hoveredIndex !== null ? yearStats[hoveredIndex] ?? null : null),
    [hoveredIndex, yearStats]
  );

  const updateHighlightMetrics = useCallback((index: number | null) => {
    if (index === null) {
      setHasMountedHighlight(false);
      return;
    }
    const plotEl = plotRef.current;
    const barEl = barRefs.current[index];
    if (!plotEl || !barEl) return;

    const x = barEl.offsetLeft;
    const width = barEl.offsetWidth;
    const plotWidth = plotEl.clientWidth;
    const tooltipWidth = tooltipRef.current?.offsetWidth ?? 210;
    const centerX = x + width / 2;
    const halfTooltip = tooltipWidth / 2;
    const minCenter = halfTooltip + 4;
    const maxCenter = Math.max(minCenter, plotWidth - halfTooltip - 4);
    const clampedCenter = Math.min(Math.max(centerX, minCenter), maxCenter);

    setHighlightBox({
      x,
      width,
      tooltipX: clampedCenter - halfTooltip,
    });
  }, []);

  useLayoutEffect(() => {
    if (hoveredIndex === null) {
      setHasMountedHighlight(false);
      return;
    }
    updateHighlightMetrics(hoveredIndex);
    if (!hasMountedHighlight) {
      const id = requestAnimationFrame(() => setHasMountedHighlight(true));
      return () => cancelAnimationFrame(id);
    }
  }, [hoveredIndex, activeHover, hasMountedHighlight, updateHighlightMetrics]);

  useEffect(() => {
    const plotEl = plotRef.current;
    if (!plotEl || hoveredIndex === null) return;

    const handleResize = () => updateHighlightMetrics(hoveredIndex);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(plotEl);
    window.addEventListener('resize', handleResize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [hoveredIndex, updateHighlightMetrics]);

  const handlePlotPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const plotEl = plotRef.current;
    if (!plotEl || yearStats.length === 0) return;

    const rect = plotEl.getBoundingClientRect();
    const relX = e.clientX - rect.left;

    // Resolve the exact bar column continuously from pointer X so there are zero dead gaps
    for (let i = 0; i < yearStats.length; i += 1) {
      const btn = barRefs.current[i];
      if (!btn) continue;
      const left = btn.offsetLeft;
      const right = left + btn.offsetWidth;
      if (relX >= left && relX <= right) {
        if (hoveredIndex !== i) {
          setHoveredIndex(i);
        }
        return;
      }
    }
  };

  const summaryCards = [
    {
      label: 'Total Publications',
      value: String(SCHOLAR_METRICS.totalPublications),
      sub: (
        <span className="inline-flex items-center justify-center gap-1 flex-wrap">
          <span>{yearStats[0]?.year ?? 2002}–{yearStats[yearStats.length - 1]?.year ?? 2026} ·</span>
          <GoogleScholarIcon className="h-3 w-3 shrink-0" />
          <span>Google Scholar</span>
        </span>
      ),
      icon: BookOpen,
    },
    {
      label: 'Total Citations',
      value: String(SCHOLAR_METRICS.citationsAll),
      sub: `${SCHOLAR_METRICS.citationsSince2021} since 2021`,
      icon: Quote,
    },
    {
      label: 'h-index',
      value: String(SCHOLAR_METRICS.hIndexAll),
      sub: `${SCHOLAR_METRICS.hIndexSince2021} since 2021`,
      icon: TrendingUp,
    },
    {
      label: 'i10-index',
      value: String(SCHOLAR_METRICS.i10IndexAll),
      sub: `${SCHOLAR_METRICS.i10IndexSince2021} since 2021`,
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-6 mb-12">
      {/* 4-Card Google Scholar Impact Strip */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Citation Analytics
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          const isAccented = idx % 2 === 1;
          return (
            <div
              key={card.label}
              className={`scientific-card group rounded-2xl p-5 flex flex-col items-center text-center justify-between gap-2 ${
                isAccented
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] border-[var(--brand-primary)]'
                  : ''
              }`}
            >
              <span
                className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${
                  isAccented ? 'text-[var(--bg-surface)]/80' : 'text-[var(--text-muted)]'
                }`}
              >
                {card.label}
              </span>
              <div
                className={`my-1 transition-transform duration-200 group-hover:scale-110 ${
                  isAccented ? 'text-[var(--bg-surface)]' : 'text-[var(--brand-primary)]'
                }`}
              >
                <Icon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2} />
              </div>
              <div>
                <div
                  className={`font-display text-2xl sm:text-3xl font-bold tracking-tight ${
                    isAccented ? 'text-[var(--bg-surface)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {card.value}
                </div>
                <span
                  className={`mt-0.5 block font-mono text-[11px] ${
                    isAccented ? 'text-[var(--bg-surface)]/80' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {card.sub}
                </span>
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Year-Wise Publications Bar Graph */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              Publications by Year
            </h2>
          </div>

          <div className="flex items-center gap-2 min-h-[34px] self-start sm:self-auto">
            {selectedYear !== null ? (
              <button
                type="button"
                onClick={() => onSelectYear(null)}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
              >
                <span>Year: {selectedYear}</span>
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            ) : (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Hover or tap any bar
              </span>
            )}
          </div>
        </div>

        {/* Responsive Scrollable Bar Chart */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[640px]">
            {/* Fixed-height Gliding Readout Rail (prevents any vertical layout jump) */}
            <div className="relative h-9 mb-2">
              <motion.div
                ref={tooltipRef}
                aria-live="polite"
                aria-hidden={!activeHover}
                initial={false}
                animate={{
                  x: highlightBox?.tooltipX ?? 0,
                  opacity: activeHover && highlightBox ? 1 : 0,
                }}
                transition={{
                  x:
                    prefersReducedMotion || !hasMountedHighlight
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 },
                  opacity: { duration: prefersReducedMotion ? 0.01 : 0.16, ease: 'easeOut' },
                }}
                style={{ willChange: 'transform, opacity' }}
                className="pointer-events-none absolute top-0 left-0 inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-band)] px-3 py-1.5 font-mono text-xs tabular-nums text-[var(--text-primary)] shadow-sm"
              >
                {activeHover && (
                  <>
                    <span className="font-semibold text-[var(--brand-primary)]">
                      {activeHover.year}
                    </span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span>
                      {activeHover.count} {activeHover.count === 1 ? 'paper' : 'papers'}
                    </span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--brand-secondary)]">
                      {activeHover.citations} citations
                    </span>
                  </>
                )}
              </motion.div>
            </div>

            {/* Horizontal grid lines + Continuous-hit-zone Bars */}
            <div
              ref={plotRef}
              onPointerMove={handlePlotPointerMove}
              onPointerLeave={() => setHoveredIndex(null)}
              className="relative h-56 flex items-end border-b border-[var(--border-subtle)] px-2 pb-1"
            >
              {/* Subtle horizontal reference lines */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => (
                <div
                  key={ratio}
                  className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[var(--border-subtle)]/70"
                  style={{ bottom: `${ratio * 100}%` }}
                />
              ))}

              {/* Smoothly Gliding Active Column Highlight */}
              {hoveredIndex !== null && highlightBox && (
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    x: highlightBox.x,
                    width: highlightBox.width,
                    opacity: 1,
                  }}
                  transition={
                    prefersReducedMotion || !hasMountedHighlight
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 }
                  }
                  style={{ willChange: 'transform, width' }}
                  className="pointer-events-none absolute top-0 bottom-1 left-0 rounded-xl bg-[var(--brand-secondary)]/[0.08] dark:bg-[var(--brand-secondary)]/[0.14]"
                />
              )}

              {yearStats.map((stat, idx) => {
                const heightPct = Math.max((stat.count / maxCount) * 100, 10);
                const isSelected = selectedYear === stat.year;
                const isHovered = hoveredIndex === idx;

                return (
                  <button
                    key={stat.year}
                    ref={(el) => {
                      barRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() =>
                      onSelectYear(selectedYear === stat.year ? null : stat.year)
                    }
                    onPointerEnter={() => setHoveredIndex(idx)}
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                    aria-pressed={isSelected}
                    aria-label={`${stat.year}: ${stat.count} publications, ${stat.citations} citations`}
                    className="group relative z-10 flex-1 px-1 sm:px-1.5 flex flex-col items-center justify-end h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]"
                  >
                    {/* Count Label above Bar */}
                    <span
                      className={`mb-1.5 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-150 ${
                        isSelected
                          ? 'text-[var(--brand-tertiary)]'
                          : isHovered
                            ? 'text-[var(--brand-secondary)]'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {stat.count}
                    </span>

                    {/* Bar Column */}
                    <motion.div
                      initial={prefersReducedMotion ? false : { scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{
                        duration: 0.45,
                        delay: prefersReducedMotion ? 0 : idx * 0.02,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ height: `${heightPct}%`, transformOrigin: 'bottom' }}
                      className={`w-full max-w-[30px] min-h-[14px] rounded-t-lg transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[var(--brand-tertiary)] ring-2 ring-[var(--brand-tertiary)]'
                          : isHovered
                            ? 'bg-[var(--brand-secondary)]'
                            : 'bg-[var(--brand-primary)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* X-Axis Year Labels */}
            <div className="flex items-center px-2 pt-2.5">
              {yearStats.map((stat, idx) => {
                const isSelected = selectedYear === stat.year;
                const isHovered = hoveredIndex === idx;
                return (
                  <div
                    key={`label-${stat.year}`}
                    className={`flex-1 px-1 sm:px-1.5 text-center font-mono text-[10px] sm:text-[11px] transition-colors duration-150 ${
                      isSelected
                        ? 'font-bold text-[var(--brand-tertiary)]'
                        : isHovered
                          ? 'font-semibold text-[var(--brand-secondary)]'
                          : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {stat.year}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-4 pt-3 border-t border-[var(--border-subtle)]/60 text-center font-mono text-[11px] text-[var(--text-muted)]">
          Click any bar to filter papers by year
        </p>
      </div>
    </div>
  );
};
