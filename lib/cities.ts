import type { RegionCode } from "@/lib/regions";

/** The cities in the homepage's Earth clock. */
export type City = {
  name: string;
  /** Time zone. See `YEAR_ROUND`. */
  tz: string;
  /** Time zones a visitor's own device may report for this city or near it. */
  near?: string[];
  /** Latitude and longitude. */
  place: [number, number];
};

/**
 * Manitoba, Alberta and British Columbia stopped changing their clocks in 2026
 * and keep daylight time all year. A device that hasn't been updated since would
 * still take an hour off in winter, so these three use a fixed offset.
 * (The sign is not a mistake: "GMT+5" is the standard name for five hours behind.)
 */
const YEAR_ROUND = { manitoba: "Etc/GMT+5", alberta: "Etc/GMT+6", britishColumbia: "Etc/GMT+7" };

const halifax: City = {
  name: "Halifax",
  tz: "America/Halifax",
  near: ["America/Moncton", "America/Glace_Bay"],
  place: [44.65, -63.57],
};
const newYork: City = { name: "New York", tz: "America/New_York", near: ["America/Detroit"], place: [40.71, -74.01] };
const toronto: City = { name: "Toronto", tz: "America/Toronto", near: ["America/Montreal"], place: [43.65, -79.38] };
const chicago: City = { name: "Chicago", tz: "America/Chicago", place: [41.88, -87.63] };
const winnipeg: City = {
  name: "Winnipeg",
  tz: YEAR_ROUND.manitoba,
  near: ["America/Winnipeg"],
  place: [49.9, -97.14],
};
const denver: City = { name: "Denver", tz: "America/Denver", near: ["America/Boise"], place: [39.74, -104.99] };
const edmonton: City = {
  name: "Edmonton",
  tz: YEAR_ROUND.alberta,
  near: ["America/Edmonton"],
  place: [53.55, -113.49],
};
const vancouver: City = {
  name: "Vancouver",
  tz: YEAR_ROUND.britishColumbia,
  near: ["America/Vancouver"],
  place: [49.28, -123.12],
};
const losAngeles: City = { name: "Los Angeles", tz: "America/Los_Angeles", place: [34.05, -118.24] };

/** The delivery centre. */
export const ahmedabad: City = { name: "Ahmedabad", tz: "Asia/Kolkata", place: [23.02, 72.57] };

/** East to west, and the one to begin with when we can't tell where the visitor is. */
export function officeCities(region?: RegionCode | null): { cities: City[]; start: City } {
  if (region === "ca") {
    return { cities: [halifax, toronto, winnipeg, edmonton, vancouver], start: toronto };
  }
  if (region === "us") {
    return { cities: [newYork, chicago, denver, losAngeles], start: newYork };
  }
  return {
    cities: [halifax, newYork, toronto, winnipeg, chicago, edmonton, denver, vancouver, losAngeles],
    start: newYork,
  };
}
