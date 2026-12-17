import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Quote, Search, Sparkles } from 'lucide-react';
import {
  type PublicationCategory,
} from '../../data/labData';
import { useCmsData } from '../../context/CmsDataContext';
import { GoogleScholarIcon } from '../common/GoogleScholarIcon';
import { PublicationsBarChart } from './PublicationsBarChart';

type SortMode = 'year' | 'citations';

const CATEGORY_META: Array<{ id: PublicationCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'silk', label: 'Silk Hydrogels & Smart Materials' },
  { id: 'biofuels', label: 'Biofuels & Enzymatic Degradation' },
  { id: 'biomimetic', label: 'Biomineralization & CaCO3' },
  { id: 'co2', label: 'Supercritical Fluids' },
  { id: 'biophysics', label: 'Biophysics & Molecular Interactions' },
];

export const Publications: React.FC = () => {
  const { labIdentity: LAB_IDENTITY, publications: PUBLICATIONS } = useCmsData();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTheme = searchParams.get('theme') as PublicationCategory | null;
  const validThemes: PublicationCategory[] = ['all', 'silk', 'biofuels', 'biomimetic', 'co2', 'biophysics'];
  const [filter, setFilter] = useState<PublicationCategory>(
    initialTheme && validThemes.includes(initialTheme) ? initialTheme : 'all'
  );
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('year');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const paramTheme = searchParams.get('theme') as PublicationCategory | null;
    if (paramTheme && validThemes.includes(paramTheme)) {
      setFilter(paramTheme);
    }
  }, [searchParams]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const pub of PUBLICATIONS) {
      if (pub.year !== null) years.add(pub.year);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, []);

  const handleFilterChange = (nextFilter: PublicationCategory) => {
    setFilter(nextFilter);
    if (nextFilter === 'all') {
      searchParams.delete('theme');
    } else {
      searchParams.set('theme', nextFilter);
    }
    setSearchParams(searchParams);
  };

  const featuredPublications = useMemo(
    () => PUBLICATIONS.filter((pub) => Boolean(pub.featuredArea)),
    []
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<PublicationCategory, number> = {
      all: PUBLICATIONS.length,
      silk: 0,
      biofuels: 0,
      biomimetic: 0,
      co2: 0,
      biophysics: 0,
    };
    for (const pub of PUBLICATIONS) {
      counts[pub.category] += 1;
    }
    return counts;
  }, []);

  const filteredPublications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PUBLICATIONS.filter((pub) => {
      if (filter !== 'all' && pub.category !== filter) return false;
      if (selectedYear !== null && pub.year !== selectedYear) return false;
      if (q) {
        const haystack = `${pub.title} ${pub.authors.join(' ')} ${pub.journal} ${
          pub.year ?? ''
        } ${pub.doiUrl ?? ''} ${pub.publicationType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'citations') {
        if (b.citations !== a.citations) return b.citations - a.citations;
        return (b.year ?? 0) - (a.year ?? 0);
      }
      if ((b.year ?? 0) !== (a.year ?? 0)) return (b.year ?? 0) - (a.year ?? 0);
      return 0;
    });
  }, [filter, selectedYear, sortMode, searchQuery]);

  return (
    <section id="publications" className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Analytics & Year-Wise Bar Graph */}
        <PublicationsBarChart
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
        />

        {/* Featured Research Highlights (hidden while a bar/filter/search is active) */}
        {selectedYear === null && filter === 'all' && !searchQuery.trim() && (
        <div className="mb-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/45 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--brand-tertiary)]" strokeWidth={2} />
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Featured Research Highlights
              </h2>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Representative papers across core research areas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredPublications.map((pub) => (
              <article
                key={`featured-${pub.id}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-tertiary)]">
                      {pub.featuredArea}
                    </span>
                    <span className="rounded-md bg-[var(--brand-primary)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-surface)]">
                      {pub.year}
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                    <a
                      href={pub.doiUrl ?? pub.scholarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-secondary)] transition-colors"
                    >
                      {pub.title}
                    </a>
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                    {pub.authors.join(', ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--text-primary)]">
                    {pub.journal}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--brand-secondary)]">
                    Cited by {pub.citations}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/55 p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, author, journal, year, or DOI..."
                aria-label="Search publications by title, author, journal, year, or DOI"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-secondary)] focus:outline-none"
              />
            </div>

            {/* Year Filter + Sort Toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="pub-year-filter"
                  className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Year:
                </label>
                <select
                  id="pub-year-filter"
                  value={selectedYear ?? ''}
                  onChange={(e) =>
                    setSelectedYear(e.target.value ? Number(e.target.value) : null)
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--brand-secondary)] focus:outline-none"
                >
                  <option value="">All Years</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Sort:
                </span>
                <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                  {(
                    [
                      { id: 'year', label: 'Latest First' },
                      { id: 'citations', label: 'Most Cited' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={sortMode === opt.id}
                      onClick={() => setSortMode(opt.id)}
                      className={`rounded-lg px-3 py-1 font-mono text-xs font-medium transition-colors ${
                        sortMode === opt.id
                          ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter publications by topic"
          >
            {CATEGORY_META.map((option) => {
              const isSelected = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleFilterChange(option.id)}
                  className={`tactile-btn rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium border transition-colors ${
                    isSelected
                      ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--brand-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {option.label} ({categoryCounts[option.id]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
          <span>
            Showing {filteredPublications.length} of {PUBLICATIONS.length} indexed records
            {selectedYear !== null ? ` in ${selectedYear}` : ''}
          </span>
        </div>

        {/* Publication Cards */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredPublications.map((pub) => (
              <motion.article
                layout
                key={pub.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-surface)]">
                      {pub.year ?? 'Archive'}
                    </span>

                    <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                      {pub.publicationType}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                        pub.citations > 0
                          ? 'border-[var(--brand-tertiary)]/40 bg-[var(--brand-tertiary)]/10 text-[var(--brand-tertiary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-muted)]'
                      }`}
                    >
                      <Quote className="h-3 w-3" strokeWidth={2} />
                      Cited by {pub.citations}
                    </span>

                    {pub.impactFactor && (
                      <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--brand-secondary)]">
                        IF: {pub.impactFactor}
                      </span>
                    )}
                  </div>
                </div>

                {/* Clickable Title redirecting directly to the publication */}
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug">
                  {pub.doiUrl || pub.scholarUrl ? (
                    <a
                      href={pub.doiUrl || pub.scholarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-secondary)] transition-colors inline-flex items-baseline gap-1.5 group"
                    >
                      <span>{pub.title}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[var(--brand-secondary)] opacity-70 group-hover:opacity-100 transition-opacity translate-y-0.5"
                        strokeWidth={1.75}
                      />
                    </a>
                  ) : (
                    <span>{pub.title}</span>
                  )}
                </h3>

                <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                  {pub.authors.map((author, idx) => {
                    const isPi =
                      author.includes('M. Saharay') ||
                      author.includes('M Saharay') ||
                      author.includes('Moumita Saharay') ||
                      author.includes('M SAHARAY');
                    return (
                      <React.Fragment key={`${pub.id}-author-${idx}`}>
                        {idx > 0 && ', '}
                        <span
                          className={
                            isPi
                              ? 'font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-secondary)] underline-offset-4'
                              : undefined
                          }
                        >
                          {author}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </p>

                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  {pub.journal ? (
                    <span className="font-mono text-xs text-[var(--text-primary)]">
                      {pub.journal}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-primary)]">
                      <GoogleScholarIcon className="h-3.5 w-3.5 shrink-0 text-[#4285F4] dark:text-[#60A5FA]" />
                      <span>Google Scholar Record</span>
                    </span>
                  )}

                  <div className="flex items-center gap-4">
                    {pub.doiUrl && (
                      <a
                        href={pub.doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open DOI for ${pub.title}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--brand-tertiary)] hover:underline"
                      >
                        <span>DOI</span>
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                    )}
                    {pub.scholarUrl && (
                      <a
                        href={pub.scholarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${pub.title} on Google Scholar`}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--brand-secondary)] hover:underline"
                      >
                        <GoogleScholarIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>Google Scholar</span>
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {filteredPublications.length === 0 && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                No publications match the current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setSelectedYear(null);
                  setSearchQuery('');
                }}
                className="mt-3 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
              >
                Reset all filters
              </button>
            </div>
          )}
        </div>

        {/* Google Scholar Callout Banner */}
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[#4285F4] dark:text-[#60A5FA]">
              <GoogleScholarIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                Complete Google Scholar Profile
              </h3>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                View the Google Scholar profile for current citation counts, co-author network, and
                newly indexed works.
              </p>
            </div>
          </div>

          <a
            href={LAB_IDENTITY.googleScholarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tactile-btn shrink-0 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
          >
            <GoogleScholarIcon className="h-4 w-4 shrink-0" />
            <span>Open Google Scholar</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
        </div>
      </div>
    </section>
  );
};
