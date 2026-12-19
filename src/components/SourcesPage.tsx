"use client";

import { useMemo, useState } from "react";
import { DATASETS } from "@/lib/datasets/registry";
import { DATASET_SOURCES, methodologyDocUrl } from "@/lib/dataset-sources";
import { DATASET_DOMAINS, getDatasetDomain, type DatasetDomainId } from "@/lib/dataset-categories";
import { AppHeader } from "@/components/AppHeader";

export function SourcesPage() {
  const [domain, setDomain] = useState<DatasetDomainId>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DATASETS.filter((d) => {
      if (domain !== "all" && getDatasetDomain(d.id) !== domain) return false;
      if (!q) return true;
      const src = DATASET_SOURCES[d.id];
      return (
        d.label.toLowerCase().includes(q) ||
        (src?.name.toLowerCase().includes(q) ?? false) ||
        (src?.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [domain, query]);

  return (
    <div className="flex flex-1 flex-col bg-[var(--ms-surface)]">
      <AppHeader
        title="Sources"
        subtitle={`Every one of the ${DATASETS.length} public datasets on this map and where its numbers come from.`}
        maxWidthClass="max-w-4xl"
        navItems={[
          { href: "/", label: "Map" },
          { href: "/advanced", label: "Advanced" },
          { href: "/about", label: "About" },
        ]}
      />

      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-7 sm:px-6">
        <p className="mb-6 max-w-prose text-sm leading-relaxed text-[var(--ms-neutral)]">
          No dataset here is invented, scraped from a paywall, or purchased from a data broker.
          Every row below links to the real, live, public source it was fetched from — and this
          repo&apos;s own{" "}
          <code className="rounded bg-[var(--ms-surface-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--ms-ink)]">
            data/*-methodology.md
          </code>{" "}
          files (linked per row) go further: real coverage numbers, known gaps, and exactly what
          each layer&apos;s 0–100 score does and doesn&apos;t mean.
        </p>

        <div className="mb-4 flex flex-col gap-2.5 rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter sources by topic">
            {DATASET_DOMAINS.map((item) => {
              const selected = domain === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDomain(item.id)}
                  className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    selected
                      ? "bg-[var(--ms-primary)] text-[var(--ms-primary-ink)]"
                      : "border border-[var(--ms-border)] bg-[var(--ms-surface)] text-[var(--ms-neutral)] hover:bg-[var(--ms-surface-subtle)]"
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
          <div className="relative">
            <label htmlFor="sources-filter" className="sr-only">
              Filter dataset sources
            </label>
            <input
              id="sources-filter"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter datasets or agencies…"
              className="min-h-[36px] w-full rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface)] px-3 py-1 text-xs text-[var(--ms-ink)] placeholder:text-[var(--ms-muted)] sm:w-56"
            />
          </div>
        </div>

        <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
          Every dataset&apos;s real source ({filtered.length})
        </h2>
        <ul className="flex flex-col gap-2">
          {filtered.map((dataset) => {
            const source = DATASET_SOURCES[dataset.id];
            const domainInfo = DATASET_DOMAINS.find((d) => d.id === getDatasetDomain(dataset.id));
            return (
              <li
                key={dataset.id}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface-elevated)] px-3.5 py-2.5 text-sm shadow-2xs"
              >
                <span className="font-semibold text-[var(--ms-ink)]">{dataset.label}</span>
                {domainInfo && (
                  <span className="mr-auto rounded-full bg-[var(--ms-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ms-muted)]">
                    {domainInfo.shortLabel}
                  </span>
                )}
                <span className="text-xs text-[var(--ms-neutral)]">
                  {source ? (
                    <>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--ms-primary)] underline underline-offset-2"
                      >
                        {source.name}
                      </a>
                      {source.note ? <span className="text-[var(--ms-muted)]"> ({source.note})</span> : null}
                      {" — "}
                      <a
                        href={methodologyDocUrl(dataset.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--ms-primary)] underline underline-offset-2"
                      >
                        methodology
                      </a>
                    </>
                  ) : (
                    "source not yet documented"
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
