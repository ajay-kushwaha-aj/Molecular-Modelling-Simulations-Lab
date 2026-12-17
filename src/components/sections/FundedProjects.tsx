import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Calendar, CheckCircle2, Sparkles } from 'lucide-react';
import { type MoleculeType } from '../../data/labData';
import { useCmsData } from '../../context/CmsDataContext';
import { SectionHeader } from '../common/SectionHeader';

interface FundedProjectsProps {
  onSelectPillar?: (pillarId: MoleculeType) => void;
}

export const FundedProjects: React.FC<FundedProjectsProps> = ({ onSelectPillar }) => {
  const { projects: FUNDED_PROJECTS } = useCmsData();
  const handleJumpToPillar = (pillarId: MoleculeType) => {
    if (onSelectPillar) {
      onSelectPillar(pillarId);
    }
    const el = document.querySelector('#research');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="projects" className="py-20 lg:py-28 border-t border-[var(--border-subtle)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          number="04"
          eyebrow="Funded Research Projects"
          title="Extramural & Institutional Grants"
          subtitle="Sponsored computational investigations supported by national scientific agencies and the Institute of Eminence, Government of India."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FUNDED_PROJECTS.map((project, index) => {
            const isActive = project.status === 'Active';
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold border ${
                        isActive
                          ? 'border-[var(--brand-tertiary)]/40 bg-[var(--brand-tertiary)]/10 text-[var(--brand-tertiary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-band)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isActive ? (
                        <Sparkles className="h-3 w-3" strokeWidth={2} />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                      )}
                      {project.status}
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {project.duration}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] leading-snug">
                    {project.title}
                  </h3>
                </div>

                <div className="mt-8 space-y-5">
                  <div className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Sanctioned Amount
                      </span>
                      <span className="mt-1 block font-mono text-base font-bold text-[var(--brand-primary)]">
                        {project.amount}
                      </span>
                    </div>

                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Sponsor
                      </span>
                      <span className="mt-1 block text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                        {project.sponsor}
                      </span>
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Role
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                        <Award
                          className="h-3.5 w-3.5 text-[var(--brand-secondary)]"
                          strokeWidth={1.75}
                        />
                        {project.role}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      Aligned Theme
                    </span>
                    <button
                      type="button"
                      onClick={() => handleJumpToPillar(project.pillarId)}
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--brand-secondary)] hover:underline"
                    >
                      <span>{project.pillarLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
