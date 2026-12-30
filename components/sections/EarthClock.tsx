"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ahmedabad, officeCities, type City } from "@/lib/cities";
import { coverage } from "@/lib/content";
import { createEarth, DAY_MS, PIECES, READY, WAITING, type Place } from "@/lib/earth";
import type { RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

const HOUR = 60;
const OPENS = 9 * HOUR;
const CLOSES = 17 * HOUR;
const FULL_DAY = 24 * HOUR;

/** The visitor's own office, on their pin. Its windows are lit while both offices are open. */
function Office() {
  const windows = [
    ...[8, 12, 16].flatMap((y) => [7.5, 11.5, 15.5].map((x) => [x, y])),
    ...[16, 20].flatMap((y) => [21.5, 25].map((x) => [x, y])),
    ...[7.5, 15.5].map((x) => [x, 20]),
  ];
  return (
    <svg viewBox="0 1 34 32" className="w-[72%]" aria-hidden="true">
      <path d="M5 4.5h15V28H5z" className="fill-navy-deep" />
      <path d="M20 12.5h9V28h-9z" fill="#017e90" />
      <path d="M11 22.5h3V28h-3z" fill="#fff" />
      <path d="M2.5 28h29v1.6h-29z" className="fill-navy-deep" />
      <path d={windows.map(([x, y]) => `M${x} ${y}h2v2.5h-2z`).join("")} className="earth-lights" />
    </svg>
  );
}

const formats = new Map<string, Intl.DateTimeFormat>();
const offsets = new Map<string, number>();

/**
 * How far a time zone is from UTC, in milliseconds. Asking the browser is slow,
 * so it's asked once for every hour; clocks only change on the hour.
 */
function offset(tz: string, at: number) {
  const hour = Math.floor(at / 3_600_000) * 3_600_000;
  const key = tz + hour;
  const known = offsets.get(key);
  if (known !== undefined) return known;
  let format = formats.get(tz);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });
    formats.set(tz, format);
  }
  const part: Record<string, number> = {};
  for (const { type, value } of format.formatToParts(hour)) part[type] = Number(value);
  const found = Date.UTC(part.year, part.month - 1, part.day, part.hour % 24, part.minute) - hour;
  if (offsets.size > 500) offsets.clear();
  offsets.set(key, found);
  return found;
}

/** What the clock on the wall says in a time zone. */
function clock(tz: string, at: number) {
  const wall = new Date(at + offset(tz, at));
  const [hour, minute] = [wall.getUTCHours(), wall.getUTCMinutes()];
  return {
    minutes: hour * HOUR + minute + wall.getUTCSeconds() / 60,
    weekend: wall.getUTCDay() % 6 === 0,
    text: `${((hour + 11) % 12) + 1}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`,
  };
}

type Part = keyof typeof coverage.moments;

function partOfDay(minutes: number): Part {
  if (minutes < OPENS) return "early";
  if (minutes < FULL_DAY / 2) return "morning";
  return minutes < CLOSES ? "afternoon" : "evening";
}

const wrap = (n: number, size: number) => ((n % size) + size) % size;

/**
 * One clock for two offices: the Earth from the visitor's city to Ahmedabad,
 * with the sun on the horizon. Both offices keep the visitor's hours. Drag the
 * sun to nine and both pins light up, and until five the work goes back and
 * forth between them, whether it's day or night in Ahmedabad.
 *
 * It shows the time it really is until the visitor moves it. Everything that
 * changes while it moves is written straight to the page; React only hears about
 * a new city or a new part of the day. Nothing runs while it stands still.
 */
