import React from 'react';
import { motion } from 'framer-motion';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  badge,
}) => {
  return (
    <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/55 py-14 sm:py-18 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-secondary)]">
              {eyebrow}
            </span>
            {badge && (
              <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                {badge}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.12]">
            {title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
            {subtitle}
          </p>
        </motion.div>
      </div>
    </section>
  );
};
