"use client";

import Link from "next/link";
import { DATASETS } from "@/lib/datasets/registry";
import { AppHeader } from "@/components/AppHeader";

/**
 * In-app "who made this, why, how to add to it, how to support it" page --
 * explicit operator direction, after seeing medical-study-tracker's own
 * About/Networks/Resources/Disclaimer tabs: this kind of transparency
 * belongs in the live app itself, not only in the repo/docs site. See
 * SourcesPage.tsx for the companion per-dataset source list.
 */
export function AboutPage() {
  return (
    <div className="flex flex-1 flex-col bg-[var(--ms-surface)]">
      <AppHeader
        title="About"
        subtitle="Why Mapstack exists, how the data stays honest, and how to self-host or contribute."
        maxWidthClass="max-w-3xl"
        navItems={[
          { href: "/", label: "Map" },
          { href: "/advanced", label: "Advanced" },
          { href: "/sources", label: "Sources" },
        ]}
      />
      <main id="main-content" className="flex flex-1 flex-col">

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-8 text-sm text-zinc-700 dark:text-zinc-300">
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
            What this is
          </h2>
          <p>
            One US map engine, any dataset as a layer. Add a dataset, stack as many as you want,
            click a city — the same rendering pipeline drives every one of Mapstack&apos;s{" "}
            {DATASETS.length} datasets, because every dataset implements one small, shared
            interface rather than getting its own hand-built map code.
          </p>
          <p>
            It generalizes{" "}
            <a
              href="https://mdostal.github.io/allergy-locator/"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Allergy Locator
            </a>
            , which shipped first as a real, validated US allergy-severity map. Once a second real
            dataset (healthcare access) got built the same way inside that project, the shared
            shape between the two became clear enough to actually generalize — rather than
            guessing at an abstraction from a single case.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
            Where the data comes from
          </h2>
          <p>
            Every dataset is real, free, and keyless — sourced from a public government agency
            (FBI, EPA, FEMA, CDC, USDA, Census, NOAA, BLS...) or a free public API, never scraped
            from behind a paywall or purchased from a data broker. When a source doesn&apos;t
            cover a city, or doesn&apos;t publish a field, that shows as a real, honest gap — never
            a fabricated value. See{" "}
            <Link href="/sources" prefetch={false} className="underline">
              Sources
            </Link>{" "}
            for the full per-dataset list, or this repo&apos;s own{" "}
            <code className="rounded bg-[var(--ms-surface-subtle)] px-1.5 py-0.5 text-xs text-[var(--ms-ink)]">
              data/*-methodology.md
            </code>{" "}
            files for the real coverage numbers and known gaps behind each one.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
            Add to it, or just take it
          </h2>
          <p>
            This is open source (MIT licensed) — the whole point is that you don&apos;t need
            permission to use it. Adding a new dataset means implementing one small interface
            (
            <code className="rounded bg-[var(--ms-surface-subtle)] px-1.5 py-0.5 text-xs text-[var(--ms-ink)]">
              getValue()
            </code>{" "}
            returning a 0–100 concern score plus a one-line detail, per{" "}
            <a
              href="https://github.com/mdostal/mapstack-us/blob/main/src/lib/datasets/types.ts"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              src/lib/datasets/types.ts
            </a>
            ), registering it once, and the exact same map, legend, detail panel, and year control
            all render it — zero new rendering code. Open a pull request, or fork the repo and run
            it entirely on your own:
          </p>
          <ul className="ml-4 list-disc">
            <li>
              <a
                href="https://github.com/mdostal/mapstack-us"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Source on GitHub
              </a>{" "}
              — clone it, add a dataset, open an issue, or send a pull request.
            </li>
            <li>
              <a
                href="https://github.com/mdostal/mapstack-us/blob/main/CONTRIBUTING.md"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                CONTRIBUTING.md
              </a>{" "}
              — the step-by-step walkthrough for adding a new dataset.
            </li>
            <li>
              <a
                href="https://github.com/mdostal/mapstack-us/blob/main/README.md"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                README
              </a>{" "}
              — full setup, the dataset backlog, and every principle this project runs on.
            </li>
            <li>
              Zero required backend and $0 to run — it&apos;s a static Next.js build, so a fork
              deploys anywhere for free.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ms-muted)]">
            Support this project
          </h2>
          <p>Free and open source, always. A few ways to help — or just say hi:</p>
          <ul className="ml-4 list-disc">
            <li>
              <strong className="text-[var(--ms-ink)]">Use it, star it, file an issue.</strong>{" "}
              Honestly the best support an open-source project can get. →{" "}
              <a
                href="https://tools.mdostal.com/mapstack"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                this project
              </a>
            </li>
            <li>
              <strong className="text-[var(--ms-ink)]">Hire me.</strong> I do
              fractional-CTO and consulting work — fixing and scaling tech stacks. →{" "}
              <a href="https://mdostal.com/contact" target="_blank" rel="noreferrer" className="underline">
                mdostal.com/contact
              </a>
            </li>
            <li>
              <a
                href="https://www.buymeacoffee.com/mdostal"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Buy me a coffee
              </a>{" "}
              if it saved you time.
            </li>
            <li>
              More tools like this →{" "}
              <a href="https://tools.mdostal.com" target="_blank" rel="noreferrer" className="underline">
                tools.mdostal.com
              </a>
            </li>
            <li>
              Life outside the terminal →{" "}
              <a href="https://life.mdostal.com" target="_blank" rel="noreferrer" className="underline">
                life.mdostal.com
              </a>
            </li>
            <li>
              What we&apos;re building at Firefly Events — event discovery, 8,000+ events/day
              from 7+ sources →{" "}
              <a href="https://ff.events" target="_blank" rel="noreferrer" className="underline">
                ff.events
              </a>
            </li>
          </ul>
          <p>Always up for a conversation if any of it&apos;s useful to you.</p>
        </section>

        <p className="text-xs text-[var(--ms-muted)]">
          MIT licensed. Directional, not authoritative — every layer documents its own sourcing
          and limitations; nothing here replaces official records, professional advice, or your
          own research.
        </p>
      </div>
    </main>
    </div>
  );
}
