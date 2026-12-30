"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { getHeroContent } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";
import "./story.css";

/**
 * The homepage opening: the hero, then one working day told by scrolling. The
 * skyline beside the hero copy turns out to be the view from an office window.
 * The office and the delivery center work through the day together, from 9:00 AM
 * to 5:00 PM in the visitor's city, the same as in the Earth clock further down
 * (components/sections/EarthClock.tsx).
 *
 * `children` is the hero copy (components/sections/Hero.tsx).
 *
 *   HomeStory.tsx  the words, the two clocks and the page structure
 *   rooms.ts       the drawings: your office and the delivery center
 *   places.ts      where things stand in them
 *   skyline.ts     New York or Toronto, by region
 *   newyear.ts     the year and the fireworks over it, at New Year
 *   returns.ts     the sample tax returns on the screen and the team's card
 *   motion.ts      what moves, and when, as the page scrolls
 *   globe.ts       the globe between the two rooms
 */

/* On a phone the story starts below the first screen, so setting it up waits
   until the page is ready to use, or until the first scroll. */
function whenNeeded(run: () => void, signal: AbortSignal) {
  if (!matchMedia("(max-width: 900px)").matches || scrollY > 0) return run();
  const over = new AbortController();
  const go = () => {
    if (over.signal.aborted) return;
    over.abort();
    if (!signal.aborted) run();
  };
  ["scroll", "touchstart", "keydown"].forEach((type) =>
    addEventListener(type, go, { passive: true, signal: over.signal })
  );
  const idle = () =>
    "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 400);
  if (document.readyState === "complete") idle();
  else addEventListener("load", idle, { once: true, signal });
  signal.addEventListener("abort", () => over.abort());
}

/* The effect that sets the picture up has to run before the browser paints, or
   a visit from another page would flash the plain version. React warns about
   layout effects on the server, where neither kind runs. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* Runs as the HTML arrives, before the first paint: pins the story straight
   away. If the page's scripts have not arrived after ten seconds it lets go
   again and the story stays plain text, so nothing jumps later. */
const GO_LIVE = `(function(s){s.classList.add("is-live");setTimeout(function(){if(!s.dataset.story){s.dataset.story="plain";s.classList.remove("is-live")}},10000)})(document.currentScript.parentNode)`;

type Step = { title: ReactNode; text: string };

function getSteps(region: RegionCode | null): Step[] {
  const center = region === "ca" ? "delivery centre" : "delivery center";
  const returns = region === "ca" ? "Canadian" : region === "us" ? "U.S." : "U.S. and Canadian";
  return [
    {
      title: <>It&apos;s 9:00 AM in April, and <strong>the pile keeps growing</strong></>,
      text: "Your team is already stretched, and there are more returns on the desk than there were yesterday.",
    },
    {
      title: <>Put the work in the queue, and <strong>our team starts on it</strong></>,
      text: "Returns, reconciliations and workpapers all stay in the software you already use.",
    },
    {
      title: <>It&apos;s evening at our {center}, and <strong>the team is at work with you</strong></>,
      text: `They keep your office hours. The team logs in to your systems through a secure remote desktop, and nothing is saved on their computers.`,
    },
    {
      title: <>They work <strong>while you work</strong></>,
      text: `They know ${returns} returns, and they learned your templates and checklists before they touched a live file.`,
    },
    {
      title: <>Every return is <strong>checked three times</strong></>,
      text: "The preparer, a reviewer and an engagement manager each sign it off. If something isn't clear, they ask you on the spot.",
    },
    {
      title: <>You answer, and <strong>the pile goes down</strong></>,
      text: "You're both online and in the same files, so a question doesn't have to wait until tomorrow.",
    },
    {
      title: <>At 5:00 PM the work is ready, and <strong>you and your global team can call it a day, together</strong></>,
      text: "Try it with your own files, free for three days.",
    },
  ];
}

/* Each figure on a clock is a column of every value it can show, and motion.ts
   slides the right one into view, so telling the time redraws nothing. */
