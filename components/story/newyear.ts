/*
  New Year over the city: the year stands behind the towers, with the sun in its
  zero, and fireworks go up around it. The last figure turns over from the old
  year once, as the hero opens. It is up on the days in lib/new-year.ts, and
  motion.ts fades it out as the story starts, because the story is set in April.

  Placed in the skyline's own 720 x 440 units. The sun is the circle at 262, 146
  with a radius of 68 (.tor-sun in story.css), so the zero is drawn around it.
*/

const W = 720;
const H = 440;
const SUN = { x: 262, y: 146, r: 68 };
const STROKE = 26; // as thick as the figures beside it
const FOOT = 213; // where the figures stand
const FIGURES = [126, SUN.x, 400, 509]; // the middle of each one

const [GOLD, TEAL, BLUE, CORAL] = ['#F2B544', '#00A3A3', '#4E86C6', '#F0826B'];
type Firework = { x: number; y: number; r: number; rays: string; tips: string; count: number; at: number };
/* at: seconds into the round. Each round lasts --round in story.css. */
const FIREWORKS: Firework[] = [
  { x: 600, y: 82, r: 62, rays: TEAL, tips: GOLD, count: 18, at: 0 },
  { x: 334, y: 12, r: 40, rays: CORAL, tips: GOLD, count: 14, at: 1.7 },
  { x: 108, y: 20, r: 44, rays: BLUE, tips: TEAL, count: 14, at: 3.2 },
  { x: 474, y: 2, r: 48, rays: GOLD, tips: CORAL, count: 16, at: 4.7 },
  { x: 676, y: 172, r: 34, rays: GOLD, tips: TEAL, count: 14, at: 6 },
];

const f = (n: number) => Math.round(n * 10) / 10;
/** Part of the picture as a layer of its own, so it can move without anything being drawn again. */
const cut = (cls: string, x: number, y: number, w: number, h: number, body: string, style = '') =>
  `<svg class="${cls}" viewBox="${f(x)} ${f(y)} ${f(w)} ${f(h)}" focusable="false" style="left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%;width:${((w / W) * 100).toFixed(2)}%;${style}">${body}</svg>`;

const figure = (n: string, x: number) => `<text x="${x}" y="${FOOT}">${n}</text>`;

const spray = ({ r, rays, tips, count }: Firework, seed: number) => {
  // Seeded, so the rays differ a little from each other but not from visit to visit
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const ray = (a: number, from: number, to: number) => `M${f(Math.cos(a) * from)} ${f(Math.sin(a) * from)}L${f(Math.cos(a) * to)} ${f(Math.sin(a) * to)}`;
  let [long, dots, short] = ['', '', ''];
  for (let i = 0; i < count; i += 1) {
    const a = ((i + rnd() * 0.3) / count) * Math.PI * 2;
    const reach = r * (0.8 + rnd() * 0.12);
    long += ray(a, r * 0.38, reach);
    dots += ray(a, reach + 4, reach + 4.1);
    if (i % 2) short += ray(a, r * 0.15, r * 0.28);
  }
  return `<path d="${long}" stroke="${rays}"/><path d="${dots}" stroke="${tips}" stroke-width="3"/><path d="${short}" stroke="${tips}"/>`;
};

export const newYearSky = (year: number) => {
  const now = String(year);
  const old = String(year - 1);
  const [thousands, , tens, ones] = now;
  const last = (cls: string, n: string) => cut(cls, FIGURES[3] - 60, 60, 120, 170, figure(n, FIGURES[3]));

  const fireworks = FIREWORKS.map((w, i) => {
    const size = w.r + 4;
    const at = `--at:${w.at}s;`;
    return `<i class="ny-rocket" style="left:${((w.x / W) * 100).toFixed(2)}%;top:${((w.y / H) * 100).toFixed(2)}%;background:linear-gradient(${w.rays},transparent);${at}"></i>`
      + cut('ny-burst', w.x - size, w.y - size, size * 2, size * 2, `<g transform="translate(${w.x} ${w.y})">${spray(w, i * 7 + 3)}</g>`, at);
  }).join('');

  return `<div class="ny" data-new-year>
      <div class="ny-year">
        ${cut('ny-figures', 60, 60, 410, 170, `<defs><linearGradient id="ny-gold" gradientUnits="userSpaceOnUse" x1="0" y1="78" x2="0" y2="214"><stop offset="0" stop-color="#F5C25A"/><stop offset="1" stop-color="#FADFA3"/></linearGradient></defs>${figure(thousands, FIGURES[0])}<circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r - STROKE / 2 + 1}" stroke-width="${STROKE}"/>${figure(tens, FIGURES[2])}`)}
        ${last('ny-old', old.slice(-1))}
        ${last('ny-new', ones)}
      </div>
      ${fireworks}
    </div>`;
};
