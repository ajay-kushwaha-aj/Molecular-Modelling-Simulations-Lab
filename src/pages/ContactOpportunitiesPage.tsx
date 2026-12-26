import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Check,
  Compass,
  Copy,
  FlaskConical,
  GraduationCap,
  Handshake,
  Info,
  Mail,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import { LAB_IDENTITY } from '../data/labData';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { SocialLinks } from '../components/common/SocialLinks';
import { useToast } from '../context/ToastContext';

const OPPORTUNITY_TRACKS = [
  {
    icon: GraduationCap,
    status: 'Enquiries Welcome',
    title: 'Ph.D. Research',
    description:
      'Prospective doctoral researchers interested in spider silk smart materials, microbial enzyme–nanomaterial biofuel systems, or biomimetic biomineralization are welcome to send an initial research enquiry.',
  },
  {
    icon: Compass,
    status: 'Enquiries Welcome',
    title: "Master's Dissertation & Project Training",
    description:
      "M.Sc. and Master's students interested in molecular modelling, biomolecular interactions, or computational simulations for dissertation or project training may enquire with their academic background.",
  },
  {
    icon: Handshake,
    status: 'Enquiries Welcome',
    title: 'Academic and Research Collaborations',
    description:
      'We welcome collaborative enquiries from experimental and computational research groups working in biomaterials, enzymology, biophysics, and sustainable energy.',
  },
];

const ENQUIRY_POSITIONS = [
  'Prospective Ph.D. Researcher',
  "Master's Dissertation / Project Student",
  'Postdoctoral / Visiting Researcher',
  'Academic / Research Collaborator',
];

const RESEARCH_TOPICS = [
  'Smart Materials – Spider Silk Hydrogels',
  'Biofuel Production from Plant Biomass',
  'Biomimetic Materials and Biomineralization',
  'Biophysics & Molecular Interactions',
  'General Laboratory Enquiry',
];

