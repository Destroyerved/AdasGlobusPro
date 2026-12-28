/** Small maths shared by the homepage story's motion.ts and globe.ts */
export type Vec = [number, number, number];

export const RAD = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const out = (t: number) => 1 - (1 - t) ** 3;
/** How far p has got from a to b, 0 to 1 */
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const along = (p: number, a: number, b: number) => ease(span(p, a, b));
/** The value at p on a line through [p, value] points */
export const keys = (p: number, ks: [number, number][], how = ease) => {
  if (p <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i += 1) if (p <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], how(span(p, ks[i - 1][0], ks[i][0])));
  return ks[ks.length - 1][1];
};
/** A place on the globe as a point on a ball of radius 1 */
export const vec = (lon: number, lat: number): Vec => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
export const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
