"use client";

import { useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

/**
 * Collapsible dock for SQL-backed layer insights. Keeps the exact button label
 * ("Insights ▾ collapse" / "Insights ▸ expand") expected by existing E2E tests.
 */
export function InsightsDock({ children }: Props) {
  const [open, setOpen] = useState(true);

  return (
    <section className="rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--ms-neutral)] transition-colors hover:bg-[var(--ms-surface-subtle)]/70"
      >
        <span>Insights</span>
        <span className="normal-case tracking-normal text-[var(--ms-muted)]">
          {open ? "▾ collapse" : "▸ expand"}
        </span>
      </button>
      {open && <div className="border-t border-[var(--ms-border)] p-4">{children}</div>}
    </section>
  );
}
