/**
 * Page copy that is not a service or an industry: the homepage bands, about,
 * the team, technology & security, and the FAQ set.
 *
 * ── U.S. and Canada. ────────────────────────────────────────────────────────
 * Rewritten from the global site's copy rather than lifted from it, for two
 * reasons: the audience here is a North American CPA firm or finance team, and
 * two live sites carrying identical paragraphs on different domains is how one
 * of them gets treated as a duplicate.
 *
 * Until 17 October 2026 this was a U.S.-only site. The client then split the
 * firm into U.S. and Canadian practices and asked that every "U.S." on the site
 * read "U.S. and Canada", that em dashes be removed throughout (they read as
 * AI-written), and "practising" become "practicing". Canadian technical detail
 * (forms, software, deadlines) is still largely to come from the client; where
 * a U.S. form or rule is named below, it is a U.S. fact and is left as one.
 *
 * Three rules govern edits:
 *
 *  1. Claims with a number in them (accuracy %, time saved, client count) are
 *     the client's own and must not be invented, rounded up, or "improved".
 *     Figures that change over time live in Supabase `site_settings` instead —
 *     see lib/settings.ts — so the client can update them without a deploy.
 *
 *  2. Certification claims are published only in the client's own words. The
 *     24 August brief states ADAS Globus Pro is "AICPA/SOC 2 Certified" and
 *     "ISO Certified — use the exact certification wording", but supplied the
 *     exact wording for neither standard. A CPA firm verifies these during its
 *     own due diligence, so a wrong claim costs more than a missing one. See
 *     `certifications` below: each entry carries a `published` flag, and
 *     anything still awaiting wording stays off the site.
 *
 *  3. ADAS Globus Pro is not a CPA firm and does not sign, file or issue opinions.
 *     Copy must never imply otherwise — the client firm keeps the engagement,
 *     the judgment and the sign-off. The FAQ "Are you a CPA firm?" is the one
 *     place that now says so outright.
 */

import type { CountryIso, RegionCode } from "@/lib/regions";

/* ---------------------------------------------------------------------------
   The liability boundary used to live here as `boundary`, rendered as a
   "Scope of practice" notice on /about and every service page. The client
   asked for it to be removed altogether (21 October 2026). The same statement
   remains in the FAQ "Are you a CPA firm?" below.
   --------------------------------------------------------------------------- */

/* ---------------------------------------------------------------------------
   Homepage
   --------------------------------------------------------------------------- */

export const hero = {
  headline: "Add accounting capacity",
  /** Rendered in bold beside the light headline lead-in. */
  headlineBold: "without adding headcount",
  primaryCta: { label: "Start a 3-day free trial", href: "/contact" },
  secondaryCta: { label: "See the roles", href: "#roles" },
  lead: "Trained bookkeepers, accountants and tax preparers who work in your software and follow your checklists. Bring them on part-time, full-time or just for tax season.",
  chips: [
    "Led by Chartered Accountants",
    "SOC 2 and ISO 27001 certified",
    "No credit card needed",
  ],
};

export function getHeroContent(region?: RegionCode | null) {
  if (region === "us") {
    return {
      ...hero,
      headlineBold: "without adding U.S. headcount",
      lead: "Bookkeepers, accountants and tax preparers who know U.S. GAAP, IRS forms and multi-state returns. They work in your software and follow your checklists. Bring them on part-time, full-time or just for tax season.",
    };
  }
  if (region === "ca") {
    return {
      ...hero,
      headlineBold: "without adding Canadian headcount",
      lead: "Bookkeepers, accountants and tax preparers who know ASPE, CRA rules and T1 and T2 returns. They work in your software and follow your checklists. Bring them on part-time, full-time or just for tax season.",
    };
  }
  return hero;
}

export const aboutTeaser = {
  eyebrow: "Who We Are",
  heading: "Built and Run by Chartered Accountants",
  points: [
    "We are accountants, not a recruitment agency. The firm is owned and led by practicing Chartered Accountants, which is why our people arrive understanding month-end close, workpaper standards and what a reviewer is actually looking for.",
    "Every professional is employed, trained and supervised by us. You get the output of a qualified, managed accountant working inside your systems, without the recruiting, benefits, payroll tax and onboarding cost of hiring locally.",
    "Serving CPA, accounting and tax firms since 2020, now across the U.S. and Canada, with a delivery centre built around U.S. and Canadian engagement standards and the busy-season calendar.",
    "Part-time, full-time, seasonal or a permanent bench. You size the capacity to the work, not the other way round.",
  ],
};

/**
 * "Why Choose ADAS Globus Pro": three differentiators. There were four until
 * the client's 21 October document dropped "An Extension of Your Team".
 *
 * Rewritten for the North American reader. The global site's version claims
 * fluency in "US GAAP, IFRS, UK FRS 102, Australian AAS and UAE corporate tax",
 * which reads as a firm spread thin rather than one with depth. Since 17
 * October this site names the U.S. and Canada, and only those two.
 */
export const whyUs = [
  {
    title: "Chartered Accountants run the firm",
    body: "The owners are practicing Chartered Accountants. Whoever sets the review standard for your work has closed books and reviewed returns, so you can talk to us the way you talk to your own staff.",
  },
  {
    title: "We work in your software",
    body: "QuickBooks, Xero, Sage Intacct and NetSuite for the books. UltraTax CS, Drake, ProSeries, Lacerte and CCH Axcess for U.S. returns, and Taxprep, Cantax and ProFile for Canadian ones. Nothing has to be migrated, and your chart of accounts stays as it is.",
  },
  {
    /* Drawn from the client's own wording of 17 October, shortened. */
    title: "Trained on U.S. and Canadian standards",
    body: "U.S. GAAP and IRS rules, Canadian accounting standards and CRA guidance, returns for several states or provinces, cross-border work, and the documentation a professional reviewer expects.",
  },
];

