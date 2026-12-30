"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronsUpDown, Minus, Plus } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import type { RegionCode } from "@/lib/regions";
import {
  IRS_STATISTICS,
  marketFor,
  MONTHS,
  MONTH_HOURS,
  monthsInWords,
  people,
  PLAN_EVENT,
  planSeason,
  writePlan,
  type Firm,
  type PlanMessage,
} from "@/lib/season";
import { cn } from "@/lib/utils";

const TEAM = "#2F64A8";
const OURS = "#00A3A3";
const SHORT = "#F2B544";
const MOVE = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/**
 * The visitor's own busy season: their team and their returns set how many
 * people each month needs, and adding ours closes the gap. The sums, and where
 * the numbers come from, are in lib/season.ts.
 *
 * Every bar is a finished block that only slides up and down behind the
 * column's edge, so nothing is laid out again while someone drags.
 */
export default function SeasonPlanner({ region }: { region?: RegionCode | null }) {
  const market = marketFor(region);
  const [firm, setFirm] = useState<Firm>(market.start);
  const [ours, setOurs] = useState(0);
  const [touched, setTouched] = useState(false);
  const [month, setMonth] = useState<number | null>(null);
  const [risen, setRisen] = useState(true);
  const [dragging, setDragging] = useState(false);

  const plot = useRef<HTMLDivElement>(null);
  const drag = useRef({ y: 0, ours: 0 });
  const filling = useRef<ReturnType<typeof setInterval>>();

  const { needs, short, peak } = useMemo(() => planSeason(firm, market), [firm, market]);
  const missing = short[peak];
  const left = Math.max(0, missing - ours);
  const shortMonths = short.flatMap((n, i) => (n > 0 ? [i] : []));
  const top = Math.max(needs[peak], firm.team + Math.max(1, ours)) * 1.16;
  const slide = (n: number) => `translateY(${(1 - (risen ? n / top : 0)) * 100}%)`;

  /* The bars rise when the chart comes into view. Without JavaScript they are simply there. */
  useEffect(() => {
    const el = plot.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setRisen(false);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRisen(true);
        seen.disconnect();
      },
      { threshold: 0.35 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => () => clearInterval(filling.current), []);

  const change = (part: Partial<Firm>) => {
    clearInterval(filling.current);
    setFirm((now) => ({ ...now, ...part }));
  };
  const add = (n: number) => {
    clearInterval(filling.current);
    setTouched(true);
    setOurs(clamp(n, 0, 999));
  };
  /** One after the other, so you see them arrive. */
  const fill = () => {
    clearInterval(filling.current);
    setTouched(true);
    const step = Math.max(1, Math.ceil((missing - ours) / 12));
    let now = ours;
    const next = () => {
      now = Math.min(missing, now + step);
      setOurs(now);
      if (now >= missing) clearInterval(filling.current);
    };
    filling.current = setInterval(next, 130);
    next();
  };

  const onDrag = (e: React.PointerEvent) => {
    if (!dragging || !plot.current) return;
    const person = plot.current.clientHeight / top;
    const most = Math.floor(top - firm.team);
    setOurs(clamp(Math.round(drag.current.ours + (drag.current.y - e.clientY) / person), 0, most));
  };

  const send = () =>
    window.dispatchEvent(
      new CustomEvent<PlanMessage>(PLAN_EVENT, { detail: writePlan(firm, market, ours) })
    );

  const quiet = 12 - shortMonths.length;
  let headline: string;
  let detail: string;
  if (missing === 0) {
    headline = "Your team has room all year";
    detail = "Add more returns to see when that changes.";
  } else if (left > 0) {
    const others = shortMonths.filter((i) => i !== peak);
    headline =
      ours === 0
        ? `${people(left)} short in ${MONTHS[peak]}`
        : `${left} more and ${MONTHS[peak]} is covered`;
    detail =
      others.length === 0
        ? "The rest of the year, your own team has room."
        : others.length < 4
          ? `You need more people ${monthsInWords(others)} too.`
          : `The gap runs ${monthsInWords(shortMonths)}.`;
  } else if (ours > missing) {
    headline = "Covered, with room to spare";
    detail = `${missing} of our people would be enough.`;
  } else {
    headline = `Covered with ${missing} of our people`;
    detail =
      quiet === 0
        ? "You're short in every month, so full-time staff would suit you better."
        : `Hire for it yourself, and for ${quiet === 1 ? "one month" : `${quiet} months`} there isn't enough work to go round.`;
  }

  return (
    <div className="grid overflow-hidden rounded-[10px] border border-border bg-white shadow-soft lg:grid-cols-[23.5rem_1fr] lg:grid-rows-[auto_auto_1fr]">
      <div className="p-6 pb-5 sm:p-8 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:border-l lg:border-border lg:p-10">
        {/* Room for the longest answer, so nothing below it moves */}
        <div aria-live="polite" className="min-h-[5.25rem] sm:min-h-0 [@media(max-width:374px)]:min-h-[7.5rem]">
          <p className="font-display text-[1.3rem] font-bold leading-tight tracking-tight text-navy-deep sm:text-[1.75rem]">
            {headline}
          </p>
          <p className="mt-2 text-[15.5px] leading-[1.6] text-ink-muted sm:min-h-[1.6em]">
            {detail}
          </p>
        </div>

        <Desks team={firm.team} ours={ours} empty={left} />

        <p className="mt-5 text-[13px] text-ink-muted">People needed each month</p>

        <div className="mt-3 flex gap-3">
          <div className="relative w-6 shrink-0 text-right text-[13px] font-semibold tabular-nums" aria-hidden="true">
            <Level at={slide(firm.team)} className="text-[#2F64A8]">
              {firm.team}
            </Level>
            <Level
              at={slide(firm.team + ours)}
              className={cn("text-teal-deep", ours / top < 0.09 && "opacity-0")}
            >
              {firm.team + ours}
            </Level>
          </div>

          <div
            ref={plot}
            className="relative h-[10rem] flex-1 sm:h-[14.5rem]"
            role="img"
            aria-label={`People needed each month. ${MONTHS.map((name, i) => `${name} ${needs[i].toFixed(1)}`).join(", ")}. Your team is ${firm.team}.`}
            onMouseLeave={() => setMonth(null)}
          >
            <div className="absolute inset-0 grid grid-cols-12 border-b border-navy-deep/20">
              {needs.map((need, i) => {
                const gap = Math.max(0, short[i] - ours);
                return (
                  <div
                    key={MONTHS[i]}
                    className="relative overflow-hidden px-[16%]"
                    onMouseEnter={() => setMonth(i)}
                    onClick={() => setMonth(i)}
                  >
                    <div
                      className={cn("relative h-full transition-opacity duration-200", month !== null && month !== i && "opacity-45")}
                    >
                      <Block color={SHORT} at={slide(gap > 0 ? need : 0)} i={i} />
                      <Block color={OURS} at={slide(need > firm.team ? Math.min(need, firm.team + ours) : 0)} i={i} />
                      <Block color={TEAM} at={slide(Math.min(need, firm.team))} i={i} />
                    </div>
                    <span
                      className={cn(
                        "pointer-events-none absolute inset-0 transition-[transform,opacity]",
                        MOVE,
                        gap > 0 && risen ? "opacity-100" : "opacity-0"
                      )}
                      style={{ transform: slide(need) }}
                      aria-hidden="true"
                    >
                      <span className="absolute inset-x-0 -top-6 text-center text-[13px] font-bold tabular-nums text-navy-deep">
                        {gap || ""}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <Line at={slide(firm.team)} className="border-dashed border-[#2F64A8]/60" />
            <Line at={slide(firm.team + ours)} className={cn("border-teal", ours === 0 && "opacity-0")} />
          </div>

          {/* The same thing as the plus and minus, by hand. Those are what a keyboard or a screen reader uses. */}
          <div className="relative w-9 shrink-0" aria-hidden="true">
            <div className={cn("pointer-events-none absolute inset-0 transition-transform", MOVE)} style={{ transform: slide(firm.team + ours) }}>
              <span
                className={cn(
                  "absolute right-full top-0 mr-2 -translate-y-1/2 whitespace-nowrap rounded-full bg-navy-deep px-3 py-1 text-[12.5px] font-medium text-white transition-opacity duration-300",
                  (touched || missing === 0) && "opacity-0"
                )}
              >
                Drag up
              </span>
              <span
                className={cn(
                  "pointer-events-auto absolute left-0 top-0 grid h-9 w-9 -translate-y-1/2 cursor-ns-resize touch-none select-none place-items-center rounded-full bg-teal text-white shadow-soft transition-[box-shadow] hover:ring-4 hover:ring-teal/20",
                  dragging && "ring-4 ring-teal/25"
                )}
                onPointerDown={(e) => {
                  e.preventDefault();
                  clearInterval(filling.current);
                  e.currentTarget.setPointerCapture(e.pointerId);
                  drag.current = { y: e.clientY, ours };
                  setTouched(true);
                  setDragging(true);
                }}
                onPointerMove={onDrag}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
              >
                <ChevronsUpDown className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>

        <div className="ml-9 mr-12 mt-2 grid grid-cols-12 text-center text-[12.5px] text-ink-muted" aria-hidden="true">
          {MONTHS.map((name, i) => (
            <span key={name} className={cn(month === i && "font-bold text-navy-deep")}>
              <span className="sm:hidden">{name[0]}</span>
              <span className="hidden sm:inline">{name.slice(0, 3)}</span>
            </span>
          ))}
        </div>

        <div className="mt-5 flex min-h-[2.75rem] flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border pt-4 text-[13.5px] text-ink-muted">
          {month === null ? (
            [
              [TEAM, "Your team"],
              [OURS, "Our people"],
              [SHORT, "Work with nobody to do it"],
            ].map(([color, label]) => (
              <span key={label} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color }} />
                {label}
              </span>
            ))
          ) : (
            <span>
              <strong className="font-semibold text-navy-deep">{MONTHS[month]}:</strong>{" "}
              {Math.round(needs[month] * MONTH_HOURS).toLocaleString("en-US")} hours of work, and your
              team has {(firm.team * MONTH_HOURS).toLocaleString("en-US")}
            </span>
          )}
        </div>
      </div>

      {/* On a phone the plus and minus come right under the chart, so you can see what they do */}
      <div className="order-2 border-t border-border p-6 sm:p-8 lg:order-none lg:col-start-1 lg:row-start-1 lg:border-t-0 lg:p-10 lg:pb-7">
        <div className="space-y-6">
          <Amount label="Preparers on your team" value={firm.team} low={1} high={40} most={500} onChange={(team) => change({ team })} />
          <Amount label="Individual returns a year" hint={market.individualForm} value={firm.individual} high={2000} step={10} most={50000} onChange={(individual) => change({ individual })} />
          <Amount label="Business returns a year" hint={market.businessForm} value={firm.business} high={600} step={5} most={20000} onChange={(business) => change({ business })} />
        </div>
      </div>

      <div className="order-1 border-t border-border px-6 py-5 sm:px-8 lg:order-none lg:col-start-1 lg:row-start-2 lg:mx-10 lg:px-0 lg:py-6">
        <div className="flex items-center justify-between gap-4">
          <span>
            <span id="planner-ours" className="block text-[15.5px] font-semibold text-navy-deep">
              Our people
            </span>
            <button
              type="button"
              onClick={left > 0 ? fill : () => add(0)}
              disabled={left === 0 && ours === 0}
              className="mt-0.5 text-[14.5px] font-medium text-teal-deep underline underline-offset-4 hover:text-teal disabled:invisible"
            >
              {left > 0 || ours === 0 ? "Fill the gap" : "Start again"}
            </button>
          </span>
          <div className="flex items-center gap-1" role="group" aria-labelledby="planner-ours">
            <Round label="One fewer" onClick={() => add(ours - 1)} disabled={ours === 0}>
              <Minus className="h-4 w-4" aria-hidden="true" />
            </Round>
            <output className="w-10 text-center font-display text-[1.35rem] font-bold tabular-nums text-navy-deep">
              {ours}
            </output>
            <Round label="One more" onClick={() => add(ours + 1)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </Round>
          </div>
        </div>
      </div>

      <div className="order-3 px-6 pb-7 sm:px-8 lg:order-none lg:col-start-1 lg:row-start-3 lg:self-end lg:px-10 lg:pb-10">
        <a href="#trial-form" onClick={send} className={buttonClasses("teal", "lg", "w-full")}>
          Send us this plan
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <details className="group order-4 border-t border-border bg-[#FBFCFB] px-6 py-4 text-[14.5px] text-ink-muted sm:px-8 lg:col-span-2 lg:px-10">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 font-semibold text-navy-deep underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
          How we work this out
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="grid gap-x-[5.0625rem] gap-y-6 pb-3 pt-5 lg:grid-cols-[18.5rem_1fr]">
          <div className="space-y-3">
            <Small label="Hours for an individual return" value={firm.individualHours} most={100} onChange={(individualHours) => change({ individualHours })} />
            <Small label="Hours for a business return" value={firm.businessHours} most={300} onChange={(businessHours) => change({ businessHours })} />
            <Small label="Your team's time on other work, %" value={firm.otherWork} most={100} onChange={(otherWork) => change({ otherWork })} />
          </div>
          <div className="max-w-2xl space-y-3 leading-[1.65]">
            <p>
              The hours are a starting point. Put in your own, from the first document to the final
              review. One person works {MONTH_HOURS} hours a month, without overtime.
            </p>
            {region === "ca" ? (
              <p>
                T1s are spread around April 30 and June 15, and T2s around March, June and the rest
                of the year. That spread is our own estimate. Slips and trust returns aren&apos;t
                counted.
              </p>
            ) : (
              <p>
                Individual returns are spread over the year the way tax professionals filed them in
                the 2026 season, from{" "}
                <a href={IRS_STATISTICS} target="_blank" rel="noopener noreferrer" className="text-teal-deep underline underline-offset-4 hover:text-teal">
                  IRS figures
                </a>
                . Business returns are our own estimate, set by the March 15, April 15 and September
                15 deadlines.
              </p>
            )}
          </div>
        </div>
      </details>
    </div>
  );
}

function Block({ color, at, i }: { color: string; at: string; i: number }) {
  return (
    <span
      className={cn("absolute inset-0 rounded-t-[3px] shadow-[0_-2px_0_#fff] transition-transform", MOVE)}
      style={{ background: color, transform: at, transitionDelay: `${i * 12}ms` }}
    />
  );
}

function Line({ at, className }: { at: string; className?: string }) {
  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className={cn("absolute inset-0 border-t-[1.5px] transition-[transform,opacity]", MOVE, className)} style={{ transform: at }} />
    </span>
  );
}

function Level({ at, className, children }: { at: string; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("pointer-events-none absolute inset-0 transition-[transform,opacity]", MOVE, className)} style={{ transform: at }}>
      <span className="absolute right-0 top-0 -translate-y-1/2">{children}</span>
    </span>
  );
}

/** Who sits where in the busiest month: your team, ours, and the desks with nobody at them. */
function Desks({ team, ours, empty }: { team: number; ours: number; empty: number }) {
  const all = team + ours + empty;
  /* Too many to draw one by one: one desk of each kind, and how many there are. */
  const groups = [
    [TEAM, team],
    [OURS, ours],
    ["", empty],
  ] as const;

  return (
    <div className="mt-3 flex min-h-[2rem] flex-wrap content-start items-center gap-x-1.5 gap-y-1.5 sm:mt-5" aria-hidden="true">
      {all > 20
        ? groups.map(([color, n]) =>
            n > 0 ? (
              <span key={color} className="mr-4 flex items-center gap-2 text-[15px] font-semibold tabular-nums text-navy-deep">
                <Desk color={color} />
                {n.toLocaleString("en-US")}
              </span>
            ) : null
          )
        : Array.from({ length: all }, (_, i) => (
            <Desk key={i} color={i < team ? TEAM : i < team + ours ? OURS : ""} />
          ))}
    </div>
  );
}

/** One person at a desk. Without a colour the chair is empty. */
function Desk({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 28 30" className="h-[1.9rem] w-[1.75rem] shrink-0" fill="none">
      <g stroke={SHORT} strokeWidth="1.7" strokeDasharray="2.6 2.4" strokeLinecap="round">
        <circle cx="14" cy="8" r="4.6" />
        <path d="M5.6 23v-1.6a6 6 0 0 1 6-6h4.8a6 6 0 0 1 6 6V23" />
      </g>
      <g
        className={cn("transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none", color ? "opacity-100" : "-translate-y-2 opacity-0")}
        fill={color || OURS}
      >
        <path d="M0 0h28v24H0z" fill="#fff" />
        <circle cx="14" cy="8" r="5.4" />
        <path d="M4.8 23.6v-2.2a6.8 6.8 0 0 1 6.8-6.8h4.8a6.8 6.8 0 0 1 6.8 6.8v2.2z" />
      </g>
      <path d="M1.5 26h25" stroke="#041B3C" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function Round({ label, children, ...props }: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-full border border-teal text-teal-deep transition-colors hover:bg-teal hover:text-white disabled:border-border disabled:text-ink-muted/50 disabled:hover:bg-transparent"
      {...props}
    >
      {children}
    </button>
  );
}

/** A whole number you can type. What you type counts as soon as it makes sense, and is tidied up when you leave. */
function Figure({
  id,
  value,
  low = 0,
  most,
  onChange,
  className,
}: {
  id: string;
  value: number;
  low?: number;
  most: number;
  onChange: (n: number) => void;
  className?: string;
}) {
  const [typing, setTyping] = useState<string | null>(null);
  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={typing ?? value.toLocaleString("en-US")}
      onFocus={(e) => {
        setTyping(String(value));
        const el = e.currentTarget;
        requestAnimationFrame(() => el.select());
      }}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
        setTyping(digits);
        if (digits) onChange(clamp(Number(digits), low, most));
      }}
      onBlur={() => setTyping(null)}
      className={cn(
        "rounded-lg border border-input bg-white text-right font-semibold tabular-nums text-navy-deep transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25",
        className
      )}
    />
  );
}

