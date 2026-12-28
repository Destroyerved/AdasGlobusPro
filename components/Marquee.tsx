"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A row of list items that drifts sideways without end (the software logos).
 *
 * The list is drawn twice, end to end, and both copies move left by exactly one
 * list, so the loop has no seam. Each copy is at least as wide as the row.
 *
 * It holds still under the mouse, and while it's off screen: left running, two
 * unseen rows took about a third of a slow phone's frames. For visitors who ask
 * for less motion it's a plain list with every logo in view.
 *
 * Its pictures all load when the row comes near. Left to themselves, lazy
 * pictures wait until they slide into the row, and drift in blank.
 */
export default function Marquee({
  reverse = false,
  seconds,
  children,
}: {
  reverse?: boolean;
  /** Time for one full turn. */
  seconds: number;
  children: ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      ([entry]) => el.style.setProperty("--marquee", entry.isIntersecting ? "running" : "paused"),
      { rootMargin: "100px 0px" }
    );
    const load = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
        load.disconnect();
      },
      { rootMargin: "1000px 0px" }
    );
    watch.observe(el);
    load.observe(el);
    return () => {
      watch.disconnect();
      load.disconnect();
    };
  }, []);

  return (
    <div
      ref={row}
      className="mask-fade-x group flex overflow-hidden motion-reduce:[mask-image:none] motion-reduce:[-webkit-mask-image:none]"
    >
      {[false, true].map((copy) => (
        <ul
          key={String(copy)}
          aria-hidden={copy || undefined}
          style={{ animationDuration: `${seconds}s` }}
          className={cn(
            "flex min-w-full shrink-0 animate-marquee items-center justify-around [animation-play-state:var(--marquee,running)] group-hover:[animation-play-state:paused]",
            "motion-reduce:shrink motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6",
            reverse && "[animation-direction:reverse]",
            copy && "motion-reduce:hidden"
          )}
        >
          {children}
        </ul>
      ))}
    </div>
  );
}