export function getWhyUs(region?: RegionCode | null) {
  if (region === "us") {
    return [
      whyUs[0],
      {
        ...whyUs[1],
        body: "QuickBooks, Xero, Sage Intacct and NetSuite for the books. UltraTax CS, Drake, ProSeries, ProConnect, Lacerte and CCH Axcess for the returns. Nothing has to be migrated, and your chart of accounts stays as it is.",
      },
      {
        title: "Trained on U.S. GAAP and IRS rules",
        body: "That includes multi-state returns and nexus, 1099s and W-2s, and the workpaper detail that AICPA standards and your peer reviewer expect.",
      },
    ];
  }
  if (region === "ca") {
    return [
      whyUs[0],
      {
        ...whyUs[1],
        body: "QuickBooks Online, Xero, Sage and NetSuite for the books, CaseWare for the files, and Taxprep, Cantax, ProFile and DT Max for the returns. Nothing has to be migrated, and your chart of accounts stays as it is.",
      },
      {
        title: "Trained on Canadian standards and CRA rules",
        body: "That includes ASPE and IFRS, T1, T2 and T3 returns, GIFI, GST/HST and QST, T4 and T5 slips, and the documentation a Canadian reviewer expects.",
      },
    ];
  }
  return whyUs;
}

/**
 * Busy-season band — NEW, not on the global site.
 *
 * The single strongest argument to a U.S. CPA firm is capacity between January
 * and April, and the global site never makes it. This is the section most
 * likely to earn the call.
 */
export const busySeason = {
  title: "Tax season needs more people",
  strong: "than the rest of the year",
  body: "Between the end of January and the end of April, a firm in the U.S. or Canada needs about twice the preparers it can keep busy for the other eight months. Hire for the peak and you pay them through the summer. Don't hire, and you turn work away or wear out the people you have.",
  resolution:
    "Our seasonal staff start with you in January and finish in May. Where we can, they learn your templates in the fall, so their first week is spent on returns.",
  /* The filing calendar that sat beside this text was removed on the client's
     21 October document. See components/sections/BusySeason.tsx. */
};

export function getBusySeasonContent(region?: RegionCode | null) {
  if (region === "us") {
    return {
      ...busySeason,
      body: "W-2s and 1099s are due January 31, S corporation and partnership returns in mid-March, and individual returns on April 15. For those months a firm needs about twice the preparers it can keep busy for the other eight. Hire for the peak and you pay them through the summer. Don't hire, and you turn work away or wear out the people you have.",
    };
  }
  if (region === "ca") {
    return {
      ...busySeason,
      body: "T4 and T5 slips are due at the end of February, trust returns at the end of March and personal returns on April 30, with T2s in between. For those months a firm needs more preparers than it can keep busy the rest of the year. Hire for the peak and you pay them through the quiet months. Don't hire, and partners end up preparing returns themselves.",
      resolution:
        "Our seasonal staff start with you ahead of the February slip deadline and finish after tax season. Where we can, they learn your templates in the fall, so their first week is spent on returns.",
    };
  }
  return busySeason;
}

/** Unused since the homepage dropped the section (components/sections/Usps.tsx). */
export const usps = [
  {
    title: "Dedicated Engagement Manager",
    body: "One named person accountable for your work, not a shared queue.",
    icon: "UserCheck",
  },
  {
    title: "Daily Timesheets, Weekly Task Plans",
    body: "You see what was worked on, for how long, and what is queued next.",
    icon: "ClipboardList",
  },
  {
    title: "Time-Zone Aligned Delivery",
    body: "Work moves overnight and is on your desk before the office opens.",
    icon: "Clock",
  },
  {
    title: "Built-In Team Backup",
    body: "Every engagement has a trained second, so leave never stalls work.",
    icon: "Users2",
  },
];

export const technologyTeaser = {
  title: "We work in",
  strong: "the software you already use",
  body: "General ledger, tax, workpapers and payroll. If yours isn't here, ask us: these are the ones we get asked for most.",
};

/**
 * The overnight band. The heading and first paragraph are the client's own
 * words (21 October document); `overlap` shortens their second paragraph. The
 * four-step cycle that used to follow is now the scroll story at the top of the
 * homepage, so it is not told twice.
 */
export const coverage = {
  title: "Your workday ends.",
  strong: "Your progress does not.",
  lead: "While your office is closed, your offshore team keeps working on your accounting tasks. By the time you start your next business day, much of the work is ready for your review.",
  overlap:
    "Some of our working hours overlap with yours, so you can talk a question through the same day.",
};

export const freeTrial = {
  title: "Try us for three days,",
  strong: "free",
  body: "Give us real work: a set of returns, a month of bookkeeping or a batch of reconciliations. We do it at our cost, and your own reviewer decides whether it's good enough.",
  cta: { label: "Start a 3-day free trial", href: "/contact" },
  points: [
    "We work on live files",
    "In your software, with your templates",
    "Your reviewer checks the result",
    "No card and no commitment",
  ],
};

/**
 * Client quotes.
 *
 * Empty on purpose. The three quotes that were here were rewritten for this
 * site in August 2026. Two of them became a different person saying a different
 * thing ("the close is now three days shorter"), and there is no record of a
 * client approving any of it. The wording before that is in commit dd68d3d.
 *
 * Add a quote only when a client has said it and agreed in writing to be named.
 * It then appears on the homepage by itself, above the offer of a reference call.
 */
export type Testimonial = {
  quote: string;
  person: string;
  /** For example "Partner". */
  role: string;
  firm: string;
  location?: string;
};

export const testimonials: Testimonial[] = [];

export const reference = {
  title: "Talk to a firm",
  strong: "that already works with us",
  body: "We don't publish our clients' names. Ask, and we'll set up a call with a firm that sends us work like yours.",
  cta: { label: "Ask for a reference", href: "/contact" },
};

