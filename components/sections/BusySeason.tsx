import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import WorkloadChart from "@/components/sections/WorkloadChart";
import { Button } from "@/components/ui/Button";
import { getBusySeasonContent } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";

/**
 * The busy-season argument paired with the monthly workload chart.
 */
export default function BusySeason({ region }: { region?: RegionCode | null }) {
  const content = getBusySeasonContent(region);
  const contactHref = localizePath("/contact?interest=Extra+staff+for+tax+season", region);

  return (
    <section className="section relative overflow-hidden border-b border-border/60 bg-[#F3F6F7]">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <SectionHeading title={content.title} strong={content.strong} lead={content.body} />
            <p className="mt-4 max-w-2xl text-[16.5px] leading-[1.65] text-navy-deep">
              {content.resolution}
            </p>

            <div className="mt-7">
              <Button href={contactHref} variant="teal" size="lg">
                Plan your season
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <WorkloadChart region={region} />
        </div>
      </div>
    </section>
  );
}
