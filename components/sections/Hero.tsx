"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useRegion } from "@/components/RegionSwitcher";
import HomeStory from "@/components/story/HomeStory";
import { getHeroContent } from "@/lib/content";
import { fadeUp, stagger } from "@/lib/motion";
import { localizePath, type RegionCode } from "@/lib/regions";

/**
 * Homepage hero.
 *
 * Light canvas with two-weight headline, free-trial CTA and role-section jump
 * link. The picture beside it is the skyline of New York or Toronto, and it is
 * the first frame of the scroll story that follows (components/story).
 */
export default function Hero({
  region = null,
  newYear = null,
}: {
  region?: RegionCode | null;
  newYear?: number | null;
}) {
  const { routeRegion } = useRegion();
  const activeRegion = region ?? routeRegion;
  const content = getHeroContent(activeRegion);
  const contactHref = localizePath(content.primaryCta.href, activeRegion);

  return (
    <HomeStory region={activeRegion} newYear={newYear}>
      <motion.div
        key={activeRegion ?? "default"}
        initial="hidden"
        animate="show"
        variants={stagger}
        className="max-w-xl py-12 sm:py-16"
        data-copy
      >
        {/* initial={false}: the headline is the page's largest text, so it is
            rendered visible in the server HTML instead of fading in after
            hydration. A hidden headline delays Largest Contentful Paint on
            slow phones (measured 16 Dec 2026). */}
        <motion.h1
          variants={fadeUp}
          initial={false}
          className="text-[2.45rem] font-light leading-[1.06] tracking-[-0.03em] text-navy-deep sm:text-5xl lg:text-[3.75rem] xl:text-[4.15rem]"
        >
          {content.headline}{" "}
          <strong className="font-bold text-navy-deep">{content.headlineBold}</strong>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="mt-6 max-w-[34em] text-[16.5px] leading-[1.6] text-ink-muted sm:text-[18px]"
        >
          {content.lead}
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"
        >
          <Link
            href={contactHref}
            className="group inline-flex h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-teal px-7 text-[15.5px] font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-deep hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            {content.primaryCta.label}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>

          <a
            href={content.secondaryCta.href}
            className="group inline-flex items-center gap-2 text-[15.5px] font-semibold text-teal-deep underline-offset-4 transition-colors hover:text-teal hover:underline"
          >
            {content.secondaryCta.label}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </motion.div>

        <motion.ul
          variants={fadeUp}
          className="mt-8 grid justify-start gap-x-6 gap-y-2.5 sm:grid-cols-[auto_auto]"
        >
          {content.chips.map((chip) => (
            <li
              key={chip}
              className="flex items-center gap-2 text-[14px] text-ink-muted"
            >
              <Check className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
              <span>{chip}</span>
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </HomeStory>
  );
}
