import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  badge,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col justify-between gap-4 sm:flex-row sm:items-start',
        className,
      )}
    >
      <div className="min-w-0">
        {badge && <div className="mb-3">{badge}</div>}
        <h1 className="text-text-primary text-2xl font-bold tracking-tight">
          {title}
        </h1>
        <p className="text-text-secondary mt-1.5 max-w-2xl text-sm leading-relaxed">
          {description}
        </p>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
