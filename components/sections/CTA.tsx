import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Tiles from "@/components/Tiles";
import { Button } from "@/components/ui/Button";
import { buildCta } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";
import { phoneForRegion, site } from "@/lib/site";

/** The band at the foot of every page except the homepage. */
export default function CTA({ region }: { region?: RegionCode | null }) {
  const lines = region ? [phoneForRegion(region)] : [phoneForRegion("us"), phoneForRegion("ca")];

  return (
    <section className="relative overflow-hidden bg-navy-deep">
      <Tiles className="right-0 top-0 hidden sm:grid" />
      <div className="container relative grid gap-10 py-16 md:py-20 lg:grid-cols-[1.3fr_0.7fr] lg:items-end lg:gap-16">
        <SectionHeading title={buildCta.title} strong={buildCta.strong} lead={buildCta.body} onDark />

        <div>
          <Button href={localizePath(buildCta.cta.href, region)} variant="teal" size="lg">
            {buildCta.cta.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <ul className="mt-6 space-y-1.5 text-[16px] text-white/80">
            {lines.map((line) => (
              <li key={line.phoneHref}>
                <a href={line.phoneHref} className="hover:text-white hover:underline hover:underline-offset-4">
                  {line.phone}
                  {lines.length > 1 && <span className="ml-2 text-white/60">{line.label}</span>}
                </a>
              </li>
            ))}
            <li>
              <a href={site.emailHref} className="hover:text-white hover:underline hover:underline-offset-4">
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
