import type { RegionCode } from "@/lib/regions";
import { DESK, EDGE, FLOOR, LIST, PILE, READY, SCREEN, SHEET, SKY, TEAM_X, WINDOW } from "./places";
import { CLIENTS, QUESTION, formOf, sheet } from "./returns";
import { skyline } from "./skyline";

/*
  The rooms in the homepage story: one night in April, told by scrolling.

  The skyline from the hero turns out to be the view from your office window.
  You go home, night falls, the office shrinks to a dot on the globe, and the
  globe turns to a morning at the delivery center in Ahmedabad. A return is
  checked three times there, then that room shrinks into the monitor on your
  empty desk, where the pile goes down until 9:00 AM.

  This file only draws, once, when HomeStory.tsx starts the story. motion.ts
  moves everything with the scroll. Both take their positions from places.ts, so
  they are set once.

  To keep it smooth, nothing large is redrawn while it moves. Each part that
  moves or fades is a picture of its own (a layer), and nightfall is a second,
  darker copy of a layer fading in over the first.

  The drawings are strings rather than JSX on purpose: there are about two
  thousand shapes, React never needs to touch them again once they are on the
  page, and as components each one would be created and compared on load.
*/

type Box = [x: number, y: number, width: number, height: number];
type Teammate = {
  x: number; role: string; skin: string; shade: string; hair: string;
  style: 'short' | 'beard' | 'long'; top: string; top2: string; collar: string;
};

