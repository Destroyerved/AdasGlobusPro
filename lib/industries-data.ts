/**
 * The five industries. The /industries index, every /industries/[slug] page and
 * the sitemap render from this file.
 *
 * The pages describe U.S. rules (ASC, IRS, state nexus, FLSA). The Canadian
 * version opens with a note on what changes in Canada, and stays that way until
 * the client's own Canadian technical notes arrive.
 */

import { spell, type RegionCode } from "@/lib/regions";

export type Industry = {
  slug: string;
  name: string;
  /** Who exactly, where the client has said so. */
  qualifier?: string;
  /** Page headline: the light part, then the bold part. */
  heading: { title: string; strong: string };
  /** Under the headline, and on the industries index. */
  summary: string;
  intro: string[];
  /** What goes wrong in this industry's books. */
  challenges: { title: string; body: string }[];
  scope: string[];
  faqs: { q: string; a: string }[];
  meta: { title: string; description: string };
};

export const industries: Industry[] = [
  {
    slug: "manufacturing",
    name: "Manufacturing",
    qualifier: "Small and mid-size plants",
    heading: { title: "Accounting", strong: "for manufacturers" },
    summary: "Cost accounting, inventory valuation and reporting by plant.",
    intro: [
      "Under ASC 330, fixed overhead goes into inventory at normal capacity, and the cost of an idle line is expensed. Standard cost variances have to be cleared at the end of each period. For tax, Section 263A puts costs into inventory that GAAP leaves in expense, and somebody has to track the difference all year.",
      "Our people have done this work for production businesses. They keep the schedules current, so a controller can see which products make money.",
    ],
    challenges: [
      {
        title: "Idle capacity hidden in inventory",
        body: "If fixed overhead is spread over actual output, a slow quarter ends up in inventory and the loss shows up later. ASC 330 calls for normal capacity, and auditors check it.",
      },
      {
        title: "Variances nobody has cleared",
        body: "Material, labor and overhead variances build up all year, then have to be split between inventory and cost of goods sold. Putting them all in cost of goods sold is a common audit adjustment.",
      },
      {
        title: "Section 263A done from memory",
        body: "Uniform capitalization creates a book-tax difference. Kept up monthly, it's a small job. Rebuilt in March, it isn't.",
      },
      {
        title: "Plants in more than one state",
        body: "Each state brings nexus, apportionment and personal property tax filings, and most charts of accounts weren't set up for them.",
      },
    ],
    scope: [
      "Standard and actual costing, with variance analysis for material, labor and overhead",
      "Inventory under FIFO, LIFO or weighted average, with the LIFO reserve tracked",
      "Bills of materials and work in progress",
      "Overhead absorption and idle capacity under ASC 330",
      "Section 263A schedules and book-tax differences",
      "Accounts payable for raw materials and components",
      "Profit and loss by plant, and consolidated reports",
      "Fixed assets, depreciation and capital spending",
      "Sales and use tax in several states, including manufacturing exemptions",
      "Import duty, tariffs and landed cost",
    ],
    faqs: [
      {
        q: "Can you handle inventory accounting?",
        a: "Yes. We track inventory and value it under FIFO, LIFO or weighted average, keep the LIFO reserve, account for work in progress and calculate cost of goods sold. You get the schedules an auditor will ask for.",
      },
      {
        q: "Do you handle Section 263A?",
        a: "Yes. We keep the uniform capitalization schedule and the book-tax difference up to date through the year, so nobody has to rebuild it in March.",
      },
      {
        q: "Can you report by plant?",
        a: "Yes. We prepare a profit and loss for each plant or cost center and a consolidated report, with intercompany transactions eliminated and variances shown against standard.",
      },
      {
        q: "Do you deal with manufacturing sales tax exemptions?",
        a: "Yes. The rules differ a lot by state. We track the exemption certificates and apply each state's treatment when we prepare the returns.",
      },
    ],
    meta: {
      title: "Manufacturing Accounting Outsourcing",
      description:
        "Standard costing, ASC 330 inventory valuation, Section 263A schedules, profit and loss by plant and multi-state tax for U.S. manufacturers.",
    },
  },

  {
    slug: "it-software-tech-services",
    name: "Technology and SaaS",
    heading: { title: "Accounting", strong: "for software and IT companies" },
    summary:
      "Revenue recognition, stock compensation and reporting for software and IT services companies.",
    intro: [
      "Most of the difficulty is in ASC 606. A contract that bundles a subscription, an implementation and a discounted first year has to be split into its obligations, priced, and recognized as each one is delivered. Add usage pricing, upgrades and multi-year prepayments, and deferred revenue becomes the schedule everybody asks to see.",
      "Then there's sales tax. About twenty states tax SaaS, each with its own definition, and a company can owe tax in a state where it has never had an office.",
    ],
    challenges: [
      {
        title: "Bundled contracts",
        body: "Subscription, implementation and support each need their own price and their own recognition pattern. The most common error we correct is revenue booked when the invoice goes out.",
      },
      {
        title: "Deferred revenue that won't reconcile",
        body: "Upgrades, prorations, credits and prepayments break a spreadsheet built for simple annual terms. It's also the first schedule a buyer or investor asks for.",
      },
      {
        title: "Sales tax in new states",
        body: "Nothing tells you when you pass a state's threshold. The longer it goes unnoticed, the more years of returns there are to rebuild.",
      },
      {
        title: "Stock compensation",
        body: "Under ASC 718, options, RSUs and ESPPs each have their own expense pattern and disclosures, and the cap table rarely agrees with the books at first.",
      },
    ],
    scope: [
      "Revenue under ASC 606 for subscriptions, licenses, services and bundles",
      "Deferred revenue schedules, and contract assets and liabilities",
      "Consolidation of several entities, with eliminations and minority interest",
      "Software development costs under ASC 350-40, and R&D under ASC 730",
      "Stock compensation under ASC 718: options, RSUs and ESPPs",
      "Research cost schedules under Sections 174 and 174A",
      "Nexus analysis, state registrations and whether each state taxes your product",
      "Reporting in several currencies",
      "Board and investor reports: ARR, churn, burn, runway and cohorts",
      "Federal and state income tax, with support for the R&D credit",
    ],
    faqs: [
      {
        q: "Do you handle subscription revenue and ASC 606?",
        a: "Yes. We identify the obligations in each contract, set their prices, keep the deferred revenue schedule and draft the disclosures. It's the most common reason technology clients come to us.",
      },
      {
        q: "Can you manage sales tax for a SaaS business?",
        a: "Yes. We check your sales against each state's threshold, work out whether that state taxes your product, and handle registrations and returns. We also clean up periods where a threshold was passed and nobody noticed.",
      },
      {
        q: "Do you prepare board and investor reports?",
        a: "Yes. Monthly board packs, ARR and churn, burn and runway, cohort profitability, and the financial statements a funding round needs.",
      },
      {
        q: "Can you handle research costs under Section 174?",
        a: "Yes. We prepare the schedules for domestic and foreign research costs, track the book-tax difference and pull together the support your firm needs for an R&D credit claim.",
      },
    ],
    meta: {
      title: "SaaS and Technology Accounting Outsourcing",
      description:
        "ASC 606 revenue recognition, deferred revenue schedules, ASC 718 stock compensation, Section 174 and SaaS sales tax for U.S. technology companies.",
    },
  },

  {
    slug: "hospitality",
    name: "Hospitality",
    qualifier: "Hotels, cafes and serviced apartments",
    heading: { title: "Accounting", strong: "for hotels and hospitality" },
    summary: "Night audit, results by department and tipped payroll.",
    intro: [
      "A hotel takes money through rooms, restaurants, events and extras every day, and each has its own costs and its own tax. When the property system, the till and the ledger aren't reconciled daily, small differences pile up until nobody can explain them.",
      "Owners and lenders expect results in the USALI format, where rooms, food and beverage and the other departments each show their own revenue, cost and profit. That is how we report.",
    ],
    challenges: [
      {
        title: "A night audit that doesn't tie",
        body: "The property system, the point of sale and the ledger drift apart a little every day. After a few weeks it's hard to tell a timing difference from a missing settlement.",
      },
      {
        title: "Overtime for tipped staff",
        body: "Overtime is worked out on the full minimum wage, less the tip credit. Using the lower cash wage is a common mistake, and a costly one.",
      },
      {
        title: "No results by department",
        body: "Without them, an owner can't see whether the restaurant is living off the rooms, or compare the property with others like it.",
      },
      {
        title: "Occupancy tax",
        body: "Cities and counties often charge their own on top of state sales tax, so two properties in one group can have different rules.",
      },
    ],
    scope: [
      "Daily revenue reports and night audit reconciliation",
      "Property system and point of sale reconciled to the ledger",
      "Guest ledger, city ledger and advance deposits",
      "Profit and loss by department in the USALI format",
      "Food and beverage cost, margin and waste",
      "Payroll for shift and tipped staff, including tip credits and overtime",
      "Form 8027 for large food and beverage establishments",
      "Fixed assets: property, furniture, fixtures and equipment",
      "Accounts payable and supplier accounts",
      "Occupancy tax, sales tax and service charges",
      "Owner and investor reports, including management fees",
    ],
    faqs: [
      {
        q: "Can you work with our property and point of sale systems?",
        a: "Yes. We reconcile both to the general ledger every day, so revenue, settlements, comps and adjustments tie.",
      },
      {
        q: "Do you handle payroll for tipped staff?",
        a: "Yes, including tip credits, tip pools, overtime on the full minimum wage, and Form 8027 for large food and beverage establishments.",
      },
      {
        q: "Can you report in the USALI format?",
        a: "Yes. Rooms, food and beverage and the other departments each show their own revenue, direct cost and profit.",
      },
      {
        q: "Can you track food and beverage cost?",
        a: "Yes. We report cost percentages by outlet and period, with margins, waste and the trend over time.",
      },
    ],
    meta: {
      title: "Hospitality Accounting Outsourcing",
      description:
        "Night audit reconciliation, USALI reporting by department, tipped payroll and occupancy tax for U.S. hotels, restaurants and serviced apartments.",
    },
  },

  {
    slug: "qsr-restaurants-food-chains",
    name: "Restaurants and QSR",
    heading: { title: "Accounting", strong: "for restaurants and franchises" },
    summary: "Results by location, weekly prime cost and franchise reporting.",
    intro: [
      "Restaurants run on prime cost: food plus labor, as a share of sales, for each location. Good operators keep it near 60% and look at it every week, because a monthly report arrives after the bad week is over.",
      "Groups have more to keep straight. Royalties and advertising fees are charged on gross sales and have to agree with the franchisor's statement. Prepared food is taxed differently from state to state. And delivery apps pay out after taking their own fees.",
    ],
    challenges: [
      {
        title: "Prime cost once a month",
        body: "By the time a monthly report shows food cost creeping up, the month is closed. Weekly numbers by location give the manager time to fix it.",
      },
      {
        title: "Delivery apps",
        body: "DoorDash, Uber Eats and Grubhub each take commissions, promotions and refunds before they pay you. Booking the deposit as revenue understates both sales and costs.",
      },
      {
        title: "Royalties and ad funds",
        body: "Both are based on gross sales and should be checked against the franchisor's statement. Often nobody does that until there's a dispute.",
      },
      {
        title: "Tax on prepared food",
        body: "It's taxed differently from groceries, and the rate changes by state and city. On delivery orders, the app may be the one that has to pay it.",
      },
    ],
    scope: [
      "Profit and loss by location, and consolidated group reports",
      "Weekly prime cost: food and labor percentages by location",
      "Daily sales reconciled from the point of sale to the books",
      "Delivery apps reconciled: commissions, promotions, adjustments and refunds",
      "Franchise royalties, ad funds and area developer reports",
      "Inventory and waste, with theoretical against actual food cost",
      "Accounts payable, central or by location",
      "Payroll for hourly and tipped staff",
      "State and local sales tax on prepared food and delivery",
      "Reports for franchisors and lenders",
    ],
    faqs: [
      {
        q: "Can you handle several locations?",
        a: "Yes. Each location gets its own profit and loss, and they roll up into one group report. You can compare locations on prime cost and the same few ratios.",
      },
      {
        q: "How do you help with food cost and waste?",
        a: "We report prime cost every week by location, compare actual food cost with what the recipes say it should be, and track waste. You see a problem while there's still time to fix it.",
      },
      {
        q: "Do you reconcile the delivery apps?",
        a: "Yes. For DoorDash, Uber Eats and Grubhub we go from gross sales to the deposit and book the commissions, promotions, adjustments and refunds separately.",
      },
      {
        q: "Can you handle franchise reporting?",
        a: "Yes. We accrue royalties and ad funds, check them against the franchisor's statements, and prepare the reports your franchise agreement asks for.",
      },
    ],
    meta: {
      title: "Restaurant and QSR Accounting Outsourcing",
      description:
        "Profit and loss by location, weekly prime cost, delivery app reconciliation, franchise royalties and food tax for U.S. restaurant operators.",
    },
  },

  {
    slug: "e-commerce",
    name: "E-commerce and D2C",
    heading: { title: "Accounting", strong: "for online brands" },
    summary: "Payouts reconciled by channel, true product cost and sales tax by state.",
    intro: [
      "A Shopify payout arrives after processing fees, refunds, chargebacks and reserves have come out. An Amazon payout also loses referral fees, fulfillment, storage and advertising. If the deposit is booked as revenue, sales look too small and those costs disappear from the books.",
      "Sales tax is the other problem. Amazon and Etsy collect it on their own channels, but tax on your own store is up to you. Most states expect you to register once you pass $100,000 in sales there, and some count orders too.",
    ],
    challenges: [
      {
        title: "Payouts booked as revenue",
        body: "Fees, refunds and chargebacks vanish into one number. You can't work out what an order earns from books like that.",
      },
      {
        title: "Thresholds passed quietly",
        body: "Nothing tells you when you pass $100,000 in a state. It usually comes up in an audit or a sale of the business, with several years to rebuild.",
      },
      {
        title: "Who collects the tax",
        body: "Marketplaces collect on their channels and your own store doesn't, unless you set it up. Assuming you're covered everywhere is an expensive mistake.",
      },
      {
        title: "What a product really costs",
        body: "Freight, duty, tariffs and warehouse receiving belong in inventory cost. Expensing them straight away makes every product look more profitable than it is.",
      },
    ],
    scope: [
      "Sales reconciled by channel: Shopify, Amazon, WooCommerce, Etsy and Walmart",
      "Payouts reconciled from gross to net: Stripe, PayPal, Shopify Payments and Square",
      "Inventory, cost of goods sold and landed cost, with duty and freight",
      "Referral, marketplace and fulfillment fees",
      "Returns, refunds, chargebacks and reserves",
      "Nexus tracking, state registrations and sales tax returns",
      "Which channels collect tax for you, state by state",
      "Import duty, tariffs and customs",
      "Contribution margin and profit by product",
      "Cohorts, CAC and LTV for investors and lenders",
    ],
    faqs: [
      {
        q: "Can you reconcile marketplace and processor payouts?",
        a: "Yes. For Shopify, Amazon, Stripe, PayPal and the rest, we go from gross sales to the deposit and book the fees, refunds, chargebacks and reserves separately.",
      },
      {
        q: "How do you handle sales tax nexus?",
        a: "We track your sales against each state's threshold, warn you before you reach one, handle the registration, and work out where a marketplace already collects for you.",
      },
      {
        q: "Can you work out the real cost of each product?",
        a: "Yes. We add freight, duty, tariffs and warehouse receiving to the product cost, so cost of goods sold and margin reflect what it took to get it on the shelf.",
      },
      {
        q: "Do you prepare reports for investors and lenders?",
        a: "Yes. Contribution margin by channel and product, cohorts, CAC and LTV, inventory turns, and the financial statements a raise or a credit line needs.",
      },
    ],
    meta: {
      title: "E-commerce and D2C Accounting Outsourcing",
      description:
        "Channel and payout reconciliation, marketplace fees, landed cost, sales tax nexus and profit by product for U.S. online brands.",
    },
  },
];

