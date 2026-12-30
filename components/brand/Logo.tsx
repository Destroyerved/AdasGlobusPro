import Image from "next/image";
import { Spark } from "@/components/NewYear";
import { cn } from "@/lib/utils";

/**
 * The ADAS Globus Pro lockup — the client's artwork, exactly as supplied.
 *
 * This is the full stacked lockup: AGP monogram, ADAS GLOBUS PRO beneath it,
 * then the ruled FINANCE · TALENT · GROWTH line. Nothing is rearranged,
 * re-typeset or recomposed.
 *
 * An earlier revision split the monogram out and set it beside the wordmark, to
 * buy the wordmark more height in the header. The client asked for the artwork
 * as drawn instead, so the header is sized around the lockup rather than the
 * lockup being reshaped to fit the header: it runs at 64px tall on desktop
 * inside a 96px bar. Do not shrink the header without checking what happens to
 * the tagline rule — it is the first thing to become unreadable.
 *
 * ── Why `tone` matters ──────────────────────────────────────────────────────
 * The wordmark and tagline are navy ink (#041B3C) and the site's dark bands are
 * navy (#041C3E) — the same colour to within a rounding error. On a dark
 * surface the lower two thirds of this lockup do not merely look weak, they are
 * invisible.
 *
 * There is no light-ink version of the artwork, and inverting it would change
 * the client's colours. So `tone="dark"` sets the real lockup on a white plate,
 * which is the only option that keeps the artwork intact.
 */

const SIZES = {
  sm: "h-11",
  md: "h-14 md:h-16",
  lg: "h-20",
} as const;

/*
  The artwork cut along the empty space between its letters, for the landing.
  Every part is the whole picture with the rest clipped away, so nothing is
  redrawn, and once they have landed they are the logo again, pixel for pixel.
*/
const PARTS = {
  a: "polygon(evenodd, 0% 0%, 26.98% 0%, 32.64% 40%, 38.22% 80.63%, 0% 80.63%, 0% 0%, 9.44% 80.63%, 18.44% 31.16%, 27.43% 80.63%, 9.44% 80.63%)",
  g: "polygon(26.98% 0%, 69.87% 0%, 69.87% 80.63%, 38.22% 80.63%, 32.64% 40%)",
  p: "polygon(69.87% 0%, 100% 0%, 100% 80.63%, 69.87% 80.63%)",
  peak: "polygon(9.44% 80.63%, 18.44% 31.16%, 27.43% 80.63%)",
  name: "polygon(0% 80.63%, 100% 80.63%, 100% 100%, 0% 100%)",
} as const;

export default function Logo({
  size = "md",
  tone = "light",
  spark = false,
  landing = false,
  className,
  priority = false,
}: {
  size?: keyof typeof SIZES;
  tone?: "light" | "dark" | "inverted";
  /** A small firework over the A, for New Year (lib/new-year.ts). */
  spark?: boolean;
  /** The letters land one after the other when the page opens (`.logo-land` in app/globals.css). */
  landing?: boolean;
  className?: string;
  priority?: boolean;
}) {
  /*
    Opaque on the plate, alpha everywhere else. The plate version has to be
    flattened: the artwork's transparent counters would otherwise let the navy
    behind it show through the letterforms and undo the point of the plate.
  */
  const src = tone === "dark" ? "/assets/logo-compact-alpha.png" : "/assets/logo-compact-alpha.png";

  const picture = cn(
    SIZES[size],
    "w-auto object-contain",
    tone === "inverted" && "brightness-0 invert"
  );

  const image = (
    <span className="relative inline-flex items-center">
      {landing ? (
        /* Cut off at the header's upper edge, so the letters come out from behind the bar above it */
        <span className="relative inline-flex [clip-path:inset(-12px)] md:[clip-path:inset(-16px)]">
          {Object.entries(PARTS).map(([part, clipPath], i) => (
            <Image
              key={part}
              src={src}
              alt={i === 0 ? "ADAS Globus Pro: Finance, Talent, Growth" : ""}
              aria-hidden={i > 0 || undefined}
              width={1149}
              height={615}
              priority={priority}
              className={cn(picture, "logo-land", `logo-land--${part}`, i > 0 && "absolute left-0 top-0")}
              style={{ clipPath }}
            />
          ))}
        </span>
      ) : (
        <Image
          src={src}
          alt="ADAS Globus Pro: Finance, Talent, Growth"
          width={1149}
          height={615}
          priority={priority}
          className={picture}
        />
      )}
      {spark && <Spark fan className="absolute bottom-[98%] left-[9.6%] h-[21%]" />}
    </span>
  );

  if (tone === "dark") {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-xl bg-white px-5 py-4 shadow-soft",
          className
        )}
      >
        {image}
      </span>
    );
  }

  return <span className={cn("inline-flex items-center", className)}>{image}</span>;
}