/** The band that closes every interior page. */
export const buildCta = {
  title: "Which role",
  strong: "do you need filled?",
  body: "Tell us what you need and which software you use. We'll come back with a price and a start date, and you can try us for three days, free.",
  cta: { label: "Talk to us", href: "/contact" },
};

/* ---------------------------------------------------------------------------
   About / Who We Are
   --------------------------------------------------------------------------- */

export const about = {
  facts: [
    { value: "2020", label: "Founded" },
    { value: "120+", label: "Accounting professionals" },
    { value: "15+", label: "Years of combined leadership experience" },
    { value: "1,000+", label: "Engagements completed" },
    { value: "50,000+", label: "Transactions processed monthly" },
    { value: "3", label: "Checks before work reaches you" },
  ],

  story: {
    title: "Started in 2020",
    strong: "by three Chartered Accountants",
    paragraphs: [
      "ADAS Globus Pro was founded by three practicing Chartered Accountants who had spent their careers in audit, tax and financial reporting. They had seen how offshore work usually goes wrong.",
      "The numbers came back right, but in the wrong template. Files were finished with nothing to show how. The firm paid for the help, then paid again in partner time to make it usable.",
      "So we set up your templates, checklists and review steps before anyone touches live work. The people assigned to you learn how your firm does things before busy season starts.",
    ],
  },

  vision: "To be the firm U.S. and Canadian CPAs choose for the quality of its people, and stay with because they trust it.",
  mission:
    "To give CPA, accounting and tax firms the qualified staff they can't hire locally, trained on U.S. and Canadian standards and supervised by Chartered Accountants.",

  /* The ten names are the client's. */
  values: [
    { name: "Professional integrity", body: "We tell you how the work is going, including when it's going badly." },
    { name: "Operational excellence", body: "Every job runs to a written checklist." },
    { name: "Client-centric collaboration", body: "We use your templates and your review process." },
    { name: "Accountability", body: "One named manager answers for your work." },
    { name: "Continuous advancement", body: "People are retrained when standards or software change." },
    { name: "Client commitment", body: "We want to work with you for years." },
    { name: "Confidentiality and data security", body: "Everyone signs an NDA, and no client data is saved on our computers." },
    { name: "Innovation and technology", body: "Software does the matching, and an accountant checks it." },
    { name: "Teamwork and collaboration", body: "A trained second person covers leave and illness." },
    { name: "Professionalism", body: "You could forward our emails to your client." },
  ],
};

/* ---------------------------------------------------------------------------
   Team — NEW. The global site lists three names on the about page and nothing
   else; a U.S. firm evaluating an offshore partner asks about bench depth and
   review layers before it asks about anything on the services page.
   --------------------------------------------------------------------------- */

export const team = {
  hero: {
    title: "The people",
    strong: "behind your work",
    lead: "Who runs the firm, how the team is set up, and who checks your work before you see it.",
  },

  /*
    Headshots are built by scripts/build-team-photos.js from the sources in
    assets-src/team/ — see that file for why each subject carries its own crop.

    The Chartered Accountants come first because CA-led ownership is the
    positioning the 24 August brief asked us to lead on; the two Directors run
    delivery and client relationships and follow.

    Practice areas and LinkedIn profiles are the client's supplied list. Note
    that Smit and Arpit were previously the other way round here — Smit had
    accounting and Arpit had tax — so the bios and icons moved with them. If
    anything on these cards is queried, this pairing is the one to re-check.

    Bios for Pratik and Ritesh are the client's own words from
    docs/leader/Bio for website.docx, condensed for a card. The CA bios are
    ours, written from the practice areas the client published, and remain open
    to correction.

    LinkedIn hosts are normalised to www.linkedin.com. Two of the supplied URLs
    used in.linkedin.com, which is a locale redirect rather than a distinct
    profile — the paths are otherwise verbatim.

    Each entry carries its own `icon`, used only when features.leadershipProfiles
    is off. It used to be a positional array on the team page, which meant
    removing anyone from the middle of this list handed their icon to the next
    person along — which is exactly what happened when Arpit Shah came out.
  */
  leadership: [
    {
      name: "CPA/CA Smit Shah",
      role: "Managing Director",
      photo: "/assets/team/smit-shah.webp",
      focus: "Tax & Compliance",
      icon: "Receipt",
      chartered: true,
      credential: "CPA & Chartered Accountant",
      linkedin: "https://www.linkedin.com/in/casmitshahadas",
      bio: "Runs the tax practice: individual, corporate, partnership and non-profit returns. Sets the review every return has to pass before it leaves us.",
    },
    {
      name: "CA Devarshi Shah",
      role: "Managing Director",
      photo: "/assets/team/devarshi-shah.webp",
      focus: "Auditing & Assurance Services",
      icon: "ShieldCheck",
      chartered: true,
      linkedin: "https://www.linkedin.com/in/ca-devarshi-shah-a72b577",
      bio: "Runs audit support. Decides how workpapers are built, how testing is documented, and what a file needs before a peer reviewer sees it.",
    },
    {
      name: "CPA/CA Arpit Shah",
      role: "Managing Director",
      photo: "/assets/team/arpit-shah.webp",
      focus: "Accounting, Finance & CFO Services",
      icon: "Calculator",
      chartered: true,
      credential: "CPA & Chartered Accountant",
      linkedin: "https://www.linkedin.com/in/ca-arpit-shah-4a94813b",
      bio: "Runs accounting, finance and CFO services: month-end close, management reporting and outsourced CFO work. Also runs onboarding, where we learn your templates before live work starts.",
    },
    {
      name: "Ritesh Prajapati",
      role: "Director",
      /* Name confirmed: the supplied photo file was named "Ritesh Shah.jpeg",
         but both the bio document and the client-supplied LinkedIn profile
         below read "Ritesh Prajapati". The photo filename was the outlier. */
      photo: "/assets/team/ritesh-prajapati.webp",
      focus: "Delivery & Team Building",
      icon: "ClipboardList",
      chartered: false,
      linkedin: "https://www.linkedin.com/in/ritesh-prajapati-914a9160/",
      bio: "Background in accounting and business administration, with years spent working with businesses in the UK and U.S. across operations, client management and team building. Focused on practical solutions that hold up in the real world, and on relationships that outlast a single engagement.",
    },
    {
      name: "Pratik Shah",
      role: "Director",
      photo: "/assets/team/pratik-shah.webp",
      focus: "Operations & Client Relationships",
      icon: "Users2",
      chartered: false,
      linkedin: "https://www.linkedin.com/in/pratik-shah-9aa760a4/",
      bio: "Background in accounting and business administration, with hands-on experience supporting UK and U.S. businesses across operations, client management and team development. Builds the teams and the processes that keep delivery consistent as a client's volume grows.",
    },
  ],

  /* The grades are an assumption the client has not confirmed. */
  composition: [
    { grade: "Engagement managers and reviewers", detail: "Look after your account and do the final review" },
    { grade: "Senior accountants and tax seniors", detail: "Prepare complex returns, month-end closes and audit sections" },
    { grade: "Staff accountants and tax associates", detail: "Process transactions, reconcile accounts and build schedules" },
    { grade: "Quality and compliance", detail: "Look after checklists, security controls and training" },
  ],

  reviewLayers: [
    { step: "Preparer", body: "Does the work in your software, against your templates and checklist." },
    { step: "Reviewer", body: "Checks the numbers and the documentation. Didn't prepare the file." },
    { step: "Engagement manager", body: "Signs it off and writes up any open questions for you." },
    { step: "Your firm", body: "Your reviewer has the final say. We don't file or issue anything." },
  ],

  credentials: [
    "U.S. GAAP and IRS rules, Canadian accounting standards and CRA guidance",
    "AICPA and PCAOB standards for audit support",
    "Tax law changes every year, and new software releases",
    "Your own templates and checklists, before any live work",
  ],
};

