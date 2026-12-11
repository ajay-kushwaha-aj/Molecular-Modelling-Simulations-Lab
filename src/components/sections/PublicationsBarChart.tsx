import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, BookOpen, Quote, Sparkles, TrendingUp, X } from 'lucide-react';
import { useCmsData } from '../../context/CmsDataContext';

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
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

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
  }, []);

  const maxCount = useMemo(
    () => Math.max(...yearStats.map((s) => s.count), 1),
    [yearStats]
  );

  const activeHover = useMemo(
    () => yearStats.find((s) => s.year === hoveredYear) ?? null,
    [hoveredYear, yearStats]
  );

  const peakYear = useMemo(() => {
    return yearStats.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      yearStats[0]
    );
  }, [yearStats]);

  const summaryCards = [
    {
      label: 'Total Publications',
      value: String(SCHOLAR_METRICS.totalPublications),
      sub: `${yearStats[0]?.year ?? 2002}–${yearStats[yearStats.length - 1]?.year ?? 2026} (Google Scholar)`,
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
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Source: {SCHOLAR_METRICS.sourceName} · Last updated: {SCHOLAR_METRICS.lastUpdated}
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                Publications by Year
              </h2>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">
              Annual research output across {yearStats.length} active publishing years (peak:{' '}
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {peakYear?.year}
              </span>{' '}
              with {peakYear?.count} publications). Click any bar to filter papers by year.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {activeHover && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-band)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]">
                <span className="font-semibold">{activeHover.year}:</span> {activeHover.count}{' '}
                {activeHover.count === 1 ? 'paper' : 'papers'} · {activeHover.citations} citations
              </div>
            )}

            {selectedYear !== null && (
              <button
                type="button"
                onClick={() => onSelectYear(null)}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
              >
                <span>Year: {selectedYear}</span>
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        {/* Responsive Scrollable Bar Chart */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[640px] pt-6">
            {/* Horizontal grid lines + Bars */}
            <div className="relative h-56 flex items-end gap-2 sm:gap-3 border-b border-[var(--border-subtle)] px-2 pb-1">
              {/* Subtle horizontal reference lines */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => (
                <div
                  key={ratio}
                  className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[var(--border-subtle)]/70"
                  style={{ bottom: `${ratio * 100}%` }}
                />
              ))}

              {yearStats.map((stat, idx) => {
                const heightPct = Math.max((stat.count / maxCount) * 100, 10);
                const isSelected = selectedYear === stat.year;
                const isHovered = hoveredYear === stat.year;

                return (
                  <button
                    key={stat.year}
                    type="button"
                    onClick={() =>
                      onSelectYear(selectedYear === stat.year ? null : stat.year)
                    }
                    onMouseEnter={() => setHoveredYear(stat.year)}
                    onMouseLeave={() => setHoveredYear(null)}
                    onFocus={() => setHoveredYear(stat.year)}
                    onBlur={() => setHoveredYear(null)}
                    aria-pressed={isSelected}
                    aria-label={`${stat.year}: ${stat.count} publications, ${stat.citations} citations`}
                    className="group relative z-10 flex-1 flex flex-col items-center justify-end h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]"
                  >
                    {/* Count Label above Bar */}
                    <span
                      className={`mb-1.5 font-mono text-[11px] font-semibold transition-colors ${
                        isSelected || isHovered
                          ? 'text-[var(--brand-secondary)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {stat.count}
                    </span>

                    {/* Bar Column */}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.025,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`w-full max-w-[30px] min-h-[14px] rounded-t-lg transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[var(--brand-tertiary)] ring-2 ring-[var(--brand-tertiary)]'
                          : isHovered
                            ? 'bg-[var(--brand-secondary)]'
                            : 'bg-[var(--brand-primary)] group-hover:bg-[var(--brand-secondary)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* X-Axis Year Labels */}
            <div className="flex items-center gap-2 sm:gap-3 px-2 pt-2.5">
              {yearStats.map((stat) => {
                const isSelected = selectedYear === stat.year;
                return (
                  <div
                    key={`label-${stat.year}`}
                    className={`flex-1 text-center font-mono text-[10px] sm:text-[11px] ${
                      isSelected
                        ? 'font-bold text-[var(--brand-tertiary)]'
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
      </div>
    </div>
  );
};
