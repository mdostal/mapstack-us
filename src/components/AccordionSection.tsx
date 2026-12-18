"use client";

import { useState, type ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  /** Optional controlled state so sibling accordions can stay single-open. */
  open?: boolean;
  onToggle?: () => void;
  children: ReactNode;
}

export function AccordionSection({ title, subtitle, defaultOpen = false, open: controlledOpen, onToggle, children }: Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  function handleClick() {
    if (onToggle) {
      onToggle();
    } else {
      setUncontrolledOpen((v) => !v);
    }
  }

  return (
    <section className="rounded-lg border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] shadow-xs">
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={isOpen}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[var(--ms-surface-subtle)]/70"
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold tracking-tight text-[var(--ms-ink)]">{title}</span>
          {subtitle && (
            <span className="text-[11px] font-normal text-[var(--ms-muted)]"> {subtitle}</span>
          )}
        </span>
        <svg
          aria-hidden
          className={`h-4 w-4 shrink-0 text-[var(--ms-muted)] transition-transform duration-150 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {isOpen && (
        <div className="flex flex-col gap-2.5 border-t border-[var(--ms-border)] p-3">
          {children}
        </div>
      )}
    </section>
  );
}
