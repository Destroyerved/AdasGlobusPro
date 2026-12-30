"use client";

import Flag from "@/components/Flag";
import NewYearGreeting from "@/components/NewYear";
import { useRegion } from "@/components/RegionSwitcher";
import { getRegion, regions } from "@/lib/regions";
import { features, officeForRegion, phoneForRegion, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function TopBarClient({
  overridePhone,
  newYear,
}: {
  overridePhone?: string | null;
  newYear: number | null;
}) {
  const { region, routeRegion, setRegion } = useRegion();
  const activeRegion = routeRegion ?? region;
  const activeOffice = officeForRegion(activeRegion);
  const activePhone = phoneForRegion(activeRegion, overridePhone);
  const current = getRegion(region);
  const other = regions.find((r) => r.code !== region) ?? regions[1];

  const label = routeRegion
    ? current.topBarLabel
    : "For CPA firms across the U.S. and Canada";

  return (
    <div
      data-ga-place="top_bar"
      className={cn(
        "h-9 items-center border-b border-white/10 bg-navy-deep text-white md:flex md:h-10",
        newYear ? "flex" : "hidden"
      )}
    >
      {/* The greeting stays in the middle of the page. On a phone it is all there is. */}
      <div
        className={cn(
          "container items-center",
          newYear
            ? "grid justify-center gap-x-4 md:grid-cols-[1fr_auto_1fr] md:justify-stretch"
            : "flex justify-between gap-6"
        )}
      >
        <div className={cn("items-center gap-6", newYear ? "hidden md:flex" : "flex")}>
          <a
            href={activePhone.phoneHref}
            className="text-[13px] text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            {activePhone.phone}
          </a>
          <a
            href={site.emailHref}
            className={cn(
              "text-[13px] text-white/80 underline-offset-4 hover:text-white hover:underline",
              newYear && "hidden lg:inline" /* on a tablet there is no room for both */
            )}
          >
            {site.email}
          </a>
        </div>

        {newYear && <NewYearGreeting year={newYear} />}

        <div className={cn("items-center justify-end gap-5", newYear ? "hidden md:flex" : "flex")}>
          <span className="hidden text-[13px] text-white/65 lg:inline">{activeOffice.city}</span>
          <span className="text-[13px] text-white/80">{label}</span>
          {features.regionSwitcher && (
            <button
              type="button"
              onClick={() => setRegion(other.code)}
              className="hidden items-center gap-1.5 text-[13px] text-white/80 underline-offset-4 hover:text-white hover:underline xl:inline-flex"
            >
              <Flag code={other.iso} className="h-2.5 shadow-none" />
              Switch to {other.short}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
