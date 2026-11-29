'use client';

import type React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Blocks,
  BookMarked,
  Github,
  LayoutDashboard,
  PanelLeftClose,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/brand-mark';
import { APP_NAME, REPO_URL } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Playground', href: '/playground', icon: Sparkles },
  { label: 'Prompts', href: '/prompts', icon: BookMarked },
  { label: 'UI Kit', href: '/ui-kit', icon: Blocks },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  collapsed,
  onNavigate,
  onCollapse,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onCollapse?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="bg-sidebar text-text-primary flex h-full flex-col">
      <div
        className={cn(
          'border-border-subtle flex h-16 shrink-0 items-center border-b px-4',
          collapsed ? 'justify-center px-2' : 'justify-between gap-2',
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5"
          aria-label={`${APP_NAME} home`}
        >
          <BrandMark className="h-8 w-8" />
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="text-text-primary block truncate text-sm font-bold tracking-tight">
                Vanguard
              </span>
              <span className="text-text-muted block truncate text-[10px] font-medium">
                Starter
              </span>
            </span>
          )}
        </Link>
        {!collapsed && onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse sidebar"
            className="rounded-btn text-text-muted hover:bg-hover hover:text-text-primary hidden p-1.5 lg:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-2.5 py-4"
      >
        {!collapsed && (
          <p className="text-text-muted px-2.5 pb-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
            Workspace
          </p>
        )}
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-btn flex items-center text-[13px] font-medium transition-colors',
                  collapsed ? 'justify-center p-2.5' : 'gap-3 px-2.5 py-2',
                  active
                    ? 'bg-brand-soft text-brand border-brand-border border'
                    : 'text-text-secondary hover:bg-hover hover:text-text-primary border border-transparent',
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {!collapsed && (
          <div className="border-border-subtle mt-5 border-t px-2.5 pt-4">
            <p className="text-text-muted font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
              Foundation
            </p>
            <p className="text-text-secondary mt-2 text-[11px] leading-relaxed">
              Next.js 16, React 19, TypeScript, Tailwind 4, Drizzle ORM, and a
              provider-neutral AI layer.
            </p>
          </div>
        )}
      </nav>

      <div className="border-border-subtle shrink-0 border-t p-2.5">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          title={collapsed ? 'GitHub repository' : undefined}
          className={cn(
            'rounded-btn text-text-secondary hover:bg-hover hover:text-text-primary flex items-center text-xs font-medium transition-colors',
            collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-2.5 py-2',
          )}
        >
          <Github className="h-4 w-4 shrink-0" />
          {!collapsed && <span>GitHub repository</span>}
        </a>
      </div>
    </div>
  );
}

export function AppSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}) {
  return (
    <>
      <aside
        className={cn(
          'border-border-subtle hidden shrink-0 border-r transition-[width] duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-[248px]',
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            collapsed={collapsed}
            onCollapse={onToggleCollapsed}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          />
          <div className="border-border-subtle bg-sidebar shadow-elevated relative z-10 flex h-full w-[272px] flex-col border-r">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-btn text-text-secondary hover:bg-hover hover:text-text-primary absolute top-4 right-3 z-20 p-1.5"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
          </div>
        </div>
      )}
    </>
  );
}
