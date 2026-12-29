/**
 * The five services. The /services index, every /services/[slug] page and the
 * sitemap render from this file. The header menu is in lib/regions.ts and the
 * footer column in components/FooterClient.tsx: keep the names in step.
 *
 * `name` is what visitors see. `brandName` is the client's own name for the
 * service ("Spectrum of Taxes"). It said nothing about the work, so it is no
 * longer shown, but it stays in the structured data and the URLs still use it.
 *
 * Two things must stay true in any edit:
 *   · ADAS Globus Pro is not a CPA firm. It prepares; the client firm reviews,
 *     signs and files.
 *   · Numbers are the client's own ("95%", "60%+", "three times"). Do not add
 *     to them or round them.
 *
 * The Canadian tax scope was drafted from standard CRA filings, and the client
 * has not confirmed that the team does every line of it.
 */

import { spell, type RegionCode } from "@/lib/regions";

export type ServiceGroup = { name: string; items: string[] };

export type Service = {
  slug: string;
  name: string;
  brandName: string;
  /** Page headline: the light part, then the bold part. */
  heading: { title: string; strong: string };
  /** Under the headline, and on the services index. */
  summary: string;
  intro: string[];
  scope: ServiceGroup[];
  whoItsFor: string[];
  /** What arrives, and how often. */
  deliverables: { item: string; cadence: string }[];
  meta: { title: string; description: string };
};

const TAX_INTRO_END =
  "We don't sign or file anything. Your firm stays the preparer of record and has the last word.";

const WAYS_TO_WORK = (start: string): ServiceGroup => ({
  name: "Ways to work with us",
  items: [
    "Part-time: set hours each week, which is how most firms start",
    "Full-time: one person who works only for you",
    `Seasonal: starts in ${start}, finishes in May`,
    "Dedicated team: preparers, seniors and a reviewer of your own",
  ],
});

const ROLES = (tax: string, audit: string): ServiceGroup => ({
  name: "Roles",
  items: [
    "Bookkeepers",
    "Staff, junior and senior accountants",
    tax,
    "AP, AR and payroll specialists",
    audit,
    "Accounting managers and controllers",
  ],
});

const WITH_EVERY_PERSON = (software: string, training: string): ServiceGroup => ({
  name: "With every person",
  items: [
    software,
    "Working hours set to your time zone",
    "A timesheet every day and a task plan every week",
    training,
    "A trained backup who knows your files",
    "A manager's review before work reaches you",
    "A signed confidentiality agreement",
  ],
});

