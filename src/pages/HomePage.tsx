import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Droplets,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Landmark,
  Leaf,
  Pause,
  Play,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  type MoleculeType,
} from '../data/labData';
import { useCmsData } from '../context/CmsDataContext';
import { HeroSilkVideo } from '../components/common/HeroSilkVideo';
import { isFeatureEnabled } from '../lib/featureFlags';
import { RotatingHeroWord } from '../components/common/RotatingHeroWord';
import { SeoHead } from '../components/common/SeoHead';
import { GoogleScholarIcon } from '../components/common/GoogleScholarIcon';
import piPhoto from '../assets/pi-moumita-saharay.jpg';

interface HomePageProps {
  activeModel: MoleculeType;
  onSelectModel: (model: MoleculeType) => void;
}

const PILLAR_ICONS: Record<MoleculeType, React.ReactNode> = {
  silk: <Droplets className="h-8 w-8" strokeWidth={2} />,
  cellulase: <Leaf className="h-8 w-8" strokeWidth={2} />,
  caco3: <Atom className="h-8 w-8" strokeWidth={2} />,
};

const METRIC_ICONS = [BookOpen, Award, FlaskConical, Landmark];

export const HomePage: React.FC<HomePageProps> = ({ onSelectModel }) => {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const navTimeoutRef = useRef<number | null>(null);
  const [isTickerPaused, setIsTickerPaused] = useState(false);
  const [showAllAnnouncements, setShowAllAnnouncements] = useState(false);
  const [exploreClickEffect, setExploreClickEffect] = useState<{
    id: number;
    x: number;
    y: number;
  } | null>(null);
  const {
    labIdentity: LAB_IDENTITY,
    heroMetrics: HERO_METRICS,
    announcements: LAB_NOTIFICATIONS,
    researchPillars: RESEARCH_PILLARS,
    publications: PUBLICATIONS,
  } = useCmsData();
  const recentPubs = React.useMemo(() => {
    return [...PUBLICATIONS]
      .sort((a, b) => {
        const yearDiff = (b.year ?? 0) - (a.year ?? 0);
        if (yearDiff !== 0) return yearDiff;

        const aRaw = (a as typeof a & { publishedAt?: string | null; createdAt?: string | null });
        const bRaw = (b as typeof b & { publishedAt?: string | null; createdAt?: string | null });
        const aTime = aRaw.publishedAt || aRaw.createdAt ? Date.parse(String(aRaw.publishedAt || aRaw.createdAt).replace(' ', 'T')) : 0;
        const bTime = bRaw.publishedAt || bRaw.createdAt ? Date.parse(String(bRaw.publishedAt || bRaw.createdAt).replace(' ', 'T')) : 0;
        if (Number.isFinite(aTime) && Number.isFinite(bTime) && bTime !== aTime) {
          return bTime - aTime;
        }

        return (b.citations ?? 0) - (a.citations ?? 0);
      })
      .slice(0, 2);
  }, [PUBLICATIONS]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero-metric', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.gsap-hero-metrics-grid',
          start: 'top 90%',
          once: true,
        },
      });

      gsap.from('.gsap-pillar-card', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.gsap-pillars-grid',
          start: 'top 85%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!showAllAnnouncements) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowAllAnnouncements(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showAllAnnouncements]);

  const preloadResearchPage = () => {
    void import('./ResearchPage');
  };

  const handleExploreResearchClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    preloadResearchPage();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const hasPointerCoords = e.clientX !== 0 || e.clientY !== 0;
    const x = hasPointerCoords ? e.clientX - rect.left : rect.width / 2;
    const y = hasPointerCoords ? e.clientY - rect.top : rect.height / 2;

    setExploreClickEffect({ id: Date.now(), x, y });

    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
    }
    navTimeoutRef.current = window.setTimeout(() => {
      setExploreClickEffect(null);
      navigate('/research');
    }, 190);
  };

  const handlePreviewModel = (model: MoleculeType) => {
    onSelectModel(model);
    navigate('/research#research-3d-stage');
  };

  return (
    <div ref={pageRef}>
      <SeoHead
        title="Molecular Modelling & Simulations Lab | University of Hyderabad"
        description="Explore the Molecular Modelling & Simulations Lab at the University of Hyderabad, led by Dr. Moumita Saharay, focusing on computational approaches to biomaterials, bioenergy and biomimetic materials."
        canonicalPath="/"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ResearchOrganization',
            name: LAB_IDENTITY.labName,
            alternateName: LAB_IDENTITY.shortName,
            email: LAB_IDENTITY.email,
            parentOrganization: {
              '@type': 'CollegeOrUniversity',
              name: LAB_IDENTITY.institution,
              url: 'https://uohyd.ac.in/',
            },
            department: {
              '@type': 'Organization',
              name: `${LAB_IDENTITY.department}, ${LAB_IDENTITY.school}`,
            },
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Hyderabad',
              addressRegion: 'Telangana',
              addressCountry: 'IN',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: `${LAB_IDENTITY.labName} | ${LAB_IDENTITY.institution}`,
            url: typeof window !== 'undefined' ? window.location.origin : '',
          },
        ]}
      />
      {/* 1. Flagship Hero + Video Stage — fills viewport across screen ratios */}
      <section className="relative flex min-h-[calc(100svh-69px)] flex-col justify-center overflow-x-clip">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-center gap-[clamp(1.25rem,3.6vh,3rem)] px-4 py-[clamp(1.25rem,3.6vh,3rem)] sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-[clamp(1.25rem,3vh,2.5rem)] lg:grid-cols-12 xl:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center space-y-[clamp(0.875rem,2.2vh,1.5rem)]"
            >
              <div className="inline-flex items-center gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 w-fit shadow-sm">
                <span className="h-2 w-2 rounded-[2px] bg-[var(--brand-secondary)]" />
                <span className="font-mono text-[10.5px] sm:text-[11px] font-medium uppercase tracking-wider text-[var(--brand-primary)]">
                  DEPT. OF SYSTEMS &amp; COMPUTATIONAL BIOLOGY · UoH
                </span>
              </div>

              <h1 className="font-display text-[clamp(2rem,min(4.2vw,6.4vh),3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--text-primary)]">
                Molecular Modelling &amp;{' '}
                <RotatingHeroWord />{' '}
                Lab
              </h1>

              <p className="max-w-[540px] text-[clamp(0.92rem,min(1.25vw,2.2vh),1.0625rem)] leading-[1.62] sm:leading-[1.7] text-[#334E68] dark:text-[#A3C2DC]">
                We use computational approaches to understand silk-based smart materials, explore
                enzyme-driven conversion of plant biomass into biofuels, and investigate
                biomineralization in living systems.
              </p>

              <div className="flex flex-wrap items-center gap-5 sm:gap-6 pt-[clamp(0.125rem,0.8vh,0.5rem)]">
                <Link
                  to="/research"
                  onPointerEnter={preloadResearchPage}
                  onFocus={preloadResearchPage}
                  onClick={handleExploreResearchClick}
                  className={`group relative overflow-hidden inline-flex items-center gap-2.5 rounded-xl bg-[#0C4A6E] dark:bg-[#38BDF8] px-6 sm:px-7 py-3 sm:py-3.5 text-[14.5px] sm:text-[15px] font-semibold text-white dark:text-[#06131F] shadow-md shadow-[#0C4A6E]/20 hover:bg-[#083854] dark:hover:bg-[#7DD3FC] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.96] active:shadow-sm transition-all duration-150 select-none ${
                    exploreClickEffect
                      ? 'scale-[0.96] translate-y-0 shadow-sm ring-2 ring-[#0284C7]/55 dark:ring-[#7DD3FC]/65 ring-offset-2 ring-offset-[var(--bg-page)]'
                      : ''
                  }`}
                >
                  {exploreClickEffect && (
                    <span
                      key={exploreClickEffect.id}
                      aria-hidden="true"
                      style={{
                        left: `${exploreClickEffect.x}px`,
                        top: `${exploreClickEffect.y}px`,
                      }}
                      className="hero-cta-ripple pointer-events-none absolute h-28 w-28 rounded-full bg-white/35 dark:bg-[#06131F]/25"
                    />
                  )}
                  <span className="relative z-10">Explore Research</span>
                  <ArrowRight
                    className={`relative z-10 h-4 w-4 transition-transform duration-150 ${
                      exploreClickEffect ? 'translate-x-1' : 'group-hover:translate-x-0.5'
                    }`}
                    strokeWidth={2}
                  />
                </Link>

                <Link
                  to="/publications"
                  className="group inline-flex items-center gap-1 py-2 text-[13.5px] sm:text-sm font-medium text-[#47627A] dark:text-[#93B4CE] hover:text-[#0C4A6E] dark:hover:text-[#F0F9FF] active:scale-[0.97] transition-all duration-150"
                >
                  <span className="border-b border-transparent group-hover:border-[#0C4A6E]/35 dark:group-hover:border-[#F0F9FF]/40 pb-0.5 transition-colors duration-150">
                    Selected Publications
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-65 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-150"
                    strokeWidth={1.75}
                  />
                </Link>
              </div>

              <div className="pt-[clamp(0.5rem,1.2vh,0.75rem)] border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[var(--text-muted)]">
                <span>PI: {LAB_IDENTITY.piName} · {LAB_IDENTITY.school} · UoH</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              {isFeatureEnabled('heroVideo') ? (
                <HeroSilkVideo />
              ) : (
                <div className="relative mx-auto aspect-video max-h-[54svh] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#090D12] shadow-lg">
                  <img
                    src="/hero-silk-poster.jpg"
                    alt="Spider silk web leading to molecular structure"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </motion.div>
          </div>

          {/* Unified Compact Horizontal KPI Strip */}
          <div className="gsap-hero-metrics-grid grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {HERO_METRICS.map((metric, idx) => {
              const Icon = METRIC_ICONS[idx % METRIC_ICONS.length];
              return (
                <div
                  key={metric.label}
                  className="gsap-hero-metric bg-white dark:bg-[#0C2134] border border-[#C2E1F7] dark:border-[#183650] rounded-xl px-4 sm:px-5 py-[clamp(0.625rem,1.6vh,1rem)] shadow-sm flex items-center gap-3 sm:gap-3.5 text-left"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#E8F6FF] dark:bg-[#102A43] text-[#0C4A6E] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] truncate">
                      {metric.label}
                    </span>
                    <div className="text-base sm:text-xl font-bold font-display text-[var(--text-primary)] leading-tight mt-0.5 truncate">
                      {metric.value}
                    </div>
                    <span className="block text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {metric.detail}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Research Focus Preview (Moved directly below Statistics Cards) */}
      <section className="py-16 lg:py-20 border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/35">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-secondary)]">
                Research Domains
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                Three Core Computational Pillars
              </h2>
            </div>
            <Link
              to="/research"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
            >
              <span>All Pillars &amp; 5 Methods</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="gsap-pillars-grid grid grid-cols-1 md:grid-cols-3 gap-6">
            {RESEARCH_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="gsap-pillar-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--brand-primary)]">
                      {PILLAR_ICONS[pillar.id]}
                    </div>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {pillar.number}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handlePreviewModel(pillar.id)}
                    className="font-mono text-xs font-medium text-[var(--brand-secondary)] hover:underline"
                  >
                    Preview 3D →
                  </button>
                  <Link
                    to="/research"
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--brand-secondary)]"
                  >
                    <span>Explore Pillar</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Lab Notifications & Announcements (Live Scrolling Notice Board) */}
      {(() => {
        const visibleAnnouncements = LAB_NOTIFICATIONS;
        const tickerItems =
          visibleAnnouncements.length > 1
            ? [...visibleAnnouncements, ...visibleAnnouncements]
            : visibleAnnouncements;
        const tickerDurationSec = Math.max(18, visibleAnnouncements.length * 6);

        const renderNoticeCard = (item: (typeof visibleAnnouncements)[number], idx: number) => {
          const tagLower = item.tag.toLowerCase();
          const badgeColor =
            tagLower.includes('publication')
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : tagLower.includes('course')
                ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                : tagLower.includes('event') || tagLower.includes('workshop') || tagLower.includes('seminar')
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                  : tagLower.includes('grant') || tagLower.includes('opportunity') || tagLower.includes('award')
                    ? 'border-[var(--brand-tertiary)]/40 bg-[var(--brand-tertiary)]/10 text-[var(--brand-tertiary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-band)] text-[var(--brand-secondary)]';
          const NotifIcon =
            tagLower.includes('publication')
              ? BookOpen
              : tagLower.includes('course')
                ? GraduationCap
                : tagLower.includes('event') || tagLower.includes('workshop') || tagLower.includes('seminar')
                  ? Calendar
                  : tagLower.includes('grant') || tagLower.includes('award')
                    ? Award
                    : tagLower.includes('opportunity')
                      ? Sparkles
                      : Bell;

          return (
            <article
              key={`${item.id}-${idx}`}
              className="group relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/65 dark:bg-[#081A2B] p-4 sm:p-5 shadow-sm transition-all duration-200 hover:border-[var(--brand-secondary)] hover:bg-[var(--bg-surface)] dark:hover:bg-[#102B44] hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="text-[var(--brand-secondary)]">
                    <NotifIcon className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeColor}`}
                  >
                    {item.tag}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                  {item.expiryDate && (
                    <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px]">
                      Valid till: {item.expiryDate}
                    </span>
                  )}
                  {item.isNew && (
                    <span className="notice-new-blink inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                      <span className="relative flex h-2 w-2 items-center justify-center">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/80" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                      </span>
                      <span>NEW</span>
                    </span>
                  )}
                  {item.publishedAt ? (
                    <span>Published: {item.publishedAt}</span>
                  ) : item.dateLabel ? (
                    <span>{item.dateLabel}</span>
                  ) : null}
                </div>
              </div>

              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] dark:group-hover:text-[#7DD3FC] transition-colors leading-snug">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-relaxed">
                {item.summary}
              </p>

              {(item.documentUrl || item.externalUrl || item.to) && (
                <div className="mt-2.5 pt-2.5 border-t border-[var(--border-subtle)]/70 flex flex-wrap items-center gap-2">
                  {item.documentUrl && (
                    <a
                      href={item.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                    >
                      <FileText className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                      <span>Open File</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                    </a>
                  )}
                  {item.externalUrl && (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--brand-secondary)] hover:border-[var(--brand-secondary)] transition-colors"
                    >
                      <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                      <span>Open Link</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                    </a>
                  )}
                  {item.to && (
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                    </Link>
                  )}
                </div>
              )}
            </article>
          );
        };

        return (
          <section className="py-16 lg:py-20 border-t border-[var(--border-subtle)]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-secondary)]">
                    <Bell className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Laboratory Updates</span>
                  </span>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                    Announcements
                  </h2>
                </div>
                {visibleAnnouncements.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllAnnouncements(true)}
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    <span>View All Announcements ({visibleAnnouncements.length})</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/60 px-4 sm:px-6 py-2.5 font-mono text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                    <span
                      className={`h-2 w-2 rounded-full ${isTickerPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
                        }`}
                    />
                    <span>Live Announcements Ticker</span>
                  </span>
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => setIsTickerPaused((prev) => !prev)}
                      title={isTickerPaused ? 'Play' : 'Pause'}
                      aria-label={isTickerPaused ? 'Resume announcements scrolling' : 'Pause announcements scrolling'}
                      className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-primary)] transition-colors hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)]"
                    >
                      {isTickerPaused ? (
                        <Play className="h-3.5 w-3.5" strokeWidth={2} />
                      ) : (
                        <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </button>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute right-full top-1/2 z-30 mr-2 -translate-y-1/2 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      {isTickerPaused ? 'Resume' : 'Pause'}
                    </span>
                  </div>
                </div>

                {visibleAnnouncements.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                    No active announcements at the moment.
                  </div>
                ) : (
                  <div className="notice-ticker-viewport relative h-[380px] sm:h-[420px] overflow-hidden px-4 sm:px-6 pt-4">
                    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-[var(--bg-surface)] to-transparent" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-[var(--bg-surface)] to-transparent" />

                    <div
                      className={
                        visibleAnnouncements.length > 1
                          ? 'notice-ticker-track flex flex-col gap-4 pb-4'
                          : 'flex flex-col gap-4 pb-4'
                      }
                      style={
                        visibleAnnouncements.length > 1
                          ? ({
                            '--notice-duration': `${tickerDurationSec}s`,
                            animationPlayState: isTickerPaused ? 'paused' : undefined,
                          } as React.CSSProperties)
                          : undefined
                      }
                    >
                      {tickerItems.map((item, idx) => renderNoticeCard(item, idx))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {showAllAnnouncements && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="all-announcements-title"
                data-lenis-prevent
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-sm"
                onClick={() => setShowAllAnnouncements(false)}
              >
                <div
                  className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/60 px-6 py-4">
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--brand-secondary)]">
                        Laboratory Updates
                      </span>
                      <h3
                        id="all-announcements-title"
                        className="font-display text-lg font-bold text-[var(--text-primary)]"
                      >
                        All Announcements ({visibleAnnouncements.length})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAllAnnouncements(false)}
                      aria-label="Close announcements popup"
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      Close ✕
                    </button>
                  </div>
                  <div
                    data-lenis-prevent
                    className="overflow-y-auto overscroll-contain p-6 space-y-4"
                  >
                    {visibleAnnouncements.map((item, idx) => renderNoticeCard(item, idx))}
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })()}

      {/* 4. Recent Publications (2 Cards) */}
      <section className="py-20 lg:py-24 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-secondary)]">
                Research Output
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                Recent Publications
              </h2>
            </div>
            <Link
              to="/publications"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
            >
              <span>Browse All {PUBLICATIONS.length} Papers</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recentPubs.map((pub, idx) => (
              <div
                key={pub.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-7 sm:p-9 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                      <BookOpen className="h-4 w-4" strokeWidth={1.75} />
                      {idx === 0 ? 'Latest Publication' : 'Recent Publication'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-surface)]">
                        {pub.year}
                      </span>
                      <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--brand-tertiary)]">
                        Cited by {pub.citations}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
                    <a
                      href={pub.doiUrl || pub.scholarUrl || LAB_IDENTITY.googleScholarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-secondary)] transition-colors"
                    >
                      {pub.title}
                    </a>
                  </h3>
                  <p className="mt-3 text-sm text-[var(--text-muted)]">
                    {pub.authors.join(', ')}
                  </p>
                  <p className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                    {pub.journal}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to="/publications"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
                  >
                    <span>View All Publications</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                  <a
                    href={pub.doiUrl || pub.scholarUrl || LAB_IDENTITY.googleScholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--brand-secondary)]"
                  >
                    {!pub.doiUrl && <GoogleScholarIcon className="h-3.5 w-3.5 shrink-0" />}
                    <span>{pub.doiUrl ? 'Read Paper' : 'Google Scholar'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Principal Investigator & Group Snapshot */}
      <section className="py-20 lg:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/55">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={piPhoto}
                  alt={`${LAB_IDENTITY.piName}, ${LAB_IDENTITY.designation} at the ${LAB_IDENTITY.institution}.`}
                  width={80}
                  height={80}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover object-top border border-[var(--border-subtle)] shadow-sm shrink-0"
                />
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                    <Users className="h-4 w-4" strokeWidth={1.75} />
                    <span>Leadership &amp; Research Group</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                    {LAB_IDENTITY.piName} &amp; Doctoral Scholars
                  </h2>
                </div>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                With doctoral training at JNCASR Bangalore and postdoctoral research at Oak Ridge
                National Laboratory (ORNL) and Michigan State University (MSU),{' '}
                {LAB_IDENTITY.piName} leads an active computational research group.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/team?tab=members"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                >
                  <span>Meet the Team</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 p-6 space-y-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--brand-tertiary)]">
                Opportunities &amp; Collaboration
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Join the MMS Lab at UoH
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                We welcome inquiries from prospective Ph.D. fellows, Master&apos;s thesis students,
                and experimental collaborators.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
              >
                <span>Contact &amp; Application Guidelines</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
