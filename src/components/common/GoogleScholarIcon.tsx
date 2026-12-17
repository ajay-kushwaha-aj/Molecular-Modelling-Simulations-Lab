import React from 'react';

interface GoogleScholarIconProps {
  className?: string;
}

/**
 * Google Scholar mark used consistently alongside text labels and profile links.
 */
export const GoogleScholarIcon: React.FC<GoogleScholarIconProps> = ({
  className = 'h-4 w-4 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z" />
  </svg>
);
