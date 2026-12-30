/**
 * Draws the season planner's bars on one canvas.
 *
 * As separate elements, the bars, lines and numbers made the browser work out
 * the style of some 70 pieces for every step of a slider. Here a step only
 * changes a few targets, and one loop glides everything there and then stops.
 */

export const TEAM = "#2F64A8";
export const OURS = "#00A3A3";
export const SHORT = "#F2B544";

/** Room on the left for the numbers beside the lines. The month names below start after it. */
export const GUTTER = 36;
/** A bar this little over the line is not drawn as missing. The same as in lib/season.ts. */
const SLACK = 0.15;
const GLIDE = 85; // ms; most of the way there in twice this
const STAGGER = 32; // ms between one bar and the next when they first rise

export type ChartState = {
  needs: number[];
  /** Whole people still missing in each month. */
  gaps: number[];
  team: number;
  ours: number;
  /** The number of people at the upper edge. */
  top: number;
  /** The month pointed at, if any. */
  month: number | null;
};

export function createSeasonChart(canvas: HTMLCanvasElement, handle: HTMLElement) {
  const g = canvas.getContext("2d");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const font = getComputedStyle(canvas).fontFamily;

  let width = 0;
  let height = 0;
  let goal: ChartState | null = null;
  let up = calm ? -1 : 0; // when the bars started to rise; 0 is not yet, -1 is long ago
  let frame = 0;
  let before = 0;

  // What is on screen now, on its way to `goal`
  const now = {
    team: 0,
    ours: 0,
    top: 1,
    needs: Array<number>(12).fill(0),
    label: Array<number>(12).fill(0),
    light: Array<number>(12).fill(1),
    text: Array<number>(12).fill(0),
  };

  function step(time: number) {
    frame = 0;
    if (!goal) return;
    const part = calm || !before ? 1 : 1 - Math.exp(-Math.min(64, time - before) / GLIDE);
    let still = true;
    const glide = (from: number, to: number, close: number) => {
      const next = from + (to - from) * part;
      if (Math.abs(to - next) < close) return to;
      still = false;
      return next;
    };
    const close = goal.top / 1500;

    now.team = glide(now.team, goal.team, close);
    now.ours = glide(now.ours, goal.ours, close);
    now.top = glide(now.top, goal.top, close);
    for (let i = 0; i < 12; i++) {
      const risen = up === -1 || (up > 0 && time - up > i * STAGGER);
      if (up > 0 && !risen) still = false;
      now.needs[i] = glide(now.needs[i], risen ? goal.needs[i] : 0, close);
      now.label[i] = glide(now.label[i], risen && goal.gaps[i] > 0 ? 1 : 0, 0.02);
      now.light[i] = glide(now.light[i], goal.month === null || goal.month === i ? 1 : 0.42, 0.02);
      if (goal.gaps[i] > 0) now.text[i] = goal.gaps[i];
    }
    draw();

    before = still ? 0 : time;
    if (!still) frame = requestAnimationFrame(step);
    else if (up > 0) up = -1;
  }

  function draw() {
    if (!g || !width) return;
    const y = (people: number) => height - (people / now.top) * height;
    const left = GUTTER;
    const column = (width - left) / 12;
    const bar = Math.min(46, column * 0.68);
    const teamY = y(now.team);
    const allY = y(now.team + now.ours);

    const line = (at: number, color: string, dashes: number[]) => {
      g.strokeStyle = color;
      g.lineWidth = 1.5;
      g.setLineDash(dashes);
      g.beginPath();
      g.moveTo(left, at);
      g.lineTo(width, at);
      g.stroke();
    };

    g.clearRect(0, 0, width, height);
    g.globalAlpha = 1;
    line(height - 0.75, "#CDD2D8", []);
    for (let i = 0; i < 12; i++) {
      const need = now.needs[i];
      const x = left + column * (i + 0.5) - bar / 2;
      const block = (color: string, from: number, to: number) => {
        if (from - to < 0.5) return;
        g.fillStyle = color;
        g.beginPath();
        g.roundRect(x, to, bar, from - to, [3, 3, 0, 0]);
        g.fill();
      };
      const covered = need - now.team - now.ours <= SLACK;
      g.globalAlpha = now.light[i];
      // From the top down, each one 2px short of the one above it
      if (!covered) block(SHORT, allY - 2, y(need));
      if (need > now.team && now.ours > 0.02) block(OURS, teamY - 2, covered ? y(need) : allY);
      block(TEAM, height, y(Math.min(need, now.team)));

      if (now.label[i] > 0.02) {
        g.globalAlpha = now.label[i] * now.light[i];
        g.fillStyle = "#041B3C";
        g.font = `700 13px ${font}`;
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        g.fillText(String(now.text[i]), x + bar / 2, y(need) - 8);
      }
    }

    const level = (at: number, people: number, color: string) => {
      g.fillStyle = color;
      g.font = `600 13px ${font}`;
      g.textAlign = "right";
      g.textBaseline = "middle";
      g.fillText(String(people), left - 12, at + 1);
    };
    g.globalAlpha = 1;
    line(teamY, "rgb(47 100 168 / 0.6)", [3, 3]);
    level(teamY, goal!.team, TEAM);
    if (now.ours > 0.05) {
      g.globalAlpha = Math.min(1, now.ours * 2);
      line(allY, "#007384", []);
      // Not when it would sit on top of the team's own number
      if (teamY - allY > 15) level(allY, goal!.team + goal!.ours, "#004E63");
      g.globalAlpha = 1;
    }
    handle.style.transform = `translateY(${allY.toFixed(1)}px)`;
  }

  const wake = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  const sized = new ResizeObserver(() => {
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    g?.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
    wake();
  });
  sized.observe(canvas);
  document.fonts?.ready.then(() => goal && wake()); // the numbers again, once their font is here

  return {
    set(next: ChartState) {
      if (!goal) {
        // The first time there is nothing to glide from
        now.team = next.team;
        now.ours = next.ours;
        now.top = next.top;
      }
      goal = next;
      wake();
    },
    /** Lets the bars rise, the first time the chart is seen. */
    rise() {
      if (up !== 0) return;
      up = performance.now();
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      sized.disconnect();
    },
  };
}
