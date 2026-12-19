"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { runThemeWipe } from "@/lib/motion";

const OPTIONS = ["light", "dark", "system"] as const;

/** Tri-state light/dark/system toggle backed by next-themes, with a
 * reduced-motion-safe radial wipe (the dostal-tools motion kit) on change. */
export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-9 w-24 shrink-0" aria-hidden />;
  }

  const current = theme ?? "system";

  function cycle(e: MouseEvent<HTMLButtonElement>) {
    const next = OPTIONS[(OPTIONS.indexOf(current as (typeof OPTIONS)[number]) + 1) % OPTIONS.length];
    // next-themes applies the theme in an effect: flush it so the wipe sees the new theme straight away.
    runThemeWipe(() => flushSync(() => setTheme(next)), e);
  }

  return (
    <button
      type="button"
      onClick={cycle}
      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--ms-neutral)] transition-colors hover:border-[var(--ms-border-strong)] hover:text-[var(--ms-ink)]"
      aria-label={`Theme: ${current}. Click to change.`}
      title={`Theme: ${current} (${resolvedTheme ?? current}). Click to switch.`}
    >
      {current === "system" ? (
        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <rect x="2" y="2.5" width="12" height="8.5" rx="1.5" />
          <path d="M5.5 13.5h5M8 11v2.5" strokeLinecap="round" />
        </svg>
      ) : resolvedTheme === "dark" ? (
        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M12.5 9.8A5.2 5.2 0 0 1 6.2 3.5a5.5 5.5 0 1 0 6.3 6.3Z" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="8" cy="8" r="2.75" />
          <path d="M8 2v1.4M8 12.6V14M2 8h1.4M12.6 8H14M3.8 3.8l1 1M11.2 11.2l1 1M12.2 3.8l-1 1M4.8 11.2l-1 1" strokeLinecap="round" />
        </svg>
      )}
      <span className="capitalize">{current}</span>
    </button>
  );
}
