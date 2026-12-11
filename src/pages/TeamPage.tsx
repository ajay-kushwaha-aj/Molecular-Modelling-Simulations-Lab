import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Mail,
  MapPin,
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

export const TeamPage: React.FC = () => {
  const {
    labIdentity: LAB_IDENTITY,
    phdScholars: PHD_SCHOLARS,
    alumni: ALUMNI_MEMBERS,
  } = useCmsData();
  const [activeTab, setActiveTab] = useState<TeamTab>('leader');
  const [selectedMember, setSelectedMember] = useState<Scholar | null>(null);

  const handleTabChange = (tab: TeamTab) => {
    setActiveTab(tab);
    setSelectedMember(null);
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
                            <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-band)] px-3 py-0.5 font-mono text-[11px] font-medium text-[var(--brand-primary)]">
                              Principal Investigator · {LAB_IDENTITY.designation}
                            </span>
                            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                              <Link
                                to="/faculty/moumita-saharay"
                                className="hover:text-[var(--brand-secondary)] transition-colors"
                              >
                                {LAB_IDENTITY.piName}
                              </Link>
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
                        {FACULTY_PROFILE.researchInterests.slice(0, 6).map((interest) => (
                          <span
                            key={interest}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1 font-mono text-[11px] text-[var(--text-primary)]"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 h-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/55 p-6 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          Academic Coordinates
                        </h3>
                        <ul className="space-y-3 text-sm text-[var(--text-muted)]">
                          <li className="flex items-start gap-2.5">
                            <MapPin
                              className="h-4 w-4 text-[var(--brand-secondary)] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                            />
                            <span>
                              Office: {FACULTY_PROFILE.officeRoom}, Laboratory:{' '}
                              {FACULTY_PROFILE.labRoom}, {LAB_IDENTITY.school},{' '}
                              {LAB_IDENTITY.institution}
                            </span>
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
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                        <div className="flex flex-wrap gap-2.5">
                          <Link
                            to="/faculty/moumita-saharay"
                            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                          >
                            <span>View Complete Faculty Profile</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Link>
                          <a
                            href={LAB_IDENTITY.googleScholarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
                          >
                            <span>Google Scholar</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </a>
                        </div>
                        <SocialLinks />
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
                      {PI_EDUCATION.map((edu) => (
                        <div
                          key={edu.degree}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                              {edu.degree}
                            </span>
                            {edu.year && (
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                {edu.year}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">
                            {edu.institution}
                          </p>
                          {edu.thesis && (
                            <p className="mt-2 font-mono text-[11px] text-[var(--brand-primary)]">
                              Thesis: “{edu.thesis}”
                            </p>
                          )}
                        </div>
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

                    <ol className="relative border-l border-[var(--border-subtle)] ml-2 space-y-6">
                      {PI_EXPERIENCE.map((item) => (
                        <li key={`${item.period}-${item.role}`} className="pl-6 relative">
                          <span
                            className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 ${
                              item.current
                                ? 'bg-[var(--brand-tertiary)] border-[var(--bg-surface)] ring-2 ring-[var(--brand-tertiary)]/30'
                                : 'bg-[var(--bg-surface)] border-[var(--brand-secondary)]'
                            }`}
                          />
                          <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)]">
                            {item.period}
                          </span>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[var(--text-primary)]">
                            {item.role}
                          </h3>
                          <p className="mt-0.5 text-sm text-[var(--text-muted)] leading-relaxed">
                            {item.institution}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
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
                        {LAB_IDENTITY.labName} · {LAB_IDENTITY.institution}
                      </p>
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
                  </div>

                  {/* Structured Optional Fields (Clean Placeholders until verified) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                        <Users className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                        <span>Short Biography</span>
                      </div>
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        {selectedMember.shortBio ??
                          'Profile biography pending verification from the scholar.'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                        <Mail className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                        <span>Institutional Email</span>
                      </div>
                      {selectedMember.email ? (
                        <a
                          href={`mailto:${selectedMember.email}`}
                          className="font-mono text-sm text-[var(--brand-secondary)] hover:underline"
                        >
                          {selectedMember.email}
                        </a>
                      ) : (
                        <p className="text-sm text-[var(--text-muted)]">
                          Institutional email not yet published.
                        </p>
                      )}
                    </div>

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

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                        <ArrowUpRight
                          className="h-4 w-4 text-[var(--brand-secondary)]"
                          strokeWidth={1.75}
                        />
                        <span>Academic Profile Links</span>
                      </div>
                      {selectedMember.academicLinks && selectedMember.academicLinks.length > 0 ? (
                        <div className="flex flex-wrap gap-3 pt-1">
                          {selectedMember.academicLinks.map((link) => (
                            <a
                              key={link.label}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
                            >
                              <span>{link.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </a>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-[var(--text-muted)]">
                          Academic profile links pending verification.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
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
                      Current Ph.D. Scholars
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

                  {ALUMNI_MEMBERS.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {ALUMNI_MEMBERS.map((alum) => (
                        <article
                          key={`${alum.name}-${alum.period}`}
                          className="scientific-card rounded-2xl p-6"
                        >
                          <span className="font-mono text-[11px] text-[var(--brand-secondary)]">
                            {alum.period}
                          </span>
                          <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                            {alum.name}
                          </h3>
                          <p className="mt-1 text-sm text-[var(--text-muted)]">{alum.degree}</p>
                          {alum.currentAffiliation && (
                            <p className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                              {alum.currentAffiliation}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="scientific-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                      <div className="space-y-1.5 max-w-2xl">
                        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                          MMS Lab Alumni Directory
                        </h3>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                          Verified alumni profiles (doctoral, Master&apos;s, and project researchers)
                          will be listed here as information becomes available. Former group members
                          may share their current affiliation with{' '}
                          <a
                            href={`mailto:${LAB_IDENTITY.email}`}
                            className="font-mono text-[var(--brand-secondary)] hover:underline"
                          >
                            {LAB_IDENTITY.email}
                          </a>
                          .
                        </p>
                      </div>

                      <a
                        href={LAB_IDENTITY.googleScholarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tactile-btn shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 font-mono text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
                      >
                        <span>Co-authored Works</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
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
