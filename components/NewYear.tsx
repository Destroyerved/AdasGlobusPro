import { cn } from "@/lib/utils";

/* Rays of a small firework around the middle of a 32-unit square, long and short in turn. */
const rays = (angles: number[]) =>
  angles.map((degrees, i) => {
    const angle = (degrees * Math.PI) / 180;
    const at = (r: number) =>
      `${(16 + Math.cos(angle) * r).toFixed(1)} ${(16 + Math.sin(angle) * r).toFixed(1)}`;
    return { d: `M${at(5)}L${at(i % 2 ? 9.5 : 13)}`, long: i % 2 === 0 };
  });
const ROUND = rays(Array.from({ length: 12 }, (_, i) => i * 30));
const FAN = rays([-162, -138, -114, -90, -66, -42, -18]);

/**
 * A small firework, in the logo's teal and the site's gold. As a fan, only its
 * upper half shows, so it can stand on something without covering it.
 */
export function Spark({ fan = false, className }: { fan?: boolean; className?: string }) {
  return (
    <svg
      viewBox={fan ? "0 0 32 16" : "0 0 32 32"}
      fill="none"
      aria-hidden="true"
      className={cn(fan ? "ny-spark ny-spark--fan" : "ny-spark", className)}
    >
      {(fan ? FAN : ROUND).map((ray) => (
        <path
          key={ray.d}
          d={ray.d}
          stroke={ray.long ? "#F2B544" : "#00A3A3"}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** "Happy New Year 2027", where the last figure turns over from the old year once as the page opens. */
export default function NewYearGreeting({ year, className }: { year: number; className?: string }) {
  const digits = String(year);

  return (
    <p className={cn("flex items-center gap-2.5 whitespace-nowrap text-[13px] font-semibold text-white", className)}>
      <Spark className="h-4 w-4" />
      <span>
        Happy New Year <span className="sr-only">{year}</span>
        <span aria-hidden="true" className="tabular-nums">
          {digits.slice(0, -1)}
          <span className="relative inline-block">
            <span className="ny-old absolute inset-0">{String(year - 1).slice(-1)}</span>
            <span className="ny-new inline-block">{digits.slice(-1)}</span>
          </span>
        </span>
      </span>
      <Spark className="h-4 w-4" />
    </p>
  );
}
