import type { RegionCode } from "@/lib/regions";

/**
 * The sums behind the homepage's season planner (components/sections/SeasonPlanner.tsx).
 *
 * Every month needs some hours: the year-round work, plus that month's part of
 * the year's returns. Divided by what one person works in a month, that is how
 * many people the month needs. More than the firm has, and it is short.
 */

/** One person, one month, on a 40-hour week. */
export const MONTH_HOURS = 160;

/** Less than this over is a few extra hours in a month, not a missing person. */
const SLACK = 0.15;

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export type Firm = {
  team: number;
  individual: number;
  business: number;
  /** Hours for one return, from the documents to the review. */
  individualHours: number;
  businessHours: number;
  /** The part of the team's time that goes on everything but returns, in percent. */
  otherWork: number;
};

type Market = {
  individualForm: string;
  businessForm: string;
  /** Percent of the year's returns worked on in each month. Each row adds up to 100. */
  individualByMonth: number[];
  businessByMonth: number[];
  start: Firm;
};

/*
  U.S. individual returns: when tax professionals e-filed them in the 2026
  season, from the IRS's weekly statistics. 23.1 million were in by February 27,
  52.8 by April 3, 74.7 by May 1 and 87.2 by October 16. January's part is from
  the 2025 season, and the split between May and October is ours.

  The other three rows are our own estimates, set by the filing deadlines.
*/
export const IRS_STATISTICS =
  "https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-oct-16-2026";

const US: Market = {
  individualForm: "1040",
  businessForm: "1120-S, 1065, 1120",
  individualByMonth: [5, 21, 30, 28, 2, 2, 2, 3, 3, 4, 0, 0],
  businessByMonth: [3, 20, 30, 10, 4, 4, 5, 8, 12, 3, 1, 0],
  start: { team: 4, individual: 400, business: 80, individualHours: 4, businessHours: 12, otherWork: 50 },
};

const CANADA: Market = {
  individualForm: "T1",
  businessForm: "T2",
  individualByMonth: [1, 8, 30, 47, 4, 6, 1, 1, 1, 1, 0, 0],
  businessByMonth: [6, 8, 14, 8, 12, 22, 6, 5, 6, 5, 4, 4],
  start: { team: 4, individual: 500, business: 100, individualHours: 3, businessHours: 8, otherWork: 50 },
};

export const marketFor = (region?: RegionCode | null) => (region === "ca" ? CANADA : US);

export type Season = {
  /** People needed in each month. */
  needs: number[];
  /** Whole people missing in each month, before any of ours join. */
  short: number[];
  /** The month that needs the most people. */
  peak: number;
};

export function planSeason(firm: Firm, market: Market): Season {
  const yearRound = (firm.team * firm.otherWork) / 100;
  const needs = MONTHS.map((_, i) => {
    const hours =
      (firm.individual * firm.individualHours * market.individualByMonth[i]) / 100 +
      (firm.business * firm.businessHours * market.businessByMonth[i]) / 100;
    return yearRound + hours / MONTH_HOURS;
  });
  return {
    needs,
    short: needs.map((need) => Math.max(0, Math.ceil(need - firm.team - SLACK))),
    peak: needs.indexOf(Math.max(...needs)),
  };
}

export const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** "in March", "in March and April", "from February to April" or "in March, April and June". */
export function monthsInWords(months: number[]) {
  const names = months.map((i) => MONTHS[i]);
  if (names.length < 2) return `in ${names[0]}`;
  const inARow = months.every((m, i) => i === 0 || m === months[i - 1] + 1);
  if (inARow && names.length > 2) return `from ${names[0]} to ${names[names.length - 1]}`;
  return `in ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/* ── Handing the plan to the form at the foot of the homepage ─────────────── */

/** Sent on `window` with a PlanMessage as its detail. TrialContactBand listens. */
export const PLAN_EVENT = "agp:season-plan";
export type PlanMessage = { need: string; text: string };

const PLAN_STARTS = "Season plan:";

export function writePlan(firm: Firm, market: Market, ours: number): PlanMessage {
  const { short, peak } = planSeason(firm, market);
  const months = short.flatMap((n, i) => (n > 0 ? [i] : []));
  const count = (n: number) => n.toLocaleString("en-US");

  const lines = [
    `${PLAN_STARTS} we have ${firm.team === 1 ? "1 preparer" : `${count(firm.team)} preparers`} and file ${count(firm.individual)} individual returns (${market.individualForm}) and ${count(firm.business)} business returns (${market.businessForm}) a year.`,
    months.length
      ? `We're short ${monthsInWords(months)}, by ${people(short[peak])} in ${MONTHS[peak]}.`
      : "Our own team covers the year.",
  ];
  if (ours > 0) lines.push(`We'd like ${people(ours)} from you.`);
  lines.push(
    `Counted at ${firm.individualHours} hours for an individual return and ${firm.businessHours} for a business return, with ${firm.otherWork}% of our team's time on other work.`
  );

  return {
    need: months.length === 12 ? "A dedicated team" : "Seasonal tax staff",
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
