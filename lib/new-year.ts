/**
 * The New Year decoration, and the days it is up.
 *
 * It is the greeting at the top of every page, the spark on the logo, and the
 * year with its fireworks behind the homepage's city. It goes away by itself
 * after `until`: the pages are rebuilt every five minutes, so nobody has to
 * remember to take it down. To use it again, change the three values.
 */
const NEW_YEAR = {
  year: 2027,
  from: "2026-12-28T00:00:00Z",
  until: "2027-01-11T00:00:00Z",
};

/** The year to celebrate, or null when it isn't New Year. */
export function newYearNow(now = new Date()): number | null {
  const at = now.getTime();
  return at >= Date.parse(NEW_YEAR.from) && at < Date.parse(NEW_YEAR.until) ? NEW_YEAR.year : null;
}
