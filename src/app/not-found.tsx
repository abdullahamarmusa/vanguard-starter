import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <main className="bg-app text-text-primary flex min-h-screen items-center justify-center px-5 py-16">
      <section className="rounded-panel border-border-subtle bg-surface shadow-card w-full max-w-lg border p-8 text-center">
        <span className="border-brand-border bg-brand-soft text-brand mx-auto flex h-12 w-12 items-center justify-center rounded-xl border">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="text-text-muted mt-5 font-mono text-xs tracking-[0.18em] uppercase">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-relaxed">
          That route does not exist in this starter. Return to the landing page
          or open the sample dashboard.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-btn border-border-subtle bg-elevated hover:border-border-strong inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
          <Link
            href="/dashboard"
            className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-11 items-center px-4 text-sm font-semibold"
          >
            Open dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
