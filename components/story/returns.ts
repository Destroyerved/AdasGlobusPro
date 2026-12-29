import type { RegionCode } from "@/lib/regions";

// The six returns in the homepage story: what is on your screen, on the team's card and in the pile.
//
// The clients are made up and the figures are samples, but they are the kind a preparer would expect.
// Only the inputs are typed in. Every total is added up here, so no return can fail to foot.
//
// A line is [label, amount]. A deduction is a negative amount and prints in brackets. TOTAL prints the
// running total, TAX starts the tax half of a return, and a function works the amount out from the total so far.
const TOTAL: unique symbol = Symbol('total');
const TAX: unique symbol = Symbol('tax');
type Amount = number | typeof TOTAL | ((sumSoFar: number) => number);
type Line = [label: string, amount: Amount, kind?: typeof TAX];
type Row = { label: string; text: string; total?: boolean };

export const CLIENTS = ['Hartley', 'Birch Dental', 'Moreno', 'Cedar Row', 'Whitfield', 'Larkin Supply'];

const RETURNS: Record<RegionCode, [form: string, lines: Line[]][]> = {
  us: [
    ['1040', [['Wages', 148200], ['Interest and dividends', 4260], ['Capital gain', 6380], ['Total income', TOTAL],
      ['Standard deduction', -31500], ['Taxable income', TOTAL], ['Total tax', 17396, TAX], ['Withheld', 19814], ['Refund', TOTAL]]],
    ['1120-S', [['Gross receipts', 1284600], ['Supplies and lab fees', -212840], ['Gross profit', TOTAL], ['Officer pay', -180000],
      ['Wages', -486400], ['Rent', -84200], ['Other deductions', -128310], ['Ordinary income', TOTAL]]],
    ['1040', [['Wages', 92650], ['Interest', 418], ['Total income', TOTAL], ['Standard deduction', -15750], ['Taxable income', TOTAL],
      ['Total tax', 11926, TAX], ['Withheld', 13180], ['Refund', TOTAL]]],
    ['1065', [['Gross receipts', 642300], ['Cost of sales', -228150], ['Gross profit', TOTAL], ['Guaranteed payments', -120000],
      ['Rent', -48000], ['Other deductions', -91420], ['Ordinary income', TOTAL], ['Each partner, 50%', (n) => n / 2]]],
    ['1040', [['Wages', 61400], ['Interest', 236], ['Standard deduction', -23625], ['Taxable income', TOTAL], ['Tax', 4223, TAX],
      ['Child tax credit', -2200], ['Withheld', 4310], ['Refund', TOTAL]]],
    ['1120', [['Gross receipts', 2418000], ['Cost of goods sold', -1602300], ['Gross profit', TOTAL], ['Wages', -388200], ['Rent', -96000],
      ['Other deductions', -178900], ['Taxable income', TOTAL], ['Tax at 21%', (n) => n * 0.21]]],
  ],
  ca: [
    ['T1', [['Employment income', 118400], ['Interest', 1212], ['Taxable capital gain', 3190], ['Total income', TOTAL],
      ['RRSP deduction', -9500], ['Taxable income', TOTAL], ['Total payable', 25240, TAX], ['Tax deducted', 27310], ['Refund', TOTAL]]],
    ['T2', [['Revenue', 1108400], ['Supplies and lab fees', -186250], ['Gross profit', TOTAL], ['Salaries', -512300], ['Rent', -78000],
      ['Other expenses', -104650], ['Taxable income', TOTAL], ['Tax at 12.2%', (n) => n * 0.122]]],
    ['T1', [['Employment income', 74850], ['Interest', 305], ['Total income', TOTAL], ['RRSP deduction', -4000], ['Taxable income', TOTAL],
      ['Total payable', 12024, TAX], ['Tax deducted', 13108], ['Refund', TOTAL]]],
    ['T3', [['Rental income', 46800], ['Interest', 8240], ['Total income', TOTAL], ['Trustee fees', -3600], ['Accounting', -2450],
      ['Net income', TOTAL], ['Paid to beneficiaries', (n) => -n], ['Taxable income', TOTAL]]],
    ['T1', [['Employment income', 58200], ['Interest', 164], ['Total income', TOTAL], ['Union dues', -1140], ['Taxable income', TOTAL],
      ['Total payable', 8053, TAX], ['Tax deducted', 8920], ['Refund', TOTAL]]],
    ['T2', [['Revenue', 1964000], ['Cost of sales', -1287400], ['Gross profit', TOTAL], ['Salaries', -341600], ['Rent', -88000],
      ['Other expenses', -129500], ['Taxable income', TOTAL], ['Tax at 12.2%', (n) => n * 0.122]]],
  ],
};

// The one thing the team has to ask you, about line ASK of the first return
export const ASK = 2;
export const QUESTION: Record<RegionCode, [string, string]> = { us: ['Cost basis', 'for 2 sales?'], ca: ['Cost base', 'for 2 sales?'] };
// What you tell them: the slip the broker sends each year has it
export const ANSWER: Record<RegionCode, string> = { us: "It's on the 1099-B, page 3", ca: "It's on the T5008, page 3" };

const money = (n: number) => (n < 0 ? `(${Math.round(-n).toLocaleString('en-US')})` : Math.round(n).toLocaleString('en-US'));

const addUp = (lines: Line[]): Row[] => {
  let sum = 0;
  return lines.map(([label, amount, kind]) => {
    if (amount === TOTAL) return { label, text: money(sum), total: true };
    const n = typeof amount === 'function' ? amount(sum) : amount;
    if (kind === TAX) { sum = -n; return { label, text: money(n) }; }
    // A tax credit is shown in brackets, but it brings the refund up
    sum += label === 'Child tax credit' ? -n : n;
    return { label, text: money(n) };
  });
};

const column = (lines: Row[], key: 'label' | 'text') => lines.map((l) => (l.total ? `<b>${l[key]}</b>` : l[key])).join('\n');

/** The sheet of return i. The amounts are uncovered line by line (--filled), and the ticks follow once it is checked. */
export const sheet = (region: RegionCode, i: number, attr = 'data-sheet') => {
  const [form, raw] = RETURNS[region][i];
  const lines = addUp(raw);
  const end = lines.length - 1;
  const rules = lines.map((l, n) => (l.total ? `<u style="--row:${n}"${n === end ? ' class="is-end"' : ''}></u>` : '')).join('');
  return `<div class="sheet" ${attr}="${i}" data-lines="${lines.length}">
            <p class="sheet-head"><b>${CLIENTS[i]}</b> <span>Form ${form}</span></p>
            <div class="sheet-body">${i === 0 ? `<mark style="--row:${ASK}"></mark>` : ''}<pre>${column(lines, 'label')}</pre>
            <div class="sheet-amounts"><pre>${column(lines, 'text')}</pre>${rules}</div>
            <pre class="sheet-ticks">${lines.map((l, n) => (i === 0 && n === ASK ? '<b></b>' : '✓')).join('\n')}</pre></div>
          </div>`;
};

/** The same return as plain rows, for the example on the tax page. */
export const returnLines = (region: RegionCode, i: number) => {
  const [form, raw] = RETURNS[region][i];
  return { client: CLIENTS[i], form, rows: addUp(raw), ask: ASK };
};

/** What return i is called in each country's tax system: 1040 or T1, and so on. */
export const formOf = (region: RegionCode, i: number) => RETURNS[region][i][0];