export const industrySlugs = industries.map((i) => i.slug);

const canadian: Record<string, { description: string; summary?: string; note: string }> = {
  manufacturing: {
    description:
      "Standard costing, inventory valuation, work in progress, profit and loss by plant and GST/HST for Canadian manufacturers.",
    note: "For Canadian manufacturers we keep costing and inventory to ASPE or IFRS, handle GST/HST and provincial sales tax, and prepare the support for the T2. The U.S. rules below apply if you also have a plant there.",
  },
  "it-software-tech-services": {
    description:
      "Subscription revenue, deferred revenue schedules, SR&ED cost tracking and GST/HST and QST for Canadian software and IT companies.",
    note: "For Canadian technology companies we handle revenue under ASPE or IFRS, SR&ED cost tracking, and GST/HST, QST and PST registrations and returns. The U.S. rules below apply if you sell or report there.",
  },
  hospitality: {
    description:
      "Night audit reconciliation, USALI reporting by department, shift payroll and GST/HST and lodging tax for Canadian hotels and restaurants.",
    note: "For Canadian properties we reconcile the property and point of sale systems daily, follow each province's payroll and vacation pay rules, and file municipal accommodation tax along with GST/HST and PST. The U.S. rules below apply to properties there.",
  },
  "qsr-restaurants-food-chains": {
    description:
      "Profit and loss by location, weekly prime cost, delivery app reconciliation and GST/HST for Canadian restaurant groups.",
    note: "For Canadian restaurants we reconcile DoorDash, Uber Eats and SkipTheDishes from gross sales to the deposit, report prime cost weekly for each location, and handle GST/HST and QST. The U.S. rules below apply to locations there.",
  },
  "e-commerce": {
    summary: "Payouts reconciled by channel, true product cost and sales tax by province.",
    description:
      "Channel and payout reconciliation, marketplace fees, landed cost and GST/HST, QST and PST for Canadian online brands.",
    note: "For Canadian brands we reconcile Shopify, Amazon.ca and payment processor payouts from gross to net, track customs duty and landed cost, and watch the GST/HST, QST and PST thresholds. The U.S. rules below apply when you sell there.",
  },
};

function forRegion(industry: Industry, region?: RegionCode | null): Industry {
  if (region !== "ca") return industry;
  const { note, summary, description } = canadian[industry.slug];
  return spell(
    {
      ...industry,
      summary: summary ?? industry.summary,
      intro: [note, ...industry.intro],
      meta: { ...industry.meta, description },
    },
    region
  );
}

export function getIndustries(region?: RegionCode | null): Industry[] {
  return industries.map((industry) => forRegion(industry, region));
}

export function getIndustry(slug: string, region?: RegionCode | null) {
  const found = industries.find((i) => i.slug === slug);
  return found ? forRegion(found, region) : undefined;
}

/** The industries index. */
export const industriesIntro =
  "Five industries where our accountants know the rules, the software and the reports people ask for.";
