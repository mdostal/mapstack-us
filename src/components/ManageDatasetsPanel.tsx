"use client";

import { DATASETS } from "@/lib/datasets/registry";

interface Props {
  hiddenIds: string[];
  onChange: (hiddenIds: string[]) => void;
}

export function ManageDatasetsPanel({ hiddenIds, onChange }: Props) {
  function toggle(id: string) {
    onChange(hiddenIds.includes(id) ? hiddenIds.filter((h) => h !== id) : [...hiddenIds, id]);
  }

  const visibleCount = DATASETS.length - hiddenIds.length;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs leading-relaxed text-[var(--ms-muted)]">
        Uncheck a dataset to hide it from the add-layer pickers. Already-active layers stay on the map.
      </p>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium tabular-nums text-[var(--ms-neutral)]">
          {visibleCount} of {DATASETS.length} visible
        </span>
        <span className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange([])}
            disabled={hiddenIds.length === 0}
            className="font-medium text-[var(--ms-primary)] underline underline-offset-2 disabled:opacity-45 disabled:no-underline"
          >
            Show all
          </button>
          <button
            type="button"
            onClick={() => onChange(DATASETS.map((d) => d.id))}
            disabled={hiddenIds.length === DATASETS.length}
            className="font-medium text-[var(--ms-primary)] underline underline-offset-2 disabled:opacity-45 disabled:no-underline"
          >
            Hide all
          </button>
        </span>
      </div>
      <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto rounded-md border border-[var(--ms-border)] bg-[var(--ms-surface)] p-1.5">
        {DATASETS.map((dataset) => {
          const hidden = hiddenIds.includes(dataset.id);
          return (
            <label
              key={dataset.id}
              htmlFor={`manage-dataset-${dataset.id}`}
              className="flex min-h-[34px] cursor-pointer items-center gap-2.5 rounded px-2 py-1 text-xs font-medium text-[var(--ms-ink)] hover:bg-[var(--ms-surface-subtle)]"
            >
              <input
                id={`manage-dataset-${dataset.id}`}
                type="checkbox"
                checked={!hidden}
                onChange={() => toggle(dataset.id)}
                className="h-4 w-4 accent-[var(--ms-primary)]"
              />
              <span>{dataset.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
