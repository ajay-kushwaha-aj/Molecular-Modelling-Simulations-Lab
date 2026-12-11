import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  Award,
  Bell,
  BookOpen,
  Droplets,
  FileText,
  FlaskConical,
  Landmark,
  Leaf,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  type MoleculeType,
} from '../data/labData';
import { useCmsData } from '../context/CmsDataContext';
import { MolecularStage } from '../components/three/MolecularStage';
import { SeoHead } from '../components/common/SeoHead';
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

export const HomePage: React.FC<HomePageProps> = ({ activeModel, onSelectModel }) => {
  const {
    labIdentity: LAB_IDENTITY,
    heroMetrics: HERO_METRICS,
    announcements: LAB_NOTIFICATIONS,
    researchPillars: RESEARCH_PILLARS,
    publications: PUBLICATIONS,
    projects: FUNDED_PROJECTS,
    phdScholars: PHD_SCHOLARS,
  } = useCmsData();
  const latestPub = PUBLICATIONS[0];
  const activeGrant = FUNDED_PROJECTS[0];

  const handlePreviewModel = (model: MoleculeType) => {
    onSelectModel(model);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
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
      {/* 1. Flagship Hero + 3D Molecular Stage */}
      <section className="relative overflow-hidden min-h-[calc(100svh-68px)] flex flex-col justify-center py-4 sm:py-6 lg:py-5 xl:py-8">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-4 xl:space-y-5"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-secondary)]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--brand-primary)]">
                  DEPT. OF SYSTEMS &amp; COMPUTATIONAL BIOLOGY · UoH
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] xl:text-[52px] font-bold tracking-[-0.025em] leading-[1.06] text-[var(--text-primary)]">
                Molecular Modelling &amp;{' '}
                <span className="font-serif italic font-medium text-[var(--brand-secondary)]">
                  Simulations
                </span>{' '}
                Lab
              </h1>

              <p className="text-sm sm:text-base xl:text-[17px] text-[var(--text-muted)] leading-relaxed max-w-xl">
                Led by{' '}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {LAB_IDENTITY.piName}
                </strong>{' '}
                at the {LAB_IDENTITY.institution}, we use multiscale computational physics to design
                spider silk smart hydrogels, engineer enzyme–nanomaterial bioenergy catalysts, and
                decode natural biomineralization.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/research"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 xl:py-3 text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                >
                  <span>Explore Research</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>

                <Link
                  to="/publications"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 xl:py-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)]"
                >
                  <span>Selected Publications</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <MolecularStage activeModel={activeModel} onSelectModel={onSelectModel} />
            </motion.div>
          </div>

          {/* Key Metrics Strip (Bold Iconic Academic Strip) */}
          <div className="mt-5 lg:mt-6 xl:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {HERO_METRICS.map((metric, idx) => {
              const Icon = METRIC_ICONS[idx % METRIC_ICONS.length];
              const isAccented = idx % 2 === 1;
              return (
                <div
                  key={metric.label}
                  className={`scientific-card group rounded-2xl p-3.5 sm:p-4 xl:p-5 flex flex-col items-center text-center justify-between gap-1.5 xl:gap-2 ${
                    isAccented
                      ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] border-[var(--brand-primary)]'
                      : ''
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] ${
                      isAccented ? 'text-[var(--bg-surface)]/80' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {metric.label}
                  </span>

                  <div
                    className={`my-0.5 transition-transform duration-200 group-hover:scale-110 ${
                      isAccented ? 'text-[var(--bg-surface)]' : 'text-[var(--brand-primary)]'
                    }`}
                  >
                    <Icon className="h-6 w-6 sm:h-7 sm:w-7 xl:h-8 xl:w-8" strokeWidth={2} />
                  </div>

                  <div>
                    <div
                      className={`font-display text-lg sm:text-xl xl:text-2xl font-bold tracking-tight ${
                        isAccented ? 'text-[var(--bg-surface)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {metric.value}
                    </div>
                    <span
                      className={`mt-0.5 block text-[11px] sm:text-xs ${
                        isAccented ? 'text-[var(--bg-surface)]/80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {metric.detail}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Lab Notifications & Announcements */}
      <section className="py-16 lg:py-20 border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/45">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-secondary)]">
                <Bell className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Lab Notifications</span>
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                Latest Announcements &amp; Updates
              </h2>
            </div>
            <Link
              to="/publications"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
            >
              <span>All Publications</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LAB_NOTIFICATIONS.map((item) => {
              const badgeColor =
                item.tag === 'Grant' || item.tag === 'Opportunity'
                  ? 'border-[var(--brand-tertiary)]/40 bg-[var(--brand-tertiary)]/10 text-[var(--brand-tertiary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-band)] text-[var(--brand-secondary)]';
              const NotifIcon =
                item.tag === 'Grant'
                  ? Award
                  : item.tag === 'Opportunity'
                    ? Sparkles
                    : FileText;

              return (
                <article
                  key={item.id}
                  className="scientific-card group rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="inline-flex items-center gap-2">
                        <span className="text-[var(--brand-secondary)] transition-transform duration-200 group-hover:scale-110">
                          <NotifIcon className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeColor}`}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {item.dateLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    {item.externalUrl ? (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
                      >
                        <span>Read Paper</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                    ) : item.to ? (
                      <Link
                        to={item.to}
                        className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Link>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Research Focus Preview */}
      <section className="py-20 lg:py-24 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RESEARCH_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="scientific-card group rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--brand-primary)] transition-transform duration-200 group-hover:scale-105">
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
                    Preview 3D ↑
                  </button>
                  <Link
                    to="/research"
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--brand-secondary)]"
                  >
                    <span>Details</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Editorial Spotlight: Latest Publication & Active Grant */}
      <section className="py-20 lg:py-24 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Latest Publication Spotlight */}
            <div className="lg:col-span-7 scientific-card rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                    <BookOpen className="h-4 w-4" strokeWidth={1.75} />
                    Latest Publication
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-surface)]">
                      {latestPub.year}
                    </span>
                    <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--brand-tertiary)]">
                      Cited by {latestPub.citations}
                    </span>
                  </div>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
                  <a
                    href={latestPub.doiUrl ?? latestPub.scholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    {latestPub.title}
                  </a>
                </h3>
                <p className="mt-3 text-sm text-[var(--text-muted)]">
                  {latestPub.authors.join(', ')}
                </p>
                <p className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                  {latestPub.journal}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/publications"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
                >
                  <span>Browse All {PUBLICATIONS.length} Selected Papers</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
                <a
                  href={LAB_IDENTITY.googleScholarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--brand-secondary)]"
                >
                  <span>Google Scholar</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </div>

            {/* Active Grant Spotlight */}
            <div className="lg:col-span-5 scientific-card rounded-2xl p-7 sm:p-9 flex flex-col justify-between bg-[var(--bg-band)]/40">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-tertiary)]/40 bg-[var(--brand-tertiary)]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--brand-tertiary)]">
                    <Sparkles className="h-3 w-3" strokeWidth={2} />
                    Active CSIR Grant · {activeGrant.duration}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--text-primary)] leading-snug">
                  {activeGrant.title}
                </h3>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Sanctioned
                    </span>
                    <span className="mt-0.5 block font-mono text-xl font-bold text-[var(--brand-primary)]">
                      {activeGrant.amount}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Agency
                    </span>
                    <span className="mt-0.5 block text-sm font-medium text-[var(--text-primary)]">
                      {activeGrant.sponsor}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[var(--border-subtle)]">
                <Link
                  to="/research"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-secondary)]"
                >
                  <span>View Funded Projects &amp; Methods</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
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
                {LAB_IDENTITY.piName} leads an active computational group including Ph.D. scholars{' '}
                <strong className="text-[var(--text-primary)]">
                  {PHD_SCHOLARS.map((s) => s.name).join(' and ')}
                </strong>
                .
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/team"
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
