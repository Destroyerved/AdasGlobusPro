import { ArrowRight, Check } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/Button";
import { freeTrial } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";

export default function FreeTrial({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section-tight bg-[#E5F1F2]">
      <div className="container grid gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading title={freeTrial.title} strong={freeTrial.strong} lead={freeTrial.body} />
          <Button href={localizePath(freeTrial.cta.href, region)} variant="teal" size="lg" className="mt-7">
            {freeTrial.cta.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <ul className="self-center divide-y divide-navy-deep/10 border-y border-navy-deep/10">
          {freeTrial.points.map((point) => (
            <li key={point} className="flex gap-3.5 py-3.5 text-[16.5px] text-navy-deep">
              <Check className="mt-1 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