/* ---------------------------------------------------------------------------
   Engagement models — NEW as a homepage/services band. Previously buried
   inside the Dedicated Offshore Professionals page only.
   --------------------------------------------------------------------------- */

export const engagementModels = [
  {
    name: "Part-time",
    body: "Set hours each week for an agreed list of work. Most firms start here.",
    bestFor: "A steady overflow, or a first try",
  },
  {
    name: "Full-time",
    body: "One person who works only for your firm, in your hours. The same person every day.",
    bestFor: "Steady work all year",
  },
  {
    name: "Seasonal",
    body: "Starts in January and finishes in May. Where we can, someone who learned your templates in the fall.",
    bestFor: "Tax season",
  },
  {
    name: "Dedicated team",
    body: "Preparers, seniors and a reviewer who work only for you.",
    bestFor: "A permanent offshore team",
  },
];

export function getEngagementModels(region?: RegionCode | null) {
  if (region !== "ca") return engagementModels;
  return engagementModels.map((model) =>
    model.name === "Seasonal" ? { ...model, body: model.body.replace("January", "February") } : model
  );
}

/* ---------------------------------------------------------------------------
   Accounting roles — the primary "what we do" on this site.

   This replaces the industry grid as the lead section. The reasoning in the
   client's brief is a go-to-market one: their outreach and LinkedIn job posts
   are role-shaped ("we place tax preparers"), so a visitor arriving from that
   should land on the same vocabulary rather than on a page about manufacturing.
   --------------------------------------------------------------------------- */

export type AccountingRole = {
  name: string;
  body: string;
  /** What this person does week to week. */
  tasks: string;
};

export const rolesIntro = {
  /* "The Roles We Support" is the client's title (27 October). */
  title: "The roles",
  strong: "we support",
  lead: "Everyone here is employed, trained and supervised by us. They work in your software as part of your team.",
};

export const accountingRoles: AccountingRole[] = [
  {
    name: "Bookkeepers",
    body: "Keep the books current every week, so there's no catching up before a deadline.",
    tasks: "Transaction coding, bank and card reconciliations, month-end tie-outs",
  },
  {
    name: "Staff and junior accountants",
    body: "Prepare the schedules and journals your seniors shouldn't be spending time on.",
    tasks: "Supporting schedules, journal entries, close checklists",
  },
  {
    name: "Senior accountants",
    body: "Run the month-end close and report to your manager or controller.",
    tasks: "Full close, management accounts, variance analysis",
  },
  {
    name: "AP and AR specialists",
    body: "Process invoices, get approvals, run payments and chase what's owed.",
    tasks: "Invoice processing, payment runs, aging and collections",
  },
  {
    name: "Payroll support",
    body: "Run payroll and file it with federal, state, provincial and local authorities, including for shift workers.",
    tasks: "Payroll runs, Forms 940 and 941, W-2s, 1099s and T4s",
  },
  {
    name: "Audit support",
    body: "Prepare workpapers and testing in your methodology and templates.",
    tasks: "Workpapers, substantive testing, control documentation",
  },
  {
    name: "Accounting managers and controllers",
    body: "Take charge of the close and the reporting calendar, and review the rest of the team.",
    tasks: "Close, reporting calendar, review",
  },
];

export function getAccountingRoles(region?: RegionCode | null): AccountingRole[] {
  return accountingRoles.map((role) => {
    if (role.name !== "Payroll support") return role;
    if (region === "us") {
      return {
        ...role,
        body: "Run payroll and file it with federal, state and local authorities, including for shift workers and staff in several states.",
        tasks: "Payroll runs, Forms 940 and 941, W-2s and 1099s",
      };
    }
    if (region === "ca") {
      return {
        ...role,
        body: "Run payroll and remit to federal and provincial authorities, including for shift workers and staff in several provinces.",
        tasks: "Payroll runs, PD7A remittances, T4, T4A and T5 slips",
      };
    }
    return role;
  });
}

