import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react';
import { useCmsData } from '../context/CmsDataContext';
import type { ActivityCategory, LabActivityItem } from '../data/labData';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';

const ACTIVITY_CATEGORIES: Array<'All' | ActivityCategory> = [
  'All',
  'Lab Life',
  'Events & Conferences',
  'Workshops & Talks',
  'Milestones',
];

export const ActivitiesPage: React.FC = () => {
  const { activities, labIdentity } = useCmsData();
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ActivityCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredActivities = useMemo(() => {
    if (selectedCategory === 'All') return activities;
    return activities.filter((item) => item.category === selectedCategory);
  }, [activities, selectedCategory]);

  const activeItem: LabActivityItem | null =
    lightboxIndex !== null && filteredActivities[lightboxIndex]
      ? filteredActivities[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredActivities.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredActivities.length) % filteredActivities.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredActivities.length]);

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
          { '@type': 'ListItem', position: 2, name: 'Activities & Gallery', item: '/activities' },
        ],
      },
    ],
    []
  );

  return (
    <div>
      <SeoHead
        title="Activities & Gallery | Molecular Modelling & Simulations Lab"
        description={`Explore laboratory life, conferences, workshops, and academic milestones of the ${labIdentity.labName} at the ${labIdentity.institution}.`}
        canonicalPath="/activities"
        jsonLd={jsonLd}
      />

      <PageHeader
        eyebrow="Lab Culture & Events"
        badge="MMS Lab · UoH"
        title="Activities & Gallery"
        subtitle="Snapshots from our computational laboratory, scientific conferences, workshops, and academic milestones at the University of Hyderabad."
      />

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header & Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-secondary)]">
                <Camera className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                  Lab &amp; Event Gallery
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  Curated moments from research sessions, seminars, and group celebrations.
                </p>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter gallery by category"
              className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)] p-1.5"
            >
              {ACTIVITY_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                const count =
                  category === 'All'
                    ? activities.length
                    : activities.filter((a) => a.category === category).length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedCategory(category);
                      setLightboxIndex(null);
                    }}
                    className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                      isActive
                        ? 'text-[var(--brand-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activities-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{category}</span>
                      {activities.length > 0 && (
                        <span className="font-mono text-[10px] opacity-70">{count}</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gallery Grid or Clean Empty State */}
          {filteredActivities.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredActivities.map((item, index) => (
                <motion.article
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: prefersReducedMotion ? 0 : (index % 3) * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => setLightboxIndex(index)}
                  className="scientific-card group cursor-pointer overflow-hidden rounded-2xl flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-band)]">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="absolute top-3 left-3 rounded-full border border-white/20 bg-slate-950/65 backdrop-blur-md px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-white">
                        {item.category}
                      </span>
                      {item.isFeatured && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[var(--brand-tertiary)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-900 opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 shadow-sm">
                        <Maximize2 className="h-3 w-3" />
                        View
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                        {item.dateLabel && (
                          <span className="inline-flex items-center gap-1 text-[var(--brand-secondary)]">
                            <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                            {item.dateLabel}
                          </span>
                        )}
                        {item.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                            {item.location}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-secondary)] transition-colors leading-snug">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed line-clamp-3">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)] text-[var(--brand-secondary)]">
                <ImageIcon className="h-7 w-7" strokeWidth={1.6} />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {selectedCategory === 'All'
                    ? 'Lab & Event Gallery Coming Soon'
                    : `No photos in "${selectedCategory}" yet`}
                </h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {selectedCategory === 'All'
                    ? 'Photographs from laboratory sessions, conferences, workshops, and group milestones will appear here once published by the Principal Investigator.'
                    : 'Switch to "All" or another category to browse available laboratory photographs.'}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="tactile-btn rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
                  >
                    Show All Categories
                  </button>
                )}
                <Link
                  to="/admin"
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Manage Gallery in Admin Portal</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            key="activity-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[var(--bg-surface)] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:bg-slate-950"
              >
                <X className="h-4 w-4" />
              </button>

              {filteredActivities.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? null
                          : (prev - 1 + filteredActivities.length) % filteredActivities.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur-md transition-colors hover:bg-slate-950"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? null : (prev + 1) % filteredActivities.length
                      )
                    }
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur-md transition-colors hover:bg-slate-950"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <div className="bg-slate-950 flex items-center justify-center max-h-[65vh]">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  className="max-h-[65vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-2.5 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                    {activeItem.category}
                  </span>
                  {activeItem.dateLabel && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brand-secondary)]">
                      <Calendar className="h-3.5 w-3.5" />
                      {activeItem.dateLabel}
                    </span>
                  )}
                  {activeItem.location && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-muted)]">
                      <MapPin className="h-3.5 w-3.5" />
                      {activeItem.location}
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {activeItem.title}
                </h3>
                {activeItem.description && (
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {activeItem.description}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
