'use client';

import Link from 'next/link';
import {
  Github,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { REPO_URL } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function AppTopbar({
  collapsed,
  onToggleCollapsed,
  onOpenMobile,
  onOpenCommand,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenMobile: () => void;
  onOpenCommand: () => void;
}) {
  return (
    <header className="border-border-subtle bg-app/90 sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur-md lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="rounded-btn border-border-subtle bg-surface text-text-secondary hover:bg-hover hover:text-text-primary inline-flex h-9 w-9 items-center justify-center border lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-btn border-border-subtle bg-surface text-text-secondary hover:bg-hover hover:text-text-primary hidden h-9 w-9 items-center justify-center border lg:inline-flex"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenCommand}
          className="rounded-btn border-border-subtle bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary flex h-9 w-full max-w-md items-center justify-between gap-3 border px-3 text-left text-sm transition-colors"
          aria-label="Open navigation search"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Search className="text-text-disabled h-4 w-4 shrink-0" />
            <span className="truncate text-[13px]">
              Search pages and documentation
            </span>
          </span>
          <kbd className="rounded-control border-border-subtle bg-elevated text-text-muted hidden shrink-0 border px-1.5 py-0.5 font-mono text-[10px] sm:inline-block">
            Ctrl K
          </kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Open the GitHub repository"
          title="GitHub repository"
          className="rounded-btn border-border-subtle bg-surface text-text-secondary hover:bg-hover hover:text-text-primary hidden h-9 w-9 items-center justify-center border sm:inline-flex"
        >
          <Github className="h-4 w-4" />
        </a>
        <ThemeToggle />
        <Link
          href="/playground"
          className={cn(
            'rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover hidden min-h-9 items-center px-3.5 text-xs font-semibold sm:inline-flex',
          )}
        >
          New chat
        </Link>
      </div>
    </header>
  );
}
