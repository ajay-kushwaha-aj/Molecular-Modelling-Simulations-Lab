import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { useCmsData } from '../../context/CmsDataContext';
import { LabLogo } from '../common/LabLogo';
import { SocialLinks } from '../common/SocialLinks';

const FOOTER_LINKS = [
  { label: 'Research & Methods', to: '/research' },
  { label: 'Publications', to: '/publications' },
  { label: 'Meet the Team', to: '/team' },
  { label: 'Activities & Gallery', to: '/activities' },
  { label: 'Contact & Opportunities', to: '/contact' },
];

export const Footer: React.FC = () => {
  const { labIdentity: LAB_IDENTITY } = useCmsData();
  return (
    <footer
      className="border-t border-white/10 text-sky-100 transition-colors duration-200"
      style={{ backgroundColor: 'var(--bg-footer)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Brand & Affiliation */}
          <div className="lg:col-span-5 space-y-5">
            <LabLogo variant="footer" showText />
            <p className="text-sm text-sky-200/80 leading-relaxed max-w-md">
              {LAB_IDENTITY.department}, {LAB_IDENTITY.school}, {LAB_IDENTITY.institution},{' '}
              {LAB_IDENTITY.cityStateCountry}.
            </p>
            <div className="pt-1">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-sky-300/80 mb-2.5">
                Academic &amp; Social Profiles
              </span>
              <SocialLinks variant="footer" />
            </div>
          </div>

          {/* Laboratory Contact */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-sky-300">
              Laboratory Contact
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={LAB_IDENTITY.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-3 text-sky-100/90 hover:text-white transition-colors"
                >
                  <MapPin className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>
                    {LAB_IDENTITY.location}, {LAB_IDENTITY.school}, {LAB_IDENTITY.institution}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${LAB_IDENTITY.email}`}
                  className="inline-flex items-center gap-3 text-sky-100/90 hover:text-white transition-colors"
                >
                  <Mail className="h-4 w-4 text-sky-400 shrink-0" strokeWidth={1.75} />
                  <span className="font-mono text-xs sm:text-sm">{LAB_IDENTITY.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${LAB_IDENTITY.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-3 text-sky-100/90 hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4 text-sky-400 shrink-0" strokeWidth={1.75} />
                  <span className="font-mono text-xs sm:text-sm">{LAB_IDENTITY.phone}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation & Academic Profile */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-sky-300">
                Explore Lab
              </h2>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-sky-200 hover:text-white hover:border-sky-300/40 hover:bg-white/10 transition-colors"
              >
                <ArrowUp className="h-3 w-3" strokeWidth={1.75} />
                <span>Back to Top</span>
              </button>
            </div>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sky-100/85 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-sky-200/85">
          <p>
            © {new Date().getFullYear()} {LAB_IDENTITY.labName} · {LAB_IDENTITY.piName},{' '}
            {LAB_IDENTITY.institution}.
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-sky-200/85">
            <p>
              Designed and developed by{' '}
              <a
                href="https://www.ajaykushwaha.me/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-200 hover:text-white underline decoration-sky-400/50 underline-offset-4 transition-colors"
              >
                Ajay Kushwaha
              </a>
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-sky-200 hover:text-white hover:border-sky-300/40 transition-colors"
            >
              <Lock className="h-3 w-3" strokeWidth={1.75} />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
