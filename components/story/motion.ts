import { setStoryPlaying } from "@/lib/story-playing";
import type { RegionCode } from "@/lib/regions";
import { startGlobe, type Globe } from "./globe";
import { along, clamp, dot, ease, keys, lerp, out, span, vec, RAD, type Vec } from "./maths";
import { DELIVERY, OFFICE } from "./places";

/*
  The homepage story's motion. The scroll position decides everything: the time
  on both clocks, the light, where the camera is and what is on the desk.
  Scrolling back runs the night backwards. rooms.ts draws the rooms and globe.ts
  the globe; this file only moves them.

  To keep it smooth, a frame only slides, scales and fades finished layers,
  which the graphics chip does alone. Avoid animating anything else here: a
  changed width, colour or path makes the browser draw a large picture again.

  It works on the page directly rather than through React state, because it runs
  on every frame while the page scrolls.
*/

type Area = { x: number; y: number; w: number; h: number };
/** Where a room's top left corner goes, and how large one drawing unit is */
type View = { x: number; y: number; s: number };

declare global {
  interface Window { agpStoryTo?: (p: number) => void }
}

/** Starts the story inside its section. Call the function it returns to stop it. */
export const startStory = (story: HTMLElement, country: RegionCode): (() => void) => {
  const over = new AbortController(); // ends every listener at once
  const { signal } = over;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const after = (fn: () => void, ms: number) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

  const $ = <T extends Element = HTMLElement>(sel: string, scope: Element = story) => scope.querySelector(sel) as T;
  const $$ = <T extends Element = HTMLElement>(sel: string, scope: Element = story) => [...scope.querySelectorAll<T>(sel)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const header = document.querySelector<HTMLElement>('header');
  const track = $('[data-track]');
  const stage = $('[data-stage]');
  const bar = $('[data-bar]');
  const slot = $('[data-slot]');
  const copy = $('[data-copy]');
  const copyEnd = copy.lastElementChild!;
  const words = $('.story-steps');
  const steps = $$('[data-step]');
  const office = $('[data-room="office"]');
  const centre = $('[data-room="centre"]');
  const sky = $('[data-sky]');
  const city = $('[data-city]');
  const scene = $('[data-scene]');
  const pins = { home: $('[data-pin="home"]'), there: $('[data-pin="there"]') };
  const officeCam = $('[data-cam]', office);
  const centreCam = $('[data-cam]', centre);
  const centreIn = $('[data-inner]', centre);
  // Every layer by name. Those that change with the light come in pairs: day, then night.
  const part: Record<string, HTMLElement[]> = {};
  $$('[data-part]').forEach((n) => { (part[n.dataset.part!] ||= []).push(n); });
  const [count] = part.count;

  /* ---------- moving layers ---------- */
  const px = (n: number) => `${n.toFixed(1)}px`;
  // Most parts sit still most of the time, so only touch the ones that changed
  const was = new WeakMap<Element, Record<string, unknown>>();
  const changed = (node: Element, key: string, value: unknown) => {
    let old = was.get(node);
    if (!old) { old = {}; was.set(node, old); }
    if (old[key] === value) return false;
    old[key] = value;
    return true;
  };
  const set = (node: Element, value: string) => { if (changed(node, 'attr', value)) node.setAttribute('transform', value); }; // inside a drawing
  const move = (node: HTMLElement | SVGElement, value: string) => { if (changed(node, 'move', value)) node.style.transform = value; }; // a whole layer
  const opacity = (node: HTMLElement | SVGElement, value: number) => {
    const v = value.toFixed(3);
    if (!changed(node, 'opacity', v)) return;
    node.style.opacity = v;
    node.style.visibility = v === '0.000' ? 'hidden' : 'inherit';
  };

  /* ---------- time ----------
     p counts story steps: 0 is the hero, 1 the pile, 2 going home, 3 the globe, 4 the team,
     5 the checks, 6 the empty office, 7 the morning. LENGTHS is how far each one scrolls, in screens. */
  const LENGTHS = [0.95, 1.05, 1.5, 2.1, 1.25, 1.85, 1.7, 1];
  const SHOWN = [[1.04, 1.9], [2.08, 2.66], [3.16, 3.8], [4.2, 4.9], [5.06, 5.84], [6.2, 6.78], [7.16, 9]];
  const STILLS = [0, 1.88, 2.6, 3.72, 4.85, 5.775, 6.76, 7.95]; // reduced motion: one picture per step

  // Minutes since midnight, Eastern, on the evening it starts. Ahmedabad is 9 h 30 ahead in April.
  const START = 17 * 60;
  const END = 33 * 60;
  const AHEAD = 570;
  const minutes = (p: number) => keys(p, [[2.06, START], [2.6, START + 12], [3.02, 1300], [3.5, 1410], [4.1, 1410], [5, 1500], [5.86, 1650], [6.14, 1665], [6.78, 1790], [7.16, END]]);

  /* ---------- light ----------
     The skyline's own layers, faded one by one, and the pairs of layers that go from day to night */
  const lamps = {
    night: $$('.tor-night, .tor-dusk', city), ember: $$('.tor-ember', city),
    lit: $$('.tor-lit--a', city), late: $$('.tor-lit--b, .tor-glow', city), sun: $$('.tor-sun', city),
  };
  // A layer is drawn when it is first shown, and a big one takes longer than a frame. So everything the night
  // needs is switched on early, one layer at a time and too faint to see, and is ready when the light changes.
  const FAINT = 0.001;
  const folders = $$('[data-folder]').map((day, i, all) => [day, all[i + all.length / 2]] as const).slice(0, OFFICE.pile.count);
  const later = [centre, ...$$('.wall--night, .office-air--night, .ink--night', office), ...lamps.night, ...lamps.ember, ...lamps.lit, ...lamps.late];
  const ready = new Set<Element>();
  // Nothing but the skyline shows in the hero, so the rest is not even laid out until the page has settled or you scroll
  const asleep: Element[] = [...[...officeCam.children].filter((n) => n !== sky), centre];
  const wake = () => asleep.splice(0).forEach((n) => n.classList.add('is-up'));
  const faint = (node: HTMLElement, value: number) => opacity(node, Math.max(clamp(value), ready.has(node) ? FAINT : 0));
  const light = (name: keyof typeof lamps, value: number) => lamps[name].forEach((n) => faint(n, value));
  // Night fades in over day, so half way through each colour is half way too
  const fade = (name: string, value: number, dark: number) => {
    const [day, night] = part[name];
    opacity(day, dark < 1 ? value : Math.min(value, FAINT));
    faint(night, value * dark);
  };

  /* ---------- measuring ---------- */
  let W = 0;
  let H = 0; // the part of the stage you can always see
  let full = 0; // the whole stage: a phone shows this much once its address bar has slid away
  let wide = true;
  let side = false; // a phone held sideways: words left, picture right
  let tall = false; // a phone or tablet held upright: words on top, picture underneath
  let small = false; // drawn so small that the screen and the return need their phone version
  // Where the picture goes, for each of the three scenes
  let region: Area = { x: 0, y: 0, w: 1, h: 1 };
  let teamRegion = region;
  let globeRegion = region;
  let hero = { x: 0, y: 0, s: 1 };
  let lengths = LENGTHS;
  let total = 1;
  let run = 1; // how far the page scrolls while the stage is pinned, in pixels
  let barH = 92;
  let headerH = 76;
  let teamScale = 1; // the size the team's room is drawn at; the office is drawn at cam.s
  let cardScale = 1;
  let cardY = DELIVERY.card;

  // Fits a box of drawing units into a picture area, standing on its lower edge
  const fit = (box: Area, area = region): View => {
    const s = Math.min(area.w / box.w, area.h / box.h);
    return { s, x: area.x + (area.w - box.w * s) / 2 - box.x * s, y: area.y + area.h - (box.y + box.h) * s };
  };
  let teamView = { s: 1, x: 0, y: 0 }; // all three people
  const teamClose = (x: number) => fit({ x: x * 0.94 + 30 - 310, y: 8, w: 620, h: 720 }, teamRegion); // one of them, on a phone

  // Upright, the office is framed step by step: as large as the space under that step's words allows, and cut off
  // on the side where nothing happens. `from` and `to` are what has to stay in the picture, in drawing units.
  const frameOffice = (top: number, from: number, to: number): View => {
    const room = H - barH + 14 - top;
    const s = Math.min(room / 740, (W - 20) / (to - from));
    const seen = (W - 20) / s;
    const left = seen > 880 ? 538 - seen / 2 : from === 98 ? 98 : 984 - seen;
    return { s, x: 10 - left * s, y: H - barH + 14 - (room - 740 * s) * 0.5 - 754 * s };
  };
  let overnight: View | null = null; // both piles
  let morning: View | null = null; // your screen and the finished pile

  // The monitor stands on the desk at (560, 520). On a phone it is a little larger.
  let screen: Area = OFFICE.screen;
  let grown = 1;
  const PAGE = { type: 18, bar: 2.1, row: 1.74, head: 2.1, line: 1.62 }; // the phone version of the screen, as in story.css
  const zoom = (from: View, k: number, u: number, v: number): View => ({ s: from.s * k, x: from.x + u * from.s * (1 - k), y: from.y + v * from.s * (1 - k) });
  const blend = (a: View, b: View, t: number): View => ({ s: lerp(a.s, b.s, t), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  let cam = { s: 1, x: 0, y: 0 };

  const measure = () => {
    headerH = header ? header.offsetHeight : 76;
    W = stage.clientWidth;
    full = stage.clientHeight;
    wide = matchMedia('(min-width: 901px)').matches;
    side = !wide && matchMedia('(max-height: 500px) and (orientation: landscape)').matches;
    tall = !wide && !side;
    barH = bar.offsetHeight;
    H = words.offsetHeight + barH;
    overnight = null;
    morning = null;
    if (wide) {
      const left = Math.max(W * 0.4, steps[0].getBoundingClientRect().right - stage.getBoundingClientRect().left + 24);
      region = { x: left, y: 26, w: W - left - Math.max(16, W * 0.02), h: H - 26 - barH + 12 };
    } else if (side) {
      region = { x: W * 0.47, y: 6, w: W * 0.53 - 12, h: H - 10 }; // the clocks are under the words, so it has the full height
    }
    teamRegion = region;
    globeRegion = region;
    if (tall) {
      // Each scene starts under the longest words shown with it
      const under = (...list: number[]): Area => {
        const y = Math.min(H * 0.6, Math.max(...list.map((i) => steps[i - 1].offsetTop + steps[i - 1].offsetHeight)) + 14);
        return { x: 10, y, w: W - 20, h: H - barH + 14 - y };
      };
      region = under(1, 2, 6);
      globeRegion = under(3);
      teamRegion = under(4, 5);
      cam = frameOffice(region.y, 98, 790);
      overnight = frameOffice(region.y, 98, 979);
      morning = frameOffice(under(7).y, 290, 984);
    } else {
      cam = fit(wide ? { x: 30, y: 14, w: 966, h: 740 } : { x: 38, y: 14, w: 948, h: 738 });
    }
    small = !wide && (overnight || cam).s < 0.7;
    story.classList.toggle('is-small', small);
    story.classList.toggle('is-side', side);
    grown = small ? 1.15 : 1;
    screen = { x: 560 + (OFFICE.screen.x - 560) * grown, y: 520 + (OFFICE.screen.y - 520) * grown, w: OFFICE.screen.w * grown, h: OFFICE.screen.h * grown };

    teamView = fit({ x: 10, y: 14, w: 980, h: 740 }, teamRegion);
    city.style.width = px(OFFICE.sky.w * cam.s);
    if (wide) {
      const a = slot.getBoundingClientRect();
      const b = track.getBoundingClientRect();
      hero = { x: a.left - b.left, y: a.top - b.top, s: a.width / (OFFICE.sky.w * cam.s) };
    } else {
      const w = Math.min(W * (tall ? 1.22 : 1.04), 900, (H - barH) * 1.4); // short enough to fit a phone on its side
      hero = { x: (W - w) / 2, y: tall ? (H - barH - w * 0.61) * 0.2 : 0, s: w / (OFFICE.sky.w * cam.s) };
    }

    // The first step lasts until the hero copy has scrolled away
    lengths = [...LENGTHS];
    if (wide) lengths[0] = Math.max(LENGTHS[0], (copy.offsetHeight + 60) / innerHeight);
    total = lengths.reduce((a, b) => a + b, 0);
    story.style.setProperty('--screens', total.toFixed(3));
    // Read back from the page, not from innerHeight, which changes on phones as the address bar slides away
    run = Math.max(1, track.offsetHeight - stage.offsetHeight);

    // Layers are sized in these units, so each one is drawn once at the size it is shown
    const unit = (node: HTMLElement, s: number) => node.style.setProperty('--u', `${s.toFixed(4)}px`);
    unit(office, cam.s);
    unit(part.screen[0], cam.s * grown);
    unit(part.cursor[0], cam.s * (small ? 1.7 : 1));
    office.style.setProperty('--grown', String(grown));
    part.screen[0].style.setProperty('--x', (screen.x / grown).toFixed(2));
    part.screen[0].style.setProperty('--y', (screen.y / grown).toFixed(2));
    teamScale = (tall ? teamClose(500) : teamView).s;
    unit(centre, teamScale);
    // Off a desktop the return is drawn as large as fits: over the heads, and with room for the question beside it
    cardScale = wide ? 1 : Math.max(1, Math.min(2.05, 14 / (10 * teamScale), side ? 9 : (W / 2 - 16) / (183 * teamScale)));
    unit(part.card[0], teamScale * cardScale);
    cardY = wide ? DELIVERY.card : 12 + 98 * cardScale;
    if (sized) globe?.size(W, full, wide ? 2.1 : 2.6);
  };

  /** Where the page is in the story: 2.5 is half way through going home. */
  const place = () => {
    let s = clamp((headerH - track.getBoundingClientRect().top) / run) * total;
    for (let i = 0; i < lengths.length; i += 1) {
      if (s < lengths[i]) return i + s / lengths[i];
      s -= lengths[i];
    }
    return lengths.length - 0.001;
  };
  /** The scroll position for a moment in the story. */
  const scrollFor = (p: number) => {
    const i = Math.floor(p);
    const before = lengths.slice(0, i).reduce((a, b) => a + b, 0) + (p - i) * lengths[i];
    return scrollY + track.getBoundingClientRect().top - headerH + (before / total) * run;
  };

  /* ---------- the globe ---------- */
  let globe: Globe | null = null;
  let sized = false;
  const newGlobe = () => (globe ||= startGlobe($<HTMLCanvasElement>('[data-globe]'), () => again()));
  const wakeGlobe = () => {
    const ball = newGlobe();
    if (!sized) { sized = true; ball.size(W, full, wide ? 2.1 : 2.6); }
    return ball;
  };
  const homeV = country === 'ca' ? vec(-79.4, 43.7) : vec(-74, 40.7); // Toronto or New York, the city outside your window
  const thereV = vec(72.6, 23); // Ahmedabad
  const ARC = Math.acos(dot(homeV, thereV));
  const arcAt = (t: number) => {
    const a = Math.sin((1 - t) * ARC) / Math.sin(ARC);
    const b = Math.sin(t * ARC) / Math.sin(ARC);
    const lift = 1 + 0.16 * Math.sin(Math.PI * t);
    return homeV.map((v, i) => (v * a + thereV[i] * b) * lift) as Vec;
  };

  // Where the globe is and how it is turned at p, and the two places on it
  const globeAt = (p: number) => {
    const turn = along(p, 3.3, 3.8);
    const lon = lerp(-72, 66, turn) * RAD;
    const lat = keys(turn, [[0, 32], [0.5, 40], [1, 17]]) * RAD;
    const f: Vec = [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
    const e: Vec = [-Math.sin(lon), Math.cos(lon), 0];
    const n: Vec = [-Math.sin(lat) * Math.cos(lon), -Math.sin(lat) * Math.sin(lon), Math.cos(lat)];
    const { x, y, w, h } = globeRegion;
    const R = Math.min(w, h) * (wide ? 0.44 : 0.45);
    const cx = x + w / 2;
    const cy = y + h / 2 - (wide ? 6 : 10);
    const at = (v: Vec): Vec => [cx + dot(v, e) * R, cy - dot(v, n) * R, dot(v, f)];
    return { R, cx, cy, at, e, n, f, home: at(homeV), there: at(thereV) };
  };

  type Placed = ReturnType<typeof globeAt>;

  // The night sky lies over the rooms with a round hole in it. The hole closes on your screen as the office
  // shrinks to its pin, and opens again from the other pin on to the morning at the delivery center.
  const drawSpace = (p: number, g: Placed, m: number, unseen = false) => {
    const on = p > 2.98 && p < 4.16;
    if (!on && !sized) return;
    const ball = wakeGlobe();
    ball.show(on && !unseen);
    if (!on) return;
    const reach = along(p, 3.34, 3.78);
    const path: Vec[] = [];
    if (reach > 0) for (let i = 0; i <= 72; i += 1) path.push(g.at(arcAt((i / 72) * reach)));
    const tip = arcAt(reach);
    ball.draw({
      ...g,
      mid: [g.cx, g.cy],
      noon: vec(180 - (m + 240) * 0.25, 10), // the sun moves 15 degrees an hour; Eastern daylight time is UTC-4
      path,
      head: reach > 0 && reach < 1 && dot(tip, g.f) > -0.2 ? tip : null,
      hole: p < 3.6 ? shutter(p, g) : opening(p, g),
    });
  };

  const setPin = (pin: HTMLElement, [x, y, z]: Vec, on: boolean) => {
    const show = on && z > 0.05;
    pin.classList.toggle('is-on', show);
    if (show) move(pin, `translate(${px(x)}, ${px(y)})`);
  };

  /* ---------- the desk ---------- */
  const LABEL = { todo: 'To do', queued: 'Queued', busy: 'In progress', ready: 'Ready', question: 'Question' };
  type State = keyof typeof LABEL;
  const RESULT: State[] = ['question', 'ready', 'ready', 'ready', 'ready', 'busy'];
  // Each client, with their return
  const papers = (attr: string) => $$(`[${attr}]`).map((node) => ({ node, lines: Number(node.dataset.lines), amounts: $('.sheet-amounts', node) }));
  type Paper = ReturnType<typeof papers>[number];
  const jobs = $$('[data-job]').map((row, i) => ({ row, label: $('em', row), paper: papers(`data-sheet="${i}"`)[0] }));
  const fill = ({ node, lines, amounts }: Paper, n: number) => {
    const upTo = n < lines ? n : lines + 1; // the last line has its double rule under it
    if (changed(node, 'filled', upTo)) amounts.style.setProperty('--filled', String(upTo));
  };
  const YOURS = 3; // how many lines of the first return you get through before you go home
  const lift = OFFICE.pile.y - 3;

  const drawFolders = (p: number) => folders.forEach((pair, i) => {
    const landed = i < 6 ? 1 : out(span(p, 1.08 + (i - 6) * 0.09, 1.2 + (i - 6) * 0.09));
    const turn = OFFICE.pile.count - 1 - i; // the top of the pile goes first
    const go = turn < OFFICE.pile.done ? along(p, 6.16 + turn * 0.043, 6.27 + turn * 0.043) : 0;
    const jog = ((i * 37) % 9) - 4;
    const x = lerp(OFFICE.pile.x + jog, OFFICE.ready.x + ((turn * 53) % 7) - 3, go);
    const from = lift - i * OFFICE.pile.step;
    const to = lift - turn * OFFICE.pile.step;
    // Up and over, passing just above the monitor
    const y = lerp(from, to, go) - (1 - (1 - 2 * go) ** 4) * ((from + to) / 2 - screen.y + 60) - (1 - landed) * 150;
    pair.forEach((n) => {
      move(n, `translate3d(${px(x * cam.s)}, ${px(y * cam.s)}, 0) rotate(${(Math.sin(Math.PI * 2 * go) * -9).toFixed(2)}deg)`);
      opacity(n, landed);
      const flag = n.lastElementChild;
      if (flag instanceof SVGGElement) opacity(flag, go > 0.96 ? 1 : 0); // the yellow flag
    });
  });

  const drawQueue = (p: number, low: number) => {
    // You start the first return, the team finishes it overnight, and it is open again when you are back
    const yours = 1 + Number(p > 1.3) + Number(p > 1.6);
    let done = 0;
    let open = 0;
    jobs.forEach(({ row, label, paper }, i) => {
      const start = 6.14 + i * 0.085;
      let state: State = 'todo';
      if (p > 2.12 + i * 0.045) state = 'queued';
      if (p > start) { state = 'busy'; open = i; }
      if (p > start + 0.08) state = RESULT[i];
      if (state === 'ready' || state === 'question') done += 1;
      if (changed(row, 'state', state)) {
        row.dataset.state = state;
        label.textContent = LABEL[state];
        paper.node.dataset.state = state;
      }
      // The amounts come in three goes, so the screen is only drawn again when there is something new on it
      const third = Math.min(3, Math.floor(span(p, start, start + 0.08) * 4));
      const last = RESULT[i] === 'busy' ? 5 : 9;
      fill(paper, Math.max(i ? 0 : yours, Math.ceil((last * third) / 3)));
    });
    if (p > 7.1) open = 0;
    jobs.forEach(({ row, paper }, i) => {
      if (!changed(row, 'open', i === open)) return;
      row.classList.toggle('is-open', i === open);
      paper.node.classList.toggle('is-open', i === open);
    });
    // A phone shows the return or the list, not both
    const page = small && (p < 1.98 || p > 7.1);
    if (changed(part.screen[0], 'page', page)) part.screen[0].classList.toggle('shows-return', page);
    const text = p > 2.12 && !done && p < 6 ? '6 queued' : `${done} of 6 done`;
    if (changed(count, 'text', text)) count.textContent = text;

    // The pointer: down the figures as you type them, down the list, and on the question in the morning
    const { x, y, w } = screen;
    const { list, sheet } = OFFICE;
    const em = PAGE.type * grown;
    const at = (line: number) => (small ? [x + w - 1.5 * em, y + (PAGE.bar + PAGE.head + (line + 0.6) * PAGE.line) * em] : [x + 322, y + sheet.y + (line + 0.7) * sheet.step]);
    const row = p < 3 ? span(p, 2.1, 2.4) * 5 : span(p, 6.1, 6.66) * 5;
    const inList = small ? [x + (9 + Math.sin(row * 2.4) * 0.5) * em, y + (PAGE.bar + (row + 0.35) * PAGE.row) * em] : [x + 96 + Math.sin(row * 2.4) * 7, y + list.y + (row + 0.5) * list.step];
    const [a, b, t] = p < 3 ? [at(keys(p, [[1.24, 0], [1.3, 1], [1.54, 1], [1.6, 2]])), inList, along(p, 1.94, 2.08)] : [inList, at(2), p > 7 ? 1 : 0];
    shift('cursor', lerp(a[0], b[0], t), lerp(a[1], b[1], t) + low);
    opacity(part.cursor[0], p < 2.44 || (p > 6 && p < 6.78) || p > 7.2 ? 1 : 0);
  };

  /* ---------- the picture at p ---------- */
  const cover = () => Math.hypot(W, full);

  // Slides a layer of the office by drawing units
  const shift = (name: string, x: number, y: number) => part[name].forEach((n) => move(n, `translate3d(${px(x * cam.s)}, ${px(y * cam.s)}, 0)`));

  const drawOffice = (p: number, m: number, g: Placed) => {
    // It stays drawn behind the globe and the team's room, so it is ready when they give way to it again
    if (p > 3.4 && p < 5.3) return;

    // The office gathers around the skyline
    const pull = along(p, tall ? 0.04 : 0.12, 0.92);
    const frame = along(p, tall ? 0.34 : 0.42, 0.9);
    const rise = out(span(p, tall ? 0.08 : 0.4, 0.94)); // upright, the space under the skyline is empty until it does
    const near = out(span(p, tall ? 0.2 : 0.5, 1));
    const c = lookAt(p);
    move(officeCam, `translate(${px(c.x)}, ${px(c.y)}) scale(${(c.s / cam.s).toFixed(4)})`);

    // The skyline's own box: wider than the stage at first, then exactly the window. The box is stretched, and
    // the city inside is squeezed by as much, because resizing it would lay the whole skyline out again.
    const loose = (1 - pull) * Math.max(W, full);
    const wx = OFFICE.window.x * cam.s - loose;
    const wy = OFFICE.window.y * cam.s - loose;
    const sx = 1 + (loose * 2) / (OFFICE.window.w * cam.s);
    const sy = 1 + (loose * 2) / (OFFICE.window.h * cam.s);
    move(sky, `translate(${px(-loose)}, ${px(-loose)}) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`);
    const v = blend(hero, { x: cam.x + OFFICE.sky.x * cam.s, y: cam.y + OFFICE.sky.y * cam.s, s: 1 }, pull);
    move(city, `scale(${(1 / sx).toFixed(6)}, ${(1 / sy).toFixed(6)}) translate(${px(v.x - cam.x - wx)}, ${px(v.y - cam.y - wy)}) scale(${v.s.toFixed(4)})`);
    const sway = (1 - pull).toFixed(2);
    if (changed(scene, 'sway', sway)) scene.dataset.sway = sway;
    scene.classList.toggle('is-view', pull === 1);
    opacity(part.edge[0], 1 - along(p, 0.45, 0.9)); // from here on the window hides the skyline's ends

    // Everything starts below the edge of the stage, however tall it is
    const under = (full - cam.y) / cam.s;
    const front = (1 - near) * (under - screen.y);
    part.frame.forEach((n) => move(n, `scale(${lerp(1.16, 1, frame).toFixed(4)})`));
    shift('floor', 0, (1 - rise) * (under - OFFICE.floor + 20));
    const low = (1 - rise) * (under - screen.y + 40);
    shift('desk', 0, low);
    shift('stack', 0, low);
    shift('screen', 0, low);
    shift('plant', 0, front);

    // You stand up, take your bag and leave at 5:12 PM, and come back in the morning
    const gone = p < 5 ? span(p, 2.36, 2.76) : 1 - span(p, 6.98, 7.26);
    const stand = along(gone, 0, 0.2);
    const walk = span(gone, 0.16, 1);
    const exit = (W - c.x) / c.s - 480; // from the chair to past the edge of the screen
    const stride = walk > 0 && walk < 1 ? Math.sin(walk * Math.PI * (wide ? 7 : 5)) : 0;
    shift('you', walk * exit, lerp(-40, -104, stand) - Math.abs(stride) * 7 + front);
    opacity(part.you[0], gone < 1 ? 1 : 0);
    opacity(part.legs[0], span(stand, 0.3, 0.6));
    opacity(part.arms[0], span(stand, 0.4, 0.7));
    opacity(part.reach[0], 1 - span(stand, 0.3, 0.6));
    set(part['leg-a'][0], `translate(0 ${(Math.max(0, stride) * -13).toFixed(1)})`);
    set(part['leg-b'][0], `translate(0 ${(Math.max(0, -stride) * -13).toFixed(1)})`);
    shift('chair', stand * -16, front);
    opacity(part.mug[0], p > 5 ? along(p, 7.22, 7.3) : 0);
    part.steam[0].classList.toggle('is-on', p > 7.3);
    drawFolders(p);
    drawQueue(p, low);

    // Light
    const dark = keys(m, [[1130, 0], [1230, 1], [1800, 1], [1900, 0]]);
    fade('wall', 1, dark);
    fade('air', frame, dark);
    fade('frame', frame, dark);
    ['floor', 'desk', 'stack', 'plant', 'chair'].forEach((name) => fade(name, 1, dark));
    light('night', dark);
    light('ember', Math.sin(Math.PI * span(m, 1060, 1230)) + Math.sin(Math.PI * span(m, 1790, 1910)));
    light('lit', keys(m, [[1150, 0], [1260, 1], [1800, 1], [1870, 0]]));
    light('late', keys(m, [[1190, 0], [1300, 1], [1780, 1], [1850, 0]]));
    const down = keys(m, [[1050, 0], [1190, 190], [1810, 190], [1930, 0]]);
    lamps.sun.forEach((n) => {
      if (changed(n, 'left', m > 1500)) n.style.left = m > 1500 ? '66%' : ''; // it sets on one side of the tower and rises on the other
      move(n, `translate3d(0, ${down.toFixed(1)}%, 0)`);
    });

    // The office shrinks to a dot on the globe, seen through the closing hole
    const t = p < 5 ? ease(span(p, 2.98, 3.32)) : 0;
    const [u, w] = screenAt();
    move(office, t ? `translate(${px(lerp(u, g.home[0], t))}, ${px(lerp(w, g.home[1], t))}) scale(${lerp(1, 0.16, t).toFixed(4)}) translate(${px(-u)}, ${px(-w)})` : 'none');
  };

  /** Where the camera is in the office. Upright it changes view while the office is out of sight, and again at dawn. */
  const lookAt = (p: number): View => {
    if (overnight && morning) return p < 4.5 ? cam : blend(overnight, morning, along(p, 6.78, 7.12));
    return zoom(cam, 1 + along(p, 6.02, 6.3) * (1 - along(p, 6.78, 7.12)) * 0.06, 560, 640);
  };
  /** The middle of your screen, on the stage */
  const screenAt = () => [cam.x + (screen.x + screen.w / 2) * cam.s, cam.y + (screen.y + screen.h / 2) * cam.s];
  const shutter = (p: number, g: Placed) => {
    const t = span(p, 2.98, 3.32);
    const e = ease(t);
    const [u, w] = screenAt();
    return [lerp(u, g.home[0], e), lerp(w, g.home[1], e), lerp(cover(), 7, out(t) * 0.5 + e * 0.5) * (1 - span(p, 3.32, 3.36))];
  };
  const opening = (p: number, g: Placed) => {
    const e = ease(span(p, 3.88, 4.16));
    return [lerp(g.there[0], teamRegion.x + teamRegion.w / 2, e), lerp(g.there[1], teamRegion.y + teamRegion.h / 2, e), e ? lerp(7, cover(), e * e) : 0];
  };

  const [handed] = papers('data-return');
  const ticks = $$('[data-tick]', centre);
  const roles = $$('[data-role]', centre);
  const [card] = part.card;

  const drawCentre = (p: number, g: Placed) => {
    // It waits behind your office from early on, so it is already drawn when the hole opens on it
    const showing = ready.has(centre) && p < 6.2;
    if (changed(centre, 'showing', showing)) centre.style.visibility = showing ? 'visible' : 'hidden';
    centre.style.zIndex = p < 3.4 ? '0' : '2';
    if (!showing) return;
    const pin = p < 3.88 ? globeAt(3.88).there : g.there;

    const [a, b, c] = DELIVERY.team;
    const x = keys(p, [[5.2, a], [5.34, b], [5.54, b], [5.66, c]]);
    // Upright, the camera follows the return from person to person; otherwise all three fit
    const view = !tall ? teamView : blend(teamView, teamClose(x), along(p, 4.22, 4.5) * (1 - along(p, 5.78, 5.88)));
    move(centreCam, `translate(${px(view.x)}, ${px(view.y)}) scale(${(view.s / teamScale).toFixed(4)})`);

    const bob = Math.sin(Math.PI * span(p, 5.2, 5.34)) + Math.sin(Math.PI * span(p, 5.54, 5.66));
    const come = out(span(p, 4.24, 4.42));
    move(card, `translate3d(${px(x * teamScale)}, ${px((cardY - bob * (wide ? 26 : 6) + (1 - come) * 40) * teamScale)}, 0) scale(${(1 + bob * (wide ? 0.05 : 0.02)).toFixed(3)})`);
    opacity(card, come);
    // It arrives as far as you got, and the rest is filled in line by line
    fill(handed, YOURS + Math.floor(span(p, 4.46, 4.92) * ((small ? 6 : handed.lines) - YOURS + 0.99))); // a phone shows six lines
    const state = p > 5.5 ? 'question' : '';
    if (changed(handed.node, 'state', state)) handed.node.dataset.state = state;
    [5.06, 5.4, 5.7].forEach((when, i) => {
      const q = span(p, when, when + 0.07);
      move(ticks[i], `scale(${(q * (1 + 0.25 * Math.sin(Math.PI * q))).toFixed(3)})`);
    });
    // Upright there is no room for it once the camera pulls back
    move(part.note[0], `scale(${(out(span(p, 5.46, 5.54)) * (tall ? 1 - along(p, 5.78, 5.84) : 1)).toFixed(3)})`);
    const who = p < 4.24 ? -1 : x < (a + b) / 2 ? 0 : x < (b + c) / 2 ? 1 : 2;
    roles.forEach((n, i) => n.classList.toggle('is-on', i === who));

    const open = span(p, 3.88, 4.16);
    const shut = along(p, 5.88, 6.12);
    const u = teamRegion.x + teamRegion.w / 2;
    const v = teamRegion.y + teamRegion.h / 2;
    centre.classList.toggle('is-moving', open < 1 || shut > 0);
    centre.style.overflow = shut > 0 ? 'hidden' : '';
    centre.style.opacity = (1 - span(p, 6.12, 6.19)).toFixed(3);
    if (open < 1) {
      // The morning grows from the pin, seen through the opening hole
      const e = ease(open);
      move(centre, `translate(${px(lerp(pin[0], u, e))}, ${px(lerp(pin[1], v, e))}) scale(${lerp(0.2, 1, out(open)).toFixed(4)}) translate(${px(-u)}, ${px(-v)})`);
      move(centreIn, 'none');
    } else if (shut > 0) {
      // The room shrinks until it is the picture on your screen. The outer box becomes the screen, and the inner
      // one undoes its stretch, so the edges are trimmed without cutting anything out.
      const eye = lookAt(p);
      const to = { x: eye.x + screen.x * eye.s, y: eye.y + screen.y * eye.s, w: screen.w * eye.s, h: screen.h * eye.s };
      const s = lerp(1, Math.max(to.w / teamRegion.w, to.h / teamRegion.h), shut);
      const tx = lerp(0, to.x + to.w / 2 - u * s, shut);
      const ty = lerp(0, to.y + to.h / 2 - v * s, shut);
      const bx = lerp(0, to.x, shut);
      const by = lerp(0, to.y, shut);
      const sx = lerp(1, to.w / W, shut);
      const sy = lerp(1, to.h / full, shut);
      move(centre, `translate(${px(bx)}, ${px(by)}) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`);
      move(centreIn, `translate(${px((tx - bx) / sx)}, ${px((ty - by) / sy)}) scale(${(s / sx).toFixed(5)}, ${(s / sy).toFixed(5)})`);
    } else {
      move(centre, 'none');
      move(centreIn, 'none');
    }
  };

  /* ---------- words and clocks ---------- */
  const clocks = $$('[data-clock]').map((n) => ({ ahead: n.dataset.clock === 'there' ? AHEAD : 0, reels: $$('[data-reel]', n) }));
  // Which row of each reel to show. The clock ticks in fives, which is easier to follow at this speed.
  const ROW: Record<string, (t: number) => number> = {
    hour: (t) => Math.floor(t / 60) % 12, ten: (t) => Math.floor((t % 60) / 10), five: (t) => (t % 10) / 5,
    half: (t) => Math.floor(t / 720) % 2, day: (t) => Math.floor(t / 1440),
  };
  const marker = $('[data-marker]');
  let shown = -2;

  const drawWords = (p: number, m: number) => {
    const now = SHOWN.findIndex(([a, b]) => p >= a && p < b);
    if (now !== shown) {
      steps.forEach((s, i) => s.classList.toggle('is-on', i === now));
      shown = now;
    }
    stage.classList.toggle('is-dark', p > 2.86 && p < 4.04 || (p > 6.03 && p < 6.98));
    bar.classList.toggle('is-dark', (p > 2.86 && p < 4.08) || (p > 5.96 && p < 6.98));
    clocks.forEach(({ ahead, reels }) => {
      const t = Math.round((m + ahead) / 5) * 5;
      reels.forEach((r) => move(r, `translateY(${((-100 * ROW[r.dataset.reel!](t)) / r.children.length).toFixed(3)}%)`));
    });
    move(marker, `translateX(${(span(m, START, END) * 100).toFixed(2)}%)`);
  };

  // While the story is on screen, the page around it holds back its extras (see lib/story-playing.ts)
  const tellPage = (p: number) => {
    const { top, bottom } = track.getBoundingClientRect();
    // Beside the hero copy the story has not begun yet. On a phone it comes after the copy.
    const playing = (wide ? p > 0.3 : top < innerHeight * 0.6) && bottom > innerHeight * 0.75;
    if (changed(track, 'playing', playing)) setStoryPlaying(playing);
  };

  /* ---------- drawing ---------- */
  let drop = 0;
  const placeBar = (dt: number) => {
    const foot = stage.getBoundingClientRect().top + H;
    const copyFoot = wide ? copyEnd.getBoundingClientRect().bottom : -99;
    // On arrival the bar would sit below the fold by the height of the top bar, so lift it until the stage pins
    const below = Math.max(0, foot - innerHeight);
    const lift = wide && below < 90 ? below : 0;
    // On a phone it follows the bottom of the screen as the browser's own bars come and go
    const want = wide ? 0 : clamp(innerHeight - headerH - H, 0, full - H);
    drop = seen < 0 || still.matches || Math.abs(want - drop) < 0.3 ? want : lerp(drop, want, Math.min(1, dt * 11));
    if (drop !== want) ask();
    move(bar, lift || drop ? `translateY(${px(drop - lift)})` : 'none');
    // On a short screen the hero copy reaches down to the bar, so the bar waits until it has passed
    const gap = foot - lift - barH - copyFoot;
    if (wide) opacity(bar, clamp((gap - 4) / 24));
  };

  const draw = (p: number) => {
    if (asleep.length && p > 0.06) wake();
    if (p > 1.5 && ready.size < later.length) later.forEach((n) => ready.add(n));
    const m = minutes(p);
    const g = globeAt(p);
    drawSpace(p, g, m);
    setPin(pins.home, g.home, p > 3.3 && p < 3.89);
    setPin(pins.there, g.there, p > 3.6 && p < 3.89);
    drawOffice(p, m, g);
    drawCentre(p, g);
    drawWords(p, m);
    // On a phone the desk rises through the clocks, so they wait for it
    if (!wide) opacity(bar, span(p, 0.8, 0.94));
  };

  /* ---------- gliding ----------
     The picture eases toward the scroll position on a soft spring instead of snapping to it. GLIDE is roughly how
     long it takes to catch up, in seconds. It is short because SmoothScroll already evens out the wheel, and two
     long glides on top of each other would feel like lag. */
  const GLIDE = matchMedia('(pointer: coarse)').matches ? 0.14 : 0.16;
  let seen = -1; // the moment on screen; place() is the moment the page has scrolled to
  let speed = 0;
  let raf = 0;
  let then = 0;
  const tick = (t: number) => {
    raf = 0;
    const dt = then ? Math.min(0.05, (t - then) / 1000) : 1 / 60;
    then = t;
    placeBar(dt);
    tellPage(place());
    const goal = still.matches ? STILLS[clamp(Math.floor(place() + 0.12), 0, STILLS.length - 1)] : place();
    const away = seen - goal;
    if (seen < 0 || still.matches || Math.abs(away) > 1.5) {
      // The first picture, reduced motion and long jumps don't glide
      speed = 0;
      if (seen !== goal) draw(goal);
      seen = goal;
    } else if (Math.abs(away) > 0.0006 || Math.abs(speed) > 0.004) {
      const w = 2 / GLIDE;
      const x = w * dt;
      const fade = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const push = (speed + w * away) * dt;
      speed = (speed - w * push) * fade;
      seen = clamp(goal + (away + push) * fade, 0, lengths.length);
      draw(seen);
      ask();
      return;
    } else if (seen !== goal) {
      speed = 0;
      seen = goal;
      draw(seen);
    }
    then = 0;
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const again = () => { measure(); seen = -1; ask(); };
  addEventListener('scroll', ask, { passive: true, signal });
  const sizeNow = () => `${stage.clientWidth} ${stage.clientHeight} ${words.offsetHeight}`;
  let size = '';
  addEventListener('resize', () => {
    // Phone browsers resize as their bars slide away. The stage is sized in svh and lvh, which stay the same, so
    // then only the clocks move.
    const now = sizeNow();
    if (now !== size) { size = now; again(); } else ask();
  }, { signal });
  still.addEventListener('change', again, { signal });
  if (document.fonts?.status === 'loading') document.fonts.ready.then(() => { if (!signal.aborted) again(); });
  document.fonts?.addEventListener('loadingdone', again, { signal });

  // Tabbing to a link in a step that isn't showing takes you to that step
  steps.forEach((s, i) => s.addEventListener('focusin', () => {
    if (!s.classList.contains('is-on')) scrollTo({ top: scrollFor(Math.min(SHOWN[i][0] + 0.3, 7.6)), behavior: 'instant' });
  }, { signal }));

  measure();
  size = sizeNow();
  tick(0);
  story.classList.add('is-set'); // every layer is in its place, so the art can show
  // Once the hero has settled, get the globe and the night ready a little at a time while the page is quiet
  const quiet = (fn: () => void) => {
    const go = () => { if (!signal.aborted) fn(); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else after(go, 60);
  };
  const prepare = () => {
    if (asleep.length) {
      asleep.splice(0, 3).forEach((n) => n.classList.add('is-up'));
      after(() => quiet(prepare), 30);
      return;
    }
    const next = later.find((n) => !ready.has(n));
    if (!next) return;
    ready.add(next);
    if (!raf && !still.matches) draw(seen);
    after(() => quiet(prepare), 60);
  };
  // The globe comes first, in three short turns, so none of them holds up a tap or a scroll
  const turns = [newGlobe, wakeGlobe, () => { if (seen < 2.9) drawSpace(3.6, globeAt(3.6), 1410, true); }, prepare];
  const next = () => { turns.shift()?.(); if (turns.length) after(() => quiet(next), 30); };
  after(() => quiet(next), 1500);

  // For checking a moment from the console: agpStoryTo(5.4)
  window.agpStoryTo = (p) => scrollTo({ top: scrollFor(p), behavior: 'instant' });

  tilt(scene, story, still, signal);

  return () => {
    over.abort();
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    globe?.stop();
    delete window.agpStoryTo;
    setStoryPlaying(false);
  };
};

/** The hero's city turns a little with the pointer and sways slowly on its own. The story steadies it (data-sway)
    once it is the view from a window. */
const tilt = (scene: HTMLElement, area: HTMLElement, still: MediaQueryList, signal: AbortSignal) => {
  const model = scene.querySelector<HTMLElement>('.tor-scene');
  if (!model) return;
  let visible = true;
  let raf = 0;
  let pointer = false;
  let tx = 0;
  let ty = 0;
  let rx = 0;
  let ry = 0;
  const tick = (now: number) => {
    raf = 0;
    const sway = Number(scene.dataset.sway || 1);
    if (!visible || signal.aborted || still.matches) return;
    const t = now / 1000;
    rx += ((pointer ? tx : Math.sin(t * 0.31) * 1.4) * sway - rx) * 0.06;
    ry += ((pointer ? ty : Math.sin(t * 0.2) * 5) * sway - ry) * 0.06;
    const pose = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    if (model.style.transform !== pose) model.style.transform = pose;
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scene.classList.toggle('is-paused', !visible);
    start();
  });
  seen.observe(scene);
  signal.addEventListener('abort', () => { seen.disconnect(); cancelAnimationFrame(raf); });
  still.addEventListener('change', start, { signal });
  if (matchMedia('(hover: hover)').matches) {
    area.addEventListener('pointermove', (e) => {
      pointer = true;
      ty = (e.clientX / innerWidth - 0.5) * 14;
      tx = -(e.clientY / innerHeight - 0.5) * 7;
    }, { passive: true, signal });
    area.addEventListener('pointerleave', () => { pointer = false; }, { signal });
  }
};
