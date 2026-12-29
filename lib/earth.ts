/**
 * The curved Earth in the homepage's clock: the whole world bent over the
 * horizon, with the real day and night for the moment on show.
 *
 * To keep it smooth, each part is painted once and then only moved: the map
 * turns a little when another city is chosen, the sun is turned along the
 * horizon, and the pieces of work are moved. The night is the one thing painted
 * for every frame, on a picture so small that it costs next to nothing.
 *
 * The sizes here are repeated in globals.css under `.earth`, so that the Earth
 * has its place on the page before any of this runs. Change both together.
 */

const RAD = Math.PI / 180;
export const DAY_MS = 86_400_000;

/** Of the map's width: from the horizon to the Earth's middle, and down to the lower edge. */
const RADIUS = 1.1;
const DEPTH = 0.37;
/** How far the whole world, 360 degrees, reaches around that circle. */
const REACH = 54;
/** The latitudes at the horizon and at the lower edge. */
const [TOP, BOTTOM] = [84, -35];
/** Above 1, the north lies flatter, as it would towards a horizon. */
const TILT = 1.22;
/** The longitude in the middle of the map as it's painted. It is cut in the Bering Strait. */
const MIDDLE = 10;

const LAND = "#0B3357";
const LIT = "#8FE3DC";
const LAKE = "#2B7C9C";
const BORDER = "#15638A";
const NIGHT = [4, 27, 62];
export const WAITING = "#F2A93B";
export const READY = "#1FBF8F";

/** The pieces of work. They stand in a 3 by 3 block. */
export const PIECES = 9;

export type Place = [number, number];
export type Outlines = number[][];
export type World = { land: Outlines; lit: Outlines; lakes: Outlines };
type Point = { x: number; y: number };

/** Where on Earth the sun is straight overhead: latitude and longitude. */
function overhead(at: number): Place {
  const days = (at - Date.UTC(2000, 0, 1, 12)) / DAY_MS;
  const orbit = (357.53 + 0.98560028 * days) * RAD;
  const sun = (280.46 + 0.9856474 * days + 1.915 * Math.sin(orbit)) * RAD;
  const tilt = 23.44 * RAD;
  const east = Math.atan2(Math.cos(tilt) * Math.sin(sun), Math.cos(sun)) / RAD;
  return [Math.asin(Math.sin(tilt) * Math.sin(sun)) / RAD, east - (280.46 + 360.9856474 * days)];
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);
/** 0 before `from`, 1 after `from + takes`, and smooth between. */
const during = (now: number, from: number, takes: number) => ease(clamp((now - from) / takes));

/** How long a piece of work takes from one office to the other, in minutes. */
const CROSSING = 50;

/**
 * What one piece of work is doing, `m` minutes after both offices opened at
 * nine. Half of the pieces start the day with you, and go over and come back.
 * The other half start with our team, who bring you a question, take the answer
 * and return it finished. So all day long something is on its way in each
 * direction, and by five everything is done.
 */
function piece(i: number, m: number) {
  const ours = i % 2;
  /* Early the next morning new work takes the place of the old. */
  if (m > 1365) return { along: ours, ready: 0, size: during(m, 1370 + i * 6, 20) };
  const trips = ours ? [40 + i * 20, 170 + i * 20, 290 + i * 19] : [20 + i * 18, 230 + i * 22];
  return {
    /** 0 at your office, 1 at the delivery centre. */
    along: trips.reduce((at, from, n) => at + during(m, from, CROSSING) * ((ours + n) % 2 ? -1 : 1), ours),
    ready: during(m, trips[trips.length - 1] - 20, 12),
    size: 1 - during(m, 1270 + i * 8, 25),
  };
}

export type Parts = {
  /** Fills the Earth's place on the page, from the horizon down. */
  sea: HTMLElement;
  map: HTMLCanvasElement;
  night: HTMLCanvasElement;
  sun: HTMLElement;
  route: SVGPathElement;
  pieces: HTMLElement[];
};

/** Where the two pins stand, and the height their heads share, in page pixels. */
export type Pins = { home: Point; away: Point; head: number };