export const ContactOpportunitiesPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [position, setPosition] = useState('');
  const [interest, setInterest] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedEnquiry, setCopiedEnquiry] = useState(false);
  const [preparedEnquiry, setPreparedEnquiry] = useState<{
    to: string;
    subject: string;
    body: string;
  } | null>(null);

  useEffect(() => {
    if (!preparedEnquiry) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreparedEnquiry(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [preparedEnquiry]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(LAB_IDENTITY.email);
      setCopiedEmail(true);
      showToast({ message: 'Laboratory email copied to clipboard.', variant: 'success' });
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast({ message: 'Could not copy email. Please select it manually.', variant: 'error' });
    }
  };

  const handleCopyPreparedEnquiry = async () => {
    if (!preparedEnquiry) return;
    const formatted = `To: ${preparedEnquiry.to}\nSubject: ${preparedEnquiry.subject}\n\n${preparedEnquiry.body}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedEnquiry(true);
      showToast({ message: 'Enquiry draft copied to clipboard.', variant: 'success' });
      window.setTimeout(() => setCopiedEnquiry(false), 2000);
    } catch {
      showToast({ message: 'Could not copy draft text.', variant: 'error' });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError('Please enter your name, email address, and a brief enquiry message.');
      return;
    }
    setFormError(null);

    const posLabel = position || 'General Enquiry';
    const interestLabel = interest || 'Not specified';
    const subject = `[MMS Lab Enquiry] ${posLabel} – ${name.trim()}`;
    const body = [
      `Dear ${LAB_IDENTITY.piName},`,
      '',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Academic Position: ${posLabel}`,
      `Research Interest: ${interestLabel}`,
      '',
      'Message:',
      message.trim(),
      '',
      '(Please attach your updated academic CV before sending.)',
    ].join('\n');

    setCopiedEnquiry(false);
    setPreparedEnquiry({
      to: LAB_IDENTITY.email,
      subject,
      body,
    });
  };

  return (
    <div>
      <SeoHead
        title="Contact & Research Opportunities | Molecular Modelling & Simulations Lab"
        description="Contact the Molecular Modelling & Simulations Lab at the School of Life Sciences, University of Hyderabad for Ph.D., Master's project, and academic collaboration enquiries."
        canonicalPath="/contact"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Contact & Opportunities',
              item: '/contact',
            },
          ],
        }}
      />
      <PageHeader
        eyebrow="Contact & Opportunities"
        badge="UoH · School of Life Sciences"
        title="Laboratory Contact & Research Enquiries"
        subtitle="Connect with the Molecular Modelling & Simulations Lab for research enquiries, Master's project discussions, and academic collaborations."
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* 1. Laboratory Contact & 2. Prospective Applicants */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Laboratory Contact Information (No personal mobile number) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                    Laboratory Contact Information
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {LAB_IDENTITY.labName}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                    {LAB_IDENTITY.piName}
                  </p>
                  <p className="text-sm text-[var(--text-muted)]">
                    {LAB_IDENTITY.department}, {LAB_IDENTITY.school}, {LAB_IDENTITY.institution},
                    India
                  </p>
                </div>

                <ul className="space-y-3.5 pt-4 border-t border-[var(--border-subtle)] text-sm">
                  <li className="flex items-center gap-3">
                    <Mail
                      className="h-4 w-4 text-[var(--brand-secondary)] shrink-0"
                      strokeWidth={1.75}
                    />
                    <a
                      href={`mailto:${LAB_IDENTITY.email}`}
                      className="font-mono text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-secondary)] transition-colors break-all"
                    >
                      {LAB_IDENTITY.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy institutional email address"
                      className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] hover:border-[var(--brand-secondary)] hover:text-[var(--text-primary)]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--brand-tertiary)]" strokeWidth={2} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" strokeWidth={1.75} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </li>

                  <li className="flex items-center gap-3 text-[var(--text-muted)]">
                    <Building2
                      className="h-4 w-4 text-[var(--brand-secondary)] shrink-0"
                      strokeWidth={1.75}
                    />
                    <span className="font-mono text-sm">Office: F-32</span>
                  </li>

                  <li className="flex items-center gap-3 text-[var(--text-muted)]">
                    <FlaskConical
                      className="h-4 w-4 text-[var(--brand-tertiary)] shrink-0"
                      strokeWidth={1.75}
                    />
                    <span className="font-mono text-sm">Laboratory: S-68</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-4">
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`mailto:${LAB_IDENTITY.email}`}
                    className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                  >
                    <Mail className="h-4 w-4" strokeWidth={1.75} />
                    <span>Email Laboratory</span>
                  </a>
                </div>

                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Academic &amp; Social Profiles
                  </span>
                  <SocialLinks showLabels />
                </div>
              </div>
            </motion.div>

            {/* How to Express Interest */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/60 p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-tertiary)]">
                  Prospective Applicants
                </span>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  How to Express Interest
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  Prospective researchers may contact the laboratory by email at{' '}
                  <a
                    href={`mailto:${LAB_IDENTITY.email}`}
                    className="font-mono text-[var(--brand-primary)] hover:underline"
                  >
                    {LAB_IDENTITY.email}
                  </a>{' '}
                  with the following materials:
                </p>

                <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)] mt-0.5">
                      01
                    </span>
                    <span>An updated academic CV.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)] mt-0.5">
                      02
                    </span>
                    <span>A brief introduction to your academic background.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)] mt-0.5">
                      03
                    </span>
                    <span>A description of your research interests.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)] mt-0.5">
                      04
                    </span>
                    <span>
                      A short explanation of how your interests relate to the laboratory&apos;s
                      research.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex items-start gap-3 text-xs text-[var(--text-muted)] leading-relaxed">
                <Info
                  className="h-4 w-4 text-[var(--brand-secondary)] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <p>
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Enquiry Guidance vs. Official Admissions:
                  </strong>{' '}
                  Writing to the laboratory is an informal research enquiry only. Official
                  admission eligibility, entrance processes, and fellowship requirements are governed
                  exclusively by the University of Hyderabad and relevant funding agencies.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Campus Location & Google Map */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-sm">
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)]">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Campus Location</span>
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                  {LAB_IDENTITY.school}, {LAB_IDENTITY.institution}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  {LAB_IDENTITY.department} · {LAB_IDENTITY.location} ·{' '}
                  {LAB_IDENTITY.cityStateCountry}
                </p>
              </div>

              <a
                href={LAB_IDENTITY.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tactile-btn shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} />
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>

            <div className="relative h-[300px] sm:h-[360px] lg:h-[380px] w-full bg-[var(--bg-band)]/40">
              <iframe
                title="School of Life Sciences, University of Hyderabad Google Map"
                src={LAB_IDENTITY.googleMapsEmbedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          {/* 3. Research Opportunities */}
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-6">
              Research Opportunities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {OPPORTUNITY_TRACKS.map((track) => {
                const Icon = track.icon;
                return (
                  <article
                    key={track.title}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-6 sm:p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--brand-secondary)]">
                          <Icon className="h-6 w-6" strokeWidth={2} />
                        </div>
                        <span className="rounded-md border border-[var(--brand-tertiary)]/40 bg-[var(--brand-tertiary)]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--brand-tertiary)]">
                          {track.status}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {track.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                        {track.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* 4. Email-Backed Enquiry Composer (Honest Static Portal Behaviour) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-6">
            <div className="max-w-2xl space-y-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                Direct Email Composer
              </span>
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Prepare a Research Enquiry
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Complete the fields below to prepare a structured research enquiry addressed to{' '}
                <span className="font-mono text-[var(--text-primary)]">{LAB_IDENTITY.email}</span>{' '}
                in your default mail client.
              </p>
              <p className="font-mono text-xs text-[var(--brand-secondary)]">
                Note: Please attach your CV directly in your email client.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2"
                  >
                    Full Name <span className="text-[var(--brand-secondary)]">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-secondary)] focus:ring-2 focus:ring-[var(--brand-secondary)]/25 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2"
                  >
                    Email Address <span className="text-[var(--brand-secondary)]">*</span>
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@institution.edu"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-secondary)] focus:ring-2 focus:ring-[var(--brand-secondary)]/25 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-position"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2"
                  >
                    Academic Position
                  </label>
                  <select
                    id="enquiry-position"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand-secondary)] focus:ring-2 focus:ring-[var(--brand-secondary)]/25 focus:outline-none transition-colors"
                  >
                    <option value="" disabled className="bg-[var(--bg-surface)] text-[var(--text-muted)]">
                      Select Academic Position
                    </option>
                    {ENQUIRY_POSITIONS.map((opt) => (
                      <option
                        key={opt}
                        value={opt}
                        className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      >
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-interest"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2"
                  >
                    Research Interest
                  </label>
                  <select
                    id="enquiry-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand-secondary)] focus:ring-2 focus:ring-[var(--brand-secondary)]/25 focus:outline-none transition-colors"
                  >
                    <option value="" disabled className="bg-[var(--bg-surface)] text-[var(--text-muted)]">
                      Select Research Interest
                    </option>
                    {RESEARCH_TOPICS.map((topic) => (
                      <option
                        key={topic}
                        value={topic}
                        className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      >
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-message"
                  className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2"
                >
                  Brief Background &amp; Message{' '}
                  <span className="text-[var(--brand-secondary)]">*</span>
                </label>
                <textarea
                  id="enquiry-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Briefly introduce your academic background, research interests, and how they relate to the MMS Lab..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-secondary)] focus:ring-2 focus:ring-[var(--brand-secondary)]/25 focus:outline-none transition-colors"
                />
              </div>

              {formError && (
                <p role="alert" className="font-mono text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="submit"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                >
                  <Send className="h-4 w-4" strokeWidth={1.75} />
                  <span>Open in Email Client</span>
                </button>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  Or write directly to{' '}
                  <a
                    href={`mailto:${LAB_IDENTITY.email}`}
                    className="text-[var(--brand-secondary)] hover:underline"
                  >
                    {LAB_IDENTITY.email}
                  </a>
                </span>
              </div>
            </form>
          </div>
        </div>
      </section>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {preparedEnquiry && (
              <motion.div
                key="email-chooser-backdrop"
                role="dialog"
                aria-modal="true"
                aria-labelledby="email-chooser-title"
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: 'easeOut' }}
                onClick={() => setPreparedEnquiry(null)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#06131F]/60 px-4 py-6 backdrop-blur-sm"
              >
                <motion.div
                  key="email-chooser-dialog"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/60 px-6 py-4">
                    <div>
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[var(--brand-secondary)]">
                        Choose Mail Service
                      </span>
                      <h3
                        id="email-chooser-title"
                        className="font-display text-lg font-bold text-[var(--text-primary)]"
                      >
                        Open Your Enquiry In…
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreparedEnquiry(null)}
                      aria-label="Close email client selector"
                      className="tactile-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--brand-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <div
                    data-lenis-prevent
                    className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-6"
                  >
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/65 px-4 py-3 text-xs space-y-1">
                      <div className="flex items-center gap-2 font-mono text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">To:</span>
                        <span className="truncate">{preparedEnquiry.to}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">Subject:</span>
                        <span className="truncate">{preparedEnquiry.subject}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                          preparedEnquiry.to
                        )}&su=${encodeURIComponent(preparedEnquiry.subject)}&body=${encodeURIComponent(
                          preparedEnquiry.body
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPreparedEnquiry(null)}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 px-4 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[#EA4335] hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EA4335]/12 text-[#EA4335]">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                              <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
                            </svg>
                          </span>
                          <span>Gmail</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
                      </a>

                      <a
                        href={`https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(
                          preparedEnquiry.to
                        )}&subject=${encodeURIComponent(preparedEnquiry.subject)}&body=${encodeURIComponent(
                          preparedEnquiry.body
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPreparedEnquiry(null)}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 px-4 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[#0078D4] hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0078D4]/12 text-[#0078D4]">
                            <Mail className="h-4 w-4" strokeWidth={1.9} />
                          </span>
                          <span>Outlook Web</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
                      </a>

                      <a
                        href={`https://compose.mail.yahoo.com/?to=${encodeURIComponent(
                          preparedEnquiry.to
                        )}&subject=${encodeURIComponent(preparedEnquiry.subject)}&body=${encodeURIComponent(
                          preparedEnquiry.body
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPreparedEnquiry(null)}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 px-4 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[#6001D2] hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6001D2]/12 text-[#6001D2] dark:text-[#A855F7]">
                            <Mail className="h-4 w-4" strokeWidth={1.9} />
                          </span>
                          <span>Yahoo Mail</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
                      </a>

                      <a
                        href={`mailto:${preparedEnquiry.to}?subject=${encodeURIComponent(
                          preparedEnquiry.subject
                        )}&body=${encodeURIComponent(preparedEnquiry.body)}`}
                        onClick={() => setPreparedEnquiry(null)}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 px-4 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-secondary)]/12 text-[var(--brand-secondary)]">
                            <Send className="h-4 w-4" strokeWidth={1.9} />
                          </span>
                          <span>Default Mail App</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        Use another webmail? Copy and paste directly.
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleCopyPreparedEnquiry()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                      >
                        {copiedEnquiry ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Copy Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
