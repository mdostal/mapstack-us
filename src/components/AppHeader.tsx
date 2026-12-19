"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapStackLogo } from "@/components/MapStackLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DATASETS } from "@/lib/datasets/registry";

export interface NavItem {
  href: string;
  label: string;
  active?: boolean;
}

interface Props {
  title: string;
  subtitle: string;
  navItems: NavItem[];
  maxWidthClass?: string;
}

const SHORTCUTS = [
  { keys: "/", desc: "Focus city search" },
  { keys: "Arrow keys", desc: "Move spatially across US city markers" },
  { keys: "Enter / Space", desc: "Select focused city on the map" },
  { keys: "Shift + Click header", desc: "Add a tie-break sort column on /advanced" },
  { keys: "Esc", desc: "Close open dialogs or clear search" },
];

export function AppHeader({ title, subtitle, navItems, maxWidthClass = "max-w-6xl" }: Props) {
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && helpOpen) {
        setHelpOpen(false);
        return;
      }
      if (e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        setHelpOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [helpOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--ms-border)] bg-[var(--ms-surface-elevated)]/95 backdrop-blur-md">
        <div
          className={`mx-auto flex w-full ${maxWidthClass} flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              prefetch={false}
              aria-label="Mapstack home"
              className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ms-primary)]"
            >
              <MapStackLogo className="h-9 w-9" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="text-lg font-semibold tracking-tight text-[var(--ms-ink)] sm:text-xl">
                  {title}
                </h1>
                <span className="hidden rounded-full border border-[var(--ms-border)] bg-[var(--ms-surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--ms-muted)] sm:inline-block">
                  {DATASETS.length} public datasets · 512 US cities
                </span>
              </div>
              <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ms-muted)] sm:text-sm">
                {subtitle}
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                prefetch={false}
                aria-current={item.active ? "page" : undefined}
                className={`inline-flex min-h-[40px] items-center rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-[var(--ms-primary-soft)] text-[var(--ms-primary)] underline decoration-2 underline-offset-4"
                    : "text-[var(--ms-neutral)] underline decoration-[var(--ms-border-strong)] underline-offset-4 hover:bg-[var(--ms-surface-subtle)] hover:text-[var(--ms-ink)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Keyboard shortcuts and data info"
              title="Keyboard shortcuts (?)"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2 text-xs font-bold text-[var(--ms-neutral)] transition-colors hover:bg-[var(--ms-surface-subtle)] hover:text-[var(--ms-ink)]"
            >
              ?
            </button>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="shortcuts-dialog-title" className="text-base font-semibold text-[var(--ms-ink)]">
                Shortcuts &amp; Local Privacy
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close shortcuts dialog"
                className="min-h-[36px] min-w-[36px] rounded-md border border-[var(--ms-border)] px-2 text-xs font-semibold text-[var(--ms-neutral)] hover:bg-[var(--ms-surface-subtle)]"
              >
                Close
              </button>
            </div>
            <ul className="mt-4 flex flex-col gap-2">
              {SHORTCUTS.map((s) => (
                <li
                  key={s.keys}
                  className="flex items-center justify-between gap-3 rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface)] px-3 py-2 text-xs"
                >
                  <span className="text-[var(--ms-neutral)]">{s.desc}</span>
                  <kbd className="shrink-0 rounded border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--ms-ink)]">
                    {s.keys}
                  </kbd>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-[var(--ms-border)] pt-3 text-xs leading-relaxed text-[var(--ms-muted)]">
              All 41 public datasets run locally in browser SQLite WASM with zero user tracking. Optional BYOK chat keys stay in your browser session and are never stored on a server.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
