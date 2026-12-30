"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import type { RegionCode } from "@/lib/regions";
import {
  answer,
  count,
  hoursPerReturn,
  marketFor,
  MONTHS,
  people,
  PLAN_EVENT,
  planSeason,
  writePlan,
  type Firm,
  type PlanMessage,
} from "@/lib/season";
import { cn } from "@/lib/utils";

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/**
 * Two questions, and one answer: how many more people the visitor's firm needs,
 * and in which months. The sums are in lib/season.ts.
 */
export default function SeasonPlanner({ region }: { region?: RegionCode | null }) {
  const market = marketFor(region);
  const [firm, setFirm] = useState<Firm>(market.start);
  const season = useMemo(() => planSeason(firm, market), [firm, market]);
  const { headline, detail } = answer(season);
  const extra = season.short[season.peak];

  const send = () =>
    window.dispatchEvent(
      new CustomEvent<PlanMessage>(PLAN_EVENT, { detail: writePlan(firm, season) })
    );

  return (
    <div className="rounded-[10px] border border-border bg-white shadow-soft">
      <div className="grid gap-x-20 gap-y-7 border-b border-border p-6 sm:p-8 lg:grid-cols-2 lg:p-10">
        <Amount
          id="planner-team"
          label="Your tax preparers"
          value={firm.team}
          low={1}
          high={30}
          most={500}
          onChange={(team) => setFirm((now) => ({ ...now, team }))}
        />
        <Amount
          id="planner-returns"
          label="Tax returns a year"
          value={firm.returns}
          low={50}
          high={3000}
          step={50}
          most={50000}
          onChange={(returns) => setFirm((now) => ({ ...now, returns }))}
        />
      </div>

      <div className="grid items-center gap-x-20 gap-y-7 p-6 sm:p-8 lg:grid-cols-2 lg:p-10">
        {/* Room for two lines on a phone, so nothing below it moves */}
        <div aria-live="polite" className="min-h-[7.25rem] sm:min-h-0">
          <p className="font-display text-[1.6rem] font-bold leading-[1.15] tracking-tight text-navy-deep sm:text-[2rem]">
            {headline}
          </p>
          <p className="mt-2.5 text-[16.5px] leading-[1.6] text-ink-muted [text-wrap:balance]">{detail}</p>
        </div>

        <div className="space-y-3">
          <Row label="Your team" n={firm.team} className="text-[#2F64A8]" />
          <Row label="From us" n={extra} className="text-[#00A3A3]" />
        </div>

        <div className="lg:col-span-2">
          <p className="text-[15px] font-semibold text-navy-deep">Extra people you&apos;d need each month</p>
          <ul className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-12 sm:gap-2">
            {MONTHS.map((name, i) => {
              const n = season.short[i];
              return (
                <li
                  key={name}
                  className={cn(
                    "rounded-lg py-2.5 text-center transition-colors duration-300 sm:py-3.5",
                    n ? "bg-teal text-white" : "bg-[#F0F4F6] text-ink-muted"
                  )}
                >
                  <span className="block text-[13px]">{name.slice(0, 3)}</span>
                  <span className={cn("mt-0.5 block font-display text-[1.25rem] tabular-nums leading-tight sm:text-[1.5rem]", n && "font-bold")}>
                    {count(n)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <a href="#trial-form" onClick={send} className={buttonClasses("teal", "lg", "w-full sm:w-fit")}>
          {extra ? `Ask us for ${people(extra)}` : "Talk to us"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <p className="text-[14.5px] leading-[1.6] text-ink-muted [text-wrap:pretty]">
          This is a rough guide. We count about {Math.round(hoursPerReturn(market))} hours for each
          return, and half of your team&apos;s time for other work.
        </p>
      </div>
    </div>
  );
}

/** Up to ten people are drawn one by one. More than that, one and the number. */
function Row({ label, n, className }: { label: string; n: number; className: string }) {
  return (
    <div className="flex h-9 items-center gap-4">
      <span className="w-[4.75rem] shrink-0 text-[15px] font-semibold text-navy-deep">{label}</span>
      <span className={cn("flex min-w-0 flex-1 items-center gap-1 sm:gap-1.5", className)}>
        {Array.from({ length: n > 10 ? 1 : n }, (_, i) => (
          <svg key={i} viewBox="0 0 28 30" className="planner-person min-w-0 max-w-[2.1rem] flex-1" fill="currentColor" aria-hidden="true">
            <circle cx="14" cy="8.5" r="6.5" />
            <path d="M2.5 29v-3a8.5 8.5 0 0 1 8.5-8.5h6a8.5 8.5 0 0 1 8.5 8.5v3z" />
          </svg>
        ))}
        {n > 10 && <span className="ml-1.5 whitespace-nowrap text-[17px] font-semibold text-navy-deep">{people(n)}</span>}
        {n === 0 && <span className="text-[15px] text-ink-muted">Nobody needed</span>}
        {n > 0 && n <= 10 && <span className="sr-only">{people(n)}</span>}
      </span>
    </div>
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
      value={typing ?? count(value)}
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
  id,
  label,
  value,
  low = 0,
  high,
  most,
  step = 1,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  low?: number;
  /** Where the slider ends. Bigger numbers can be typed, up to `most`. */
  high: number;
  most: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  const part = clamp((value - low) / (high - low), 0, 1) * 100;
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-[16.5px] font-semibold leading-snug text-navy-deep">
          {label}
        </label>
        <Figure id={id} value={value} low={low} most={most} onChange={onChange} className="h-11 w-24 shrink-0 px-3.5 text-[17px]" />
      </div>
      <input
        type="range"
        aria-label={label}
        min={low}
        max={high}
        step={step}
        value={Math.min(value, high)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="planner-range mt-3"
        style={{ "--part": `${part}%` } as React.CSSProperties}
      />
    </div>
  );
}
