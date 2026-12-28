import { returnLines } from "@/components/story/returns";
import { spell, type RegionCode } from "@/lib/regions";

/**
 * The example papers on the service and industry pages.
 *
 * The clients are made up. Only inputs are typed in here: every total,
 * difference and percentage is worked out below, so a paper cannot fail to tie.
 */

export type PaperRow = { cells: string[]; total?: boolean; flag?: boolean };
export type PaperSheet = {
  title: string;
  ref: string;
  /** Column names. The first heads the labels and may be empty. */
  columns: string[];
  rows: PaperRow[];
  /** What the preparer wrote on it. */
  note?: string;
  /** Not signed off: a list of work still under way, or a timesheet. */
  open?: boolean;
};

const money = (n: number, cents = 0) => {
  const text = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: cents, maximumFractionDigits: cents });
  return n < 0 ? `(${text})` : text;
};
const add = (list: number[]) => list.reduce((sum, n) => sum + n, 0);
const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`;

/** Amounts in one column that add up to a total. */
const column = (lines: [string, number][], total: string, cents = 0): PaperRow[] => [
  ...lines.map(([label, n]) => ({ cells: [label, money(n, cents)] })),
  { cells: [total, money(add(lines.map(([, n]) => n)), cents)], total: true },
];

const bankReconciliation = (): PaperSheet => {
  const bank: [string, number][] = [["Balance per bank", 48212.6], ["Deposits in transit", 3150], ["Outstanding checks", -2418.35]];
  const books: [string, number][] = [["Balance per books", 48979.25], ["Bank fee, not yet recorded", -35]];
  const gap = add(bank.map(([, n]) => n)) - add(books.map(([, n]) => n));
  return {
    title: "Bank reconciliation",
    ref: "Birch Dental, June",
    columns: ["", ""],
    rows: [
      ...column(bank, "Adjusted bank balance", 2),
      ...column(books, "Adjusted book balance", 2),
      { cells: ["Difference", money(Math.round(gap * 100) / 100, 2)], total: true },
    ],
  };
};

const taxReturn = (region?: RegionCode | null): PaperSheet => {
  const { client, form, rows, ask } = returnLines(region === "ca" ? "ca" : "us", 0);
  return {
    title: client,
    ref: `Form ${form}`,
    columns: ["", ""],
    rows: rows.map((row, i) => ({ cells: [row.label, row.text], total: row.total, flag: i === ask })),
    note:
      region === "ca"
        ? "Question for you: we have no adjusted cost base for two of the share sales."
        : "Question for you: we have no cost basis for two of the stock sales.",
  };
};

const confirmations = (): PaperSheet => {
  const list: [string, number, number][] = [
    ["Alder Foods", 84200, 84200],
    ["Brightline Clinics", 41650, 41650],
    ["Cole & Sons", 36900, 35400],
    ["Dunmore Electric", 28175, 28175],
  ];
  const ledger = add(list.map((l) => l[1]));
  const confirmed = add(list.map((l) => l[2]));
  return {
    title: "Receivables confirmations",
    ref: "Workpaper C-3",
    columns: ["Customer", "Ledger", "Confirmed", "Difference"],
    rows: [
      ...list.map(([name, a, b]) => ({ cells: [name, money(a), money(b), money(a - b)], flag: a !== b })),
      { cells: ["Total", money(ledger), money(confirmed), money(ledger - confirmed)], total: true },
    ],
    note: "Cole & Sons: a credit note dated July 2 for goods returned in June. Adjustment proposed on C-4.",
  };
};

const closeCalendar = (region?: RegionCode | null): PaperSheet => ({
  title: "June close",
  ref: "Larkin Supply",
  columns: ["Task", "Due", "Status"],
  open: true,
  rows: [
    ["Bank and card reconciliations", "Day 2", "Done"],
    ["Payables cut-off", "Day 3", "Done"],
    ["Payroll journal", "Day 3", "Done"],
    ["Accruals and prepaids", "Day 4", "Done"],
    [region === "ca" ? "GST/HST return" : "Sales tax return", "Day 5", "In review"],
    ["Reports to you", "Day 6", "Next"],
  ].map((cells) => ({ cells })),
});

const timesheet = (region?: RegionCode | null): PaperSheet => {
  const form = region === "ca" ? "T1" : "1040";
  const list: [string, string, number][] = [
    [`Form ${form} preparation`, "Hartley", 2.5],
    ["Second return", "Moreno", 2],
    ["Bank reconciliations", "Birch Dental", 1.75],
    ["Review notes cleared", "Whitfield", 1.25],
    ["Call with your reviewer", "", 0.5],
  ];
  return {
    title: "Timesheet",
    ref: "Tuesday",
    columns: ["Work", "Client", "Hours"],
    open: true,
    rows: [
      ...list.map(([work, client, hours]) => ({ cells: [work, client, hours.toFixed(2)] })),
      { cells: ["Total", "", add(list.map((l) => l[2])).toFixed(2)], total: true },
    ],
  };
};

const standardCost = (): PaperSheet => {
  const list: [string, number, number][] = [
    ["Materials", 186000, 188650],
    ["Labor", 92400, 95180],
    ["Variable overhead", 48300, 47650],
    ["Fixed overhead", 73500, 79200],
  ];
  const standard = add(list.map((l) => l[1]));
  const actual = add(list.map((l) => l[2]));
  return {
    title: "Cost variances",
    ref: "Plant 2, June",
    columns: ["", "Standard", "Actual", "Variance"],
    rows: [
      ...list.map(([name, a, b]) => ({ cells: [name, money(a), money(b), money(a - b)], flag: name === "Fixed overhead" })),
      { cells: ["Total", money(standard), money(actual), money(standard - actual)], total: true },
    ],
    note: "Line 3 stood idle for nine days. That overhead is expensed this month, so it stays out of inventory.",
  };
};

const deferredRevenue = (): PaperSheet => {
  const billed = [96000, 118500, 88200];
  const earned = [74300, 79850, 84100];
  const opening = [412000];
  const closing = billed.map((b, i) => {
    const end = opening[i] + b - earned[i];
    opening.push(end);
    return end;
  });
  return {
    title: "Deferred revenue",
    ref: "Second quarter",
    columns: ["", "April", "May", "June"],
    rows: [
      { cells: ["Opening balance", ...opening.slice(0, 3).map((n) => money(n))] },
      { cells: ["Billed", ...billed.map((n) => money(n))] },
      { cells: ["Recognized", ...earned.map((n) => money(-n))] },
      { cells: ["Closing balance", ...closing.map((n) => money(n))], total: true },
    ],
    note: "June ties to the contract list, customer by customer.",
  };
};

const departments = (): PaperSheet => {
  const list: [string, number, number][] = [
    ["Rooms", 486200, 128900],
    ["Food and beverage", 164750, 139300],
    ["Events", 58400, 31200],
  ];
  const revenue = add(list.map((l) => l[1]));
  const cost = add(list.map((l) => l[2]));
  return {
    title: "Profit by department",
    ref: "June, USALI format",
    columns: ["", "Revenue", "Direct cost", "Profit"],
    rows: [
      ...list.map(([name, a, b]) => ({ cells: [name, money(a), money(b), money(a - b)] })),
      { cells: ["Total", money(revenue), money(cost), money(revenue - cost)], total: true },
    ],
    note: `Food and beverage kept ${percent(164750 - 139300, 164750)} of its revenue. Rooms kept ${percent(486200 - 128900, 486200)}.`,
  };
};

const primeCost = (): PaperSheet => {
  const list: [string, number, number, number][] = [
    ["Main Street", 48200, 14320, 14020],
    ["Harbor", 39650, 11780, 11610],
    ["Airport", 52900, 18940, 15710],
  ];
  const sales = add(list.map((l) => l[1]));
  const food = add(list.map((l) => l[2]));
  const labor = add(list.map((l) => l[3]));
  return {
    title: "Weekly prime cost",
    ref: "Week 26",
    columns: ["Location", "Sales", "Food", "Labor", "Prime"],
    rows: [
      ...list.map(([name, s, f, l]) => ({
        cells: [name, money(s), money(f), money(l), percent(f + l, s)],
        flag: (f + l) / s > 0.62,
      })),
      { cells: ["Total", money(sales), money(food), money(labor), percent(food + labor, sales)], total: true },
    ],
    note: `Airport: food was ${percent(18940, 52900)} of sales. The other two were under 30%.`,
  };
};

const payout = (): PaperSheet => ({
  title: "Amazon payout",
  ref: "June 1 to 14",
  columns: ["", ""],
  rows: column(
    [
      ["Sales", 84320],
      ["Refunds", -3915],
      ["Referral fees", -12648],
      ["Fulfillment fees", -11274],
      ["Advertising", -6180],
      ["Storage", -1142],
    ],
    "Paid to your bank"
  ),
  note: "Sales are booked at the full amount, and each fee goes to its own account.",
});

const PAPERS: Record<string, (region?: RegionCode | null) => PaperSheet> = {
  "dynamic-solutions-suite": closeCalendar,
  "elite-accounting-solutions": bankReconciliation,
  "spectrum-of-taxes": taxReturn,
  "audit-excellence": confirmations,
  "dedicated-offshore-professionals": timesheet,
  manufacturing: standardCost,
  "it-software-tech-services": deferredRevenue,
  hospitality: departments,
  "qsr-restaurants-food-chains": primeCost,
  "e-commerce": payout,
};

/** The example for a service or industry page, by its slug. */
export function paperFor(slug: string, region?: RegionCode | null): PaperSheet | null {
  const build = PAPERS[slug];
  return build ? spell(build(region), region) : null;
}
