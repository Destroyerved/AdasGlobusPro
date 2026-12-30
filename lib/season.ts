import type { RegionCode } from "@/lib/regions";

/**
 * The sums behind the homepage's season calculator (components/sections/SeasonPlanner.tsx).
 *
 * Every month needs some hours: the year-round work, plus that month's part of
 * the year's returns. Divided by what one person works in a month, that is how
 * many people the month needs. More than the firm has, and it is short.
 *
 * Visitors only give the size of their team and how many returns they file.
 * Everything else is set here.
 */

/** One person, one month, on a 40-hour week. */
const MONTH_HOURS = 160;

/** The part of the team's time that goes on everything but returns. */
const OTHER_WORK = 0.5;

/** Less than this over is a few extra hours in a month, not a missing person. */
const SLACK = 0.15;

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export type Firm = {
  /** People who prepare returns. */
  team: number;
  /** Returns filed in a year, individual and business together. */
  returns: number;
};

/** One kind of return. */
type Kind = {
  /** Its part of a firm's returns. The two kinds add up to 1. */
  part: number;
  /** Hours for one, from the documents to the review. */
  hours: number;
  /** Percent of the year's returns worked on in each month. Adds up to 100. */
  byMonth: number[];
};

type Market = { individual: Kind; business: Kind; start: Firm };

/*
  U.S. individual returns: when tax professionals e-filed them in the 2026
  season, from the IRS's weekly statistics. 23.1 million were in by February 27,
  52.8 by April 3, 74.7 by May 1 and 87.2 by October 16. January's part is from
  the 2025 season, and the split between May and October is ours.

  https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-oct-16-2026

  Everything else is our own estimate: the other three rows, which follow the
  filing deadlines, the hours, and five individual returns to every business one.
*/
const US: Market = {
  individual: { part: 5 / 6, hours: 4, byMonth: [5, 21, 30, 28, 2, 2, 2, 3, 3, 4, 0, 0] },
  business: { part: 1 / 6, hours: 12, byMonth: [3, 20, 30, 10, 4, 4, 5, 8, 12, 3, 1, 0] },
  start: { team: 4, returns: 500 },
};

const CANADA: Market = {
  individual: { part: 5 / 6, hours: 3, byMonth: [1, 8, 30, 47, 4, 6, 1, 1, 1, 1, 0, 0] },
  business: { part: 1 / 6, hours: 8, byMonth: [6, 8, 14, 8, 12, 22, 6, 5, 6, 5, 4, 4] },
  start: { team: 4, returns: 600 },
};

export const marketFor = (region?: RegionCode | null) => (region === "ca" ? CANADA : US);

/** Hours for one return, whichever kind it is. */
export const hoursPerReturn = ({ individual, business }: Market) =>
  individual.part * individual.hours + business.part * business.hours;

export type Season = {
  /** Whole people missing in each month. */
  short: number[];
  /** The months with anybody missing. */
  months: number[];
  /** The month that needs the most people. */
  peak: number;
};

export function planSeason(firm: Firm, market: Market): Season {
  const needs = MONTHS.map((_, i) => {
    const hours = [market.individual, market.business].reduce(
      (sum, kind) => sum + (firm.returns * kind.part * kind.hours * kind.byMonth[i]) / 100,
      0
    );
    return firm.team * OTHER_WORK + hours / MONTH_HOURS;
  });
  const short = needs.map((need) => Math.max(0, Math.ceil(need - firm.team - SLACK)));
  return {
    short,
    months: short.flatMap((n, i) => (n > 0 ? [i] : [])),
    peak: needs.indexOf(Math.max(...needs)),
  };
}

export const count = (n: number) => n.toLocaleString("en-US");
export const people = (n: number) => (n === 1 ? "1 person" : `${count(n)} people`);
const morePeople = (n: number) => (n === 1 ? "1 more person" : `${count(n)} more people`);

/** "in March", "in March and April", "from February to April" or "in March, April and June". */
export function monthsInWords(months: number[]) {
  const names = months.map((i) => MONTHS[i]);
  if (names.length < 2) return `in ${names[0]}`;
  const inARow = months.every((m, i) => i === 0 || m === months[i - 1] + 1);
  if (inARow && names.length > 2) return `from ${names[0]} to ${names[names.length - 1]}`;
  return `in ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The answer, as a headline and a line under it. */
export function answer({ short, months, peak }: Season) {
  if (!months.length)
    return {
      headline: "Your team can handle the whole year",
      detail: "Add more returns to see when you'd need help.",
    };
  const others = months.filter((i) => i !== peak);
  return {
    headline: `You need ${morePeople(short[peak])} in ${MONTHS[peak]}`,
    detail:
      months.length === 12
        ? "You'd need help all year round."
        : others.length === 0
          ? "Your own team can handle the rest of the year."
          : others.length < 4
            ? `You'd need help ${monthsInWords(others)} too.`
            : `You'd need help in ${months.length} months of the year.`,
  };
}

/* ── Handing the plan to the form at the foot of the homepage ─────────────── */

/** Sent on `window` with a PlanMessage as its detail. TrialContactBand listens. */
export const PLAN_EVENT = "agp:season-plan";
export type PlanMessage = { need: string; text: string };

const PLAN_STARTS = "Season plan:";

export function writePlan(firm: Firm, season: Season): PlanMessage {
  const { short, months, peak } = season;
  const others = months.filter((i) => i !== peak);
  const lines = [
    `${PLAN_STARTS} ${firm.team === 1 ? "1 person prepares" : `${count(firm.team)} people prepare`} our returns, and we file about ${count(firm.returns)} a year.`,
  ];
  if (!months.length) lines.push("Our own team can handle that.");
  else {
    lines.push(`We need ${morePeople(short[peak])} in ${MONTHS[peak]}.`);
    if (months.length === 12) lines.push("We need help all year round.");
    else if (others.length > 3) lines.push(`We need help in ${months.length} months of the year.`);
    else if (others.length) lines.push(`We need help ${monthsInWords(others)} too.`);
  }
  return {
    need: !months.length ? "Not sure yet" : months.length === 12 ? "A dedicated team" : "Seasonal tax staff",
    text: lines.join(" "),
  };
}

/** Puts the plan in the notes: in place of an earlier plan, and after anything else already typed. */
export function addPlanToNotes(notes: string, plan: string) {
  const rest = notes
    .split(/\n{2,}/)
    .filter((part) => part.trim() && !part.startsWith(PLAN_STARTS));
  return [...rest, plan].join("\n\n");
}
