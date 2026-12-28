"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A row that drifts sideways without end (the software logos on the homepage).
 *
 * It stops while it is off screen. Left running, two unseen rows took about a
 * third of a slow phone's frames from everything else on the page.
 */
export default function Marquee({
  reverse = false,
  children,
}: {
  reverse?: boolean;
  children: ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!row.current) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        /* Empty, not "running", so that pause-on-hover still works */
        track.current?.style.setProperty("animation-play-state", entry.isIntersecting ? "" : "paused");
      },
      { rootMargin: "100px 0px" }
    );
    watch.observe(row.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={row} className="mask-fade-x pause-on-hover flex overflow-hidden">
      <div
        ref={track}
        className={cn(
          "flex shrink-0 gap-4 pr-4",
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        )}
      >
        {children}
      </div>
    </div>
  );
}