export default function EarthClock({
  region,
  children,
}: {
  region?: RegionCode | null;
  /** What stands under the Earth, on the same dark ground. */
  children: React.ReactNode;
}) {
  const { cities, start } = useMemo(() => officeCities(region), [region]);
  const [city, setCity] = useState(start);
  const [part, setPart] = useState<Part>("early");
  const [live, setLive] = useState(true);

  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);

  const now = useRef({
    earth: null as ReturnType<typeof createEarth>,
    pins: [] as { root: HTMLElement; needle: HTMLElement; text: HTMLElement; time: HTMLElement; wide: number }[],
    city: start,
    place: [...start.place] as Place,
    /** The moment on show, and whether that's the real time. */
    at: 0,
    live: true,
    /** Milliseconds of its own time that go by in one of ours. */
    speed: 0,
    trip: null as null | { from: number; to: number; began: number; takes: number; live: boolean },
    /** How much of the work is on show: none on a real weekend. */
    work: 1,
    weekend: false,
    drag: null as null | { id: number; x: number; y: number; time: number; moved: boolean; live: boolean },
    frame: 0,
    last: 0,
    /** When the times were last written, and where the pins were last put. */
    told: 0,
    put: "",
    part: "early" as Part,
    still: false,
  }).current;

  const paint = useCallback((moving = false) => {
    if (!now.earth?.width) return;
    const { earth, pins } = now;
    /* While it's being moved, whole five minutes are easier to read. */
    const real = now.live && !now.trip;
    const shown = real ? now.at : Math.round(now.at / 300_000) * 300_000;
    const here = clock(now.city.tz, shown);
    const there = clock(ahmedabad.tz, shown);
    const exact = clock(now.city.tz, now.at).minutes;
    const spots = earth.draw(now.at, now.place, ahmedabad.place, wrap(exact - OPENS, FULL_DAY), now.work);

    /* The pins only move when the city or the size of the page changes. */
    const put = `${spots.home.x} ${spots.away.x} ${spots.head} ${pins[0].wide}`;
    if (put !== now.put) {
      now.put = put;
      [spots.home, spots.away].forEach((spot, i) => {
        const { root, needle, text, wide } = pins[i];
        const edge = wide / 2 + 14;
        const inside = Math.min(Math.max(spot.x, edge), earth.width - edge) - spot.x;
        root.style.transform = `translate(${spot.x.toFixed(1)}px, ${spots.head.toFixed(1)}px)`;
        needle.style.transform = `scaleY(${((spot.y - spots.head) / 100).toFixed(4)})`;
        text.style.transform = `translateX(calc(-50% + ${inside.toFixed(1)}px))`;
      });
    }

    /* Nobody can read sixty times a second, and writing text is the slow part. */
    const time = performance.now();
    if (moving && time - now.told < 70) return;
    now.told = time;
    const says = `${here.text} in ${now.city.name}, ${there.text} in Ahmedabad`;
    if (handle.current && handle.current.getAttribute("aria-valuetext") !== says) {
      handle.current.setAttribute("aria-valuenow", String(Math.floor(here.minutes)));
      handle.current.setAttribute("aria-valuetext", says);
      pins[0].time.textContent = here.text;
      pins[1].time.textContent = there.text;
    }
    now.weekend = real && here.weekend;
    const next = now.weekend ? "weekend" : partOfDay(here.minutes);
    if (next !== now.part) setPart((now.part = next));
  }, [now]);

  /** Runs only while something is moving. */
  const run = useCallback(() => {
    if (now.frame) return;
    now.last = performance.now();
    const step = (time: number) => {
      const passed = Math.min(time - now.last, 50);
      now.last = time;
      let moving = false;

      if (now.trip) {
        const { from, to, began, takes, live: backToNow } = now.trip;
        const done = takes ? Math.min(1, Math.max(0, (time - began) / takes)) : 1;
        now.at = from + (to - from) * done * done * (3 - 2 * done);
        if (done < 1) moving = true;
        else {
          now.trip = null;
          if (backToNow) {
            now.at = Date.now();
            now.live = true;
            setLive(true);
          }
        }
      } else if (!now.drag && now.speed) {
        now.at += now.speed * passed;
        now.speed *= Math.exp(-passed / 380);
        if (Math.abs(now.speed) > 400) moving = true;
        else now.speed = 0;
      }

      /* A new city: the Earth and the pin glide there. */
      const near = now.still ? 1 : 1 - Math.exp(-passed / 130);
      for (const i of [0, 1] as const) {
        const rest = now.city.place[i] - now.place[i];
        if (Math.abs(rest) > 0.03) {
          now.place[i] += rest * near;
          moving = true;
        } else now.place[i] = now.city.place[i];
      }

      const rest = (now.weekend ? 0 : 1) - now.work;
      if (Math.abs(rest) > 0.01) {
        now.work += rest * near;
        moving = true;
      } else now.work += rest;

      paint(moving);
      if (now.work !== (now.weekend ? 0 : 1)) moving = true;
      now.frame = moving ? requestAnimationFrame(step) : 0;
    };
    now.frame = requestAnimationFrame(step);
  }, [now, paint]);

  const letGo = () => {
    now.trip = null;
    now.speed = 0;
    if (now.live) {
      now.live = false;
      setLive(false);
    }
  };

  const travel = useCallback(
    (to: number, backToNow = false, takes?: number) => {
      const hours = Math.abs(to - now.at) / 3_600_000;
      now.speed = 0;
      now.trip = {
        from: now.at,
        to,
        began: performance.now(),
        takes: now.still ? 0 : (takes ?? Math.min(2600, 900 + hours * 110)),
        live: backToNow,
      };
      run();
    },
    [now, run]
  );

  /** On to the next time it's `minutes` past midnight in the visitor's city. */
  const jump = (minutes: number) => {
    letGo();
    const ahead = wrap(minutes - clock(now.city.tz, now.at).minutes, FULL_DAY);
    travel(now.at + ahead * 60_000);
  };

  /** The short way round to the real time. Which day it was makes no difference. */
  const backToNow = () => {
    letGo();
    travel(now.at + wrap(Date.now() - now.at + DAY_MS / 2, DAY_MS) - DAY_MS / 2, true);
  };

  const choose = useCallback(
    (to: City) => {
      setCity(to);
      now.city = to;
      run();
    },
    [now, run]
  );

  /* Begin with the visitor's own city, if it's one of these. */
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const found = cities.find((c) => c.tz === zone || c.near?.includes(zone)) ?? start;
    now.place = [...found.place];
    choose(found);
  }, [cities, start, choose, now]);

  /* Drawn when it comes near the screen. The first time it's seen it goes once
     through a whole day, from the time it is now and back to it. */
  useEffect(() => {
    const all = box.current;
    if (!all) return;
    const find = <T extends Element>(name: string, within: Element = all) =>
      within.querySelector<HTMLElement>(`[data-part="${name}"]`) as unknown as T;
    now.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    now.at = Date.now();
    now.pins = ["home", "away"].map((name) => {
      const root = find<HTMLElement>(name);
      return {
        root,
        needle: find<HTMLElement>("needle", root),
        text: find<HTMLElement>("text", root),
        time: find<HTMLElement>("time", root),
        wide: 0,
      };
    });
    let gone = false;

    const fit = new ResizeObserver(() => {
      if (!now.earth) return;
      for (const pin of now.pins) pin.wide = pin.text.offsetWidth;
      now.earth.size(Date.now());
      paint();
      all.dataset.ready = "";
    });
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!now.still && now.live && !now.drag && !now.trip) travel(now.at + DAY_MS, true, 8000);
      },
      { threshold: 0.6 }
    );
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const map = await import("@/lib/world-map");
        if (gone) return;
        const [ours, theirs] =
          region === "ca"
            ? [map.CANADA, map.UNITED_STATES]
            : region === "us"
              ? [map.UNITED_STATES, map.CANADA]
              : [[...map.CANADA, ...map.UNITED_STATES], []];
        now.earth = createEarth(
          {
            sea: find("sea"),
            map: find("map"),
            night: find("night"),
            sun: find("sun"),
            route: find("route"),
            pieces: [...find<HTMLElement>("work").children] as HTMLElement[],
          },
          { land: [...map.OTHER_LAND, ...theirs], lit: [...ours, ...map.INDIA], lakes: map.LAKES }
        );
        now.at = Date.now();
        /* It speaks up at once when it starts to watch, and that draws the first picture. */
        for (const part of [all, ...now.pins.map((pin) => pin.text)]) fit.observe(part);
        seen.observe(all);
      },
      { rootMargin: "500px 0px" }
    );
    near.observe(all);

    const tick = setInterval(() => {
      if (document.hidden || !now.live || now.trip) return;
      now.at = Date.now();
      run();
    }, 10_000);

    return () => {
      gone = true;
      near.disconnect();
      seen.disconnect();
      fit.disconnect();
      clearInterval(tick);
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, [now, paint, run, travel, region]);

  const onDown = (e: React.PointerEvent) => {
    if (e.button || now.drag) return;
    now.trip = null;
    now.speed = 0;
    if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
    now.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, live: now.live };
  };

  const onMove = (e: React.PointerEvent) => {
    const { drag, earth } = now;
    if (!drag || drag.id !== e.pointerId || !earth?.width) return;
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    if (!drag.moved) {
      /* A finger going up or down is scrolling the page, not moving the sun. */
      if (e.pointerType === "touch" ? Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) : Math.abs(dx) < 3) return;
      drag.moved = true;
      letGo();
    }
    /* The sun stays under the pointer. It goes west as the day goes on. */
    const by = (-dx / earth.day) * DAY_MS;
    now.at += by;
    now.speed = now.speed * 0.6 + (by / Math.max(e.timeStamp - drag.time, 1)) * 0.4;
    Object.assign(drag, { x: e.clientX, y: e.clientY, time: e.timeStamp });
    run();
  };

  const onEnd = (e: React.PointerEvent) => {
    const { drag } = now;
    if (!drag || drag.id !== e.pointerId) return;
    now.drag = null;
    if (e.type === "pointercancel" && drag.moved && drag.live) return backToNow();
    if (!drag.moved && drag.live) return void run();
    if (e.type === "pointercancel" || now.still || !drag.moved || e.timeStamp - drag.time > 90) now.speed = 0;
    now.speed = Math.max(-90_000, Math.min(90_000, now.speed));
    run();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30, PageUp: 180, PageDown: -180 }[e.key];
    if (!by) return;
    e.preventDefault();
    letGo();
    const half = 1_800_000;
    now.at = Math.round(now.at / half) * half + by * 60_000;
    run();
  };

  return (
    <div className="earth-clock">
      <div className="container">
        <fieldset className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <legend className="float-left mb-3 w-full text-[15.5px] text-ink-muted lg:mb-0 lg:w-auto">
            Which city is closest to your office?
          </legend>
          <div className="flex flex-wrap gap-2">
            {cities.map((c) => (
              <label key={c.name} className="cursor-pointer">
                <input
                  type="radio"
                  name="office-city"
                  value={c.name}
                  checked={c === city}
                  onChange={() => choose(c)}
                  className="peer sr-only"
                />
                <span className="flex h-11 items-center rounded-full border border-navy-deep/25 px-4 text-[15px] font-semibold text-navy-deep transition-colors duration-300 hover:border-navy-deep peer-checked:border-navy-deep peer-checked:bg-navy-deep peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#E5F1F2]">
                  {c.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div ref={box} className="earth" data-open={part === "morning" || part === "afternoon" || undefined}>
        <div data-part="sea" className="earth-sea" />
        <canvas data-part="map" className="earth-map" aria-hidden="true" />
        <canvas data-part="night" className="earth-night" aria-hidden="true" />
        <div className="earth-sky" />
        <div data-part="sun" className="earth-sun" />
        <svg className="absolute h-full w-full" aria-hidden="true">
          <path data-part="route" className="earth-route" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 6" />
        </svg>
        <div data-part="work" aria-hidden="true">
          {Array.from({ length: PIECES }, (_, i) => (
            <i key={i} className="earth-work" />
          ))}
        </div>

        {[
          { part: "home", name: city.name, note: "Your office" },
          { part: "away", name: "Ahmedabad", note: region === "ca" ? "Our delivery centre" : "Our delivery center" },
        ].map(({ part: pin, name, note }) => (
          <div key={pin} data-part={pin} className="earth-pin">
            <span data-part="needle" className="earth-needle" />
            <span className="earth-head">
              {pin === "home" ? (
                <Office />
              ) : (
                <Image src="/assets/logo-mark-alpha.png" alt="" width={215} height={73} sizes="64px" className="w-[68%]" />
              )}
            </span>
            <p data-part="text" className="earth-text">
              <span className="block text-[14px] leading-tight text-ink-muted sm:text-[15px]">{note}</span>
              <span className="block text-[16px] font-bold leading-tight text-navy-deep sm:text-[18px]">{name}</span>
              <span
                data-part="time"
                className="mt-0.5 block font-display text-[1.75rem] font-light leading-none tracking-[-0.035em] tabular-nums text-navy-deep sm:text-[2.75rem]"
              >
                --:--
              </span>
            </p>
          </div>
        ))}

        <div
          ref={handle}
          role="slider"
          tabIndex={0}
          aria-label={`Time of day in ${city.name}`}
          aria-valuemin={0}
          aria-valuemax={FULL_DAY - 1}
          aria-valuenow={0}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onEnd}
          onPointerCancel={onEnd}
          onKeyDown={onKey}
          className="absolute inset-0 cursor-grab touch-pan-y select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand active:cursor-grabbing"
        />
      </div>

      {/* In front, so that no edge of the Earth shows between the two. */}
      <div className="relative bg-[#041B3E] text-white">
        <div className="container pb-16 pt-6 lg:pb-24">
          <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_auto] lg:items-end">
            {/* All the lines share one space, so nothing below moves as they change. */}
            <div className="grid max-w-3xl items-end text-[1.2rem] font-semibold leading-snug sm:text-[1.5rem]">
              {Object.entries(coverage.moments).map(([key, line]) => (
                <p
                  key={key}
                  className={cn(
                    "col-start-1 row-start-1 transition-opacity duration-500 motion-reduce:transition-none",
                    key === part ? "opacity-100" : "invisible opacity-0"
                  )}
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="text-[15px] text-white/75">
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                <li className="flex items-center gap-2">
                  <i className="h-2.5 w-2.5" style={{ background: WAITING }} aria-hidden="true" />
                  Being worked on
                </li>
                <li className="flex items-center gap-2">
                  <i className="h-2.5 w-2.5" style={{ background: READY }} aria-hidden="true" />
                  Ready for your review
                </li>
              </ul>
              <div className="mt-2 flex flex-wrap items-center gap-x-6">
                <p className="w-full sm:w-auto">Drag the sun, or go to</p>
                {[
                  { label: "9 AM", go: () => jump(OPENS) },
                  { label: "Noon", go: () => jump(FULL_DAY / 2) },
                  { label: "5 PM", go: () => jump(CLOSES) },
                  { label: "Now", go: backToNow, here: live },
                ].map(({ label, go, here }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={go}
                    disabled={here}
                    className="py-2.5 font-semibold text-white underline decoration-white/40 underline-offset-[5px] transition-colors hover:decoration-white disabled:text-white/60 disabled:no-underline"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
