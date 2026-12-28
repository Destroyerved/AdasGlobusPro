"use client";

import Flag from "@/components/Flag";
import { useRegion } from "@/components/RegionSwitcher";
import { getRegion, regions } from "@/lib/regions";
import { features, officeForRegion, phoneForRegion, site } from "@/lib/site";

export default function TopBarClient({ overridePhone }: { overridePhone?: string | null }) {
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
      className="hidden h-10 items-center border-b border-white/10 bg-navy-deep text-white md:flex"
    >
      <div className="container flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <a
            href={activePhone.phoneHref}
            className="text-[13px] text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            {activePhone.phone}
          </a>
          <a
            href={site.emailHref}
            className="text-[13px] text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            {site.email}
          </a>
        </div>

        <div className="flex items-center gap-5">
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
