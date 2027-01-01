import { returnLines } from "@/components/story/returns";
import type { RegionCode } from "@/lib/regions";

/**
 * The sheet of paper beside each role on the homepage: one piece of the work
 * that person hands over. Every figure is a sample, and the page says so.
 *
 * Only the inputs are typed in. Totals are added up here, so no sheet can fail
 * to foot. The page is built with these on the server; none of it is script.
 */
export type SheetLine = {
  label: string;
  /** One for each column. An empty one stays blank. */
  cells?: string[];
  /** A total: bold, with a rule over it. */
  total?: boolean;
  /** How long this line's bar is, from 0 to 1. */
  bar?: number;
};

export type RoleSheet = {
  title: string;
  /** Whose it is, or for when. */
  of: string;
  /** The names of the columns, where there is more than one. */
  heads?: string[];
  lines: SheetLine[];
  /** What was checked at the end. */
  check: string;
};

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
const whole = (n: number) => (n < 0 ? `(${(-n).toLocaleString("en-US")})` : n.toLocaleString("en-US"));
const cents = (n: number) => {
  const text = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `(${text})` : text;
};

function reconciliation(ca: boolean): RoleSheet {
  const bank = 48210.4;
  const [inTransit, outstanding] = [3150, -2480.15];
  const adjusted = bank + inTransit + outstanding;
  return {
    title: "Bank reconciliation",
    of: "March",
    lines: [
      { label: "Balance on the statement", cells: [cents(bank)] },
      { label: "Deposits in transit", cells: [cents(inTransit)] },
      { label: ca ? "Outstanding cheques" : "Outstanding checks", cells: [cents(outstanding)] },
      { label: "Adjusted bank balance", cells: [cents(adjusted)], total: true },
      { label: "Balance in the books", cells: [cents(adjusted)] },
      { label: "Difference", cells: [cents(0)], total: true },
    ],
    check: "The bank and the books agree",
  };
}

function journal(): RoleSheet {
  const entries: [string, string, number][] = [
    ["Depreciation expense", "Accumulated depreciation", 1850],
    ["Insurance expense", "Prepaid insurance", 640],
  ];
  const total = whole(sum(entries.map(([, , n]) => n)));
  return {
    title: "Journal entries",
    of: "March 31",
    heads: ["Debit", "Credit"],
    lines: [
      ...entries.flatMap(([debit, credit, n]) => [
        { label: debit, cells: [whole(n), ""] },
        { label: credit, cells: ["", whole(n)] },
      ]),
      { label: "Total", cells: [total, total], total: true },
    ],
    check: "Debits and credits agree",
  };
}

function variance(): RoleSheet {
  const change = (a: number, b: number) => {
    const by = ((a - b) / b) * 100;
    return `${by > 0.05 ? "+" : by < -0.05 ? "−" : ""}${Math.abs(by).toFixed(1)}%`;
  };
  const revenue = [182400, 175000];
  const costs: [string, number, number][] = [
    ["Payroll", 96300, 98000],
    ["Rent", 12000, 12000],
    ["Software", 6420, 5900],
  ];
  const left = [0, 1].map((i) => revenue[i] - sum(costs.map((c) => c[i + 1] as number)));
  const line = (label: string, a: number, b: number, total?: boolean) => ({
    label,
    cells: [whole(a), whole(b), change(a, b)],
    total,
  });
  return {
    title: "Variance analysis",
    of: "March",
    heads: ["Actual", "Budget", "Change"],
    lines: [
      line("Revenue", revenue[0], revenue[1]),
      ...costs.map(([label, a, b]) => line(label, a, b)),
      line("Income", left[0], left[1], true),
    ],
    check: "Every change over 5% has a note",
  };
}

function taxReturn(country: RegionCode): RoleSheet {
  const { client, form, rows } = returnLines(country, 0);
  /* The first six lines: down to taxable income. */
  return {
    title: country === "ca" ? `${form} return` : `Form ${form}`,
    of: client,
    lines: rows.slice(0, 6).map(({ label, text, total }) => ({ label, cells: [text], total })),
    check: "Prepared, then reviewed by someone else",
  };
}

function aging(): RoleSheet {
  const ages: [string, number][] = [
    ["Not due yet", 42300],
    ["1 to 30 days late", 11850],
    ["31 to 60 days late", 4200],
    ["Over 60 days late", 1350],
  ];
  return {
    title: "Who owes you",
    of: "March 31",
    lines: [
      ...ages.map(([label, n]) => ({ label, cells: [whole(n)], bar: n / ages[0][1] })),
      { label: "Total", cells: [whole(sum(ages.map(([, n]) => n)))], total: true },
    ],
    check: "A reminder sent for everything late",
  };
}

function payroll(ca: boolean): RoleSheet {
  const gross = 24600;
  const off: [string, number][] = ca
    ? [["Income tax", -3936], ["CPP", -1376.93], ["EI", -400.98]]
    : [["Federal income tax", -2706], ["Social Security and Medicare", -1881.9], ["State income tax", -1107]];
  return {
    title: "Payroll",
    of: "March 15",
    lines: [
      { label: "Gross pay", cells: [cents(gross)] },
      ...off.map(([label, n]) => ({ label, cells: [cents(n)] })),
      { label: "Net pay", cells: [cents(gross + sum(off.map(([, n]) => n)))], total: true },
    ],
    check: "Checked before anyone is paid",
  };
}

const workpaper: RoleSheet = {
  title: "Cash workpaper",
  of: "C-1",
  lines: [
    { label: "Balance agreed to the bank's letter" },
    { label: "Open items traced to April" },
    { label: "Cutoff tested on both sides of year end" },
    { label: "Total agreed to the trial balance" },
  ],
  check: "Signed by the preparer and the reviewer",
};

const calendar: RoleSheet = {
  title: "Month-end close",
  of: "April",
  lines: [
    { label: "Bank and cards reconciled", cells: ["Day 1"] },
    { label: "Payables and receivables closed", cells: ["Day 2"] },
    { label: "Accruals and depreciation posted", cells: ["Day 3"] },
    { label: "Accounts reviewed", cells: ["Day 4"] },
    { label: "Reports sent to you", cells: ["Day 5"], total: true },
  ],
  check: "The team's work reviewed before it's sent",
};

/** The sheet for each role in lib/content.ts, by the role's name. */
export function getRoleSheets(region?: RegionCode | null): Record<string, RoleSheet> {
  const ca = region === "ca";
  return {
    Bookkeepers: reconciliation(ca),
    "Staff and junior accountants": journal(),
    "Senior accountants": variance(),
    "Tax preparers and reviewers": taxReturn(ca ? "ca" : "us"),
    "AP and AR specialists": aging(),
    "Payroll support": payroll(ca),
    "Audit support": workpaper,
    "Accounting managers and controllers": calendar,
  };
}