export const services: Service[] = [
  {
    slug: "elite-accounting-solutions",
    name: "Accounting and bookkeeping",
    brandName: "Elite Accounting Solutions",
    heading: { title: "Monthly bookkeeping", strong: "and close" },
    summary:
      "Bookkeeping and month-end close, reconciled and documented so the file is ready for an auditor.",
    intro: [
      "We keep your clients' books current and close them on your calendar. When a month is closed, the trial balance ties, every reconciliation is done and saved, and each material balance has a schedule behind it. You could hand the file to an auditor as it is.",
      "Software codes the routine transactions and matches the bank lines, and gets more than 95% of them right the first time. Our accountants deal with the rest, and the finished file is checked three times before you get it.",
    ],
    scope: [
      {
        name: "Through the month",
        items: [
          "Transaction coding and general ledger posting",
          "Bank, credit card and loan reconciliations",
          "Intercompany reconciliations",
          "Accounts payable: invoices, approvals and payment runs",
          "Accounts receivable: invoicing, aging and collections support",
        ],
      },
      {
        name: "At month-end and year-end",
        items: [
          "Close against a written checklist",
          "Supporting schedules for every material balance",
          "Fixed asset register and depreciation",
          "Inventory and cost of goods sold",
          "Consolidation of several entities, with eliminations",
        ],
      },
      {
        name: "Reports",
        items: [
          "Monthly financial statements and management accounts",
          "Cash flow reports and rolling forecasts",
          "Budget against actual, with the variances explained",
          "Power BI dashboards",
        ],
      },
      {
        name: "New clients",
        items: ["Cleanup of earlier periods", "Catch-up bookkeeping"],
      },
    ],
    whoItsFor: [
      "CPA firms that keep the books for a lot of clients",
      "Firms taking on clients with messy prior-year books",
      "Finance teams whose close keeps running late",
    ],
    deliverables: [
      { item: "Reconciled trial balance with supporting schedules", cadence: "Monthly" },
      { item: "Financial statements", cadence: "Monthly" },
      { item: "Close checklist, with open items written up", cadence: "Monthly" },
      { item: "Cash flow and working capital report", cadence: "Monthly or weekly" },
    ],
    meta: {
      title: "Outsourced Bookkeeping and Month-End Close for CPA Firms",
      description:
        "Transaction coding, reconciliations, AP and AR, and month-end close for U.S. and Canadian CPA firms, documented so the file is ready for an auditor.",
    },
  },

  {
    slug: "spectrum-of-taxes",
    name: "Tax preparation and review",
    brandName: "Spectrum of Taxes",
    heading: { title: "Tax returns prepared by us,", strong: "signed by you" },
    summary:
      "U.S. and Canadian returns for every kind of entity, prepared in your tax software and reviewed before you see them.",
    intro: [
      "Most firms can review far more returns than they can prepare. From January to April we do the preparing, so your partners and managers can spend the season reviewing.",
      "Each return arrives with its workpapers complete, the diagnostics cleared and the carryforwards tied to last year. Anything we weren't sure about is on a list for you, with the file. We work in your tax software and follow your review checklist.",
      TAX_INTRO_END,
    ],
    scope: [
      {
        name: "U.S. returns",
        items: [
          "Forms 1120 and 1120-S for corporations",
          "Form 1065 and Schedule K-1s for partnerships and LLCs",
          "Forms 1040 and 1041 for individuals, trusts and estates",
          "Forms 990 and 990-PF for non-profits and foundations",
          "Multi-state income tax, sales tax and nexus",
          "W-2s, 1099s and Forms 5471 and 5472",
        ],
      },
      {
        name: "Canadian returns",
        items: [
          "T1 for individuals and the self-employed",
          "T2 with GIFI schedules for corporations",
          "T3 for trusts and T5013 for partnerships",
          "GST/HST, QST and provincial sales tax",
          "T4, T4A and T5 slips and summaries",
          "T1135 foreign income verification",
        ],
      },
      {
        name: "In both countries",
        items: [
          "Estimated tax and installments",
          "Extensions and amended returns",
          "Draft replies to IRS and CRA notices, for you to approve",
        ],
      },
    ],
    whoItsFor: [
      "Firms turning away returns between January and April",
      "Partners who spend tax season preparing returns themselves",
      "Firms with clients in several states or provinces",
    ],
    deliverables: [
      { item: "Prepared return, diagnostics cleared", cadence: "On the turnaround we agree" },
      { item: "Workpapers, with carryforwards tied to last year", cadence: "With each return" },
      { item: "List of open questions for your reviewer", cadence: "With each return" },
      { item: "Filing calendar and extension tracking", cadence: "All year" },
    ],
    meta: {
      title: "Tax Preparation Outsourcing for U.S. and Canadian CPA Firms",
      description:
        "Offshore preparation of U.S. Forms 1040, 1120, 1120-S, 1065, 1041 and 990 and Canadian T1, T2 and T3 returns, reviewed before they reach your firm.",
    },
  },

  {
    slug: "audit-excellence",
    name: "Audit support",
    brandName: "Audit Excellence",
    heading: { title: "Audit workpapers", strong: "in your own templates" },
    summary:
      "Workpapers, testing and control documentation, prepared to your firm's methodology.",
    intro: [
      "We prepare audit sections for your team: the planning papers, the testing and the documentation, in your methodology and your templates. Our people are trained on GAAS, U.S. GAAP, PCAOB standards, AICPA guidance and Canadian accounting standards.",
      "A file can reach the right conclusion and still fail peer review because the work behind it isn't written down. So before the first engagement we learn how you build a file, how much support you expect behind a conclusion, and how you want exceptions raised.",
      "We don't issue opinions, and we're not a licensed CPA or audit firm. We prepare the work. Your firm reviews it, reaches the conclusion and signs.",
    ],
    scope: [
      {
        name: "Planning and testing",
        items: [
          "Risk assessment, materiality and audit programs",
          "Confirmations, vouching, tracing and analytical procedures",
          "Internal control narratives and flowcharts",
          "SOX 302 and 404 control testing",
          "Prior-year file review and roll-forward before fieldwork",
        ],
      },
      {
        name: "Engagements we support",
        items: [
          "Financial statement audits",
          "Compilations and reviews under SSARS",
          "Single Audits under the Uniform Guidance",
          "Employee benefit plan audits, with Form 5500 schedules",
          "Agreed-upon procedures",
          "Internal, operational and IT audits",
          "Forensic audits and due diligence",
          "SOC 2 readiness",
        ],
      },
    ],
    whoItsFor: [
      "Firms with more audit work than audit staff",
      "Firms getting ready for peer review",
      "Teams that want fieldwork prepared before they arrive on site",
    ],
    deliverables: [
      { item: "Finished workpaper sections", cadence: "On your engagement schedule" },
      { item: "Testing documentation and a list of exceptions", cadence: "With each section" },
      { item: "Control narratives and flowcharts", cadence: "For each engagement" },
      { item: "Open items and follow-ups", cadence: "Weekly during fieldwork" },
    ],
    meta: {
      title: "Audit Support Outsourcing for U.S. and Canadian CPA Firms",
      description:
        "Audit planning, workpapers, substantive testing, control documentation and SOX support, prepared in your firm's methodology and templates.",
    },
  },

  {
    slug: "dedicated-offshore-professionals",
    name: "Dedicated professionals",
    brandName: "Dedicated Offshore Accounting Professionals",
    heading: { title: "Your own accountant,", strong: "employed by us" },
    summary:
      "One accountant or a whole team, working in your software. We employ, train and supervise them.",
    intro: [
      "If you can't find the person you need locally, or don't have enough work for a full-time hire, we assign one of our accountants to your firm. They work your hours, in your software.",
      "They stay on our payroll. We take care of hiring, training, benefits and workspace, and a manager here reviews their work. You don't pay a recruiter, and you don't carry the cost if a hire goes wrong.",
      "The same person stays on your work, so they get to know your templates and your clients. A second person learns your files too, and steps in when the first is away.",
    ],
    scope: [
      WITH_EVERY_PERSON(
        "Matched to your software and your kind of work",
        "Training every year on tax law, standards and software changes"
      ),
      ROLES("Tax preparers and reviewers, U.S. and Canada", "Audit support"),
      WAYS_TO_WORK("January"),
    ],
    whoItsFor: [
      "Firms that have tried to hire locally and couldn't",
      "Firms that want a permanent offshore team",
      "Finance teams that are always one person short",
    ],
    deliverables: [
      { item: "Profiles of people who fit your role", cadence: "Within a week of scoping" },
      { item: "Onboarding on your templates", cadence: "Before any live work" },
      { item: "Timesheet and task plan", cadence: "Daily and weekly" },
      { item: "Manager's review", cadence: "On everything we deliver" },
    ],
    meta: {
      title: "Dedicated Offshore Accountants for U.S. and Canadian CPA Firms",
      description:
        "Bookkeepers, accountants, tax preparers and reviewers employed by ADAS Globus Pro, working in your software. Part-time, full-time or seasonal, with a free trial.",
    },
  },

  {
    slug: "dynamic-solutions-suite",
    name: "Full back-office suite",
    brandName: "Dynamic Solutions Suite",
    heading: { title: "Accounting, tax and audit support", strong: "from one team" },
    summary:
      "Bookkeeping, payroll, tax and audit support from one team, with one manager to call.",
    intro: [
      "When the bookkeeper, the payroll provider and the tax preparer are three different companies, somebody at your firm spends hours passing numbers between them. It's often a partner, and nobody bills for it.",
      "Here one team does all of it. The people who close a client's books also prepare the return, so they already know the file.",
    ],
    scope: [
      {
        name: "Accounting and payroll",
        items: [
          "Bookkeeping, general ledger and period-end close",
          "Payables, receivables and reconciliations",
          "Payroll, with federal, state, provincial and local filings",
          "Financial statements: income statement, balance sheet, cash flow and notes",
          "Management reports and board packs",
        ],
      },
      {
        name: "Tax and audit",
        items: [
          "Tax returns for every kind of entity",
          "Sales and use tax, including nexus in several states",
          "W-2s and 1099s, due January 31",
          "Estimated tax and tax planning analysis",
          "Audit workpapers and internal control documentation",
          "Tracking of every filing date",
        ],
      },
    ],
    whoItsFor: [
      "Firms that use two or more offshore providers today",
      "Firms that offer clients a full back office",
      "Finance teams that want accounting and tax in one place",
    ],
    deliverables: [
      { item: "Closed books and reconciled accounts", cadence: "Monthly" },
      { item: "Management reports", cadence: "Monthly" },
      { item: "Prepared returns", cadence: "On your filing calendar" },
      { item: "Timesheet and task plan", cadence: "Daily and weekly" },
    ],
    meta: {
      title: "Outsourced Accounting, Payroll, Tax and Audit Support",
      description:
        "Bookkeeping, payroll, tax, reporting and audit support from one offshore team, for U.S. and Canadian CPA firms and finance teams.",
    },
  },
];

