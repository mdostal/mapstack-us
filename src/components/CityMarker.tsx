import type { KeyboardEvent } from "react";
import type { CityPoint } from "@/components/BaseSvgMap";

interface Props {
  point: CityPoint;
  isSelected: boolean;
  fill: string;
  tooltip?: string;
  radius?: number;
  /** Optional roving tabIndex override from BaseSvgMap. Defaults to 0 when
   * `onSelect` is provided so standalone markers stay keyboard-focusable. */
  tabIndex?: number;
  onKeyDownExtra?: (e: KeyboardEvent<SVGCircleElement>) => void;
  onSelect?: () => void;
}

/** A single colored dot for one city. */
export function CityMarker({
  point,
  isSelected,
  fill,
  tooltip,
  radius,
  tabIndex,
  onKeyDownExtra,
  onSelect,
}: Props) {
  const { city, x, y } = point;
  const r = radius ?? (isSelected ? 6 : 4);
  const label = `${city.city}, ${city.state}${tooltip ? ` — ${tooltip}` : ""}`;
  const resolvedTabIndex = tabIndex !== undefined ? tabIndex : onSelect ? 0 : undefined;

  return (
    <circle
      data-city-id={city.id}
      cx={x.toFixed(2)}
      cy={y.toFixed(2)}
      r={r}
      fill={fill}
      stroke={isSelected ? "#111827" : "white"}
      strokeWidth={isSelected ? 1.5 : 0.6}
      role="button"
      aria-label={label}
      tabIndex={resolvedTabIndex}
      className={onSelect ? "cursor-pointer transition-[r] duration-150 motion-reduce:transition-none" : undefined}
      onClick={onSelect}
      onKeyDown={
        onSelect || onKeyDownExtra
          ? (e) => {
              if (onSelect && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelect();
                return;
              }
              onKeyDownExtra?.(e);
            }
          : undefined
      }
    >
      <title>{label}</title>
    </circle>
  );
}
