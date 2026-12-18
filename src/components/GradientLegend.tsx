interface Props {
  label: string;
  colorForValue: (value: number) => string;
  lowLabel?: string;
  highLabel?: string;
  inverted?: boolean;
}

const STOPS = [0, 20, 40, 60, 80, 100];

/** Readable high-contrast scale bar with numeric tick cues (0 / 50 / 100) and
 * explicit inversion feedback so scales never rely on color alone. */
export function GradientLegend({ label, colorForValue, lowLabel, highLabel, inverted = false }: Props) {
  const gradient = `linear-gradient(to right, ${STOPS.map((v) => colorForValue(v)).join(", ")})`;

  return (
    <div className="flex flex-col gap-1">
      <span className="truncate text-xs font-medium text-[var(--ms-ink)]" title={label}>
        {label}
      </span>
      {inverted && (
        <span className="w-fit rounded-full bg-[var(--ms-secondary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ms-secondary-ink)]">
          Inverted
        </span>
      )}
      <div
        className="relative h-3 w-full overflow-hidden rounded border border-[var(--ms-border)]"
        style={{ background: gradient }}
        aria-hidden
      >
        <span className="absolute inset-y-0 left-1/2 w-px bg-[var(--ms-ink)]/25" />
      </div>
      <div className="flex justify-between gap-2 text-[11px] font-medium text-[var(--ms-muted)] tabular-nums">
        <span>0 · {lowLabel ?? "Low"}</span>
        <span>100 · {highLabel ?? "High"}</span>
      </div>
    </div>
  );
}
