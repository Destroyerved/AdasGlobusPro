import SectionHeading from "@/components/SectionHeading";
import SeasonPlanner from "@/components/sections/SeasonPlanner";
import { getBusySeasonContent } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";

/**
 * The busy-season argument, and a small calculator where visitors try it on their own firm.
 */
export default function BusySeason({ region }: { region?: RegionCode | null }) {
  const content = getBusySeasonContent(region);

  return (
    <section className="section relative overflow-hidden border-b border-border/60 bg-[#F3F6F7]">
      <div className="container">
        <div className="mb-10 grid gap-x-20 gap-y-5 lg:mb-12 lg:grid-cols-2">
          <SectionHeading title={content.title} strong={content.strong} />
          <div className="max-w-2xl space-y-3 text-[16.5px] leading-[1.65] text-ink-muted">
            <p>{content.body}</p>
            <p className="text-navy-deep">{content.resolution}</p>
          </div>
        </div>

        <SeasonPlanner key={region ?? "us"} region={region} />
      </div>
    </section>
  );
}