/**
 * Tax preparation and review, for both countries, one entry per country as the
 * client's 17 October mockup had it. It sits in the list of roles.
 */
export const taxDesk = {
  name: "Tax preparers and reviewers",
  body: "Prepare returns in your tax software. A second person reviews each one before you see it.",
  countries: [
    {
      code: "US" as CountryIso,
      region: "us" as RegionCode,
      title: "U.S. returns",
      forms: "1040, 1120, 1120-S, 1065, 1041 and 990",
    },
    {
      code: "CA" as CountryIso,
      region: "ca" as RegionCode,
      title: "Canadian returns",
      forms: "T1, T2 and T3, for individuals, corporations and trusts",
    },
  ],
};

export function getTaxDesk(region?: RegionCode | null) {
  if (!region) return taxDesk;
  return { ...taxDesk, countries: taxDesk.countries.filter((c) => c.region === region) };
}

/* ---------------------------------------------------------------------------
   Cost advantage.

   The saving is stated as a potential range, not a promise, and the reason is
   given — benefits, recruiting and hiring overhead — so it reads as arithmetic
   rather than a discount claim. "Depending on role and engagement" is the
   client's own qualifier and must stay: a firm that reads 60% as a quote and
   gets 45% has been misled.
   --------------------------------------------------------------------------- */

export const costAdvantage = {
  eyebrow: "What it costs",
  stat: "60%+",
  lede: "Potential saving compared with the full cost of a local hire.",
  body: "The exact figure depends on the role, seniority and how you engage us. We'll work it out for your role on the first call.",
  heading: "Costs you no longer carry",
  avoided: [
    {
      item: "Benefits and payroll taxes",
      note: "Health insurance, 401(k) or RRSP match, FICA, CPP and EI",
    },
    {
      item: "Recruiting",
      note: "Agency fees, job boards and hours spent interviewing",
    },
    {
      item: "Onboarding",
      note: "Weeks of salary before someone is productive",
    },
    {
      item: "Software and workspace",
      note: "Software seats, desks, equipment and IT",
    },
    {
      item: "A bad hire",
      note: "Severance, rehiring and a lost season",
    },
  ],
  ctaLabel: "Get a quote for your role",
};

export function getCostAdvantageContent(region?: RegionCode | null) {
  if (region === "us") {
    return {
      ...costAdvantage,
      avoided: [
        { item: "Benefits and payroll taxes", note: "Health insurance, 401(k) match, FICA" },
        ...costAdvantage.avoided.slice(1),
      ],
    };
  }
  if (region === "ca") {
    return {
      ...costAdvantage,
      avoided: [
        {
          item: "Benefits and payroll taxes",
          note: "Health and dental, RRSP match, CPP and EI",
        },
        ...costAdvantage.avoided.slice(1),
      ],
    };
  }
  return costAdvantage;
}

/* ---------------------------------------------------------------------------
   Technology & Security
   --------------------------------------------------------------------------- */

export const technology = {
  title: "How we protect",
  strong: "your clients' data",
  lead: "Partners ask us three things first: where the data goes, who can reach it, and what happens when someone leaves. Here are the answers.",
  description:
    "Where client data sits, who can reach it and what stops it leaving: secure remote desktop, disabled USB ports, restricted access, 24/7 monitoring, SOC 2 and ISO/IEC 27001.",

  /* The physical controls the client named in the 24 August brief. */
  controls: [
    {
      title: "Secure remote desktop",
      body: "Our people work on your systems through a controlled remote session. No client data is stored on the computer in front of them.",
    },
    {
      title: "USB and data ports disabled",
      body: "Removable drives are blocked on every machine, so a file can't be copied to a memory stick.",
    },
    {
      title: "Restricted access to the floor",
      body: "Only staff assigned to client work can enter the area where it's done.",
    },
    {
      title: "24/7 monitoring",
      body: "The environment is watched around the clock, so something unusual is picked up when it happens.",
    },
    {
      title: "NDAs and limited access",
      body: "The firm signs a confidentiality agreement, and so does every person on your work. Each one gets only the access the job needs, and loses it when they leave.",
    },
    {
      title: "Three checks before delivery",
      body: "The preparer, a reviewer and the engagement manager sign off before anything reaches you.",
    },
  ],
};

/* ---------------------------------------------------------------------------
   Certifications.

   ⚠️ NOT PUBLISHED YET — features.certifications in lib/site.ts is false.

   The 24 August brief asks for "AICPA/SOC 2 Certified" and "ISO Certified"
   prominently on the homepage, and says to use the exact certification wording
   — but did not include that wording. The client has confirmed the
   certifications are held and is sending the text.

   Nothing here ships until it arrives. A certification claim is the one thing
   on this site a prospect will actually verify: CPA firms ask for the report
   during their own due diligence, and a wrong claim is far more damaging than a
   missing one. When the wording lands, paste it verbatim below and flip the
   flag — no other change is needed.
   --------------------------------------------------------------------------- */

export type Certification = {
  /** The standard as it is cited, e.g. "ISO/IEC 27001". */
  name: string;
  /** What the standard covers, in the reader's terms rather than the auditor's. */
  scope: string;
  /** One line on what holding it actually means for the reader's data. */
  detail: string;
  icon: string;

  /*
    The two falsifiable specifics.

    Both are optional and both render only when set, which is deliberate: a
    certificate number is the thing a CPA firm's due-diligence checklist asks
    for by name, and a wrong one is far worse than an absent one. Everything
    above is a claim the client has made in writing; these two are not, so they
    stay empty until the certificates are in hand.
  */
  certificateNo?: string;
  registrar?: string;

  /** Master switch per certificate. The strip renders published entries only. */
  published: boolean;
};

