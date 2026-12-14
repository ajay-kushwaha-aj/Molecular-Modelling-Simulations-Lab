import React, { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Compass,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  FACULTY_PROFILE,
  PI_EDUCATION,
  PI_EXPERIENCE,
  type Scholar,
} from '../data/labData';
import { useCmsData } from '../context/CmsDataContext';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { SocialLinks } from '../components/common/SocialLinks';
import piPhoto from '../assets/pi-moumita-saharay.jpg';

type TeamTab = 'leader' | 'members';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function getAcademicLinkMeta(label: string): {
  brandColor: string;
  icon: React.ReactNode;
} {
  const normalized = label.toLowerCase();
  if (normalized.includes('linkedin')) {
    return {
      brandColor: '#0A66C2',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    };
  }
  if (normalized.includes('scholar')) {
    return {
      brandColor: '#4285F4',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z" />
        </svg>
      ),
    };
  }
  return {
    brandColor: '#0F766E',
    icon: <ArrowUpRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
  };
}

export const TeamPage: React.FC = () => {
  const {
    labIdentity: LAB_IDENTITY,
    scholarMetrics: SCHOLAR_METRICS,
    phdScholars: PHD_SCHOLARS,
    alumni: ALUMNI_MEMBERS,
  } = useCmsData();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: TeamTab = searchParams.get('tab') === 'members' ? 'members' : 'leader';
  const memberId = searchParams.get('member');
  const selectedMember = memberId
    ? PHD_SCHOLARS.find((s) => s.id === memberId) ??
      (() => {
        const alum = ALUMNI_MEMBERS.find((a) => a.id === memberId);
        if (!alum) return null;
        return {
          id: alum.id || alum.name.toLowerCase().replace(/\s+/g, '-'),
          name: alum.name,
          role: alum.role || alum.degree,
          topic: alum.topic || alum.degree,
          researchSummary: alum.researchSummary,
          photoUrl: alum.photoUrl,
          email: alum.email,
          department: alum.department,
          institution: alum.institution || alum.currentAffiliation,
          officeRoom: alum.period,
          labRoom: alum.labRoom,
          shortBio: alum.shortBio,
          researchInterests: alum.researchInterests,
          education: alum.education,
          academicLinks: alum.academicLinks,
        } satisfies Scholar;
      })()
    : null;
  const setSelectedMember = (scholar: Scholar | null) => {
    const next = new URLSearchParams(searchParams);
    if (scholar) {
      next.set('tab', 'members');
      next.set('member', scholar.id);
    } else {
      next.delete('member');
    }
    setSearchParams(next);
  };
  const prefersReducedMotion = useReducedMotion();
  const timelineRef = useRef<HTMLOListElement | null>(null);
  const { scrollYProgress: timelineScrollProgress } = useScroll({
    target: timelineRef,
    offset: ['start 85%', 'end 60%'],
  });
  const smoothTimelineProgress = useSpring(timelineScrollProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const handleTabChange = (tab: TeamTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'leader') {
      next.delete('tab');
    } else {
      next.set('tab', 'members');
    }
    next.delete('member');
    setSearchParams(next);
  };

  return (
    <div>
      <SeoHead
        title="Faculty & Research Team | Molecular Modelling & Simulations Lab"
        description="Meet Principal Investigator Dr. Moumita Saharay, current Ph.D. scholars, and alumni of the Molecular Modelling & Simulations Lab at the University of Hyderabad."
        canonicalPath="/team"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
              { '@type': 'ListItem', position: 2, name: 'Meet the Team', item: '/team' },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: FACULTY_PROFILE.fullName,
            jobTitle: FACULTY_PROFILE.designation,
            email: FACULTY_PROFILE.email,
            affiliation: {
              '@type': 'CollegeOrUniversity',
              name: FACULTY_PROFILE.institution,
            },
            sameAs: FACULTY_PROFILE.googleScholarUrl,
          },
        ]}
      />
      <PageHeader
        eyebrow="Meet the Team"
        badge="University of Hyderabad"
        title="Principal Investigator & Research Group"
        subtitle="Explore our Group Leader profile, current Ph.D. scholars, and Lab Alumni at the Molecular Modelling & Simulations Lab."
      />

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Sub-Tabs Switcher: Group Leader | Team Members */}
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Meet the Team Sections"
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  handleTabChange(activeTab === 'leader' ? 'members' : 'leader');
                }
              }}
              className="inline-flex items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)] p-1.5 gap-1"
            >
              {(
                [
                  { id: 'leader', label: 'Group Leader' },
                  { id: 'members', label: 'Team Members' },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                      isActive
                        ? 'text-[var(--brand-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="team-subtab-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'leader' ? (
              <motion.div
                key="leader-panel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-10"
              >
                {/* Principal Investigator Profile Overview */}
                <div className="scientific-card rounded-2xl p-6 sm:p-10">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                    <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                      <div className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                          <img
                            src={piPhoto}
                            alt={`${LAB_IDENTITY.piName}, ${LAB_IDENTITY.designation} at the ${LAB_IDENTITY.institution}.`}
                            width={128}
                            height={128}
                            decoding="async"
                            className="h-28 w-28 sm:h-32 sm:w-32 rounded-2xl object-cover object-top border border-[var(--border-subtle)] shadow-sm shrink-0"
                          />
                          <div>
                            <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-band)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--brand-primary)]">
                              Principal Investigator · {LAB_IDENTITY.designation}
                            </span>
                            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                              {LAB_IDENTITY.piName}
                            </h2>
                            <p className="mt-1 text-sm text-[var(--text-muted)]">
                              {LAB_IDENTITY.department}, {LAB_IDENTITY.school},{' '}
                              {LAB_IDENTITY.institution}
                            </p>
                          </div>
                        </div>

                        <p className="text-base text-[var(--text-muted)] leading-relaxed">
                          Dr. Moumita Saharay leads the Molecular Modelling &amp; Simulations Lab at
                          the University of Hyderabad. Trained as a computational physicist at
                          JNCASR Bangalore, with postdoctoral research at Oak Ridge National
                          Laboratory (ORNL) and Michigan State University (MSU), her group applies
                          multiscale molecular simulations to spider silk hydrogels, enzymatic
                          biomass conversion, and biomineralization.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {FACULTY_PROFILE.researchInterests.map((interest) => (
                          <span
                            key={interest}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1 font-mono text-[11px] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--brand-secondary)]/60"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 h-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/55 p-6 flex flex-col justify-between gap-5">
                      <div className="space-y-4">
                        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          Academic Coordinates
                        </h3>
                        <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
                          <li className="flex items-start gap-2.5">
                            <MapPin
                              className="h-4 w-4 text-[var(--brand-secondary)] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                            />
                            <div className="space-y-1">
                              <div>
                                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)] font-semibold">
                                  Office:
                                </span>{' '}
                                <span>{FACULTY_PROFILE.officeRoom}</span>
                              </div>
                              <div>
                                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)] font-semibold">
                                  Laboratory:
                                </span>{' '}
                                <span>{FACULTY_PROFILE.labRoom}</span>
                              </div>
                              <div className="text-xs text-[var(--text-muted)] pt-0.5">
                                {LAB_IDENTITY.school}, {LAB_IDENTITY.institution}
                              </div>
                            </div>
                          </li>
                          <li>
                            <a
                              href={`mailto:${LAB_IDENTITY.email}`}
                              className="inline-flex items-center gap-2.5 hover:text-[var(--brand-secondary)] transition-colors"
                            >
                              <Mail
                                className="h-4 w-4 text-[var(--brand-secondary)] shrink-0"
                                strokeWidth={1.75}
                              />
                              <span className="font-mono text-xs sm:text-sm">
                                {LAB_IDENTITY.email}
                              </span>
                            </a>
                          </li>
                          {LAB_IDENTITY.phone && (
                            <li>
                              <a
                                href={`tel:${LAB_IDENTITY.phone.replace(/\s+/g, '')}`}
                                className="inline-flex items-center gap-2.5 hover:text-[var(--brand-secondary)] transition-colors"
                              >
                                <Phone
                                  className="h-4 w-4 text-[var(--brand-secondary)] shrink-0"
                                  strokeWidth={1.75}
                                />
                                <span className="font-mono text-xs sm:text-sm">
                                  {LAB_IDENTITY.phone}
                                </span>
                              </a>
                            </li>
                          )}
                        </ul>
                      </div>

                      {/* Research Impact Snapshot */}
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { label: 'Publications', value: SCHOLAR_METRICS.totalPublications },
                          { label: 'Citations', value: SCHOLAR_METRICS.citationsAll },
                          { label: 'h-index', value: SCHOLAR_METRICS.hIndexAll },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-3 py-2.5 text-center"
                          >
                            <div className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">
                              {stat.value}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              {stat.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-[var(--border-subtle)]">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                            Academic Profiles
                          </span>
                          <SocialLinks />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Education & Career Timeline */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 scientific-card rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-2.5 mb-6">
                      <GraduationCap
                        className="h-5 w-5 text-[var(--brand-secondary)]"
                        strokeWidth={1.75}
                      />
                      <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        Education &amp; Training
                      </h2>
                    </div>

                    <div className="space-y-4">
                      {PI_EDUCATION.map((edu, index) => (
                        <motion.div
                          key={edu.degree}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{
                            duration: 0.4,
                            delay: prefersReducedMotion ? 0 : index * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-4 transition-all duration-300 hover:border-[var(--brand-secondary)]/45 hover:bg-[var(--bg-surface)] hover:shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                              {edu.degree}
                            </span>
                            {edu.year && (
                              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                                {edu.year}
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)]">
                            {edu.institution}
                          </p>
                          {edu.thesis && (
                            <p className="mt-2 font-mono text-[11px] text-[var(--brand-primary)]">
                              Thesis: “{edu.thesis}”
                            </p>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-7 scientific-card rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-2.5 mb-6">
                      <Briefcase
                        className="h-5 w-5 text-[var(--brand-tertiary)]"
                        strokeWidth={1.75}
                      />
                      <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        Career Timeline (2007–Present)
                      </h2>
                    </div>

                    <ol ref={timelineRef} className="relative ml-2.5 space-y-5">
                      {/* Static background rail */}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[var(--border-subtle)]"
                      />
                      {/* Scroll-driven animated gradient progress rail */}
                      <motion.span
                        aria-hidden="true"
                        style={
                          prefersReducedMotion
                            ? undefined
                            : { scaleY: smoothTimelineProgress, originY: 0 }
                        }
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-gradient-to-b from-[var(--brand-tertiary)] via-[var(--brand-secondary)] to-[var(--brand-primary)]"
                      />

                      {PI_EXPERIENCE.map((item, index) => (
                        <motion.li
                          key={`${item.period}-${item.role}`}
                          initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.45,
                            delay: prefersReducedMotion ? 0 : index * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="group relative pl-7"
                        >
                          {/* Animated milestone node */}
                          <motion.span
                            initial={prefersReducedMotion ? false : { scale: 0 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              type: 'spring',
                              stiffness: 360,
                              damping: 22,
                              delay: prefersReducedMotion ? 0 : index * 0.08 + 0.08,
                            }}
                            className={`absolute -left-[5px] top-5 h-3 w-3 rounded-full border-2 transition-transform duration-300 group-hover:scale-125 ${
                              item.current
                                ? 'bg-[var(--brand-tertiary)] border-[var(--bg-surface)] ring-4 ring-[var(--brand-tertiary)]/25'
                                : 'bg-[var(--bg-surface)] border-[var(--brand-secondary)] group-hover:bg-[var(--brand-secondary)]'
                            }`}
                          />

                          <div
                            className={`rounded-xl border p-4 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md ${
                              item.current
                                ? 'border-[var(--brand-tertiary)]/40 bg-[var(--bg-surface)] shadow-sm'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-page)]/60 group-hover:border-[var(--brand-secondary)]/45 group-hover:bg-[var(--bg-surface)]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--brand-secondary)]">
                                {item.period}
                              </span>
                              {item.current && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-tertiary)]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-tertiary)]">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-tertiary)] animate-pulse" />
                                  Current Role
                                </span>
                              )}
                            </div>

                            <h3 className="mt-2 font-display text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-secondary)] transition-colors">
                              {item.role}
                            </h3>
                            <p className="mt-1 text-sm text-[var(--text-muted)] leading-relaxed">
                              {item.institution}
                            </p>
                          </div>
                        </motion.li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* Research Overview */}
                <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6 transition-colors duration-200 hover:border-[var(--brand-secondary)]/45">
                  <div className="flex items-center gap-2.5">
                    <Compass className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      Research Overview
                    </h2>
                  </div>

                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    {FACULTY_PROFILE.researchOverviewIntro}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {FACULTY_PROFILE.researchAreas.map((area) => (
                      <article
                        key={area.label}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 transition-colors duration-200 hover:border-[var(--brand-secondary)]/55 hover:bg-[var(--bg-page)]"
                      >
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                          {area.label}
                        </span>
                        <h3 className="mt-1.5 font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                          {area.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                          {area.description}
                        </p>
                      </article>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                    {FACULTY_PROFILE.researchOverviewClosing.map((line, idx) => (
                      <p
                        key={`pi-closing-${idx}`}
                        className="text-sm text-[var(--text-muted)] leading-relaxed"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </section>

                {/* Funded Research Projects */}
                <section className="space-y-5">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      Funded Research Projects
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {FACULTY_PROFILE.fundedProjects.map((proj) => (
                      <article
                        key={proj.id}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200 hover:border-[var(--brand-secondary)]/55"
                      >
                        <div>
                          <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)]">
                            {proj.duration}
                          </span>
                          <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                            {proj.title}
                          </h3>
                        </div>

                        <dl className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Role
                            </dt>
                            <dd className="mt-1 font-medium text-[var(--text-primary)]">
                              {proj.role}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              {proj.agencyLabel}
                            </dt>
                            <dd className="mt-1 font-medium text-[var(--text-primary)]">
                              {proj.agency}
                            </dd>
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Funding Amount
                            </dt>
                            <dd className="mt-1 font-mono font-bold text-[var(--brand-primary)]">
                              {proj.amount}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </section>
              </motion.div>
            ) : selectedMember ? (
              /* Detailed Team Member Profile View */
              <motion.div
                key={`member-detail-${selectedMember.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--brand-secondary)] transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Back to Team Members</span>
                </button>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-[var(--border-subtle)]">
                    {selectedMember.photoUrl ? (
                      <img
                        src={selectedMember.photoUrl}
                        alt={`${selectedMember.name}, ${selectedMember.role} at the ${LAB_IDENTITY.labName}.`}
                        width={112}
                        height={112}
                        loading="lazy"
                        decoding="async"
                        className="h-28 w-28 rounded-2xl object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                    ) : (
                      <div
                        className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)] font-display text-2xl font-bold text-[var(--brand-primary)]"
                        aria-label={`${selectedMember.name} profile placeholder`}
                      >
                        {getInitials(selectedMember.name)}
                      </div>
                    )}

                    <div className="space-y-2">
                      <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-band)] px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-tertiary)]">
                        {selectedMember.role}
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                        {selectedMember.name}
                      </h2>
                      <p className="text-sm text-[var(--text-muted)]">
                        {selectedMember.department || LAB_IDENTITY.labName} ·{' '}
                        {selectedMember.institution || LAB_IDENTITY.institution}
                      </p>
                      {(selectedMember.officeRoom || selectedMember.labRoom) && (
                        <p className="font-mono text-xs text-[var(--text-muted)]">
                          {[
                            selectedMember.officeRoom ? `Office: ${selectedMember.officeRoom}` : '',
                            selectedMember.labRoom ? `Lab: ${selectedMember.labRoom}` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Research Topic */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                      <BookOpen className="h-4 w-4" strokeWidth={1.75} />
                      <span>Current Research Topic</span>
                    </div>
                    <p className="text-base text-[var(--text-primary)] leading-relaxed">
                      {selectedMember.topic}
                    </p>
                    {selectedMember.researchSummary && (
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        {selectedMember.researchSummary}
                      </p>
                    )}
                  </div>

                  {/* Structured Optional Fields (Clean Placeholders until verified) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                        <Users className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                        <span>Short Biography</span>
                      </div>
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        {selectedMember.shortBio ??
                          'Profile biography pending verification from the scholar.'}
                      </p>
                      {selectedMember.education && selectedMember.education.length > 0 && (
                        <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] space-y-2">
                          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                            <GraduationCap className="h-4 w-4 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
                            <span>Education</span>
                          </div>
                          <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
                            {selectedMember.education.map((edu, i) => (
                              <li key={i} className="leading-relaxed">
                                {typeof edu === 'string'
                                  ? edu
                                  : [edu.degree, edu.institution, edu.year ? `(${edu.year})` : '']
                                      .filter(Boolean)
                                      .join(' · ')}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 space-y-2">
                        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          <Tag className="h-4 w-4 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
                          <span>Research Interests</span>
                        </div>
                        {selectedMember.researchInterests &&
                        selectedMember.researchInterests.length > 0 ? (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {selectedMember.researchInterests.map((item) => (
                              <span
                                key={item}
                                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-[var(--text-muted)]">
                            Research interest tags pending verification.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-stretch gap-4">
                        <div className="flex-1 min-w-[220px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 px-4 py-3.5 space-y-1.5">
                          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                            <Mail className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                            <span>Institutional Email</span>
                          </div>
                          {selectedMember.email ? (
                            <a
                              href={`mailto:${selectedMember.email}`}
                              className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm text-[var(--brand-secondary)] hover:underline break-all"
                            >
                              <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                              <span>{selectedMember.email}</span>
                            </a>
                          ) : (
                            <p className="text-xs text-[var(--text-muted)]">
                              Institutional email not yet published.
                            </p>
                          )}
                        </div>

                        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 px-4 py-3.5 space-y-1.5">
                          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                            <ArrowUpRight
                              className="h-4 w-4 text-[var(--brand-secondary)]"
                              strokeWidth={1.75}
                            />
                            <span>Profiles</span>
                          </div>
                          {selectedMember.academicLinks && selectedMember.academicLinks.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-2.5">
                              {selectedMember.academicLinks.map((link) => {
                                const { brandColor, icon } = getAcademicLinkMeta(link.label);
                                return (
                                  <a
                                    key={link.label}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={link.label}
                                    title={link.label}
                                    className="group relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors duration-300 hover:border-transparent focus-visible:border-transparent"
                                  >
                                    <span
                                      aria-hidden="true"
                                      style={{ backgroundColor: brandColor }}
                                      className="absolute inset-x-0 bottom-0 h-0 transition-all duration-300 ease-out group-hover:h-full group-focus-visible:h-full"
                                    />
                                    <span className="relative z-10 transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">
                                      {icon}
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-[var(--text-muted)]">
                              Links pending verification.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Research Overview */}
                <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6 transition-colors duration-200 hover:border-[var(--brand-secondary)]/45">
                  <div className="flex items-center gap-2.5">
                    <Compass className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      Research Overview
                    </h2>
                  </div>

                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    {FACULTY_PROFILE.researchOverviewIntro}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {FACULTY_PROFILE.researchAreas.map((area) => (
                      <article
                        key={area.label}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 transition-colors duration-200 hover:border-[var(--brand-secondary)]/55 hover:bg-[var(--bg-page)]"
                      >
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                          {area.label}
                        </span>
                        <h3 className="mt-1.5 font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                          {area.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                          {area.description}
                        </p>
                      </article>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                    {FACULTY_PROFILE.researchOverviewClosing.map((line, idx) => (
                      <p
                        key={`pi-closing-${idx}`}
                        className="text-sm text-[var(--text-muted)] leading-relaxed"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </section>

                {/* Funded Research Projects */}
                <section className="space-y-5">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      Funded Research Projects
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {FACULTY_PROFILE.fundedProjects.map((proj) => (
                      <article
                        key={proj.id}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200 hover:border-[var(--brand-secondary)]/55"
                      >
                        <div>
                          <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)]">
                            {proj.duration}
                          </span>
                          <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                            {proj.title}
                          </h3>
                        </div>

                        <dl className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Role
                            </dt>
                            <dd className="mt-1 font-medium text-[var(--text-primary)]">
                              {proj.role}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              {proj.agencyLabel}
                            </dt>
                            <dd className="mt-1 font-medium text-[var(--text-primary)]">
                              {proj.agency}
                            </dd>
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Funding Amount
                            </dt>
                            <dd className="mt-1 font-mono font-bold text-[var(--brand-primary)]">
                              {proj.amount}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </section>
              </motion.div>
            ) : (
              /* Team Members Grid + Optional Alumni Section */
              <motion.div
                key="members-panel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-12"
              >
                {/* Current Ph.D. Scholars */}
                <div>
                  <div className="flex items-center gap-2 mb-5">
                    <Users className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Current Researchers &amp; Scholars
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {PHD_SCHOLARS.map((scholar) => (
                      <article
                        key={scholar.id}
                        onClick={() => setSelectedMember(scholar)}
                        className="scientific-card group cursor-pointer rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
                      >
                        <div className="flex items-start gap-4">
                          {scholar.photoUrl ? (
                            <img
                              src={scholar.photoUrl}
                              alt={`${scholar.name}, ${scholar.role} at the ${LAB_IDENTITY.labName}.`}
                              width={56}
                              height={56}
                              loading="lazy"
                              decoding="async"
                              className="h-14 w-14 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] font-display text-base font-bold text-[var(--brand-primary)]">
                              {getInitials(scholar.name)}
                            </div>
                          )}

                          <div>
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--brand-tertiary)]">
                              {scholar.role}
                            </span>
                            <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-secondary)] transition-colors">
                              {scholar.name}
                            </h3>
                            <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
                              {scholar.topic}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                            <UserCheck className="h-3.5 w-3.5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                            <span>School of Life Sciences · UoH</span>
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMember(scholar);
                            }}
                            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-secondary)]"
                          >
                            <span>View Profile</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Alumni Section */}
                <div>
                  <div className="flex items-center gap-2 mb-5">
                    <Award className="h-4 w-4 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
                    <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Lab Alumni
                    </h2>
                  </div>

                  {ALUMNI_MEMBERS.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {ALUMNI_MEMBERS.map((alum) => {
                        const alumId = alum.id || alum.name.toLowerCase().replace(/\s+/g, '-');
                        const alumAsScholar: Scholar = {
                          id: alumId,
                          name: alum.name,
                          role: alum.role || alum.degree,
                          topic: alum.topic || alum.degree,
                          researchSummary: alum.researchSummary,
                          photoUrl: alum.photoUrl,
                          email: alum.email,
                          department: alum.department,
                          institution: alum.institution || alum.currentAffiliation,
                          officeRoom: alum.period,
                          labRoom: alum.labRoom,
                          shortBio: alum.shortBio,
                          researchInterests: alum.researchInterests,
                          education: alum.education,
                          academicLinks: alum.academicLinks,
                        };
                        return (
                          <article
                            key={`${alum.name}-${alum.period}`}
                            onClick={() => setSelectedMember(alumAsScholar)}
                            className="scientific-card group cursor-pointer rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5"
                          >
                            <div className="flex items-start gap-4">
                              {alum.photoUrl ? (
                                <img
                                  src={alum.photoUrl}
                                  alt={`${alum.name}, ${alum.degree}`}
                                  width={56}
                                  height={56}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-14 w-14 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
                                />
                              ) : (
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] font-display text-base font-bold text-[var(--brand-primary)]">
                                  {getInitials(alum.name)}
                                </div>
                              )}

                              <div className="min-w-0">
                                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--brand-secondary)]">
                                  {alum.period}
                                </span>
                                <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-secondary)] transition-colors">
                                  {alum.name}
                                </h3>
                                <p className="mt-1 text-xs font-medium text-[var(--brand-tertiary)]">
                                  {alum.degree}
                                </p>
                                {alum.topic && (
                                  <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed line-clamp-2">
                                    {alum.topic}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                                {alum.currentAffiliation || 'MMS Lab · UoH'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedMember(alumAsScholar);
                                }}
                                className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-secondary)]"
                              >
                                <span>View Profile</span>
                                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Join Our Group Callout */}
                <div className="scientific-card rounded-2xl bg-[var(--bg-band)]/60 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-secondary)]">
                      <Sparkles className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        Prospective Ph.D. &amp; Master&apos;s Researchers
                      </h3>
                      <p className="mt-1 text-sm text-[var(--text-muted)]">
                        Motivated candidates interested in molecular dynamics, enhanced sampling, or
                        computational biomaterials are encouraged to reach out.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/contact"
                    className="tactile-btn shrink-0 inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
                  >
                    <span>View Opportunities</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