export const serviceSlugs = services.map((s) => s.slug);

const regional: Record<RegionCode, Record<string, Partial<Service>>> = {
  us: {
    "elite-accounting-solutions": {
      summary:
        "US GAAP bookkeeping and month-end close, reconciled and documented so the file is ready for an auditor.",
      meta: {
        title: "Outsourced Bookkeeping and Month-End Close for U.S. CPA Firms",
        description:
          "Transaction coding, reconciliations, AP and AR, and US GAAP month-end close for U.S. CPA firms, documented so the file is ready for an auditor.",
      },
    },
    "spectrum-of-taxes": {
      summary:
        "Federal, state and information returns for every kind of entity, prepared in your tax software and reviewed before you see them.",
      intro: [
        "Most firms can review far more returns than they can prepare. From January to April we do the preparing, so your partners and managers can spend the season reviewing.",
        "Each return arrives with its workpapers complete, the diagnostics cleared and the carryforwards tied to last year. Anything we weren't sure about is on a list for you, with the file. We work in Drake, UltraTax CS, Lacerte, ProSeries, ProConnect or CCH Axcess, and follow your review checklist.",
        TAX_INTRO_END,
      ],
      scope: [
        {
          name: "Income tax returns",
          items: [
            "Form 1040 with Schedules A, C, D and E, K-1s and multi-state returns",
            "Forms 1120 and 1120-S, with K-1s and basis tracking",
            "Form 1065, with partners' capital accounts and K-1s",
            "Form 1041 for trusts and estates",
            "Forms 990, 990-EZ, 990-N and 990-PF for non-profits and foundations",
            "Estimated tax, extensions (Forms 4868 and 7004) and amended returns",
          ],
        },
        {
          name: "State and local tax",
          items: [
            "Multi-state income and franchise returns, with apportionment",
            "Economic nexus tracking",
            "Sales and use tax returns",
          ],
        },
        {
          name: "Information returns and foreign reporting",
          items: [
            "W-2, W-3, 1099-NEC and 1099-MISC",
            "Forms 5471, 5472 and 8865",
            "FBAR (FinCEN Form 114) and Form 8938",
            "Workpapers and draft replies for IRS notices",
          ],
        },
      ],
      whoItsFor: [
        "Firms turning away returns between January and April",
        "Partners who spend tax season preparing returns themselves",
        "Firms with multi-state clients, K-1s and foreign filings",
      ],
      meta: {
        title: "U.S. Tax Preparation Outsourcing for CPA Firms",
        description:
          "Offshore preparation of Forms 1040, 1120, 1120-S, 1065, 1041 and 990, plus state, 1099 and international returns, reviewed before they reach your firm.",
      },
    },
    "audit-excellence": {
      intro: [
        "We prepare audit sections for your team: the planning papers, the testing and the documentation, in your methodology and your templates. Our people are trained on GAAS, U.S. GAAP, PCAOB standards and AICPA guidance.",
        "A file can reach the right conclusion and still fail peer review because the work behind it isn't written down. So before the first engagement we learn how you build a file, how much support you expect behind a conclusion, and how you want exceptions raised.",
        "We don't issue opinions, and we're not a licensed CPA or audit firm. We prepare the work. Your firm reviews it, reaches the conclusion and signs.",
      ],
      meta: {
        title: "Audit Support Outsourcing for U.S. CPA Firms",
        description:
          "Audit planning, workpapers, substantive testing, SSARS and SOX 404 support, prepared in your firm's methodology and templates.",
      },
    },
    "dedicated-offshore-professionals": {
      summary:
        "One accountant or a whole team trained on U.S. GAAP and U.S. tax, working in your software. We employ, train and supervise them.",
      scope: [
        WITH_EVERY_PERSON(
          "Experience with your software: QuickBooks, Xero, UltraTax CS, Drake, Lacerte, ProConnect or CCH Axcess",
          "Training every year on federal and state tax changes, U.S. GAAP and software updates"
        ),
        ROLES("Tax preparers and reviewers", "Audit support"),
        WAYS_TO_WORK("January"),
      ],
      meta: {
        title: "Dedicated Offshore Accountants for U.S. CPA Firms",
        description:
          "Bookkeepers, accountants, tax preparers and reviewers trained for U.S. work, employed and supervised by ADAS Globus Pro, with a 3-day free trial.",
      },
    },
    "dynamic-solutions-suite": {
      scope: [
        {
          name: "Accounting and payroll",
          items: [
            "Bookkeeping, general ledger and period-end close",
            "Payables, receivables and reconciliations",
            "Payroll, with federal, state and local filings in all 50 states",
            "US GAAP financial statements: income statement, balance sheet, cash flow and notes",
            "Management reports and board packs",
          ],
        },
        {
          name: "Tax and audit",
          items: [
            "Forms 1040, 1120, 1120-S, 1065, 1041 and 990",
            "Sales and use tax, including nexus since Wayfair",
            "W-2s and 1099s, due January 31",
            "Estimated tax and tax planning analysis",
            "Audit workpapers and internal control documentation",
            "Tracking of every IRS and state filing date",
          ],
        },
      ],
      meta: {
        title: "Outsourced Accounting, Payroll, Tax and Audit Support for U.S. CPA Firms",
        description:
          "Bookkeeping, payroll, U.S. federal and state tax, reporting and audit support from one offshore team, for U.S. CPA firms.",
      },
    },
  },
  ca: {
    "elite-accounting-solutions": {
      summary:
        "ASPE or IFRS bookkeeping and month-end close, reconciled and documented so the file is ready for an auditor.",
      intro: [
        "We keep your clients' books current and close them on your calendar. When a month is closed, the trial balance ties, the GIFI codes are mapped, every reconciliation is done and saved, and each material balance has a schedule behind it. You could hand the file to a reviewer as it is.",
        "Software codes the routine transactions and matches the bank lines, and gets more than 95% of them right the first time. Our accountants deal with the rest, and the finished file is checked three times before you get it.",
      ],
      meta: {
        title: "Outsourced Bookkeeping and Month-End Close for Canadian CPA Firms",
        description:
          "Transaction coding, reconciliations, AP and AR, and ASPE or IFRS month-end close for Canadian CPA firms, documented so the file is ready for an auditor.",
      },
    },
    "spectrum-of-taxes": {
      summary:
        "T1, T2, T3, T5013 and GST/HST returns, prepared in your tax software and reviewed before you see them.",
      intro: [
        "Most firms can review far more returns than they can prepare. From late February through April we do the preparing, so your partners and managers can spend the season reviewing.",
        "Each return arrives with its GIFI schedules tied, carryforwards matched to last year's Notice of Assessment and the diagnostics cleared. Anything we weren't sure about is on a list for you, with the file. We work in Taxprep, Cantax, ProFile or DT Max, and follow your review checklist.",
        TAX_INTRO_END,
      ],
      scope: [
        {
          name: "Income tax returns",
          items: [
            "T1 with T2125, T776 and Schedule 3",
            "T2 with GIFI schedules, for CCPCs and other corporations",
            "Small business deduction, SR&ED and RDTOH schedules",
            "T3 trust returns and slips",
            "T5013 partnership returns and slips",
            "T3010 for charities, and T2 short returns for non-profits",
          ],
        },
        {
          name: "GST/HST and provincial sales tax",
          items: [
            "GST/HST returns, with input tax credits reconciled",
            "QST for Quebec",
            "Provincial sales tax for B.C., Saskatchewan and Manitoba",
          ],
        },
        {
          name: "Slips and CRA letters",
          items: [
            "T4, T4A and T5 slips and summaries, due at the end of February",
            "T1135 foreign income verification",
            "Instalments, T1 adjustments and amended T2s",
            "Draft replies to CRA review letters",
          ],
        },
      ],
      whoItsFor: [
        "Firms with too much to do between the February slips and the April 30 T1s",
        "Partners who spend tax season preparing T2s and tying out GIFI",
        "Firms with clients in several provinces",
      ],
      meta: {
        title: "Canadian Tax Preparation Outsourcing for CPA Firms",
        description:
          "Offshore preparation of T1, T2, T3, T5013 and GST/HST returns, plus T4 and T5 slips and T1135s, reviewed before they reach your firm.",
      },
    },
    "audit-excellence": {
      summary:
        "Workpapers and testing for audits, CSRE 2400 reviews and CSRS 4200 compilations, prepared to your firm's methodology.",
      intro: [
        "We prepare assurance and compilation files for your team, in your methodology and your CaseWare templates. Our people are trained on Canadian Auditing Standards, ASPE, IFRS, CSRE 2400 reviews and CSRS 4200 compilations.",
        "A file can reach the right conclusion and still fail inspection because the work behind it isn't written down. So before the first engagement we learn how you index a file, how much support you expect behind a conclusion, and how you want exceptions raised.",
        "We don't issue opinions or practice public accounting in any province. We prepare the work. Your firm reviews it, reaches the conclusion and signs.",
      ],
      scope: [
        {
          name: "Planning and testing",
          items: [
            "Risk assessment, materiality and audit programs",
            "CaseWare workpapers in your templates",
            "Confirmations, vouching, tracing and analytical procedures",
            "Internal control narratives and flowcharts",
            "ICFR and CSOX control testing",
            "Prior-year file review and roll-forward before fieldwork",
          ],
        },
        {
          name: "Engagements we support",
          items: [
            "Financial statement audits (CAS)",
            "Review engagements (CSRE 2400)",
            "Compilations (CSRS 4200)",
            "Agreed-upon procedures",
            "Not-for-profit and municipal files",
            "Pension and benefit plans",
            "Internal and IT audits",
            "Forensic work and due diligence",
            "SOC 2 readiness",
          ],
        },
      ],
      whoItsFor: [
        "Firms with more assurance work than assurance staff",
        "Firms getting ready for practice inspection",
        "Teams that want fieldwork prepared before they arrive on site",
      ],
      meta: {
        title: "Audit and Assurance Support Outsourcing for Canadian CPA Firms",
        description:
          "Workpapers, CSRS 4200 compilations, CSRE 2400 reviews and audit testing, prepared in CaseWare to your firm's methodology.",
      },
    },
    "dedicated-offshore-professionals": {
      summary:
        "One accountant or a whole team trained on Canadian standards and CRA rules, working in your software. We employ, train and supervise them.",
      scope: [
        WITH_EVERY_PERSON(
          "Experience with your software: QuickBooks, Xero, Sage, CaseWare, Taxprep, Cantax or ProFile",
          "Training every year on CRA and provincial changes, ASPE, IFRS and software updates"
        ),
        ROLES("Tax preparers and reviewers", "Assurance and compilation support"),
        WAYS_TO_WORK("February"),
      ],
      meta: {
        title: "Dedicated Offshore Accountants for Canadian CPA Firms",
        description:
          "Bookkeepers, accountants, tax preparers and reviewers trained on Canadian standards and employed by ADAS Globus Pro, with a 3-day free trial.",
      },
    },
    "dynamic-solutions-suite": {
      scope: [
        {
          name: "Accounting and payroll",
          items: [
            "Bookkeeping, general ledger and period-end close",
            "Payables, receivables and reconciliations",
            "Payroll and remittances in every province and territory",
            "ASPE or IFRS financial statements: income statement, balance sheet, cash flow and notes",
            "Management reports and board packs",
          ],
        },
        {
          name: "Tax and assurance",
          items: [
            "T1, T2 with GIFI, T3 and T5013 returns",
            "GST/HST, QST and provincial sales tax",
            "T4, T4A and T5 slips, due at the end of February",
            "CSRS 4200 compilation files and CaseWare workpapers",
            "Internal control documentation",
            "Tracking of CRA filing dates and instalments",
          ],
        },
      ],
      meta: {
        title: "Outsourced Accounting, Payroll, Tax and Assurance Support for Canadian CPA Firms",
        description:
          "Bookkeeping, Canadian payroll, CRA tax, GST/HST and assurance support from one offshore team, for Canadian CPA firms.",
      },
    },
  },
};

function forRegion(service: Service, region?: RegionCode | null): Service {
  return region ? spell({ ...service, ...regional[region][service.slug] }, region) : service;
}

export function getServices(region?: RegionCode | null): Service[] {
  return services.map((service) => forRegion(service, region));
}

export function getService(slug: string, region?: RegionCode | null) {
  const found = services.find((s) => s.slug === slug);
  return found ? forRegion(found, region) : undefined;
}

/** The services index. */
export function getServicesIntro(region?: RegionCode | null) {
  const trained =
    region === "us"
      ? "trained on U.S. GAAP and U.S. tax"
      : region === "ca"
        ? "trained on ASPE, IFRS and CRA rules"
        : "trained on U.S. and Canadian standards";
  const zones = region === "us" ? "U.S. " : region === "ca" ? "Canadian " : "U.S. and Canadian ";
  return {
    body: `Our own staff do the work, ${trained}. They use your software and your templates, and everything is checked three times before you see it.`,
    included: [
      "One named manager for your account",
      "A timesheet every day and a task plan every week",
      `A team that works your office hours, in any ${zones}time zone`,
      "More people for busy season, and fewer after it",
      "A trained second person, so leave doesn't hold up a deadline",
    ],
  };
}