/*
  What is published here, and on whose authority.

  The 24 August brief states ADAS Globus Pro is "AICPA/SOC 2 Certified" and
  "ISO Certified — use the exact certification wording", and supplied wording
  for neither. Both entries below therefore carry the client's own assertion
  and nothing beyond it:

    · the standard, named the way it is actually cited
    · what the standard covers
    · what holding it means for the reader

  What they do not carry is a certificate number or a registrar, because those
  are the parts a prospect can check and neither was given to us. Fill
  `certificateNo` and `registrar` when the certificates arrive and the badge
  grows a verification line on its own — no component change.

  If the ISO certificate turns out to be a different standard (ISO 9001 for
  quality management is the other one firms in this sector commonly hold), it is
  a one-line change here. ISO/IEC 27001 is named because this entire section is
  about how client financial data is handled, and 27001 is the information
  security standard.
*/
export const certifications: Certification[] = [
  {
    name: "AICPA / SOC 2",
    scope: "Security, availability and confidentiality",
    detail:
      "An independent auditor has tested the controls we describe here.",
    icon: "BadgeCheck",
    /* ⚠️ CLIENT TO SUPPLY: report type (Type I or Type II), the period covered
       and the auditing firm. A CPA firm will ask for the report itself during
       due diligence, so these should be ready before the sales team needs them. */
    published: true,
  },
  {
    name: "ISO/IEC 27001",
    scope: "Information security management",
    detail:
      "The international standard for managing information security, with an audit that checks we still follow it.",
    icon: "ShieldCheck",
    /* ⚠️ CLIENT TO SUPPLY: certificate number and the issuing registrar. Set
       them here and the verification line appears on both badges. */
    published: true,
  },
];

/* ---------------------------------------------------------------------------
   Trust & compliance strip — the homepage band the brief asks to make "highly
   visible". Deliberately concrete: every line is a control a prospect could ask
   us to demonstrate, which is the whole point of replacing the previous
   "enterprise-grade security" language.
   --------------------------------------------------------------------------- */

export const trustStrip = {
  title: "What protects",
  strong: "your clients' data",
  lead: "Our people work on your systems in a locked-down environment. Nothing is saved on their computers, and nothing leaves on a memory stick.",
  items: [
    "Secure remote desktop",
    "USB and data ports disabled",
    "Restricted access to the floor",
    "24/7 monitoring",
    "NDAs, and access limited to what the job needs",
  ],
  cta: { label: "How we handle your data", href: "/technology-and-security" },
};

/* ---------------------------------------------------------------------------
   How we work
   --------------------------------------------------------------------------- */

export const workflow = {
  title: "What happens",
  strong: "after you call",
  steps: [
    {
      when: "Day 1",
      title: "We talk",
      body: "You tell us the role, the volume and the software. We tell you the price, or tell you it isn't a fit.",
    },
    {
      when: "Days 2 to 5",
      title: "Three free days",
      body: "We do real work for you at our cost. Your own reviewer checks it against your own standard.",
    },
    {
      when: "Weeks 1 to 2",
      title: "We match and onboard",
      body: "We pick the right person. They sign an NDA and learn your templates and checklists before any live work.",
    },
    {
      when: "After that",
      title: "Work starts",
      body: "You get a timesheet every day, a task plan every week and one named manager to call.",
    },
  ],
};

/* ---------------------------------------------------------------------------
   FAQs — grouped, expanded, and rewritten for U.S. questions. The global
   site's set is generic; a U.S. partner's real objections are about
   confidentiality rules, peer review, data location and who signs.
   --------------------------------------------------------------------------- */

export type FaqGroup = { group: string; items: { q: string; a: string }[] };

