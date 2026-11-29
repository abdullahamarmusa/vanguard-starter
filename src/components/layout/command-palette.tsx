'use client';

import type React from 'react';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Blocks,
  BookMarked,
  BookOpen,
  ExternalLink,
  FileCog,
  Github,
  LayoutDashboard,
  Rocket,
  Search,
  Server,
  Sparkles,
} from 'lucide-react';
import { useFocusTrap } from '@/hooks/use-focus-trap';
import { DOCS, REPO_URL } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface CommandEntry {
  id: string;
  group: string;
  label: string;
  meta: string;
  href: string;
  external?: boolean;
  icon: React.ReactNode;
}

const ENTRIES: CommandEntry[] = [
  {
    id: 'dashboard',
    group: 'Pages',
    label: 'Dashboard',
    meta: 'Sample metrics and environment status',
    href: '/dashboard',
    icon: <LayoutDashboard className="text-brand h-4 w-4" />,
  },
  {
    id: 'playground',
    group: 'Pages',
    label: 'AI Playground',
    meta: 'Stream a response from the configured provider',
    href: '/playground',
    icon: <Sparkles className="text-ai h-4 w-4" />,
  },
  {
    id: 'prompts',
    group: 'Pages',
    label: 'Saved Prompts',
    meta: 'PostgreSQL-backed prompt library',
    href: '/prompts',
    icon: <BookMarked className="text-info h-4 w-4" />,
  },
  {
    id: 'ui-kit',
    group: 'Pages',
    label: 'UI Kit',
    meta: 'Buttons, badges, tables, dialogs, and charts',
    href: '/ui-kit',
    icon: <Blocks className="text-brand h-4 w-4" />,
  },
  {
    id: 'getting-started',
    group: 'Documentation',
    label: 'Getting started',
    meta: 'Install, configure, and run the starter',
    href: DOCS.gettingStarted,
    external: true,
    icon: <Rocket className="text-brand h-4 w-4" />,
  },
  {
    id: 'architecture',
    group: 'Documentation',
    label: 'Architecture',
    meta: 'Application layers and boundaries',
    href: DOCS.architecture,
    external: true,
    icon: <BookOpen className="text-info h-4 w-4" />,
  },
  {
    id: 'configuration',
    group: 'Documentation',
    label: 'Configuration',
    meta: 'Environment variables and AI providers',
    href: DOCS.configuration,
    external: true,
    icon: <FileCog className="text-warning h-4 w-4" />,
  },
  {
    id: 'deployment',
    group: 'Documentation',
    label: 'Deployment',
    meta: 'Build, runtime, and database operations',
    href: DOCS.deployment,
    external: true,
    icon: <Server className="text-success h-4 w-4" />,
  },
  {
    id: 'github',
    group: 'Project',
    label: 'GitHub repository',
    meta: 'Source, issues, and releases',
    href: REPO_URL,
    external: true,
    icon: <Github className="text-text-secondary h-4 w-4" />,
  },
];

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useFocusTrap<HTMLDivElement>(true, onClose);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ENTRIES;

    return ENTRIES.filter((entry) =>
      [entry.label, entry.meta, entry.group]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  const select = (entry: CommandEntry) => {
    onClose();

    if (entry.external) {
      window.open(entry.href, '_blank', 'noopener,noreferrer');
      return;
    }

    router.push(entry.href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation search"
    >
      <button
        type="button"
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close navigation search"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="rounded-modal border-border-strong bg-surface shadow-elevated relative z-10 w-full max-w-xl overflow-hidden border focus:outline-none"
      >
        <div className="border-border-subtle flex items-center gap-3 border-b px-4 py-3">
          <Search className="text-text-secondary h-4 w-4 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActiveIndex((index) =>
                  Math.min(index + 1, filtered.length - 1),
                );
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              }
              if (event.key === 'Enter' && filtered[activeIndex]) {
                event.preventDefault();
                select(filtered[activeIndex]);
              }
            }}
            placeholder="Jump to a page or documentation topic..."
            aria-label="Search pages and documentation"
            className="text-text-primary placeholder:text-text-disabled w-full bg-transparent text-sm focus:outline-none"
          />
          <kbd className="rounded-control border-border-subtle bg-elevated text-text-muted border px-1.5 py-0.5 font-mono text-[10px]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="text-text-secondary py-10 text-center text-sm">
              No matches for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="space-y-1">
              {filtered.map((entry, index) => (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(entry)}
                  className={cn(
                    'rounded-btn flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors',
                    index === activeIndex ? 'bg-hover' : 'hover:bg-hover/70',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="border-border-subtle bg-elevated flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border">
                      {entry.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-text-primary truncate text-sm font-medium">
                        {entry.label}
                      </p>
                      <p className="text-text-secondary truncate text-xs">
                        {entry.group} · {entry.meta}
                      </p>
                    </div>
                  </div>
                  {entry.external ? (
                    <ExternalLink className="text-text-disabled h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ArrowRight className="text-text-disabled h-3.5 w-3.5 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