function Amount({
  label,
  hint,
  value,
  low = 0,
  high,
  most,
  step = 1,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  low?: number;
  /** Where the slider ends. Bigger numbers can be typed, up to `most`. */
  high: number;
  most: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  const id = `planner-${label.split(" ")[0].toLowerCase()}`;
  const part = clamp((value - low) / (high - low), 0, 1) * 100;
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-[15.5px] font-semibold leading-snug text-navy-deep">
          {label}
          {hint && <span className="block text-[13px] font-normal text-ink-muted">{hint}</span>}
        </label>
        <Figure id={id} value={value} low={low} most={most} onChange={onChange} className="h-10 w-20 shrink-0 px-3 text-[16px]" />
      </div>
      <input
        type="range"
        aria-label={label}
        min={low}
        max={high}
        step={step}
        value={Math.min(value, high)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="planner-range mt-2.5"
        style={{ "--part": `${part}%` } as React.CSSProperties}
      />
    </div>
  );
}

function Small({ label, value, most, onChange }: { label: string; value: number; most: number; onChange: (n: number) => void }) {
  const id = `planner-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id}>{label}</label>
      <Figure id={id} value={value} most={most} onChange={onChange} className="h-9 w-16 shrink-0 px-2.5 text-[16px]" />
    </div>
  );
}