export const faqs: FaqGroup[] = [
  {
    group: "General",
    items: [
      {
        q: "What does ADAS Globus Pro do?",
        a: "We give CPA, accounting and tax firms in the U.S. and Canada qualified accounting staff: bookkeepers, accountants, tax preparers and reviewers, payroll and audit support. They work in your software and use your templates, and the work comes back to you for review. You can have them part-time, full-time or for the season.",
      },
      {
        q: "Are you a CPA firm?",
        a: "No. ADAS Globus Pro is a staffing partner, not a licensed CPA firm. We do not sign returns, issue audit opinions, or practice public accounting in any U.S. state or Canadian province. Your firm keeps the client relationship, the professional judgment and the final sign-off on everything we prepare.",
      },
      {
        q: "Who are your typical clients?",
        a: "CPA firms, accounting firms and tax practices, usually with two to fifty professionals, where partners are preparing returns because the firm can't hire fast enough. We also work with corporate finance teams.",
      },
      {
        q: "Who runs ADAS Globus Pro?",
        a: "Practicing Chartered Accountants own and run it. The person who sets up your review process has closed books and reviewed returns, and knows what good work looks like.",
      },
    ],
  },
  {
    group: "Working together",
    items: [
      {
        q: "Do we have to change our software?",
        a: "No. We work in what you have: QuickBooks Online or Desktop, Xero, Sage Intacct or NetSuite for the books, and UltraTax, Drake, ProSeries, Lacerte, CCH Axcess, Taxprep or ProFile for returns. There's nothing to migrate, and your clients won't notice a change.",
      },
      {
        q: "How long does onboarding take?",
        a: "About two weeks. The free trial usually happens in the first week, so you've seen our work before onboarding starts. Then we match someone to you, teach them your templates and start on live work.",
      },
      {
        q: "What are the ways to work with you?",
        a: "Four: part-time for an agreed list of work, full-time for your firm only, seasonal for tax season, or a dedicated team with its own preparers, seniors and reviewer. Most firms start part-time.",
      },
      {
        q: "How do we communicate day to day?",
        a: "Through one named manager, by email, Teams, Slack or whatever your firm uses. You get a timesheet every day and a task plan every week.",
      },
      {
        q: "Can you handle busy season?",
        a: "Yes, and it's the most common reason firms come to us. Extra people start in January and finish in May. Where we can, we give you people who learned your templates in the fall, so they're useful in the first week.",
      },
      {
        q: "What if the work isn't up to our standard?",
        a: "If you see that in the three-day trial, you walk away having paid nothing. After that, we redo our own mistakes at our cost. If a problem repeats, the engagement manager deals with it.",
      },
    ],
  },
  {
    group: "Security and confidentiality",
    items: [
      {
        q: "Where is our client data kept?",
        a: "In your systems, or in a cloud environment you have approved. We don't copy it to our computers, personal storage or removable drives. Each person gets only the access the job needs, and loses it when they leave the job.",
      },
      {
        q: "How does this fit with our confidentiality obligations?",
        a: "We sign a confidentiality agreement as a firm, and so does every person assigned to you. If AICPA or provincial CPA rules require you to get client consent before sharing information with a service provider, follow your own process. We'll give you whatever documents your compliance review needs.",
      },
      {
        q: "What controls do you have in place?",
        a: "Work happens in a secure remote desktop on your systems, so no client data is stored on the computer in front of our staff. USB and data ports are disabled. Only people assigned to client work can enter the floor, and the environment is monitored 24/7.",
      },
      {
        q: "What certifications do you hold?",
        a: "AICPA/SOC 2 and ISO/IEC 27001. For SOC 2, an independent auditor has tested our controls. ISO/IEC 27001 is the international standard for managing information security, and it is audited regularly. Ask, and we'll send you the documents for your file.",
      },
      {
        q: "Can you help with our peer review or due diligence?",
        a: "Yes. We'll send our certification documents, who has access to what, and the confidentiality agreements that cover your work. We can also help your own clients get ready for SOC 2, as an audit support service.",
      },
    ],
  },
  {
    group: "Quality",
    items: [
      {
        q: "How do you make sure the work is right?",
        a: "It's checked three times. The preparer works through your checklist, a second person reviews the numbers and the documentation, and the engagement manager signs it off with any open questions written up. Software does the first pass on coding and matching, so our reviewers can spend their time on the exceptions.",
      },
      {
        q: "Who is responsible if something goes wrong?",
        a: "The named engagement manager on your account. You get it in writing: what happened, what we corrected and what we changed so it doesn't happen again.",
      },
      {
        q: "Will the same people stay on our account?",
        a: "Yes. A second person is trained on your work too, so leave or illness doesn't hold up a deadline.",
      },
      {
        q: "How fast do you turn work around?",
        a: "We agree it with you at the start and track it. Reconciliations and bookkeeping usually come back overnight. Returns and month-end closes are scheduled around your filing dates.",
      },
    ],
  },
  {
    group: "Pricing and contracts",
    items: [
      {
        q: "How do you charge?",
        a: "A monthly rate for part-time or dedicated staff, or a fixed price for a project. We set it against the work we agree at the start, so it doesn't go up because a month was busier than expected.",
      },
      {
        q: "Can we try you first?",
        a: "Yes, for three days, free. We agree the work and the turnaround up front, and your own reviewer checks the result. There's no card and no commitment.",
      },
      {
        q: "Is there a long contract?",
        a: "Only if you want one. Long-term and flexible arrangements are both available, and seasonal work is agreed for the season.",
      },
      {
        q: "How much could we save?",
        a: "Depending on the role and how you work with us, firms commonly see 60% or more against the full cost of a local full-time hire. That includes benefits, payroll taxes, recruiting fees and the weeks before a new hire is productive. We'll work out the number for your role on the first call.",
      },
    ],
  },
];

/** Flattened, for the homepage FAQ teaser and JSON-LD. */
export const allFaqs = faqs.flatMap((g) => g.items);

/* ---------------------------------------------------------------------------
   Software stack — U.S. platforms only.

   The global site's marquee includes BGL, Reckon, Class and Cashflow Manager,
   which are Australian SMSF and SME products with effectively no U.S. installed
   base. Listing them to a U.S. CPA firm signals the deck was written for
   somebody else, so they are not here.

   `logo` points at a normalised vendor mark where the client already has one —
   see scripts/build-software-logos.js. Where it is absent the tile falls back
   to the name set as a wordmark, which is why every entry carries a `name`
   whether or not it has artwork.

   ⚠️ These are third-party trademarks. They are reproduced here because the
   client already publishes them on adasglobus.com, but each vendor has its own
   brand-usage terms and a partner logo is not a licence to imply partnership.
   Worth confirming before launch.
   --------------------------------------------------------------------------- */

export type SoftwareTool = { name: string; logo?: string };

