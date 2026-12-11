import React from 'react';

interface SectionHeaderProps {
  number: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  number,
  eyebrow,
  title,
  subtitle,
}) => {
  return (
    <div className="max-w-3xl mb-12 lg:mb-16">
      <div className="inline-flex items-center gap-2.5 mb-3">
        <span className="font-mono text-xs font-semibold tracking-wider text-[var(--brand-secondary)]">
          {number}
        </span>
        <span className="h-px w-5 bg-[var(--border-subtle)]" aria-hidden="true" />
        <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
          {eyebrow}
        </span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--text-primary)] leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