const f = (n: number) => Math.round(n * 10) / 10;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${r ? ` rx="${r}"` : ''} fill="${fill}"${extra ? ` ${extra}` : ''}/>`;
const path = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;
// One layer, cropped to what it shows. box is [x, y, width, height] in drawing units.
const place = ([x, y, w, h]: Box) => `style="--x:${x};--y:${y};--w:${w};--h:${h}"`;
const layer = (name: string, [x, y, w, h]: Box, body: string, more = '') => `<svg class="ink${more}" data-part="${name}" viewBox="${x} ${y} ${w} ${h}" ${place([x, y, w, h])} focusable="false">${body}</svg>`;
const dayAndNight = (name: string, box: Box, draw: (night: boolean) => string) => layer(name, box, draw(false)) + layer(name, box, draw(true), ' ink--night');

/* ---------- Your office, seen from your side of the desk ---------- */

const officeWindow = () => {
  const { x, y, w, h } = WINDOW;
  const b = 13;
  return `<g>
        <path d="M${x - b} ${y - b}h${w + 2 * b}v${h + 2 * b}h${-(w + 2 * b)}zM${x} ${y}v${h}h${w}v${-h}z" fill="var(--frame)" fill-rule="evenodd"/>
        <path d="M${x - b} ${y - b}h${w + 2 * b}v${h + 2 * b}h${-(w + 2 * b)}z" fill="none" stroke="var(--edge)"/>
        <path d="M${x} ${y}h${w}v${h}h${-w}z" fill="none" stroke="var(--edge)"/>
        ${[0.262, 0.74].map((k) => rect(x + w * k - 5, y, 10, h, 'var(--frame)') + `<path d="M${f(x + w * k - 5)} ${y}v${h}M${f(x + w * k + 5)} ${y}v${h}" stroke="var(--edge)" fill="none"/>`).join('')}
        ${rect(x - b - 14, y + h + b, w + 2 * b + 28, 15, 'var(--frame)', 2, 'stroke="var(--edge)"')}
      </g>`;
};

// Your tax software: the clients on the left, the open return on the right. It is text, not a drawing, so it stays sharp.
const queue = (region: RegionCode) => `<div class="ink screen" data-part="screen" ${place([SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h])}>
            <p class="screen-bar"><b>Returns</b><span data-part="count">0 of 6 done</span></p>
            ${CLIENTS.map((name, i) => `<p class="job" data-job="${i}" data-state="todo" style="--row:${i}"><b>${name}</b><span>${formOf(region, i)}</span><em>To do</em></p>`).join('')}
            ${CLIENTS.map((_, i) => sheet(region, i)).join('')}
          </div>`;

const cursor = () => '<path d="M0 0v15l4-3.600 2.600 5.800 2.800-1.300-2.600-5.600h5.200z" fill="#0F1B2A" stroke="#fff" stroke-width="1.200"/>';

const monitor = () => {
  const { x, y, w, h } = SCREEN;
  const c = x + w / 2;
  return `<g class="monitor">
        ${path(`M${c - 19} ${y + h + 8}h38l5 ${DESK - y - h - 12}h-48z`, 'var(--metal)')}
        ${rect(c - 62, DESK - 7, 124, 8, 'var(--metal)', 4)}
        ${rect(x - 10, y - 10, w + 20, h + 20, 'var(--bezel)', 9)}
      </g>`;
};

// Mostly manila. The top of the pile, which goes first, is the first return on the screen.
const FOLDERS = 'aabaacaaabaaca';
const NAMES = [...CLIENTS, 'Okafor', 'Price Bros', 'Lindqvist', 'Dunmore Farms', 'Adeyemi', 'Castell Roofing', 'Novak', 'Beaumont'].reverse();
const folder = (i: number) => `<svg class="ink folder" data-folder="${i}" viewBox="-4 -16 180 20" ${place([-4, -16, 180, 20])} focusable="false">
          ${rect(0, -13, PILE.w, 13, `var(--file-${FOLDERS[i]})`, 2)}
          ${rect(4, -2.4, PILE.w - 4, 1.5, 'var(--paper)')}
          ${rect(12, -12, 78, 8.4, 'var(--paper)', 1)}<text x="16" y="-5" class="folder-name">${NAMES[i]}</text>
          ${i === PILE.count - 1 ? `<g data-flag>${rect(PILE.w - 14, -12, 26, 11, '#F2B544', 2)}</g>` : ''}
        </svg>`;

const desk = () => `<g>
        ${path(`M58 ${DESK}H968L986 ${DESK + 26}H40z`, 'var(--desk)')}
        ${rect(40, DESK + 26, 946, EDGE, 'var(--desk-edge)')}
        ${[74, 936].map((x) => rect(x, DESK + 26 + EDGE, 16, FLOOR - DESK - EDGE, 'var(--leg)')).join('')}
        ${rect(90, DESK + 26 + EDGE, 846, 5, 'var(--shade)')}
      </g>`;

const tray = (x: number, label: string) => `<g>
        ${rect(x - 10, DESK - 1, PILE.w + 20, 7, 'var(--tray)', 2)}
        <g class="tray-tag">${rect(x + PILE.w / 2 - 40, DESK + 29, 80, 18, 'var(--paper)', 3)}<text x="${x + PILE.w / 2}" y="${DESK + 42.500}" text-anchor="middle" class="tray-label">${label}</text></g>
      </g>`;

const mug = () => `<g transform="translate(318 ${DESK + 12})">
        <path d="M30-26h7q9 0 9 9t-9 9h-7" fill="none" stroke="var(--st-primary)" stroke-width="5"/>
        ${path('M0-34h32v27q0 7-7 7H7q-7 0-7-7z', 'var(--st-primary)')}
      </g>`;
const steam = () => `<path transform="translate(318 ${DESK + 12})" d="M10-42q-5-7 0-14t0-14M22-42q-5-7 0-14t0-14" fill="none" stroke="#BFD0D6" stroke-width="2.400" stroke-linecap="round"/>`;

const keyboard = () => `<g>${path(`M476 ${DESK + 9}H652L660 ${DESK + 21}H468z`, 'var(--keys)')}</g>`;

// You, from behind: seated and typing, then on your feet. Your chair stays when you go.
const SHIRT = '#8DB4E2';
const SLEEVE = '#7BA4D6';
const SKIN = '#D9A27C';
const limb = (d: string, colour: string, width: number) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const you = () => `<g>
        <g data-part="legs">
          <g data-part="leg-a">${limb('M541 706L537 836', '#2B3A55', 31)}${path('M519 846h34q3 0 3 5v6h-42q-1-10 5-11z', '#1C2537')}</g>
          <g data-part="leg-b">${limb('M583 706L587 836', '#324362', 31)}${path('M605 846h-34q-3 0-3 5v6h42q1-10-5-11z', '#1C2537')}</g>
        </g>
        <g data-part="reach">
          ${limb('M511 604L480 648 500 594', SLEEVE, 30)}${limb('M613 604L644 648 624 594', SLEEVE, 30)}
          <circle cx="505" cy="580" r="12.500" fill="${SKIN}"/><circle cx="619" cy="580" r="12.500" fill="${SKIN}"/>
        </g>
        ${path('M494 722C490 640 492 600 524 582L548 570H576L600 582C632 600 634 640 630 722z', SHIRT)}
        <g data-part="arms">
          ${limb('M509 606C499 640 496 668 497 704', SLEEVE, 29)}${limb('M615 606C625 640 628 668 627 704', SLEEVE, 29)}
          <circle cx="497" cy="722" r="12.500" fill="${SKIN}"/><circle cx="627" cy="722" r="12.500" fill="${SKIN}"/>
          <path d="M617 734v-9q0-9 10-9t10 9v9" fill="none" stroke="#6B4A2F" stroke-width="5"/>${rect(598, 734, 58, 44, '#8A6240', 5)}${rect(598, 734, 58, 15, '#9C7350', 5)}
        </g>
        ${path('M547 542h30v30c-8 8-22 8-30 0z', '#C98F69')}
        ${path('M545 571c8 9 26 9 34 0l5 7c-10 12-34 12-44 0z', '#F4F8FC')}
        ${path('M523 500c-5-1-7 14 1 20zM601 500c5-1 7 14-1 20z', SKIN)}
        ${path('M562 446c-30 0-41 22-39 48 1 26 8 44 17 52 12 6 32 6 44 0 9-8 16-26 17-52 2-26-9-48-39-48z', '#4A3428')}
        ${path('M562 446c-30 0-41 22-39 48 8-20 22-30 45-29 12 1 24 6 33 24 0-24-11-43-39-43z', '#5B4233')}
      </g>`;

const chair = () => `<g>
        ${rect(554, 706, 16, 28, 'var(--leg)')}
        ${path('M562 726l-56 16v6h112v-6z', 'var(--leg)')}
        ${path('M500 612q0-14 14-14h96q14 0 14 14l6 86q0 22-22 22h-92q-22 0-22-22z', 'var(--chair)')}
        ${path('M512 624q0-12 12-12h76q12 0 12 12l3 50q-53 12-106 0z', 'var(--chair-2)')}
      </g>`;

const plant = () => `<g>
        ${path('M22 612C6 560 14 520 2 486 34 510 40 556 36 612zM32 612C40 548 66 524 88 512 84 556 64 588 46 612zM24 612C10 580-12 566-32 562-24 588-4 606 16 614z', 'var(--leaf)')}
        ${path('M34 612C32 566 42 520 58 490 66 530 58 580 44 612z', 'var(--leaf-2)')}
        ${path('M-2 608h66l-8 82H6z', 'var(--pot)')}
      </g>`;

const workplace = (night: boolean) => `
          <ellipse cx="520" cy="${FLOOR + 34}" rx="470" ry="22" fill="var(--shade)"/>
          ${desk()}
          ${tray(PILE.x, 'To do')}${tray(READY.x, 'Ready')}
          ${night ? `<defs><radialGradient id="st-glow"><stop offset="0" stop-color="#7FE6EC" stop-opacity=".5"/><stop offset="1" stop-color="#7FE6EC" stop-opacity="0"/></radialGradient></defs>
          <ellipse cx="560" cy="390" rx="430" ry="270" fill="url(#st-glow)"/><ellipse cx="560" cy="${DESK + 14}" rx="250" ry="16" fill="#BFF1F4" opacity=".3"/>` : ''}
          ${monitor()}
          ${keyboard()}`;

const office = (region: RegionCode) => `<div class="room room--office" data-room="office">
        <i class="wall" data-part="wall"></i><i class="wall wall--night" data-part="wall"></i>
        <div class="cam" data-cam>
          ${['', ' office-air--night'].map((k) => `<i class="office-air${k}" data-part="air" ${place([WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h])}></i>`).join('')}
          <div class="office-sky" data-sky ${place([WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h])}><div class="office-city" data-city>${skyline(region)}<i class="city-edge" data-part="edge"></i></div></div>
          <i class="floor" data-part="floor"></i><i class="floor ink--night" data-part="floor"></i>
          ${dayAndNight('frame', [60, 16, 880, 456], officeWindow)}
          ${dayAndNight('desk', [30, 118, 970, 636], workplace)}
          ${queue(region)}
          ${layer('cursor', [-2, -2, 16, 24], cursor())}
          ${['', ' ink--night'].map((night) => `<div class="stack${night}" data-part="stack">${Array.from({ length: PILE.count }, (_, i) => folder(i)).join('')}</div>`).join('')}
          ${layer('mug', [308, 466, 66, 72], mug())}
          ${layer('steam', [316, 454, 36, 42], steam(), ' steam')}
          ${dayAndNight('plant', [-110, 508, 140, 214], () => `<g transform="translate(-72 26)">${plant()}</g>`)}
          ${layer('you', [456, 436, 212, 430], you())}
          ${dayAndNight('chair', [490, 590, 144, 170], chair)}
        </div>
      </div>`;

/* ---------- Ahmedabad, seen from the other side of the screen ---------- */

const TEAM_DESK = 560;
const TEAM: Teammate[] = [
  { x: TEAM_X[0], role: 'Preparer', skin: '#C98C62', shade: '#B0764E', hair: '#1F1613', style: 'short', top: '#1E8C98', top2: '#187784', collar: '#F3F8F9' },
  { x: TEAM_X[1], role: 'Reviewer', skin: '#B9794F', shade: '#9F653F', hair: '#17110F', style: 'beard', top: '#9DBFE8', top2: '#86ABDA', collar: '#FFFFFF' },
  { x: TEAM_X[2], role: 'Engagement manager', skin: '#D39A72', shade: '#BA825B', hair: '#241814', style: 'long', top: '#28456F', top2: '#1D3658', collar: '#F6F1E8' },
];


const HAIR: Record<Teammate['style'], { front: string; back?: string; beard?: string }> = {
  short: {
    front: 'M-36-168C-42-214-14-224 8-220 34-218 42-196 36-166 33-180 27-188 18-192 2-186-16-186-28-190-32-184-34-176-36-168z',
  },
  beard: {
    beard: 'M-34-166C-35-128-20-112 0-112 20-112 35-128 34-166 30-150 22-142 12-144 4-147-4-147-12-144-22-142-30-150-34-166z',
    front: 'M-36-170C-42-216-16-222 2-221 24-221 42-212 36-170 33-184 26-194 0-194-26-194-33-184-36-170z',
  },
  long: {
    back: 'M-39-172C-48-228 48-228 39-172 42-140 50-112 44-86 24-78-24-78-44-86-50-112-42-140-39-172z',
    front: 'M-35-160C-42-212-12-220 4-217 34-216 42-190 35-158 32-178 20-192 2-199-10-186-28-180-35-160z',
  },
};

const teammate = ({ x, skin, shade, hair, style, top, top2, collar }: Teammate, i: number) => {
  const h = HAIR[style];
  return layer('person', [x - 100, TEAM_DESK - 236, 200, 246], `<g transform="translate(${x} ${TEAM_DESK})" style="--k:${i}">
          ${h.back ? path(h.back, hair) : ''}
          ${path('M-92 6C-96-44-84-82-46-92L-14-100H14L46-92C84-82 96-44 92 6z', top)}
          ${path('M-92 6C-96-44-84-82-60-88-64-50-62-20-54 6zM92 6C96-44 84-82 60-88 64-50 62-20 54 6z', top2)}
          ${path('M-14-122H14V-100C10-86-10-86-14-100z', shade)}
          ${path('M-14-103-26-97-9-72 0-88 9-72 26-97 14-103C8-92-8-92-14-103z', collar)}
          ${style === 'long' ? path('M-46-92-26-97 0-40V6H-30zM46-92 26-97 0-40V6H30z', top2) : ''}
          ${path('M-40-164c-6-4-8 16 5 20zM40-164c6-4 8 16-5 20z', shade)}
          ${path('M0-208C-24-208-36-190-35-164-34-134-18-114 0-114 18-114 34-134 35-164 36-190 24-208 0-208z', skin)}
          ${h.beard ? path(h.beard, hair) : ''}
          ${path(h.front, hair)}
          <path d="M-21-173q7-5 14-1M7-174q7-4 14 1" fill="none" stroke="${hair}" stroke-width="2.800" stroke-linecap="round"/>
          <g class="blink"><ellipse cx="-14" cy="-158" rx="3.200" ry="3.900" fill="#241610"/><ellipse cx="14" cy="-158" rx="3.200" ry="3.900" fill="#241610"/></g>
          <path d="M0-158q-4 9 2 10" fill="none" stroke="${shade}" stroke-width="2.400" stroke-linecap="round"/>
          <path d="M-8-134q8 6 16 0" fill="none" stroke="${style === 'beard' ? '#E7B99A' : '#8A4B37'}" stroke-width="2.600" stroke-linecap="round"/>
          ${style === 'beard' ? '<path d="M-25-168h20v13q0 4-4 4h-12q-4 0-4-4zM5-168h20v13q0 4-4 4H9q-4 0-4-4zM-5-164h10" fill="rgba(255,255,255,.22)" stroke="#26374B" stroke-width="2.400"/>' : ''}
        </g>`, ` sway sway--${i}`);
};
const atWork = ({ x, top2 }: Teammate) => `<g transform="translate(${x} ${TEAM_DESK})">
        ${path('M-92 10C-98-28-80-44-66-40-50-34-42-14-34 10zM92 10C98-28 80-44 66-40 50-34 42-14 34 10z', top2)}
        ${path('M-62-66a7 7 0 0 1 7-7H55a7 7 0 0 1 7 7V4H-62z', '#CBD6E0')}
        ${path('M-62-66a7 7 0 0 1 7-7H55a7 7 0 0 1 7 7v3H-62z', '#E6EDF2')}
        ${rect(-74, 3, 148, 7, '#AEBCC9', 3.5)}
      </g>`;

// The window at the delivery center: Ahmedabad across the Sabarmati. Left to right on the far bank, one to a
// pane, stand the Jhulta Minar (the shaking minarets), Teen Darwaza and the Hutheesing Jain temple with its
// tower; the Atal Bridge crosses in front. Each landmark is drawn from its own ground line, so y goes up from 0.
// It is just after sunset there, so the landmarks are floodlit and the windows are lit.
const STONE = { front: '#EDC68C', side: '#BF8F58', light: '#FFE6BA', deep: '#7A5233' };
const MARBLE = { front: '#FBEBD0', side: '#D9BE98', light: '#FFF9EC', deep: '#A5865F' };
const LAMP = '#FFDC97';
const archway = (x: number, w: number, h: number, fill: string) => path(`M${f(x - w / 2)} 0V${f(-(h - w * 0.62))}C${f(x - w / 2)} ${f(-(h - w * 0.2))} ${f(x - w * 0.14)} ${f(-(h - w * 0.08))} ${f(x)} ${f(-h)}C${f(x + w * 0.14)} ${f(-(h - w * 0.08))} ${f(x + w / 2)} ${f(-(h - w * 0.2))} ${f(x + w / 2)} ${f(-(h - w * 0.62))}V0z`, fill);

const minaret = (x: number) => {
  const c = STONE;
  const block = (w: number, y: number, h: number, fill: string) => rect(x - w / 2, -y - h, w, h, fill);
  let s = block(24, 0, 70, c.front);
  // The carved base is stacked courses, each standing out from the one under it
  for (let y = 0; y < 70; y += 10) s += block(28, y, 3, c.side) + block(27, y + 3, 1.6, c.light);
  s += rect(x + 5, -70, 7, 70, 'rgba(110,72,36,.16)');
  const stage = (y: number, h: number, w: number, out: number) => block(w, y, h, c.front) + rect(x + w * 0.18, -y - h, w * 0.32, h, 'rgba(110,72,36,.2)')
    + path(`M${f(x - w / 2)} ${f(-y - h + 6)}L${f(x - out / 2)} ${-y - h}H${f(x + out / 2)}L${f(x + w / 2)} ${f(-y - h + 6)}z`, c.side) + block(out, y + h, 3.6, c.light);
  s += stage(70, 26, 17, 26) + stage(99, 21, 15, 23) + stage(123, 16, 13, 20);
  return s + path(`M${x - 6} -142C${x - 6} -152 ${x - 2} -156 ${x} -164C${x + 2} -156 ${x + 6} -152 ${x + 6} -142z`, c.front)
    + path(`M${x + 1} -142C${x + 2} -152 ${x + 1} -158 ${x} -164C${x + 2} -156 ${x + 6} -152 ${x + 6} -142z`, c.side) + rect(x - 0.7, -171, 1.4, 8, c.deep);
};

const battlements = (x: number, y: number, w: number) => Array.from({ length: Math.floor(w / 6) }, (_, i) => rect(x + i * 6 + 1, y - 5, 4, 5, STONE.front)).join('');

const jhultaMinar = () => `${rect(-60, -40, 120, 40, STONE.side)}${battlements(-60, -40, 120)}
          ${archway(-52, 11, 28, STONE.deep)}${archway(52, 11, 28, STONE.deep)}
          ${rect(-20, -72, 40, 72, STONE.front)}${battlements(-20, -72, 40)}${rect(-20, -64, 40, 2.5, STONE.side)}
          ${archway(0, 29, 56, STONE.light)}${archway(0, 24, 51, STONE.deep)}${archway(1.5, 18, 44, LAMP)}
          ${minaret(-31)}${minaret(31)}`;

const teenDarwaza = () => {
  const c = STONE;
  const arch = (x: number, w: number, h: number) => archway(x, w + 7, h + 5, c.light) + archway(x, w, h, c.deep) + archway(x + 2.5, w - 7, h - 5, LAMP);
  const pier = (x: number) => {
    let s = rect(x - 6, -80, 12, 80, c.front) + rect(x + 1.5, -80, 4.5, 80, c.side);
    for (let y = 4; y < 80; y += 11) s += rect(x - 7.5, -y - 3, 15, 3, c.light) + rect(x - 7.5, -y, 15, 1.4, c.side);
    return s;
  };
  // Little balconied windows look out from the terrace over each arch
  const oriel = (x: number) => rect(x - 7, -85, 14, 3, c.light) + rect(x - 5.5, -82, 11, 10, c.deep) + rect(x - 1, -82, 2, 10, c.light) + rect(x - 8, -73, 16, 3.4, c.light);
  return `${rect(-82, -88, 164, 88, c.front)}${rect(-82, -88, 164, 4, c.light)}${battlements(-82, -88, 164)}
          ${rect(-82, -69, 164, 2.4, c.side)}${rect(76, -88, 6, 88, c.side)}
          ${arch(0, 36, 60)}${arch(-54, 29, 54)}${arch(54, 29, 54)}
          ${[-54, 0, 54].map(oriel).join('')}${pier(-27)}${pier(27)}`;
};

const spire = (x: number, y: number, w: number, h: number) => {
  const c = MARBLE;
  const side = (k: number) => `C${f(x + k * w * 0.52)} ${f(y - h * 0.5)} ${f(x + k * w * 0.22)} ${f(y - h * 0.82)} ${f(x + k * w * 0.1)} ${f(y - h * 0.9)}`;
  let s = path(`M${f(x - w / 2)} ${y}${side(-1)}H${f(x + w * 0.1)}C${f(x + w * 0.22)} ${f(y - h * 0.82)} ${f(x + w * 0.52)} ${f(y - h * 0.5)} ${f(x + w / 2)} ${y}z`, c.front)
    + path(`M${f(x + w * 0.12)} ${y}C${f(x + w * 0.16)} ${f(y - h * 0.5)} ${f(x + w * 0.08)} ${f(y - h * 0.82)} ${f(x + w * 0.1)} ${f(y - h * 0.9)}C${f(x + w * 0.22)} ${f(y - h * 0.82)} ${f(x + w * 0.52)} ${f(y - h * 0.5)} ${f(x + w / 2)} ${y}z`, c.side)
    + `<ellipse cx="${f(x)}" cy="${f(y - h * 0.91)}" rx="${f(w * 0.15)}" ry="${f(Math.max(1, h * 0.028))}" fill="${c.light}"/>` + path(`M${f(x - w * 0.05)} ${f(y - h * 0.92)}L${f(x)} ${f(y - h)}L${f(x + w * 0.05)} ${f(y - h * 0.92)}z`, '#E0B252');
  if (h > 40) for (const k of [0.2, 0.38, 0.55, 0.7]) s += rect(x - w * (0.48 - k * 0.42), y - h * k, w * (0.96 - k * 0.84), 1.3, 'rgba(150,130,96,.4)');
  return s;
};

const hutheesing = () => {
  const c = MARBLE;
  // The tower in the forecourt: six open storeys, each a little narrower
  let s = '';
  let w = 27;
  for (let i = 0, y = 0; i < 6; i += 1, y += 18, w -= 1.9) {
    s += rect(-97 - w / 2, -y - 18, w, 18, c.front) + rect(-97 + w * 0.22, -y - 18, w * 0.28, 18, c.side)
      + rect(-97 - w * 0.2, -y - 14, w * 0.16, 9, c.deep) + rect(-97 + w * 0.04, -y - 14, w * 0.16, 9, c.deep)
      + rect(-97 - w / 2 - 2.5, -y - 19.5, w + 5, 2.6, c.light) + rect(-97 - w / 2 - 1.5, -y - 17, w + 3, 1.2, c.deep);
  }
  s += spire(-97, -109, 17, 24);
  s += spire(24, -30, 32, 78) + spire(66, -30, 32, 78) + spire(45, -30, 38, 98)
    + path('M-44-32C-44-58-6-58-6-32z', c.front) + path('M-20-51C-10-48-6-42-6-32H-16C-15-40-16-46-20-51z', c.side) + path('M-27-50L-25-60-23-50z', '#E0B252');
  s += rect(-72, -34, 178, 34, c.front) + rect(-72, -34, 178, 2.6, c.light) + rect(-72, -10, 178, 2, c.side);
  for (let x = -65; x < 104; x += 13) s += spire(x, -34, 11, 21) + rect(x - 2.6, -26, 5.2, 13, c.side);
  // The porch, two storeys of cusped arches under a canopy
  s += rect(-48, -54, 46, 54, c.light) + rect(-51, -57, 52, 3.5, c.front) + rect(-51, -53.500, 52, 1.4, c.deep) + rect(-51, -29, 52, 3.2, c.front) + rect(-51, -26, 52, 1.4, c.deep)
    + [-40, -25, -10].map((x) => `<g transform="translate(0 0)">${archway(x, 10, 22, c.deep)}</g><g transform="translate(0 -30)">${archway(x, 10, 18, c.deep)}</g>`).join('');
  return s;
};

const atalBridge = (from: number, to: number, y: number) => {
  // A latticed tube that swells towards one bank, with coloured sails in some of its triangles, like kites
  const N = 40;
  const at = (i: number) => {
    const t = i / N;
    const low = y - 13 * Math.sin(Math.PI * t);
    return { x: from + (to - from) * t, low, top: low - 7 - 33 * Math.sin(Math.PI * t ** 0.68) };
  };
  const nodes = Array.from({ length: N + 1 }, (_, i) => at(i));
  const run = (key: 'low' | 'top') => nodes.map((n, i) => `${i ? 'L' : 'M'}${f(n.x)} ${f(n[key])}`).join('');
  const stroke = (d: string, colour: string, width: number) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"/>`;
  const SAILS = ['#E4574F', '#F29F38', '#F6CB45', '#48AE8C', '#3F8FCB', '#8A63B0'];
  const sails = SAILS.map(() => '');
  let lattice = '';
  for (let i = 0; i < N; i += 1) {
    const a = nodes[i];
    const b = nodes[i + 1];
    lattice += `M${f(a.x)} ${f(a.low)}L${f(b.x)} ${f(b.top)}M${f(a.x)} ${f(a.top)}L${f(b.x)} ${f(b.low)}`;
    const k = (a.low - a.top) / (a.low - a.top + b.low - b.top); // where the two braces cross
    const u = a.x + (b.x - a.x) * k;
    const v = a.low + (b.top - a.low) * k;
    if (i % 5 !== 3) sails[(i * 5) % 6] += i % 2 ? `M${f(a.x)} ${f(a.top)}L${f(b.x)} ${f(b.top)}L${f(u)} ${f(v)}z` : `M${f(b.x)} ${f(b.top)}L${f(b.x)} ${f(b.low)}L${f(u)} ${f(v)}z`;
  }
  const legs = [0.17, 0.5, 0.83].map((t) => {
    const n = at(t * N);
    return stroke(`M${f(n.x)} ${y + 27}L${f(n.x - 34)} ${f(n.low + 2)}M${f(n.x)} ${y + 27}L${f(n.x + 34)} ${f(n.low + 2)}`, '#9FA9C8', 5) + rect(n.x - 13, y + 24, 26, 12, '#6F7BA1', 2);
  }).join('');
  return `${legs}${sails.map((d, i) => path(d, SAILS[i], 'opacity=".92"')).join('')}
          ${stroke(run('top'), '#5D6C98', 5.5)}${stroke(run('low'), '#52618D', 7)}
          ${stroke(lattice, '#F7FAFC', 2)}${stroke(run('top'), '#FFFFFF', 3.6)}${stroke(run('low'), '#FFFFFF', 4.4)}`;
};

