import React from 'react';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  code: string;
  label?: string;
  className?: string;
}

export function CodeBlock({ code, label, className }: CodeBlockProps) {
  return (
    <figure
      className={cn(
        'border-border-subtle bg-app w-full max-w-full min-w-0 overflow-hidden rounded-lg border',
        className,
      )}
    >
      {label && (
        <figcaption className="border-border-subtle text-text-secondary border-b px-4 py-2 font-mono text-[11px] tracking-wide">
          {label}
        </figcaption>
      )}
      <pre className="text-text-primary overflow-x-auto p-4 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
