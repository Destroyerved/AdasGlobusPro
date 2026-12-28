"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Momentum scrolling and smooth anchor navigation for the marketing tree.
 *
 * Deliberately not mounted on /admin: an admin editing a long post wants the
 * scroll position to go exactly where the OS put it, and momentum on a form
 * screen reads as lag rather than polish.
 *
 * Disabled outright under prefers-reduced-motion — hijacking the scroll is the
 * single most disorienting thing on this page for anyone who has asked the
 * system for less movement.
 *
 * Phones and tablets scroll natively, without it. Lenis on mobile fights the
 * browser's own overscroll and address-bar behaviour, and even with syncTouch
 * off its touch listeners make the browser map the touch area of every element
 * on every frame. On a slow phone that cost the homepage story 9 ms a frame.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const touch = window.matchMedia("(pointer: coarse)").matches;
    const lenis = touch
      ? null
      : new Lenis({
          lerp: 0.085,
          duration: 1.15,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.95,
          syncTouch: false,
        });

    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -96, duration: 1.1 });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top, behavior: "smooth" });
      }
    };

    document.addEventListener("click", onAnchorClick);

    let raf = 0;
    const loop = (time: number) => {
      lenis?.raf(time);
      raf = requestAnimationFrame(loop);
    };
    if (lenis) raf = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);

  return null;
}