const river = () => {
  const x = 60;
  const y = 34;
  const w = 880;
  const h = 268;
  const line = y + 166; // the far bank
  let seed = 11;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const clear = [[222, 372], [412, 590], [664, 916]]; // where the landmarks stand
  const free = (a: number, b: number) => clear.every(([from, to]) => b < from || a > to);
  let far = '';
  for (let u = x; u < x + w;) { const bw = 22 + rnd() * 34; const bh = 22 + rnd() * 46; far += rect(u, line - bh, bw, bh, '#6B6D99'); u += bw + rnd() * 10; }
  let near = '';
  const tones = [['#4D5585', '#3D446F'], ['#445787', '#354570'], ['#5A5681', '#48456C'], ['#3F5C82', '#314A6C']];
  for (let u = x + 4; u < x + w - 20;) {
    const bw = 26 + rnd() * 22;
    const bh = 24 + rnd() * 42;
    const [front, side] = tones[Math.floor(rnd() * 4)];
    if (free(u, u + bw)) {
      near += rect(u, line - bh, bw, bh, front) + rect(u + bw - 6, line - bh, 6, bh, side);
      let panes = '';
      for (let wy = line - bh + 7; wy < line - 9; wy += 11) for (let wx = u + 5; wx < u + bw - 11; wx += 8) if (Math.round(wx * 3 + wy * 5) % 5 < 3) panes += `M${f(wx)} ${f(wy)}h4v5h-4z`;
      near += path(panes, LAMP);
    }
    u += bw + 3 + rnd() * 9;
  }
  let trees = '';
  for (let u = x + 14; u < x + w; u += 22 + rnd() * 26) if (free(u - 6, u + 6)) trees += `<ellipse cx="${f(u)}" cy="${f(line - 6)}" rx="${f(11 + rnd() * 7)}" ry="${f(9 + rnd() * 4)}" fill="${rnd() < 0.5 ? '#2F5A66' : '#3A6A70'}"/>`;
  // Stars that are out already, and the lamps along the bank with their light on the water
  const stars = [[96, 22], [188, 46], [262, 18], [430, 34], [548, 16], [612, 50], [728, 24], [846, 40], [902, 14]].map(([u, v]) => `<circle cx="${u}" cy="${y + v}" r="1.3" fill="#fff" opacity=".8"/>`).join('');
  let lamps = '';
  for (let u = x + 26; u < x + w; u += 46) lamps += `<circle cx="${u}" cy="${line + 2}" r="6" fill="${LAMP}" opacity=".3"/><circle cx="${u}" cy="${line + 2}" r="2.2" fill="#FFF3D6"/>${rect(u - 1.5, line + 17, 3, 30, LAMP, 1.5, 'opacity=".34"')}`;
  const stand = (px: number, k: number, body: string) => `<g transform="translate(${px} ${line}) scale(${k})">${body}</g>`;
  const b = 13;
  return `<g>
        <clipPath id="st-river"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
        <g clip-path="url(#st-river)">
          ${rect(x, y, w, h, 'url(#st-evening)')}${stars}
          ${far}${near}${trees}
          ${stand(297, 0.84, jhultaMinar())}${stand(500, 0.98, teenDarwaza())}${stand(793, 0.97, hutheesing())}
          ${rect(x, line - 1, w, 7, '#7C7698')}${rect(x, line + 6, w, 9, '#5B5A80')}
          ${rect(x, line + 15, w, 90, 'url(#st-water)')}${lamps}
          <path d="M${x + 30} ${line + 34}h64M${x + 236} ${line + 30}h90M${x + 700} ${line + 33}h84M${x + 60} ${line + 88}h70M${x + 250} ${line + 94}h110M${x + 470} ${line + 86}h60M${x + 640} ${line + 95}h120" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".28"/>
          ${atalBridge(x - 22, x + w + 22, line + 66)}
        </g>
        <path d="M${x - b} ${y - b}h${w + 2 * b}v${h + 2 * b}h${-(w + 2 * b)}zM${x} ${y}v${h}h${w}v${-h}z" fill="#fff" fill-rule="evenodd" stroke="#CBDCE0"/>
        ${[1 / 3, 2 / 3].map((k) => rect(x + w * k - 5, y, 10, h, '#fff', 0, 'stroke="#CBDCE0"')).join('')}
        ${rect(x - b - 12, y + h + b, w + 2 * b + 24, 13, '#fff', 2, 'stroke="#CBDCE0"')}
      </g>`;
};