function Reel({ name, values }: { name: string; values: (string | number)[] }) {
  return (
    <b className={`reel reel--${name}`}>
      <i data-reel={name}>
        {values.map((v) => (
          <s key={v}>{v}</s>
        ))}
      </i>
    </b>
  );
}

function Clock({ place, label }: { place: "home" | "there"; label: string }) {
  return (
    <p className="story-clock" data-clock={place}>
      <span>{label}</span>
      <time>
        <Reel name="hour" values={[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]} />:
        <Reel name="ten" values={[0, 1, 2, 3, 4, 5]} />
        <Reel name="five" values={[0, 5]} />
        <Reel name="half" values={["AM", "PM"]} />
      </time>
      <small>
        <Reel name="day" values={["Tue", "Wed"]} />
      </small>
      <i className={`strip strip--${place}`} />
    </p>
  );
}

export default function HomeStory({
  region,
  newYear,
  children,
}: {
  region: RegionCode | null;
  /** The year to celebrate over the city, if it is New Year (lib/new-year.ts). */
  newYear: number | null;
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const art = useRef<HTMLDivElement>(null);
  /* The unprefixed homepage has no country yet, so it shows the default one. */
  const country: RegionCode = region ?? "us";
  const steps = getSteps(region);
  const { primaryCta, secondaryCta } = getHeroContent(region);

  useBeforePaint(() => {
    const story = root.current;
    const picture = art.current;
    if (!story || !picture || story.dataset.story === "plain") return;
    story.dataset.story = "on";
    story.classList.add("is-live");
    const left = new AbortController();
    let stop = () => {};
    /* The drawing and its motion are two files of their own, so the page itself
       stays light: they are fetched once the page works, not before. */
    Promise.all([import("./motion"), import("./rooms")]).then(
      ([{ startStory }, { storyArt }]) => {
        if (left.signal.aborted) return;
        whenNeeded(() => {
          picture.innerHTML = storyArt(country, newYear);
          stop = startStory(story, country);
        }, left.signal);
      },
      () => story.classList.remove("is-live") // not loaded: leave the plain version
    );
    return () => {
      left.abort();
      stop();
    };
  }, [country, newYear]);

  return (
    /* The classes that motion.ts and the script below set are not React's to
       compare, hence suppressHydrationWarning. */
    <section ref={root} key={country} className="story" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: GO_LIVE }} />

      <div className="story-wrap story-hero">
        {children}
        <div className="story-slot" data-slot />
      </div>

      <div className="story-track" data-track>
        <div className="story-stage" data-stage>
          <div ref={art} className="story-art" aria-hidden="true" />

          <div className="story-wrap story-steps">
            {steps.map(({ title, text }, i) => (
              <div key={i} className="step" data-step>
                <h2>{title}</h2>
                <p>{text}</p>
                {i === steps.length - 1 && (
                  <div className="step-actions">
                    <Link
                      href={localizePath(primaryCta.href, region)}
                      className="step-start group inline-flex h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-teal px-7 text-[15.5px] font-semibold text-white shadow-soft transition-colors duration-200 hover:bg-teal-deep"
                    >
                      {primaryCta.label}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                    <a
                      href={secondaryCta.href}
                      className="step-more group inline-flex items-center gap-2 text-[15.5px] font-semibold text-teal-deep underline-offset-4 transition-colors hover:text-teal hover:underline"
                    >
                      {secondaryCta.label}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="story-bar" data-bar>
            <div className="story-wrap story-bar-inner">
              <div className="story-clocks" aria-hidden="true">
                <Clock place="home" label="Your office" />
                <Clock place="there" label={region === "ca" ? "Delivery centre" : "Delivery center"} />
                <b className="story-now">
                  <i data-marker />
                </b>
              </div>
              <a className="story-skip" href="#after-story">
                Skip<span> the story</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <span id="after-story" className="story-end" />
    </section>
  );
}
