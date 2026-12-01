import React from 'react';

export type BadgeTone = 'gold' | 'success' | 'danger' | 'neutral' | 'info';

export interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}

export function Badge({ tone = 'neutral', dot = false, className = '', children }: BadgeProps) {
  return (
    <span className={`erp-badge erp-badge--${tone} ${className}`.trim()}>
      {dot && <span className="erp-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