// The return being checked. It moves along the desk and collects a tick from each person.
const card = (region: RegionCode) => `<div class="return" data-part="card">
            ${sheet(region, 0, 'data-return')}
            <p class="signoff">${['Prepared', 'Reviewed', 'Approved'].map((who) => `<span>${who}<svg data-tick viewBox="0 0 20 16" focusable="false"><path d="M2 9l5 5L18 2"/></svg></span>`).join('')}</p>
            <p class="ask" data-part="note">${QUESTION[region].join('<br>')}</p>
          </div>`;

const centre = (region: RegionCode) => `<div class="room room--centre" data-room="centre">
        <i class="wall"></i>
        <div class="room-in" data-inner>
          <div class="cam" data-cam>
            <i class="floor"></i>
            ${layer('river', [0, 10, 1000, 330], `<defs>
                <linearGradient id="st-evening" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D3566"/><stop offset=".3" stop-color="#4D6199"/><stop offset=".48" stop-color="#A98AA8"/><stop offset=".62" stop-color="#F3BD93"/></linearGradient>
                <linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86799F"/><stop offset=".45" stop-color="#4A5C8F"/><stop offset="1" stop-color="#2B4173"/></linearGradient>
              </defs>
              ${river()}`)}
            ${TEAM.map(teammate).join('')}
            ${layer('team', [0, 450, 1000, 264], `${TEAM.map(atWork).join('')}
              ${path(`M22 ${TEAM_DESK + 6}H978L992 ${TEAM_DESK + 22}H8z`, '#EAD6B8')}
              ${rect(8, TEAM_DESK + 22, 984, 12, '#D2B990')}
              ${rect(30, TEAM_DESK + 34, 940, FLOOR + 22 - TEAM_DESK - 34, '#FFFFFF')}
              ${rect(30, TEAM_DESK + 34, 940, 6, 'rgba(20,60,80,.1)')}
              ${TEAM.map((t, i) => `<g class="role" data-role="${i}"><text x="${t.x}" y="${TEAM_DESK + 92}" text-anchor="middle">${t.role}</text></g>`).join('')}`)}
            ${card(region)}
          </div>
        </div>
      </div>`;

/** Both rooms, the globe between them and its two pins. Everything here is decorative; the words are in HomeStory.tsx. */
export const storyArt = (region: RegionCode) => `${office(region)}
            ${centre(region)}
            <canvas class="globe" data-globe></canvas>
            <span class="pin" data-pin="home"><i></i><b>Your office</b></span>
            <span class="pin pin--there" data-pin="there"><i></i><b>${region === 'ca' ? 'Delivery centre' : 'Delivery center'}<small>Ahmedabad</small></b></span>`;
