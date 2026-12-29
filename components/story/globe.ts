import { clamp, dot, vec, RAD, type Vec } from "./maths";

/*
  The globe in the homepage story and the sky around it, drawn on the graphics chip
  in one pass (WebGL). It lies over the rooms like a sheet with a round hole in
  it: a room is seen through the hole, so opening or closing a room only changes
  the hole, and the room itself is never cut or redrawn.

  Browsers without WebGL get the same picture from a plain canvas.
*/

export type Scene = {
  mid: number[]; R: number; e: Vec; n: Vec; f: Vec; noon: Vec;
  path: number[][]; heads: Vec[]; hole: number[];
};
type Drawn = Scene & { dpr: number; size: number[]; solo: number; sun: number[]; edge: number; big: number; half_: number; headSize: number };
type Art = { load(): void; draw(s: Drawn): void };
export type Globe = {
  show(on: boolean): void;
  size(w: number, h: number, degrees: number): void;
  draw(s: Scene): void;
  stop(): void;
};

export const startGlobe = (first: HTMLCanvasElement, onRestore: () => void): Globe => {
  let canvas = first;
  /* Coastlines are rough on purpose: they are only ever seen as a grid of dots. [lon, lat, …] */
  const LAND: number[][] = [
    [-168, 66, -156, 71, -128, 70, -110, 68, -95, 72, -82, 73, -80, 68, -94, 60, -92, 57, -82, 55, -79, 51, -77, 58, -78, 62, -70, 61, -64, 59, -56, 52, -60, 47, -65, 44, -70, 43, -74, 40, -76, 35, -81, 31, -80, 25, -83, 29, -90, 30, -97, 27, -97, 21, -91, 19, -87, 21, -88, 16, -83, 14, -83, 9, -78, 9, -80, 7, -86, 11, -95, 15, -105, 20, -110, 24, -113, 31, -110, 24, -117, 33, -122, 37, -124, 43, -124, 48, -132, 55, -140, 60, -150, 60, -160, 56, -158, 60, -165, 61],
    [-72, 78, -60, 82, -32, 83, -20, 79, -22, 71, -32, 68, -42, 60, -50, 62, -54, 70],
    [-84, 73, -72, 71, -64, 66, -68, 63, -78, 65, -88, 70], [-24, 65, -14, 65, -18, 63], [-84, 22, -75, 20, -80, 23],
    [-79, 9, -72, 12, -60, 9, -50, 1, -35, -6, -39, -16, -48, -26, -58, -38, -66, -48, -72, -52, -74, -42, -71, -20, -80, -5],
    [-9, 43, -9, 37, -2, 37, 3, 42, 9, 44, 16, 38, 18, 40, 13, 45, 19, 42, 23, 37, 27, 41, 36, 37, 36, 32, 34, 28, 39, 21, 43, 13, 52, 16, 60, 22, 56, 26, 51, 24, 48, 30, 57, 26, 66, 25, 70, 21, 73, 20, 75, 12, 78, 8, 80, 14, 87, 21, 92, 22, 95, 16, 98, 9, 103, 1, 101, 7, 100, 13, 105, 9, 109, 13, 106, 20, 114, 22, 121, 29, 119, 36, 125, 40, 129, 36, 128, 41, 140, 50, 142, 59, 160, 61, 178, 68, 140, 73, 110, 76, 70, 72, 45, 67, 40, 66, 30, 70, 22, 70, 12, 65, 5, 60, 8, 58, 14, 56, 18, 61, 24, 65, 22, 60, 28, 59, 20, 54, 10, 54, 3, 51, -4, 48, -1, 44],
    [-6, 50, 1, 51, 0, 53, -3, 58, -6, 57, -3, 54], [-10, 52, -6, 52, -6, 55, -9, 54],
    [-17, 15, -16, 24, -9, 32, -5, 36, 10, 37, 11, 33, 20, 31, 32, 31, 37, 21, 43, 11, 51, 11, 40, -3, 40, -15, 32, -28, 20, -35, 14, -22, 12, -6, 9, 4, -5, 5, -12, 8],
    [44, -16, 50, -15, 46, -25], [80, 9, 82, 7, 80, 6], [95, 5, 104, -4, 106, -6, 100, 1], [109, 1, 117, 6, 118, 0, 114, -4],
    [131, 33, 136, 35, 141, 39, 143, 43, 140, 36], [114, -22, 122, -17, 131, -12, 142, -11, 153, -27, 146, -39, 131, -32, 116, -35],
  ];
  const inside = (lon: number, lat: number, c: number[]) => {
    let hit = false;
    for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
      if ((c[i + 1] > lat) !== (c[j + 1] > lat) && lon < ((c[j] - c[i]) * (lat - c[i + 1])) / (c[j + 1] - c[i + 1]) + c[i]) hit = !hit;
    }
    return hit;
  };
  const makeDots = (every: number) => {
    const list: number[] = [];
    for (let lat = -54; lat <= 82; lat += every) {
      const step = every / Math.cos(lat * RAD);
      for (let lon = -180; lon < 180; lon += step) if (LAND.some((c) => inside(lon, lat, c))) list.push(...vec(lon, lat));
    }
    return new Float32Array(list);
  };

  let W = 1;
  let H = 1;
  let dpr = 1;
  let gap = 0;
  let dots = new Float32Array(0);

  /* ---------- on the graphics chip ---------- */
  const HOLE = 'uniform vec3 hole; uniform vec2 size; uniform float dpr; vec2 here() { return vec2(gl_FragCoord.x / dpr, size.y - gl_FragCoord.y / dpr); } float sheet(vec2 at) { return hole.z > 0. ? clamp((distance(at, hole.xy) - hole.z) * dpr + .5, 0., 1.) : 1.; }';
  const SKY = [`attribute vec2 v; void main() { gl_Position = vec4(v, 0., 1.); }`,
    `precision highp float; ${HOLE}
    uniform vec2 mid; uniform vec2 sun; uniform float R; uniform float edge;
    void main() {
      vec2 at = here();
      vec3 c = vec3(.0157, .1098, .2431);
      vec2 cell = floor(at / 96.);
      float n = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
      vec2 star = (cell + .1 + .8 * vec2(fract(n * 17.3), fract(n * 43.7))) * 96.;
      c += step(.45, n) * clamp((.6 + .5 * fract(n * 91.) - distance(at, star)) * dpr + .5, 0., 1.) * (.12 + .3 * fract(n * 7.1));
      float d = distance(at, mid);
      c = mix(c, vec3(.388, .875, .914), .3 * clamp((1.2 * R - d) / (.26 * R), 0., 1.));
      float k = dot(at - mid, sun) / R * .5 + .5;
      vec3 ball = mix(vec3(.039, .153, .314), vec3(.09, .435, .549), clamp((k - edge + .16) / .32, 0., 1.));
      ball = mix(ball, vec3(.165, .576, .659), clamp((k - edge - .16) / max(.01, .84 - edge), 0., 1.));
      c = mix(c, ball, clamp((R - d) * dpr + .5, 0., 1.));
      float a = sheet(at);
      gl_FragColor = vec4(c * a, a);
    }`];
  // Land dots, and (when solo is set) the work on its way along the line
  const DOTS = [`attribute vec3 v; uniform vec3 e; uniform vec3 n; uniform vec3 f; uniform vec3 sun; uniform vec2 mid; uniform vec2 size;
    uniform float R; uniform float big; uniform float solo; uniform float dpr; varying float rad; varying vec3 ink;
    void main() {
      float z = dot(v, f);
      vec2 at = mid + vec2(dot(v, e), -dot(v, n)) * R;
      rad = solo > 0. ? solo : big * (.45 + .55 * z);
      ink = solo > 0. ? vec3(1.) : mix(vec3(.361, .561, .769), vec3(.914, .984, .969), step(0., dot(v, sun)));
      gl_PointSize = (rad * 2. + 2.) * dpr;
      gl_Position = z < .06 && solo == 0. ? vec4(2., 2., 2., 1.) : vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., 0., 1.);
    }`,
  `precision highp float; ${HOLE} varying float rad; varying vec3 ink;
    void main() {
      float a = clamp((rad - length(gl_PointCoord - .5) * (rad * 2. + 2.)) * dpr + .5, 0., 1.) * sheet(here());
      gl_FragColor = vec4(ink * a, a);
    }`];
  // The line between the two places: a ribbon whose far side is hidden by the globe. w is x, y, depth and side
  const LINE = [`attribute vec4 w; uniform vec2 size; varying vec4 at; void main() { at = w; gl_Position = vec4(w.x / size.x * 2. - 1., 1. - w.y / size.y * 2., 0., 1.); }`,
    `precision highp float; ${HOLE} uniform vec2 mid; uniform float R; uniform float half_; varying vec4 at;
    void main() {
      if (at.z < 0. && distance(at.xy, mid) < R) discard;
      float a = clamp((half_ - abs(at.w)) * dpr + .5, 0., 1.) * sheet(here());
      gl_FragColor = vec4(vec3(.949, .71, .267) * a, a);
    }`];

  const onChip = (): Art | null => {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const program = ([vs, fs]: string[]) => {
      const p = gl.createProgram()!;
      ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const).forEach(([type, src]) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(p, s);
      });
      gl.bindAttribLocation(p, 0, src0(vs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
      const at: Record<string, WebGLUniformLocation | null> = {};
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i -= 1) {
        const { name } = gl.getActiveUniform(p, i)!;
        at[name] = gl.getUniformLocation(p, name);
      }
      // Sets every uniform the program has from one plain object
      return (values: object) => {
        gl.useProgram(p);
        Object.keys(at).forEach((k) => {
          const v = (values as Record<string, number | number[]>)[k];
          if (typeof v === 'number') gl.uniform1f(at[k], v);
          else if (v.length === 2) gl.uniform2fv(at[k], v);
          else gl.uniform3fv(at[k], v);
        });
      };
    };
    const src0 = (vs: string) => /attribute \w+ (\w+);/.exec(vs)![1];
    const sky = program(SKY);
    const land = program(DOTS);
    const line = program(LINE);
    const buffer = (data: Float32Array, use: number) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, use);
      return b;
    };
    const full = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loose = buffer(new Float32Array(4 * 200), gl.DYNAMIC_DRAW);
    let grid: WebGLBuffer | null = null;
    const from = (b: WebGLBuffer, n: number) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); };
    gl.enableVertexAttribArray(0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return {
      load() {
        if (grid) gl.deleteBuffer(grid);
        grid = buffer(dots, gl.STATIC_DRAW);
      },
      draw(s) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        sky(s);
        from(full, 2);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        land({ ...s, sun: s.noon });
        from(grid!, 3);
        gl.drawArrays(gl.POINTS, 0, dots.length / 3);
        if (s.path.length > 1) {
          const wide = s.half_ + 1;
          const strip: number[] = [];
          s.path.forEach(([x, y, z], i) => {
            const a = s.path[Math.max(0, i - 1)];
            const b = s.path[Math.min(s.path.length - 1, i + 1)];
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            const nx = (-(b[1] - a[1]) / l) * wide;
            const ny = ((b[0] - a[0]) / l) * wide;
            strip.push(x + nx, y + ny, z, wide, x - nx, y - ny, z, -wide);
          });
          line(s);
          from(loose, 4);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(strip));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, strip.length / 4);
        }
        if (s.heads.length) {
          land({ ...s, sun: s.noon, solo: s.headSize });
          from(loose, 3);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(s.heads.flat()));
          gl.drawArrays(gl.POINTS, 0, s.heads.length);
        }
      },
    };
  };

  /* ---------- on a plain canvas ---------- */
  const onPaper = (): Art => {
    const ctx = canvas.getContext('2d')!;
    const disc = (x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    return {
      load() {},
      draw({ mid: [cx, cy], R, e, n, f, noon, sun, edge, big, path, half_, heads, headSize, hole }) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#041C3E';
        ctx.fillRect(0, 0, W, H);
        const halo = ctx.createRadialGradient(cx, cy, R * 0.94, cx, cy, R * 1.2);
        halo.addColorStop(0, 'rgba(99,223,233,.3)');
        halo.addColorStop(1, 'rgba(99,223,233,0)');
        ctx.fillStyle = halo;
        disc(cx, cy, R * 1.2);
        const shade = ctx.createLinearGradient(cx - sun[0] * R, cy - sun[1] * R, cx + sun[0] * R, cy + sun[1] * R);
        shade.addColorStop(clamp(edge - 0.16), '#0A2750');
        shade.addColorStop(clamp(edge + 0.16), '#176F8C');
        shade.addColorStop(1, '#2A93A8');
        ctx.fillStyle = shade;
        disc(cx, cy, R);
        ([['#5C8FC4', false], ['#E9FBF7', true]] as const).forEach(([color, day]) => {
          ctx.fillStyle = color;
          for (let i = 0; i < dots.length; i += 3) {
            const v = [dots[i], dots[i + 1], dots[i + 2]];
            const z = dot(v, f);
            if (z < 0.06 || dot(v, noon) > 0 !== day) continue;
            const r = big * (0.45 + 0.55 * z) * 0.9;
            ctx.fillRect(cx + dot(v, e) * R - r, cy - dot(v, n) * R - r, r * 2, r * 2);
          }
        });
        ctx.beginPath();
        let pen = false;
        path.forEach(([x, y, z]) => {
          const hidden = z < 0 && Math.hypot(x - cx, y - cy) < R;
          if (pen && !hidden) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          pen = !hidden;
        });
        ctx.strokeStyle = '#F2B544';
        ctx.lineWidth = half_ * 2;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        heads.forEach((v) => disc(cx + dot(v, e) * R, cy - dot(v, n) * R, headSize));
        if (hole[2] > 0) {
          ctx.globalCompositeOperation = 'destination-out';
          disc(hole[0], hole[1], hole[2]);
        }
      },
    };
  };

  let art: Art;
  let chip: Art | null = null;
  try { chip = onChip(); } catch { /* A chip that can't draw it: use the plain canvas below */ }
  if (chip) art = chip;
  else {
    // The first canvas may already be tied to a chip that can't draw the globe, so carry on with a fresh one
    const fresh = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(fresh);
    canvas = fresh;
    art = onPaper();
  }
  const onLost = (e: Event) => e.preventDefault();
  const onBack = () => { art = onChip() || art; art.load(); onRestore(); };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onBack);

  return {
    show(on) { canvas.style.visibility = on ? 'visible' : 'hidden'; },
    size(w, h, degrees) {
      W = w;
      H = h;
      // Sharp on any screen, but never more pixels than a frame can fill comfortably
      dpr = Math.min(2, devicePixelRatio || 1, Math.max(1, Math.sqrt(4e6 / (W * H))));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      if (degrees !== gap) {
        gap = degrees;
        dots = makeDots(gap);
        art.load();
      }
    },
    /** Lets go of the graphics chip: a browser only allows a page a handful of these at a time */
    stop() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onBack);
      canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
    },
    /** mid and R place the globe; e, n and f turn it; noon is where the sun is overhead; hole is [x, y, radius] */
    draw({ mid, R, e, n, f, noon, path, heads, hole }) {
      const sx = dot(noon, e);
      const sy = -dot(noon, n);
      const len = Math.hypot(sx, sy) || 1;
      art.draw({
        mid, R, e, n, f, noon, path, heads, hole, dpr,
        size: [W, H],
        solo: 0,
        sun: [sx / len, sy / len],
        edge: clamp(0.5 - dot(noon, f) * 0.5, 0.04, 0.96),
        big: clamp(R / 118, 1.3, 2.9),
        half_: clamp(R / 95, 2.2, 3.6) / 2,
        headSize: clamp(R / 52, 4, 7),
      });
    },
  };
};
