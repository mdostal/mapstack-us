"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { query } from "@/lib/db/client";

interface CityMatch {
  id: string;
  city: string;
  state: string;
}

interface Props {
  onSelectCity: (cityId: string) => void;
}

export function CitySearch({ onSelectCity }: Props) {
  const [term, setTerm] = useState("");
  const [matches, setMatches] = useState<CityMatch[]>([]);
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const isSearching = term.trim().length >= 2;

  useEffect(() => {
    const trimmed = term.trim();
    if (trimmed.length < 2) return;

    let cancelled = false;
    const like = `%${trimmed}%`;

    query<CityMatch>("SELECT id, city, state FROM cities WHERE city LIKE ? OR state LIKE ? ORDER BY city LIMIT 20", [
      like,
      like,
    ])
      .then((rows) => {
        if (cancelled) return;
        setMatches(rows);
        setActiveIndex(-1);
        setError(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("City search query failed", err);
        setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [term]);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setActiveIndex(-1);
      setTerm("");
      return;
    }
    if (matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      onSelectCity(matches[activeIndex].id);
    }
  }

  return (
    <div className="relative">
      <label htmlFor="city-search" className="sr-only">
        Search cities
      </label>
      <div className="relative flex items-center">
        <svg
          aria-hidden
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--ms-muted)]"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" strokeLinecap="round" />
        </svg>
        <input
          id="city-search"
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search 512 cities…"
          className="min-h-[38px] w-44 rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] pl-8 pr-7 py-1.5 text-xs text-[var(--ms-ink)] placeholder:text-[var(--ms-muted)] sm:w-56"
          role="combobox"
          aria-expanded={isSearching}
          aria-controls="city-search-results"
          aria-activedescendant={activeIndex >= 0 ? `city-search-result-${matches[activeIndex].id}` : undefined}
        />
        {!term && (
          <kbd
            aria-hidden
            className="pointer-events-none absolute right-2 hidden rounded border border-[var(--ms-border)] bg-[var(--ms-surface-subtle)] px-1 py-0.5 font-mono text-[10px] font-medium text-[var(--ms-muted)] sm:inline-block"
          >
            /
          </kbd>
        )}
      </div>
      {isSearching && (
        <div className="absolute left-0 top-full z-20 mt-1 w-64 rounded-lg border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-2 shadow-lg">
          {error ? (
            <p className="text-xs text-red-700 dark:text-red-400">Search is unavailable right now.</p>
          ) : (
            <ul
              id="city-search-results"
              role="listbox"
              tabIndex={-1}
              className="flex max-h-48 flex-col gap-0.5 overflow-y-auto"
            >
              {matches.length === 0 ? (
                <li className="px-2 py-1 text-xs text-[var(--ms-muted)]">No matches.</li>
              ) : (
                matches.map((m, i) => (
                  <li key={m.id} id={`city-search-result-${m.id}`} role="option" aria-selected={i === activeIndex}>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => onSelectCity(m.id)}
                      onMouseEnter={() => setActiveIndex(i)}
                      className={`min-h-[34px] w-full rounded px-2 py-1 text-left text-xs font-medium text-[var(--ms-ink)] ${
                        i === activeIndex
                          ? "bg-[var(--ms-primary-soft)] text-[var(--ms-primary)]"
                          : "hover:bg-[var(--ms-surface-subtle)]"
                      }`}
                    >
                      {m.city}, {m.state}
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
