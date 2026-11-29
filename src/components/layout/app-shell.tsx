'use client';

import type React from 'react';
import { useEffect, useState } from 'react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppTopbar } from '@/components/layout/app-topbar';
import { CommandPalette } from '@/components/layout/command-palette';
import { PwaControls } from '@/components/pwa-controls';
import { ToastProvider } from '@/components/ui/toast';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <ToastProvider>
      <div className="bg-app text-text-primary flex min-h-screen w-full">
        <a
          href="#main-content"
          className="bg-surface text-text-primary rounded-btn border-border-subtle fixed top-3 left-3 z-[100] -translate-y-24 border px-4 py-3 text-sm font-semibold shadow-lg transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>

        <AppSidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopbar
            collapsed={collapsed}
            onToggleCollapsed={() => setCollapsed((value) => !value)}
            onOpenMobile={() => setMobileOpen(true)}
            onOpenCommand={() => setCommandOpen(true)}
          />

          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            {children}
          </main>

          <footer className="border-border-subtle text-text-muted mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 border-t px-4 py-4 text-[11px] sm:px-6 lg:px-8">
            <span>Vanguard Starter · MIT licensed</span>
            <span>Next.js 16 · React 19 · Tailwind 4</span>
          </footer>
        </div>

        {commandOpen && (
          <CommandPalette onClose={() => setCommandOpen(false)} />
        )}
        <div className="fixed right-3 bottom-3 z-20">
          <PwaControls />
        </div>
      </div>
    </ToastProvider>
  );
}
