import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Mail,
  MapPin,
  Tag,
  UserCheck,
} from 'lucide-react';
import {
  FACULTY_PROFILE,
  PHD_SCHOLARS,
  PI_EDUCATION,
  PI_EXPERIENCE,
} from '../data/labData';
import { SeoHead } from '../components/common/SeoHead';
import { GoogleScholarIcon } from '../components/common/GoogleScholarIcon';
import piPhoto from '../assets/pi-moumita-saharay.jpg';

export const FacultyProfilePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div>
      <SeoHead
        title={`${FACULTY_PROFILE.fullName} | Molecular Modelling & Simulations Lab`}
        description={`Academic profile, biography, education, funded projects, and selected publications of ${FACULTY_PROFILE.fullName}, ${FACULTY_PROFILE.designation} at the ${FACULTY_PROFILE.school}, ${FACULTY_PROFILE.institution}.`}
        canonicalPath="/faculty/moumita-saharay"
        ogType="profile"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
              { '@type': 'ListItem', position: 2, name: 'Meet the Team', item: '/team' },
              {
                '@type': 'ListItem',
                position: 3,
                name: FACULTY_PROFILE.fullName,
                item: '/faculty/moumita-saharay',
              },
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
      {/* 1. Profile Hero Section */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/55 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 1) {
                  navigate(-1);
                } else {
                  navigate('/team');
                }
              }}
              className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[var(--text-muted)] hover:text-[var(--brand-secondary)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Back</span>
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10"
          >
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
              <img
                src={piPhoto}
                alt={`${FACULTY_PROFILE.fullName}, ${FACULTY_PROFILE.designation} at the ${FACULTY_PROFILE.institution}.`}
                width={176}
                height={176}
                decoding="async"
                className="h-36 w-36 sm:h-44 sm:w-44 rounded-2xl object-cover object-top border border-[var(--border-subtle)] shadow-sm shrink-0"
              />

              <div className="flex-1 space-y-4">
                <div>
                  <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-band)] px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                    Faculty Profile · {FACULTY_PROFILE.designation}
                  </span>
                  <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[var(--text-primary)]">
                    {FACULTY_PROFILE.fullName}
                  </h1>
                  <p className="mt-1.5 text-base font-medium text-[var(--brand-secondary)]">
                    {FACULTY_PROFILE.department}
                  </p>
                  <p className="text-sm sm:text-base text-[var(--text-muted)]">
                    {FACULTY_PROFILE.school}, {FACULTY_PROFILE.institution}
                  </p>
                </div>

                {/* Institutional Contact Strip (No personal mobile number) */}
                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[var(--text-muted)]">
                  <a
                    href={`mailto:${FACULTY_PROFILE.email}`}
                    className="inline-flex items-center gap-2 hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <span className="font-mono">{FACULTY_PROFILE.email}</span>
                  </a>

                  <span className="inline-flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                    <span className="font-mono">Office: {FACULTY_PROFILE.officeRoom}</span>
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
                    <span className="font-mono">Laboratory: {FACULTY_PROFILE.labRoom}</span>
                  </span>
                </div>

                <div className="pt-1 flex flex-wrap gap-3">
                  <a
                    href={`mailto:${FACULTY_PROFILE.email}`}
                    className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                  >
                    <Mail className="h-4 w-4" strokeWidth={1.75} />
                    <span>Institutional Email</span>
                  </a>

                  <a
                    href={FACULTY_PROFILE.googleScholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors duration-300 hover:border-transparent focus-visible:border-transparent"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: '#4285F4' }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-0 transition-all duration-300 ease-out group-hover:h-full group-focus-visible:h-full"
                    />
                    <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">
                      <GoogleScholarIcon className="h-4 w-4 shrink-0 text-[#4285F4] dark:text-[#60A5FA] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white" />
                      <span>Google Scholar Profile</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-16">
        {/* 2. Biography */}
        <section aria-labelledby="faculty-biography-heading" className="space-y-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <h2
              id="faculty-biography-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
            >
              About Dr. Moumita Saharay
            </h2>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4">
            {FACULTY_PROFILE.biography.map((paragraph, idx) => (
              <p
                key={`bio-${idx}`}
                className="text-base text-[var(--text-muted)] leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* 3. Education & Academic Qualifications + 4. Professional Experience */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Education */}
          <section aria-labelledby="faculty-education-heading" className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5">
              <GraduationCap
                className="h-5 w-5 text-[var(--brand-secondary)]"
                strokeWidth={1.75}
              />
              <h2
                id="faculty-education-heading"
                className="font-display text-2xl font-bold text-[var(--text-primary)]"
              >
                Education &amp; Qualifications
              </h2>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
              {PI_EDUCATION.map((edu) => (
                <article
                  key={edu.degree}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      {edu.degree}
                    </h3>
                    {edu.year && (
                      <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)]">
                        {edu.year}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">{edu.institution}</p>
                  {edu.thesis && (
                    <p className="mt-2 font-mono text-xs text-[var(--brand-primary)]">
                      Thesis Title: “{edu.thesis}”
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* Professional Experience Timeline */}
          <section aria-labelledby="faculty-experience-heading" className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <Briefcase className="h-5 w-5 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
              <h2
                id="faculty-experience-heading"
                className="font-display text-2xl font-bold text-[var(--text-primary)]"
              >
                Professional Experience
              </h2>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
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
          </section>
        </div>

        {/* 5. Research Overview / Research Perspective */}
        <section aria-labelledby="faculty-research-overview-heading" className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <h2
              id="faculty-research-overview-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
            >
              Research Overview
            </h2>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
            <p className="text-base text-[var(--text-muted)] leading-relaxed">
              {FACULTY_PROFILE.researchOverviewIntro}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FACULTY_PROFILE.researchAreas.map((area) => (
                <article
                  key={area.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-5 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                      {area.label}
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                      {area.title}
                    </h3>
                    <p className="mt-3 text-sm text-[var(--text-muted)] leading-relaxed">
                      {area.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              {FACULTY_PROFILE.researchOverviewClosing.map((line, idx) => (
                <p key={`closing-${idx}`} className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Research Interests */}
        <section aria-labelledby="faculty-interests-heading" className="space-y-5">
          <div className="flex items-center gap-2.5">
            <Tag className="h-5 w-5 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
            <h2
              id="faculty-interests-heading"
              className="font-display text-2xl font-bold text-[var(--text-primary)]"
            >
              Research Interests
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {FACULTY_PROFILE.researchInterests.map((interest) => (
              <span
                key={interest}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
              >
                {interest}
              </span>
            ))}
          </div>
        </section>

        {/* 7. Funded Research Projects */}
        <section aria-labelledby="faculty-projects-heading" className="space-y-5">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <h2
              id="faculty-projects-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
            >
              Funded Research Projects
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FACULTY_PROFILE.fundedProjects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)]">
                    {proj.duration}
                  </span>
                  <h3 className="mt-2 font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug">
                    {proj.title}
                  </h3>
                </div>

                <dl className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Role
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--text-primary)]">{proj.role}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {proj.agencyLabel}
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--text-primary)]">{proj.agency}</dd>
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

        {/* 8. Selected Publications */}
        <section aria-labelledby="faculty-publications-heading" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
              <h2
                id="faculty-publications-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
              >
                Selected Publications
              </h2>
            </div>
            <Link
              to="/publications"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
            >
              <GoogleScholarIcon className="h-3.5 w-3.5 shrink-0" />
              <span>View Full Google Scholar Archive →</span>
            </Link>
          </div>

          <div className="space-y-4">
            {FACULTY_PROFILE.selectedPublications.map((pub) => (
              <article
                key={pub.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-5 sm:p-6 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-md bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-surface)]">
                    {pub.year}
                  </span>
                  {pub.doiUrl && (
                    <a
                      href={pub.doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--brand-secondary)] hover:underline"
                    >
                      <span>DOI</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                  )}
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                  {pub.doiUrl ? (
                    <a
                      href={pub.doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-secondary)] transition-colors"
                    >
                      {pub.title}
                    </a>
                  ) : (
                    pub.title
                  )}
                </h3>

                <p className="text-sm text-[var(--text-muted)]">{pub.authors}</p>
                <p className="font-mono text-xs text-[var(--text-primary)]">{pub.journal}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 9. Current PhD Scholars */}
        <section aria-labelledby="faculty-scholars-heading" className="space-y-5">
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-5 w-5 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
            <h2
              id="faculty-scholars-heading"
              className="font-display text-2xl font-bold text-[var(--text-primary)]"
            >
              Current Ph.D. Scholars
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PHD_SCHOLARS.map((scholar) => (
              <article
                key={scholar.name}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-6 flex items-start gap-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--brand-primary)]">
                  <UserCheck className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--brand-tertiary)]">
                    {scholar.role}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                    {scholar.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-relaxed">
                    {scholar.topic}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 10. Contact and Academic Profiles */}
        <section aria-labelledby="faculty-contact-heading" className="space-y-5">
          <h2
            id="faculty-contact-heading"
            className="font-display text-2xl font-bold text-[var(--text-primary)]"
          >
            Contact &amp; Academic Profiles
          </h2>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <Mail className="h-3.5 w-3.5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                Institutional Email
              </span>
              <a
                href={`mailto:${FACULTY_PROFILE.email}`}
                className="block font-mono text-xs sm:text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-secondary)] break-all"
              >
                {FACULTY_PROFILE.email}
              </a>
            </div>

            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <Building2 className="h-3.5 w-3.5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                Office
              </span>
              <p className="font-mono text-sm font-medium text-[var(--text-primary)]">
                {FACULTY_PROFILE.officeRoom}
              </p>
            </div>

            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--brand-tertiary)]" strokeWidth={1.75} />
                Laboratory
              </span>
              <p className="font-mono text-sm font-medium text-[var(--text-primary)]">
                {FACULTY_PROFILE.labRoom}
              </p>
            </div>

            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <GraduationCap className="h-3.5 w-3.5 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                Academic Profile
              </span>
              <a
                href={FACULTY_PROFILE.googleScholarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-[var(--brand-secondary)] hover:underline"
              >
                <GoogleScholarIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Google Scholar</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
