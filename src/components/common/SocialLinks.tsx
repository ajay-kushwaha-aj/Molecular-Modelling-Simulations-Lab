import React, { useState } from 'react';
import { SOCIAL_LINKS, type SocialLinkItem } from '../../data/labData';

interface SocialLinksProps {
  variant?: 'default' | 'footer';
  showLabels?: boolean;
  className?: string;
}

const SocialIcon: React.FC<{ id: SocialLinkItem['id'] }> = ({ id }) => {
  switch (id) {
    case 'scholar':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z" />
        </svg>
      );
    case 'researchgate':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M19.586 0c-.818 0-1.508.19-2.073.565-.563.377-.97.936-1.213 1.68a3.193 3.193 0 0 0-.112.437 8.365 8.365 0 0 0-.078.53 9 9 0 0 0-.05.727c-.01.282-.013.621-.013 1.016a31.121 31.121 0 0 0 .014 1.017 9 9 0 0 0 .05.727 7.946 7.946 0 0 0 .077.53h-.005a3.334 3.334 0 0 0 .113.438c.245.743.65 1.303 1.214 1.677.565.377 1.255.565 2.073.565.818 0 1.508-.19 2.073-.565.563-.374.97-.934 1.213-1.677.043-.133.081-.278.113-.438a8.365 8.365 0 0 0 .077-.53 9 9 0 0 0 .05-.727c.01-.282.013-.621.013-1.017a31.12 31.12 0 0 0-.014-1.016 9 9 0 0 0-.05-.727 7.946 7.946 0 0 0-.077-.53 3.334 3.334 0 0 0-.113-.437c-.243-.744-.65-1.303-1.213-1.68-.565-.375-1.255-.565-2.073-.565zM7.152 6.666c-2.548 0-4.64.26-4.64.26v13.86h2.29v-5.736h1.908c.46 0 .856.085 1.186.256.33.17.614.43.852.78l2.587 4.7h2.633l-2.927-5.128c-.312-.525-.67-.92-1.073-1.186.993-.312 1.74-.82 2.244-1.522.504-.702.756-1.556.756-2.563 0-1.158-.396-2.088-1.188-2.79-.792-.7-1.918-1.05-3.378-1.05-.42 0-.84.02-1.26.06zm12.434-4.706c.495 0 .887.175 1.177.526.29.35.435.893.435 1.628 0 .734-.145 1.277-.435 1.628-.29.35-.682.525-1.177.525-.495 0-.887-.175-1.177-.525-.29-.351-.435-.894-.435-1.628 0-.735.145-1.278.435-1.628.29-.351.682-.526 1.177-.526zM7.14 8.59c.775 0 1.38.19 1.815.57.435.38.653.93.653 1.65 0 .735-.218 1.298-.653 1.69-.435.39-.1.585-1.815.585H4.802V8.65s1.258-.06 2.338-.06z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
  }
};

export const SocialLinks: React.FC<SocialLinksProps> = ({
  variant = 'default',
  showLabels = false,
  className = '',
}) => {
  const [hoveredId, setHoveredId] = useState<SocialLinkItem['id'] | null>(null);
  const isFooter = variant === 'footer';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {SOCIAL_LINKS.map((item) => {
        const isHovered = hoveredId === item.id;
        return (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId(null)}
            style={
              isHovered
                ? {
                    backgroundColor: item.brandColor,
                    borderColor: item.brandColor,
                    color: '#FFFFFF',
                  }
                : undefined
            }
            className={`tactile-btn inline-flex items-center justify-center gap-2 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
              showLabels ? 'px-3.5 py-2 text-xs font-medium' : 'h-10 w-10'
            } ${
              isFooter
                ? 'border-white/15 bg-white/5 text-sky-100'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <SocialIcon id={item.id} />
            {showLabels && <span>{item.label}</span>}
          </a>
        );
      })}
    </div>
  );
};