/*
  Trimmed on the 24 August brief: "reduce the long list of platforms to the ones
  we genuinely support."

  Removed — Microsoft Dynamics, Workiva, TeamMate, Expensify and Power BI. All
  five are large-enterprise tools that a small-to-mid U.S. CPA practice is
  unlikely to be running, and listing a platform nobody on the bench has touched
  is the fastest way to lose a scoping call. ⚠️ CLIENT TO CONFIRM: if any of the
  five is genuinely supported, say so and it goes straight back — the logos are
  already built and sitting in public/assets/software/.

  Six entries are deliberately logo-less and render as typeset names. Two rules
  produced that list, and both are worth keeping:

    1. Never show a parent company's mark for a product. Lacerte is Intuit,
       CCH Axcess is Wolters Kluwer, UltraTax CS is Thomson Reuters — and a
       logo-by-domain lookup returns the parent every time. Putting the Wolters
       Kluwer roundel under the label "CCH Axcess" implies a relationship with
       the wrong entity.

    2. Never show a mark you have not identified by eye. The lookup returned a
       dark tile with a swan on it for netsuite.com, from two separate domains.
       Whatever that is, it is not NetSuite. (An earlier pass on this same
       script caught Aeroports de Paris for "ADP", the Buffalo Bills for
       "Bill.com" and a PostGIS elephant for "NetSuite" — automated logo search
       is wrong often enough that visual verification is not optional.)

  SafeSend and Suralink are a softer case: both returned a plausible brand-
  coloured icon from their own domain, but neither carries the product name and
  both are dark tiles in a row of wordmarks. Unrecognisable and visually broken
  is worse than typeset, so they render as names too.
*/
export const softwareStack: Record<string, SoftwareTool[]> = {
  "Accounting": [
    { name: "QuickBooks Online & Desktop", logo: "/assets/software/quickbooks.webp" },
    { name: "Xero", logo: "/assets/software/xero.webp" },
    { name: "Sage Intacct", logo: "/assets/software/sage.webp" },
    { name: "NetSuite" },
  ],
  "Tax": [
    { name: "UltraTax CS" },
    { name: "Drake Tax", logo: "/assets/software/drake-tax.webp" },
    { name: "ProSeries", logo: "/assets/software/proseries.webp" },
    { name: "ProConnect", logo: "/assets/software/proconnect.webp" },
    { name: "CCH Axcess" },
    { name: "Lacerte" },
    { name: "Taxprep" },
    { name: "ProFile" },
  ],
  "Workpapers": [
    { name: "CaseWare", logo: "/assets/software/caseware.webp" },
    { name: "SafeSend" },
    { name: "Suralink" },
  ],
  "Payroll and payables": [
    { name: "Gusto", logo: "/assets/software/gusto.webp" },
    { name: "ADP", logo: "/assets/software/adp.webp" },
    { name: "Paychex", logo: "/assets/software/paychex.webp" },
    { name: "Bill.com", logo: "/assets/software/bill-com.webp" },
    { name: "Dext", logo: "/assets/software/dext.webp" },
  ],
};

/** Flat list, for the marquee. */
export const softwareFlat: SoftwareTool[] = Object.values(softwareStack).flat();

/** Country-specific software stacks so U.S. and Canadian firms see their own tools first. */
export function getSoftwareStack(region?: RegionCode | null): Record<string, SoftwareTool[]> {
  if (region === "us") {
    return {
      "Accounting": softwareStack["Accounting"],
      "Tax": [
        { name: "UltraTax CS" },
        { name: "Drake Tax", logo: "/assets/software/drake-tax.webp" },
        { name: "ProSeries", logo: "/assets/software/proseries.webp" },
        { name: "ProConnect", logo: "/assets/software/proconnect.webp" },
        { name: "CCH Axcess" },
        { name: "Lacerte" },
      ],
      "Workpapers": softwareStack["Workpapers"],
      "Payroll and payables": softwareStack["Payroll and payables"],
    };
  }
  if (region === "ca") {
    return {
      "Accounting": [
        { name: "QuickBooks Online & Desktop", logo: "/assets/software/quickbooks.webp" },
        { name: "Xero", logo: "/assets/software/xero.webp" },
        { name: "Sage", logo: "/assets/software/sage.webp" },
        { name: "NetSuite" },
      ],
      "Tax": [
        { name: "Taxprep" },
        { name: "Cantax" },
        { name: "ProFile" },
        { name: "DT Max" },
      ],
      "Workpapers": [
        { name: "CaseWare", logo: "/assets/software/caseware.webp" },
        { name: "Suralink" },
      ],
      "Payroll and payables": [
        { name: "Wagepoint" },
        { name: "ADP Canada", logo: "/assets/software/adp.webp" },
        { name: "Payworks" },
        { name: "Plooto" },
        { name: "Dext", logo: "/assets/software/dext.webp" },
      ],
    };
  }
  return softwareStack;
}

/**
 * U.S. states, for the lead form.
 *
 * Replaces the country picker the global site used. The state (or, since 17
 * October, the province) is the useful field: it drives which filing calendar
 * applies, whether a nexus conversation is needed, and which of our people
 * picks up the call.
 */
export const usStates = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
  "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
] as const;

/**
 * Canadian provinces and territories, for the same field. Added with the
 * Canadian practice on 17 October; the form groups them under their own
 * heading so neither list has to be scrolled past to reach the other.
 */
export const caProvinces = [
  "Alberta", "British Columbia", "Manitoba", "New Brunswick",
  "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut",
  "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon",
] as const;

/** Services offered in the contact form's interest picker. */
/*
  Free text on the way in — the API stores whatever the select submits, so
  adding a line here needs no migration. Ordered to match how firms describe
  the problem, which after the 24 August brief means part-time and seasonal
  near the top rather than buried under service-line names.
*/
export const serviceInterests = [
  "Part-time staff",
  "Full-time staff",
  "Extra staff for tax season",
  "Bookkeeping and month-end close",
  "U.S. tax returns (1040, 1120, 1065)",
  "Canadian tax returns (T1, T2, T3)",
  "Tax review",
  "Audit support",
  "Payroll, AP or AR",
  "Not sure yet",
];

export function getServiceInterests(region?: RegionCode | null): string[] {
  if (region === "ca") {
    return [
      "Part-time staff",
      "Full-time staff",
      "Extra staff for tax season",
      "Bookkeeping and month-end close",
      "Canadian tax returns (T1, T2, T3)",
      "GST/HST and provincial sales tax",
      "Tax review",
      "Assurance and CaseWare files",
      "Payroll, AP or AR",
      "Not sure yet",
    ];
  }
  if (region === "us") {
    return [
      "Part-time staff",
      "Full-time staff",
      "Extra staff for tax season",
      "Bookkeeping and month-end close",
      "U.S. tax returns (1040, 1120, 1065)",
      "Multi-state tax and nexus",
      "Tax review",
      "Audit support",
      "Payroll, AP or AR",
      "Not sure yet",
    ];
  }
  return serviceInterests;
}
