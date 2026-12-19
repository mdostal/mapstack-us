interface Props {
  className?: string;
}

/**
 * Hand-drawn 3-strata parallel topographic "M" brand mark for MapStack US
 * (finalized from .pHive/brand/logo-explorations/20261218T033401Z, D2 C2).
 * Uses CSS variables so the mark keeps crisp contrast across light and dark themes.
 */
export function MapStackLogo({ className = "h-8 w-8" }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="14" className="fill-[#1E3A5F] dark:fill-[#132642]" />
      <path
        d="M10 21.5H18L24.8 14L32 21L39.2 14L46 21.5H54"
        stroke="#F8FAFC"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 35.5H18L24.8 28L32 35L39.2 28L46 35.5H54"
        stroke="#F59E0B"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 49.5H18L24.8 42L32 49L39.2 42L46 49.5H54"
        stroke="#7DD3FC"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