export function createEarth({ sea, map, night, sun, route, pieces }: Parts, world: World) {
  const ink = map.getContext("2d");
  const shade = night.getContext("2d");
  if (!ink || !shade) return null;

  let width = 0;
  let sky = 0;
  let across = 0;
  let radius = 0;
  let depth = 0;
  let image: ImageData | null = null;
  /* For every pixel of the night: the parts of the sun's height that stay the same. */
  let still = new Float32Array(0);
  let east = new Float32Array(0);
  let west = new Float32Array(0);
  let seen = { view: NaN, sun: NaN };
  const shown = pieces.map(() => ({ to: "", colour: "" }));

  const out = (latitude: number) => radius - depth * Math.max(0, (TOP - latitude) / (TOP - BOTTOM)) ** TILT;
  /** A place on the Earth, from the middle of the horizon. */
  const spot = (longitude: number, latitude: number): Point => {
    const turn = (longitude / 360) * REACH * RAD;
    const r = out(latitude);
    return { x: r * Math.sin(turn), y: radius - r * Math.cos(turn) };
  };

  const paintMap = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2, 2400 / across);
    map.width = Math.round(across * scale);
    map.height = Math.round(across * 0.49 * scale);
    ink.setTransform(scale, 0, 0, scale, map.width / 2, 0);
    ink.lineJoin = "round";
    const draw = (outlines: Outlines, fill: string, line = fill) => {
      ink.beginPath();
      for (const outline of outlines) {
        const n = outline.length;
        for (let i = 0; i < n; i += 2) {
          const [aLon, aLat, bLon, bLat] = [outline[i], outline[i + 1], outline[(i + 2) % n], outline[(i + 3) % n]];
          /* A long straight border follows the curve of the Earth. */
          const steps = Math.ceil(Math.abs(bLon - aLon) / 5) || 1;
          for (let k = 0; k < steps; k++) {
            const { x, y } = spot(aLon + ((bLon - aLon) * k) / steps - MIDDLE, aLat + ((bLat - aLat) * k) / steps);
            if (i || k) ink.lineTo(x, y);
            else ink.moveTo(x, y);
          }
        }
        ink.closePath();
      }
      ink.fillStyle = fill;
      ink.fill();
      ink.strokeStyle = line;
      ink.stroke();
    };
    ink.lineWidth = 1;
    draw(world.land, LAND);
    draw(world.lit, LIT, BORDER);
    draw(world.lakes, LAKE);
  };

  const prepareNight = (at: number) => {
    const w = 144;
    const h = Math.max(24, Math.round((w * depth) / width));
    night.width = w;
    night.height = h;
    image = shade.createImageData(w, h);
    still = new Float32Array(w * h);
    east = new Float32Array(w * h);
    west = new Float32Array(w * h);
    const [sunLatitude] = overhead(at);
    const [up, level] = [Math.sin(sunLatitude * RAD), Math.cos(sunLatitude * RAD)];
    for (let i = 0; i < w * h; i++) {
      const x = (((i % w) + 0.5) / w - 0.5) * width;
      const y = radius - ((Math.floor(i / w) + 0.5) / h) * depth;
      const latitude = TOP - (TOP - BOTTOM) * Math.max(0, (radius - Math.hypot(x, y)) / depth) ** (1 / TILT);
      const longitude = (Math.atan2(x, y) / (REACH * RAD)) * 360 * RAD;
      still[i] = Math.sin(latitude * RAD) * up;
      east[i] = Math.cos(latitude * RAD) * level * Math.cos(longitude);
      west[i] = Math.cos(latitude * RAD) * level * Math.sin(longitude);
      image.data.set(NIGHT, i * 4);
    }
  };

  const paintNight = (sunLongitude: number) => {
    if (!image) return;
    const [c, s] = [Math.cos(sunLongitude * RAD), Math.sin(sunLongitude * RAD)];
    for (let i = 0; i < still.length; i++) {
      const dark = clamp((0.06 - still[i] - east[i] * c - west[i] * s) / 0.24);
      image.data[i * 4 + 3] = 255 * dark * dark * (3 - 2 * dark);
    }
    shade.putImageData(image, 0, 0);
  };

  return {
    /** Takes its size from the page. The date only decides the shape of the night. */
    size(at: number) {
      if (!sea.offsetWidth || (sea.offsetWidth === width && sea.offsetHeight === depth)) return;
      width = sea.offsetWidth;
      depth = sea.offsetHeight;
      sky = sea.offsetTop;
      across = depth / DEPTH;
      radius = across * RADIUS;
      seen = { view: NaN, sun: NaN };
      paintMap();
      prepareNight(at);
    },

    /** Draws one moment. */
    draw(at: number, home: Place, away: Place, sinceOpening: number, work: number): Pins {
      /* The two cities stand equally far from the middle. */
      const view = (home[1] + away[1]) / 2;
      const [, overLongitude] = overhead(at);
      const sunAt = ((((overLongitude - view + 180) % 360) + 360) % 360) - 180;
      const place = ([latitude, longitude]: Place): Point => {
        const { x, y } = spot(longitude - view, latitude);
        return { x: width / 2 + x, y: sky + y };
      };
      const a = place(home);
      const b = place(away);
      const peak = { x: width / 2, y: sky - depth * 0.16 };
      if (view !== seen.view) {
        map.style.transform = `rotate(${((MIDDLE - view) / 360) * REACH}deg)`;
        route.setAttribute("d", `M${a.x} ${a.y}Q${peak.x} ${peak.y} ${b.x} ${b.y}`);
      }
      if (sunAt !== seen.sun) {
        paintNight(sunAt);
        sun.style.transform = `rotate(${(sunAt / 360) * REACH}deg)`;
      }
      seen = { view, sun: sunAt };

      const step = Math.min(13, Math.max(8.5, across / 125));
      pieces.forEach((box, i) => {
        const { along, ready, size } = piece(i, sinceOpening);
        const u = 0.1 + along * 0.8;
        const v = 1 - u;
        const packed = Math.abs(along - 0.5) * 2;
        const x = v * v * a.x + 2 * v * u * peak.x + u * u * b.x + ((i % 3) - 1) * step * packed;
        /* Two lanes, one on each side of the line, so that pieces pass each other. */
        const lane = (i % 2 ? 0.75 : -0.75) * step * (1 - packed);
        const y = v * v * a.y + 2 * v * u * peak.y + u * u * b.y + (Math.floor(i / 3) - 1) * step * packed + lane;
        const to = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${((size * work * step) / 12).toFixed(3)})`;
        if (shown[i].to !== to) box.style.transform = shown[i].to = to;
        const colour = ready < 0.5 ? WAITING : READY;
        if (shown[i].colour !== colour) box.style.backgroundColor = shown[i].colour = colour;
      });

      const turn = ((home[1] - view) / 360) * REACH * RAD;
      return { home: a, away: b, head: sky + radius * (1 - Math.cos(turn)) + across * 0.004 };
    },

    /** Its size on the page, and how many pixels the sun moves in a day. */
    get width() {
      return width;
    },
    get day() {
      return radius * REACH * RAD;
    },
  };
}
