import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressRingProps {
  /** 0..100 */
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  accent?: 'brand' | 'success' | 'info';
  className?: string;
}

export function ProgressRing({
  value,
  size = 112,
  strokeWidth = 9,
  label,
  sublabel,
  accent = 'brand',
  className,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const gradientId = `progress-ring-${accent}-${size}`;

  const stops = {
    brand: { start: 'var(--brand)', end: 'var(--info)' },
    success: { start: 'var(--success)', end: 'var(--brand)' },
    info: { start: 'var(--info)', end: 'var(--ai)' },
  }[accent];

  return (
    <div
      className={cn(
        'relative inline-flex items-center justify-center',
        className,
      )}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label ?? `${clamped}%`} ${sublabel ?? ''}`.trim()}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={stops.start} />
            <stop offset="100%" stopColor={stops.end} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-text-primary text-xl font-bold tracking-tight">
          {label ?? `${clamped}%`}
        </span>
        {sublabel && (
          <span className="text-text-secondary text-[11px]">{sublabel}</span>
        )}
      </div>
    </div>
  );
}
