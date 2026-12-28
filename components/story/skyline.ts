import type { RegionCode } from "@/lib/regions";

/*
  The city outside the window in the homepage story, and the picture beside the
  hero copy: New York on the U.S. site, Toronto on the Canadian one.

  U.S.: from across the harbor, with the Chrysler Building, the Empire State
  Building, One World Trade Center and the Statue of Liberty.
  Canada: from Lake Ontario, with the Rogers Centre, the CN Tower, South Core,
  the financial district and the east waterfront.

  Both stand at the water's edge and share the sky and the water, and the
  tallest tower stands at CX in both, where the sun and the beacon are.

  It is built as layers (sky, distant towers, mid-rise towers, waterfront,
  lake), each at its own depth in a CSS 3D scene that turns with the pointer.
  Animations only move or fade whole layers, so they stay on the graphics chip.
*/

type Point = [number, number];
type Tone = 'blue' | 'glass' | 'dark' | 'light' | 'gold' | 'pale' | 'teal';

export const skyline = (country: RegionCode): string => {
  const W = 720;
  const H = 440;
  const BASE = 336;
  const WL = BASE + 3;
  const DX = 11;
  const DY = -7;
  const PERSPECTIVE = 1000;
  const CX = 262;
  const f = (n: number) => Math.round(n * 10) / 10;
  const pct = (x: number, y: number) => `left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%`;

  // Seeded so every build draws the same city
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  // Fills go through --n so the night layers can reuse the same shapes in navy
  const fill = (v: string) => `style="fill:var(--n,${v})"`;
  const flat = (v: string) => `style="fill:var(--n,${v});stroke:none"`;
  const poly = (pts: Point[], v: string) => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" ${fill(v)}/>`;
  const rect = (x: number, y: number, w: number, h: number, v: string, style = fill) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" ${style(v)}/>`;

  // Window lights that come on at night, split across two layers that fade in turn
  let lit: [string, string] = ['', ''];
  const light = (x: number, y: number, w = 2.2, h = 3.2) => {
    lit[rnd() < 0.5 ? 0 : 1] += `M${f(x)} ${f(y)}h${w}v${h}h-${w}z`;
  };

  const TONES: Record<Tone, [front: string, side: string, cap: string, windows: string]> = {
    blue: ['url(#tor-bf)', 'url(#tor-bs)', '#E3EDF9', 'url(#tor-win)'],
    glass: ['url(#tor-gl)', 'url(#tor-gs)', '#E2F2F5', 'url(#tor-win)'],
    dark: ['url(#tor-df)', '#12243D', '#5A7AA6', 'url(#tor-win)'],
    light: ['url(#tor-lf)', '#A9BCD6', '#FFFFFF', 'url(#tor-win-d)'],
    gold: ['url(#tor-gf)', '#A88A48', '#F6EBCB', 'url(#tor-win)'],
    pale: ['url(#tor-pf)', '#BCCCE1', '#F2F6FB', ''],
    teal: ['url(#tor-tf)', '#127A81', '#D4F5F2', 'url(#tor-win)'],
  };

  // Extruded block: front face, a right side and a top that recede by depth k.
  // A slant drops one end of the roof: positive lowers the right, negative the left.
  const box = (x0: number, x1: number, top: number, tone: Tone = 'blue', k = 1, bottom = BASE, windows = true, slant = 0) => {
    const [front, side, cap, win] = TONES[tone];
    const dx = DX * k;
    const dy = DY * k;
    const tl = top + Math.max(0, -slant);
    const tr = top + Math.max(0, slant);
    let s = poly([[x1, tr], [x1 + dx, tr + dy], [x1 + dx, bottom + dy], [x1, bottom]], side)
      + poly([[x0, tl], [x1, tr], [x1 + dx, tr + dy], [x0 + dx, tl + dy]], cap)
      + (slant ? poly([[x0, tl], [x1, tr], [x1, bottom], [x0, bottom]], front) : rect(x0, top, x1 - x0, bottom - top, front));
    if (windows && win) {
      const xs = Math.ceil((x0 + 0.6) / 5) * 5;
      const xe = Math.floor((x1 - 0.6) / 5) * 5;
      const ys = Math.ceil((Math.max(tl, tr) + 4) / 8) * 8;
      const ye = Math.floor((bottom - 3) / 8) * 8;
      if (xe > xs && ye > ys) {
        s += rect(xs, ys, xe - xs, ye - ys, win, flat);
        for (let gy = ys; gy < ye; gy += 8) for (let gx = xs; gx < xe; gx += 5) if (rnd() < 0.55) light(gx + 1.4, gy + 2);
      }
    }
    return s;
  };

  // Round section of the CN Tower: shaded band, curved underside, elliptical top
  const pod = (top: number, bottom: number, rTop: number, rBot: number) => `<path d="M${f(CX - rTop)},${f(top)} L${f(CX - rBot)},${f(bottom)} A${f(rBot)} ${f(rBot * 0.26)} 0 0 0 ${f(CX + rBot)},${f(bottom)} L${f(CX + rTop)},${f(top)} Z" ${fill('url(#tor-tc)')}/>`
    + `<ellipse cx="${CX}" cy="${f(top)}" rx="${f(rTop)}" ry="${f(rTop * 0.26)}" ${fill('#D4F5F2')}/>`;

  const cnTower = () => {
    const t = 'url(#tor-tc)';
    let s = poly([[CX - 23, BASE], [CX - 12.5, BASE - 32], [CX - 6.5, 161], [CX + 6.5, 161], [CX + 12.5, BASE - 32], [CX + 23, BASE]], t)
      + rect(CX - 1.6, 168, 1.8, 132, 'rgba(255,255,255,.55)', flat)
      + pod(151, 161, 23, 6.5)
      + pod(138, 151, 25, 23)
      + pod(132, 138, 17.5, 25)
      + poly([[CX - 4.1, 132], [CX - 3, 91], [CX + 3, 91], [CX + 4.1, 132]], t)
      + pod(83, 91, 7.8, 6)
      + poly([[CX - 2.2, 83], [CX - 1, 46], [CX, 24], [CX + 1, 46], [CX + 2.2, 83]], t);
    for (let x = CX - 21; x <= CX + 18; x += 4.5) {
      s += rect(x, 142.5, 2.2, 2.8, 'rgba(255,255,255,.55)', flat);
      light(x, 142.5, 2.2, 2.8);
    }
    for (let x = CX - 5; x <= CX + 3; x += 3) light(x, 85.5, 1.6, 2);
    return s;
  };

  const rogersCentre = () => {
    const x0 = 158;
    const x1 = 236;
    const top = 316;
    const c = 197 + DX * 0.6;
    const base = top + DY * 0.6;
    let s = box(x0, x1, top, 'light', 1.2, BASE, false)
      + `<path d="M${f(c - 39)},${f(base)} A39 19 0 0 1 ${f(c + 39)},${f(base)} Z" ${fill('url(#tor-lc)')}/>`
      + `<path d="M${f(c - 26)},${f(base)} A26 19 0 0 1 ${f(c + 26)},${f(base)} M${f(c - 13)},${f(base)} A13 19 0 0 1 ${f(c + 13)},${f(base)} M${f(c)},${f(base - 19)} L${f(c)},${f(base)}" fill="none" style="stroke:var(--ns,rgba(110,135,172,.6))" stroke-width=".7"/>`;
    for (let x = x0 + 4; x < x1 - 4; x += 6) {
      s += rect(x, 323, 3, 5, 'rgba(110,135,172,.35)', flat);
      if (rnd() < 0.7) light(x, 323, 3, 5);
    }
    return s;
  };

  // Front row, west to east. Later shapes overlap earlier ones, as nearer buildings would.
  const toronto = () => [
    // West: CityPlace and Liberty Village condos, lower than downtown
    box(8, 22, 294), box(26, 42, 266, 'glass', 1, BASE, true, 9), box(46, 60, 282),
    box(64, 82, 250), box(68, 78, 242, 'blue', 0.6, 250, false),
    box(86, 100, 274, 'glass'), box(104, 120, 258, 'blue', 1, BASE, true, -8), box(124, 140, 286),
    rogersCentre(),
    cnTower(),
    // South Core towers, with the convention centre in front of them
    box(296, 312, 228, 'glass', 1, BASE, true, 10), box(316, 330, 246),
    box(334, 352, 210), box(338, 348, 202, 'blue', 0.6, 210, false),
    box(356, 372, 236, 'glass', 1, BASE, true, -10),
    box(288, 336, 324, 'pale', 1.4),
    // Financial district: Royal Bank Plaza, TD Centre, First Canadian Place, Scotia Plaza,
    // Commerce Court West, Bay Adelaide Centre, CIBC Square
    box(378, 394, 250, 'gold'), box(390, 408, 230, 'gold'),
    box(412, 430, 210, 'dark'),
    box(434, 462, 164, 'light'), box(440, 456, 156, 'light', 0.5, 164, false),
    box(466, 482, 228, 'dark'),
    box(486, 510, 186), box(486, 493, 176, 'blue', 0.5, 186, false), box(503, 510, 176, 'blue', 0.5, 186, false),
    box(514, 532, 204), box(517, 529, 198, 'blue', 0.5, 204, false),
    box(536, 556, 192),
    box(560, 578, 206, 'blue', 1, BASE, true, 10),
    // East waterfront, stepping down
    box(584, 600, 236, 'glass'),
    box(604, 620, 214), box(608, 616, 206, 'blue', 0.5, 214, false),
    box(624, 640, 254, 'glass', 1, BASE, true, 8), box(644, 662, 262), box(666, 680, 278, 'glass'),
    box(684, 700, 288, 'blue', 1, BASE, true, -6), box(704, 716, 302),
  ];

  // Setbacks up to the mast, the way the Empire State Building steps in
  const empireState = () => {
    const t = 'url(#tor-tc)';
    let s = poly([[CX - 1.7, 84], [CX - 0.7, 50], [CX, 24], [CX + 0.7, 50], [CX + 1.7, 84]], t)
      + `<path d="M${CX - 5.5},98 L${CX - 4.6},86 Q${CX - 4},79 ${CX},78 Q${CX + 4},79 ${CX + 4.6},86 L${CX + 5.5},98 Z" ${fill(t)}/>`
      + poly([[CX - 8, 116], [CX - 6.2, 98], [CX + 6.2, 98], [CX + 8, 116]], t)
      + box(CX - 13, CX + 13, 116, 'teal', 0.5)
      + box(CX - 18, CX + 18, 130, 'teal', 0.7)
      + box(CX - 22, CX + 22, 152, 'teal', 0.9);
    // The long pale piers between the windows
    for (const x of [-15, -5, 5, 15]) s += rect(CX + x - 0.8, 134, 1.6, 122, 'rgba(255,255,255,.4)', flat);
    s += box(CX - 29, CX + 29, 256, 'teal') + box(CX - 36, CX + 36, 298, 'teal');
    for (let y = 101; y < 114; y += 5) light(CX - 2, y, 4, 2.4);
    for (let x = CX - 11; x < CX + 11; x += 3.6) light(x, 119, 1.9, 6);
    return s;
  };

  const chrysler = (c: number) => {
    let s = box(c - 12, c + 12, 204, 'light', 0.8)
      + poly([[c - 1.3, 160], [c, 116], [c + 1.3, 160]], 'url(#tor-lc)')
      + `<path d="M${c - 12},204 C${c - 12},184 ${c - 5},170 ${c},150 C${c + 5},170 ${c + 12},184 ${c + 12},204 Z" ${fill('url(#tor-lc)')}/>`;
    // The crown's arches, each with its row of pointed windows
    [[9.6, 201, 22], [7.2, 192, 19], [4.8, 183, 15]].forEach(([r, y, h]) => {
      s += `<path d="M${f(c - r)},${y} C${f(c - r)},${f(y - h * 0.6)} ${f(c - r * 0.4)},${f(y - h * 0.9)} ${c},${f(y - h)} C${f(c + r * 0.4)},${f(y - h * 0.9)} ${f(c + r)},${f(y - h * 0.6)} ${f(c + r)},${y}" fill="none" style="stroke:var(--ns,rgba(84,112,156,.8))" stroke-width=".9"/>`;
      for (let x = -r + 2.4; x < r - 1; x += 3.2) light(c + x, y - 4 - (1 - Math.abs(x) / r) * h * 0.35, 1.5, 3);
    });
    return s + box(c - 18, c + 18, 272, 'light') + box(c - 23, c + 23, 310, 'light');
  };

  // Eight tall triangles: the ones that stand on the base are lit, the ones that hang from the top are in shade
  const oneWorldTrade = (c: number) => {
    const top = 128;
    const low = 308;
    let s = poly([[c - 1.2, top], [c, 70], [c + 1.2, top]], 'url(#tor-lc)')
      + rect(c - 6, top - 5, 12, 5, '#D5DFEC')
      + poly([[c - 17, low], [c - 13.5, top], [c + 13.5, top], [c + 17, low]], 'url(#tor-gl)')
      + poly([[c + 17, low], [c + 13.5, top], [c + 1, top]], 'url(#tor-gs)')
      + poly([[c - 17, low], [c - 13.5, top], [c + 1, top]], '#8FC0CC')
      + box(c - 17, c + 17, low, 'glass', 0.6);
    for (let y = top + 7; y < low - 4; y += 7) for (let x = c - 11; x < c + 10; x += 4.4) if (rnd() < 0.45) light(x, y, 2.2, 2.6);
    return s;
  };

  const woolworth = (c: number) => box(c - 7, c + 7, 184, 'light', 0.6)
    + poly([[c - 7, 184], [c, 160], [c + 7, 184]], '#4EA79B') + poly([[c + 7, 184], [c, 160], [c + 11.2, 181]], '#2F8278')
    + box(c - 12, c + 12, 214, 'light', 0.8);

  const liberty = (c: number) => {
    const [mid, dark, pale] = ['url(#tor-vg)', '#3F9384', '#C4EBDD'];
    const y = 270; // where she stands on the pedestal
    const line = (d: string) => `<path d="${d}" fill="none" style="stroke:var(--ns,#4B9F90)" stroke-width="1"/>`;
    const at = (pts: Point[]): Point[] => pts.map(([u, v]) => [c + u, y + v]);
    // The star fort, then the pedestal with its loggia
    let s = box(c - 34, c + 32, 322, 'pale', 1.4, BASE, false) + box(c - 24, c + 22, 312, 'light', 1, 322, false)
      + poly(at([[-13, 42], [-10, 6], [10, 6], [13, 42]]), 'url(#tor-lf)') + poly(at([[13, 42], [10, 6], [14, 3], [18, 38]]), '#A9BCD6')
      + rect(c - 12, y + 2, 24, 5, '#FFFFFF') + poly(at([[12, 7], [12, 2], [16, -1], [16, 4]]), '#B4C5DB');
    for (const x of [-6.5, -1.6, 3.3]) { s += rect(c + x, y + 13, 3.2, 11, 'rgba(92,125,179,.5)', flat); light(c + x, y + 13, 3.2, 11); }
    // Rays of the crown
    for (let i = 0; i < 7; i += 1) {
      const a = (-72 + i * 24) * (Math.PI / 180);
      const [u, v] = [Math.sin(a), -Math.cos(a)];
      s += poly(at([[u * 4 - v * 0.9, -61 + v * 4 + u * 0.9], [u * 12, -61 + v * 12], [u * 4 + v * 0.9, -61 + v * 4 - u * 0.9]]), pale);
    }
    s += poly(at([[-9.5, -44], [-15, -71], [-11, -72.5], [-3, -49]]), mid) // the raised arm, then its sleeve
      + poly(at([[-10, -42], [-13, -58], [-7.5, -60], [-1, -48]]), dark)
      + `<path d="M${c - 13},${y} C${c - 13},${y - 18} ${c - 11},${y - 34} ${c - 9},${y - 47} C${c - 5},${y - 52} ${c + 5},${y - 52} ${c + 8},${y - 47} C${c + 12},${y - 34} ${c + 13},${y - 16} ${c + 13},${y} Z" ${fill(mid)}/>`
      + `<path d="M${c + 2},${y} C${c + 5},${y - 18} ${c + 3},${y - 36} ${c + 6},${y - 49} C${c + 11},${y - 40} ${c + 13},${y - 18} ${c + 13},${y} Z" ${fill(dark)}/>`
      + line(`M${c - 8} ${y - 1}C${c - 7} ${y - 16} ${c - 7} ${y - 26} ${c - 4} ${y - 40}M${c - 3} ${y - 1}C${c - 2} ${y - 14} ${c - 3} ${y - 24} ${c + 1} ${y - 38}M${c - 9} ${y - 34}C${c - 3} ${y - 28} ${c + 4} ${y - 30} ${c + 9} ${y - 40}`)
      + poly(at([[7, -38], [15, -41], [17, -25], [9.5, -22]]), pale) // the tablet
      + `<ellipse cx="${c}" cy="${y - 56}" rx="4.4" ry="6" ${fill(pale)}/>`
      + poly(at([[-5.4, -58.5], [-4.6, -62.5], [4.6, -62.5], [5.4, -58.5]]), mid)
      + rect(c - 14.6, y - 78, 3, 7, dark) + poly(at([[-17.4, -78], [-8.8, -78], [-10.6, -75], [-15.6, -75]]), pale)
      + `<path d="M${c - 13.1},${y - 90} C${c - 8.5},${y - 85} ${c - 9},${y - 80} ${c - 13.1},${y - 78} C${c - 17.2},${y - 80} ${c - 17.6},${y - 84} ${c - 13.1},${y - 90} Z" ${fill('#F2B544')}/>`;
    lit[0] += `M${c - 13.1} ${y - 90}C${c - 8.5} ${y - 85} ${c - 9} ${y - 80} ${c - 13.1} ${y - 78}C${c - 17.2} ${y - 80} ${c - 17.6} ${y - 84} ${c - 13.1} ${y - 90}z`;
    for (let x = -3.6; x < 3; x += 1.9) light(c + x, y - 61.6, 1.1, 1.7);
    return s;
  };

  // Front row, north to south: midtown, Chelsea, downtown, then the harbor
  const newYork = () => [
    box(6, 20, 286), box(24, 38, 258, 'glass'), box(42, 56, 240), box(60, 74, 268, 'dark'),
    box(80, 89, 164, 'light', 0.6), // 432 Park Avenue
    box(94, 112, 232, 'glass', 1, BASE, true, 12), box(114, 128, 250),
    chrysler(150),
    box(180, 198, 214, 'glass', 1, BASE, true, -14), // One Vanderbilt
    box(202, 220, 246), box(172, 186, 276, 'gold'),
    empireState(),
    box(304, 318, 252, 'gold'), box(322, 342, 196, 'glass', 1, BASE, true, -16), box(346, 360, 224, 'glass', 1, BASE, true, 9), // Hudson Yards
    box(364, 380, 262), box(384, 398, 246, 'dark'), box(402, 416, 268, 'gold'),
    woolworth(432),
    box(448, 458, 206),
    oneWorldTrade(478),
    box(499, 515, 178, 'glass', 0.9), box(519, 533, 196, 'light', 0.9, BASE, true, 8), // 3 and 4 World Trade Center
    box(537, 551, 214), box(541, 547, 204, 'blue', 0.5, 214, false), box(555, 569, 250, 'gold'),
    box(573, 586, 282, 'glass'),
    box(660, 672, 306, 'pale', 1, BASE, false), box(676, 692, 298, 'pale', 1, BASE, false), box(696, 714, 308, 'pale', 1, BASE, false),
    liberty(622),
  ];

  // One city: its front row, its lights, the mid-rise towers one step back and the distant ones in haze.
  // near and away say how high each of those stands at x.
  const city = (row: () => string[], near: (x: number) => number, away: (x: number) => number) => {
    const front = row().join('');
    const mid = [];
    for (let x = 0; x < W - 10;) {
      const w = 14 + rnd() * 12;
      const h = near(x) + rnd() * 34;
      mid.push(box(x, x + w, BASE - h, 'pale', 0.8, BASE, false));
      x += w + 4 + rnd() * 8;
    }
    const far = [];
    for (let x = 0; x < W;) {
      const w = 12 + rnd() * 16;
      const h = away(x) + rnd() * 50;
      far.push(`M${f(x)} ${BASE}v${f(-h)}h${f(w)}V${BASE}z`);
      x += w + 1 + rnd() * 5;
    }
    return { front, mid: mid.join(''), far: `<path d="${far.join('')}"/>`, lit };
  };
  const hill = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
  const c = country === 'ca'
    ? city(toronto, (x) => 46 + 96 * hill(x, 470, 150), (x) => 34 + 70 * hill(x, 440, 220))
    : city(newYork, (x) => (x > 566 ? 8 : 40 + 88 * hill(x, 190, 130) + 92 * hill(x, 495, 70)), (x) => (x > 575 ? 16 : 34 + 72 * hill(x, 200, 150) + 74 * hill(x, 480, 90)));

  const flip = `matrix(1 0 0 -1 0 ${2 * WL})`;
  const reflect = (id: string, style = '') => `<g mask="url(#tor-fade)"><use href="#${id}" transform="${flip}"${style}/></g>`;
  const night = (id: string, color: string) => {
    const style = ` style="--n:${color};--ns:none"`;
    return `<use href="#${id}"${style}/>${reflect(id, style)}`;
  };
  const svg = (body: string, view = `0 0 ${W} ${H}`) => `<svg viewBox="${view}" focusable="false">${body}</svg>`;
  const layer = (cls: string, z: number, d: number, body: string) => `<div class="tor-layer ${cls}" style="--z:${z}px;--s:${((PERSPECTIVE - z) / PERSPECTIVE).toFixed(3)};--d:${d}s">${body}</div>`;

  const quay = (tone: string) => `<polygon points="0,${BASE} ${W},${BASE} ${W + 15},${BASE - 10} 15,${BASE - 10}" fill="${tone}"/>`;
  const water = `<rect x="0" y="${WL}" width="${W}" height="${H - WL}" fill="url(#tor-water)"/>`
    + quay('#EDF2F8')
    + `<rect x="0" y="${BASE}" width="${W + 15}" height="3" fill="#C6D3E2"/>`;

  // Ripples repeat every 720 units so the track can loop seamlessly
  const ripples = [[8, '34 26'], [17, '22 18'], [29, '14 22'], [44, '8 28'], [62, '6 30']]
    .map(([y, dash], i) => `<line x1="${i * 7}" y1="${y}" x2="${2 * W}" y2="${y}" stroke-dasharray="${dash}"/>`).join('');

  const boat = '<svg viewBox="0 0 24 30" focusable="false"><path d="M11.5 2 L11.5 17 L3 17 Z" fill="#FFFFFF" stroke="#9FB4D0" stroke-width=".6"/><path d="M12.5 5 L12.5 17 L19 17 Z" fill="#E8F1FA" stroke="#9FB4D0" stroke-width=".6"/><path d="M1 18 L23 18 L20 22 L4 22 Z" fill="#2F4F7F"/><path d="M4 23 L20 23 L19 25 L5 25 Z" fill="#2F4F7F" opacity=".18"/></svg>';

  const defs = `<defs>
        <linearGradient id="tor-bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4CCEC"/><stop offset="1" stop-color="#6F92C8"/></linearGradient>
        <linearGradient id="tor-bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5C7DB3"/><stop offset="1" stop-color="#3B5B91"/></linearGradient>
        <linearGradient id="tor-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0E6"/><stop offset="1" stop-color="#6FA3B8"/></linearGradient>
        <linearGradient id="tor-gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E8698"/><stop offset="1" stop-color="#346B7E"/></linearGradient>
        <linearGradient id="tor-df" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A5B88"/><stop offset="1" stop-color="#1B3557"/></linearGradient>
        <linearGradient id="tor-lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F9FC"/><stop offset="1" stop-color="#CFDBEA"/></linearGradient>
        <linearGradient id="tor-gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEDDB0"/><stop offset="1" stop-color="#C6A45C"/></linearGradient>
        <linearGradient id="tor-pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFE8F4"/><stop offset="1" stop-color="#C7D6EA"/></linearGradient>
        <linearGradient id="tor-tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A5E3E1"/><stop offset="1" stop-color="#3BA9AC"/></linearGradient>
        <linearGradient id="tor-vg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A8DECD"/><stop offset="1" stop-color="#62B3A2"/></linearGradient>
        <linearGradient id="tor-tc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1C949A"/><stop offset=".3" stop-color="#C9F4F2"/><stop offset=".62" stop-color="#4EC0C0"/><stop offset="1" stop-color="#0F737A"/></linearGradient>
        <linearGradient id="tor-lc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9DB1CC"/><stop offset=".35" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#D5DFEC"/><stop offset="1" stop-color="#8DA2BF"/></linearGradient>
        <linearGradient id="tor-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9E5F1" stop-opacity=".9"/><stop offset="1" stop-color="#D9E5F1" stop-opacity="0"/></linearGradient>
        <linearGradient id="tor-fade-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A7A7A"/><stop offset=".8" stop-color="#000"/></linearGradient>
        <mask id="tor-fade" maskUnits="userSpaceOnUse" x="0" y="${WL}" width="${W + 20}" height="${H - WL}"><rect x="0" y="${WL}" width="${W + 20}" height="${H - WL}" fill="url(#tor-fade-g)"/></mask>
        <pattern id="tor-win" width="5" height="8" patternUnits="userSpaceOnUse"><rect x="1.4" y="2" width="2.2" height="3.2" rx=".3" fill="#FFFFFF" fill-opacity=".34"/></pattern>
        <pattern id="tor-win-d" width="5" height="8" patternUnits="userSpaceOnUse"><rect x="1.4" y="2" width="2.2" height="3.2" rx=".3" fill="#5C7DB3" fill-opacity=".3"/></pattern>
      </defs>`;

  const edges = 'style="stroke:var(--ns,rgba(255,255,255,.45));stroke-width:.5;stroke-linejoin:round"';

  return `<div class="tor" data-scene>
      <svg class="tor-defs" width="0" height="0" focusable="false">${defs}</svg>
      <div class="tor-scene">
        ${layer('tor-sky tor-fade', -320, 0, `<div class="tor-haze"></div><div class="tor-dusk"></div><div class="tor-ember"></div><div class="tor-sunclip"><div class="tor-sun"></div></div>`)}
        ${layer('tor-far tor-fade', -220, 0.1, svg(c.far))}
        ${layer('tor-night tor-night--far', -220, 0.1, svg(c.far))}
        ${layer('tor-mid tor-fade', -90, 0.25, svg(`<g id="tor-mid" ${edges}>${c.mid}</g>${reflect(`tor-mid`)}`))}
        ${layer('tor-night tor-night--mid', -90, 0.25, svg(night(`tor-mid`, '#17345E')))}
        ${layer('tor-front tor-fade', 0, 0.4, svg(`${water}<g id="tor-bldg" ${edges}>${c.front}</g>${reflect(`tor-bldg`)}`))}
        ${layer('tor-night', 0, 0.4, svg(`${quay('#0B2242')}<rect x="0" y="${BASE}" width="${W + 15}" height="4" fill="#0B2242"/>` + night(`tor-bldg`, '#0B2242')))}
        ${layer('tor-lit tor-lit--a', 0, 0.4, svg(`<path id="tor-lit-a" fill="#FFEFC4" d="${c.lit[0]}"/>${reflect(`tor-lit-a`)}`))}
        ${layer('tor-lit tor-lit--b', 0, 0.4, svg(`<path id="tor-lit-b" fill="#DDF7FA" d="${c.lit[1]}"/>${reflect(`tor-lit-b`)}`))}
        ${layer('tor-fx', 0, 0.4, `<span class="tor-glow" style="${pct(CX, 145)}"></span><span class="tor-beacon" style="${pct(CX, 24)}"></span>`)}
        ${layer('tor-lake tor-fade', 40, 0.6, `<div class="tor-ripples" style="top:${((WL / H) * 100).toFixed(2)}%"><div class="tor-ripples-track">${svg(ripples, `0 0 ${2 * W} ${H - WL}`)}</div></div><div class="tor-boat" style="top:${(((WL + 14) / H) * 100).toFixed(2)}%">${boat}</div>`)}
      </div>
    </div>`;
};
